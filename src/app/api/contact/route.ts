import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendContactFormEmail, sendNewsletterConfirmationEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, name, email, message } = body;

    if (type === 'newsletter') {
      if (!email) {
        return NextResponse.json(
          { error: 'Email is required' },
          { status: 400 }
        );
      }

      // Subscribe to newsletter
      await db.newsletterSubscription.upsert({
        where: { email },
        update: { isActive: true },
        create: { email },
      });

      // Send confirmation email
      await sendNewsletterConfirmationEmail(email);

      return NextResponse.json({ success: true });
    }

    // Contact form
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required' },
        { status: 400 }
      );
    }

    // Send email to admin
    await sendContactFormEmail(name, email, message);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing contact form:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}