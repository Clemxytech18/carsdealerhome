import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL || 'https://qfbimmkymgdpwwtorekq.supabase.co';
// This is a browser-public publishable key, not a service-role/admin credential.
// Keeping the public project fallback lets GitHub imports build on Vercel without
// accidentally shipping an app with authentication disabled.
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  (url === 'https://qfbimmkymgdpwwtorekq.supabase.co'
    ? 'sb_publishable_KOS0-a-vSNhQBjoBnPKw3Q_WYEq-XqY'
    : '');
export const supabase = key
  ? createClient(url, key, {
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            signal: AbortSignal.any([
              ...(init?.signal ? [init.signal] : []),
              AbortSignal.timeout(10000),
            ]),
          }),
      },
    })
  : null;
export const configurationMessage =
  'Account features need the Supabase publishable key and database migration. Browsing and saved cars work in the meantime.';
