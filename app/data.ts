export type AnnualScore = {
  year: number;
  draws: number;
  min: number;
  avg: number;
  max: number;
};

export type FrenchRound = {
  date: string;
  crs: number;
  invitations: number;
};

export const dataUpdated = "2026-05-28";

export const expressEntryAnnual: AnnualScore[] = [
  { year: 2017, draws: 30, min: 199, avg: 443, max: 775 },
  { year: 2018, draws: 28, min: 284, avg: 449, max: 902 },
  { year: 2019, draws: 26, min: 332, avg: 451, max: 475 },
  { year: 2020, draws: 37, min: 415, avg: 534, max: 808 },
  { year: 2021, draws: 42, min: 75, avg: 595, max: 813 },
  { year: 2022, draws: 24, min: 491, avg: 646, max: 808 },
  { year: 2023, draws: 42, min: 354, avg: 505, max: 791 },
  { year: 2024, draws: 52, min: 336, avg: 544, max: 816 },
  { year: 2025, draws: 58, min: 379, avg: 597, max: 855 },
  { year: 2026, draws: 30, min: 169, avg: 566, max: 805 },
];

export const frenchAnnual: AnnualScore[] = [
  { year: 2023, draws: 6, min: 375, avg: 446, max: 486 },
  { year: 2024, draws: 11, min: 336, avg: 413, max: 478 },
  { year: 2025, draws: 9, min: 379, avg: 422, max: 481 },
  { year: 2026, draws: 6, min: 393, avg: 403, max: 419 },
];

export const ordinaryAnnual: AnnualScore[] = [
  { year: 2017, draws: 26, min: 413, avg: 438, max: 468 },
  { year: 2018, draws: 25, min: 439, avg: 443, max: 456 },
  { year: 2019, draws: 24, min: 438, avg: 460, max: 475 },
  { year: 2020, draws: 16, min: 468, avg: 472, max: 478 },
  { year: 2022, draws: 11, min: 491, avg: 515, max: 557 },
  { year: 2023, draws: 19, min: 481, avg: 503, max: 561 },
  { year: 2024, draws: 9, min: 524, avg: 536, max: 549 },
];

export const frenchRounds: FrenchRound[] = [
  { date: "2026-05-28", crs: 409, invitations: 4500 },
  { date: "2026-04-29", crs: 400, invitations: 4000 },
  { date: "2026-04-15", crs: 419, invitations: 4000 },
  { date: "2026-03-18", crs: 393, invitations: 4000 },
  { date: "2026-03-04", crs: 397, invitations: 5500 },
  { date: "2026-02-06", crs: 400, invitations: 8500 },
  { date: "2025-12-17", crs: 399, invitations: 6000 },
  { date: "2025-11-28", crs: 408, invitations: 6000 },
  { date: "2025-10-29", crs: 416, invitations: 6000 },
  { date: "2025-10-06", crs: 432, invitations: 4500 },
  { date: "2025-09-04", crs: 446, invitations: 4500 },
  { date: "2025-08-08", crs: 481, invitations: 2500 },
  { date: "2025-03-21", crs: 379, invitations: 7500 },
  { date: "2025-03-06", crs: 410, invitations: 4500 },
  { date: "2025-02-19", crs: 428, invitations: 6500 },
  { date: "2024-12-03", crs: 466, invitations: 800 },
  { date: "2024-11-15", crs: 478, invitations: 800 },
  { date: "2024-10-10", crs: 444, invitations: 1000 },
  { date: "2024-09-13", crs: 446, invitations: 1000 },
  { date: "2024-08-15", crs: 394, invitations: 2000 },
  { date: "2024-07-18", crs: 400, invitations: 1800 },
  { date: "2024-07-08", crs: 420, invitations: 3200 },
  { date: "2024-04-24", crs: 410, invitations: 1400 },
  { date: "2024-03-26", crs: 388, invitations: 1500 },
  { date: "2024-02-29", crs: 336, invitations: 2500 },
  { date: "2024-02-01", crs: 365, invitations: 7000 },
  { date: "2023-12-07", crs: 470, invitations: 1000 },
  { date: "2023-10-25", crs: 486, invitations: 300 },
  { date: "2023-09-27", crs: 472, invitations: 500 },
  { date: "2023-08-02", crs: 435, invitations: 800 },
  { date: "2023-07-12", crs: 375, invitations: 3800 },
  { date: "2023-07-07", crs: 439, invitations: 2300 },
];

export const ordinaryRounds: FrenchRound[] = [
  { date: "2024-04-23", crs: 529, invitations: 2095 },
  { date: "2024-04-10", crs: 549, invitations: 1280 },
  { date: "2024-03-25", crs: 524, invitations: 1980 },
  { date: "2024-03-12", crs: 525, invitations: 2850 },
  { date: "2024-02-28", crs: 534, invitations: 1470 },
  { date: "2024-02-13", crs: 535, invitations: 1490 },
  { date: "2024-01-31", crs: 541, invitations: 730 },
  { date: "2024-01-23", crs: 543, invitations: 1040 },
  { date: "2024-01-10", crs: 546, invitations: 1510 },
  { date: "2023-12-18", crs: 542, invitations: 1325 },
  { date: "2023-12-06", crs: 561, invitations: 4750 },
  { date: "2023-10-10", crs: 500, invitations: 3725 },
  { date: "2023-09-26", crs: 504, invitations: 3000 },
  { date: "2023-09-19", crs: 531, invitations: 3200 },
  { date: "2023-08-15", crs: 496, invitations: 4300 },
];

export const officialSources = [
  {
    label: "IRCC Express Entry rounds of invitations",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/become-candidate/rounds-invitations.html",
  },
  {
    label: "IRCC category-based selection: French-language proficiency",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations/category-based-selection.html",
  },
  {
    label: "IRCC CRS score tool",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score.html",
  },
  {
    label: "IRCC CRS criteria",
    href: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html",
  },
];
