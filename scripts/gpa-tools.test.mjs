// Run: node scripts/gpa-tools.test.mjs   (needs Node >= 22.6 type stripping)
// Also proves every worked example printed on the guide pages.
import assert from 'node:assert/strict';
import * as G from '../src/scripts/gpa.ts';
import { PERCENT_BANDS, percentToGpa, cumulativeGpa, requiredGpa, gpaAfter, describeGpa, gpaWithBs, fillCredits } from '../src/scripts/gpa-tools.ts';

const near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m}: ${a} vs ${b}`);
const two = (n) => n.toFixed(2);

// Bands are contiguous, descending, and every letter exists on both scales.
for (let i = 0; i < PERCENT_BANDS.length; i++) {
  const b = PERCENT_BANDS[i];
  assert.ok(b.letter in G.SCALES.plus && b.letter in G.SCALES.p433, b.letter);
  if (i) assert.ok(b.min < PERCENT_BANDS[i - 1].min, 'descending');
}
// Every whole percent maps to the band whose label contains it.
for (let p = 0; p <= 100; p++) {
  const { letter } = percentToGpa(p);
  const b = PERCENT_BANDS.find((x) => x.letter === letter);
  if (b.label.startsWith('Below')) assert.ok(p < 65, `${p}`);
  else { const [lo, hi] = b.label.split('–').map(Number); assert.ok(p >= lo && p <= hi, `${p} in ${b.label}`); }
}
assert.equal(percentToGpa(90).points, 3.7);  // "Is 90% a 3.7 GPA?"
assert.equal(percentToGpa(85).letter, 'B');
assert.equal(percentToGpa(64.9).letter, 'D'); // rounds to 65
assert.equal(percentToGpa(64).letter, 'F');
assert.equal(percentToGpa(97).points433, 4.33);
assert.equal(percentToGpa(-1), null); assert.equal(percentToGpa(101), null); assert.equal(percentToGpa(NaN), null);

// cumulative
assert.equal(cumulativeGpa([]), null);
assert.equal(cumulativeGpa([{ gpa: 4, credits: 0 }]), null);
near(cumulativeGpa([{ gpa: 3, credits: 2 }, { gpa: 4, credits: 2 }]), 3.5, 'equal credits');

// requiredGpa and gpaAfter invert each other
near(gpaAfter(3.2, 10, requiredGpa(3.2, 10, 3.5, 5), 5), 3.5, 'round trip');

/* ---------- worked examples printed on the pages ---------- */
const mk = (grade, level = 'reg', credits = 1) => G.newClass({ grade, level, credits });
const run = (classes) => { const s = { ...G.fresh(), years: [{ id: 'y', name: 'x', classes }] }; const t = G.cumulative(s); return { u: G.gpa(t.qu, t.cr), w: G.gpa(t.qw, t.cr), t }; };

// how-to-calculate-gpa: unweighted 16.0 / 4.5 = 3.56
let r = run([mk('A'), mk('B+'), mk('B'), mk('A-'), mk('A', 'reg', 0.5)]);
near(r.t.qu, 16, 'how-to points'); near(r.t.cr, 4.5, 'how-to credits'); assert.equal(two(r.u), '3.56');
// how-to-calculate-gpa: weighted, Algebra II Honors + Biology AP, 17.5 / 4.5 = 3.89
r = run([mk('A'), mk('B+', 'hon'), mk('B', 'ap'), mk('A-'), mk('A', 'reg', 0.5)]);
near(r.t.qw, 17.5, 'how-to weighted points'); assert.equal(two(r.w), '3.89'); assert.equal(two(r.u), '3.56');
// how-to / cumulative page: 3.40 on 6 + 3.80 on 7 = 47.0 / 13 = 3.62, simple average 3.60
near(3.4 * 6 + 3.8 * 7, 47, 'cumulative points');
assert.equal(two(cumulativeGpa([{ gpa: 3.4, credits: 6 }, { gpa: 3.8, credits: 7 }])), '3.62');
// weighted-vs-unweighted: A AP, B Honors, A Regular
r = run([mk('A', 'ap'), mk('B', 'hon'), mk('A')]);
assert.equal(two(r.u), '3.67'); assert.equal(two(r.w), '4.17');
// weighted-vs-unweighted: same 4.20 weighted, different unweighted
r = run([mk('A', 'ap'), mk('A', 'ap'), mk('A', 'ap'), mk('A', 'ap'), mk('B')]);
assert.equal(two(r.w), '4.60'); assert.equal(two(r.u), '3.80');
r = run([mk('B', 'ap'), mk('B', 'ap'), mk('A', 'ap'), mk('A', 'ap'), mk('A', 'ap')]);
assert.equal(two(r.w), '4.60'); assert.equal(two(r.u), '3.60');
// weighted-vs-unweighted: dividing 5-scale by 5 × 4 is wrong for a mixed record
near(4.6 * 0.8, 3.68, 'scaling example');
// ap-honors: one AP A among 6 equal classes lifts weighted by 1/6
assert.equal(two(1 / 6), '0.17');
// raise page
assert.equal(two(requiredGpa(3.0, 12, 3.3, 6)), '3.90');
assert.equal(two(requiredGpa(3.0, 24, 3.3, 6)), '4.50');
assert.equal(two(gpaAfter(3.0, 24, 4.0, 6)), '3.20');
assert.equal(two(gpaAfter(3.0, 12, 4.0, 6)), '3.33');
// good-gpa page letter equivalents
assert.equal(G.SCALES.plus['A-'], 3.7); assert.equal(G.SCALES.plus['B+'], 3.3); assert.equal(G.SCALES.plus['C+'], 2.3); assert.equal(G.SCALES.plus['B-'], 2.7);
// good-gpa page: lookup, A/B mix table, freshman example (6 credits a year)
assert.deepEqual(describeGpa(3.75), { letter: 'A-', diff: 0.64 });
assert.deepEqual(describeGpa(3.0), { letter: 'B', diff: -0.11 });
assert.equal(describeGpa(3.11).diff, 0);
assert.equal(describeGpa(4.1), null); assert.equal(describeGpa(-1), null); assert.equal(describeGpa(NaN), null);
assert.equal(two(gpaWithBs(4, 1)), '3.75'); assert.equal(two(gpaWithBs(8, 2)), '3.75');
assert.equal(two(gpaWithBs(7, 3)), '3.57'); assert.equal(two(gpaWithBs(7, 2)), '3.71');
assert.equal(two(gpaWithBs(8, 1)), '3.88'); assert.equal(two(gpaWithBs(6, 1)), '3.83');
assert.equal(two(gpaAfter(3.0, 6, 3.7, 18)), '3.53');
assert.equal(two(gpaAfter(3.0, 18, 3.7, 6)), '3.18');
// ap-honors, home (es): same grades under three weighting rules
{
  const cls = [mk('A', 'ap'), mk('A', 'ap'), mk('B', 'ap'), mk('A', 'hon'), mk('B', 'hon'), mk('A'), mk('A')];
  const w = (honors, ap) => { const t = G.totals({ ...G.fresh(), honors, ap }, cls); return two(t.qw / t.cr); };
  assert.equal(two(run(cls).u), '3.71');
  assert.equal(w(0.3, 0.3), '3.93'); assert.equal(w(0.5, 1), '4.29'); assert.equal(w(1, 1), '4.43');
}
// weighted-vs-unweighted: highest weighted GPA with n AP classes out of 7
for (let n = 0; n <= 7; n++) assert.equal(two(run(Array.from({ length: 7 }, (_, i) => mk('A', i < n ? 'ap' : 'reg'))).w), two(4 + n / 7));
// home: semester class counted as a half credit, then wrongly as a full one
assert.equal(two(run([mk('A'), mk('C', 'reg', 0.5)]).u), '3.33'); assert.equal(two(run([mk('A'), mk('C')]).u), '3.00');
// gpa-scale-chart: five percentages, converted one by one and all at once
{
  const pc = [95, 88, 91, 84, 79], avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  assert.equal(two(avg(pc.map((p) => percentToGpa(p).points))), '3.26');
  assert.equal(two(avg(pc.map((p) => (p >= 90 ? 4 : p >= 80 ? 3 : 2)))), '3.20');
  assert.equal(avg(pc).toFixed(1), '87.4'); assert.equal(percentToGpa(avg(pc)).letter, 'B+');
}
// home: one better grade in a 1-credit class
assert.deepEqual([6, 12, 18, 24].map((c) => two(1 / c)), ['0.17', '0.08', '0.06', '0.04']);
assert.deepEqual([6, 12, 18, 24].map((c) => two(Math.round(30 / c) / 100)), ['0.05', '0.03', '0.02', '0.01']);
// cumulative page: credits are optional, all or none
assert.equal(two(cumulativeGpa(fillCredits([{ gpa: 3.4, credits: NaN }, { gpa: 3.8, credits: NaN }]))), '3.60');
assert.equal(two(cumulativeGpa(fillCredits([{ gpa: 3.4, credits: 6 }, { gpa: 3.8, credits: 7 }]))), '3.62');
assert.equal(fillCredits([{ gpa: 3.4, credits: 6 }, { gpa: 3.8, credits: NaN }]), null);
assert.deepEqual(fillCredits([]), []);
console.log('gpa-tools checks passed');
