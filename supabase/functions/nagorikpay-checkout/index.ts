import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

const NAGORIKPAY_CREATE_URL = 'https://secure-pay.nagorikpay.com/api/payment/create'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const NAGORIKPAY_API_KEY = Deno.env.get('NAGORIKPAY_API_KEY')

    // Try to get API key from database if env not set
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    let apiKey = NAGORIKPAY_API_KEY
    if (!apiKey) {
      const { data: setting } = await supabase.from('site_settings').select('value').eq('key', 'nagorikpay').maybeSingle()
      apiKey = (setting?.value as any)?.api_key
    }
    if (!apiKey) throw new Error('NagorikPay API key not configured')

    const body = await req.json()
    const { full_name, email_address, mobile_number, amount, items, user_id, access_email, download_url } = body

    if (!full_name || !mobile_number || !amount) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: full_name, mobile_number, amount' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const webhookUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/nagorikpay-webhook`
    const successUrl = body.return_url || 'https://sohojsolutionbd.com/thank-you'
    const cancelUrl = body.cancel_url || 'https://sohojsolutionbd.com'

    const formData = new FormData()
    formData.append('cus_name', full_name)
    formData.append('cus_email', email_address || '')
    formData.append('cus_phone', mobile_number)
    formData.append('amount', String(amount))
    formData.append('currency', 'BDT')
    formData.append('success_url', successUrl)
    formData.append('cancel_url', cancelUrl)
    formData.append('webhook_url', webhookUrl)
    formData.append('api_key', apiKey)

    console.log('Sending to NagorikPay:', { full_name, amount, webhookUrl })

    const ngResponse = await fetch(NAGORIKPAY_CREATE_URL, {
      method: 'POST',
      body: formData,
    })

    const ngData = await ngResponse.json()
    console.log('NagorikPay response:', JSON.stringify(ngData))

    if (!ngResponse.ok || ngData.status === 'error') {
      console.error('NagorikPay API error:', ngResponse.status, JSON.stringify(ngData))
      return new Response(
        JSON.stringify({ error: 'Payment initiation failed', details: ngData }),
        { status: ngResponse.status || 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Save order to database
    const paymentUrl = ngData.payment_url || ngData.url || ngData.redirect_url
    const paymentId = ngData.payment_id || ngData.transaction_id || ngData.id || `ng_${Date.now()}`

    const orderData: Record<string, any> = {
      pp_id: paymentId,
      customer_name: full_name,
      customer_email: email_address || null,
      customer_phone: mobile_number,
      amount: Number(amount),
      currency: 'BDT',
      status: 'pending',
      items: items || [],
      payment_url: paymentUrl,
      metadata: { gateway: 'nagorikpay', response: ngData, whatsapp: body.whatsapp || null, access_email: access_email || null, download_url: download_url || null },
    }
    if (user_id) orderData.user_id = user_id

    const { error: dbError } = await supabase.from('orders').insert(orderData)
    if (dbError) console.error('Failed to save order:', dbError)

    // Send customer order confirmation email immediately
    try {
      const { data: smtpSetting } = await supabase.from('site_settings').select('value').eq('key', 'smtp').maybeSingle()
      const smtp = smtpSetting?.value as any
      const { data: generalSetting } = await supabase.from('site_settings').select('value').eq('key', 'general_settings').maybeSingle()
      const whatsappNumber = (generalSetting?.value as any)?.whatsapp_number || ''

      if (smtp?.enabled && email_address) {
        // Enrich items with product info
        const enrichedItems = await Promise.all((items || []).map(async (item: any) => {
          const { data: product } = await supabase.from('products').select('image_url, download_url, slug').ilike('name', `%${item.name}%`).maybeSingle()
          return { ...item, imageUrl: product?.image_url || null, slug: product?.slug || null, downloadUrl: product?.download_url || null }
        }))
        const downloadUrl = enrichedItems.find((i: any) => i.downloadUrl)?.downloadUrl || null

        await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-smtp-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
          body: JSON.stringify({
            type: 'order_confirmation',
            to: email_address,
            data: {
              customerName: full_name,
              orderId: paymentId,
              items: enrichedItems,
              total: Number(amount),
              phone: mobile_number,
              email: email_address,
              whatsapp: body.whatsapp || mobile_number || '',
              method: 'NagorikPay (bKash/Nagad/Rocket)',
              trxId: paymentId,
              gateway: 'nagorikpay',
              downloadUrl,
              whatsappNumber,
              siteUrl: body.return_url?.replace('/thank-you', '') || '',
              accessEmail: access_email || null,
            },
          }),
        })
      }
    } catch(e) { console.error('Customer email failed:', e) }

    // Send admin notification for new pending order
    try {
      const { data: smtpSetting } = await supabase.from('site_settings').select('value').eq('key', 'smtp').maybeSingle()
      const smtp = smtpSetting?.value as any
      const { data: generalSetting } = await supabase.from('site_settings').select('value').eq('key', 'general_settings').maybeSingle()
      const brandName = (generalSetting?.value as any)?.brand_name || 'Sohoj Solution bd'
      const adminEmail = smtp?.admin_email || smtp?.user

      if (smtp?.enabled && adminEmail) {
        const whatsapp = body.whatsapp || ''
        await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-smtp-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
          body: JSON.stringify({
            type: 'order_confirmation_admin',
            to: adminEmail,
            subject: `[New Order] NagorikPay - BDT ${amount} from ${full_name}`,
            data: {
              customerName: full_name,
              orderId: paymentId,
              items: items || [],
              total: Number(amount),
              phone: mobile_number,
              email: email_address || 'N/A',
              whatsapp,
              method: 'NagorikPay',
              trxId: paymentId,
              gateway: 'nagorikpay',
              accessEmail: access_email || null,
            },
          }),
        })
      }
    } catch(e) { console.error('Admin email failed:', e) }

    return new Response(
      JSON.stringify({ pp_id: paymentId, pp_url: paymentUrl }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Edge function error:', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
