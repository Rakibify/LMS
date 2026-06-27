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
    const body = await req.json()
    console.log('PipraPay webhook received:', JSON.stringify(body))

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const ppId = body.pp_id || body.transaction_id || body.id
    const status = body.status || body.payment_status

    if (!ppId) {
      return new Response(JSON.stringify({ error: 'Missing pp_id' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    let orderStatus = 'pending'
    if (status === 'completed' || status === 'success' || status === 'paid') {
      orderStatus = 'paid'
    } else if (status === 'failed' || status === 'cancelled' || status === 'expired') {
      orderStatus = 'failed'
    }

    // Get existing order first to preserve metadata
    const { data: existingOrder } = await supabase.from('orders').select('*').eq('pp_id', ppId).maybeSingle()
    const existingMeta = (existingOrder?.metadata as any) || {}

    const { error: dbError } = await supabase
      .from('orders')
      .update({ status: orderStatus, metadata: { ...existingMeta, ...body, gateway: 'piprapay' } })
      .eq('pp_id', ppId)

    if (dbError) {
      console.error('Failed to update order:', dbError)
      return new Response(JSON.stringify({ error: 'Failed to update order' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: order } = await supabase.from('orders').select('*').eq('pp_id', ppId).maybeSingle()

    if (order) {
      const items = (order.items as any[]) || []
      const enrichedItems = await Promise.all(items.map(async (item: any) => {
        const { data: product } = await supabase.from('products').select('image_url, download_url, slug').ilike('name', `%${item.name}%`).maybeSingle()
        return { ...item, imageUrl: product?.image_url || null, slug: product?.slug || null, downloadUrl: product?.download_url || null }
      }))

      const downloadUrl = enrichedItems.find((i: any) => i.downloadUrl)?.downloadUrl || (order.metadata as any)?.download_url || null
      const accessEmail = (order.metadata as any)?.access_email || null

      const { data: smtpSetting } = await supabase.from('site_settings').select('value').eq('key', 'smtp').maybeSingle()
      const smtp = smtpSetting?.value as any
      const { data: generalSetting } = await supabase.from('site_settings').select('value').eq('key', 'general_settings').maybeSingle()
      const whatsappNumber = (generalSetting?.value as any)?.whatsapp_number || ''
      const adminEmail = smtp?.admin_email || smtp?.user

      const emailUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/send-smtp-email`
      const authHeader = `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`

      const emailData = {
        customerName: order.customer_name,
        orderId: order.id.slice(0, 8).toUpperCase(),
        items: enrichedItems,
        total: order.amount,
        phone: order.customer_phone,
        email: order.customer_email,
        whatsapp: (order.metadata as any)?.whatsapp || order.customer_phone || '',
        method: 'PipraPay (bKash/Nagad/Rocket)',
        trxId: ppId,
        gateway: 'piprapay',
        downloadUrl,
        whatsappNumber,
        accessEmail,
        siteUrl: Deno.env.get('SITE_URL') || 'https://sohojsolutionbd.com',
      }

      if (order.customer_email && smtp?.enabled) {
        try {
          await fetch(emailUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': authHeader },
            body: JSON.stringify({
              type: orderStatus === 'paid' ? 'delivery_notification' : 'order_confirmation',
              to: order.customer_email,
              data: emailData,
            }),
          })
        } catch (e) { console.error('Customer email failed:', e) }
      }

      if (adminEmail && smtp?.enabled) {
        try {
          await fetch(emailUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': authHeader },
            body: JSON.stringify({
              type: 'order_confirmation_admin',
              to: adminEmail,
              data: { ...emailData, method: 'PipraPay', trxId: ppId },
            }),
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
