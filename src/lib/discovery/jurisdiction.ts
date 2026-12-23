/**
 * NY jurisdiction mapping + authority weighting. Pure module, no imports.
 *
 * Appellate Division departments (all 62 NY counties, exactly once):
 *   1st (2):  Bronx, New York
 *   2nd (10): Dutchess, Kings, Nassau, Orange, Putnam, Queens, Richmond,
 *             Rockland, Suffolk, Westchester
 *   3rd (28): Albany, Broome, Chemung, Chenango, Clinton, Columbia,
 *             Cortland, Delaware, Essex, Franklin, Fulton, Greene, Hamilton,
 *             Madison, Montgomery, Otsego, Rensselaer, Saratoga, Schenectady,
 *             Schoharie, Schuyler, St. Lawrence, Sullivan, Tioga, Tompkins,
 *             Ulster, Warren, Washington
 *   4th (22): Allegany, Cattaraugus, Cayuga, Chautauqua, Erie, Genesee,
 *             Herkimer, Jefferson, Lewis, Livingston, Monroe, Niagara,
 *             Oneida, Onondaga, Ontario, Orleans, Oswego, Seneca, Steuben,
 *             Wayne, Wyoming, Yates
 * (Verified against nycourts.gov department/judicial-district table,
 * 2026-12-23. Note Chemung and Cortland are 3rd Dept, not 4th.)
 *
 * Federal districts per 28 U.S.C. § 112 (all in the 2nd Circuit):
 *   NDNY (32), SDNY (8), EDNY (5), WDNY (17) — see tables below. Note the
 *   state/federal lines differ: e.g. Sullivan is AD 3rd but SDNY; Schuyler
 *   is AD 3rd but WDNY; Cayuga/Oneida/Onondaga/Oswego are AD 4th but NDNY.
 *
 * Weighting is from the perspective of a NY state trial court in the given
 * jurisdiction. Sister-department Appellate Division cases are labeled
 * persuasive (never controlling) even though, under the Mountain View Coach
 * Lines rule, a trial court with no home-department precedent ordinarily
 * follows a sister department until its own department or the Court of
 * Appeals rules — groupAuthorities() surfaces that gap instead of silently
 * upgrading the label.
 */

export type Department = 1 | 2 | 3 | 4;
export type FederalDistrict = "SDNY" | "EDNY" | "NDNY" | "WDNY";

export type Jurisdiction = {
  state: "NY";
  /** Canonical county name, or null when only a department was given. */
  county: string | null;
  department: Department;
  /** Null when only a department was given (a department spans districts). */
  federalDistrict: FederalDistrict | null;
  circuit: "2nd";
};

const DEPARTMENT_COUNTIES: Record<Department, readonly string[]> = {
  1: ["Bronx", "New York"],
  2: [
    "Dutchess",
    "Kings",
    "Nassau",
    "Orange",
    "Putnam",
    "Queens",
    "Richmond",
    "Rockland",
    "Suffolk",
    "Westchester",
  ],
  3: [
    "Albany",
    "Broome",
    "Chemung",
    "Chenango",
    "Clinton",
    "Columbia",
    "Cortland",
    "Delaware",
    "Essex",
    "Franklin",
    "Fulton",
    "Greene",
    "Hamilton",
    "Madison",
    "Montgomery",
    "Otsego",
    "Rensselaer",
    "Saratoga",
    "Schenectady",
    "Schoharie",
    "Schuyler",
    "St. Lawrence",
    "Sullivan",
    "Tioga",
    "Tompkins",
    "Ulster",
    "Warren",
    "Washington",
  ],
  4: [
    "Allegany",
    "Cattaraugus",
    "Cayuga",
    "Chautauqua",
    "Erie",
    "Genesee",
    "Herkimer",
    "Jefferson",
    "Lewis",
    "Livingston",
    "Monroe",
    "Niagara",
    "Oneida",
    "Onondaga",
    "Ontario",
    "Orleans",
    "Oswego",
    "Seneca",
    "Steuben",
    "Wayne",
    "Wyoming",
    "Yates",
  ],
};

/** 28 U.S.C. § 112. */
const FEDERAL_DISTRICT_COUNTIES: Record<FederalDistrict, readonly string[]> = {
  NDNY: [
    "Albany",
    "Broome",
    "Cayuga",
    "Chenango",
    "Clinton",
    "Columbia",
    "Cortland",
    "Delaware",
    "Essex",
    "Franklin",
    "Fulton",
    "Greene",
    "Hamilton",
    "Herkimer",
    "Jefferson",
    "Lewis",
    "Madison",
    "Montgomery",
    "Oneida",
    "Onondaga",
    "Oswego",
    "Otsego",
    "Rensselaer",
    "St. Lawrence",
    "Saratoga",
    "Schenectady",
    "Schoharie",
    "Tioga",
    "Tompkins",
    "Ulster",
    "Warren",
    "Washington",
  ],
  SDNY: [
    "Bronx",
    "Dutchess",
    "New York",
    "Orange",
    "Putnam",
    "Rockland",
    "Sullivan",
    "Westchester",
  ],
  EDNY: ["Kings", "Nassau", "Queens", "Richmond", "Suffolk"],
  WDNY: [
    "Allegany",
    "Cattaraugus",
    "Chautauqua",
    "Chemung",
    "Erie",
    "Genesee",
    "Livingston",
    "Monroe",
    "Niagara",
    "Ontario",
    "Orleans",
    "Schuyler",
    "Seneca",
    "Steuben",
    "Wayne",
    "Wyoming",
    "Yates",
  ],
};

/** All 62 NY counties, alphabetical, canonical spelling. */
export const NY_COUNTIES: readonly string[] = Object.values(DEPARTMENT_COUNTIES)
  .flat()
  .sort((a, b) => a.localeCompare(b));

export function countiesInDepartment(department: Department): readonly string[] {
  return DEPARTMENT_COUNTIES[department];
}

export function countiesInFederalDistrict(district: FederalDistrict): readonly string[] {
  return FEDERAL_DISTRICT_COUNTIES[district];
}

export function departmentLabel(department: Department): string {
  const ord = ["", "1st", "2nd", "3rd", "4th"][department];
  return `Appellate Division, ${ord} Department`;
}

function normalizeCountyName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[.,]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+(ny|new york state)$/, "")
    .replace(/\s+county$/, "")
    .replace(/\s+(ny|new york state)$/, "")
    .trim();
}

const COUNTY_ALIASES: Record<string, string> = {
  manhattan: "New York",
  "new york city": "New York",
  nyc: "New York",
  brooklyn: "Kings",
  "staten island": "Richmond",
  "saint lawrence": "St. Lawrence",
  "st lawrence": "St. Lawrence",
};

const COUNTY_INDEX = new Map<string, Jurisdiction>();
for (const county of NY_COUNTIES) {
  const department = ([1, 2, 3, 4] as Department[]).find((d) =>
    DEPARTMENT_COUNTIES[d].includes(county),
  ) as Department;
  const federalDistrict = (Object.keys(FEDERAL_DISTRICT_COUNTIES) as FederalDistrict[]).find((d) =>
    FEDERAL_DISTRICT_COUNTIES[d].includes(county),
  ) as FederalDistrict | undefined;
  COUNTY_INDEX.set(normalizeCountyName(county), {
    state: "NY",
    county,
    department,
    federalDistrict: federalDistrict ?? null,
    circuit: "2nd",
  });
}

/**
 * Jurisdiction for a NY county name ("Broome", "Broome County",
 * "broome county, ny", borough aliases like "Brooklyn"/"Manhattan").
 * Returns null for anything unrecognized — never guesses a county.
 */
export function jurisdictionForCounty(name: string): Jurisdiction | null {
  if (!name || typeof name !== "string") return null;
  const key = normalizeCountyName(name);
  const canonical = COUNTY_ALIASES[key];
  const hit = COUNTY_INDEX.get(canonical ? normalizeCountyName(canonical) : key);
  return hit ? { ...hit } : null;
}

/** Broome County / 3rd Dept / NDNY — the workspace default. */
export const DEFAULT_JURISDICTION: Jurisdiction = {
  state: "NY",
  county: "Broome",
  department: 3,
  federalDistrict: "NDNY",
  circuit: "2nd",
};

export type ParsedJurisdiction = {
  jurisdiction: Jurisdiction;
  /** False when input was unrecognized and the Broome default was used. */
  recognized: boolean;
  source: "county" | "department" | "default";
  note: string;
};

const DEPARTMENT_WORDS: Record<string, Department> = {
  "1": 1,
  "1st": 1,
  first: 1,
  "2": 2,
  "2nd": 2,
  second: 2,
  "3": 3,
  "3rd": 3,
  third: 3,
  "4": 4,
  "4th": 4,
  fourth: 4,
};

/**
 * Parse free text into a jurisdiction. Accepts a county ("Broome",
 * "Broome County", "Broome County, NY") or a department alone ("NY-3rd",
 * "3rd Dept", "Third Department", "AD3", "Appellate Division, 3rd Dept").
 * Department-only input yields county/federalDistrict null (a department
 * spans several federal districts — inventing one would be dishonest).
 * Unrecognized input falls back to Broome/3rd with recognized:false.
 */
export function parseJurisdiction(input: string): ParsedJurisdiction {
  const raw = (input ?? "").trim();
  if (raw) {
    // A county mentioned anywhere wins over a bare department mention,
    // because it pins both department and federal district.
    const byCounty = jurisdictionForCounty(raw);
    if (byCounty) {
      return {
        jurisdiction: byCounty,
        recognized: true,
        source: "county",
        note: `${byCounty.county} County is in the ${departmentLabel(byCounty.department)} (${byCounty.federalDistrict}, 2nd Circuit).`,
      };
    }
    const lower = raw.toLowerCase().replace(/[.,]/g, " ");
    const countyMention = NY_COUNTIES.find((county) =>
      new RegExp(`\\b${normalizeCountyName(county).replace(/ /g, "\\s+")}\\b`).test(
        lower.replace(/\s+/g, " "),
      ),
    );
    if (countyMention) {
      const j = jurisdictionForCounty(countyMention) as Jurisdiction;
      return {
        jurisdiction: j,
        recognized: true,
        source: "county",
        note: `${j.county} County is in the ${departmentLabel(j.department)} (${j.federalDistrict}, 2nd Circuit).`,
      };
    }
    const deptMatch =
      lower.match(/\bad\s*-?\s*([1-4])\b/) ??
      lower.match(
        /\b(1st|2nd|3rd|4th|first|second|third|fourth|[1-4])\s*-?\s*(dept|department|appellate|ad)\b/,
      ) ??
      lower.match(/\bny\s*-\s*(1st|2nd|3rd|4th|[1-4])\b/) ??
      lower.match(/\bappellate division\D{0,20}?(1st|2nd|3rd|4th|first|second|third|fourth)\b/);
    if (deptMatch) {
      const department = DEPARTMENT_WORDS[deptMatch[1]];
      if (department) {
        return {
          jurisdiction: {
            state: "NY",
            county: null,
            department,
            federalDistrict: null,
            circuit: "2nd",
          },
          recognized: true,
          source: "department",
          note: `Department only: ${departmentLabel(department)}. County and federal district not specified.`,
        };
      }
    }
  }
  return {
    jurisdiction: { ...DEFAULT_JURISDICTION },
    recognized: false,
    source: "default",
    note: raw
      ? `Unrecognized jurisdiction "${raw}" — defaulted to Broome County / 3rd Dept / NDNY. Verify before relying on this.`
      : "No jurisdiction given — defaulted to Broome County / 3rd Dept / NDNY.",
  };
}

export type CourtLevel =
  | "us-supreme"
  | "ny-coa"
  | "ad-1"
  | "ad-2"
  | "ad-3"
  | "ad-4"
  | "federal-circuit"
  | "trial"
  | "other";

/**
 * Classify a court string. Order matters: "U.S. Supreme Court" is checked
 * before NY's trial-level "Supreme Court" (bare "Supreme Court" in a NY
 * context is a trial court), and "Court of Appeals" (NY's highest court)
 * before federal "Court of Appeals for the … Circuit".
 */
export function courtLevel(court: string | null | undefined): CourtLevel {
  if (!court || typeof court !== "string") return "other";
  const c = court.toLowerCase().replace(/\s+/g, " ").trim();
  if (!c) return "other";

  if (
    /\b(u\.?s\.?|united states|federal) supreme court\b/.test(c) ||
    /\bsupreme court of the united states\b/.test(c) ||
    c === "scotus"
  ) {
    return "us-supreme";
  }
  if (
    /\b(new york|ny|n\.y\.) court of appeals\b/.test(c) ||
    c === "court of appeals" ||
    /\bny2d\b/.test(c)
  ) {
    return "ny-coa";
  }
  // Federal circuit courts (incl. "2d Cir.", "Second Circuit").
  if (
    /\bcourt of appeals for the\b/.test(c) ||
    /\b(1st|2d|2nd|3d|3rd|4th|5th|6th|7th|8th|9th|10th|11th|d\.?c\.?|federal) cir(cuit)?\.?\b/.test(
      c,
    ) ||
    /\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh) circuit\b/.test(
      c,
    )
  ) {
    return "federal-circuit";
  }
  // Appellate Division departments.
  const ad =
    c.match(/\bad\s*-?\s*([1-4])\s*d?\b/) ??
    c.match(/\bappellate division\D{0,25}?(1st|2nd|3rd|4th|first|second|third|fourth|[1-4])\b/) ??
    c.match(/\b(1st|2nd|3rd|4th|first|second|third|fourth) (dept|department)\b/) ??
    c.match(/\bapp\.? div\.?\D{0,15}?(1st|2nd|3rd|4th)\b/);
  if (ad) {
    const dept = DEPARTMENT_WORDS[ad[1]];
    if (dept) return `ad-${dept}` as CourtLevel;
  }
  if (/\bappellate division\b/.test(c) || /\bapp\.? div\.?\b/.test(c)) {
    // Department not stated — cannot tell home from sister, so never
    // let it count as controlling.
    return "other";
  }
  if (
    /\bsupreme court\b/.test(c) || // NY Supreme Court = trial court
    /\b(county|criminal|civil|family|surrogate'?s?|city|town|village|justice|district) court\b/.test(
      c,
    ) ||
    /\b(sdny|edny|ndny|wdny)\b/.test(c) ||
    /\b(southern|eastern|northern|western) district of new york\b/.test(c) ||
    /\bmisc\.?\s*(2d|3d)?\b/.test(c)
  ) {
    return "trial";
  }
  return "other";
}

export type AuthorityWeight = "binding" | "persuasive";

export type WeightableAuthority = {
  court?: string | null;
  kind?: string | null;
};

/**
 * Binding vs persuasive for a NY state trial court in `jurisdiction`.
 * Statutes/constitutions are binding as written law (caller must ensure the
 * provision actually applies in NY / federally — this only tags weight).
 * Federal circuit decisions are persuasive in state court: NY courts are
 * bound by the U.S. Supreme Court on federal law, not by lower federal
 * courts, even the 2nd Circuit.
 */
export function weightFor(
  authority: WeightableAuthority,
  jurisdiction: Jurisdiction,
): { weight: AuthorityWeight; reason: string; level: CourtLevel } {
  const kind = (authority.kind ?? "case").toLowerCase();
  const level = courtLevel(authority.court);
  const home = departmentLabel(jurisdiction.department);
  if (kind === "statute" || kind === "constitution") {
    return {
      weight: "binding",
      reason: `${kind === "statute" ? "Statute" : "Constitutional provision"} — binding written law (confirm it applies to these facts).`,
      level,
    };
  }
  switch (level) {
    case "us-supreme":
      return {
        weight: "binding",
        reason: "U.S. Supreme Court — binding on NY courts on federal law.",
        level,
      };
    case "ny-coa":
      return {
        weight: "binding",
        reason: "NY Court of Appeals — binding statewide.",
        level,
      };
    case `ad-${jurisdiction.department}` as CourtLevel:
      return {
        weight: "binding",
        reason: `${home} — the home department for ${jurisdiction.county ? `${jurisdiction.county} County` : "this jurisdiction"}; binding on its trial courts.`,
        level,
      };
    case "ad-1":
    case "ad-2":
    case "ad-3":
    case "ad-4": {
      const dept = Number(level.slice(3)) as Department;
      return {
        weight: "persuasive",
        reason: `${departmentLabel(dept)} — sister department, not the home ${home}; persuasive only.`,
        level,
      };
    }
    case "federal-circuit":
      return {
        weight: "persuasive",
        reason:
          "Federal circuit court — persuasive in NY state court (only the U.S. Supreme Court binds NY courts on federal law).",
        level,
      };
    case "trial":
      return {
        weight: "persuasive",
        reason: "Trial-level court — persuasive only, binds no other court.",
        level,
      };
    default:
      return {
        weight: "persuasive",
        reason:
          "Court not recognized — treated as persuasive at most; verify the court before citing as controlling.",
        level,
      };
  }
}

export type WeightedAuthority<T extends WeightableAuthority> = T & {
  weight: AuthorityWeight;
  reason: string;
  level: CourtLevel;
};

export type GroupedAuthorities<T extends WeightableAuthority> = {
  controlling: WeightedAuthority<T>[];
  persuasive: WeightedAuthority<T>[];
  /** True when no home-department Appellate Division case is present. */
  homeDeptGap: boolean;
  note: string;
};

/**
 * Split authorities into controlling (binding) vs persuasive for the
 * jurisdiction. Persuasive authority is never labeled controlling. When no
 * home-department AD case is present, homeDeptGap flags it and the note
 * explains the fallback: Court of Appeals / U.S. Supreme Court still bind,
 * and a trial court ordinarily follows sister-department precedent until
 * its own department or the Court of Appeals rules (Mountain View Coach
 * Lines rule) — but that sister-department case stays labeled persuasive.
 */
export function groupAuthorities<T extends WeightableAuthority>(
  authorities: readonly T[],
  jurisdiction: Jurisdiction,
): GroupedAuthorities<T> {
  const controlling: WeightedAuthority<T>[] = [];
  const persuasive: WeightedAuthority<T>[] = [];
  let hasHomeDeptCase = false;
  for (const authority of authorities) {
    const { weight, reason, level } = weightFor(authority, jurisdiction);
    if (level === (`ad-${jurisdiction.department}` as CourtLevel)) {
      hasHomeDeptCase = true;
    }
    const entry = { ...authority, weight, reason, level };
    (weight === "binding" ? controlling : persuasive).push(entry);
  }
  const homeDeptGap = !hasHomeDeptCase;
  const home = departmentLabel(jurisdiction.department);
  const note = homeDeptGap
    ? `No ${home} case in this set. Court of Appeals and U.S. Supreme Court authority above still controls. Sister-department cases are persuasive; a trial court with no home-department precedent ordinarily follows sister-department precedent until its own department or the Court of Appeals rules (Mountain View Coach Lines rule) — flag the gap rather than calling them controlling.`
    : `Includes ${home} authority, which binds trial courts in ${jurisdiction.county ? `${jurisdiction.county} County` : "this department"}. Sister-department and trial-court cases remain persuasive only.`;
  return { controlling, persuasive, homeDeptGap, note };
}
