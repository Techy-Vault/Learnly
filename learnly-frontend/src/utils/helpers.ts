import type { Tier } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for merging tailwind classes.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ══════════════════════════════════════
// TIER HELPERS — guide.md §13 Feature 1
// ══════════════════════════════════════

/**
 * Returns the learning tier based on student age.
 * sprout:   3–8
 * scholar:  9–14
 * achiever: 15–18
 * builder:  19–24
 */
export function getTierFromAge(age: number): Tier {
  if (age >= 3 && age <= 8) return 'sprout';
  if (age >= 9 && age <= 14) return 'scholar';
  if (age >= 15 && age <= 18) return 'achiever';
  return 'builder';
}

/**
 * Returns a human-readable label for a tier.
 */
export function getTierLabel(tier: Tier): string {
  const labels: Record<Tier, string> = {
    sprout: 'Sprout',
    scholar: 'Scholar',
    achiever: 'Achiever',
    builder: 'Builder',
  };
  return labels[tier];
}

/**
 * Returns a short description of what a tier unlocks.
 */
export function getTierDescription(tier: Tier): string {
  const descriptions: Record<Tier, string> = {
    sprout: 'Rhymes, ABCs, and videos with Lumi',
    scholar: 'NCERT + KSEEB, AI tutor, audiobooks, quizzes',
    achiever: 'Board exam prep, PYQs, problem solving',
    builder: 'DSA sprints, mock interviews, placement prep',
  };
  return descriptions[tier];
}

// ══════════════════════════════════════
// INDIAN LANGUAGES — guide.md §1
// ══════════════════════════════════════
export const INDIAN_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া' },
] as const;

export type LanguageCode = (typeof INDIAN_LANGUAGES)[number]['code'];

// ══════════════════════════════════════
// DURATION FORMATTER
// ══════════════════════════════════════

/**
 * Converts seconds into MM:SS display string.
 */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * Converts seconds into a human-readable string like "12 min 34 sec".
 */
export function formatDurationLong(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s} sec`;
  if (s === 0) return `${m} min`;
  return `${m} min ${s} sec`;
}

// ══════════════════════════════════════
// DATE HELPERS
// ══════════════════════════════════════

/**
 * Returns "Today", "Yesterday", or the formatted date.
 */
export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const diff = now.setHours(0, 0, 0, 0) - date.setHours(0, 0, 0, 0);
  const diffDays = Math.round(diff / 86_400_000);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// ══════════════════════════════════════
// SCORE COLOR HELPER
// ══════════════════════════════════════

/**
 * Returns Tailwind text color class based on quiz score percentage.
 */
export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green';
  if (score >= 50) return 'text-amber';
  return 'text-red-600';
}
