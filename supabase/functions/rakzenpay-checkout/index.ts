import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import axios from 'https://esm.sh/axios'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

const RAKZENPAY_BASE_URL = 'https://secure.rakzenpay.com/api/payment/create'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Get API Key from DB or ENV. For now, fallback to the hardcoded user provided key if env missing.
    // The preferred way is to set it in Supabase Secrets or Site Settings.
    let RAKZENPAY_API_KEY = Deno.env.get('RAKZENPAY_API_KEY')

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    if (!RAKZENPAY_API_KEY) {
       // Fetch from site_settings table as fallback
       const { data: settingsData } = await supabase.from('site_settings').select('value').eq('key', 'rakzenpay').maybeSingle()
       if (settingsData?.value?.api_key) {
           RAKZENPAY_API_KEY = settingsData.value.api_key;
       }
    }

    // Hardcode fallback from user prompt if still missing
    if (!RAKZENPAY_API_KEY) {
        RAKZENPAY_API_KEY = 'gnXi7etgWNhFyFGZFrOMYyrmnF4A1eGU5SC2QRmUvILOlNc2Ef';
    }

    if (!RAKZENPAY_API_KEY) throw new Error('RAKZENPAY_API_KEY is not configured')

    const body = await req.json()
    const { full_name, email_address, mobile_number, amount, items, user_id, access_email, download_url, return_url, cancel_url } = body

    if (!full_name || !mobile_number || !amount) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: full_name, mobile_number, amount' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const metadata = {
      items: items || [],
      phone: mobile_number,
      timestamp: new Date().toISOString(),
      customer_name: full_name,
      customer_email: email_address,
      whatsapp: body.whatsapp || null, 
      access_email: access_email || null, 
      download_url: download_url || null,
      course_id: body.course_id || null
    }

    const rakzenBody = JSON.stringify({
      amount: String(amount),
      success_url: return_url || 'https://yourdomain.com/success',
      cancel_url: cancel_url || 'https://yourdomain.com/cancel',
      webhook_url: `${Deno.env.get('SUPABASE_URL')}/functions/v1/rakzenpay-webhook`,
      metadata: metadata
    })

    console.log('Sending to Rakzenpay:', rakzenBody)

    const config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: RAKZENPAY_BASE_URL,
      headers: {
        'API-KEY': RAKZENPAY_API_KEY,
        'Content-Type': 'application/json',
      },
      data: rakzenBody
    }

    let rakzenData;
    try {
      const response = await axios.request(config);
      rakzenData = response.data;
    } catch (err) {
      rakzenData = err.response?.data || err.message;
      console.error('Rakzenpay API error:', err.response?.status, JSON.stringify(rakzenData))
      return new Response(
        JSON.stringify({ error: 'Payment initiation failed', details: rakzenData }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // We expect rakzenData to contain the payment URL (often in data.url, or payment_url).
    const paymentUrl = rakzenData.payment_url || rakzenData.url || (rakzenData.data && (rakzenData.data.payment_url || rakzenData.data.url));
    const trxId = rakzenData.transaction_id || rakzenData.id || (rakzenData.data && (rakzenData.data.transaction_id || rakzenData.data.id)) || `RZ_${Date.now()}`;

    if (!paymentUrl) {
      return new Response(
        JSON.stringify({ error: 'Payment initiation failed - no URL', details: rakzenData }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Save order to database as pending
    const orderData: Record<string, any> = {
      pp_id: trxId, // Using the Rakzenpay transaction ID or generated ID
      customer_name: full_name,
      customer_email: email_address || null,
      customer_phone: mobile_number,
      amount: Number(amount),
      currency: 'BDT',
      status: 'pending',
      items: items || [],
      payment_url: paymentUrl,
      metadata: { gateway: 'rakzenpay', whatsapp: body.whatsapp || null, access_email: access_email || null, download_url: download_url || null },
    }
    if (user_id) orderData.user_id = user_id

    const { error: dbError } = await supabase.from('orders').insert(orderData)

    if (dbError) {
      console.error('Failed to save order:', dbError)
    }

    return new Response(
      JSON.stringify({ pp_id: trxId, pp_url: paymentUrl }),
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
