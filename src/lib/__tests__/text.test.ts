import { authErrorMessage } from '../../features/auth/errors';
import { signInSchema } from '../../features/auth/validation';
import { he } from '../../strings/he';
import { cleanEmail, cleanUsername } from '../text';

describe('cleanEmail', () => {
  it('removes invisible RTL/LTR marks, spaces and uppercase', () => {
    expect(cleanEmail('‎Dana@Example.com‏ ')).toBe('dana@example.com');
    expect(cleanEmail('dana⁦@example.com⁩')).toBe('dana@example.com');
  });
  it('cleans usernames', () => {
    expect(cleanUsername('‏ori_g ')).toBe('ori_g');
  });
});

describe('email validation (regression: RTL keyboard marks rejected valid emails)', () => {
  it('accepts an email typed with hidden bidi marks and outputs the clean value', () => {
    const r = signInSchema.safeParse({ email: 'dana@example.com‏', password: 'x' });
    expect(r.success).toBe(true);
    expect(r.data?.email).toBe('dana@example.com');
  });
  it('still rejects real garbage', () => {
    expect(signInSchema.safeParse({ email: 'ori@', password: 'x' }).success).toBe(false);
  });
});

describe('authErrorMessage', () => {
  const m = he.auth.errors;
  it('maps Supabase error codes to Hebrew', () => {
    expect(authErrorMessage({ code: 'email_address_invalid', message: 'Email address "a@b.c" is invalid' })).toBe(m.emailRejected);
    expect(authErrorMessage({ code: 'over_email_send_rate_limit', message: 'email rate limit exceeded' })).toBe(m.emailRateLimit);
    expect(authErrorMessage({ code: 'email_address_not_authorized', message: 'Email address not authorized' })).toBe(m.emailNotAuthorized);
    expect(authErrorMessage({ message: 'Unsupported provider: provider is not enabled' })).toBe(m.providerDisabled);
    expect(authErrorMessage({ code: 'invalid_credentials', message: 'Invalid login credentials' })).toBe(m.badCredentials);
  });
  it('falls back to the original message', () => {
    expect(authErrorMessage(new Error('something new'))).toBe('something new');
  });
});
