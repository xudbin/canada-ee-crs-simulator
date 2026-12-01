import test from "node:test";
import assert from "node:assert/strict";
import { agePoints, calculate, labourMarketIntegration, MAX_CRS } from "../app/crs.ts";
import { dataUpdated, expressEntryAnnual, frenchAnnual, frenchRounds, ordinaryRounds } from "../app/draws.generated.ts";

const profile = {
  age: 40, spouse: false, education: "less", firstOfficial: "english",
  english: [0, 0, 0, 0], french: [0, 0, 0, 0], canadianWork: 0,
  highWageWork: "none", highWageOffer: "none", foreignWork: 0,
  spouseEducation: "less", spouseLanguage: [0, 0, 0, 0], spouseCanadianWork: 0,
  canadianStudy: "none", sibling: false, pnp: false, tradeCertificate: false, outsideQuebec: true,
};

test("IRCC age grid, every row and both spouse columns", () => {
  // [age from 17 through 45 inclusive, no spouse, accompanying spouse]
  const expected = [
    [0,0], [99,90], [105,95], [110,100], [110,100], [110,100], [110,100],
    [110,100], [110,100], [110,100], [110,100], [110,100], [110,100],
    [105,95], [99,90], [94,85], [88,80], [83,75], [77,70], [72,65],
    [66,60], [61,55], [55,50], [50,45], [39,35], [28,25], [17,15], [6,5], [0,0],
  ];
  expected.forEach(([alone, accompanied], i) => {
    assert.equal(agePoints(i + 17, false), alone, `age ${i + 17}, not accompanied`);
    assert.equal(agePoints(i + 17, true), accompanied, `age ${i + 17}, accompanied`);
  });
  assert.equal(agePoints(65, false), 0);
  assert.equal(calculate(profile).total, 50);
  assert.equal(calculate({ ...profile, spouse: true }).total, 45);
});

test("labour market: offer, work length and eligible tier, greater but not both", () => {
  for (const [tier, experienceScore, offerScore] of [
    ["none", 0, 0], ["tier13", 20, 50], ["tier15", 40, 70], ["tier20", 70, 100],
  ]) {
    assert.equal(labourMarketIntegration({ ...profile, canadianWork: 1, highWageWork: tier }).points, 40 + experienceScore);
    assert.equal(labourMarketIntegration({ ...profile, highWageOffer: tier }).points, offerScore);
  }
  assert.deepEqual(labourMarketIntegration({
    ...profile, canadianWork: 1, highWageWork: "tier13", highWageOffer: "tier20",
  }), { workLength: 40, highWageWork: 20, work: 60, offer: 100, points: 100 });
  assert.equal(labourMarketIntegration({ ...profile, canadianWork: 2, highWageWork: "tier20", highWageOffer: "tier20" }).points, 123);
  assert.equal(labourMarketIntegration({ ...profile, spouse: true, canadianWork: 2, highWageWork: "tier20" }).points, 116);
  assert.equal(labourMarketIntegration({ ...profile, highWageWork: "tier20" }).points, 0);
});

test("transferability uses actual qualifying work years even when offer wins", () => {
  const x = calculate({ ...profile, canadianWork: 1, highWageOffer: "tier20", education: "bachelor", english: [9, 9, 9, 9] });
  assert.equal(x.lmi.points, 100);
  assert.equal(x.skills.educationCanadianWork, 13);
  assert.equal(x.skills.educationLanguage, 25);
  assert.equal(x.skills.total, 38);
});

test("separate transferability caps for education and foreign work", () => {
  const base = { ...profile, canadianWork: 2, english: [9, 9, 9, 9] };
  assert.equal(calculate({ ...base, education: "master" }).skills.total, 50);
  assert.equal(calculate({ ...base, foreignWork: 3 }).skills.total, 50);
  assert.equal(calculate({ ...base, foreignWork: 3, education: "master", tradeCertificate: true }).skills.total, 100);
});

test("mixed language levels, French-first ordering, and spouse language", () => {
  const language = { ...profile, english: [10, 9, 8, 7], french: [10, 6, 7, 8] };
  assert.equal(calculate(language).core, 50 + 34 + 31 + 23 + 17 + 6 + 1 + 3 + 3);
  assert.equal(calculate({ ...language, firstOfficial: "french" }).core, 50 + 34 + 9 + 17 + 23 + 6 + 6 + 3 + 3);
  assert.equal(calculate({ ...language, spouse: true, spouseLanguage: [4, 5, 7, 9] }).spouse, 9);
  assert.equal(calculate(language).frenchBonus, 0);
  assert.equal(calculate({ ...profile, french: [7, 7, 7, 7], english: [5, 5, 5, 4] }).frenchBonus, 25);
  assert.equal(calculate({ ...profile, french: [7, 7, 7, 7], english: [5, 5, 5, 5] }).frenchBonus, 50);
});

test("statutory 1,270 total and 600 additional-point limit", () => {
  const top = { ...profile, age: 29, education: "phd", canadianWork: 5, highWageWork: "tier20",
    english: [10, 10, 10, 10], french: [10, 10, 10, 10], foreignWork: 3,
    pnp: true, sibling: true, canadianStudy: "threePlus",
  };
  assert.equal(calculate(top).extra, 600);
  assert.equal(calculate(top).core, 570);
  assert.equal(calculate(top).total, 1270);
  assert.equal(MAX_CRS, 1270);
  assert.equal(calculate({ ...top, spouse: true, spouseEducation: "phd", spouseLanguage: [9, 9, 9, 9], spouseCanadianWork: 5 }).total, 1270);
});

test("official draw snapshot: versioned French labels and general-only comparisons", () => {
  assert.ok(dataUpdated >= "2026-11-26");
  assert.ok(frenchRounds.some(({ date, crs, invitations }) => date === "2026-11-25" && crs === 401 && invitations === 6000));
  assert.ok(frenchAnnual.find(({ year }) => year === 2026).draws >= 13);
  assert.ok(expressEntryAnnual.find(({ year }) => year === 2026).draws >= 68);
  assert.equal(ordinaryRounds[0].date, "2024-04-23");
});
