// The signed-in person's own account: name, contact details, photo and password.
// These endpoints are the panel's assumption of the backend contract. If the backend uses other paths or field
// names, change them here only: the profile page and the first-login dialog both go through this file.
import { patch, post, upload } from '@/lib/api';
import type { User } from '@/lib/types';

export interface ProfileFields { name: string; email: string; phone: string }

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const PHOTO_MAX_BYTES = 2 * 1024 * 1024;
export const PASSWORD_MIN = 8;

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
/** Ten-digit Indian mobile, with or without +91. */
const phoneDigits = (s: string) => {
  const d = s.replace(/\D/g, '');
  return d.length === 12 && d.startsWith('91') ? d.slice(2) : d;
};

export const profileFieldsOf = (u: User | null): ProfileFields => ({
  name: u?.name ?? '',
  email: u?.email ?? '',
  phone: u?.phone ? phoneDigits(u.phone) : '',
});

export function profileErrors(f: ProfileFields) {
  const e: Partial<Record<keyof ProfileFields, string>> = {};
  if (f.name.trim().length < 2) e.name = 'Enter your full name.';
  if (f.email.trim() && !isEmail(f.email.trim())) e.email = 'Enter a valid email address.';
  if (f.phone && !/^[6-9]\d{9}$/.test(phoneDigits(f.phone))) e.phone = 'Enter a 10-digit mobile number.';
  return e;
}

/** Saves name and contact details. Empty contact fields are not sent, so they are never cleared by mistake. */
export function saveProfile(f: ProfileFields) {
  const body: Record<string, string> = { name: f.name.trim() };
  if (f.email.trim()) body.email = f.email.trim().toLowerCase();
  if (f.phone) body.phone = `+91${phoneDigits(f.phone)}`;
  return patch<User>('/auth/me', body);
}

export function photoError(file: File) {
  if (!PHOTO_TYPES.includes(file.type)) return 'Choose a JPG, PNG or WebP picture.';
  if (file.size > PHOTO_MAX_BYTES) return 'The picture must be smaller than 2 MB.';
  return null;
}

export function uploadPhoto(file: File) {
  const form = new FormData();
  form.append('photo', file);
  return upload<User>('/auth/me/photo', form);
}

export function passwordErrors(p: { current: string; next: string; confirm: string }, hasPassword: boolean) {
  const e: Partial<Record<'current' | 'next' | 'confirm', string>> = {};
  if (hasPassword && !p.current) e.current = 'Enter your current password.';
  if (p.next.length < PASSWORD_MIN) e.next = `Use at least ${PASSWORD_MIN} characters.`;
  else if (!/[A-Za-z]/.test(p.next) || !/\d/.test(p.next)) e.next = 'Use both letters and numbers.';
  else if (hasPassword && p.next === p.current) e.next = 'Choose a password different from the current one.';
  if (p.confirm !== p.next) e.confirm = 'The passwords do not match.';
  return e;
}

/** Sets a first password, or changes it (then the current one is needed). */
export function changePassword(p: { current: string; next: string }, hasPassword: boolean) {
  return post('/auth/password/change', hasPassword ? { currentPassword: p.current, newPassword: p.next } : { newPassword: p.next });
}
