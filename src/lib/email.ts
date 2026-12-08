import { Resend } from 'resend';

function getResend() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured');
  }
  return new Resend(apiKey);
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: EmailOptions) {
  try {
    const resend = getResend();
    const { data, error } = await resend.emails.send({
      from: 'coopperia.art <noreply@coopperia.art>',
      to,
      subject,
      html,
      text,
    });

    if (error) {
      console.error('Resend error:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error };
  }
}

export async function sendOrderConfirmationEmail(
  email: string,
  orderNumber: string,
  items: Array<{ name: string; quantity: number; price: number }>,
  total: number,
  shippingAddress: Record<string, string>
) {
  const itemsHtml = items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e5e5;">${item.name}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e5e5; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e5e5; text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
    </tr>
  `
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #8b5e3c 0%, #c4856a 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-family: 'Playfair Display', serif;">coopperia<span style="color: #f5e6d0;">.art</span></h1>
        <p style="color: #f5e6d0; margin: 10px 0 0;">Order Confirmation</p>
      </div>
      <div style="background: white; padding: 30px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="font-size: 16px;">Thank you for your order! We've received your order <strong>#${orderNumber}</strong> and it's being processed.</p>
        
        <h2 style="color: #8b5e3c; border-bottom: 2px solid #8b5e3c; padding-bottom: 10px;">Order Details</h2>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background: #f9f9f9;">
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #8b5e3c;">Item</th>
              <th style="padding: 12px; text-align: center; border-bottom: 2px solid #8b5e3c;">Qty</th>
              <th style="padding: 12px; text-align: right; border-bottom: 2px solid #8b5e3c;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
        
        <div style="text-align: right; font-size: 18px; font-weight: bold; color: #8b5e3c; margin-top: 20px;">
          Total: $${total.toFixed(2)}
        </div>
        
        <h3 style="color: #8b5e3c; margin-top: 30px;">Shipping Address</h3>
        <p style="color: #666; white-space: pre-line;">${shippingAddress.name || ''}
${shippingAddress.street || ''}
${shippingAddress.city || ''}, ${shippingAddress.postalCode || ''}
${shippingAddress.country || ''}
${shippingAddress.phone || ''}</p>
        
        <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 30px 0;">
        
        <p style="color: #666; font-size: 14px;">We'll send you another email when your order ships. If you have any questions, please contact us at <a href="mailto:hello@coopperia.art" style="color: #8b5e3c;">hello@coopperia.art</a>.</p>
        
        <p style="color: #999; font-size: 12px; margin-top: 30px;">coopperia.art • Handcrafted Copper Masterpieces</p>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: `Order Confirmation #${orderNumber} - coopperia.art`,
    html,
  });
}

export async function sendShippingConfirmationEmail(
  email: string,
  orderNumber: string,
  trackingNumber: string,
  trackingUrl: string
) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #8b5e3c 0%, #c4856a 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-family: 'Playfair Display', serif;">coopperia<span style="color: #f5e6d0;">.art</span></h1>
        <p style="color: #f5e6d0; margin: 10px 0 0;">Your Order Has Shipped!</p>
      </div>
      <div style="background: white; padding: 30px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="font-size: 16px;">Great news! Your order <strong>#${orderNumber}</strong> has been shipped and is on its way to you.</p>
        
        <div style="background: #f9f9f9; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center;">
          <p style="margin: 0 0 10px; color: #666;">Tracking Number</p>
          <p style="font-size: 18px; font-weight: bold; color: #8b5e3c; margin: 0;">${trackingNumber}</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${trackingUrl}" style="background: #8b5e3c; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">Track Your Order</a>
        </div>
        
        <p style="color: #666; font-size: 14px;">If you have any questions about your shipment, please contact us at <a href="mailto:hello@coopperia.art" style="color: #8b5e3c;">hello@coopperia.art</a>.</p>
        
        <p style="color: #999; font-size: 12px; margin-top: 30px;">coopperia.art • Handcrafted Copper Masterpieces</p>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: `Your Order #${orderNumber} Has Shipped - coopperia.art`,
    html,
  });
}

export async function sendContactFormEmail(
  name: string,
  email: string,
  message: string
) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #8b5e3c 0%, #c4856a 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-family: 'Playfair Display', serif;">coopperia<span style="color: #f5e6d0;">.art</span></h1>
        <p style="color: #f5e6d0; margin: 10px 0 0;">New Contact Form Submission</p>
      </div>
      <div style="background: white; padding: 30px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 12px 12px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px 0; font-weight: bold; color: #8b5e3c; width: 100px;">Name:</td>
            <td style="padding: 10px 0;">${name}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; font-weight: bold; color: #8b5e3c;">Email:</td>
            <td style="padding: 10px 0;">${email}</td>
          </tr>
        </table>
        <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 20px 0;">
        <p style="white-space: pre-wrap;">${message}</p>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: 'hello@coopperia.art',
    subject: `Contact Form: ${name} - ${email}`,
    html,
  });
}

export async function sendNewsletterConfirmationEmail(email: string) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #8b5e3c 0%, #c4856a 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-family: 'Playfair Display', serif;">coopperia<span style="color: #f5e6d0;">.art</span></h1>
        <p style="color: #f5e6d0; margin: 10px 0 0;">Welcome to Our Newsletter!</p>
      </div>
      <div style="background: white; padding: 30px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="font-size: 16px;">Thank you for subscribing to the coopperia.art newsletter! You'll now receive updates on new arrivals, exclusive offers, and behind-the-scenes stories from our workshop.</p>
        
        <p style="color: #666;">As a welcome gift, enjoy <strong>10% off</strong> your first order over $150 with code <strong>WELCOME10</strong>.</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="https://coopperia.art/shop" style="background: #8b5e3c; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">Start Shopping</a>
        </div>
        
        <p style="color: #999; font-size: 12px; margin-top: 30px;">coopperia.art • Handcrafted Copper Masterpieces</p>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
      to: email,
      subject: 'Welcome to coopperia.art Newsletter! 🎨',
      html,
    });
  }

  /**
   * Branded email verification message (EN/TR). Includes a unique, single-use,
   * 24-hour signed link plus a plain-text fallback.
   */
  export async function sendVerificationEmail(opts: {
    to: string;
    name?: string;
    verifyUrl: string;
    locale: 'en' | 'tr';
  }) {
    const isTr = opts.locale === 'tr';
    const subject = isTr ? 'E-postanızı doğrulayın' : 'Verify your email';

    const t = isTr
      ? {
          preheader: 'Doğrulama bağlantınızın süresi 24 saattir.',
          greeting: (name: string) => (name ? `Merhaba ${name},` : 'Merhaba,'),
          intro:
            'Hesabınızı tamamlamak için aşağıdaki düğmeye tıklayarak e-posta adresinizi doğrulayın.',
          cta: 'E-postamı Doğrula',
          expired:
            'Bu bağlantı geçersiz veya süresi dolmuşsa, sayfamızdan bir tane daha gönderebilirsiniz.',
          ignore:
            'Bu e-postayı kendiniz göndermediyseniz lütfen bu mesajı yok sayın; hesabınız oluşturulmayacaktır.',
          footer: 'coopperia.art • El yapımı bakır eserler',
        }
      : {
          preheader: 'This link expires in 24 hours.',
          greeting: (name: string) => (name ? `Hello ${name},` : 'Hello,'),
          intro: 'To complete your account, click the button below to verify your email address.',
          cta: 'Verify My Email',
          expired: 'If this link is invalid or has expired, you can request a new one from the sign-in page.',
          ignore: "If you didn't create this account, please ignore this message; no account will be created.",
          footer: 'coopperia.art • Handcrafted Copper Masterpieces',
        };

    const html = `
      <!DOCTYPE html>
      <html lang="${isTr ? 'tr' : 'en'}">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
      </head>
      <body style="margin:0;padding:0;background:#f5f1ec;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
        <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${t.preheader}</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f1ec;padding:24px 12px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e6dcd1;">
                <tr>
                  <td style="background:linear-gradient(135deg,#8b5e3c 0%,#b9794f 100%);padding:28px 24px;text-align:center;">
                    <div style="font-family:'Playfair Display',Georgia,serif;font-size:26px;font-weight:700;color:#ffffff;letter-spacing:.5px;">
                      coopperia<span style="color:#f3dfc8;">.art</span>
                    </div>
                    <div style="font-size:13px;color:#f3dfc8;margin-top:4px;">${isTr ? 'El yapımı bakır eserler' : 'Handcrafted Copper Masterpieces'}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:28px 24px;">
                    <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:20px;color:#3a2c22;margin:0 0 14px;">
                      ${isTr ? 'E-postanızı doğrulayın' : 'Verify your email'}
                    </h1>
                    <p style="font-size:15px;line-height:1.6;color:#4a3d33;margin:0 0 8px;">${t.greeting(opts.name || '')}</p>
                    <p style="font-size:15px;line-height:1.6;color:#4a3d33;margin:0 0 22px;">${t.intro}</p>
                    <div style="text-align:center;margin:26px 0;">
                      <a href="${opts.verifyUrl}" style="display:inline-block;background:#8b5e3c;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 30px;border-radius:9px;">${t.cta}</a>
                    </div>
                    <p style="font-size:13px;line-height:1.6;color:#7a6a5c;margin:0 0 6px;">${isTr ? 'Bağlantı 24 saat boyunca geçerlidir.' : 'This link is valid for 24 hours.'}</p>
                    <p style="font-size:12px;line-height:1.6;color:#9a8a7b;margin:0 0 18px;word-break:break-all;">${opts.verifyUrl}</p>
                    <hr style="border:none;border-top:1px solid #ece2d8;margin:0 0 16px;">
                    <p style="font-size:12px;line-height:1.6;color:#8a7a6b;margin:0 0 8px;">${t.expired}</p>
                    <p style="font-size:12px;line-height:1.6;color:#8a7a6b;margin:0;">${t.ignore}</p>
                  </td>
                </tr>
                <tr>
                  <td style="background:#faf6f1;padding:16px 24px;text-align:center;border-top:1px solid #ece2d8;">
                    <span style="font-size:12px;color:#9a8a7b;">${t.footer}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>`;

    const text = [
      isTr ? 'coopperia.art — El yapımı bakır eserler' : 'coopperia.art — Handcrafted Copper Masterpieces',
      '',
      isTr ? 'E-postanızı doğrulayın' : 'Verify your email',
      '',
      t.greeting(opts.name || ''),
      t.intro,
      '',
      `${t.cta}: ${opts.verifyUrl}`,
      '',
      isTr ? 'Bağlantı 24 saat boyunca geçerlidir.' : 'This link is valid for 24 hours.',
      t.expired,
      t.ignore,
      '',
      t.footer,
    ].join('\n');

    return sendEmail({ to: opts.to, subject, html, text });
  }