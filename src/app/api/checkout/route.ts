import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { createCheckoutSession } from '@/lib/stripe';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const body = await request.json();
    const { items, shippingAddress, billingAddress, email, notes } = body;

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      );
    }

    if (!shippingAddress || !email) {
      return NextResponse.json(
        { error: 'Shipping address and email are required' },
        { status: 400 }
      );
    }

    // Validate stock for all items
    for (const item of items) {
      const product = await db.product.findUnique({
        where: { id: item.productId },
      });

      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: `Product ${item.name} is no longer available` },
          { status: 400 }
        );
      }

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Not enough stock for ${item.name}` },
          { status: 400 }
        );
      }
    }

    // Calculate totals
    const subtotal = items.reduce(
      (sum: number, item: { price: string | number; quantity: number }) => sum + Number(item.price) * item.quantity,
      0
    );

    // Get site settings for shipping and discount thresholds
    const settings = await db.siteSettings.findUnique({
      where: { id: 'singleton' },
    });

    const freeShippingThreshold = Number(settings?.freeShippingThreshold || 150);
    const discountThreshold = Number(settings?.discountThreshold || 250);
    const discountRate = Number(settings?.discountRate || 0.1);

    const shippingCost = subtotal >= freeShippingThreshold ? 0 : 15; // $15 shipping if under threshold
    const discount = subtotal >= discountThreshold ? subtotal * discountRate : 0;
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal - discount + shippingCost + tax;

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Create order
    const order = await db.order.create({
      data: {
        orderNumber,
        userId: session?.user?.id || null,
        email,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        subtotal,
        discount,
        shippingCost,
        tax,
        total,
        currency: 'USD',
        shippingAddress,
        billingAddress: billingAddress || shippingAddress,
        notes,
        items: {
          create: items.map((item: { productId: string; quantity: number; price: string | number; name: string; slug: string; images: string[]; shortDesc: string }) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            total: Number(item.price) * item.quantity,
            productSnapshot: {
              name: item.name,
              slug: item.slug,
              images: item.images,
              shortDesc: item.shortDesc,
            },
          })),
        },
      },
      include: {
        items: true,
      },
    });

    // Create Stripe checkout session
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const stripeSession = await createCheckoutSession({
      orderId: order.id,
      items: items.map((item: { name: string; price: string | number; quantity: number; images?: string[] }) => ({
        name: item.name,
        price: Number(item.price),
        quantity: item.quantity,
        images: item.images || [],
      })),
      successUrl: `${baseUrl}/checkout/success?orderId=${order.id}&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${baseUrl}/checkout?canceled=true`,
      customerEmail: email,
    });

    // Update order with Stripe session ID
    await db.order.update({
      where: { id: order.id },
      data: { stripeSessionId: stripeSession.id },
    });

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      checkoutUrl: stripeSession.url,
    });
  } catch (error) {
    console.error('Error creating checkout:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}