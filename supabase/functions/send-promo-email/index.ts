const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import { z } from 'https://esm.sh/zod@3.25.76'

const BodySchema = z.object({
  subject: z.string().min(1).max(500),
  html: z.string().min(1).max(50000),
  recipients: z.array(z.string().email()).min(1).max(500),
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Verify admin
    const authHeader = req.headers.get('Authorization')
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '')
      const { data: { user } } = await supabase.auth.getUser(token)
      if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const { data: hasRole } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' })
      if (!hasRole) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
    }

    const parsed = BodySchema.safeParse(await req.json())
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: parsed.error.flatten().fieldErrors }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }
    const { subject, html, recipients } = parsed.data

    // Get SMTP settings
    const { data: smtpSetting } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'smtp')
      .maybeSingle()

    const smtp = smtpSetting?.value as any
    if (!smtp?.enabled || !smtp?.host || !smtp?.user || !smtp?.password) {
      return new Response(JSON.stringify({ error: 'SMTP not configured' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { SMTPClient } = await import('https://deno.land/x/denomailer@1.6.0/mod.ts')

    const smtpPort = Number(smtp.port) || 587
    const fromAddr = smtp.from_email || smtp.user
    const fromName = smtp.from_name || 'Sohoj Solution bd'

    const client = new SMTPClient({
      connection: {
        hostname: smtp.host.trim(),
        port: smtpPort,
        tls: smtpPort === 465,
        auth: {
          username: smtp.user,
          password: smtp.password,
        },
      },
    })

    let sent = 0
    let failed = 0

    for (const to of recipients) {
      try {
        await client.send({
          from: `${fromName} <${fromAddr}>`,
          to,
          subject,
          html,
        })
        sent++
      } catch (e) {
        console.error(`Failed to send to ${to}:`, e)
        failed++
      }
    }

    await client.close()

    return new Response(JSON.stringify({ sent, failed, total: recipients.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error: any) {
    console.error('Promo email error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
