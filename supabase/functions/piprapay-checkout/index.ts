import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

const PIPRAPAY_BASE_URL = 'https://pay.webhutonline.com/api/checkout/redirect'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const PIPRAPAY_API_KEY = Deno.env.get('PIPRAPAY_API_KEY')
    if (!PIPRAPAY_API_KEY) throw new Error('PIPRAPAY_API_KEY is not configured')

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const body = await req.json()
    const { full_name, email_address, mobile_number, amount, items, user_id, access_email, download_url } = body

    if (!full_name || !mobile_number || !amount) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: full_name, mobile_number, amount' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const metadata = JSON.stringify({
      items: items || [],
      timestamp: new Date().toISOString(),
    })

    const pipraBody = {
      full_name,
      email_address: email_address || '',
      mobile_number,
      amount: String(amount),
      currency: 'BDT',
      metadata,
      return_url: 'https://sohojsolutionbd.com/thank-you',
      webhook_url: `${Deno.env.get('SUPABASE_URL')}/functions/v1/piprapay-webhook`,
    }

    console.log('Sending to PipraPay:', JSON.stringify(pipraBody))

    const pipraResponse = await fetch(PIPRAPAY_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'MHS-PIPRAPAY-API-KEY': PIPRAPAY_API_KEY,
      },
      body: JSON.stringify(pipraBody),
    })

    const pipraData = await pipraResponse.json()

    if (!pipraResponse.ok) {
      console.error('PipraPay API error:', pipraResponse.status, JSON.stringify(pipraData))
      return new Response(
        JSON.stringify({ error: 'Payment initiation failed', details: pipraData }),
        { status: pipraResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Save order to database
    const orderData: Record<string, any> = {
      pp_id: pipraData.pp_id,
      customer_name: full_name,
      customer_email: email_address || null,
      customer_phone: mobile_number,
      amount: Number(amount),
      currency: 'BDT',
      status: 'pending',
      items: items || [],
      payment_url: pipraData.pp_url,
      metadata: { gateway: 'piprapay', whatsapp: body.whatsapp || null, access_email: access_email || null, download_url: download_url || null },
    }
    if (user_id) orderData.user_id = user_id

    const { error: dbError } = await supabase.from('orders').insert(orderData)

    if (dbError) {
      console.error('Failed to save order:', dbError)
      // Don't block payment - still return the URL
    }

    return new Response(
      JSON.stringify({ pp_id: pipraData.pp_id, pp_url: pipraData.pp_url }),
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
