import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // NagorikPay sends form-encoded data, not JSON
    const contentType = req.headers.get('content-type') || ''
    let body: Record<string, any> = {}

    if (contentType.includes('application/json')) {
      body = await req.json()
    } else {
      // form-urlencoded or multipart
      const text = await req.text()
      console.log('NagorikPay raw webhook body:', text)
      const params = new URLSearchParams(text)
      params.forEach((v, k) => { body[k] = v })
    }

    console.log('NagorikPay webhook received:', JSON.stringify(body))

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const paymentId = body.payment_id || body.transaction_id || body.id || body.pp_id
    const status = body.status || body.payment_status

    if (!paymentId) {
      return new Response(JSON.stringify({ error: 'Missing payment_id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    let orderStatus = 'pending'
    if (status === 'completed' || status === 'success' || status === 'paid' || status === 'Completed') {
      orderStatus = 'paid'
    } else if (status === 'failed' || status === 'cancelled' || status === 'expired' || status === 'Failed' || status === 'Cancelled') {
      orderStatus = 'failed'
    }

    // First get existing order to preserve metadata
    const { data: existingOrder } = await supabase.from('orders').select('metadata').eq('pp_id', paymentId).maybeSingle()
    const existingMeta = (existingOrder?.metadata as any) || {}

    const { error: dbError } = await supabase
      .from('orders')
      .update({ status: orderStatus, metadata: { ...existingMeta, ...body, gateway: 'nagorikpay' } })
      .eq('pp_id', paymentId)

    if (dbError) {
      console.error('Failed to update order:', dbError)
      return new Response(JSON.stringify({ error: 'Failed to update order' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Fetch order with full details
    const { data: order } = await supabase.from('orders').select('*').eq('pp_id', paymentId).maybeSingle()

    if (order) {
      // Enrich items with product image and download_url (fuzzy name match)
      const items = (order.items as any[]) || []
      const enrichedItems = await Promise.all(items.map(async (item: any) => {
        const { data: product } = await supabase.from('products').select('image_url, download_url, slug')
          .ilike('name', `%${item.name}%`).maybeSingle()
        return { ...item, imageUrl: product?.image_url || null, slug: product?.slug || null, downloadUrl: product?.download_url || null }
      }))

      const downloadUrl = enrichedItems.find((i: any) => i.downloadUrl)?.downloadUrl || (order.metadata as any)?.download_url || null

      // Get settings
      const { data: smtpSetting } = await supabase.from('site_settings').select('value').eq('key', 'smtp').maybeSingle()
      const smtp = smtpSetting?.value as any
      const { data: generalSetting } = await supabase.from('site_settings').select('value').eq('key', 'general_settings').maybeSingle()
      const whatsappNumber = (generalSetting?.value as any)?.whatsapp_number || ''
      const brandName = (generalSetting?.value as any)?.brand_name || 'Sohoj Solution bd'
      const adminEmail = smtp?.admin_email || smtp?.user

      const emailUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/send-smtp-email`
      const authHeader = `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`

      // Send customer confirmation email
      if (order.customer_email && smtp?.enabled) {
        try {
          await fetch(emailUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': authHeader },
            body: JSON.stringify({
              type: orderStatus === 'paid' ? 'delivery_notification' : 'order_confirmation',
              to: order.customer_email,
              data: {
                customerName: order.customer_name,
                orderId: order.id.slice(0, 8).toUpperCase(),
                items: enrichedItems,
                total: order.amount,
                phone: order.customer_phone,
                email: order.customer_email,
                whatsapp: (order.metadata as any)?.whatsapp || order.customer_phone || '',
                method: 'NagorikPay (bKash/Nagad/Rocket)',
                trxId: paymentId,
                gateway: 'nagorikpay',
                downloadUrl,
                whatsappNumber,
                siteUrl: Deno.env.get('SITE_URL') || 'https://sohojsolutionbd.com',
                accessEmail: (order.metadata as any)?.access_email || null,
              },
            }),
          })
        } catch (e) { console.error('Customer email failed:', e) }
      }

      // Send admin notification
      if (adminEmail && smtp?.enabled) {
        try {
          const itemsHtml = enrichedItems.map((i: any) => `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;font-size:14px;">${i.name}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;font-size:14px;text-align:right;font-weight:bold;">BDT ${Number(i.price).toLocaleString()}</td></tr>`).join('')
          const whatsapp = (order.metadata as any)?.whatsapp || order.customer_phone || ''
          const accessEmailVal = (order.metadata as any)?.access_email || ''
          const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,sans-serif;"><div style="max-width:600px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;"><div style="background:linear-gradient(135deg,#ef4444,#f97316);padding:28px;text-align:center;"><h1 style="color:#fff;margin:0;font-size:22px;">New Order - NagorikPay</h1><p style="color:rgba(255,255,255,0.9);margin:6px 0 0;font-size:13px;">Status: ${orderStatus.toUpperCase()}</p></div><div style="padding:24px;"><p style="font-size:14px;color:#1e293b;margin:0 0 4px;"><strong>Customer:</strong> ${order.customer_name}</p><p style="font-size:14px;color:#1e293b;margin:0 0 4px;"><strong>Phone:</strong> ${order.customer_phone}</p>${whatsapp ? `<p style="font-size:14px;color:#1e293b;margin:0 0 4px;"><strong>WhatsApp:</strong> <a href="https://wa.me/${whatsapp}">${whatsapp}</a></p>` : ''}<p style="font-size:14px;color:#1e293b;margin:0 0 4px;"><strong>Email:</strong> ${order.customer_email || 'N/A'}</p>${accessEmailVal ? `<p style="font-size:14px;color:#1e40af;margin:0 0 4px;background:#eff6ff;padding:6px 10px;border-radius:6px;"><strong>📧 Access Email:</strong> ${accessEmailVal}</p>` : ''}<p style="font-size:14px;color:#1e293b;margin:0 0 16px;"><strong>Payment ID:</strong> ${paymentId}</p><table style="width:100%;border-collapse:collapse;margin-bottom:20px;"><tr style="background:#f1f5f9;"><th style="padding:10px 12px;text-align:left;font-size:12px;color:#64748b;">Product</th><th style="padding:10px 12px;text-align:right;font-size:12px;color:#64748b;">Price</th></tr>${itemsHtml}<tr><td style="padding:12px;font-weight:bold;">Total</td><td style="padding:12px;font-weight:bold;text-align:right;color:#ef4444;">BDT ${Number(order.amount).toLocaleString()}</td></tr></table><div style="background:#fef3c7;border:1px solid #fde68a;border-radius:8px;padding:12px;text-align:center;"><p style="margin:0;color:#92400e;font-size:13px;">Verify and deliver after payment confirmation.</p></div></div><div style="background:#f8fafc;padding:14px;text-align:center;border-top:1px solid #e2e8f0;"><p style="margin:0;color:#94a3b8;font-size:12px;">${brandName} Admin Notification</p></div></div></body></html>`
          await fetch(emailUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': authHeader },
            body: JSON.stringify({ type: 'custom', to: adminEmail, subject: `[NagorikPay ${orderStatus.toUpperCase()}] BDT ${order.amount} from ${order.customer_name}`, html, data: {} }),
          })
        } catch (e) { console.error('Admin email failed:', e) }
      }
    }

    return new Response(JSON.stringify({ success: true, status: orderStatus }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(JSON.stringify({ error: 'Webhook processing failed' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
