import * as AppleAuthentication from 'expo-apple-authentication';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { supabase } from '../../lib/supabase';
import { cleanEmail, cleanUsername } from '../../lib/text';
import { useActiveWorkout } from '../../stores/activeWorkout';
import { useData } from '../../stores/data';
import type { Gender, Level, Profile } from '../../types/models';

WebBrowser.maybeCompleteAuthSession();

export interface SignUpInput {
  email: string;
  password: string;
  full_name: string;
  username: string;
  birth_date: string;
  gender: Gender | null;
  weight_kg: number | null;
  height_cm: number | null;
  level: Level | null;
}

export async function usernameAvailable(username: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('username_available', { p_username: cleanUsername(username) });
  if (error) throw error;
  return Boolean(data);
}

/** Profile fields go in user metadata; a DB trigger creates the profile row (see migration). */
export async function signUpEmail(input: SignUpInput) {
  const { email, password, ...meta } = input;
  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail(email),
    password,
    options: {
      emailRedirectTo: Linking.createURL('auth-callback'),
      data: {
        ...meta,
        gender: meta.gender ?? '',
        level: meta.level ?? '',
        weight_kg: meta.weight_kg ?? '',
        height_cm: meta.height_cm ?? '',
      },
    },
  });
  if (error) throw error;
  return { needsEmailConfirm: !data.session };
}

export async function signInEmail(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail(email), password });
  if (error) throw error;
}

/**
 * Web page that forwards the reset link into the app (docs/reset.html on plato-site). Mail apps and
 * Supabase's redirect check handle an https link more reliably than an app link; the page then opens
 * `app` with the code. Its address must be in Supabase → Authentication → Redirect URLs.
 */
export const RESET_BRIDGE_URL = 'https://ori23121997.github.io/plato-site/reset.html';

/** The emailed link opens the bridge page, which opens `app/reset-password.tsx` to choose the new password. */
export async function resetPassword(email: string) {
  const app = Linking.createURL('reset-password'); // plato://… in the real app, exp://… in Expo Go
  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail(email), {
    redirectTo: `${RESET_BRIDGE_URL}?app=${encodeURIComponent(app)}`,
  });
  if (error) throw error;
}

// Google sign-in does not work yet (the cause was not investigated), so its button is hidden unless
// EXPO_PUBLIC_ENABLE_GOOGLE is 'true'. The code is kept for when it is fixed.
export const googleEnabled = process.env.EXPO_PUBLIC_ENABLE_GOOGLE === 'true';

/** Google via Supabase's browser OAuth flow (Expo Go, no paid account needed). Off: see googleEnabled. */
export async function signInGoogle(): Promise<boolean> {
  const redirectTo = Linking.createURL('auth-callback');
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;
  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type !== 'success') return false;
  const code = Linking.parse(res.url).queryParams?.code;
  if (typeof code !== 'string') throw new Error('Missing auth code');
  const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
  if (exErr) throw exErr;
  return true;
}

// Prepared for the App Store, not published: Sign in with Apple needs a paid Apple Developer account and a
// store build, so it is off (EXPO_PUBLIC_ENABLE_APPLE=false) and has never run against the real Apple service.
export const appleEnabled = process.env.EXPO_PUBLIC_ENABLE_APPLE === 'true';

/** Native Sign in with Apple. Off unless EXPO_PUBLIC_ENABLE_APPLE is 'true' (see above). */
export async function signInApple(): Promise<boolean> {
  try {
    const cred = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
    if (!cred.identityToken) throw new Error('No identity token from Apple');
    const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken });
    if (error) throw error;
    // Apple only shares the name on the very first sign-in — keep it for "complete profile".
    const name = [cred.fullName?.givenName, cred.fullName?.familyName].filter(Boolean).join(' ');
    if (name) await supabase.auth.updateUser({ data: { full_name: name } });
    return true;
  } catch (e: unknown) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return false;
    throw e;
  }
}

export async function createProfile(p: Omit<Profile, 'avatar_url' | 'goal'>, weight_kg: number | null) {
  const { data, error } = await supabase.from('profiles').insert(p).select().single();
  if (error) throw error;
  if (weight_kg != null || p.height_cm != null) {
    await supabase.from('body_measurements').insert({ user_id: p.id, weight_kg, height_cm: p.height_cm });
  }
  return data as Profile;
}

/** Supabase emails a confirmation link; the address changes only after it's clicked. */
export async function changeEmail(email: string) {
  const { error } = await supabase.auth.updateUser(
    { email: cleanEmail(email) },
    { emailRedirectTo: Linking.createURL('auth-callback') },
  );
  if (error) throw error;
}

export async function changePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

/**
 * Tries to send waiting changes, then counts the items (a workout, a program, the profile…) that still
 * haven't reached the server: queued ones and ones the server rejected. Signing out deletes them from the
 * phone, so the settings screen asks first when this is more than 0.
 */
export async function unsyncedItemsAfterSync(): Promise<number> {
  await useData.getState().sync();
  const { outbox, failed } = useData.getState();
  return new Set([...outbox, ...failed].map((o) => o.ref ?? o.id)).size;
}

/** Signs out and clears this phone's copy of the data, including anything not yet sent (see above). */
export async function signOut() {
  await useData.getState().sync(); // try to push anything pending first
  useActiveWorkout.getState().clear();
  useData.getState().reset();
  await supabase.auth.signOut();
}

export async function deleteAccount() {
  const userId = useData.getState().userId;
  if (userId) {
    // the photo must be gone before the account is: afterwards nobody can remove it any more
    const { data: files, error: listErr } = await supabase.storage.from('avatars').list(userId);
    if (listErr) throw listErr;
    if (files?.length) {
      const { error: rmErr } = await supabase.storage.from('avatars').remove(files.map((f) => `${userId}/${f.name}`));
      if (rmErr) throw rmErr;
    }
  }
  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;
  useActiveWorkout.getState().clear();
  useData.getState().reset();
  await supabase.auth.signOut({ scope: 'local' });
}
