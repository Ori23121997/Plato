import { z } from 'zod';

import { cleanEmail, cleanUsername } from '../../lib/text';
import { he } from '../../strings/he';

const e = he.auth.errors;

// Age on the local calendar. "YYYY-MM-DD" is split by hand: new Date(iso) would read it as UTC
// midnight, which is the previous day west of UTC and let someone pass a day before turning 13.
const age = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  const now = new Date();
  let a = now.getFullYear() - y;
  if (now < new Date(now.getFullYear(), m - 1, d)) a--;
  return a;
};

const optionalNumber = (min: number, max: number, message: string) =>
  z.number({ error: message }).min(min, message).max(max, message).nullable();

export const profileFields = {
  full_name: z.string().trim().min(2, e.nameShort).max(80, e.nameLong),
  username: z.string().overwrite(cleanUsername).regex(/^[a-zA-Z0-9_.]{3,24}$/, e.usernameFormat),
  birth_date: z
    .string({ error: e.birthDate })
    .min(1, e.birthDate)
    .refine((v) => age(v) >= 13, e.tooYoung),
  gender: z.enum(['male', 'female', 'other', 'prefer_not']).nullable(),
  weight_kg: optionalNumber(20, 400, e.weightRange),
  height_cm: optionalNumber(50, 260, e.heightRange),
  level: z.enum(['beginner', 'intermediate', 'advanced', 'pro']).nullable(),
};

export const profileSchema = z.object(profileFields);
export type ProfileForm = z.infer<typeof profileSchema>;

export const signUpSchema = z
  .object({
    ...profileFields,
    email: z.string().overwrite(cleanEmail).email(e.invalidEmail),
    password: z.string().min(8, e.shortPassword),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: e.passwordsMismatch, path: ['confirm'] });
export type SignUpForm = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: z.string().overwrite(cleanEmail).email(e.invalidEmail),
  password: z.string().min(1, he.common.required),
});
export type SignInForm = z.infer<typeof signInSchema>;
