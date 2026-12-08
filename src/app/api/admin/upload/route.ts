import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { requireAdmin } from '@/lib/admin-auth';

export const runtime = 'nodejs';

// Stay under Vercel's 4.5 MB serverless request-body limit (server-side uploads).
const MAX_BYTES = 4 * 1024 * 1024;

const ALLOWED: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

export async function POST(request: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const formData = await request.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string' || file.size === 0) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    const f = file as File;
    if (!f.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Only image files are allowed' }, { status: 400 });
    }
    if (f.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Image too large (max 4MB)' }, { status: 400 });
    }

    const ext = ALLOWED[f.type];
    if (!ext) {
      return NextResponse.json({ error: 'Unsupported image type' }, { status: 400 });
    }

    const pathname = `product-images/${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const blob = await put(pathname, f, { access: 'public', addRandomSuffix: false });

    // blob.url is an absolute public URL (e.g. https://<store>.vercel-storage.com/...),
    // which the product form stores directly in Product.images[].
    return NextResponse.json({ url: blob.url }, { status: 201 });
  } catch (e) {
    console.error('Upload failed:', e);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}