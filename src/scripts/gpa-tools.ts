// Pure math for the standalone GPA tools and the scale chart. No DOM. Tested by scripts/gpa-tools.test.mjs.
import { SCALES, letterFor } from './gpa.ts';

/** Percent bands for the plus/minus chart, best first. `min` is the lowest whole percent in the band. */
export const PERCENT_BANDS = [
  { letter: 'A+', min: 97, label: '97–100' },
  { letter: 'A', min: 93, label: '93–96' },
  { letter: 'A-', min: 90, label: '90–92' },
  { letter: 'B+', min: 87, label: '87–89' },
  { letter: 'B', min: 83, label: '83–86' },
  { letter: 'B-', min: 80, label: '80–82' },
  { letter: 'C+', min: 77, label: '77–79' },
  { letter: 'C', min: 73, label: '73–76' },
  { letter: 'C-', min: 70, label: '70–72' },
  { letter: 'D+', min: 67, label: '67–69' },
  { letter: 'D', min: 65, label: '65–66' },
  { letter: 'F', min: 0, label: 'Below 65' },
] as const;

/** Letter and points for a percentage on the chart above, or null if out of range. Fractions round to the nearest whole percent. */
export function percentToGpa(percent: number) {
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) return null;
  const p = Math.round(percent);
  const band = PERCENT_BANDS.find((b) => p >= b.min)!;
  return { letter: band.letter, points: SCALES.plus[band.letter], points433: SCALES.p433[band.letter] };
}

/** Average unweighted GPA of U.S. high school graduates (federal High School Transcript Study, 2019). */
export const NATIONAL_AVERAGE = 3.11;

/** Closest letter grade and distance from the national average for an unweighted GPA, or null if it is not on the 4.0 scale. */
export function describeGpa(gpa: number) {
  if (!Number.isFinite(gpa) || gpa < 0 || gpa > 4) return null;
  return { letter: letterFor('plus', gpa), diff: Math.round((gpa - NATIONAL_AVERAGE) * 100) / 100 };
}

/** Unweighted GPA for equal-credit classes where `bs` of them are B's and the rest A's. */
export const gpaWithBs = (classes: number, bs: number) => (4 * classes - bs) / classes;

/** Credits are optional: if no term has any (NaN), each term counts equally. Null when only some terms have them. */
export function fillCredits(terms: Term[]): Term[] | null {
  const blank = terms.filter((t) => Number.isNaN(t.credits)).length;
  if (!blank) return terms;
  return blank === terms.length ? terms.map((t) => ({ ...t, credits: 1 })) : null;
}

export type Term = { gpa: number; credits: number };

/** Credit-weighted GPA across terms. Null when there are no credits. */
export function cumulativeGpa(terms: Term[]): number | null {
  const credits = terms.reduce((sum, t) => sum + t.credits, 0);
  if (!(credits > 0)) return null;
  return terms.reduce((sum, t) => sum + t.gpa * t.credits, 0) / credits;
}

/** Average needed on the next credits to reach `target`. */
export const requiredGpa = (current: number, credits: number, target: number, nextCredits: number) =>
  (target * (credits + nextCredits) - current * credits) / nextCredits;

/** GPA after earning `termGpa` on the next credits. */
export const gpaAfter = (current: number, credits: number, termGpa: number, nextCredits: number) =>
  (current * credits + termGpa * nextCredits) / (credits + nextCredits);
