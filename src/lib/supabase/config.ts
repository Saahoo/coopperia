export class AuthConfigurationError extends Error {
  constructor() {
    super('Authentication is not configured. Contact the site administrator.');
    this.name = 'AuthConfigurationError';
  }
}

export function validateSupabaseConfig(url?: string, key?: string) {
  try {
    const parsed = new URL(url || '');
    if (!['https:', 'http:'].includes(parsed.protocol) || !parsed.hostname) throw new Error();
    if (!key || !(key.startsWith('sb_publishable_') || key.startsWith('sb_secret_') || /^[\w-]+\.[\w-]+\.[\w-]+$/.test(key))) throw new Error();
    return { url: url!, key };
  } catch {
    // Never include environment values or upstream responses in this error.
    throw new AuthConfigurationError();
  }
}

export function publicSupabaseConfig() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (key?.startsWith('sb_secret_')) throw new AuthConfigurationError();
  if (key?.split('.').length === 3) {
    try {
      const payload = JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload.role !== 'anon') throw new AuthConfigurationError();
    } catch { throw new AuthConfigurationError(); }
  }
  return validateSupabaseConfig(process.env.NEXT_PUBLIC_SUPABASE_URL, key);
}
