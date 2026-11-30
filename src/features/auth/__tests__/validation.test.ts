import { he } from '../../../strings/he';
import { profileSchema, signInSchema, signUpSchema } from '../validation';

const e = he.auth.errors;
const HEBREW = /[֐-׿]/;

const valid = {
  full_name: 'אורי גרשטיין',
  username: 'ori_g',
  birth_date: '2000-05-15',
  gender: null,
  weight_kg: null,
  height_cm: null,
  level: null,
};

/** The message the form shows per field (the first issue, like zodResolver), or {} when valid. */
function errors(schema: { safeParse: (v: unknown) => any }, value: unknown): Record<string, string> {
  const r = schema.safeParse(value);
  if (r.success) return {};
  const out: Record<string, string> = {};
  for (const i of r.error.issues) out[i.path.join('.')] ??= i.message;
  return out;
}
const profileErrors = (patch: Record<string, unknown>) => errors(profileSchema, { ...valid, ...patch });

/** Runs `fn` with today = `y-m-d` 12:00 local time. */
function onDay(y: number, m: number, d: number, fn: () => void) {
  jest.useFakeTimers({ now: new Date(y, m - 1, d, 12) });
  try {
    fn();
  } finally {
    jest.useRealTimers();
  }
}

describe('minimum age 13', () => {
  it('accepts someone whose 13th birthday is today, rejects the day before', () => {
    onDay(2026, 11, 21, () => {
      expect(profileErrors({ birth_date: '2013-11-21' })).toEqual({});
      expect(profileErrors({ birth_date: '2013-11-22' })).toEqual({ birth_date: e.tooYoung });
      expect(profileErrors({ birth_date: '2013-11-20' })).toEqual({});
    });
  });

  it('uses the month too, not just the year', () => {
    onDay(2026, 3, 10, () => {
      expect(profileErrors({ birth_date: '2013-12-01' })).toEqual({ birth_date: e.tooYoung }); // 12 until December
      expect(profileErrors({ birth_date: '2013-01-31' })).toEqual({});
    });
  });

  it('born on 29 February: turns 13 on 1 March in a non-leap year', () => {
    onDay(2025, 2, 28, () => expect(profileErrors({ birth_date: '2012-02-29' })).toEqual({ birth_date: e.tooYoung }));
    onDay(2025, 3, 1, () => expect(profileErrors({ birth_date: '2012-02-29' })).toEqual({}));
  });

  it('works just after midnight on the birthday', () => {
    jest.useFakeTimers({ now: new Date(2026, 10, 21, 0, 5) });
    try {
      expect(profileErrors({ birth_date: '2013-11-21' })).toEqual({});
    } finally {
      jest.useRealTimers();
    }
  });

  // Time zones: age() used to parse "YYYY-MM-DD" with new Date() (UTC midnight), so west of UTC a
  // 12-year-old passed the day before turning 13. Jest can't switch time zones mid-run (and ignores
  // TZ at startup on Windows), so this one was checked by hand in New York and Los Angeles time.

  it('a missing birth date asks the user to pick one', () => {
    expect(profileErrors({ birth_date: '' })).toEqual({ birth_date: e.birthDate });
    expect(profileErrors({ birth_date: undefined })).toEqual({ birth_date: e.birthDate });
  });
});

describe('profile fields (must match the database checks in 0001_init.sql)', () => {
  it('full name: 2–80 characters after trimming, and the saved value is trimmed', () => {
    expect(profileErrors({ full_name: '  א  ' })).toEqual({ full_name: e.nameShort });
    expect(profileErrors({ full_name: 'א'.repeat(80) })).toEqual({});
    expect(profileErrors({ full_name: 'א'.repeat(81) })).toHaveProperty('full_name');
    expect(profileSchema.parse({ ...valid, full_name: '  אורי  ' }).full_name).toBe('אורי');
  });

  it('username: same rule as the database (3–24 of a-z A-Z 0-9 _ .)', () => {
    for (const ok of ['ori', 'Ori.G_1', 'a'.repeat(24)]) expect(profileErrors({ username: ok })).toEqual({});
    for (const bad of ['ab', 'a'.repeat(25), 'אורי', 'ori g', 'ori-g', 'ori@g'])
      expect(profileErrors({ username: bad })).toEqual({ username: e.usernameFormat });
  });

  it('username: invisible RTL marks and edge spaces are removed before checking', () => {
    const r = profileSchema.safeParse({ ...valid, username: '‏ ori_g ‎' });
    expect(r.success).toBe(true);
    expect(r.data?.username).toBe('ori_g');
  });

  it('weight 20–400 kg and height 50–260 cm, or empty', () => {
    expect(profileErrors({ weight_kg: 20, height_cm: 50 })).toEqual({});
    expect(profileErrors({ weight_kg: 400, height_cm: 260 })).toEqual({});
    expect(profileErrors({ weight_kg: 72.5, height_cm: 178.5 })).toEqual({});
    expect(Object.keys(profileErrors({ weight_kg: 19.9, height_cm: 260.1 })).sort()).toEqual(['height_cm', 'weight_kg']);
    expect(profileErrors({ weight_kg: NaN })).toHaveProperty('weight_kg'); // e.g. "1.2.3" typed into the field
  });

  it('gender and level only accept known values', () => {
    expect(profileErrors({ gender: 'female', level: 'pro' })).toEqual({});
    expect(Object.keys(profileErrors({ gender: 'x', level: 'expert' })).sort()).toEqual(['gender', 'level']);
  });

  // Regression: these rules had no message, so the form showed Zod's English text
  // (e.g. "Too small: expected number to be >=20") in a Hebrew-only app.
  it('every error the form can show is in Hebrew', () => {
    expect(profileErrors({ weight_kg: 10, height_cm: 300, full_name: 'א'.repeat(81) })).toEqual({
      weight_kg: e.weightRange,
      height_cm: e.heightRange,
      full_name: e.nameLong,
    });
    expect(profileErrors({ weight_kg: NaN, height_cm: NaN })).toEqual({ weight_kg: e.weightRange, height_cm: e.heightRange });
    for (const msg of [e.weightRange, e.heightRange, e.nameLong]) expect(msg).toMatch(HEBREW);
  });
});

describe('sign up', () => {
  const signUp = { ...valid, email: 'ori@gmail.com', password: 'secret123', confirm: 'secret123' };

  it('accepts a valid form and cleans the email', () => {
    const r = signUpSchema.safeParse({ ...signUp, email: ' ‎Ori@Gmail.COM ' });
    expect(r.success).toBe(true);
    expect(r.data?.email).toBe('ori@gmail.com');
  });

  it('password needs at least 8 characters', () => {
    expect(errors(signUpSchema, { ...signUp, password: '1234567', confirm: '1234567' })).toEqual({ password: e.shortPassword });
    expect(errors(signUpSchema, { ...signUp, password: '12345678', confirm: '12345678' })).toEqual({});
  });

  it('a password mismatch is shown on the confirm field', () => {
    expect(errors(signUpSchema, { ...signUp, confirm: 'secret124' })).toEqual({ confirm: e.passwordsMismatch });
  });

  it('a bad email is rejected with the Hebrew message', () => {
    expect(errors(signUpSchema, { ...signUp, email: 'ori@gmail' })).toEqual({ email: e.invalidEmail });
  });

  it('checks the profile fields too', () => {
    expect(errors(signUpSchema, { ...signUp, username: 'אורי' })).toEqual({ username: e.usernameFormat });
  });
});

describe('sign in', () => {
  it('needs a password, but any length (old accounts may have short ones)', () => {
    expect(errors(signInSchema, { email: 'ori@gmail.com', password: '' })).toEqual({ password: he.common.required });
    expect(errors(signInSchema, { email: 'ori@gmail.com', password: 'x' })).toEqual({});
  });
});
