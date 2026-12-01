// Scoring grid: https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html
export type Levels = [number, number, number, number];
export type WageTier = "none" | "tier13" | "tier15" | "tier20";

export type Education =
  | "less"
  | "secondary"
  | "oneYear"
  | "twoYear"
  | "bachelor"
  | "twoOrMore"
  | "master"
  | "phd";

export type Profile = {
  age: number;
  spouse: boolean;
  education: Education;
  firstOfficial: "english" | "french";
  english: Levels;
  french: Levels;
  canadianWork: number;
  highWageWork: WageTier;
  highWageOffer: WageTier;
  foreignWork: number;
  spouseEducation: Education;
  spouseLanguage: Levels;
  spouseCanadianWork: number;
  canadianStudy: "none" | "oneTwo" | "threePlus";
  sibling: boolean;
  pnp: boolean;
  tradeCertificate: boolean;
  outsideQuebec: boolean;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const MAX_CRS = 1270;
export const RULES_EFFECTIVE = "2026-11-03";

const withoutSpouseAge = [99, 105, ...Array<number>(10).fill(110), 105, 99, 94, 88, 83, 77, 72, 66, 61, 55, 50, 39, 28, 17, 6];
const withSpouseAge = [90, 95, ...Array<number>(10).fill(100), 95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 35, 25, 15, 5];

export function agePoints(age: number, spouse: boolean) {
  return (spouse ? withSpouseAge : withoutSpouseAge)[age - 18] ?? 0;
}

function educationPoints(level: Education, spouse: boolean) {
  const single: Record<Education, number> = {
    less: 0,
    secondary: 30,
    oneYear: 90,
    twoYear: 98,
    bachelor: 120,
    twoOrMore: 128,
    master: 135,
    phd: 150,
  };
  const withSpouse: Record<Education, number> = {
    less: 0,
    secondary: 28,
    oneYear: 84,
    twoYear: 91,
    bachelor: 112,
    twoOrMore: 119,
    master: 126,
    phd: 140,
  };
  return spouse ? withSpouse[level] : single[level];
}

function firstLanguagePerAbility(clb: number, spouse: boolean) {
  if (clb < 4) return 0;
  if (clb <= 5) return 6;
  if (clb === 6) return spouse ? 8 : 9;
  if (clb === 7) return spouse ? 16 : 17;
  if (clb === 8) return spouse ? 22 : 23;
  if (clb === 9) return spouse ? 29 : 31;
  return spouse ? 32 : 34;
}

function secondLanguagePerAbility(clb: number) {
  if (clb < 5) return 0;
  if (clb <= 6) return 1;
  if (clb <= 8) return 3;
  return 6;
}

function canadianWorkPoints(years: number, spouse: boolean) {
  const y = clamp(years, 0, 5);
  const single = [0, 40, 53, 64, 72, 80];
  const withSpouse = [0, 35, 46, 56, 63, 70];
  return spouse ? withSpouse[y] : single[y];
}

function spouseEducationPoints(level: Education) {
  const table: Record<Education, number> = {
    less: 0,
    secondary: 2,
    oneYear: 6,
    twoYear: 7,
    bachelor: 8,
    twoOrMore: 9,
    master: 10,
    phd: 10,
  };
  return table[level];
}

function spouseLanguagePoints(levels: Levels) {
  return levels.reduce((sum, clb) => sum + (clb < 5 ? 0 : clb <= 6 ? 1 : clb <= 8 ? 3 : 5), 0);
}

export function labourMarketIntegration(profile: Pick<Profile, "canadianWork" | "spouse" | "highWageWork" | "highWageOffer">) {
  const workLength = canadianWorkPoints(profile.canadianWork, profile.spouse);
  const highWageWork = profile.canadianWork >= 1
    ? { none: 0, tier13: 20, tier15: 40, tier20: 70 }[profile.highWageWork]
    : 0;
  const offer = { none: 0, tier13: 50, tier15: 70, tier20: 100 }[profile.highWageOffer];
  const work = workLength + highWageWork;
  return { workLength, highWageWork, work, offer, points: Math.max(work, offer) };
}

function spouseCanadianWorkPoints(years: number) {
  return [0, 5, 7, 8, 9, 10][clamp(years, 0, 5)];
}

function isPostSecondary(level: Education) {
  return !["less", "secondary"].includes(level);
}

function isHigherTransferCredential(level: Education) {
  return ["twoOrMore", "master", "phd"].includes(level);
}

function transferability(profile: Profile) {
  const clb = Math.min(...profile[profile.firstOfficial]);
  const hasClb7 = clb >= 7;
  const hasClb9 = clb >= 9;
  const postSecondary = isPostSecondary(profile.education);
  const longCredential = isHigherTransferCredential(profile.education);

  const educationLanguage =
    postSecondary && hasClb7
      ? longCredential
        ? hasClb9
          ? 50
          : 25
        : hasClb9
          ? 25
          : 13
      : 0;

  const educationCanadianWork = postSecondary
    ? profile.canadianWork >= 2
      ? longCredential
        ? 50
        : 25
      : profile.canadianWork >= 1
        ? longCredential
          ? 25
          : 13
        : 0
    : 0;

  const foreignLanguage =
    profile.foreignWork >= 3 && hasClb7
      ? hasClb9
        ? 50
        : 25
      : profile.foreignWork >= 1 && hasClb7
        ? hasClb9
          ? 25
          : 13
        : 0;

  const foreignCanadianWork =
    profile.foreignWork >= 3 && profile.canadianWork >= 1
      ? profile.canadianWork >= 2
        ? 50
        : 25
      : profile.foreignWork >= 1 && profile.canadianWork >= 1
        ? profile.canadianWork >= 2
          ? 25
          : 13
        : 0;

  const certificate =
    profile.tradeCertificate && clb >= 5 ? (clb >= 7 ? 50 : 25) : 0;

  const raw = Math.min(50, educationLanguage + educationCanadianWork)
    + Math.min(50, foreignLanguage + foreignCanadianWork)
    + certificate;

  return {
    educationLanguage,
    educationCanadianWork,
    foreignLanguage,
    foreignCanadianWork,
    certificate,
    total: Math.min(raw, 100),
  };
}

export function calculate(profile: Profile) {
  const primary = profile[profile.firstOfficial];
  const secondary = profile[profile.firstOfficial === "english" ? "french" : "english"];
  const age = agePoints(profile.age, profile.spouse);
  const lmi = labourMarketIntegration(profile);
  const core = age
    + educationPoints(profile.education, profile.spouse)
    + primary.reduce((sum, level) => sum + firstLanguagePerAbility(level, profile.spouse), 0)
    + Math.min(secondary.reduce((sum, level) => sum + secondLanguagePerAbility(level), 0), profile.spouse ? 22 : 24)
    + lmi.points;

  const spouse = profile.spouse
    ? spouseEducationPoints(profile.spouseEducation) +
      spouseLanguagePoints(profile.spouseLanguage) +
      spouseCanadianWorkPoints(profile.spouseCanadianWork)
    : 0;

  const skills = transferability(profile);
  const frenchBonus = Math.min(...profile.french) >= 7
    ? (Math.min(...profile.english) >= 5 ? 50 : 25)
    : 0;
  const extra = Math.min(600,
    frenchBonus
    + (profile.canadianStudy === "oneTwo" ? 15 : profile.canadianStudy === "threePlus" ? 30 : 0)
    + (profile.sibling ? 15 : 0)
    + (profile.pnp ? 600 : 0),
  );

  return {
    age,
    lmi,
    core,
    spouse,
    skills,
    frenchBonus,
    extra,
    total: core + spouse + skills.total + extra,
  };
}
