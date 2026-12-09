import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { requireAdmin } from '@/lib/admin-auth';

export const runtime = 'nodejs';

// Keep under Vercel's 4.5 MB serverless request-body limit (server-side uploads).
const MAX_BYTES = 4 * 1024 * 1024;
const BUCKET = 'product-images';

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

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) {
      console.error('Upload misconfigured: missing Supabase URL or service role key');
      return NextResponse.json({ error: 'Storage is not configured' }, { status: 500 });
    }
    const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

    const pathname = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(pathname, f, { contentType: f.type, cacheControl: '3600' });
    if (uploadError) {
      console.error('Supabase storage upload error:', uploadError);
      return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(pathname);
    // Public URL stored directly in Product.images[] by the product form.
    return NextResponse.json({ url: data.publicUrl }, { status: 201 });
  } catch (e) {
    console.error('Upload failed:', e);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}