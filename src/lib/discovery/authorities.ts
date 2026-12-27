/**
 * Controlling-authority library (NY; Broome County = Appellate Division 3rd Dept).
 * Every entry was opened and read in a real source on 2026-12-21
 * (nycourts.gov, nysenate.gov, Cornell LII, Justia, govinfo). All cases are
 * NY Court of Appeals or U.S. Supreme Court (binding); no AD3d case is
 * included because none was verified in that pass — do not add unverified
 * citations here. `verified:false` entries render as UNVERIFIED LEAD.
 * Model output never supplies citations; authority comes only from here.
 */
import type { Authority, FindingCategory } from "./analysis-types.ts";
import { DEPARTMENT_AUTHORITIES } from "./dept-authorities.ts";
import { parseJurisdiction, weightFor } from "./jurisdiction.ts";

export const AUTHORITY_LIBRARY: Partial<Record<FindingCategory, Authority[]>> = {
  "search_seizure": [
    {
      "kind": "case",
      "citation": "People v De Bour, 40 NY2d 210",
      "court": "NY Court of Appeals",
      "year": 1976,
      "holding": "Graduated police-encounter framework; greater intrusions require greater justification.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nycourts.gov/reporter/archives/p_debour.htm",
      "mapping": "Test the stop/frisk described in discovery against the De Bour level the facts actually support."
    },
    {
      "kind": "case",
      "citation": "Dunaway v New York, 442 US 200",
      "court": "U.S. Supreme Court",
      "year": 1979,
      "holding": "Seizing/transporting a person for interrogation without probable cause violates the 4th/14th Amendments; Miranda warnings alone do not purge taint.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.law.cornell.edu/supremecourt/text/442/200",
      "mapping": "If discovery shows transport/detention without probable cause, fruits of that seizure are attackable."
    },
    {
      "kind": "case",
      "citation": "Mapp v Ohio, 367 US 643",
      "court": "U.S. Supreme Court",
      "year": 1961,
      "holding": "Evidence from an unconstitutional search/seizure is inadmissible in state court.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.law.cornell.edu/wex/mapp_v._ohio_(1961)",
      "mapping": "Exclusion is the remedy if the search described was unlawful. (Verified via Cornell Wex summary.)"
    },
    {
      "kind": "statute",
      "citation": "CPL 710.20(1); CPL 710.60",
      "court": null,
      "year": null,
      "holding": "Suppression motion grounds (unlawful search/seizure) and hearing procedure.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/710.20",
      "mapping": "Vehicle for the suppression motion; sworn allegations required."
    },
    {
      "kind": "constitution",
      "citation": "U.S. Const. amends. IV, XIV",
      "court": null,
      "year": null,
      "holding": "Protection against unreasonable search and seizure, applied to states.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.law.cornell.edu/supremecourt/text/442/200",
      "mapping": "Constitutional basis for the suppression argument."
    }
  ],
  "statements_miranda": [
    {
      "kind": "case",
      "citation": "People v Huntley, 15 NY2d 72",
      "court": "NY Court of Appeals",
      "year": 1965,
      "holding": "Pretrial voluntariness hearing; People must prove voluntariness beyond a reasonable doubt.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nycourts.gov/reporter/archives/p_huntley.htm",
      "mapping": "Demand a Huntley hearing for any statement in discovery."
    },
    {
      "kind": "case",
      "citation": "Miranda v Arizona, 384 US 436",
      "court": "U.S. Supreme Court",
      "year": 1966,
      "holding": "Custodial interrogation statements inadmissible without warnings/safeguards; invocation stops questioning.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.govinfo.gov/content/pkg/USREPORTS-384/pdf/USREPORTS-384-436.pdf",
      "mapping": "Check waiver/recording against Miranda before the statement is used."
    },
    {
      "kind": "statute",
      "citation": "CPL 60.45; CPL 710.20(3)",
      "court": null,
      "year": null,
      "holding": "Involuntarily made statements inadmissible; recording requirements for specified felonies.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/60.45",
      "mapping": "Statutory voluntariness + recording hooks."
    }
  ],
  "identification": [
    {
      "kind": "case",
      "citation": "United States v Wade, 388 US 218",
      "court": "U.S. Supreme Court",
      "year": 1967,
      "holding": "Post-indictment lineup is a critical stage; counsel required; in-court ID needs independent source.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.law.cornell.edu/supremecourt/text/388/218",
      "mapping": "Frame the Wade hearing demand."
    },
    {
      "kind": "case",
      "citation": "People v Adams, 53 NY2d 241",
      "court": "NY Court of Appeals",
      "year": 1981,
      "holding": "Suggestive station-house showup excluded under NY Const. art. I, \u00a7 6; independent-source in-court ID may survive.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://law.justia.com/cases/new-york/court-of-appeals/1981/53-n-y-2d-241-0.html",
      "mapping": "NY constitutional attack on suggestive showups."
    },
    {
      "kind": "case",
      "citation": "People v Rodriguez, 79 NY2d 445",
      "court": "NY Court of Appeals",
      "year": 1992,
      "holding": "Confirmatory-ID exception is narrow; People must prove witness knew defendant so well as to be impervious to suggestion.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.law.cornell.edu/nyctap/I92_0087.htm",
      "mapping": "Defeat a confirmatory-ID claim used to avoid a Wade hearing."
    },
    {
      "kind": "statute",
      "citation": "CPL 710.20(6); CPL 245.20(1)(i)",
      "court": null,
      "year": null,
      "holding": "ID suppression ground; automatic discovery of identification materials.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/245.20",
      "mapping": "Demand arrays/fillers/instructions in discovery."
    }
  ],
  "speedy_trial": [
    {
      "kind": "case",
      "citation": "People v Sinistaj, 67 NY2d 236",
      "court": "NY Court of Appeals",
      "year": 1986,
      "holding": "Replacement indictment relates back to original instrument for CPL 30.30 readiness and excludable-time computation.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.leagle.com/decision/198630367ny2d2361276",
      "mapping": "Clock runs from the original accusatory instrument."
    },
    {
      "kind": "case",
      "citation": "People v Taranovich, 37 NY2d 442",
      "court": "NY Court of Appeals",
      "year": 1975,
      "holding": "CPL 30.20 constitutional speedy trial balanced on five factors (delay, reason, charge, incarceration, impairment).",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.hyperlaw.ca/cases/ny2d-37-442",
      "mapping": "Separate constitutional claim \u2014 not interchangeable with 30.30."
    },
    {
      "kind": "statute",
      "citation": "CPL 30.30; CPL 30.20(1)",
      "court": null,
      "year": null,
      "holding": "Readiness periods (6 months felony; 90/60/30 days) and exclusions; speedy-trial entitlement.",
      "weight": "binding",
      "verified": false,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/30.20",
      "mapping": "Build the day-by-day chart. NOTE: 30.30 text verified via reproduction; re-verify on nysenate.gov before filing."
    }
  ],
  "discovery_violation": [
    {
      "kind": "case",
      "citation": "People v Bay, 41 NY3d 200",
      "court": "NY Court of Appeals",
      "year": 2023,
      "holding": "COC improper absent due diligence to identify mandatory CPL 245.20 discovery; readiness illusory under CPL 30.30.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://law.justia.com/cases/new-york/court-of-appeals/2023/92.html",
      "mapping": "Attack an improper certificate of compliance. NOTE 2025 amendments: 35-day challenge window, totality test \u2014 check current CPL 245.50 text."
    },
    {
      "kind": "statute",
      "citation": "CPL 245.20; CPL 245.50",
      "court": null,
      "year": null,
      "holding": "Automatic discovery; certificate of compliance and readiness (as amended 2025).",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/245.50",
      "mapping": "Challenge COC by motion within 35 days of service with conferral affirmation."
    }
  ],
  "missing_elements": [
    {
      "kind": "case",
      "citation": "People v Contes, 60 NY2d 620",
      "court": "NY Court of Appeals",
      "year": 1983,
      "holding": "Legal sufficiency: whether any rational trier could find essential elements beyond a reasonable doubt.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nycourts.gov/reporter/archives/p_contes.htm",
      "mapping": "Element-by-element sufficiency attack."
    },
    {
      "kind": "case",
      "citation": "People v Bleakley, 69 NY2d 490",
      "court": "NY Court of Appeals",
      "year": 1987,
      "holding": "Sufficiency and weight are discrete; AD must exercise CPL 470.15(5) weight review.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nycourts.gov/reporter/archives/p_bleakley.htm",
      "mapping": "Preserve both sufficiency and weight arguments."
    },
    {
      "kind": "case",
      "citation": "Jackson v Virginia, 443 US 307",
      "court": "U.S. Supreme Court",
      "year": 1979,
      "holding": "Due process requires proof beyond a reasonable doubt of every essential element.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://caselaw.findlaw.com/court/us-supreme-court/443/307.html",
      "mapping": "Federal floor for element proof."
    }
  ],
  "alibi": [
    {
      "kind": "statute",
      "citation": "CPL 250.20",
      "court": null,
      "year": null,
      "holding": "Alibi notice: People demand \u226420 days after arraignment; defense notice within 8 days; rebuttal list \u226410 days before trial.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/250.20",
      "mapping": "Calendar the 8-day defense notice deadline from any demand."
    }
  ],
  "justification": [
    {
      "kind": "case",
      "citation": "People v Goetz, 68 NY2d 96",
      "court": "NY Court of Appeals",
      "year": 1986,
      "holding": "Penal Law 35.15 'reasonably believes' includes an objective component judged from defendant's circumstances.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nycourts.gov/REPORTER/archives/p_goetz.htm",
      "mapping": "Frame the justification charge request."
    },
    {
      "kind": "statute",
      "citation": "Penal Law \u00a7 35.15",
      "court": null,
      "year": null,
      "holding": "Physical/deadly physical force justification; initial-aggressor and retreat rules.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/PEN/35.15",
      "mapping": "Elements the People must disprove once raised."
    }
  ],
  "entrapment": [
    {
      "kind": "case",
      "citation": "People v Isaacson, 44 NY2d 511",
      "court": "NY Court of Appeals",
      "year": 1978,
      "holding": "Dismissal on due process for egregious police misconduct even though statutory entrapment was NOT established.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.hyperlaw.ca/cases/ny2d-44-511",
      "mapping": "Due-process dismissal path distinct from Penal Law 40.05 \u2014 do not cite as entrapment established."
    },
    {
      "kind": "statute",
      "citation": "Penal Law \u00a7 40.05",
      "court": null,
      "year": null,
      "holding": "Entrapment affirmative defense: active inducement of a person not otherwise disposed; mere opportunity is not entrapment.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/PEN/40.05",
      "mapping": "Inducement vs predisposition test."
    }
  ],
  "grand_jury": [
    {
      "kind": "case",
      "citation": "People v Huston, 88 NY2d 400",
      "court": "NY Court of Appeals",
      "year": 1996,
      "holding": "Dismissal where prosecutorial misconduct impaired grand-jury integrity with substantial risk of prejudice; actual prejudice not required.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://law.justia.com/cases/new-york/court-of-appeals/1996/88-n-y-2d-400-0.html",
      "mapping": "Integrity-of-proceeding dismissal standard."
    },
    {
      "kind": "statute",
      "citation": "CPL 190.50(5); CPL 210.20(1)(b),(c); CPL 210.35",
      "court": null,
      "year": null,
      "holding": "Right to testify before grand jury; dismissal for insufficient evidence/defective proceeding.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/210.20",
      "mapping": "Inspect minutes under CPL 210.30; mind the 5-day 190.50(5)(c) waiver rule."
    }
  ],
  "brady_rosario": [
    {
      "kind": "case",
      "citation": "Brady v Maryland, 373 US 83",
      "court": "U.S. Supreme Court",
      "year": 1963,
      "holding": "Suppression of favorable material evidence violates due process regardless of good/bad faith.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.law.cornell.edu/supremecourt/text/373/83",
      "mapping": "Constitutional disclosure duty."
    },
    {
      "kind": "case",
      "citation": "People v Rosario, 9 NY2d 286",
      "court": "NY Court of Appeals",
      "year": 1961,
      "holding": "Defense entitled to entire prior statement of prosecution witness relating to testimony, for cross.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nycourts.gov/REPORTER/archives/p_rosario.htm",
      "mapping": "Now codified in CPL 245.20(1)(e)."
    },
    {
      "kind": "statute",
      "citation": "CPL 245.20(1)(e), (1)(k)",
      "court": null,
      "year": null,
      "holding": "Automatic discovery of witness statements and favorable/impeachment evidence, disclosed expeditiously.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/245.20",
      "mapping": "Demand the full impeachment file, incl. officer disciplinary history."
    }
  ],
  "preservation": [
    {
      "kind": "case",
      "citation": "People v Gray, 86 NY2d 10",
      "court": "NY Court of Appeals",
      "year": 1995,
      "holding": "Specific preservation required; general dismissal motion does not preserve element-specific sufficiency.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://law.justia.com/cases/new-york/court-of-appeals/1995/86-n-y-2d-10-0.html",
      "mapping": "Check minutes for specific objections/grounds. (Gray is sufficiency-specific.)"
    },
    {
      "kind": "statute",
      "citation": "CPL 470.05(2)",
      "court": null,
      "year": null,
      "holding": "Question of law presented when protest registered while court could effectively change ruling.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/470.05",
      "mapping": "Preservation test applied to minutes objections."
    }
  ],
  "confrontation_hearsay": [
    {
      "kind": "case",
      "citation": "Crawford v Washington, 541 US 36",
      "court": "U.S. Supreme Court",
      "year": 2004,
      "holding": "Testimonial statements of absent witness inadmissible absent unavailability + prior cross opportunity.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.law.cornell.edu/supremecourt/text/541/36",
      "mapping": "Attack testimonial hearsay in reports/minutes."
    }
  ],
  "newly_discovered": [
    {
      "kind": "case",
      "citation": "People v Salemi, 309 NY 208",
      "court": "NY Court of Appeals",
      "year": 1955,
      "holding": "Six requirements for newly-discovered-evidence relief (probably change result, since trial, due diligence, material, not cumulative, not merely impeaching).",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nycourts.gov/courts/ad4/clerk/Decisions/2021/0205T1500/PDF/0119.pdf",
      "mapping": "Standard verified via AD4 decision quoting Salemi; cite Salemi itself, not the AD4 case, in Broome (3rd Dept)."
    },
    {
      "kind": "statute",
      "citation": "CPL 440.10(1)(g)",
      "court": null,
      "year": null,
      "holding": "Vacatur for new evidence not producible at trial even with due diligence, probability of more favorable verdict.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/440.10",
      "mapping": "Vehicle + due-diligence-after-discovery requirement."
    }
  ],
  "discrepancy": [
    {
      "kind": "case",
      "citation": "Brady v Maryland, 373 US 83",
      "court": "U.S. Supreme Court",
      "year": 1963,
      "holding": "Suppression of favorable material evidence violates due process regardless of good/bad faith.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.law.cornell.edu/supremecourt/text/373/83",
      "mapping": "Constitutional disclosure duty."
    },
    {
      "kind": "case",
      "citation": "People v Rosario, 9 NY2d 286",
      "court": "NY Court of Appeals",
      "year": 1961,
      "holding": "Defense entitled to entire prior statement of prosecution witness relating to testimony, for cross.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nycourts.gov/REPORTER/archives/p_rosario.htm",
      "mapping": "Now codified in CPL 245.20(1)(e)."
    },
    {
      "kind": "statute",
      "citation": "CPL 245.20(1)(e), (1)(k)",
      "court": null,
      "year": null,
      "holding": "Automatic discovery of witness statements and favorable/impeachment evidence, disclosed expeditiously.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/245.20",
      "mapping": "Demand the full impeachment file, incl. officer disciplinary history."
    },
    {
      "kind": "case",
      "citation": "People v Gray, 86 NY2d 10",
      "court": "NY Court of Appeals",
      "year": 1995,
      "holding": "Specific preservation required; general dismissal motion does not preserve element-specific sufficiency.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://law.justia.com/cases/new-york/court-of-appeals/1995/86-n-y-2d-10-0.html",
      "mapping": "Check minutes for specific objections/grounds. (Gray is sufficiency-specific.)"
    },
    {
      "kind": "statute",
      "citation": "CPL 470.05(2)",
      "court": null,
      "year": null,
      "holding": "Question of law presented when protest registered while court could effectively change ruling.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/470.05",
      "mapping": "Preservation test applied to minutes objections."
    }
  ],
  "minutes": [
    {
      "kind": "case",
      "citation": "People v Gray, 86 NY2d 10",
      "court": "NY Court of Appeals",
      "year": 1995,
      "holding": "Specific preservation required; general dismissal motion does not preserve element-specific sufficiency.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://law.justia.com/cases/new-york/court-of-appeals/1995/86-n-y-2d-10-0.html",
      "mapping": "Check minutes for specific objections/grounds. (Gray is sufficiency-specific.)"
    },
    {
      "kind": "statute",
      "citation": "CPL 470.05(2)",
      "court": null,
      "year": null,
      "holding": "Question of law presented when protest registered while court could effectively change ruling.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/470.05",
      "mapping": "Preservation test applied to minutes objections."
    },
    {
      "kind": "case",
      "citation": "Crawford v Washington, 541 US 36",
      "court": "U.S. Supreme Court",
      "year": 2004,
      "holding": "Testimonial statements of absent witness inadmissible absent unavailability + prior cross opportunity.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.law.cornell.edu/supremecourt/text/541/36",
      "mapping": "Attack testimonial hearsay in reports/minutes."
    }
  ],
  "missing_records": [
    {
      "kind": "case",
      "citation": "People v Bay, 41 NY3d 200",
      "court": "NY Court of Appeals",
      "year": 2023,
      "holding": "COC improper absent due diligence to identify mandatory CPL 245.20 discovery; readiness illusory under CPL 30.30.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://law.justia.com/cases/new-york/court-of-appeals/2023/92.html",
      "mapping": "Attack an improper certificate of compliance. NOTE 2025 amendments: 35-day challenge window, totality test \u2014 check current CPL 245.50 text."
    },
    {
      "kind": "statute",
      "citation": "CPL 245.20; CPL 245.50",
      "court": null,
      "year": null,
      "holding": "Automatic discovery; certificate of compliance and readiness (as amended 2025).",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/245.50",
      "mapping": "Challenge COC by motion within 35 days of service with conferral affirmation."
    },
    {
      "kind": "case",
      "citation": "Brady v Maryland, 373 US 83",
      "court": "U.S. Supreme Court",
      "year": 1963,
      "holding": "Suppression of favorable material evidence violates due process regardless of good/bad faith.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.law.cornell.edu/supremecourt/text/373/83",
      "mapping": "Constitutional disclosure duty."
    },
    {
      "kind": "case",
      "citation": "People v Rosario, 9 NY2d 286",
      "court": "NY Court of Appeals",
      "year": 1961,
      "holding": "Defense entitled to entire prior statement of prosecution witness relating to testimony, for cross.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nycourts.gov/REPORTER/archives/p_rosario.htm",
      "mapping": "Now codified in CPL 245.20(1)(e)."
    },
    {
      "kind": "statute",
      "citation": "CPL 245.20(1)(e), (1)(k)",
      "court": null,
      "year": null,
      "holding": "Automatic discovery of witness statements and favorable/impeachment evidence, disclosed expeditiously.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/245.20",
      "mapping": "Demand the full impeachment file, incl. officer disciplinary history."
    }
  ],
  "timeline": [
    {
      "kind": "case",
      "citation": "People v Sinistaj, 67 NY2d 236",
      "court": "NY Court of Appeals",
      "year": 1986,
      "holding": "Replacement indictment relates back to original instrument for CPL 30.30 readiness and excludable-time computation.",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.leagle.com/decision/198630367ny2d2361276",
      "mapping": "Clock runs from the original accusatory instrument."
    },
    {
      "kind": "case",
      "citation": "People v Taranovich, 37 NY2d 442",
      "court": "NY Court of Appeals",
      "year": 1975,
      "holding": "CPL 30.20 constitutional speedy trial balanced on five factors (delay, reason, charge, incarceration, impairment).",
      "weight": "binding",
      "verified": true,
      "sourceUrl": "https://www.hyperlaw.ca/cases/ny2d-37-442",
      "mapping": "Separate constitutional claim \u2014 not interchangeable with 30.30."
    },
    {
      "kind": "statute",
      "citation": "CPL 30.30; CPL 30.20(1)",
      "court": null,
      "year": null,
      "holding": "Readiness periods (6 months felony; 90/60/30 days) and exclusions; speedy-trial entitlement.",
      "weight": "binding",
      "verified": false,
      "sourceUrl": "https://www.nysenate.gov/legislation/laws/CPL/30.20",
      "mapping": "Build the day-by-day chart. NOTE: 30.30 text verified via reproduction; re-verify on nysenate.gov before filing."
    }
  ]
};

export function authoritiesFor(
  category: FindingCategory,
  jurisdiction: string,
  _explanation: string,
): Authority[] {
  if (!/^ny|new york|broome|county|dept|department|ad[1-4]/i.test(jurisdiction)) return [];
  const { jurisdiction: jur } = parseJurisdiction(jurisdiction);
  const all = [
    ...(DEPARTMENT_AUTHORITIES[category] ?? []),
    ...(AUTHORITY_LIBRARY[category] ?? []),
  ];
  // Re-tag binding vs persuasive for the user's actual department:
  // home-department AD + CoA + US Supreme control; sister departments
  // are persuasive only and are never presented as controlling.
  return all.map((a) => ({ ...a, weight: weightFor(a, jur).weight }));
}
