import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EmailRequest {
  type: 'order_confirmation' | 'delivery_notification' | 'welcome' | 'review_request' | 'custom' | 'order_confirmation_admin'
  to: string
  cc?: string
  subject?: string
  html?: string
  data: Record<string, any>
}

function orderConfirmationHtml(d: any): { subject: string; html: string } {
  const items = d.items || [{ name: d.productName, price: d.price }]
  const brand = d.brandName || ''
  const itemsHtml = items.map((i: any) => `<tr><td style="padding:10px 12px;border-bottom:1px solid #eee;font-size:14px;">${i.name}</td><td style="padding:10px 12px;border-bottom:1px solid #eee;font-size:14px;text-align:right;font-weight:bold;">BDT ${Number(i.price).toLocaleString()}</td></tr>`).join('')
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  return {
    subject: `Order Confirmed - ${d.orderId || brand}`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;"><div style="max-width:620px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);"><div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:28px;text-align:center;"><h1 style="color:#fff;margin:0;font-size:22px;">Order Confirmed!</h1><p style="color:rgba(255,255,255,0.9);margin:6px 0 0;font-size:13px;">Order ID: ${d.orderId || 'N/A'} &nbsp;|&nbsp; ${date}</p></div><div style="padding:24px;"><table style="width:100%;border-collapse:collapse;margin-bottom:20px;"><tr style="background:#f8fafc;"><th colspan="2" style="padding:10px 12px;text-align:left;font-size:12px;color:#6366f1;text-transform:uppercase;letter-spacing:0.5px;">Your Information</th></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;width:40%;border-bottom:1px solid #f1f5f9;">Name</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;border-bottom:1px solid #f1f5f9;">${d.customerName || 'N/A'}</td></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #f1f5f9;">Phone</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;border-bottom:1px solid #f1f5f9;">${d.phone || 'N/A'}</td></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #f1f5f9;">Email</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;border-bottom:1px solid #f1f5f9;">${d.email || 'N/A'}</td></tr><tr style="background:#f8fafc;"><th colspan="2" style="padding:10px 12px;text-align:left;font-size:12px;color:#6366f1;text-transform:uppercase;letter-spacing:0.5px;">Payment Information</th></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #f1f5f9;">Method</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;border-bottom:1px solid #f1f5f9;">${d.method || 'N/A'}</td></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;">Transaction ID</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;">${d.trxId || 'N/A'}</td></tr></table><table style="width:100%;border-collapse:collapse;margin-bottom:20px;"><tr style="background:#f1f5f9;"><th style="padding:10px 12px;text-align:left;font-size:12px;color:#64748b;">Product</th><th style="padding:10px 12px;text-align:right;font-size:12px;color:#64748b;">Price</th></tr>${itemsHtml}<tr style="background:#f0fdf4;"><td style="padding:12px;font-weight:bold;font-size:16px;color:#166534;">Total</td><td style="padding:12px;font-weight:bold;font-size:16px;text-align:right;color:#6366f1;">BDT ${Number(d.total || d.price).toLocaleString()}</td></tr></table><div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:14px;text-align:center;margin-bottom:12px;"><p style="margin:0;color:#166534;font-size:14px;">We will verify your payment and deliver the product shortly.</p></div>${d.whatsappNumber ? `<div style="text-align:center;"><a href="https://wa.me/${d.whatsappNumber}" style="display:inline-block;background:#25d366;color:#fff;padding:10px 24px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:13px;">Need help? WhatsApp us</a></div>` : ''}</div><div style="background:#f8fafc;padding:14px;text-align:center;border-top:1px solid #e2e8f0;"><p style="margin:0;color:#94a3b8;font-size:12px;">${brand}</p></div></div></body></html>`
  }
}

function deliveryNotificationHtml(d: any): { subject: string; html: string } {
  const items = d.items || [{ name: d.productName, price: d.price }]
  const brand = d.brandName || ''
  const siteUrl = d.siteUrl || ''
  const itemsHtml = items.map((i: any) => `<tr><td style="padding:10px 12px;border-bottom:1px solid #eee;font-size:14px;">${i.name}</td><td style="padding:10px 12px;border-bottom:1px solid #eee;font-size:14px;text-align:right;font-weight:bold;">BDT ${Number(i.price).toLocaleString()}</td></tr>`).join('')
  const reviewCardsHtml = items.map((i: any) => `<table width="100%" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:12px;overflow:hidden;"><tr><td width="88" style="padding:12px;vertical-align:top;">${i.imageUrl ? `<img src="${i.imageUrl}" alt="${i.name}" width="72" height="72" style="border-radius:8px;object-fit:cover;display:block;">` : `<div style="width:72px;height:72px;border-radius:8px;background:#f1f5f9;text-align:center;line-height:72px;font-size:28px;">📦</div>`}</td><td style="padding:12px;vertical-align:top;"><p style="margin:0 0 4px;font-size:14px;font-weight:bold;color:#1e293b;">${i.name}</p><p style="margin:0 0 10px;font-size:12px;color:#64748b;">Share your experience with this product</p>${siteUrl ? `<a href="${siteUrl}/product/${i.slug || '#'}#reviews" style="display:inline-block;background:linear-gradient(135deg,#f59e0b,#f97316);color:#fff;padding:8px 20px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:13px;">&#11088; Leave a Review</a>` : ''}</td></tr></table>`).join('')
  return {
    subject: `Your Order Has Been Delivered! - ${d.orderId}`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;"><div style="max-width:620px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);"><div style="background:linear-gradient(135deg,#10b981,#059669);padding:28px;text-align:center;"><h1 style="color:#fff;margin:0;font-size:22px;">Your Order is Delivered!</h1><p style="color:rgba(255,255,255,0.9);margin:6px 0 0;font-size:13px;">Order ID: ${d.orderId || 'N/A'}</p></div><div style="padding:24px;"><p style="font-size:15px;color:#1e293b;margin:0 0 20px;">Hi ${d.customerName}, your order has been successfully delivered. Thank you for shopping with us!</p><table style="width:100%;border-collapse:collapse;margin-bottom:20px;"><tr style="background:#f1f5f9;"><th style="padding:10px 12px;text-align:left;font-size:12px;color:#64748b;">Product</th><th style="padding:10px 12px;text-align:right;font-size:12px;color:#64748b;">Price</th></tr>${itemsHtml}<tr style="background:#f0fdf4;"><td style="padding:12px;font-weight:bold;font-size:16px;color:#166534;">Total</td><td style="padding:12px;font-weight:bold;font-size:16px;text-align:right;color:#10b981;">BDT ${Number(d.total || d.price).toLocaleString()}</td></tr></table>${d.downloadUrl ? `<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:16px;text-align:center;margin-bottom:16px;"><p style="margin:0 0 10px;color:#1e40af;font-size:14px;font-weight:bold;">Your Download Link</p><a href="${d.downloadUrl}" style="display:inline-block;background:#6366f1;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:14px;">Download Now</a></div>` : ''}${d.whatsappNumber ? `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:14px;text-align:center;margin-bottom:20px;"><p style="margin:0 0 8px;color:#166534;font-size:14px;">Need help? Contact us on WhatsApp anytime.</p><a href="https://wa.me/${d.whatsappNumber}" style="display:inline-block;background:#25d366;color:#fff;padding:10px 24px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:13px;">WhatsApp: +${d.whatsappNumber}</a></div>` : ''}<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:20px;"><p style="margin:0 0 6px;font-size:17px;font-weight:bold;color:#92400e;text-align:center;">Enjoyed your purchase?</p><p style="margin:0 0 16px;font-size:13px;color:#78350f;text-align:center;">Your review helps other customers make better decisions.</p>${reviewCardsHtml}</div></div><div style="background:#f8fafc;padding:14px;text-align:center;border-top:1px solid #e2e8f0;"><p style="margin:0;color:#94a3b8;font-size:12px;">${brand}</p></div></div></body></html>`
  }
}

function adminOrderNotificationHtml(d: any): { subject: string; html: string } {
  const items = d.items || [{ name: d.productName, price: d.price }]
  const brand = d.brandName || ''
  const itemsHtml = items.map((i: any) => `<tr><td style="padding:10px 12px;border-bottom:1px solid #eee;font-size:14px;">${i.name}</td><td style="padding:10px 12px;border-bottom:1px solid #eee;font-size:14px;text-align:right;font-weight:bold;">BDT ${Number(i.price).toLocaleString()}</td></tr>`).join('')
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  return {
    subject: `[New Order] BDT ${Number(d.total || d.price).toLocaleString()} - ${d.customerName} - ${d.orderId}`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;"><div style="max-width:620px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);"><div style="background:linear-gradient(135deg,#ef4444,#f97316);padding:28px;text-align:center;"><h1 style="color:#fff;margin:0;font-size:22px;">New Order Received!</h1><p style="color:rgba(255,255,255,0.9);margin:6px 0 0;font-size:13px;">Order ID: ${d.orderId || 'N/A'} &nbsp;|&nbsp; ${date}</p></div><div style="padding:24px;"><table style="width:100%;border-collapse:collapse;margin-bottom:20px;"><tr style="background:#f8fafc;"><th colspan="2" style="padding:10px 12px;text-align:left;font-size:12px;color:#6366f1;text-transform:uppercase;letter-spacing:0.5px;">Customer Information</th></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;width:40%;border-bottom:1px solid #f1f5f9;">Name</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;border-bottom:1px solid #f1f5f9;">${d.customerName || 'N/A'}</td></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #f1f5f9;">Phone</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;border-bottom:1px solid #f1f5f9;">${d.phone || 'N/A'}</td></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #f1f5f9;">WhatsApp</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;border-bottom:1px solid #f1f5f9;">${d.whatsapp || d.phone || 'N/A'}</td></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #f1f5f9;">Email</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;border-bottom:1px solid #f1f5f9;">${d.email || 'N/A'}</td></tr>${d.accessEmail ? `<tr style="background:#eff6ff;"><td style="padding:8px 12px;color:#1e40af;font-size:13px;border-bottom:1px solid #f1f5f9;font-weight:bold;">📧 Access Email</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e40af;border-bottom:1px solid #f1f5f9;">${d.accessEmail}</td></tr>` : ''}<tr style="background:#f8fafc;"><th colspan="2" style="padding:10px 12px;text-align:left;font-size:12px;color:#6366f1;text-transform:uppercase;letter-spacing:0.5px;">Payment Information</th></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #f1f5f9;">Method</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;border-bottom:1px solid #f1f5f9;">${d.method || 'N/A'}</td></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #f1f5f9;">Transaction ID</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;border-bottom:1px solid #f1f5f9;">${d.trxId || 'N/A'}</td></tr><tr><td style="padding:8px 12px;color:#64748b;font-size:13px;">Gateway</td><td style="padding:8px 12px;font-size:13px;font-weight:bold;color:#1e293b;">${d.gateway || 'manual'}</td></tr></table><table style="width:100%;border-collapse:collapse;margin-bottom:20px;"><tr style="background:#f1f5f9;"><th style="padding:10px 12px;text-align:left;font-size:12px;color:#64748b;">Product</th><th style="padding:10px 12px;text-align:right;font-size:12px;color:#64748b;">Price</th></tr>${itemsHtml}<tr style="background:#fef3c7;"><td style="padding:12px;font-weight:bold;font-size:16px;color:#92400e;">Total</td><td style="padding:12px;font-weight:bold;font-size:16px;text-align:right;color:#ef4444;">BDT ${Number(d.total || d.price).toLocaleString()}</td></tr></table><div style="background:#fef3c7;border:1px solid #fde68a;border-radius:8px;padding:14px;text-align:center;"><p style="margin:0;color:#92400e;font-size:14px;font-weight:bold;">Action required: Verify payment and deliver the product.</p></div></div><div style="background:#f8fafc;padding:14px;text-align:center;border-top:1px solid #e2e8f0;"><p style="margin:0;color:#94a3b8;font-size:12px;">${brand}</p></div></div></body></html>`
  }
}

function welcomeHtml(d: any): { subject: string; html: string } {
  const brand = d.brandName || ''
  return {
    subject: `Welcome to ${brand}!`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;"><div style="max-width:600px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;"><div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:30px;text-align:center;"><h1 style="color:#fff;margin:0;font-size:24px;">Welcome!</h1></div><div style="padding:24px;text-align:center;"><p style="font-size:16px;color:#1e293b;">Hello ${d.name || 'Dear Customer'},</p><p style="font-size:14px;color:#64748b;line-height:1.6;">Your account has been created successfully${brand ? ` at ${brand}` : ''}.</p></div><div style="background:#f8fafc;padding:16px;text-align:center;border-top:1px solid #e2e8f0;"><p style="margin:0;color:#94a3b8;font-size:12px;">${brand}</p></div></div></body></html>`
  }
}

function reviewRequestHtml(d: any): { subject: string; html: string } {
  const items = d.items || [{ name: d.productName, slug: d.productSlug }]
  const brand = d.brandName || ''
  const siteUrl = d.siteUrl || ''
  const itemsHtml = items.map((i: any) => `<div style="background:#f8fafc;border-radius:8px;padding:16px;margin-bottom:12px;text-align:center;"><p style="margin:0 0 8px;font-size:15px;font-weight:bold;color:#1e293b;">${i.name}</p>${siteUrl ? `<a href="${siteUrl}/product/${i.slug || '#'}#reviews" style="display:inline-block;background:#f59e0b;color:#fff;padding:10px 24px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:13px;">Leave a Review</a>` : ''}</div>`).join('')
  return {
    subject: 'How was your order? Leave a review!',
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;"><div style="max-width:600px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;"><div style="background:linear-gradient(135deg,#f59e0b,#f97316);padding:30px;text-align:center;"><h1 style="color:#fff;margin:0;font-size:24px;">Share Your Feedback!</h1><p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">${d.customerName || 'Dear Customer'}, how was your product?</p></div><div style="padding:24px;"><p style="font-size:14px;color:#64748b;text-align:center;margin-bottom:20px;">Your review helps us improve our service!</p>${itemsHtml}</div><div style="background:#f8fafc;padding:16px;text-align:center;border-top:1px solid #e2e8f0;"><p style="margin:0;color:#94a3b8;font-size:12px;">${brand}</p></div></div></body></html>`
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const body: EmailRequest = await req.json()
    const { type, to, data } = body

    if (!to || !type) {
      return new Response(JSON.stringify({ error: 'Missing to or type' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const { data: smtpSetting } = await supabase
      .from('site_settings').select('value').eq('key', 'smtp').maybeSingle()

    const smtp = smtpSetting?.value as any
    if (!smtp?.enabled || !smtp?.host || !smtp?.user || !smtp?.password) {
      return new Response(JSON.stringify({ error: 'SMTP not configured' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Get brand name and WhatsApp from general settings
    const { data: generalSetting } = await supabase
      .from('site_settings').select('value').eq('key', 'general_settings').maybeSingle()
    const generalVal = generalSetting?.value as any
    const whatsappNumber = generalVal?.whatsapp_number || ''
    const brandName = generalVal?.brand_name || smtp.from_name || ''

    // Inject dynamic values into data
    const enrichedData = { ...data, whatsappNumber, brandName }

    let email: { subject: string; html: string }
    switch (type) {
      case 'order_confirmation': email = orderConfirmationHtml(enrichedData); break
      case 'order_confirmation_admin': email = adminOrderNotificationHtml(enrichedData); break
      case 'delivery_notification': email = deliveryNotificationHtml(enrichedData); break
      case 'welcome': email = welcomeHtml(enrichedData); break
      case 'review_request': email = reviewRequestHtml(enrichedData); break
      case 'custom':
        if (!body.subject || !body.html) {
          return new Response(JSON.stringify({ error: 'subject and html required' }), {
            status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          })
        }
        email = { subject: body.subject, html: body.html }
        break
      default:
        return new Response(JSON.stringify({ error: 'Unknown email type' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })
    }

    const { SMTPClient } = await import('https://deno.land/x/denomailer@1.6.0/mod.ts')
    const smtpHost = smtp.host.trim()
    const smtpPort = Number(smtp.port) || 465
    const fromAddr = smtp.from_email || smtp.user
    const fromName = smtp.from_name || brandName || 'Store'

    const createSMTP = () => new SMTPClient({
      connection: {
        hostname: smtpHost,
        port: smtpPort,
        tls: smtpPort === 465,
        auth: { username: smtp.user, password: smtp.password },
      },
    })

    const client = createSMTP()
    await client.send({
      from: `${fromName} <${fromAddr}>`,
      to,
      ...(body.cc ? { cc: body.cc } : {}),
      subject: email.subject,
      html: email.html,
    })
    await client.close()
    console.log(`Email sent to ${to} (${type})`)

    if (type === 'order_confirmation') {
      const adminEmail = smtp.admin_email || smtp.user
      try {
        const adminMail = adminOrderNotificationHtml(enrichedData)
        const client2 = createSMTP()
        await client2.send({
          from: `${fromName} <${fromAddr}>`,
          to: adminEmail,
          subject: adminMail.subject,
          html: adminMail.html,
        })
        await client2.close()
      } catch (e) {
        console.error('Admin notification failed:', e)
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (error: any) {
    console.error('Email error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
