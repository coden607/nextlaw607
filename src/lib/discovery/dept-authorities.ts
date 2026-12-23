/**
 * Appellate Division department authorities, verified by opening the
 * nycourts.gov opinion on 2026-12-23. Weight here is the home-department
 * default; jurisdiction.ts re-tags binding vs persuasive for the user's
 * actual county/department — a 3rd Dept case is controlling in Broome
 * County and only persuasive in, say, Erie County (4th Dept).
 */
import type { Authority, FindingCategory } from "./analysis-types.ts";

export const DEPARTMENT_AUTHORITIES: Partial<Record<FindingCategory, Authority[]>> = {
  speedy_trial: [
    {
      kind: "case",
      citation: "People v Montes, 178 AD3d 1283",
      court: "Appellate Division, Third Department",
      year: 2019,
      holding:
        "CPL 30.30 absence exclusion requires the People to show due diligence locating the defendant; minimal attempts do not satisfy due diligence, though police need not search exhaustively.",
      weight: "binding",
      verified: true,
      sourceUrl: "https://www.nycourts.gov/REPORTER/3dseries/2019/2019_09324.htm",
      mapping:
        "Controlling in 3rd Dept counties (incl. Broome): test any claimed absence/unavailability exclusion against the documented locate efforts in discovery.",
    },
    {
      kind: "case",
      citation: "People v Wheeler, 159 AD3d 1138",
      court: "Appellate Division, Third Department",
      year: 2018,
      holding:
        "Defense counsel may waive unripe CPL 30.30 rights; delay counsel requests or acquiesces in is excludable, and prosecutors are well advised to obtain unambiguous written waivers.",
      weight: "binding",
      verified: true,
      sourceUrl: "https://www.nycourts.gov/REPORTER/3dseries/2018/2018_01509.htm",
      mapping:
        "Controlling in 3rd Dept: check minutes/discovery for any waiver — who made it, whether it was written, and when it was revoked.",
    },
  ],
  identification: [
    {
      kind: "case",
      citation: "People v Montes, 178 AD3d 1283",
      court: "Appellate Division, Third Department",
      year: 2019,
      holding:
        "Pretrial identification suppression was denied where identifications were merely confirmatory.",
      weight: "binding",
      verified: true,
      sourceUrl: "https://www.nycourts.gov/REPORTER/3dseries/2019/2019_09324.htm",
      mapping:
        "Controlling in 3rd Dept: if the ID was confirmatory-only, a Wade challenge faces this; if it was a first-time stranger ID, distinguish it on that fact.",
    },
  ],
  discovery_violation: [
    {
      kind: "case",
      citation: "People v Gaskin, 214 AD3d 1353",
      court: "Appellate Division, Fourth Department",
      year: 2023,
      holding:
        "A certificate of compliance must state due diligence/reasonable inquiries and identify items provided; readiness requires a proper COC (CPL 245.50[1], [3]).",
      weight: "persuasive",
      verified: true,
      sourceUrl: "https://www.nycourts.gov/courts/ad4/clerk/decisions/2024/0315T1500/PDF/0907.pdf",
      mapping:
        "Controlling in 4th Dept, persuasive elsewhere: compare the COC in discovery against the due-diligence + item-identification requirements.",
    },
  ],
};
