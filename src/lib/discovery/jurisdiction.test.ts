import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  NY_COUNTIES,
  countiesInDepartment,
  countiesInFederalDistrict,
  courtLevel,
  groupAuthorities,
  jurisdictionForCounty,
  parseJurisdiction,
  weightFor,
  type Department,
} from "./jurisdiction.ts";

describe("county -> department / federal district", () => {
  it("Broome is 3rd Dept / NDNY / 2nd Circuit", () => {
    assert.deepEqual(jurisdictionForCounty("Broome"), {
      state: "NY",
      county: "Broome",
      department: 3,
      federalDistrict: "NDNY",
      circuit: "2nd",
    });
    assert.equal(jurisdictionForCounty("Broome County")?.department, 3);
    assert.equal(jurisdictionForCounty("broome county, ny")?.county, "Broome");
  });

  it("NYC counties", () => {
    assert.equal(jurisdictionForCounty("Bronx")?.department, 1);
    assert.equal(jurisdictionForCounty("New York")?.department, 1);
    assert.equal(jurisdictionForCounty("Manhattan")?.county, "New York");
    assert.equal(jurisdictionForCounty("Kings")?.department, 2);
    assert.equal(jurisdictionForCounty("Brooklyn")?.county, "Kings");
    assert.equal(jurisdictionForCounty("Queens")?.department, 2);
    assert.equal(jurisdictionForCounty("Richmond")?.department, 2);
    assert.equal(jurisdictionForCounty("Staten Island")?.county, "Richmond");
    assert.equal(jurisdictionForCounty("Bronx")?.federalDistrict, "SDNY");
    assert.equal(jurisdictionForCounty("Kings")?.federalDistrict, "EDNY");
    assert.equal(jurisdictionForCounty("Queens")?.federalDistrict, "EDNY");
  });

  it("Chemung and Cortland are 3rd Dept (not 4th); Clinton is 3rd", () => {
    assert.equal(jurisdictionForCounty("Chemung")?.department, 3);
    assert.equal(jurisdictionForCounty("Cortland")?.department, 3);
    assert.equal(jurisdictionForCounty("Clinton")?.department, 3);
    assert.equal(jurisdictionForCounty("Erie")?.department, 4);
    assert.equal(jurisdictionForCounty("Onondaga")?.department, 4);
  });

  it("state and federal lines differ where they should", () => {
    // Sullivan: AD 3rd but SDNY. Schuyler: AD 3rd but WDNY.
    // Cayuga/Oneida/Onondaga/Oswego: AD 4th but NDNY.
    assert.deepEqual(
      [
        jurisdictionForCounty("Sullivan")?.department,
        jurisdictionForCounty("Sullivan")?.federalDistrict,
      ],
      [3, "SDNY"],
    );
    assert.equal(jurisdictionForCounty("Schuyler")?.federalDistrict, "WDNY");
    assert.equal(jurisdictionForCounty("Onondaga")?.federalDistrict, "NDNY");
    assert.equal(jurisdictionForCounty("Erie")?.federalDistrict, "WDNY");
    assert.equal(jurisdictionForCounty("Westchester")?.federalDistrict, "SDNY");
    assert.equal(jurisdictionForCounty("St. Lawrence")?.department, 3);
    assert.equal(jurisdictionForCounty("Saint Lawrence")?.county, "St. Lawrence");
  });

  it("all 62 counties, each exactly once, in both maps", () => {
    assert.equal(NY_COUNTIES.length, 62);
    assert.equal(new Set(NY_COUNTIES).size, 62);
    const deptCounts = ([1, 2, 3, 4] as Department[]).map((d) => countiesInDepartment(d).length);
    assert.deepEqual(deptCounts, [2, 10, 28, 22]);
    const allDept = ([1, 2, 3, 4] as Department[]).flatMap((d) => countiesInDepartment(d));
    assert.equal(new Set(allDept).size, 62);
    const districts = ["SDNY", "EDNY", "NDNY", "WDNY"] as const;
    assert.deepEqual(
      districts.map((d) => countiesInFederalDistrict(d).length),
      [8, 5, 32, 17],
    );
    const allFed = districts.flatMap((d) => countiesInFederalDistrict(d));
    assert.equal(new Set(allFed).size, 62);
    for (const county of NY_COUNTIES) {
      const j = jurisdictionForCounty(county);
      assert.ok(j, county);
      assert.equal(j.circuit, "2nd");
      assert.ok(j.federalDistrict, county);
    }
  });

  it("unrecognized county returns null, never a guess", () => {
    assert.equal(jurisdictionForCounty("Cook"), null);
    assert.equal(jurisdictionForCounty(""), null);
    assert.equal(jurisdictionForCounty("Atlantis County"), null);
  });
});

describe("parseJurisdiction", () => {
  it("accepts county forms", () => {
    for (const input of ["Broome", "Broome County", "Broome County, NY"]) {
      const parsed = parseJurisdiction(input);
      assert.equal(parsed.recognized, true, input);
      assert.equal(parsed.jurisdiction.county, "Broome");
      assert.equal(parsed.jurisdiction.department, 3);
    }
    assert.equal(parseJurisdiction("Erie County").jurisdiction.department, 4);
  });

  it("accepts department-only forms with null county/district", () => {
    for (const input of [
      "NY-3rd",
      "3rd Dept",
      "Third Department",
      "AD3",
      "Appellate Division, Third Department",
    ]) {
      const parsed = parseJurisdiction(input);
      assert.equal(parsed.recognized, true, input);
      assert.equal(parsed.jurisdiction.department, 3, input);
      assert.equal(parsed.jurisdiction.county, null, input);
      assert.equal(parsed.jurisdiction.federalDistrict, null, input);
    }
    assert.equal(parseJurisdiction("1st Dept").jurisdiction.department, 1);
    assert.equal(parseJurisdiction("AD2").jurisdiction.department, 2);
    assert.equal(parseJurisdiction("Fourth Department").jurisdiction.department, 4);
  });

  it("defaults to Broome/3rd with honest flag when unrecognized", () => {
    const parsed = parseJurisdiction("somewhere else");
    assert.equal(parsed.recognized, false);
    assert.equal(parsed.source, "default");
    assert.equal(parsed.jurisdiction.county, "Broome");
    assert.equal(parsed.jurisdiction.department, 3);
    assert.match(parsed.note, /Unrecognized/);
    assert.equal(parseJurisdiction("").recognized, false);
  });
});

describe("courtLevel", () => {
  it("classifies the courts that matter", () => {
    assert.equal(courtLevel("U.S. Supreme Court"), "us-supreme");
    assert.equal(courtLevel("Supreme Court of the United States"), "us-supreme");
    assert.equal(courtLevel("NY Court of Appeals"), "ny-coa");
    assert.equal(courtLevel("New York Court of Appeals"), "ny-coa");
    assert.equal(courtLevel("Appellate Division, Third Department"), "ad-3");
    assert.equal(courtLevel("Appellate Division, 1st Dept"), "ad-1");
    assert.equal(courtLevel("AD2d"), "ad-2");
    assert.equal(courtLevel("3rd Dept"), "ad-3");
    assert.equal(courtLevel("U.S. Court of Appeals for the Second Circuit"), "federal-circuit");
    assert.equal(courtLevel("2d Cir."), "federal-circuit");
    // NY Supreme Court is a trial court, not the U.S. Supreme Court.
    assert.equal(courtLevel("Supreme Court, Broome County"), "trial");
    assert.equal(courtLevel("Broome County Court"), "trial");
    assert.equal(courtLevel("NDNY"), "trial");
    assert.equal(courtLevel(null), "other");
    assert.equal(courtLevel(""), "other");
    assert.equal(courtLevel("Appellate Division"), "other"); // dept unstated
  });
});

describe("weightFor / groupAuthorities (Broome, 3rd Dept)", () => {
  const broome = parseJurisdiction("Broome").jurisdiction;

  it("binding/persuasive matrix", () => {
    const cases: [Parameters<typeof weightFor>[0], string][] = [
      [{ court: "U.S. Supreme Court", kind: "case" }, "binding"],
      [{ court: "NY Court of Appeals", kind: "case" }, "binding"],
      [{ court: "Appellate Division, Third Department", kind: "case" }, "binding"],
      [{ court: "Appellate Division, Second Department", kind: "case" }, "persuasive"],
      [{ court: "Appellate Division, Fourth Department", kind: "case" }, "persuasive"],
      [{ court: "U.S. Court of Appeals for the Second Circuit", kind: "case" }, "persuasive"],
      [{ court: "Supreme Court, Broome County", kind: "case" }, "persuasive"],
      [{ court: null, kind: "statute" }, "binding"],
      [{ court: null, kind: "constitution" }, "binding"],
      [{ court: "Mystery Court", kind: "case" }, "persuasive"],
    ];
    for (const [authority, expected] of cases) {
      assert.equal(weightFor(authority, broome).weight, expected, JSON.stringify(authority));
    }
  });

  it("home department follows the jurisdiction, not a hard-coded 3rd", () => {
    const erie = parseJurisdiction("Erie").jurisdiction;
    assert.equal(
      weightFor({ court: "Appellate Division, Fourth Department", kind: "case" }, erie).weight,
      "binding",
    );
    assert.equal(
      weightFor({ court: "Appellate Division, Third Department", kind: "case" }, erie).weight,
      "persuasive",
    );
  });

  it("groups, flags home-dept gap, never upgrades persuasive", () => {
    const grouped = groupAuthorities(
      [
        { citation: "People v De Bour, 40 NY2d 210", court: "NY Court of Appeals", kind: "case" },
        {
          citation: "Sister dept case",
          court: "Appellate Division, Second Department",
          kind: "case",
        },
        { citation: "CPL 710.20", court: null, kind: "statute" },
      ],
      broome,
    );
    assert.equal(grouped.controlling.length, 2);
    assert.equal(grouped.persuasive.length, 1);
    assert.equal(grouped.persuasive[0].citation, "Sister dept case");
    assert.equal(grouped.homeDeptGap, true);
    assert.match(grouped.note, /No Appellate Division, 3rd Department case/);
    assert.match(grouped.note, /Mountain View/);
  });

  it("no gap when a home-department case is present", () => {
    const grouped = groupAuthorities(
      [
        { citation: "AD3 case", court: "Appellate Division, Third Department", kind: "case" },
        { citation: "AD1 case", court: "Appellate Division, First Department", kind: "case" },
      ],
      broome,
    );
    assert.equal(grouped.homeDeptGap, false);
    assert.equal(grouped.controlling.length, 1);
    assert.equal(grouped.persuasive.length, 1);
  });

  it("empty set is a gap, not silently fine", () => {
    const grouped = groupAuthorities([], broome);
    assert.equal(grouped.homeDeptGap, true);
    assert.equal(grouped.controlling.length, 0);
  });
});
