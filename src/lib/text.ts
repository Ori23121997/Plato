// iOS can insert invisible bidi marks (LRM/RLM, isolates, zero-width chars) into text typed while the
// app runs in forced RTL. They make otherwise-valid emails and usernames fail validation, so strip them.
const INVISIBLE = /[​-‏‪-‮⁠-⁩﻿]/g;

export const stripInvisible = (s: string) => s.replace(INVISIBLE, '');

export const cleanEmail = (s: string) => stripInvisible(s).replace(/\s+/g, '').toLowerCase();

export const cleanUsername = (s: string) => stripInvisible(s).trim();
