import * as Crypto from 'expo-crypto';

export const newId = () => Crypto.randomUUID();

/** Deep copy for plain JSON data (programs, workouts). */
export const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
