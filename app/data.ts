export type AnnualScore = {
  year: number;
  draws: number;
  min: number;
  avg: number;
  max: number;
};

export type DrawRound = {
  date: string;
  crs: number;
  invitations: number;
};

export { dataUpdated, expressEntryAnnual, frenchAnnual, ordinaryAnnual, frenchRounds, ordinaryRounds } from "./draws.generated";

export const OFFICIAL_CALCULATOR = "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score.html";
export const HIGH_WAGE_OCCUPATIONS = "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/high-wage-occupations.html";

export const officialSources = [
  {
    label: "IRCC Express Entry rounds of invitations",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations.html",
  },
  {
    label: "IRCC category-based selection: French-language proficiency",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations/category-based-selection.html",
  },
  {
    label: "IRCC CRS score tool",
    href: OFFICIAL_CALCULATOR,
  },
  {
    label: "IRCC CRS criteria",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html",
  },
  { label: "IRCC NOC high-wage occupations", href: HIGH_WAGE_OCCUPATIONS },
  {
    label: "IRCC November 2026 changes",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/changes.html",
  },
];
