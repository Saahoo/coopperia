import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { constructWebhookEvent } from '@/lib/stripe';
import { sendOrderConfirmationEmail, sendShippingConfirmationEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing stripe-signature header' },
        { status: 400 }
      );
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
    const event = await constructWebhookEvent(body, signature, webhookSecret);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const orderId = session.metadata?.orderId;

        if (!orderId) {
          console.error('No orderId in session metadata');
          break;
        }

        // Update order with payment info
        const order = await db.order.update({
          where: { id: orderId },
          data: {
            paymentStatus: 'SUCCEEDED',
            status: 'PROCESSING',
            stripePaymentIntentId: session.payment_intent as string,
          },
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        });

        // Decrease stock for each item
        for (const item of order.items) {
          await db.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                decrement: item.quantity,
              },
            },
          });
        }

        // Clear user's cart if logged in
        if (order.userId) {
          await db.cartItem.deleteMany({
            where: { cart: { userId: order.userId } },
          });
        }

        // Send order confirmation email
        await sendOrderConfirmationEmail(
          order.email,
          order.orderNumber,
          order.items.map((item) => ({
            name: (typeof item.productSnapshot === 'object' && item.productSnapshot !== null && 'name' in item.productSnapshot) ? (item.productSnapshot as any).name : '',
            quantity: item.quantity,
            price: Number(item.price),
          })),
          Number(order.total),
          order.shippingAddress as Record<string, string>
        );

        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        const orderId = paymentIntent.metadata?.orderId;

        if (orderId) {
          await db.order.update({
            where: { id: orderId },
            data: {
              paymentStatus: 'FAILED',
              status: 'CANCELLED',
            },
          });
        }
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object;
        const paymentIntentId = charge.payment_intent as string;

        if (paymentIntentId) {
          const order = await db.order.findFirst({
            where: { stripePaymentIntentId: paymentIntentId },
          });

          if (order) {
            const refundAmount = Number(charge.amount_refunded) / 100;
            const totalAmount = Number(order.total);

            await db.order.update({
              where: { id: order.id },
              data: {
                paymentStatus:
                  refundAmount >= totalAmount ? 'REFUNDED' : 'PARTIALLY_REFUNDED',
                status: refundAmount >= totalAmount ? 'REFUNDED' : order.status,
              },
            });
          }
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}