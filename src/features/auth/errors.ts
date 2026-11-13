import { he } from '../../strings/he';

/** Turns Supabase auth errors into a clear Hebrew message (falls back to the original text). */
export function authErrorMessage(e: unknown): string {
  const err = e as { code?: string; message?: string } | null;
  const code = err?.code ?? '';
  const msg = err?.message ?? String(e);
  const m = he.auth.errors;

  if (code === 'email_address_invalid' || /email address .* is invalid/i.test(msg)) return m.emailRejected;
  if (code === 'email_address_not_authorized' || /not authorized/i.test(msg)) return m.emailNotAuthorized;
  if (code === 'over_email_send_rate_limit' || /rate limit/i.test(msg)) return m.emailRateLimit;
  if (code === 'user_already_exists' || code === 'email_exists' || /already registered/i.test(msg)) return m.emailTaken;
  if (code === 'email_not_confirmed' || /not confirmed/i.test(msg)) return m.emailNotConfirmed;
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(msg)) return m.badCredentials;
  if (code === 'weak_password') return m.shortPassword;
  if (code === 'same_password') return m.samePassword;
  if (code === 'reauthentication_needed') return m.reauthNeeded;
  if (/provider is not enabled|unsupported provider/i.test(msg)) return m.providerDisabled;
  if (/network request failed|fetch/i.test(msg)) return he.common.offline;
  return msg;
}
