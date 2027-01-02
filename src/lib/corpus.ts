import type { CaseDoc, Citation, ContractTemplate, StatuteDoc } from "./types";

/**
 * Verified New York authority bank. Critic Agent will reject any citation
 * that is not in this bank or returned live from CourtListener / NY Senate.
 * Blackletter is a working paraphrase of operative text — always link the
 * official statute page before relying on it in a signed instrument.
 *
 * ATTORNEY MUST VERIFY ALL CITATIONS — corpus is research scaffold, not authority.
 */
export const STATUTES: StatuteDoc[] = [
  {
    id: "drl-70",
    lawId: "DOM",
    section: "70",
    title: "Habeas corpus for child detained by parent",
    chapter: "Domestic Relations Law",
    blackletter:
      "Either parent may apply to the supreme court for a writ of habeas corpus to have such minor child brought before the court. The court shall determine solely what is for the best interest of the child, and what will best promote its welfare and happiness, and make award accordingly. There is no prima facie right to the custody of the child in either parent.",
    practiceNotes:
      "Standing is equal. Do not draft a custody stipulation that recites a gender presumption. Tie every access schedule to articulable best-interest factors (Eschbach).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/DOM/70",
    practice: ["family"],
  },
  {
    id: "drl-240",
    lawId: "DOM",
    section: "240",
    title: "Custody and child support; orders of protection",
    chapter: "Domestic Relations Law",
    blackletter:
      "In matrimonial actions and habeas/OSC custody proceedings, the court shall enter orders for custody and support as justice requires, having regard to the circumstances of the case and of the respective parties and to the best interests of the child. There shall be no prima facie right to the custody of the child in either parent. Child support is computed under the Child Support Standards Act. An order directing payment of child support shall contain the social security numbers of the named parties.",
    practiceNotes:
      "Every parenting stipulation must address legal custody, residential custody, a parenting time calendar, decision-making, CSSA worksheets or an opt-out with the recitals required by DRL 240(1-b)(h), and add-ons (health, childcare, education).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/DOM/240",
    practice: ["family"],
  },
  {
    id: "drl-240-d",
    lawId: "DOM",
    section: "240-d",
    title: "Support orders for certain adult dependents",
    chapter: "Domestic Relations Law",
    blackletter:
      "A person chargeable with support of a minor child is also chargeable with support of that individual until age 26 when the person is developmentally disabled as defined in Mental Hygiene Law § 1.03(22), resides with the person seeking support, and is principally dependent on that person for maintenance.",
    practiceNotes:
      "Do not treat age-21 emancipation as automatic if developmental disability and co-residence are in the record.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/DOM/240-D",
    practice: ["family"],
  },
  {
    id: "fca-651",
    lawId: "FCT",
    section: "651",
    title: "Jurisdiction over habeas corpus and custody/visitation",
    chapter: "Family Court Act Article 6",
    blackletter:
      "Family Court has jurisdiction to determine habeas corpus proceedings and, when referred from Supreme Court or originated in Family Court, custody and visitation of minors. When determining custody or visitation, Family Court shall apply the same best-interest standard as Supreme Court under DRL §§ 70 and 240.",
    practiceNotes:
      "Forum selection between Supreme (DRL) and Family (FCA Art. 6) is tactical. A so-ordered stipulation should recite which court retains continuing jurisdiction under FCA § 652 / DRL 237/240.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/FCT/651",
    practice: ["family"],
  },
  {
    id: "fca-664",
    lawId: "FCT",
    section: "664",
    title: "Visitation rights of grandparents",
    chapter: "Family Court Act Article 6",
    blackletter:
      "Family Court may make an order of visitation in favor of a grandparent of a child, in accordance with DRL § 72, when such visitation is in the best interests of the child.",
    practiceNotes:
      "Grandparent standing is statutory and fact-intensive (Troxel overlay; NY still applies DRL 72 / FCA 651).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/FCT/664",
    practice: ["family"],
  },
  {
    id: "gol-5-701",
    lawId: "GOB",
    section: "5-701",
    title: "Agreements required to be in writing (Statute of Frauds)",
    chapter: "General Obligations Law",
    blackletter:
      "Every agreement, promise or undertaking is void unless it or some note or memorandum thereof be in writing and subscribed by the party to be charged, if it is (a) a special promise to answer for the debt of another, (b) a contract to make a testamentary provision, (c) an agreement not to be performed within one year, (d) a contract for the sale of real property or an interest therein, among other enumerated categories.",
    practiceNotes:
      "Any retainer, non-compete longer than one year, real-estate deal, or guarantee must be a subscribed writing. Electronic signatures: ESRA (State Technology Law Art. 3) + federal E-SIGN.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/GOB/5-701",
    practice: ["contracts", "real-property"],
  },
  {
    id: "gol-5-1103",
    lawId: "GOB",
    section: "5-1103",
    title: "Written agreement to modify or discharge",
    chapter: "General Obligations Law",
    blackletter:
      "An agreement hereafter made to change or modify, or to discharge in whole or in part, any contract, obligation, or lease shall not be invalid because of the absence of consideration, provided that the agreement changing, modifying or discharging such contract, obligation or lease shall be in writing and signed by the party against whom it is sought to enforce the change, modification or discharge.",
    practiceNotes:
      "NY permits consideration-less written modifications. Always include a no-oral-modification clause AND require signed writings so GOL 15-301 is aligned.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/GOB/5-1103",
    practice: ["contracts"],
  },
  {
    id: "gol-5-1105",
    lawId: "GOB",
    section: "5-1105",
    title: "Written promise expressing past consideration",
    chapter: "General Obligations Law",
    blackletter:
      "A promise in writing and signed by the promisor shall not be denied effect as a valid contractual obligation on the ground that consideration for the promise is past or executed, if the consideration is expressed in the writing and is proved to have been given or performed and would be a valid consideration but for the time when it was given or performed.",
    practiceNotes:
      "Recite the past consideration in the instrument itself. A bare 'for value received' is weaker than a specific recital.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/GOB/5-1105",
    practice: ["contracts"],
  },
  {
    id: "gol-5-1401",
    lawId: "GOB",
    section: "5-1401",
    title: "Choice of New York law",
    chapter: "General Obligations Law",
    blackletter:
      "The parties to any contract, agreement or undertaking, contingent or otherwise, relating to any obligation arising out of a transaction covering in the aggregate not less than two hundred fifty thousand dollars, may agree that the law of this state shall govern their rights and duties in whole or in part, whether or not such contract bears a reasonable relation to this state.",
    practiceNotes:
      "Use this clause when the deal is ≥ $250,000. Below that threshold, include a reasonable-relation recital (place of performance, situs of assets, party domicile).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/GOB/5-1401",
    practice: ["contracts"],
  },
  {
    id: "gol-5-1402",
    lawId: "GOB",
    section: "5-1402",
    title: "Choice of New York forum",
    chapter: "General Obligations Law",
    blackletter:
      "Any person may maintain an action or proceeding against a foreign corporation, non-resident, or foreign state where the action arises out of a contract which contains a provision choosing New York law pursuant to § 5-1401 and which contains a provision whereby such person agrees to submit to the jurisdiction of the courts of this state, if the contract covers not less than one million dollars.",
    practiceNotes:
      "Pair 5-1401 (law) with 5-1402 (forum) plus a consent to personal jurisdiction and an agent-for-service clause. For smaller deals, use CPLR 501/327 analysis.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/GOB/5-1402",
    practice: ["contracts", "civil"],
  },
  {
    id: "gol-15-301",
    lawId: "GOB",
    section: "15-301",
    title: "No oral modification; written discharge",
    chapter: "General Obligations Law",
    blackletter:
      "A written agreement or other written instrument which contains a provision to the effect that it cannot be changed orally, cannot be changed by an executory agreement unless such executory agreement is in writing and signed by the party against whom enforcement of the change is sought.",
    practiceNotes:
      "Standard 'entire agreement / no oral modification' block. Watch for waiver by course of performance (Rose v Spa Realty).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/GOB/15-301",
    practice: ["contracts"],
  },
  {
    id: "cplr-art-70",
    lawId: "CVP",
    section: "Article 70",
    title: "Habeas corpus",
    chapter: "Civil Practice Law and Rules",
    blackletter:
      "CPLR Article 70 provides the New York special proceeding for habeas corpus, including petitions challenging unlawful imprisonment or other restraint on liberty and the procedures governing issuance, return, hearing, determination, appeal, and redetention.",
    practiceNotes:
      "Although codified in the CPLR, Article 70 can be a criminal-law remedy when the challenged restraint arises from criminal custody or detention. Verify the precise procedural vehicle, custody status, prior determinations, and any more specific criminal post-conviction remedy before relying on it.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CVP/A70",
    practice: ["criminal", "civil"],
  },
  {
    id: "cplr-3211",
    lawId: "CVP",
    section: "3211",
    title: "Motion to dismiss",
    chapter: "Civil Practice Law and Rules",
    blackletter:
      "A party may move to dismiss on enumerated grounds including documentary evidence (a)(1), lack of subject-matter jurisdiction (a)(2), lack of capacity (a)(3), another action pending (a)(4), failure to state a cause of action (a)(7), and statute of limitations (a)(5), among others. Grounds in (a)(2), (7) and (10) may be raised at any time; other enumerated grounds are waived if not raised in a responsive pleading or pre-answer motion.",
    practiceNotes:
      "When drafting contracts, include survival, notice-and-cure, and exclusive-remedy clauses that become 'documentary evidence' on a 3211(a)(1) motion.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CVP/3211",
    practice: ["civil", "contracts"],
  },
  {
    id: "cplr-4547",
    lawId: "CVP",
    section: "4547",
    title: "Compromise offers and settlement negotiations",
    chapter: "Civil Practice Law and Rules",
    blackletter:
      "Evidence of (a) furnishing or offering to furnish, or (b) accepting or offering to accept, a valuable consideration in compromising or attempting to compromise a claim which is disputed as to either validity or amount, is inadmissible as proof of liability for, or invalidity of, the claim or its amount. Evidence of conduct or statements made in compromise negotiations is likewise inadmissible.",
    practiceNotes:
      "Mark every demand letter 'FOR SETTLEMENT PURPOSES ONLY — CPLR 4547'. Do not recite fault in a release's recitals if you intend to preserve no-admission.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CVP/4547",
    practice: ["civil", "contracts"],
  },
  {
    id: "cplr-2104",
    lawId: "CVP",
    section: "2104",
    title: "Stipulations",
    chapter: "Civil Practice Law and Rules",
    blackletter:
      "An agreement between parties or their attorneys relating to any matter in an action, other than one made between counsel in open court, is not binding unless it is in a writing subscribed by the party or the attorney, or reduced to the form of an order and entered.",
    practiceNotes:
      "So-order every custody, settlement, and discovery stipulation. Open-court stipulations are binding if the record is clear (In re Dolgin Eldert).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CVP/2104",
    practice: ["civil", "family"],
  },
  {
    id: "cpl-30-30",
    lawId: "CPL",
    section: "30.30",
    title: "Speedy trial; time limitations",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A motion to dismiss must be granted where the People are not ready for trial within: six months of commencement of a criminal action charging a felony; 90 days for a misdemeanor punishable by more than three months; 60 days for a misdemeanor punishable by not more than three months; 30 days for a violation. Excludable periods are enumerated in subdivision 4.",
    practiceNotes:
      "Track off-calendar adjournments, consent, exceptional circumstances, and discovery readiness (People v. Bay; CPL Art. 245 interplay).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/30.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-245-20",
    lawId: "CPL",
    section: "245.20",
    title: "Automatic discovery",
    chapter: "Criminal Procedure Law Article 245",
    blackletter:
      "The prosecution shall disclose to the defendant, and permit the defendant to discover, inspect, copy, photograph and test, all items and information that relate to the subject matter of the case and are in the possession, custody or control of the prosecution, the police, or others under the prosecution's direction, including but not limited to police reports, statements, electronic recordings, expert disclosures, and favorable information (Brady/Giglio).",
    practiceNotes:
      "Demand letters should cite 245.20(1) categories by letter. Protective orders: CPL 245.70.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/245.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-245-50",
    lawId: "CPL",
    section: "245.50",
    title: "Certificates of compliance; readiness for trial",
    chapter: "Criminal Procedure Law Article 245",
    blackletter:
      "When the prosecution has exercised due diligence and acted in good faith in making reasonable inquiries and efforts to obtain and provide the discovery required by CPL 245.20(1), it shall serve and file a certificate of compliance stating that all known material subject to discovery has been disclosed and identifying the items provided. Absent an individualized finding of special circumstances, the prosecution is not deemed ready for trial for CPL 30.30 purposes until a valid certificate is filed. Supplemental certificates must explain delayed disclosure.",
    practiceNotes:
      "Challenge an improper certificate of compliance / statement of readiness promptly; check the current text for the challenge window and totality-of-efforts test (People v. Bay). Silence or a missing item is never compliance by itself.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/245.50",
    practice: ["criminal"],
  },
  // Core CPL motion sections added Dec 30, 2026: titles and operative
  // grounds verified against the official NY Senate text for each section
  // (officialUrl below) the same day. Blackletter is a paraphrase summary,
  // not the statute -- open the official text before filing.
  {
    id: "cpl-30-20",
    lawId: "CPL",
    section: "30.20",
    title: "Speedy trial; in general",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After a criminal action is commenced, the defendant is entitled to a speedy trial, and criminal trials take preference over civil cases; a defendant held in the sheriff's custody gets preference over other criminal actions where practicable.",
    practiceNotes:
      "The general right; the readiness clock with day limits is CPL 30.30. Plead both distinctly -- 30.20 is not a day-count rule.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/30.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-170-30",
    lawId: "CPL",
    section: "170.30",
    title: "Motion to dismiss information, simplified information, prosecutor's information or misdemeanor complaint",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After arraignment on an information or misdemeanor complaint, the local criminal court may dismiss the instrument or a count where it is defective (CPL 170.35), the defendant has immunity, a previous prosecution bars it (CPL 40.20), it is untimely (CPL 30.10), speedy trial was denied, another jurisdictional or legal impediment exists, or dismissal in furtherance of justice is required (CPL 170.40). Grounds the defendant can raise together should be raised together.",
    practiceNotes:
      "Local-court counterpart to CPL 210.20 (indictments). Calendar the CPL 255.20 period; speedy-trial ground before trial or plea.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/170.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-170-40",
    lawId: "CPL",
    section: "170.40",
    title: "Motion to dismiss information or misdemeanor complaint in furtherance of justice",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An information or misdemeanor complaint may be dismissed in the interest of justice where a compelling factor clearly shows conviction or prosecution would result in injustice, weighing the statutory factors: seriousness and circumstances, harm, evidence of guilt, defendant's history and condition, law-enforcement misconduct, purpose and effect of sentence, community safety, public confidence, complainant attitude where appropriate, and any other relevant fact. The court must state its reasons on the record.",
    practiceNotes:
      "Clayton motion: address every applicable 170.40(1) factor individually and collectively; a bare hardship claim without the factor analysis is routinely denied.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/170.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-210-20",
    lawId: "CPL",
    section: "210.20",
    title: "Motion to dismiss or reduce indictment",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After arraignment on an indictment, the superior court may dismiss the indictment or a count where it is defective (CPL 210.25), the grand jury evidence was not legally sufficient, the grand jury proceeding was defective (CPL 210.35), the defendant has immunity, a previous prosecution bars it, it is untimely, speedy trial was denied, another jurisdictional or legal impediment exists, or dismissal in the interest of justice is required (CPL 210.40). Legally insufficient counts may be reduced to the most serious lesser included offense the evidence supports.",
    practiceNotes:
      "Raise every available ground in one motion (subdivision 3); later motions on omitted grounds may be summarily denied. Ask for grand jury minutes inspection with the motion.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/210.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-210-35",
    lawId: "CPL",
    section: "210.35",
    title: "Motion to dismiss indictment; defective grand jury proceeding",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A grand jury proceeding is defective where the grand jury was illegally constituted, fewer than sixteen grand jurors were present, fewer than twelve concurred in the indictment, the defendant was denied the CPL 190.50 opportunity to appear and testify, or the proceeding otherwise failed to conform to Article 190 so that its integrity was impaired and prejudice may result.",
    practiceNotes:
      "The 190.50 notice/testify ground is fact-specific: attach the notice, the defendant's response, and any waiver. Integrity-impairment claims need prejudice, not a bare irregularity.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/210.35",
    practice: ["criminal"],
  },
  {
    id: "cpl-245-10",
    lawId: "CPL",
    section: "245.10",
    title: "Timing of discovery",
    chapter: "Criminal Procedure Law Article 245",
    blackletter:
      "The prosecution must perform initial automatic discovery as soon as practicable and within 20 calendar days after arraignment if the defendant is in custody, or 35 calendar days if not, with a limited stay for exceptionally voluminous material or material not in the prosecution's actual possession despite diligent good-faith efforts. Supplemental discovery is due as soon as practicable and at least 15 calendar days before the first scheduled trial date. Defense discovery is due within 30 calendar days after service of the certificate of compliance.",
    practiceNotes:
      "Date-stamp arraignment, custody status, and each disclosure; late disclosure analysis runs through CPL 245.80 remedies and the CPL 245.50 certificate, not silence.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/245.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-245-80",
    lawId: "CPL",
    section: "245.80",
    title: "Remedies or sanctions for non-compliance",
    chapter: "Criminal Procedure Law Article 245",
    blackletter:
      "For belated discovery disclosure the court must impose a remedy or sanction appropriate and proportionate to the prejudice, and the entitled party gets reasonable time to prepare regardless of prejudice. For lost or destroyed discoverable material, the sanction is proportionate to how the material reasonably could have helped. Available sanctions include a further discovery order, continuance, reopened hearing, adverse-inference instruction, preclusion, exclusion, mistrial, and dismissal where proportionate after considering other remedies.",
    practiceNotes:
      "Tie the requested sanction to specific prejudice from the specific late or lost item; ask for the least drastic effective remedy in the alternative so the court has a proportionate option.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/245.80",
    practice: ["criminal"],
  },
  {
    id: "cpl-255-20",
    lawId: "CPL",
    section: "255.20",
    title: "Pre-trial motions; procedure",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Pre-trial motions must be served or filed within 45 days after arraignment and before trial, or within additional time the court fixes on application made before judgment, with extensions tied to specified late disclosures and notices. Motions should be combined in one set of papers returnable the same date where practicable. The court must entertain a late motion on grounds the defendant could not with due diligence have known, or for other good cause; other late motions may be summarily denied or entertained in the interest of justice for good cause.",
    practiceNotes:
      "Calendar 45 days from arraignment at intake, and plead due-diligence/good-cause facts in the motion itself if filing late -- do not leave timeliness to inference.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/255.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-440-10",
    lawId: "CPL",
    section: "440.10",
    title: "Motion to vacate judgment",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After judgment, the sentencing court may vacate it on enumerated grounds including lack of jurisdiction, duress or fraud, false material evidence known to be false, material evidence obtained in violation of constitutional rights, incapacity during the proceedings, improper prejudicial off-record conduct, newly discovered evidence meeting the statutory test, qualifying forensic DNA results, and violation of a state or federal constitutional right. The court must or may deny the motion where the issue was or could have been decided on appeal or a prior motion, subject to statutory exceptions including ineffective assistance of counsel.",
    practiceNotes:
      "Plead the exact 440.10(1) paragraph, attach sworn facts outside the record, and confront the subdivision 2 and 3 procedural bars head-on; record-based claims belong on direct appeal.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/440.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-440-20",
    lawId: "CPL",
    section: "440.20",
    title: "Motion to set aside sentence; by defendant",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After judgment, the court may set aside the sentence on the defendant's motion where it was unauthorized, illegally imposed, or otherwise invalid as a matter of law. The court must deny the motion where the ground was previously determined on the merits on appeal, absent a retroactively effective change in controlling law, and may deny it where previously determined on a prior motion, subject to interest-of-justice discretion. Setting aside the sentence does not affect the conviction; the court must resentence in accordance with law.",
    practiceNotes:
      "Sentence illegality only -- a discretionary harshness claim is not a 440.20 ground. Show the sentencing statute and the arithmetic that makes the sentence unauthorized.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/440.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-60-20",
    lawId: "CPL",
    section: "60.20",
    title: "Rules of evidence; testimonial capacity; evidence given by children",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Any person may be a witness unless the court finds infancy or mental disease or defect leaves insufficient intelligence or capacity to justify receiving the evidence. Witnesses over nine testify under oath unless mental disease or defect prevents understanding an oath; witnesses under nine testify under oath only if the court is satisfied they understand it. A witness ineligible to testify under oath may give unsworn evidence if the court is satisfied of sufficient intelligence and capacity, but a defendant may not be convicted solely upon unsworn evidence.",
    practiceNotes:
      "Demand the capacity voir dire on the record for child or impaired witnesses, and flag any conviction resting solely on unsworn evidence as barred by subdivision 3.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/60.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-60-22",
    lawId: "CPL",
    section: "60.22",
    title: "Rules of evidence; corroboration of accomplice testimony",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant may not be convicted of any offense upon the testimony of an accomplice unsupported by corroborative evidence tending to connect the defendant with the commission of the offense. An accomplice is a witness who may reasonably be considered to have participated in the offense charged or an offense based on the same or some of the same facts or conduct.",
    practiceNotes:
      "Two-step attack: establish accomplice status as a matter of law or fact, then test whether the claimed corroboration actually tends to connect this defendant, not merely prove a crime occurred.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/60.22",
    practice: ["criminal"],
  },
  {
    id: "cpl-60-35",
    lawId: "CPL",
    section: "60.35",
    title: "Rules of evidence; impeachment of own witness by proof of prior contradictory statement",
    chapter: "Criminal Procedure Law",
    blackletter:
      "When a witness called by a party gives testimony on a material issue that tends to disprove that party's position, the party may introduce evidence that the witness previously made a signed written statement or an oral statement under oath contradictory to the testimony. The prior statement is received only to impeach credibility on that subject and does not constitute evidence in chief.",
    practiceNotes:
      "Object when the prior statement is argued as substantive proof, and request a limiting instruction; the signed-or-sworn requirement is a hard gate.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/60.35",
    practice: ["criminal"],
  },
  {
    id: "cpl-60-40",
    lawId: "CPL",
    section: "60.40",
    title: "Rules of evidence; proof of previous conviction; when allowed",
    chapter: "Criminal Procedure Law",
    blackletter:
      "If a witness, including a defendant, properly asked about a previous conviction answers in the negative or equivocally, the adverse party may independently prove the conviction. If the defense offers good-character evidence through its own witness, the people may independently prove a previous conviction tending to negate the trait attributed. Subject to section 200.60, the people may prove a previous conviction when it is an element of the offense charged or otherwise essential to a legally sufficient case.",
    practiceNotes:
      "This section governs proof after a denial or character door-opening; the separate question of what the prosecution may ask a testifying defendant about is litigated pretrial, so pin down both rulings before deciding whether to testify.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/60.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-60-45",
    lawId: "CPL",
    section: "60.45",
    title: "Rules of evidence; admissibility of statements of defendants",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant's written or oral confession, admission, or other statement about participation in the offense charged may not be received against the defendant if involuntarily made. A statement is involuntarily made when obtained by use or threatened use of physical force or other improper conduct or undue pressure undermining the ability to choose whether to speak, or by law enforcement through a promise or statement of fact creating a substantial risk of false self-incrimination, or in violation of state or federal constitutional rights. The section also requires video recording of custodial interrogation for specified serious felonies, with failure to record a factor in admissibility.",
    practiceNotes:
      "The Huntley hearing tests voluntariness under this section; build the record on force, pressure, promises, constitutional violations, and any missing required recording.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/60.45",
    practice: ["criminal"],
  },
  {
    id: "cpl-60-50",
    lawId: "CPL",
    section: "60.50",
    title: "Rules of evidence; statements of defendants; corroboration",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A person may not be convicted of any offense solely upon evidence of a confession or admission made by that person without additional proof that the offense charged has been committed.",
    practiceNotes:
      "Corpus delicti gate: if the only proof the crime happened is the defendant's own statement, move to dismiss; the additional proof need not identify the defendant.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/60.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-290-10",
    lawId: "CPL",
    section: "290.10",
    title: "Trial order of dismissal",
    chapter: "Criminal Procedure Law",
    blackletter:
      "At the conclusion of the people's case or of all the evidence, the court may on the defendant's motion issue a trial order of dismissal of any count where the trial evidence is not legally sufficient to establish the offense charged or any lesser included offense, or reserve decision until after the verdict. Dismissal is not authorized where the evidence would have been legally sufficient had the court not erroneously excluded admissible evidence offered by the people. Dismissal of the entire indictment requires immediate discharge from custody or exoneration of bail.",
    practiceNotes:
      "Make the motion count by count and element by element at the close of the people's case and renew it at the close of all evidence to preserve legal-sufficiency review.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/290.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-300-10",
    lawId: "CPL",
    section: "300.10",
    title: "Court's charge; in general",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After summations the court must charge the jury, stating fundamental principles including the presumption of innocence, proof beyond a reasonable doubt, and that sentence or punishment may not be considered; on request of a defendant who did not testify, the court must state no unfavorable inference may be drawn from silence. The court must state the material legal principles for the particular case, designate the counts and offenses submitted, define each submitted offense, and require a separate verdict on each count and defendant. Parties may submit requests to charge before and after the charge, and the court must rule promptly; failure to rule is deemed a denial.",
    practiceNotes:
      "Submit written requests to charge and object specifically to any refusal or misstatement before deliberations, or the charge error is unpreserved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/300.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-300-50",
    lawId: "CPL",
    section: "300.50",
    title: "Court's charge; submission of lesser included offenses",
    chapter: "Criminal Procedure Law",
    blackletter:
      "In submitting a count, the court may in its discretion also submit in the alternative any lesser included offense if there is a reasonable view of the evidence supporting a finding that the defendant committed the lesser but not the greater offense; without such a reasonable view it may not submit the lesser. If authorized and requested by either party, the court must submit the lesser; absent a request, failure to submit is not error. Error in submission is waived unless the defendant objects before the jury retires. The jury may convict of only one of the alternatively submitted offenses; guilty of one is deemed an acquittal of every greater offense submitted.",
    practiceNotes:
      "Request the lesser in writing with the reasonable-view evidence spelled out, and object on the record before the jury retires if refused or if an unsupported lesser is submitted over defense objection.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/300.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-310-30",
    lawId: "CPL",
    section: "310.30",
    title: "Jury deliberation; request for information",
    chapter: "Criminal Procedure Law",
    blackletter:
      "During deliberation the jury may request further instruction or information on the law, the content or substance of trial evidence, or any other matter pertinent to its consideration. The court must return the jury to the courtroom and, after notice to both parties and in the defendant's presence, give the requested information or instruction as it deems proper. With the parties' consent, on a jury request for instruction on a statute the court may give copies of the statutory text it deems proper.",
    practiceNotes:
      "Jury notes must be disclosed and answered on the record with counsel heard; a meaningful response to the note as written is required, so object to any answer that sidesteps the question asked.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/310.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-320-10",
    lawId: "CPL",
    section: "320.10",
    title: "Non-jury trial; when authorized",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Except where the indictment charges murder in the first degree, the defendant may at any time before trial waive a jury trial and consent to a trial without a jury in the superior court where the indictment is pending. The waiver must be in writing, signed by the defendant in person in open court in the court's presence, with court approval. The court must approve unless the waiver is a stratagem to procure an otherwise impermissible procedural advantage or the defendant is not fully aware of the consequences; disapproval requires reasons on the record.",
    practiceNotes:
      "Bench-trial waiver is personal and written; confirm the colloquy shows awareness of consequences, since a defective waiver undermines the verdict.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/320.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-330-30",
    lawId: "CPL",
    section: "330.30",
    title: "Motion to set aside verdict; grounds for",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After a guilty verdict and before sentence, the court may on the defendant's motion set aside or modify the verdict on three grounds: any ground appearing in the record which on appeal would require reversal or modification as a matter of law; improper conduct by a juror, or by another person in relation to a juror, outside the court's presence during trial which may have affected a substantial right and was unknown to the defendant before the verdict; or new evidence discovered since trial which could not have been produced even with due diligence and creates a probability the verdict would have been more favorable.",
    practiceNotes:
      "File before sentence with sworn facts for juror-misconduct and newly-discovered-evidence grounds; subdivision 1 is record-only and is not a substitute for appeal on discretionary weight-of-the-evidence claims.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/330.30",
    practice: ["criminal"],
  },
  {
    id: "pl-10-00",
    lawId: "PEN",
    section: "10.00",
    title: "Definitions of offenses",
    chapter: "Penal Law",
    blackletter:
      "Defines crime, felony, misdemeanor, violation, physical injury, serious physical injury, deadly weapon, dangerous instrument, and other terms that control grading and elements throughout the Penal Law.",
    practiceNotes:
      "Every accusatory-instrument challenge starts with the statutory definition plus the mental state in PL 15.05.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/10.00",
    practice: ["criminal"],
  },
  {
    id: "pl-15-05",
    lawId: "PEN",
    section: "15.05",
    title: "Culpability; definitions of culpable mental states",
    chapter: "Penal Law",
    blackletter:
      "Intentionally, knowingly, recklessly, and criminal negligence are the four culpable mental states. When a statute is silent, PL 15.15 rules of construction apply.",
    practiceNotes:
      "Plea allocutions must match the mental state. Do not allocute 'I was careless' to an intent crime.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/15.05",
    practice: ["criminal"],
  },
  {
    id: "pl-60-05",
    lawId: "PEN",
    section: "60.05",
    title: "Authorized dispositions; other class A, B, certain C and D felonies and multiple felony offenders",
    chapter: "Penal Law",
    blackletter:
      "Governs which dispositions are authorized on conviction of a class A or B felony, specified class C, D, or E felonies, and for multiple felony offenders, apart from drug felonies under section 60.04 and felony sex offenses under section 60.13. It is the gate that decides whether probation, conditional discharge, or a split sentence is even available before the court reaches discretion.",
    practiceNotes:
      "Check authorized disposition before negotiating: a promised probation sentence the statute does not authorize is an illegal sentence, not a bargain.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/60.05",
    practice: ["criminal"],
  },
  {
    id: "pl-65-00",
    lawId: "PEN",
    section: "65.00",
    title: "Sentence of probation",
    chapter: "Penal Law",
    blackletter:
      "Except as otherwise required by section 60.04 or 60.05, the court may sentence a person to probation on conviction of any crime if, having regard to the nature and circumstances of the crime and the history, character, and condition of the defendant, institutional confinement is or may not be necessary for the protection of the public, the defendant is in need of guidance, training, or other assistance that probation supervision can provide, and such a disposition is not inconsistent with the ends of justice.",
    practiceNotes:
      "Build the probation pitch on the three statutory criteria with documents (treatment, work, housing), not adjectives; the presentence report usually frames all three.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/65.00",
    practice: ["criminal"],
  },
  {
    id: "pl-65-05",
    lawId: "PEN",
    section: "65.05",
    title: "Sentence of conditional discharge",
    chapter: "Penal Law",
    blackletter:
      "Except as otherwise required by section 60.05, the court may impose conditional discharge if neither the public interest nor the ends of justice would be served by imprisonment and probation supervision is not appropriate; for a felony the court must state its reasons on the record. The period is three years for a felony and one year for a misdemeanor or violation.",
    practiceNotes:
      "Conditional discharge avoids probation supervision but not conditions or the violation exposure during the period; calendar the period end and confirm conditions in writing.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/65.05",
    practice: ["criminal"],
  },
  {
    id: "pl-70-00",
    lawId: "PEN",
    section: "70.00",
    title: "Sentence of imprisonment for felony",
    chapter: "Penal Law",
    blackletter:
      "A felony sentence of imprisonment is generally an indeterminate sentence with a court-fixed maximum term (at least three years; for a class B felony not more than twenty-five years) and a minimum period of imprisonment of at least one year fixed under subdivision three, subject to the determinate-sentence and other exceptions in the section and section 70.80.",
    practiceNotes:
      "Quote both numbers in any plea advice: the minimum drives parole eligibility, the maximum drives exposure if parole is denied or revoked.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/70.00",
    practice: ["criminal"],
  },
  {
    id: "pl-70-02",
    lawId: "PEN",
    section: "70.02",
    title: "Sentence of imprisonment for a violent felony offense",
    chapter: "Penal Law",
    blackletter:
      "Defines class B, C, D, and E violent felony offenses by enumerated Penal Law sections and prescribes determinate terms of imprisonment for them, with ranges that turn on the class and on predicate violent-felony status under sections 70.04 and 70.08.",
    practiceNotes:
      "Violent-felony classification is list-driven: check whether the exact section of conviction is enumerated before advising on determinate exposure or predicate enhancement.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/70.02",
    practice: ["criminal"],
  },
  {
    id: "pl-70-06",
    lawId: "PEN",
    section: "70.06",
    title: "Sentence of imprisonment for second felony offender",
    chapter: "Penal Law",
    blackletter:
      "A second felony offender, other than a second violent felony offender under section 70.04, who stands convicted of a felony other than a class A-I felony after a predicate felony conviction must receive an indeterminate sentence with elevated maximum and minimum terms (for example, a class B felony maximum of at least nine and not more than twenty-five years; a class E felony maximum of at least three and not more than four years).",
    practiceNotes:
      "Predicate status turns on the prior conviction's date, sentence, and tolling; demand the predicate statement and test each element before conceding second-felony treatment.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/70.06",
    practice: ["criminal"],
  },
  {
    id: "pl-70-08",
    lawId: "PEN",
    section: "70.08",
    title: "Sentence of imprisonment for persistent violent felony offender; criteria",
    chapter: "Penal Law",
    blackletter:
      "A persistent violent felony offender is a person who stands convicted of a violent felony offense after having previously been subjected to two or more predicate violent felony convictions, and must be sentenced to an indeterminate term with the elevated minimum and maximum the section prescribes for the class.",
    practiceNotes:
      "Two qualifying predicate violent convictions are required; a non-violent or out-of-state predicate that is not the equivalent of a NY violent felony does not count.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/70.08",
    practice: ["criminal"],
  },
  {
    id: "pl-70-10",
    lawId: "PEN",
    section: "70.10",
    title: "Sentence of imprisonment for persistent felony offender",
    chapter: "Penal Law",
    blackletter:
      "A persistent felony offender, other than a persistent violent felony offender under section 70.08, is a person who stands convicted of a felony after two or more prior felony convictions; the court may impose the sentence authorized for a class A-I felony if it finds the defendant's history and character and the nature and circumstances of the criminal conduct indicate extended incarceration and lifetime supervision will best serve the public interest.",
    practiceNotes:
      "Unlike 70.08, persistent-felony sentencing is discretionary and requires stated findings; build the record against extended incarceration at the hearing.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/70.10",
    practice: ["criminal"],
  },
  {
    id: "pl-70-15",
    lawId: "PEN",
    section: "70.15",
    title: "Sentences of imprisonment for misdemeanors and violation",
    chapter: "Penal Law",
    blackletter:
      "A sentence of imprisonment for a class A misdemeanor is a definite sentence fixed by the court not exceeding three hundred sixty-four days; class B misdemeanor and violation terms are capped lower by the section, and references to one year or 365 days for a misdemeanor definite sentence are read as 364 days.",
    practiceNotes:
      "The 364-day cap matters beyond the jail term: it keeps a NY misdemeanor sentence under the one-year line used by some federal immigration consequences — still get immigration advice.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/70.15",
    practice: ["criminal"],
  },
  {
    id: "pl-70-20",
    lawId: "PEN",
    section: "70.20",
    title: "Place of imprisonment",
    chapter: "Penal Law",
    blackletter:
      "When an indeterminate or determinate sentence of imprisonment is imposed, the court commits the defendant to the custody of the state department of corrections and community supervision for the term of the sentence until released in accordance with law, subject to the section's exceptions.",
    practiceNotes:
      "Place of confinement follows sentence type; definite misdemeanor terms are ordinarily served locally, state terms in DOCCS custody.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/70.20",
    practice: ["criminal"],
  },
  {
    id: "pl-70-25",
    lawId: "PEN",
    section: "70.25",
    title: "Concurrent and consecutive terms of imprisonment",
    chapter: "Penal Law",
    blackletter:
      "When multiple sentences are imposed at the same time, or on a person subject to an undischarged term, they run concurrently or consecutively as the court directs, with statutory defaults if the court is silent. But where two or more offenses were committed through a single act or omission, or an act that itself constituted one offense and was a material element of the other, the sentences must run concurrently, subject to the section's exceptions.",
    practiceNotes:
      "The single-act/material-element rule is the main defense lever against stacking: map each count's act and elements before sentencing, not after.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/70.25",
    practice: ["criminal"],
  },
  {
    id: "pl-70-30",
    lawId: "PEN",
    section: "70.30",
    title: "Calculation of terms of imprisonment",
    chapter: "Penal Law",
    blackletter:
      "Governs how concurrent and consecutive indeterminate and determinate terms merge and are satisfied, caps aggregate consecutive terms, and provides jail-time credit: the term of a definite or determinate sentence, or the maximum term of an indeterminate sentence, is credited with and diminished by time spent in custody under the charge before sentence commenced, calculated from when custody under the charge began.",
    practiceNotes:
      "Audit the jail-credit calculation against custody records on every sentence; credit errors are common and correctable, but only if someone checks the dates.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/70.30",
    practice: ["criminal"],
  },
  {
    id: "pen-120-00",
    lawId: "PEN",
    section: "120.00",
    title: "Assault in the third degree",
    chapter: "Penal Law",
    blackletter:
      "A person commits assault in the third degree by intentionally causing physical injury to another (or a third person), recklessly causing physical injury, or with criminal negligence causing physical injury by means of a deadly weapon or dangerous instrument. Class A misdemeanor.",
    practiceNotes:
      "Physical injury (PL 10.00(9)) requires impairment or substantial pain; a bare allegation of being struck, without injury facts, is the usual facial-sufficiency fight.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.00",
    practice: ["criminal"],
  },
  {
    id: "pen-120-05",
    lawId: "PEN",
    section: "120.05",
    title: "Assault in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Assault in the second degree includes intentionally causing serious physical injury, intentionally causing physical injury with a deadly weapon or dangerous instrument, recklessly causing serious physical injury with a deadly weapon or dangerous instrument, causing physical injury during a felony or immediate flight, and a long list of specified-victim theories (police/peace officers, nurses, firefighters, transit and school employees, process servers, and others). Class D felony.",
    practiceNotes:
      "Pin the subdivision: weapon, injury level, and victim status are separate elements, and subdivision 2 fails if the instrument as used was not readily capable of causing serious injury.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.05",
    practice: ["criminal"],
  },
  {
    id: "pen-125-25",
    lawId: "PEN",
    section: "125.25",
    title: "Murder in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Guilty when: (1) with intent to cause death, causing the death of that person or a third person — affirmative defenses: (a) extreme emotional disturbance with a reasonable explanation or excuse judged from the viewpoint of a person in the defendant's situation as the defendant believed the circumstances to be (never reasonable where conduct resulted from discovery, knowledge or disclosure of the victim's sexual orientation, sex, gender, gender identity, gender expression or sex assigned at birth; no bar to manslaughter in the first degree or any other crime), or (b) causing or aiding suicide without duress or deception (no bar to manslaughter in the second degree or any other crime); (2) under circumstances evincing depraved indifference to human life, recklessly engaging in conduct creating a grave risk of death and thereby causing death; (3) alone or with others, committing or attempting robbery, burglary, kidnapping, arson, rape in the first degree, former PEN 130.50, sexual abuse in the first degree, aggravated sexual abuse, or escape in the first or second degree, and in the course of and in furtherance of that crime or immediate flight, defendant or another participant causing the death of a non-participant — non-sole-participant affirmative defense requires all of: did not commit or solicit/request/command/importune/cause/aid the homicidal act, was not armed with a deadly weapon or readily lethal instrument not ordinarily carried by law-abiding persons, had no reasonable ground to believe another participant was so armed, and had no reasonable ground to believe another participant intended conduct likely to result in death or serious physical injury; (4) depraved indifference, defendant eighteen or older, recklessly creating a grave risk of serious physical injury or death to a person under eleven and thereby causing death; or (5) defendant eighteen or older, in the course of committing rape in the first, second or third degree, former PEN 130.50/130.45/130.40, sexual abuse in the first degree, aggravated sexual abuse in any degree, or incest in the first, second or third degree against a person under fourteen, intentionally causing that person's death. Class A-I felony.",
    practiceNotes:
      "Force the People to elect a theory: intent, depraved indifference, and felony murder have different proof and different lesser-included offenses.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.25",
    practice: ["criminal"],
  },
  {
    id: "pen-140-20",
    lawId: "PEN",
    section: "140.20",
    title: "Burglary in the third degree",
    chapter: "Penal Law",
    blackletter:
      "A person commits burglary in the third degree by knowingly entering or remaining unlawfully in a building with intent to commit a crime therein. Class D felony.",
    practiceNotes:
      "Two separate mental states: knowing unlawful entry/remaining plus intent to commit a crime inside; permission, license, or a claim of right attacks the unlawful element.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.20",
    practice: ["criminal"],
  },
  {
    id: "pen-140-25",
    lawId: "PEN",
    section: "140.25",
    title: "Burglary in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Burglary in the second degree is burglary where, in effecting entry, while in the building, or in immediate flight, the actor or another participant is armed with explosives or a deadly weapon, causes physical injury to a non-participant, uses or threatens immediate use of a dangerous instrument, or displays what appears to be a firearm; or where the building is a dwelling. Class C felony.",
    practiceNotes:
      "Dwelling status alone elevates third to second; check whether the structure was a dwelling at the time, not merely residential in character.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.25",
    practice: ["criminal"],
  },
  {
    id: "pen-155-25",
    lawId: "PEN",
    section: "155.25",
    title: "Petit larceny",
    chapter: "Penal Law",
    blackletter:
      "A person commits petit larceny when he steals property. Class A misdemeanor. Larceny itself is defined in PL 155.05 (wrongful taking, obtaining, or withholding with intent to deprive or appropriate).",
    practiceNotes:
      "No value floor, but ownership and intent to deprive must be proved; a good-faith claim of right is a defense to larceny under PL 155.15.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.25",
    practice: ["criminal"],
  },
  {
    id: "pen-155-30",
    lawId: "PEN",
    section: "155.30",
    title: "Grand larceny in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Grand larceny in the fourth degree is stealing property where, among other theories, the value exceeds $1,000, the property is a credit or debit card, a firearm, a public record, or secret scientific material, it is taken from the person of another, it is obtained by extortion, or retail goods stolen under a common scheme aggregate over $1,000. Class E felony.",
    practiceNotes:
      "Value means market value at the time and place of the crime (PL 155.20); retail price tags alone are often the weakest proof of the $1,000 threshold.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.30",
    practice: ["criminal"],
  },
  {
    id: "pen-160-10",
    lawId: "PEN",
    section: "160.10",
    title: "Robbery in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Robbery in the second degree is forcibly stealing property where the actor is aided by another person actually present, or in the course of the crime or immediate flight he or another participant causes physical injury to a non-participant or displays what appears to be a firearm, or the property is a motor vehicle. Class C felony.",
    practiceNotes:
      "Aided-by-another-present requires the accomplice be actually present and ready to assist; a lookout blocks away is the classic grading fight.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/160.10",
    practice: ["criminal"],
  },
  {
    id: "pen-160-15",
    lawId: "PEN",
    section: "160.15",
    title: "Robbery in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Robbery in the first degree is forcibly stealing property where, in the course of the crime or immediate flight, the actor or another participant causes serious physical injury to a non-participant, is armed with a deadly weapon, uses or threatens immediate use of a dangerous instrument, or displays what appears to be a firearm (with an affirmative defense that the displayed firearm was not a loaded weapon capable of discharging a shot). Class B felony.",
    practiceNotes:
      "The unloaded/inoperable-gun affirmative defense reduces subdivision 4 to second degree; it does not defeat robbery altogether.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/160.15",
    practice: ["criminal"],
  },
  {
    id: "pen-220-03",
    lawId: "PEN",
    section: "220.03",
    title: "Criminal possession of a controlled substance in the seventh degree",
    chapter: "Penal Law",
    blackletter:
      "A person commits criminal possession of a controlled substance in the seventh degree by knowingly and unlawfully possessing a controlled substance. Residual amounts in or on a hypodermic syringe or needle are excluded, as is possession discovered through seeking immediate health care for an overdose or other life-threatening medical emergency (PL 220.78). Class A misdemeanor.",
    practiceNotes:
      "Knowledge and dominion/control are the elements to test, especially in shared-space and constructive-possession cases; check the overdose Good Samaritan exclusion early.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/220.03",
    practice: ["criminal"],
  },
  {
    id: "pen-220-16",
    lawId: "PEN",
    section: "220.16",
    title: "Criminal possession of a controlled substance in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of a controlled substance in the third degree includes knowingly and unlawfully possessing a narcotic drug with intent to sell, specified stimulant/hallucinogen/LSD/methamphetamine intent-to-sell weight theories, and pure-weight theories such as one-half ounce or more of preparations containing a narcotic drug. Class B felony.",
    practiceNotes:
      "Intent to sell is usually circumstantial (packaging, scales, cash, quantity); weight theories turn on aggregate mixture weight and lab proof, so demand the lab report in discovery.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/220.16",
    practice: ["criminal"],
  },
  {
    id: "pen-265-03",
    lawId: "PEN",
    section: "265.03",
    title: "Criminal possession of a weapon in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of a weapon in the second degree covers possessing a machine-gun, loaded firearm, or disguised gun with intent to use it unlawfully against another; possessing five or more firearms; or possessing any loaded firearm outside the person's home or place of business (subject to PL 265.02 exceptions). Class C felony.",
    practiceNotes:
      "Loaded means ammunition in the weapon or in a magazine inserted in it (PL 265.00(15)); operability and knowing possession are separate proof points, and the home/business exception matters for subdivision 3.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.03",
    practice: ["criminal"],
  },
  {
    id: "cpl-190-25",
    lawId: "CPL",
    section: "190.25",
    title: "Grand jury; proceedings and operation in general",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Grand jury proceedings are not valid unless at least sixteen members are present, and an indictment or any other affirmative official action requires the concurrence of at least twelve members. Proceedings are secret: grand jurors and other specified persons may not disclose testimony, evidence, or decisions except in the lawful discharge of their duties or on written court order. Only persons authorized by subdivision three may be present during testimony, and deliberation and voting are for the grand jurors alone.",
    practiceNotes:
      "Quorum (16), vote (12), secrecy, and who was in the room are the structural checks in a CPL 210.35 defective-proceeding motion; get the minutes and vote sheet before alleging any of them.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/190.25",
    practice: ["criminal"],
  },
  {
    id: "cpl-190-30",
    lawId: "CPL",
    section: "190.30",
    title: "Grand jury; rules of evidence",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Except as this section otherwise provides, the Article 60 rules of evidence apply to grand jury proceedings where appropriate. The section creates specific hearsay exceptions, including certified reports of public-servant experts (chemists, medical examiners, firearms and fingerprint experts, and comparable scientific fields) and sworn statements attesting to matters such as ownership or lawful custody of premises or property and lack of license or consent.",
    practiceNotes:
      "Hearsay outside a 190.30 exception is incompetent evidence; if the only proof of an element (operability, drug identity, ownership) is an uncertified report or second-hand statement, that is a legal-sufficiency attack under CPL 190.65 and 210.20.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/190.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-190-40",
    lawId: "CPL",
    section: "190.40",
    title: "Grand jury; witnesses, compulsion of evidence and immunity",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Every grand jury witness must give any evidence legally requested, even if it may tend to incriminate the witness. A witness who gives evidence receives immunity unless the witness effectively waived it under CPL 190.45, the evidence was not responsive and was gratuitously volunteered with knowledge it was not responsive, or it consists only of enterprise books and records produced under a subpoena duces tecum where the witness has no self-incrimination privilege as to production.",
    practiceNotes:
      "New York grand jury immunity is transactional, not merely use immunity: an immunized witness generally cannot be prosecuted for the transaction testified about. Pin down waiver, responsiveness, and scope before advising any witness.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/190.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-190-45",
    lawId: "CPL",
    section: "190.45",
    title: "Grand jury; waiver of immunity",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A waiver of immunity is a written instrument subscribed by a person who is or is about to become a grand jury witness, waiving the privilege against self-incrimination and any prospective immunity under CPL 190.40. It is not effective until sworn to before the grand jury. A person called by the People and requested by the district attorney to sign a waiver has a right to confer with counsel first, and a waiver obtained in violation of that right is invalid. A waiver may by written agreement limit interrogation to specified subjects.",
    practiceNotes:
      "A defendant testifying under CPL 190.50 must sign this waiver, so the testimony can be used against the defendant; never treat the signature as a formality, and check the counsel-conferral and subject-limit terms on the instrument itself.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/190.45",
    practice: ["criminal"],
  },
  {
    id: "cpl-190-50",
    lawId: "CPL",
    section: "190.50",
    title: "Grand jury; who may call witnesses; defendant as witness",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The People and the grand jury may call witnesses with relevant information; otherwise no one has a right to call a witness or appear. A person who is or is about to be charged has a right to testify on written notice to the district attorney served before an indictment or prosecutor's information is filed; a defendant arraigned on a pending felony complaint must be notified of the pending or prospective proceeding and given reasonable time to decide. The district attorney must then inform the grand jury and give notice of the time and place, and the person must sign a waiver of immunity. An indictment obtained in violation of these notice rules is invalid, but the motion to dismiss must be made within five days after arraignment on the indictment or the objection is waived. The defendant may also ask the grand jury to call a particular witness.",
    practiceNotes:
      "The 190.50 notice decision is time-critical twice over: written notice before the vote, and a five-day window after indictment arraignment to challenge a notice violation. Calendar both dates from the felony-complaint arraignment.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/190.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-190-60",
    lawId: "CPL",
    section: "190.60",
    title: "Grand jury; action to be taken",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After hearing and examining evidence, a grand jury may indict a person for an offense (CPL 190.65), direct the district attorney to file a prosecutor's information in a local criminal court (CPL 190.70), direct the district attorney to file a request for removal to Family Court (CPL 190.71), dismiss the charge (CPL 190.75), or submit a grand jury report (CPL 190.85).",
    practiceNotes:
      "These five are the only authorized actions; a vote to direct a prosecutor's information or dismiss is not an indictment, and withdrawal of a case after the grand jury has considered the evidence can be tantamount to a dismissal requiring court permission to resubmit.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/190.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-190-65",
    lawId: "CPL",
    section: "190.65",
    title: "Grand jury; when indictment is authorized",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A grand jury may indict when the evidence before it is legally sufficient to establish that the person committed the offense and competent and admissible evidence provides reasonable cause to believe the person committed it. Evidence is not legally sufficient when corroboration that would be required as a matter of law to sustain a conviction is absent. The indictment is filed with the superior court that impaneled the grand jury.",
    practiceNotes:
      "Two separate tests: legal sufficiency (competent evidence of every element, accepted as true) plus reasonable cause. A missing element or missing required corroboration (e.g., accomplice, CPL 60.22) defeats the first even if suspicion is strong.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/190.65",
    practice: ["criminal"],
  },
  {
    id: "cpl-190-75",
    lawId: "CPL",
    section: "190.75",
    title: "Grand jury; dismissal of charge",
    chapter: "Criminal Procedure Law",
    blackletter:
      "If the evidence is not legally sufficient to establish that the designated person committed the crime charged or any other offense, or the grand jury is not satisfied there is reasonable cause to believe the person committed it, the grand jury must dismiss the charge. A dismissed charge may not be resubmitted to the same or another grand jury unless the court authorizes or directs resubmission, and after a second dismissal the charge may not be resubmitted again.",
    practiceNotes:
      "A no-bill is not a free re-presentment for the People: resubmission needs court authorization, and a second dismissal ends it. Check whether a purported resubmission had that authorization before anything else.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/190.75",
    practice: ["criminal"],
  },
  {
    id: "cpl-200-20",
    lawId: "CPL",
    section: "200.20",
    title: "Indictment; what offenses may be charged; joinder of offenses and consolidation of indictments",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An indictment must charge at least one crime and may charge other offenses, including petty offenses, in separate counts only if all are joinable. Two offenses are joinable when they are based on the same act or criminal transaction, when proof of one would be material and admissible as evidence in chief on trial of the other, when they are defined by the same or similar statutory provisions and so are the same or similar in law, or when each is joinable with a third offense in the indictment (chain joinder). Where joinability rests solely on similarity in law, the court may in the interest of justice and for good cause order separate trials.",
    practiceNotes:
      "Severance discretion exists only for the similar-in-law category; identify which paragraph the People rely on first, because same-transaction and cross-admissible-proof joinder cannot be severed under subdivision three.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/200.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-200-30",
    lawId: "CPL",
    section: "200.30",
    title: "Indictment; duplicitous counts prohibited",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Each count of an indictment may charge one offense only. Where a statute defines the named offense in different subdivisions or paragraphs as different ways to commit it, each subdivision or paragraph defines a separate offense, and a count that alleges facts supporting more than one subdivision or paragraph without specifying or clearly indicating the particular one charges more than one offense.",
    practiceNotes:
      "A duplicitous count hides which act or theory the jury convicted on; map each count to one act, one victim, and one subdivision, and use the bill of particulars to expose counts covering multiple distinct acts.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/200.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-200-50",
    lawId: "CPL",
    section: "200.50",
    title: "Indictment; form and content",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An indictment must contain, among other things, the name of the superior court, the title of the action, a separate count for each offense charged, a statement in each count that the grand jury accuses the defendant of a designated offense, and a plain and concise factual statement in each count which, without allegations of an evidentiary nature, asserts facts supporting every element of the offense charged and the defendant's commission of it with sufficient precision to clearly apprise the defendant of the conduct that is the subject of the accusation.",
    practiceNotes:
      "Facial sufficiency is measured count by count against every element; a count that tracks the statute but omits a factual assertion for one element, or leaves time and place so vague the defendant cannot prepare or plead double jeopardy, is the attack surface.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/200.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-200-70",
    lawId: "CPL",
    section: "200.70",
    title: "Indictment; amendment of",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Before or during trial, on the People's application with notice and an opportunity to be heard, the court may order amendment of an indictment for defects, errors, or variances from the proof relating to matters of form, time, place, names of persons, and the like, when the amendment does not change the prosecution theory as reflected in the grand jury evidence or otherwise tend to prejudice the defendant on the merits; the court must grant an adjournment on the defendant's application if needed to prepare. An indictment may not be amended to change the theory, or to cure a failure to charge or state an offense, legal insufficiency of the factual allegations, or misjoinder of offenses or defendants.",
    practiceNotes:
      "Form versus substance is the whole fight: a wrong date or name is amendable, a new theory or a missing element is not, and the grand jury minutes are the record that proves which side of the line the amendment falls on.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/200.70",
    practice: ["criminal"],
  },
  {
    id: "pen-130-35",
    lawId: "PEN",
    section: "130.35",
    title: "Rape in the first degree",
    chapter: "Penal Law",
    blackletter:
      "A person is guilty of rape in the first degree when he or she engages in vaginal, oral, or anal sexual contact with another person by forcible compulsion, or with a person incapable of consent by reason of being physically helpless, or with a person less than eleven years old, or with a person less than thirteen years old where the actor is eighteen or more. Rape in the first degree is a class B felony.",
    practiceNotes:
      "Age and incapacity theories need no proof of force; forcible compulsion is its own element. Check which subdivision is charged, the complainant's and actor's exact ages on the alleged date, and the Article 130 definitions of sexual contact and forcible compulsion before assessing sufficiency.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.35",
    practice: ["criminal"],
  },
  {
    id: "pen-130-52",
    lawId: "PEN",
    section: "130.52",
    title: "Forcible touching",
    chapter: "Penal Law",
    blackletter:
      "A person is guilty of forcible touching when, intentionally and for no legitimate purpose, he or she forcibly touches the sexual or other intimate parts of another person to degrade or abuse that person or to gratify the actor's sexual desire, or subjects a transit passenger to sexual contact to gratify the actor's sexual desire with intent to degrade or abuse. Forcible touching includes squeezing, grabbing, or pinching. It is a class A misdemeanor.",
    practiceNotes:
      "Intent and purpose are elements, not inferences from contact alone: accidental or incidental contact in a crowd is the classic defense. Pin down the alleged act, the words or conduct showing purpose, and any video before conceding the touching was forcible.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.52",
    practice: ["criminal"],
  },
  {
    id: "pen-130-65",
    lawId: "PEN",
    section: "130.65",
    title: "Sexual abuse in the first degree",
    chapter: "Penal Law",
    blackletter:
      "A person is guilty of sexual abuse in the first degree when he or she subjects another person to sexual contact by forcible compulsion, or when the other person is incapable of consent by reason of being physically helpless, or is less than eleven years old, or is less than thirteen years old and the actor is twenty-one or older. Sexual abuse in the first degree is a class D felony.",
    practiceNotes:
      "Note the age gap differs from rape in the first degree: here the actor must be twenty-one or older for the under-thirteen theory. Verify both ages and which theory is charged; sexual contact is defined in PEN 130.00.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.65",
    practice: ["criminal"],
  },
  {
    id: "pen-190-65",
    lawId: "PEN",
    section: "190.65",
    title: "Scheme to defraud in the first degree",
    chapter: "Penal Law",
    blackletter:
      "A person is guilty of a scheme to defraud in the first degree when he or she engages in a systematic ongoing course of conduct with intent to defraud ten or more persons (or to obtain property from them by false pretenses) and obtains property from one or more; or with intent to defraud more than one person and obtains property worth over one thousand dollars; or targeting more than one vulnerable elderly person; or by fraudulently disposing of solid waste on others' property causing over one thousand dollars in damage. The identity of at least one victim from whom property was obtained must be proved, but not of every intended victim. It is a class E felony.",
    practiceNotes:
      "The systematic-course and intent elements separate this from ordinary larceny by false promise: demand proof of the scheme as a course of conduct, the victim count or dollar threshold for the charged paragraph, and at least one identified victim who parted with property.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.65",
    practice: ["criminal"],
  },
  {
    id: "pen-190-80",
    lawId: "PEN",
    section: "190.80",
    title: "Identity theft in the first degree",
    chapter: "Penal Law",
    blackletter:
      "A person is guilty of identity theft in the first degree when he or she knowingly and with intent to defraud assumes another person's identity, by presenting or acting as that person or using their personal identifying information, and thereby obtains goods, money, property, services, or credit over two thousand dollars, or causes financial loss over two thousand dollars, or commits or attempts a class D or higher felony, or commits identity theft in the second degree after a qualifying prior conviction within five years. It is a class D felony.",
    practiceNotes:
      "Aggregation and the two-thousand-dollar threshold are where counts fail: itemize each transaction, tie it to the assumed identity and intent to defraud, and check whether losses are the victim's, a bank's, or double-counted.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.80",
    practice: ["criminal"],
  },
  {
    id: "pen-195-00",
    lawId: "PEN",
    section: "195.00",
    title: "Official misconduct",
    chapter: "Penal Law",
    blackletter:
      "A public servant is guilty of official misconduct when, with intent to obtain a benefit or deprive another person of a benefit, he or she commits an act relating to the office that is an unauthorized exercise of official functions, knowing it is unauthorized, or knowingly refrains from performing a duty imposed by law or clearly inherent in the nature of the office. Official misconduct is a class A misdemeanor.",
    practiceNotes:
      "Benefit intent plus knowledge of lack of authority are both required; a good-faith or merely negligent act within colorable authority is not this crime. Identify the specific duty or authorization limit from statute, regulation, or written policy, not from hindsight.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.00",
    practice: ["criminal"],
  },
  {
    id: "pen-200-00",
    lawId: "PEN",
    section: "200.00",
    title: "Bribery in the third degree",
    chapter: "Penal Law",
    blackletter:
      "A person is guilty of bribery in the third degree when he or she confers, or offers or agrees to confer, any benefit upon a public servant upon an agreement or understanding that the public servant's vote, opinion, judgment, action, decision, or exercise of discretion will thereby be influenced. Bribery in the third degree is a class D felony.",
    practiceNotes:
      "The quid pro quo agreement or understanding is the element: a gift, donation, or gratuity without the understanding that official action will be influenced is a different (or no) offense. Look for the words or conduct proving the understanding, and who initiated it.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.00",
    practice: ["criminal"],
  },
  {
    id: "pen-200-10",
    lawId: "PEN",
    section: "200.10",
    title: "Bribe receiving in the third degree",
    chapter: "Penal Law",
    blackletter:
      "A public servant is guilty of bribe receiving in the third degree when he or she solicits, accepts, or agrees to accept any benefit from another person upon an agreement or understanding that his or her vote, opinion, judgment, action, decision, or exercise of discretion as a public servant will thereby be influenced. Bribe receiving in the third degree is a class D felony.",
    practiceNotes:
      "Mirror of PEN 200.00 from the official's side: solicitation alone completes the crime, but the agreement-or-understanding element still must be proved. Separate lawful fees, gifts, and campaign contributions from a benefit tied to a specific official act.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.10",
    practice: ["criminal"],
  },
  {
    id: "pen-205-30",
    lawId: "PEN",
    section: "205.30",
    title: "Resisting arrest",
    chapter: "Penal Law",
    blackletter:
      "A person is guilty of resisting arrest when he or she intentionally prevents or attempts to prevent a police officer or peace officer from effecting an authorized arrest of himself, herself, or another person. Resisting arrest is a class A misdemeanor.",
    practiceNotes:
      "Authorized arrest is an element: if the underlying arrest lacked probable cause or other legal basis, resisting fails with it. Also distinguish intentional prevention from reflexive pulling away, verbal protest, or going limp, and check body-camera footage against the arrest report.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.30",
    practice: ["criminal"],
  },
  {
    id: "pen-215-40",
    lawId: "PEN",
    section: "215.40",
    title: "Tampering with physical evidence",
    chapter: "Penal Law",
    blackletter:
      "A person is guilty of tampering with physical evidence when, with intent that it be used in an official or prospective official proceeding, he or she knowingly makes or prepares false physical evidence or produces or offers it knowing it to be false; or, believing physical evidence is about to be produced or used in such a proceeding and intending to prevent that, suppresses it by concealment, alteration, or destruction, or by force, intimidation, or deception against any person. It is a class E felony.",
    practiceNotes:
      "Belief and intent about a proceeding are the contested elements: discarding contraband during a street encounter, routine deletion, or losing an item is not automatically suppression to prevent use in a proceeding. Fix the timeline of what the person knew and when.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.40",
    practice: ["criminal"],
  },
  {
    id: "pen-215-50",
    lawId: "PEN",
    section: "215.50",
    title: "Criminal contempt in the second degree",
    chapter: "Penal Law",
    blackletter:
      "A person is guilty of criminal contempt in the second degree for, among other conduct, disorderly or insolent behavior in a court's immediate view tending to interrupt its proceedings, breach of the peace disturbing a court, intentional disobedience or resistance to a court's lawful process or other mandate (the subdivision commonly charged for order-of-protection violations), contumacious refusal to be sworn or answer in a court proceeding, or knowingly publishing a false or grossly inaccurate report of court proceedings. It is a class A misdemeanor.",
    practiceNotes:
      "For order-of-protection cases under subdivision three, the People must prove a lawful mandate, the defendant's knowledge of it, and intentional disobedience. Get the exact order, proof of service or presence in court, and whether the alleged contact was actually prohibited or was invited or incidental.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.50",
    practice: ["criminal"],
  },
  {
    id: "pen-215-51",
    lawId: "PEN",
    section: "215.51",
    title: "Criminal contempt in the first degree",
    chapter: "Penal Law",
    blackletter:
      "A person is guilty of criminal contempt in the first degree for contumaciously refusing to be sworn or to answer before a grand jury; or, in violation of a duly served order of protection (or one the defendant knows of from being present when it issued, or a qualifying out-of-state order), intentionally placing the protected person in reasonable fear of injury or death by weapon display, threats, repeated following or course of conduct, communications, repeated harassing calls, physical contact, or physical menace; or violating a stay-away provision after a qualifying contempt conviction within five years; or intentionally or recklessly damaging the protected person's property over two hundred fifty dollars. It is a class E felony.",
    practiceNotes:
      "The felony grade turns on fear, weapon, course-of-conduct, property-damage, or prior-conviction elements beyond mere disobedience, which is second degree. Test each aggravator separately and verify service or actual knowledge of the order before anything else.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.51",
    practice: ["criminal"],
  },
  {
    id: "cpl-100-15",
    lawId: "CPL",
    section: "100.15",
    title: "Information, misdemeanor complaint and felony complaint; form and content",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An information, misdemeanor complaint, and felony complaint must each name the court and title of the action and be subscribed and verified by a complainant with knowledge, personal or on information and belief, of the offenses charged. Each instrument has an accusatory part designating the offenses (separate counts, joint defendants only if jointly charged with every offense) and a factual part alleging facts of an evidentiary character supporting the charges; verification applies only to the factual part. A felony complaint charging an armed violent felony must designate it as an armed felony and allege supporting evidentiary facts.",
    practiceNotes:
      "Facial-sufficiency attacks start here: check verification, the accusatory/factual split, and whether the factual part alleges evidentiary facts rather than conclusions. The non-hearsay element rule for informations lives in CPL 100.40, not here.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/100.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-100-40",
    lawId: "CPL",
    section: "100.40",
    title: "Local criminal court accusatory instruments; sufficiency on face",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An information is sufficient on its face when it substantially conforms to CPL 100.15, its factual allegations plus any supporting depositions give reasonable cause to believe the defendant committed the offense, and non-hearsay allegations establish, if true, every element of the offense and the defendant's commission of it. A misdemeanor or felony complaint needs only substantial conformance plus reasonable cause — hearsay may supply it. A simplified information or prosecutor's information is judged under CPL 100.25 or 100.35 respectively.",
    practiceNotes:
      "The hearsay line is the whole game: a complaint can rest on hearsay, an information cannot. Conversion of a complaint to an information fails if any element rests only on hearsay without a supporting deposition.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/100.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-170-55",
    lawId: "CPL",
    section: "170.55",
    title: "Adjournment in contemplation of dismissal",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On or after arraignment on an information, simplified information, prosecutor's information, or misdemeanor complaint, before a guilty plea or trial, the court may with the required consents adjourn the action in contemplation of dismissal (ACD) — an adjournment without date with a view to ultimate dismissal in furtherance of justice, with the defendant released on recognizance. The People may apply to restore within six months (one year for a family offense); if not restored, the instrument is deemed dismissed. Conditions may include a temporary order of protection, family-violence education, dispute resolution, or consented public service. An ACD is not a conviction or admission of guilt, and on dismissal the arrest and prosecution are deemed a nullity. It is barred for most vehicle-and-traffic moving violations by commercial license holders or in commercial vehicles.",
    practiceNotes:
      "An ACD is a dismissal path, not a plea: no admission, nullity on dismissal, but the case can be restored inside the window, so calendar the six-month (or one-year family-offense) date and any conditions.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/170.55",
    practice: ["criminal"],
  },
  {
    id: "cpl-180-10",
    lawId: "CPL",
    section: "180.10",
    title: "Proceedings upon felony complaint; arraignment; defendant's rights and bail matters",
    chapter: "Criminal Procedure Law",
    blackletter:
      "At arraignment on a felony complaint the court must tell the defendant the charges, that the primary purpose is to decide whether he is held for grand jury action, and furnish a copy of the complaint. The defendant has a right to a prompt hearing on whether evidence warrants holding him for the grand jury (waivable), and to counsel at arraignment and every later stage, including an adjournment to obtain counsel, a free call to obtain counsel or notify a relative or friend, and assigned counsel if financially unable. Proceeding without counsel requires a knowing decision and does not waive counsel later. Unless it immediately dismisses, the court must issue a securing order releasing on recognizance, fixing bail, or committing to the sheriff.",
    practiceNotes:
      "Felony-complaint arraignment is where the hearing right, counsel rights, and the first securing order are set. A waiver of the hearing is not a waiver of the CPL 180.80 release clock or of counsel.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/180.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-180-60",
    lawId: "CPL",
    section: "180.60",
    title: "Proceedings upon felony complaint; the hearing; conduct thereof",
    chapter: "Criminal Procedure Law",
    blackletter:
      "At a felony-complaint (preliminary) hearing the district attorney conducts the People's case, the defendant may be present as of right, witnesses testify under oath and may be cross-examined, and the defendant may testify in his own behalf and, with the court's discretionary permission, call other witnesses or produce other evidence. Only non-hearsay evidence is admissible to show reasonable cause to believe the defendant committed a felony, except expert/technician reports and the sworn statements allowed in grand jury proceedings under CPL 190.30, which the court can exclude as unreliable and require live testimony instead. The public may be excluded on the defendant's application. The hearing should finish in one session; adjournments beyond one day need good cause.",
    practiceNotes:
      "Unlike the grand jury, this hearing gives cross-examination and a non-hearsay rule — it is a discovery and impeachment-record opportunity as much as a reasonable-cause test. Waiving it trades that record for speed.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/180.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-180-70",
    lawId: "CPL",
    section: "180.70",
    title: "Proceedings upon felony complaint; disposition after hearing",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After a felony-complaint hearing, if there is reasonable cause to believe the defendant committed a felony, the court must order him held for grand jury action and transmit the papers to superior court. If there is reasonable cause only for a non-felony offense, the court may reduce the charge to that offense. If there is reasonable cause for a felony plus a non-felony, the court may instead reduce to the non-felony in the interest of justice with the district attorney's consent, except for a class A felony (other than Penal Law Article 220) or an armed felony. If there is no reasonable cause for any offense, the court must dismiss the felony complaint, discharge the defendant, or exonerate bail.",
    practiceNotes:
      "Reduction at the hearing needs both interest of justice and DA consent when a felony is supported, and is barred outright for most class A and armed felonies. No reasonable cause at all means mandatory dismissal.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/180.70",
    practice: ["criminal"],
  },
  {
    id: "cpl-180-80",
    lawId: "CPL",
    section: "180.80",
    title: "Proceedings upon felony complaint; release upon failure of timely disposition",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant held in custody on a felony complaint for more than one hundred twenty hours, or one hundred forty-four hours if a Saturday, Sunday, or legal holiday occurs during custody, without disposition of the complaint or commencement of a hearing, must on application be released on his own recognizance unless the delay was due to the defendant's request, action, condition, or consent; the district attorney has certified an indictment was voted or an indictment or prosecutor's-information direction was filed; or the People show good cause consisting of a compelling fact or circumstance that precluded timely disposition or made release against the interest of justice.",
    practiceNotes:
      "The 120/144-hour clock runs from arrest custody, not arraignment, and release is on recognizance, not dismissal — the felony complaint survives. Defense-caused delay and a voted-indictment certification are the usual defeats.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/180.80",
    practice: ["criminal"],
  },
  {
    id: "cpl-195-10",
    lawId: "CPL",
    section: "195.10",
    title: "Waiver of indictment; in general",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant may waive indictment and consent to prosecution by superior court information only when a local criminal court has held him for grand jury action, he is not charged with a class A felony punishable by death or life imprisonment, and the district attorney consents. The waiver may be made in the local criminal court when the hold order issues, or in superior court at any time before an indictment is filed.",
    practiceNotes:
      "All three gates are mandatory: held for the grand jury, no death/life class A charge, and DA consent. Waiver usually serves a negotiated plea to a superior court information, so the plea terms should be locked before signing.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/195.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-195-20",
    lawId: "CPL",
    section: "195.20",
    title: "Waiver of indictment; written instrument",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A waiver of indictment must be a written instrument naming the court, the title of the action, and the name, date, and approximate time and place of each offense to be charged in the superior court information, which may include offenses the defendant was held for and properly joinable offenses. It must state the defendant knows he has a constitutional right to grand jury indictment, waives it, consents to prosecution by superior court information charging the named offenses, and knows that information has the same force and effect as an indictment. The defendant signs in open court in his attorney's presence, and the district attorney's consent is endorsed on it.",
    practiceNotes:
      "The offenses named in the waiver cap what the superior court information may charge. Signing must be in open court with counsel present; a defective instrument undermines everything filed under it.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/195.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-510-10",
    lawId: "CPL",
    section: "510.10",
    title: "Securing order; when required; alternatives available; standard to be applied",
    chapter: "Criminal Procedure Law",
    blackletter:
      "When a principal comes under a court's control the court must impose a securing order, making an individualized flight-risk determination, considering the kind and degree of control necessary to reasonably assure return to court, and explaining its basis on the record or in writing, taking into account available information including activities and history, charges, conviction record, prior flight, financial circumstances and ability to post bail without undue hardship where bail is authorized, order-of-protection violations, firearm history, and serious harm alleged. Except for qualifying offenses listed in subdivision four, the court must release on recognizance unless that will not reasonably assure return, in which case it imposes non-monetary conditions. For a qualifying offense the court may release on recognizance or non-monetary conditions, fix bail, combine bail with non-monetary conditions, or for a qualifying felony commit to the sheriff. Counsel, assigned if needed, is available for securing-order applications and review.",
    practiceNotes:
      "Bail eligibility turns on the qualifying-offense list, and even then the least-restrictive, individualized, on-the-record analysis controls. Ability to pay without undue hardship is a required consideration where bail is authorized.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/510.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-510-30",
    lawId: "CPL",
    section: "510.30",
    title: "Application for securing order; rules and criteria controlling determination",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On a securing-order application the court must impose a securing order in accordance with CPL 510.10 and explain the basis for its determination and choice on the record or in writing. For a defendant-appellant pending appeal the court must also consider the likelihood of ultimate reversal, and a palpably meritless appeal alone justifies denying release. When bail or recognizance is ordered for a felony defendant, the court must warn that release is conditional and may be revoked, with commitment to the sheriff, if he commits a subsequent felony while at liberty.",
    practiceNotes:
      "The on-the-record explanation requirement is the record for challenging a securing order. Pending appeal, likelihood of reversal is an added factor and a meritless appeal can alone support denial.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/510.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-520-10",
    lawId: "CPL",
    section: "520.10",
    title: "Bail and bail bonds; fixing of bail and authorized forms",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The only authorized forms of bail are cash bail, an insurance company bail bond, a secured surety bond, a secured appearance bond, a partially secured surety bond, a partially secured appearance bond, an unsecured surety bond, an unsecured appearance bond, and credit card or similar device (with a possible reasonable administrative fee). A court may fix an amount without designating a form, in which case bail may be posted as an unsecured surety or appearance bond; or it must direct posting in any one of three or more designated alternative forms, which may carry different amounts, one of which must be an unsecured or partially secured surety bond as the court selects.",
    practiceNotes:
      "When a court designates forms it must offer at least three alternatives including an unsecured or partially secured surety bond — a cash-only or single-form bail order does not comply. Amounts may vary by form.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/520.10",
    practice: ["criminal"],
  },
  {
    id: "lab-190",
    lawId: "LAB",
    section: "190",
    title: "Definitions (wages, employee, employer)",
    chapter: "Labor Law Article 6",
    blackletter:
      "Defines wages, employee, and employer for wage-payment claims. Independent-contractor misclassification is tested against the economic-reality / control factors and industry-specific statutory tests (e.g., Construction Industry Fair Play Act).",
    practiceNotes:
      "Every independent-contractor agreement should include a control recital, but recitals do not control if the facts show employment. Include indemnities for wage claims with a knowing-misclassification kicker.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/LAB/190",
    practice: ["employment", "contracts"],
  },
  {
    id: "rpl-231",
    lawId: "RPP",
    section: "231",
    title: "Lease; liability of landlord and tenant for repairs / injuries",
    chapter: "Real Property Law",
    blackletter:
      "Addresses landlord and tenant duties in connection with premises conditions and, together with the warranty of habitability (RPL § 235-b), frames residential repair and injury exposure.",
    practiceNotes:
      "Residential leases cannot waive the warranty of habitability (RPL 235-b). Commercial leases may allocate repair by express covenant.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/RPP/231",
    practice: ["real-property"],
  },
  {
    id: "rpl-235-b",
    lawId: "RPP",
    section: "235-b",
    title: "Warranty of habitability",
    chapter: "Real Property Law",
    blackletter:
      "In every written or oral lease or rental agreement for residential premises, the landlord or lessor is deemed to covenant that the premises are fit for human habitation and for the uses reasonably intended by the parties, and that occupants will not be subjected to conditions dangerous to life, health or safety. The warranty cannot be waived.",
    practiceNotes:
      "Do not include a waiver. Rent-abatement and repair-and-deduct language should sit beside a notice procedure.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/RPP/235-B",
    practice: ["real-property"],
  },
  {
    id: "llc-417",
    lawId: "LLC",
    section: "417",
    title: "Operating agreement",
    chapter: "Limited Liability Company Law",
    blackletter:
      "The members of a limited liability company may enter into an operating agreement to regulate the affairs of the company and the conduct of its business, and to govern relations among the members, managers and company. The operating agreement may be entered into before, at the time of, or within ninety days after the filing of the articles of organization.",
    practiceNotes:
      "Cover capital accounts, waterfalls, fiduciary duties (waiver limits), transfer restrictions, dissolution, and dispute resolution. File articles with DOS.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/LLC/417",
    practice: ["contracts"],
  },
  {
    id: "pl-120-00",
    lawId: "PEN",
    section: "Art. 120",
    title: "Assault and related offenses",
    chapter: "Penal Law",
    blackletter:
      "Defines assault in the third, second, and first degrees (PL 120.00–120.10), menacing, reckless endangerment, and related offenses. Grading turns on intent to cause physical injury, serious physical injury, use of a dangerous instrument, and injury to specified victims.",
    practiceNotes:
      "Start every assault charge grid with the PL 10.00 definitions (physical injury vs. serious physical injury) and the culpable mental state. Vehicular assault lives in Article 120 as well.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.00",
    practice: ["criminal"],
  },
  {
    id: "pl-125-00",
    lawId: "PEN",
    section: "Art. 125",
    title: "Homicide offenses",
    chapter: "Penal Law",
    blackletter:
      "Defines criminally negligent homicide, manslaughter in the second and first degrees, murder in the second and first degrees, and abortion-related offenses. Murder second degree (PL 125.25) is the baseline homicide charge; intent, depraved indifference, and felony murder are distinct theories.",
    practiceNotes:
      "Charge-grid every homicide count separately and force the People to commit to a theory early — intent, depraved mind, or felony murder — because the proof for each diverges.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.25",
    practice: ["criminal"],
  },
  {
    id: "pl-130-00",
    lawId: "PEN",
    section: "Art. 130",
    title: "Sex offenses",
    chapter: "Penal Law",
    blackletter:
      "Defines sexual misconduct, rape, sodomy, sexual abuse, and predatory sexual assault. Grading turns on lack of consent, age of the victim, forcible compulsion, incapacity, and the sexual-contact/sexual-act distinction.",
    practiceNotes:
      "Sex-offense work is SORA-exposure work. Map the accusatory instrument to the SORA risk-level statute before any plea conversation. Crawford confrontation issues are routine here.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.25",
    practice: ["criminal"],
  },
  {
    id: "pl-140-00",
    lawId: "PEN",
    section: "Art. 140",
    title: "Burglary and related offenses",
    chapter: "Penal Law",
    blackletter:
      "Defines burglary in the third, second, and first degrees (PL 140.20–140.30), criminal trespass, and possession of burglar's tools. Grading turns on dwelling vs. non-dwelling, whether a weapon is possessed, and injury to a non-participant.",
    practiceNotes:
      "The dwelling element is a common attack surface: was the structure a dwelling at the time of entry? Criminal trespass is the lesser-included fallback.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.20",
    practice: ["criminal"],
  },
  {
    id: "pl-155-00",
    lawId: "PEN",
    section: "Art. 155",
    title: "Larceny",
    chapter: "Penal Law",
    blackletter:
      "Consolidates larceny by trespassory taking, by trick, by embezzlement, by false pretenses, by possession of lost property, and by issuing a bad check. Grading by dollar threshold: $1,000 / $3,000 / $50,000 / $1,000,000.",
    practiceNotes:
      "Grand-larceny grade turns on the property valuation. Challenge the People's valuation early with competing appraisals when the threshold matters.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.25",
    practice: ["criminal"],
  },
  {
    id: "pl-160-00",
    lawId: "PEN",
    section: "Art. 160",
    title: "Robbery",
    chapter: "Penal Law",
    blackletter:
      "Defines robbery in the third, second, and first degrees (PL 160.05–160.15). Robbery is larceny by force or threat of immediate physical injury. Grading turns on accomplice display of a firearm, physical injury, and whether the victim is a non-participant.",
    practiceNotes:
      "Force-vs.-larceny timing is the classic defense: if the taking was complete before force was applied, the robbery count fails and the case falls to larceny + assault.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/160.05",
    practice: ["criminal"],
  },
  {
    id: "pl-220-00",
    lawId: "PEN",
    section: "Art. 220",
    title: "Controlled substances offenses",
    chapter: "Penal Law",
    blackletter:
      "Defines criminal possession and sale of controlled substances, graded by substance, weight, and intent to sell. Marihuana offenses were largely removed from Article 220 by the Marihuana Regulation and Taxation Act (2021) except for sale to minors and concentrated-cannabis weights.",
    practiceNotes:
      "Weight is everything: lab analysis and chain-of-custody attacks are standard. Constructive possession in multi-occupant vehicles is a fact-heavy fight worth having.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/220.06",
    practice: ["criminal"],
  },
  {
    id: "pl-265-00",
    lawId: "PEN",
    section: "Art. 265",
    title: "Firearms and other dangerous weapons",
    chapter: "Penal Law",
    blackletter:
      "Defines criminal possession of a weapon in the fourth, third, second, and first degrees. CPW 2 (PL 265.03) — possession of a loaded firearm outside the home or place of business — is a class C violent felony.",
    practiceNotes:
      "Suppression of the weapon is usually the whole case: running a CPL 710 challenge on the stop and frisk is mandatory, not optional. Bail eligibility changed materially with 2019 reform.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.03",
    practice: ["criminal"],
  },
  {
    id: "cpl-140-20",
    lawId: "CPL",
    section: "140.20",
    title: "Arrest without a warrant; by police officer",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A police officer may arrest a person for an offense when the officer has reasonable cause to believe that person committed it, or in the circumstances enumerated in the section. The arresting officer must bring the arrested person before the local criminal court without unnecessary delay.",
    practiceNotes:
      "Probable-cause review starts here. If the facts supporting the arrest do not add to reasonable cause, every downstream statement and seizure is vulnerable.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/140.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-710-20",
    lawId: "CPL",
    section: "710.20",
    title: "Grounds for suppression of evidence",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Evidence must be suppressed when it is obtained by a search and seizure in violation of the defendant's constitutional rights, including the Fourth Amendment (applied to the states through the Fourteenth Amendment) and Article I, Section 12 of the New York Constitution.",
    practiceNotes:
      "The statutory hook for every Mapp/Dunaway/Terry challenge. Plead the specific ground: unlawful stop, unlawful search, unlawful arrest, involuntary statement, or tainted identification.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/710.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-710-40",
    lawId: "CPL",
    section: "710.40",
    title: "Motions to suppress; procedure",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A motion to suppress must be made within constitutional and statutory time limits, must state the legal ground and the facts supporting it, and is typically resolved after a suppression hearing at which the People bear the burden of going forward.",
    practiceNotes:
      "Do not sleep on the motion deadline. Mapp/Dunaway/Huntley/Wade hearings are fact-finding opportunities — subpoena the officers and body-worn camera footage early.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/710.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-710-30",
    lawId: "CPL",
    section: "710.30",
    title: "Motion to suppress evidence; notice to defendant of intention to offer evidence",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Where the People intend to offer a defendant's statement to a public servant, or identification testimony from a witness who previously identified the defendant or a reproduction of the defendant, they must serve notice specifying the evidence within 15 days after arraignment and before trial, unless the court permits later notice for good cause. Without the required notice, the specified evidence may not be received at trial unless the defendant moved to suppress it and the motion was denied.",
    practiceNotes:
      "Check the notice date against arraignment on every case; a late or missing 710.30 notice is a preclusion argument, and the notice triggers the suppression-motion opportunity.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/710.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-710-60",
    lawId: "CPL",
    section: "710.60",
    title: "Motion to suppress evidence; procedure",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A pre-trial suppression motion must be in writing on reasonable notice, state its grounds, and contain sworn allegations of fact supporting them, on personal knowledge or on information and belief with sources stated. The court must summarily grant it where the People concede the supporting facts or stipulate the evidence will not be offered, and may summarily deny it where no legal ground is alleged or the sworn facts do not support the ground as a matter of law. Otherwise the court must hold a hearing and set forth findings of fact, conclusions of law, and reasons on the record.",
    practiceNotes:
      "Bare boilerplate gets summarily denied: swear specific facts (who, where, what was seized or said) for each 710.20 ground pleaded.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/710.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-10",
    lawId: "CPL",
    section: "450.10",
    title: "Appeal by defendant to intermediate appellate court; in what cases authorized as of right",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant may appeal as of right to an intermediate appellate court from: a judgment other than one including a sentence of death, unless the appeal rests solely on harshness or excessiveness of a sentence imposed on a guilty plea that did not exceed the sentence agreed to as a plea condition and set forth on the record or filed as CPL 220.50(5) or 340.20(4) requires; a sentence other than death as prescribed in CPL 450.30(1), subject to the same agreed-sentence limit; a sentence including a criminal forfeiture order under Penal Law 460.30, as to that forfeiture order; an order under CPL 440.40 setting aside a non-death sentence on the People's motion; and an order denying a CPL 440.30(1-a) motion for forensic DNA testing.",
    practiceNotes:
      "The agreed-sentence bar is narrow: it blocks only a sole harsh-or-excessive challenge to a plea sentence at or below the on-record promise. Illegality, voluntariness, suppression, and other judgment errors remain appealable as of right unless separately waived. A denied DNA-testing motion is appealable as of right, while a denied CPL 440.10 motion is not (see CPL 450.15).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-05",
    lawId: "CPL",
    section: "470.05",
    title: "Determination of appeals; general criteria",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An appellate court must determine an appeal without regard to technical errors or defects that do not affect the substantial rights of the parties. A question of law about a criminal court's ruling or instruction during a trial or proceeding is presented (preserved) when the party claiming error registered a protest at the time of the ruling or instruction, or at any later time when the court had an opportunity to effectively change it. No formal exception is needed: it is enough that the party made its position known to the court, or that in response to a protest the court expressly decided the question raised on appeal. A party who unsuccessfully sought or requested a particular ruling or instruction, expressly or impliedly, is deemed to have protested the court's ultimate disposition or failure to rule or instruct accordingly, even without an actual protest.",
    practiceNotes:
      "This is New York's preservation statute: protest when the court can still fix the error, and make the ground specific enough that the court knows the position. A denied request preserves the disposition even without a further objection, but an unprotested error is generally reachable only through the Appellate Division's interest-of-justice jurisdiction, not as a question of law in the Court of Appeals.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.05",
    practice: ["criminal"],
  },
  {
    id: "cpl-530-11",
    lawId: "CPL",
    section: "530.11",
    title: "Procedures for family offense matters",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Family court and the criminal courts share concurrent jurisdiction over listed family offenses — including disorderly conduct, harassment, stalking, criminal mischief, menacing, reckless endangerment, strangulation, assault, identity theft, grand larceny in the third or fourth degree, and coercion — between spouses or former spouses, parent and child, or members of the same family or household, a term covering relatives by blood or marriage, spouses and former spouses, persons with a child in common, persons in or formerly in an intimate relationship (casual acquaintance is not enough), and their relatives. Family court is exclusive only where the respondent would not be criminally responsible by reason of age. The complainant must be told of the concurrent-jurisdiction choice and may proceed in criminal court, family court, or both; electing family court does not divest the criminal court. No official may discourage filing. Valid out-of-state, territorial, or tribal orders of protection get full faith and credit and are enforced as New York orders while in effect where issued, filing in the statewide registry not being required for enforcement. Police and prosecutors investigating a family offense must advise the victim of shelter and services and give written notice of legal rights and remedies.",
    practiceNotes:
      "The relationship definition is the jurisdictional gate: intimate relationship turns on nature, frequency, and duration, not cohabitation. Concurrent jurisdiction means a family-court filing never kills the criminal case, and an unfiled out-of-state order is still enforceable if valid where issued.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/530.11",
    practice: ["criminal"],
  },
  {
    id: "cpl-530-12",
    lawId: "CPL",
    section: "530.12",
    title: "Protection for victims of family offenses",
    chapter: "Criminal Procedure Law",
    blackletter:
      "In a pending criminal action charging a crime or violation between spouses, former spouses, parent and child, or members of the same family or household, the court may issue a temporary order of protection alongside a securing order, recognizance, bail, or an adjournment in contemplation of dismissal, and may do so ex parte on filing the accusatory instrument for good cause, or with a warrant. Conditions may include staying away from the home, school, business, or employment of the protected person or a designated witness (the court must decide and state on the record whether to impose the stay-away condition, weighing likely effectiveness, prior orders and abuse, injury, threats, substance abuse, and weapon access), permitting visitation, refraining from family or other criminal offenses and from harassment, intimidation, or threats, avoiding unreasonable risk to health, safety, or welfare, allowing retrieval of personal belongings, not injuring a companion animal, promptly returning identification documents, and not remotely controlling connected devices. When family court is not in session, a local criminal court may issue or modify a temporary order on a sworn affidavit, returnable in family court within four calendar days. On conviction, including a youthful offender adjudication, the court may enter an order of protection as part of the disposition, stating its reasons where a temporary order had issued; duration is capped at the greater of eight years from sentencing or eight years from expiration of the maximum imprisonment term for a felony (ten years where probation follows a felony sexual assault), five years on the same measure for a class A misdemeanor (six with probation for a misdemeanor sexual assault), and two years for any other offense. The order remains in effect even if the protected party consents to contact and can be changed only by the court; the protected party cannot violate it. After a hearing, willful failure to obey lets the court revoke recognizance, non-monetary release, or bail and commit the defendant, restore an ACD case to the calendar, or revoke a conditional discharge or probation and sentence on the original conviction, and the violating act may also be charged separately. Motions to vacate or modify are on notice, and the People must make reasonable efforts to notify the complainant of a decision to decline, dismiss, or plead.",
    practiceNotes:
      "Consent by the protected party is never a defense to violating the order — only a court modification ends it. Duration runs from the later of sentencing or sentence expiration under the caps, so compute both dates, and a willful-violation hearing can cost release, an ACD, or probation on top of a new charge.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/530.12",
    practice: ["criminal"],
  },
  {
    id: "cpl-530-13",
    lawId: "CPL",
    section: "530.13",
    title: "Protection of victims of crimes, other than family offenses",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Where no temporary order has issued under CPL 530.12, in any pending criminal action the court may for good cause issue a temporary order of protection with a securing order or an adjournment in contemplation of dismissal, ex parte on filing the accusatory instrument for good cause, or with an arrest warrant. It may require the defendant to stay away from the home, school, business, or employment of victims or designated witnesses, refrain from harassing, intimidating, threatening, or interfering with victims and specifically named family or household members, not intentionally injure or kill a companion animal, and not remotely control connected devices affecting the protected person's home, vehicle, or property; the court may also authorize lease termination under Real Property Law 227-c. On conviction for any offense, including a youthful offender adjudication, where no CPL 530.12 order issued, the court may enter an order of protection in addition to any other disposition, stating its reasons if a temporary order had issued, capped at the greater of eight years from sentencing or eight years from expiration of the maximum term for a felony (ten years with probation for a felony sexual assault), five years on the same measure for a class A misdemeanor (six with probation for a misdemeanor sexual assault), and two years for any other offense. The court must ask about other orders between the parties, the order must plainly state its expiration date, and copies are filed with the sheriff or police and the statewide registry and given to the victim, defendant, and counsel; presenting a copy authorizes an officer to arrest a violator. Contempt punishment does not affect the pending action or reduce a sentence. After a hearing, willful disobedience lets the court revoke recognizance, non-monetary release, or bail and commit the defendant, restore an ACD case and commit or set or raise bail, or revoke a conditional discharge or probation and sentence on the original conviction, and the violating act may be charged separately.",
    practiceNotes:
      "This is the non-family-offense counterpart to CPL 530.12: good cause is required for the temporary order, protected persons beyond the victim must be specifically named, and the same duration caps and willful-violation sanctions apply.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/530.13",
    practice: ["criminal"],
  },
  {
    id: "cpl-530-14",
    lawId: "CPL",
    section: "530.14",
    title:
      "Suspension and revocation of a license to carry, possess, repair or dispose of a firearm or firearms pursuant to section 400.00 of the penal law and ineligibility for such a license; order to surrender firearms; order to seize firearms",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Whenever a temporary or final order of protection issues under CPL 530.12 or 530.13, or a defendant is found to have willfully failed to obey an order of protection, the court must ask the defendant and prosecutor about the existence and location of any firearm, rifle, or shotgun reasonably believed owned or possessed by the defendant, and the prosecutor must make reasonable efforts to obtain and present that information. On a temporary order the court must suspend any firearms license, order the defendant ineligible, and order immediate surrender of firearms, rifles, and shotguns where there is good cause to believe the defendant has a prior violent felony or stalking conviction or previously willfully violated an order involving physical injury, a deadly weapon or dangerous instrument, or violent-felony behavior, and likewise where the court finds a substantial risk the defendant may unlawfully use or threaten to use a firearm against the protected person. On a final order or a willful-violation finding the court must revoke the license and order surrender where Penal Law 400.00 requires it or the violation involved injury, a weapon, violent-felony behavior, or stalking, and on a substantial-risk finding must revoke or suspend and order surrender. Willful refusal to surrender, or other good cause, supports an order for immediate seizure and search under CPL Article 690 consistent with constitutional rights. A suspension lasts for the duration of the order unless modified or vacated. The order must specify where and by when surrender is to occur and describe the weapons where possible; prompt surrender counts as voluntary, return after a suspension ends requires written application, notice, and a written finding of no legal impediment, and a proven lawful third-party owner gets the weapon back. The order must state the license action and the possession prohibition, and the court must notify police, the statewide registry, and the state police. The defendant has a right to a hearing on any revocation, suspension, ineligibility, surrender, or seizure order, which must commence within fourteen days if the order issued first, and nothing in the section may delay a temporary order or timely arraignment.",
    practiceNotes:
      "Firearms consequences are mandatory, not discretionary, once a trigger is found — the fight is over the trigger facts (prior convictions, violation conduct, substantial risk) and the fourteen-day hearing right. Surrender terms must be specific, and return is by application with a no-legal-impediment finding, never automatic.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/530.14",
    practice: ["criminal"],
  },
  {
    id: "cpl-730-10",
    lawId: "CPL",
    section: "730.10",
    title: "Fitness to proceed; definitions",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An incapacitated person is a defendant who, because of mental disease or defect, lacks capacity to understand the proceedings against him or to assist in his own defense. An order of examination directs an appropriate director to have the defendant examined to decide whether he is incapacitated. Commissioner means the commissioner of mental health or of the office for people with developmental disabilities; director means the head of a state hospital or developmental center, a certified local-government hospital, or community mental health services. A psychiatric examiner is a qualified psychiatrist (board certified or eligible in psychiatry and neurology, or the osteopathic equivalent) or a certified psychologist designated by the director. The examination report must state the examiner's opinion on capacity, the nature and extent of the examination, and, if the defendant is found incapacitated, the diagnosis, prognosis, and detailed reasons tied to the aspects of the proceedings he cannot understand or assist with. An appropriate institution is an office of mental health hospital, a developmental center, or a qualifying licensed hospital psychiatric unit under agreement with the commissioner, and no hospital is required to consent to provide care.",
    practiceNotes:
      "Capacity is functional, not diagnostic: the question is understanding the proceedings or assisting counsel, and a report finding incapacity must tie reasons to specific aspects of the case. A diagnosis alone does not make a defendant incapacitated.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/730.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-730-20",
    lawId: "CPL",
    section: "730.20",
    title: "Fitness to proceed; generally",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On receiving an order of examination, the director must designate two qualified psychiatric examiners, who may use any method accepted by the medical profession; the court may allow a psychiatrist or psychologist retained by the defendant to be present. A defendant released on bail or recognizance is examined as an outpatient at the time and place the director designates unless hospital confinement is necessary for an effective examination; a defendant in custody is examined where held unless the director requires hospital confinement, in which case the sheriff delivers him under guard. Hospital confinement for examination may not exceed thirty days, plus up to thirty more on the director's application if necessary, and emergency psychiatric, medical, or therapeutic treatment may be given during it. Each examiner promptly reports to the director; if the examiners are not unanimous, the director designates another examiner. The director submits the reports to the court, which must give copies to defense counsel and the district attorney. Statements the defendant makes for examination or treatment are inadmissible against him on any issue other than his mental condition, on which they are admissible even if otherwise privileged.",
    practiceNotes:
      "Two examiners, a third if they split, and a hard thirty-plus-thirty-day cap on confinement just to examine. The use protection is broad — examination statements cannot prove guilt — but they are fully admissible on mental condition, so advise the client accordingly.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/730.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-730-30",
    lawId: "CPL",
    section: "730.30",
    title: "Fitness to proceed; order of examination",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The court where a criminal action is pending must issue an order of examination when it is of the opinion the defendant may be an incapacitated person, at any time after arraignment on an accusatory instrument other than a felony complaint and before sentence, or after arraignment on a felony complaint and before the defendant is held for grand jury action. If every examiner finds the defendant not incapacitated, the court may hold a capacity hearing on its own motion and must hold one on motion of the defendant or the district attorney; with no motion, the action proceeds, and after a hearing the action proceeds if the court is satisfied the defendant is not incapacitated, otherwise it must order a further examination by different examiners. If every examiner finds the defendant incapacitated, the court may hold a hearing on its own motion and must on either party's motion. If the examiners are not unanimous on incapacity, or on dangerousness in superior court, the court must hold a hearing on capacity or dangerousness.",
    practiceNotes:
      "The trigger is the court's opinion that the defendant may be incapacitated — no party motion is needed to start the process. Unanimous reports still allow either side to force a hearing, and a split among examiners makes a hearing mandatory.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/730.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-730-40",
    lawId: "CPL",
    section: "730.40",
    title: "Fitness to proceed; local criminal court accusatory instrument",
    chapter: "Criminal Procedure Law",
    blackletter:
      "In local criminal court, if after a capacity hearing the court is satisfied the defendant is not incapacitated, the action proceeds. If the court finds incapacity, or no hearing is requested, it must issue a final or temporary order of observation committing the defendant to the commissioner's custody for care and treatment in an appropriate institution for up to ninety days. A non-felony-complaint instrument requires a final order of observation, which brings discharge planning and dismissal of the instrument barring further prosecution of its charges. On a felony complaint the court issues a temporary order of observation, inpatient or, with the district attorney's consent, outpatient, and may issue a final order only with the district attorney's consent; if the defendant is still in the commissioner's custody when a temporary order expires, the local proceedings terminate and the felony complaint must be dismissed on the commissioner's certification. An indictment filed after an examination order but before an observation order ends the local proceedings and the examination reports go to superior court. An indictment for the felony-complaint crime filed more than six months after a temporary order of observation expires is untimely and must be dismissed absent good cause for the delay.",
    practiceNotes:
      "Final observation in local court ends the case with a dismissal that bars reprosecution; a temporary order on a felony complaint only pauses it. Calendar the ninety-day order and the six-month post-expiration indictment deadline — a late indictment needs good cause or dismissal.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/730.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-730-50",
    lawId: "CPL",
    section: "730.50",
    title: "Fitness to proceed; indictment",
    chapter: "Criminal Procedure Law",
    blackletter:
      "In superior court on an indictment, if after a capacity hearing the court is satisfied the defendant is not incapacitated, the action proceeds. If the court finds incapacity, or no hearing is requested, it must adjudicate the defendant an incapacitated person and issue a final order of observation or an order of commitment. Where the indictment charges no felony, or the defendant was convicted of a non-felony, the court must issue a final order of observation for up to ninety days in the commissioner's custody and dismiss the indictment, barring further prosecution of its charges. Where a felony is charged or was the conviction, the court must issue an order of commitment for up to one year, inpatient or, with the district attorney's consent, outpatient, exonerating bail unless commitment is outpatient. Before a commitment period expires, the institution superintendent who believes incapacity continues must apply for an order of retention, with notice to the defendant and the mental hygiene legal service; a hearing must be held if demanded within ten days, and retention may be ordered for up to one year, then up to two years at a time on later applications. The aggregate of commitment and retention periods may not exceed two-thirds of the authorized maximum imprisonment term for the highest class felony charged or of conviction. If the defendant is still in custody at the end of the last authorized retention period, the action terminates and the indictment must be dismissed, barring further prosecution.",
    practiceNotes:
      "Felony commitment is capped in aggregate at two-thirds of the maximum term for the highest felony — track every commitment and retention period against that ceiling. Non-felony incapacity ends the indictment outright; felony incapacity only suspends it until capacity returns or the cap runs.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/730.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-730-60",
    lawId: "CPL",
    section: "730.60",
    title: "Fitness to proceed; procedure following custody by commissioner",
    chapter: "Criminal Procedure Law",
    blackletter:
      "When a court issues an order of observation or commitment it forwards the order, examination reports, accusatory instrument, and any presentence report to the commissioner, who designates the institution; the sheriff holds the defendant until designation and then delivers him, and escape interrupts the order period until return to custody. While the defendant is in the commissioner's custody under a temporary observation, commitment, or retention order, the criminal action is suspended until the institution superintendent determines he is no longer incapacitated and notifies the court and district attorney in writing, whereupon the court proceeds under CPL 730.30, though with all parties' consent it may return a still-incapacitated defendant to the institution for the period the prior order authorized. The commissioner may transfer the defendant between appropriate institutions and may discharge a final-observation defendant before the order expires. A committed defendant may make any motion susceptible of fair determination without his personal participation, denial being without prejudice to renewal when the action proceeds. With the district attorney's consent, the court may dismiss the indictment of a committed defendant who will be removed to another state or country of residence or citizenship, or who has been continuously confined over two years, if dismissal serves the ends of justice, custody is not needed to protect the public, and treatment can be given without the order; that dismissal bars further prosecution. No committed person may be discharged, conditionally released, or moved to a less secure facility or less restrictive status without at least four days' written notice, excluding weekends and holidays, to the district attorney, state police superintendent, sheriff, local police, reasonably expected victims, and any court designee (notice on discharge suffices for a final order of observation), with immediate notice of any unauthorized departure; the district attorney may within three days seek a dangerousness hearing, at which the court may authorize retention in the existing status for up to six months.",
    practiceNotes:
      "Suspension is not dismissal: the case revives when the superintendent reports capacity restored, and motions that do not need the defendant can still be litigated. The four-day notice rule and the district attorney's dangerousness hearing govern any step-down in custody, and the two-year continuous-confinement dismissal needs DA consent plus ends-of-justice findings.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/730.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-720-10",
    lawId: "CPL",
    section: "720.10",
    title: "Youthful offender procedure; definition of terms",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A youth is a person charged with a crime allegedly committed at age sixteen or seventeen (at least sixteen and less than nineteen), or charged as a juvenile offender. Every youth is an eligible youth unless the conviction to be replaced is for a class A-I or A-II felony, an armed felony, rape in the first degree, the former first-degree criminal sexual act, or aggravated sexual abuse; the youth was previously convicted and sentenced for a felony; or the youth was previously adjudicated a youthful offender after a felony conviction or, on or after September 1, 1978, a juvenile delinquent who committed a designated felony act. A youth convicted of an armed felony or of rape in the first degree, criminal sexual act in the first degree, or aggravated sexual abuse is still eligible if the court finds mitigating circumstances bearing directly on how the crime was committed or, where the defendant was not the sole participant, relatively minor participation short of a defense, with the reasons stated on the record and sent to the division of criminal justice services. A youthful offender finding is substituted for the conviction, and the adjudication is completed by imposition and entry of the youthful offender sentence.",
    practiceNotes:
      "Eligibility is the default for sixteen- and seventeen-year-olds; the exclusions and the two escape valves — mitigation and minor participation — decide the hard cases. Prior felony conviction and sentence, or a prior felony youthful offender adjudication, closes the door entirely.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/720.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-720-20",
    lawId: "CPL",
    section: "720.20",
    title: "Youthful offender determination; when and how made; procedure thereupon",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On conviction of an eligible youth the court must order a presentence investigation and, after the written report, determine at sentencing whether the youth is a youthful offender. The court may so find in its discretion if the interest of justice would be served by relieving the youth of the onus of a criminal record and by not imposing an indeterminate imprisonment term over four years. In local criminal court, a youth with no prior crime conviction or youthful offender finding before trial or plea must be found a youthful offender. Where the youth is convicted of two or more crimes in separate counts or consolidated instruments, youthful offender treatment must be all or nothing across the convictions. A youthful offender determination vacates the conviction, replaces it with a youthful offender finding, and the defendant is sentenced under Penal Law 60.02; a denial unseals the accusatory instrument and the action continues to judgment under ordinary rules. A person who was an eligible youth but was not so determined may apply for a new determination after at least five years from sentencing or, if incarcerated, from latest release, provided no new crime conviction intervened; the court weighs rehabilitation and reentry, how the crime was committed, the applicant's role and age, elapsed time, mitigating circumstances, criminal record, attitude toward society and respect for the law, and evidence of rehabilitation. The application is served on the district attorney, who has forty-five days to object, and the court may hold a hearing.",
    practiceNotes:
      "Local-court first offenders get mandatory youthful offender treatment; superior court treatment is discretionary and capped by the four-year indeterminate-term criterion. The five-year second-look application is a real remedy for those denied at sentencing — build the rehabilitation record and serve the DA, whose silence lets the court proceed.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/720.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-05",
    lawId: "CPL",
    section: "270.05",
    title: "Trial jury; formation in general",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A trial jury consists of twelve jurors, with alternate jurors selected and sworn under CPL 270.30. The panel from which the jury is drawn is formed and selected as the Judiciary Law prescribes; the first twelve panel members returned for the term who appear as their names are drawn and called, and who are not excluded under CPL Article 270, must be sworn and thereupon constitute the trial jury.",
    practiceNotes:
      "Twelve is the constitutional-size jury for a criminal trial; alternates are additional, not substitutes in the count. Challenges under Article 270 are the only route to exclude a drawn panel member before swearing.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.05",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-10",
    lawId: "CPL",
    section: "270.10",
    title: "Trial jury; challenge to the panel",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A challenge to the panel objects to the entire panel of prospective trial jurors returned for the term, or to any additional panel the court orders. Only the defendant may make it, and only on the ground that a departure from the Judiciary Law requirements in drawing or returning the panel resulted in substantial prejudice to the defendant. It must be made in writing, setting out the facts, before jury selection commences or it is waived. If the People deny the facts, either party may call and examine witnesses, and the court tries and determines all issues of fact and law. If the challenge is allowed, the court must discharge that panel and order another panel returned for the term.",
    practiceNotes:
      "Timing and form are jurisdictional in practice: written, fact-specific, and before selection begins, or waived. The showing is substantial prejudice from a Judiciary Law departure, not mere irregularity, and the remedy is a new panel, not a mistrial.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-15",
    lawId: "CPL",
    section: "270.15",
    title: "Trial jury; examination of prospective jurors; challenges generally",
    chapter: "Criminal Procedure Law",
    blackletter:
      "If no challenge to the panel is made or it is disallowed, the court directs that the names of at least twelve panel members be drawn and called; they take their places in the jury box and are sworn to answer truthfully questions about their qualifications. The court may require a questionnaire on ability to serve fairly and impartially, on an official form, with copies to the court and each attorney before examination. The court begins examination by identifying the parties and counsel and briefly outlining the case, then questions prospective jurors on qualifications. Both parties, the People first, may examine individually or collectively on qualifications, with a fair opportunity on unexplored matters, but no repetitious or irrelevant questioning and no questions on a juror's knowledge of rules of law; the scope is in the court's discretion, and the court may ask further questions. On good cause to believe a threat to jury safety or integrity exists, the court may issue a protective order regulating disclosure of juror names and addresses to anyone other than counsel, considering prior tampering or harassment, seriousness of the charges including large-scale criminal enterprise, and pretrial publicity; if jurors are identified other than by name and address, the court must instruct that anonymous selection permits no unfavorable inference against the defendant. After examination, each party, the People first, may challenge for cause under CPL 270.20, then peremptorily under CPL 270.25; the People exercise peremptories first and may not peremptorily challenge a juror then in the box after the defendant has exercised his. On request, challenges are made and determined inside the courtroom but outside prospective jurors' hearing without disclosing which party made them. Jurors not excluded keep their places and are immediately sworn to try the action justly and impartially and render a verdict according to the law and evidence. Excluded persons are replaced from the panel, or the court may remove sworn jurors from the box and seat additional panel members, continuing until twelve are selected and sworn; the first-drawn juror is foreperson with no special oath. A sworn juror who becomes unable to serve before twelve are sworn is discharged and selection completed under this section. A for-cause challenge not made before the juror is sworn is waived, except on a ground then unknown to the challenger, which may be raised any time before a witness is sworn at trial; if allowed, the juror is discharged and replaced through selection or by the first-drawn alternate if alternates are sworn.",
    practiceNotes:
      "Order matters: court first, People before defense, cause before peremptory, and the People cannot hold peremptories back against jurors seated after the defense strikes. Anonymous-jury orders need good cause on the statutory factors plus the no-inference instruction, and an unknown-ground for-cause challenge survives swearing only until the first witness is sworn.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-20",
    lawId: "CPL",
    section: "270.20",
    title: "Trial jury; challenge for cause of an individual juror",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A challenge for cause objects to a prospective juror only on these grounds: the juror lacks the qualifications the Judiciary Law requires; the juror has a state of mind likely to preclude an impartial verdict on the trial evidence; the juror is related within the sixth degree by consanguinity or affinity to the defendant, the person allegedly injured, a prospective trial witness, or counsel for either side, or was a civil adversary of, complained against, was accused by, or bears another relationship to any such person likely to preclude an impartial verdict; the juror was a witness at the preliminary examination or before the grand jury or is to be a trial witness; the juror served on the grand jury that found the indictment or on a trial jury in a prior civil or criminal action involving the same incident; or, where the crime may be punishable by death, the juror holds conscientious opinions for or against that punishment that would preclude an impartial verdict or proper exercise of sentencing discretion under CPL 400.27. The court tries and determines all issues of fact and law, and an allowed challenge excludes the juror. An erroneous ruling allowing the People's for-cause challenge is not reversible error unless the People exhausted their peremptory challenges at the time or exhaust them before selection completes; an erroneous denial of the defendant's for-cause challenge is not reversible unless the defendant had exhausted his peremptories at the time or peremptorily challenges that juror and exhausts his peremptories before selection completes.",
    practiceNotes:
      "The grounds are exclusive — implied-bias relationships within the sixth degree and prior grand-jury or same-incident service need no showing of actual bias, while the state-of-mind ground turns on likelihood of partiality. Preservation requires exhaustion: spend the peremptory on the juror and run out before selection ends, or the error is unreviewable.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-25",
    lawId: "CPL",
    section: "270.25",
    title: "Trial jury; peremptory challenge of an individual juror",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A peremptory challenge objects to a prospective juror for which no reason need be assigned, and on any peremptory challenge the court must exclude the person challenged. Each party is allowed twenty peremptory challenges for the regular jurors if the highest crime charged is a class A felony, fifteen if it is a class B or class C felony, and ten in all other cases, plus two for each alternate juror to be selected in every tier. When two or more defendants are tried jointly, the number is not multiplied; the defendants are treated as a single party, and a defense peremptory challenge is allowed only if a majority of defendants join in it, or on a tie with an even number of defendants, and otherwise must be disallowed.",
    practiceNotes:
      "Count by the highest crime charged, and remember alternates carry their own two-per-alternate allowance for each side. Joint defendants share one pool decided by majority or tie — coordinate strikes before selection, and note the statute states no reason is required, which equal-protection limits on discriminatory strikes still constrain.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.25",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-30",
    lawId: "CPL",
    section: "270.30",
    title: "Trial jury; alternate jurors",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Immediately after the last trial juror is sworn, the court may in its discretion direct selection of one or more but not more than six alternate jurors, except in a Penal Law 125.27 prosecution, where it may direct as many as it determines appropriate. Alternates are drawn the same way, must have the same qualifications, are subject to the same examination and challenges for cause, and take the same oath as regular jurors. After the jury retires to deliberate, the court must either, with the consent of the defendant and the People, discharge the alternates, or direct them not to discuss the case and keep them separate and apart from the regular jurors. Where the People seek a death sentence, alternates are not discharged when the jury retires and may be kept together under supervision until verdict; on a guilty verdict to a death-eligible charge they remain available for any separate CPL 400.27 sentencing proceeding.",
    practiceNotes:
      "Six alternates is the cap outside first-degree murder prosecutions. Keeping alternates available through deliberations preserves the CPL 270.35 substitution route, but discharge after retirement needs both sides' consent — decide the position before the jury retires.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-35",
    lawId: "CPL",
    section: "270.35",
    title: "Trial jury; discharge of juror; replacement by alternate juror",
    chapter: "Criminal Procedure Law",
    blackletter:
      "If after the trial jury is sworn and before verdict a juror is unable to continue by reason of illness or other incapacity, is otherwise unavailable for continued service, or the court finds from facts unknown at selection that a juror is grossly unqualified to serve or engaged in misconduct of a substantial nature not warranting a mistrial, the court must discharge that juror. An available alternate replaces the discharged juror in the order first drawn and called, but if deliberations have begun the defendant must consent in writing, signed in person in open court in the court's presence. If the discharged juror was foreperson, the second-drawn juror becomes foreperson. If no alternate is available, the court must declare a mistrial under CPL 280.10 subdivision three. On illness, incapacity, or unavailability the court must make a reasonably thorough inquiry and try to learn when the juror will appear; if the juror fails to appear or there is no reasonable likelihood of appearance within two hours of the time set for trial to resume, the court may presume unavailability and discharge, without limiting discretion to discharge a repeatedly late juror. The parties must be heard before discharge, and the court must place the facts and reasons on the record; the deliberations-consent requirement is unaffected.",
    practiceNotes:
      "Gross unqualification and substantial misconduct must rest on facts unknown at selection. Substitution during deliberations is the defendant's signed, in-person choice — without it, or without an alternate, the outcome is a mistrial, so build the inquiry and reasons record either way.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.35",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-40",
    lawId: "CPL",
    section: "270.40",
    title: "Trial jury; preliminary instructions by court",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After the jury is sworn and before the People's opening address, the court must instruct the jury generally on its basic functions, duties, and conduct. The instructions must include admonitions that jurors may not converse among themselves or with anyone else on any subject connected with the trial, may not read or listen to accounts or discussions of the case in newspapers or other news media, may not visit or view the premises or place where the charged offense allegedly occurred or any other place involved in the case, may not before discharge request, accept, agree to accept, or discuss receiving any payment or benefit for supplying information about the trial, and must promptly report to the court any incident within their knowledge involving an attempt improperly to influence any jury member.",
    practiceNotes:
      "These admonitions are mandatory, not discretionary, and they define the misconduct lines later tested under CPL 270.35 and 330.30: no discussion, no media, no site visits, no selling information, and a duty to report influence attempts.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-45",
    lawId: "CPL",
    section: "270.45",
    title: "Trial jury; when separation permitted",
    chapter: "Criminal Procedure Law",
    blackletter:
      "From when jurors are sworn until they retire to deliberate, the court may in its discretion either permit them to separate during recesses and adjournments or direct that they be continuously kept together during those periods under the supervision of an appropriate public servant or servants. Supervising public servants may not speak or communicate with any juror about any subject connected with the trial, nor permit anyone else to do so, and must return the jury to the courtroom at the next designated trial session.",
    practiceNotes:
      "Sequestration before deliberations is discretionary; separation during recesses is the ordinary course. If the court keeps jurors together, the no-communication duty binds the supervising officers and everyone they might let through.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.45",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-50",
    lawId: "CPL",
    section: "270.50",
    title: "Trial jury; viewing of premises",
    chapter: "Criminal Procedure Law",
    blackletter:
      "When the court is of the opinion that jury viewing or observation of the premises or place where an offense on trial was allegedly committed, or any other place involved in the case, will help the jury determine a material factual issue, it may in its discretion at any time before summations order the jury conducted there under this section. The jury must be kept together throughout under supervision of a court-appointed public servant or servants, and the court itself must be present throughout. The prosecutor, the defendant, and defense counsel may as of right be present throughout, though the right may be waived. The inspection's sole purpose is visual observation: neither the court, the parties, counsel, nor the jurors may discuss or argue the significance or implications of anything observed or any issue in the case.",
    practiceNotes:
      "A jury view is observation only — no argument, no pointing out significance, and the judge must attend. Presence is the defendant's right, so any waiver should be explicit on the record, and the request must come before summations.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-270-55",
    lawId: "CPL",
    section: "270.55",
    title: "Sentencing jury in capital cases",
    chapter: "Criminal Procedure Law",
    blackletter:
      "From a guilty verdict on a count charging first-degree murder under Penal Law 125.27 until the jury retires to deliberate on sentence under CPL 400.27, the court may in its discretion permit jurors to separate during recesses and adjournments or direct they be continuously kept together under supervision of an appropriate public servant or servants, who may not communicate with any juror about the sentencing proceeding nor permit anyone else to, and must return the jury at the next designated session. Unless CPL 400.27 otherwise provides, CPL 270.35 on juror discharge and alternate replacement, CPL 270.40 on preliminary instructions, and CPL 270.50 on viewing premises govern the sentencing proceeding.",
    practiceNotes:
      "Capital sentencing keeps the trial jury, so the discharge, instruction, and jury-view rules carry over unless CPL 400.27 displaces them. Separation versus sequestration in that window is the court's discretionary call.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/270.55",
    practice: ["criminal"],
  },
  {
    id: "cpl-280-10",
    lawId: "CPL",
    section: "280.10",
    title: "Motion for mistrial",
    chapter: "Criminal Procedure Law",
    blackletter:
      "At any time during trial the court must declare a mistrial and order a new trial of the indictment in three circumstances. First, on the defendant's motion, when an error or legal defect in the proceedings, or conduct inside or outside the courtroom, is prejudicial to the defendant and deprives him of a fair trial; in a joint trial, a mistrial on fewer than all defendants' motion is declared only as to those making or joining it, and the others' trial proceeds. Second, on the People's motion, when gross misconduct by the defendant or someone acting on his behalf, or by a juror, inside or outside the courtroom results in substantial and irreparable prejudice to the People's case; in a joint trial the court may not declare a mistrial as to a defendant against whom there was no substantial prejudice and who was in no way responsible, and must proceed with that defendant's trial. Third, on either party's motion or the court's own motion, when it is physically impossible to proceed with the trial in conformity with law.",
    practiceNotes:
      "The movant and the prejudice standard differ by side: defendant needs fair-trial deprivation, the People need gross misconduct causing substantial and irreparable prejudice, and physical impossibility needs no fault. In joint trials the mistrial follows only the defendants the ground actually reaches.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/280.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-380-20",
    lawId: "CPL",
    section: "380.20",
    title: "Sentence required",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The court must pronounce sentence in every case where a conviction is entered. If an accusatory instrument contains multiple counts and a conviction is entered on more than one count, the court must pronounce sentence on each count.",
    practiceNotes:
      "No count of conviction may be left unsentenced: a multi-count conviction needs a sentence pronounced on each count, which is what makes the judgment complete and appealable count by count.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/380.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-380-30",
    lawId: "CPL",
    section: "380.30",
    title: "Time for pronouncing sentence",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Sentence must be pronounced without unreasonable delay. On entering a conviction the court must fix a date for pronouncing sentence, fix a date for a pre-sentence proceeding under CPL Article 400, or pronounce sentence the same day under subdivision three. Same-day sentencing is allowed only if no pre-sentence or fingerprint report is required, or a required report has been received, and the court must first inquire whether the defendant desires an adjournment; if one is requested the defendant states its purpose and the court may in its discretion allow a reasonable time. Article 400 pre-sentence proceedings may be held any time before sentence is pronounced, and notice of such a proceeding issued after the sentencing date was fixed automatically adjourns that date, with a new sentencing date fixed at the proceeding's conclusion.",
    practiceNotes:
      "Unreasonable sentencing delay is the defense lever, and same-day sentencing cannot be sprung without asking about an adjournment. An Article 400 notice automatically moves the sentencing date — calendar the new date set at that proceeding's end.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/380.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-380-40",
    lawId: "CPL",
    section: "380.40",
    title: "Defendant's presence at sentencing",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The defendant must be personally present when sentence is pronounced. The only individual exception is for a misdemeanor or petty offense: on the defendant's motion the court may dispense with personal presence if the motion is accompanied by a waiver signed and acknowledged by the defendant, reciting the maximum sentence that may be imposed and stating that the defendant waives the right to be personally present at pronouncement. Sentence may be pronounced against a corporation in counsel's absence if counsel fails to appear on the sentencing date after reasonable notice.",
    practiceNotes:
      "Presence at felony sentencing is not waivable under this section; the signed, acknowledged waiver reciting the maximum exposure exists only for misdemeanors and petty offenses. A defective waiver leaves the sentence vulnerable.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/380.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-380-50",
    lawId: "CPL",
    section: "380.50",
    title: "Statements at time of sentence",
    chapter: "Criminal Procedure Law",
    blackletter:
      "At pronouncement the court must give the prosecutor an opportunity to speak on any matter relevant to sentence, then defense counsel an opportunity to speak for the defendant, and the defendant personally has the right to make a statement in his or her own behalf — allocution — and before pronouncing sentence the court must ask whether the defendant wishes to do so. In a felony case, a victim (or, if the victim is unable, unwilling, disabled, or deceased, a family member or qualifying guardian/representative) who requests at least ten days before sentencing must be accorded the right to make a victim statement on any matter relevant to sentence; the court must notify the defendant at least seven days before sentencing of that intent, and untimely notice entitles the defendant to request a reasonable adjournment. The victim statement precedes defense statements, the defendant may rebut it (limited to oral presentation at sentencing where an agreed disposition the court intends to impose exists), and where new, materially varying allegations relevant to sentencing appear outside an agreed disposition, the defendant gets a reasonable adjournment to rebut and may submit written questions for the court to put to the victim in its discretion, with reasons stated if declined. A victim who does not appear waives the statement, and its absence neither delays the case nor affects validity. The district attorney must send a written summary of a felony disposition to an absent victim, and for specified violent, homicide, and sex offenses the prosecutor must within sixty days give the victim the official form to demand notice of escape, release, parole, name-change petitions, and similar events, which corrections authorities then honor by notice.",
    practiceNotes:
      "Allocution is a right the court must expressly offer — a silent record on the invitation is a sentencing defect. Victim-statement timing (ten-day request, seven-day notice to the defense) drives adjournment and rebuttal rights, especially when the statement adds allegations never tested at trial.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/380.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-390-20",
    lawId: "CPL",
    section: "390.20",
    title: "Requirement of pre-sentence report",
    chapter: "Criminal Procedure Law",
    blackletter:
      "For a felony conviction the court must order a pre-sentence investigation and may not pronounce sentence until it has received the written pre-sentence report. For a misdemeanor no report is generally required, but the court may not impose probation (subject to a stated exception), imprisonment over one hundred eighty days, or consecutive imprisonment terms aggregating over ninety days unless it ordered an investigation and received the written report. The court may order an investigation and report in any case in its discretion. The investigation and report may be waived by mutual consent of the parties with the judge's consent, stated on the record or in writing, only where an agreed imprisonment sentence will be satisfied by time served, an agreed probation or conditional discharge sentence will be imposed, a report was prepared in the preceding twelve months, or probation is revoked — and never where an indeterminate or determinate imprisonment sentence is to be imposed; where waived on the first three grounds and the court finds it relevant, a victim impact statement is still provided. In a city of one million or more, no report is required for a negotiated imprisonment sentence of three hundred sixty-five days or less agreed by the parties with the judge's consent.",
    practiceNotes:
      "The felony report is mandatory and blocks pronouncement until received; waiver is a closed list with on-the-record consent, and a prison term beyond time served cannot be imposed on a waived report. Check the misdemeanor thresholds before agreeing that no report is needed.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/390.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-390-30",
    lawId: "CPL",
    section: "390.30",
    title: "Scope of pre-sentence investigation and report",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The pre-sentence investigation gathers information on the circumstances of the offense, the defendant's history of delinquency or criminality, and social history, employment history, family situation, economic status, education, and personal habits, plus anything else the investigating agency deems relevant and anything the court directs. Available information on physical and mental condition must be gathered; for a felony or class A misdemeanor, or any crime by a person under twenty-one, the court may order a thorough physical or mental examination in a designated facility and confinement there for up to thirty days for that purpose. The written report analyzes the gathered information the agency deems relevant, includes court-directed material, and must contain a victim impact statement (unless irrelevant to the recommendation or disposition) analyzing the victim's version, injury and economic and out-of-pocket loss, and the victim's views on disposition including restitution sought, with family supplying information in homicide or incapacity cases and no victim compelled to supply information. For misdemeanors an abbreviated investigation and short-form report are permitted under DCJS probation rules, but never relieving the duty to report victim loss and restitution sought or court-directed matters. Where the defendant is eligible for probation, the court after consulting the prosecutor and with the defendant's consent may adjourn sentencing up to one year (extendable one more year for qualifying treatment-court participation) for interim probation supervision under Penal Law 65.10 conditions given in writing, with compliance reported in the pre-sentence report, considered at sentencing, and credited toward any later probation sentence if satisfactorily completed.",
    practiceNotes:
      "The report's scope is the mitigation record: social, employment, family, economic, education, and health history all belong in it, and defense input should target gaps before it is written. Interim probation supervision is a consented, credited chance to earn a non-incarceratory sentence — but compliance is reported to the sentencing court.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/390.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-390-40",
    lawId: "CPL",
    section: "390.40",
    title: "Defendant's or prosecutor's pre-sentence memorandum",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Either the defendant or the prosecutor may at any time before sentence is pronounced file a written pre-sentence memorandum with the court setting out any information deemed pertinent to sentence, including the matters described in CPL 390.30; the defendant may annex written statements by others supporting facts alleged in the memorandum. The prosecutor's memorandum must be served on defense counsel at least ten days before the date fixed for sentence. Seeking health care for someone experiencing a drug or alcohol overdose or other life-threatening medical emergency must be considered by the court when presented as a mitigating factor in a controlled-substance, marihuana, drug-paraphernalia, or alcohol-related prosecution.",
    practiceNotes:
      "The defense sentencing memorandum is the vehicle for mitigation the probation report missed, with supporting letters annexed — file it before pronouncement, and hold the People to the ten-day service rule for their memorandum. Good-Samaritan overdose help is a statutory mitigating factor to raise expressly.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/390.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-390-50",
    lawId: "CPL",
    section: "390.50",
    title: "Confidentiality of pre-sentence reports and memoranda",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Pre-sentence reports and memoranda, and medical, psychiatric, social-agency, or other sentencing information gathered by or submitted to probation or the court, are confidential and may not be made available to any person or agency except where statute specifically requires or permits it or the court specifically authorizes it; recipients must keep the same confidentiality. Not less than one court day before sentencing, unless the parties waive the timing, the court must make the report or memorandum available for examination and copying by defense counsel (or the defendant personally if unrepresented) and the prosecutor, though the court may in its discretion except parts not relevant to a proper sentence, a diagnostic opinion that might seriously disrupt rehabilitation, confidential-source material, or portions whose disclosure would not be in the interest of justice — stating the exception and reasons on the record, subject to appellate review, with the report available for appeal and, on written request affirming the purpose, a copy for parole-board or CPL 440.46/440.47 resentencing use, answered within twenty days. The victim impact statement is made available to the victim or family by the prosecutor before sentencing, with at least twenty-one days' notice of the sentencing date and victim-statement rights; untimely victim notice allows at most a seven-day adjournment for reasonable notice and does not invalidate the sentence. Probation must share its report on official request with later New York courts, probation departments, and custodial agencies (with Mental Hygiene Law Article 10 access preserved), may share with out-of-state probation, parole, or institutional agencies on confidentiality agreement, may voluntarily submit data to DCJS, and must forward quarterly reports on licensed professionals to the health or education department as specified.",
    practiceNotes:
      "Confidentiality is the default, but defense access at least one court day before sentencing is the right that matters — demand the full report, and make the court state reasons on the record for any redaction so it can be reviewed on appeal. Do not circulate the report beyond authorized recipients.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/390.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-400-10",
    lawId: "CPL",
    section: "400.10",
    title: "Pre-sentence conference",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Before pronouncing sentence the court may in its discretion hold one or more pre-sentence conferences, in open court or chambers, to resolve discrepancies between the pre-sentence report or other information received and a CPL 390.40 memorandum, or to assist its consideration of any matter relevant to sentence. The conference may be held with the prosecutor and defense counsel in the defendant's absence, or the court may direct the defendant to attend, and may direct attendance by anyone who furnished or can furnish sentencing information; reasonable notice to prosecutor and defense counsel and an opportunity to participate are required. The court may advise participants of the factual contents of reports and memoranda received, allow controversion or comment on any fact, conduct a summary hearing on any sentencing matter and take testimony under oath, and in its discretion have proceedings recorded by a stenographer with the transcript made part of the pre-sentence report. After conviction and before sentencing the court may adjourn sentencing and order compliance with specified Penal Law 65.10(2) pre-sentence conditions, and must take the compliance record into consideration when imposing sentence.",
    practiceNotes:
      "This is the forum to controvert false facts in the pre-sentence report before they drive the sentence — ask for a conference, put disputed facts on the record, and request sworn testimony and a transcript where accuracy matters. Pre-sentence conditions compliance is expressly weighed at sentencing.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/400.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-400-15",
    lawId: "CPL",
    section: "400.15",
    title: "Procedure for determining whether defendant is a second violent felony offender",
    chapter: "Criminal Procedure Law",
    blackletter:
      "This procedure governs where a defendant convicted of a violent felony offense under Penal Law 70.02(1) may have a predicate violent felony conviction under Penal Law 70.04(1)(b) and may be a second violent felony offender. Before sentence, the prosecutor must file a statement setting out the date and place of each alleged predicate violent felony conviction, plus incarceration start, termination, and place for any period used to toll the ten-year limitation. The defendant receives a copy and the court must ask whether any allegation is controverted; controverted allegations must be specified, and uncontroverted allegations are deemed admitted. If the uncontroverted allegations support the predicate finding, the court must enter it and sentence under Penal Law 70.04; if a controverted allegation leaves them insufficient, the court must hold a hearing, granting at least a two-day adjournment on request if the statement was received less than two days before the preliminary examination. The hearing is before the court without a jury, the People bear the burden, and the predicate finding requires proof beyond a reasonable doubt by evidence admissible under trial-of-guilt rules. A prior conviction obtained in violation of federal constitutional rights must not be counted; the defendant may controvert on unconstitutionality grounds any time during the hearing, and failure to challenge waives that claim absent good cause. A predicate finding under this section binds the defendant in any future proceeding where the issue arises.",
    practiceNotes:
      "Silence admits the predicate: controvert specifically, including any constitutional attack on the prior conviction, or waive it. The ten-year tolling periods in the statement are often where a second-violent-felony allegation fails — audit the incarceration dates.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/400.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-400-20",
    lawId: "CPL",
    section: "400.20",
    title: "Procedure for determining whether defendant should be sentenced as a persistent felony offender",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A persistent felony offender sentence under Penal Law 70.10(2) may be imposed only after a hearing under this section where the court finds the defendant is a persistent felony offender under Penal Law 70.10(1) and is of the opinion that the defendant's history and character and the nature and circumstances of the criminal conduct warrant extended incarceration and lifetime supervision to best serve the public interest. Where available information indicates persistent-offender status and that such a sentence may be warranted, the court may order a hearing; the order is filed with the clerk, sets a hearing date not less than twenty days after filing, and annexes a court statement of the prior convictions' dates and places and the background and prior-conduct factors deemed relevant, with notice and a copy of the statement sent to the defendant, counsel, and the district attorney. At the hearing the People bear the burden: persistent-offender status requires proof beyond a reasonable doubt by trial-admissible evidence, while history, character, and conduct matters may be proved by any relevant non-privileged evidence by a preponderance. A prior conviction obtained in violation of federal constitutional rights may not be counted, controvertible on that ground any time during the hearing, with failure to challenge waiving the claim absent good cause. At the preliminary examination the court asks whether allegations are controverted and whether defense evidence will be offered, both to be specified; uncontroverted allegations are deemed evidence. If uncontroverted allegations support the finding and warrant the sentence and defense evidence would not affect the decision, the court may find and sentence accordingly; otherwise it may hold a further bench hearing, make status and warrant findings, and sentence under Penal Law 70.10(2) only if both are found. The court may terminate the hearing at any time without a finding, in which case no persistent-offender sentence may be imposed unless proceedings recommence and findings are made.",
    practiceNotes:
      "Persistent-offender sentencing is two findings, not one: status beyond a reasonable doubt, plus a discretionary public-interest judgment on history and character proved only by a preponderance with relaxed evidence rules. Contest both, specify defense evidence at the preliminary examination, and attack unconstitutional priors or waive them.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/400.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-400-21",
    lawId: "CPL",
    section: "400.21",
    title: "Procedure for determining whether defendant is a second felony offender or a second felony drug offender",
    chapter: "Criminal Procedure Law",
    blackletter:
      "This procedure governs where a defendant convicted of a felony may have a predicate felony conviction making him or her a second felony offender under Penal Law 70.06 or a second felony drug offender under Penal Law 70.70(1)(b) or 70.71(1)(b). Before sentence the prosecutor must file a statement setting out the date and place of each alleged predicate felony conviction and whether it was a violent felony under Penal Law 70.02(1), or an out-of-state offense including all essential elements of such a felony for which over one year or death was and is authorized, plus incarceration start, termination, and agency for any period used to toll the ten-year limitation. The defendant receives a copy and the court must ask whether any allegation is controverted; controverted allegations must be specified and uncontroverted ones are deemed admitted. If uncontroverted allegations support the predicate finding, the court must enter it, including the violent-felony determination, and sentence under Penal Law 70.06, 70.70, or 70.71 as applicable; if controversion leaves them insufficient, a hearing is required, with at least a two-day adjournment on request if the statement arrived less than two days before the preliminary examination. The hearing is a bench hearing, the People bear the burden, and the predicate and violent-felony findings require proof beyond a reasonable doubt by trial-admissible evidence. A prior conviction obtained in violation of federal constitutional rights must not be counted, controvertible on that ground any time during the hearing, with failure to challenge waiving the claim absent good cause. A predicate finding binds the defendant in future proceedings.",
    practiceNotes:
      "The second-felony statement, its ten-year tolling math, and the violent-felony characterization of any out-of-state predicate are the battleground — controvert specifically and challenge unconstitutional priors, because uncontroverted allegations are deemed admitted and the finding binds later cases.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/400.21",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-05",
    lawId: "CPL",
    section: "690.05",
    title: "Search warrants; in general; definition",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A local criminal court may issue a search warrant on application of a police officer, district attorney, or other public servant acting in official duties, under the circumstances prescribed in CPL Article 690. A search warrant directs a police officer either to search designated premises, a vehicle, or a person and seize designated property or kinds of property and deliver it to the issuing court, or to search designated premises to arrest a person subject to a New York arrest, superior-court, or felony bench warrant — or another state or federal arrest warrant for conduct that would be a New York felony — where the premises is a third party's dwelling.",
    practiceNotes:
      "Two distinct warrants hide in one definition: property-seizure warrants and third-party-dwelling arrest-entry warrants. For the latter, check the underlying arrest warrant type and that the premises really is a non-subject third party's dwelling.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.05",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-10",
    lawId: "CPL",
    section: "690.10",
    title: "Search warrants; property subject to seizure thereunder",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Personal property is subject to seizure under a search warrant only if there is reasonable cause to believe it is stolen, is unlawfully possessed, has been used or is possessed for use to commit or conceal an offense, or constitutes evidence or tends to demonstrate that an offense was committed or that a particular person participated in it. For an offense against another state's laws, in the instrumentality and evidence categories the court may issue the warrant only if the conduct would constitute a felony if it occurred in New York.",
    practiceNotes:
      "Reasonable cause must attach to a listed category for each item sought; a warrant for mere evidence of another state's non-felony-equivalent conduct is outside this section. Attack category fit item by item in suppression.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-15",
    lawId: "CPL",
    section: "690.15",
    title: "Search warrants; what and who are subject to search thereunder",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A search warrant must direct a search of one or more of a designated or described place or premises, a designated or described vehicle (as defined in Penal Law 10.00), or a designated or described person. A warrant directing a search of a place, premises, or vehicle may also direct a search of any person present there or therein.",
    practiceNotes:
      "Persons-present authority exists only if the warrant expressly directs it — presence alone does not supply it. Check whether the warrant contains that direction before conceding a search of everyone on site was authorized.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-20",
    lawId: "CPL",
    section: "690.20",
    title: "Search warrants; where executable",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A search warrant issued by a district court, the New York City Criminal Court, or a superior court judge sitting as a local criminal court may be executed pursuant to its terms anywhere in the state. A warrant issued by a city, town, or village court may be executed only in the county of issuance or an adjoining county.",
    practiceNotes:
      "Issuing-court type controls territorial reach. A town or village court warrant executed two counties away is executed outside its statutory territory — a clean suppression fact to develop.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-25",
    lawId: "CPL",
    section: "690.25",
    title: "Search warrants; to whom addressable and by whom executable",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A search warrant must be addressed to a police officer whose geographical area of employment embraces, is embraced by, or partially embraces the county of issuance; it need not name a specific officer and may be addressed to any officer of a designated classification or any officer with general jurisdiction in the county. An officer to whom it is so addressed may execute it in the county of issuance or an adjoining county, and in any other county where it is executable only if the officer's area of employment embraces the entire county of issuance or the officer is a member of a city police department or force located in the county of issuance.",
    practiceNotes:
      "Addressee classification and the executing officer's employment geography are statutory requirements, not formalities. Identify who actually executed and where they are employed when execution occurred outside the issuance county.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.25",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-30",
    lawId: "CPL",
    section: "690.30",
    title: "Search warrants; when executable",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A search warrant must be executed not more than ten days after issuance and thereafter returned to the court without unnecessary delay. It may be executed on any day of the week, but only between 6:00 A.M. and 9:00 P.M. unless the warrant expressly authorizes execution at any time of day or night as provided in CPL 690.45(5) as referenced by this section.",
    practiceNotes:
      "Ten days and the 6 A.M. to 9 P.M. window are hard defaults; nighttime execution needs express authorization on the warrant itself. Calendar issuance against execution and check the face of the warrant for night authority.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-35",
    lawId: "CPL",
    section: "690.35",
    title: "Search warrants; the application",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A search-warrant application may be written (subscribed and sworn by an authorized public servant) or oral (sworn and recorded under CPL 690.36), made to a local criminal court with preliminary jurisdiction over the offense or geographical jurisdiction over the place to be searched, with stated fallback courts when the town, village, or city court with jurisdiction is unavailable; for third-party-dwelling arrest warrants, to the court with geographical jurisdiction over the premises or that issued the arrest warrant, subject to CPL 690.20 territorial limits. It must name the court and applicant, state reasonable cause to believe CPL 690.10 property (or the wanted person) may be found at the designated place, vehicle, or person, allege supporting facts (on personal knowledge or information and belief with sources and grounds stated, with supporting depositions permitted), request issuance, and for arrest-entry warrants attach the arrest warrant and accusatory instrument. It may also request any-time execution (cannot execute 6 A.M.-9 P.M., property will be removed or destroyed if not seized forthwith, or flight, another crime, or danger) or no-notice entry (property easily and quickly destroyed or disposed of, notice endangering life or safety, or, for felony arrest-entry, likely another felony or danger), each supported by factual allegations.",
    practiceNotes:
      "The application is the suppression record: reasonable-cause statement, sourced facts, and separate factual support for night or no-knock authority. Conclusory night/no-notice requests without specific facts are vulnerable even if probable cause for the search itself holds.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.35",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-36",
    lawId: "CPL",
    section: "690.36",
    title: "Search warrants; special provisions governing oral applications therefor",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An oral search-warrant application may be communicated to a judge by telephone, radio, or other electronic communication. The applicant must identify himself and the purpose, be sworn, make the required reasonable-cause statement and factual allegations (properly identified others may supply some or all facts directly), and may make the night-execution or no-notice requests where appropriate. The judge must place the applicant and any other information provider under oath, and the oath and all remaining communication must be recorded by voice recording or verbatim stenographic or longhand notes; recordings and stenographic records must be transcribed, certified for accuracy by the judge, and filed with the original within twenty-four hours of issuance, and longhand notes must be subscribed by the judge and filed within twenty-four hours.",
    practiceNotes:
      "Oral warrants live or die on the recording and the twenty-four-hour filing. Demand the recording, transcription, and certification; gaps in the oath or record undermine everything the judge was told.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.36",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-40",
    lawId: "CPL",
    section: "690.40",
    title: "Search warrants; determination of application",
    chapter: "Criminal Procedure Law",
    blackletter:
      "In deciding a search-warrant application the court may examine under oath any person it believes may possess pertinent information, with the examination recorded or summarized on the record. If satisfied there is reasonable cause to believe described CPL 690.10 property may be found at the designated place, premises, vehicle, or person — or that the wanted person may be found at the designated premises for an arrest-entry warrant — the court may grant the application and issue the warrant, and if further satisfied of CPL 690.35(4) grounds it may authorize any-hour execution or entry without notice of authority and purpose. On an oral application, the applicant prepares the warrant under CPL 690.45 and reads it verbatim to the judge.",
    practiceNotes:
      "Reasonable cause is the court's determination on a record that must include any sworn examination. If the judge relied on off-application testimony, check it was recorded or summarized; unrecorded supplementation cannot be reviewed.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-45",
    lawId: "CPL",
    section: "690.45",
    title: "Search warrants; form and content",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A search warrant must contain the issuing court's name and, except for oral-application warrants, the issuing judge's subscription; oral-application warrants must so indicate and state the judge's name and the time and date issuance was directed. It must state the name, department, or classification of the officer addressed; describe the property sought (or the person to be searched for in an arrest-entry warrant); designate or describe the place, premises, or person to be searched by address, ownership, name, or other means essential to identification with certainty; direct execution between 6:00 A.M. and 9:00 P.M. or, where specially determined, authorize any-time execution; where specially determined, authorize entry without notice; direct return of the warrant and seized property to the court without unnecessary delay; and, for arrest-entry warrants, include a copy of the arrest warrant and underlying accusatory instrument.",
    practiceNotes:
      "Facial validity is checklist law: description with certainty, execution-hours direction, and any no-notice authorization must appear on the warrant. A missing certainty description or night authorization is visible without reaching probable cause.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.45",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-50",
    lawId: "CPL",
    section: "690.50",
    title: "Search warrants; execution thereof",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Executing a premises or vehicle warrant, an officer must, except as provided for unoccupied premises or express no-notice authorization, give or make reasonable effort to give notice of authority and purpose to an occupant before entry and show the warrant or a copy on request; if not admitted, the officer may forcibly enter and use necessary non-deadly physical force against resistance, and deadly force only if reasonably believed necessary against use or imminent use of deadly force. No notice is required where the premises or vehicle is or is reasonably believed unoccupied, or the warrant expressly authorizes no-notice entry. For a person search, notice and showing the warrant on request are required, with the same force limits. On seizing property the officer must write and subscribe an itemized receipt naming the issuing court, given to the person searched or to the owner, tenant, or possessor if present, or left in the premises or vehicle if not. The officer must without unnecessary delay return the warrant and property to the court with a subscribed, sworn written inventory; on an arrest-entry arrest, comply with the arrest warrant, file a subscribed sworn statement of arrest and presentment without unnecessary delay, and return the warrant and any seized property with a sworn inventory.",
    practiceNotes:
      "Knock-and-announce, receipt, and sworn inventory are execution requirements whose breach should be documented contemporaneously. Compare the receipt and inventory against what was actually taken and later produced in discovery.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-55",
    lawId: "CPL",
    section: "690.55",
    title: "Search warrants; disposition of seized property",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On receiving property seized under a search warrant, the court must either retain it in court custody pending further disposition under this section or other law, or direct that it be held by the warrant applicant, the executing officer, or their governmental or official agency or department, on condition it be returned to the court or delivered to another court on court order. A local criminal court retaining custody must, on request of another criminal court where a related criminal action is pending, cause the property to be delivered there.",
    practiceNotes:
      "Seized property remains court-controlled even when police physically hold it. Motions for return or inspection should be directed through the issuing court's custody authority, not treated as a police property-clerk request.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.55",
    practice: ["criminal"],
  },
  {
    id: "cpl-690-60",
    lawId: "CPL",
    section: "690.60",
    title: "Search warrants; covered platforms",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Operators of covered platforms — public or semi-public websites, online services, applications, or mobile applications used by covered minors (users determined by commercially reasonable age verification to be under eighteen) in New York that allow public or semi-public profiles and user-created or user-posted viewable content — must provide a streamlined, continuously available process for law enforcement agencies to contact the platform. Except as otherwise provided by law, the operator must comply with a duly executed search warrant within seventy-two hours of receipt where the warrant is provided by a law enforcement agency, its subject is information associated with a user's account, and the information is controlled by a user or the operator. A court may reasonably extend that time on written finding of good cause and that extension would not cause an adverse result (danger to life or physical safety, flight, destruction or tampering with evidence, witness intimidation, or serious jeopardy to an investigation). The section does not apply to platforms with fewer than one million discrete monthly users, and the Attorney General may sue to enjoin violations and obtain restitution, disgorgement, damages, and civil penalties up to five thousand dollars per violation.",
    practiceNotes:
      "This is a compliance-deadline statute, not a new probable-cause standard: seventy-two hours, court extension only on written good-cause and no-adverse-result findings, and a one-million-monthly-user floor. Defense use is timing and scope of what was produced versus what the warrant described.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/690.60",
    practice: ["criminal"],
  },
  {
    id: "pen-15-20",
    lawId: "PEN",
    section: "15.20",
    title: "Effect of ignorance or mistake upon liability",
    chapter: "Penal Law",
    blackletter:
      "A mistaken belief of fact does not relieve a person of criminal liability unless the mistake negatives the culpable mental state required for the offense, a related statute expressly makes the mistake a defense or exemption, or the mistake is of a kind that supports a justification defense under Article 35. A mistaken belief that conduct is not an offense as a matter of law does not relieve liability unless it is founded on an official statement of law in a statute or other enactment, an administrative order or grant of permission, a state or federal judicial decision, or an official interpretation by a public servant, agency, or body charged with administering, enforcing, or interpreting the law. Despite the word knowingly, knowledge of a child's age is not an element of an offense where age is an element, and ignorance or mistaken belief about age is not a defense unless expressly provided; likewise knowledge of the aggregate weight of a controlled substance or marihuana is not an element where weight is an element, and ignorance or mistake about weight is not a defense.",
    practiceNotes:
      "Frame mistake of fact as negating a specific mental-state element, not as a freestanding excuse. Age and drug-weight mistakes are statutorily closed doors unless the charged statute expressly opens them.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/15.20",
    practice: ["criminal"],
  },
  {
    id: "pen-15-25",
    lawId: "PEN",
    section: "15.25",
    title: "Effect of intoxication upon liability",
    chapter: "Penal Law",
    blackletter:
      "Intoxication is not, as such, a defense to a criminal charge. In a prosecution for an offense, the defendant may offer evidence of the defendant's intoxication whenever it is relevant to negative an element of the crime charged.",
    practiceNotes:
      "Never plead intoxication as a standalone defense: tie the evidence to a named element it could negative, usually intent or knowledge. Check Penal Law 15.05(3) before using it against recklessness, where unawareness solely from voluntary intoxication still counts as acting recklessly.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/15.25",
    practice: ["criminal"],
  },
  {
    id: "pen-20-00",
    lawId: "PEN",
    section: "20.00",
    title: "Criminal liability for conduct of another",
    chapter: "Penal Law",
    blackletter:
      "When one person engages in conduct that constitutes an offense, another person is criminally liable for that conduct when, acting with the mental culpability required for the offense, that person solicits, requests, commands, importunes, or intentionally aids the first person to engage in the conduct. This is New York's accomplice-liability rule.",
    practiceNotes:
      "Mere presence is not enough on the text: the People need solicitation, request, command, importuning, or intentional aid, plus the culpable mental state for the underlying offense. Attack each prong separately, especially shared intent.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/20.00",
    practice: ["criminal"],
  },
  {
    id: "pen-30-00",
    lawId: "PEN",
    section: "30.00",
    title: "Infancy",
    chapter: "Penal Law",
    blackletter:
      "Except as provided in subdivisions two and three, a person less than eighteen years old is not criminally responsible for conduct. A person thirteen, fourteen, or fifteen is criminally responsible for acts constituting murder in the second degree under Penal Law 125.25(1) and (2), and under 125.25(3) where the underlying crime is one for which the person is criminally responsible, or for conduct as a sexually motivated felony where authorized; a person fourteen or fifteen is also criminally responsible for specified serious offenses. A seventeen-year-old is criminally responsible for acts constituting a felony, a traffic infraction, a violation, and specified misdemeanors. Lack of criminal responsibility by reason of infancy is a defense in any prosecution for an offense.",
    practiceNotes:
      "Age at the conduct, not at arrest or indictment, controls the analysis. Infancy is an ordinary defense, not an affirmative defense; check the subdivision-two and subdivision-three exceptions before conceding criminal responsibility for a teenager.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/30.00",
    practice: ["criminal"],
  },
  {
    id: "pen-35-00",
    lawId: "PEN",
    section: "35.00",
    title: "Justification; a defense",
    chapter: "Penal Law",
    blackletter:
      "In any prosecution for an offense, justification, as defined in Penal Law sections 35.05 through 35.30, is a defense.",
    practiceNotes:
      "Justification is an ordinary defense, not an affirmative defense: the defendant does not carry the burden of proving it. Anchor every justification claim to a specific section in the 35.05 through 35.30 range rather than to a general claim of self-defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/35.00",
    practice: ["criminal"],
  },
  {
    id: "pen-35-10",
    lawId: "PEN",
    section: "35.10",
    title: "Justification; use of physical force generally",
    chapter: "Penal Law",
    blackletter:
      "Use of physical force that would otherwise constitute an offense is justifiable and not criminal in specified circumstances, including: a parent, guardian, or person entrusted with care and supervision of a person under twenty-one or an incompetent person, and a teacher or person entrusted for a special purpose, may use non-deadly physical force reasonably believed necessary to maintain discipline or promote welfare; a warden or authorized correctional official may use force authorized by the Correction Law to maintain order and discipline; a person responsible for order in a common carrier may use force reasonably believed necessary to maintain order, and deadly force only to prevent death or serious physical injury; a person who reasonably believes another is about to commit suicide or inflict serious physical injury on himself may use force reasonably believed necessary to thwart that result; a duly licensed physician, or a person acting under a physician's direction, may use force to administer recognized treatment; and a person may use force under the ensuing Article 35 provisions in self-defense or defense of a third person, defense of premises, to prevent larceny or criminal mischief to property, or to effect an arrest or prevent escape from custody. Authorization to use deadly force in one provision is not negated or qualified by another provision.",
    practiceNotes:
      "This is the map section for Article 35: identify which numbered circumstance the actor falls in before arguing reasonableness. Parent/teacher discipline authority expressly excludes deadly physical force.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/35.10",
    practice: ["criminal"],
  },
  {
    id: "pen-35-15",
    lawId: "PEN",
    section: "35.15",
    title: "Justification; use of physical force in defense of a person",
    chapter: "Penal Law",
    blackletter:
      "A person may use physical force on another when and to the extent the person reasonably believes it necessary to defend himself, herself, or a third person from what he or she reasonably believes is the use or imminent use of unlawful physical force, unless the other's conduct was provoked by the actor with intent to cause physical injury, the actor was the initial aggressor (subject to a withdrawal-and-communication exception if the other persists), or the force is the product of combat by agreement not specifically authorized by law. Deadly physical force is allowed only if the actor reasonably believes the other is using or about to use deadly physical force — and even then not if the actor knows he or she can retreat with complete personal safety to oneself and others, except there is no duty to retreat in the actor's dwelling if not the initial aggressor, or for a police or peace officer or a person assisting one at the officer's direction under Penal Law 35.30 — or reasonably believes the other is committing or attempting kidnapping, forcible rape, forcible aggravated sexual abuse, a former Penal Law 130.50 crime by force, or robbery, or is committing or attempting a burglary where deadly force is authorized by Penal Law 35.20(3).",
    practiceNotes:
      "Self-defense in New York is a reasonable-belief test with three statutory bars: provocation with intent to injure, initial aggressor, and combat by agreement. For deadly force, always litigate retreat knowledge and the dwelling exception on the actual facts.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/35.15",
    practice: ["criminal"],
  },
  {
    id: "pen-35-20",
    lawId: "PEN",
    section: "35.20",
    title: "Justification; use of physical force in defense of premises and in defense of a person in the course of burglary",
    chapter: "Penal Law",
    blackletter:
      "Any person may use physical force when he or she reasonably believes it necessary to prevent or terminate what he or she reasonably believes is a crime involving damage to premises, using any degree of force other than deadly physical force reasonably believed necessary, and deadly force only if reasonably believed necessary to prevent or terminate arson. A person in possession or control of premises, or licensed or privileged to be there, may use non-deadly force reasonably believed necessary to prevent or terminate a criminal trespass, and deadly force to prevent or terminate arson or in the course of a burglary or attempted burglary as prescribed in subdivision three. A person in possession or control of, or licensed or privileged to be in, a dwelling or occupied building who reasonably believes another is committing or attempting a burglary of it may use deadly physical force when reasonably believed necessary to prevent or terminate the burglary.",
    practiceNotes:
      "Deadly force for property alone is narrow: arson, or burglary of a dwelling or occupied building by a person in possession, control, or licensed or privileged to be there. Criminal trespass by itself supports only non-deadly force.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/35.20",
    practice: ["criminal"],
  },
  {
    id: "pen-35-30",
    lawId: "PEN",
    section: "35.30",
    title: "Justification; use of physical force in making an arrest or in preventing an escape",
    chapter: "Penal Law",
    blackletter:
      "A police or peace officer effecting or attempting an arrest, or preventing or attempting to prevent an escape from custody, of a person the officer reasonably believes committed an offense may use physical force when and to the extent reasonably believed necessary to effect the arrest, prevent the escape, or defend the officer or a third person from reasonably believed use or imminent use of physical force. Deadly physical force may be used only when the officer reasonably believes the offense was a felony or attempted felony involving use, attempted use, or threatened imminent use of physical force against a person, or kidnapping, arson, escape in the first degree, burglary in the first degree, or an attempt at such a crime; or the offense committed or attempted was a felony and the person, in resisting arrest or attempting escape, is armed with a firearm or deadly weapon; or deadly force is necessary to defend the officer or another from reasonably believed use or imminent use of deadly physical force. Justified deadly force under the first two categories does not justify reckless conduct amounting to an offense against innocent persons not being arrested or retained. A person directed by an officer to assist may use non-deadly force reasonably believed necessary to carry out the direction, and a private person acting on his or her own account may use non-deadly force reasonably believed necessary to effect an arrest.",
    practiceNotes:
      "For officer force, separate the arrest/escape justification from the three deadly-force gates, and remember the innocent-person recklessness carve-out. Private-person arrest force under this section is non-deadly only.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/35.30",
    practice: ["criminal"],
  },
  {
    id: "pen-40-00",
    lawId: "PEN",
    section: "40.00",
    title: "Duress",
    chapter: "Penal Law",
    blackletter:
      "It is an affirmative defense that the defendant engaged in the proscribed conduct because he was coerced to do so by the use or threatened imminent use of unlawful physical force upon him or a third person, which force or threatened force a person of reasonable firmness in his situation would have been unable to resist. Duress is not available when a person intentionally or recklessly places himself in a situation in which it is probable he will be subjected to duress.",
    practiceNotes:
      "Duress is an affirmative defense the defendant must establish, and it requires imminent unlawful physical force, not economic or future threats. The self-placement bar in subdivision two is often where the defense is lost.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/40.00",
    practice: ["criminal"],
  },
  {
    id: "pen-40-05",
    lawId: "PEN",
    section: "40.05",
    title: "Entrapment",
    chapter: "Penal Law",
    blackletter:
      "It is an affirmative defense that the defendant engaged in the proscribed conduct because he was induced or encouraged to do so by a public servant, or a person acting in cooperation with a public servant, seeking to obtain evidence against him for criminal prosecution, and the methods used created a substantial risk that the offense would be committed by a person not otherwise disposed to commit it. Inducement or encouragement means active inducement or encouragement; conduct merely affording an opportunity to commit an offense is not entrapment.",
    practiceNotes:
      "Two elements to build with evidence: active inducement by or for a public servant, and methods creating a substantial risk for a person not otherwise disposed. Mere opportunity, including an undercover offer, is statutorily not entrapment.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/40.05",
    practice: ["criminal"],
  },
  {
    id: "pen-40-15",
    lawId: "PEN",
    section: "40.15",
    title: "Mental disease or defect",
    chapter: "Penal Law",
    blackletter:
      "It is an affirmative defense that when the defendant engaged in the proscribed conduct, he lacked criminal responsibility by reason of mental disease or defect. That means at the time of the conduct, as a result of mental disease or defect, he lacked substantial capacity to know or appreciate either the nature and consequences of the conduct or that the conduct was wrong.",
    practiceNotes:
      "New York's test is cognitive and disjunctive: substantial capacity to know or appreciate nature and consequences, or wrongfulness. It is an affirmative defense, and psychiatric-evidence notice and post-verdict examination/commitment procedures live outside this section, so check CPL 250.10 and CPL 330.20 before promising an outcome.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/40.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-05",
    lawId: "CPL",
    section: "700.05",
    title: "Eavesdropping and video surveillance warrants; definitions of terms",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Article 700 defines its terms. Eavesdropping means wiretapping, mechanical overhearing of conversation, or intercepting or accessing an electronic communication as defined in Penal Law 250.00, but excludes a pen register or trap and trace device authorized under CPL Article 705. An eavesdropping warrant is a justice's order authorizing or approving eavesdropping, and a video surveillance warrant likewise authorizes video surveillance: intentional visual observation by law enforcement through a television camera or similar electronic transmitting device, recorded or not, without consent and in circumstances infringing a reasonable expectation of privacy. Intercepted communication covers telephonic or telegraphic communications intentionally overheard or recorded by a non-party without sender or receiver consent, conversations intentionally overheard or recorded without at least one party's consent by someone not present, and electronic communications intentionally intercepted or accessed; contents includes party identity and the existence, substance, purport, or meaning of the communication. Justice generally means an appellate division justice, supreme court justice, or county court judge where the warrant is to be executed, with a vehicle-communications variant allowing statewide execution. Applicant means a district attorney or the attorney general (or the authorized deputy for the organized crime task force, or a designee during actual absence or disability). Exigent circumstances are conditions requiring secrecy where alerting surveillance subjects would reasonably likely thwart a continuing investigation. Designated offense is a closed statutory list: conspiracy or felony attempt toward listed offenses, enumerated violent, sex, burglary, arson, larceny, fraud, robbery, forgery, weapons, drug, gambling, bribery, usury, witness/juror bribery, promoting prostitution, riot, eavesdropping, cigarette-tax, scheme-to-defraud, money-laundering, stalking, terrorism, false-report/bomb, identity-theft, and other specifically listed felonies.",
    practiceNotes:
      "First suppression check is the designated-offense list: if the target offense is not enumerated in subdivision 8, Article 700 never authorized the interception. Also test who applied (only a district attorney or attorney general line applicant) and which justice could issue for the place or vehicle involved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.05",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-10",
    lawId: "CPL",
    section: "700.10",
    title: "Eavesdropping and video surveillance warrants; in general",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Under the circumstances Article 700 prescribes, a justice may issue an eavesdropping or video surveillance warrant on the ex parte application of an applicant authorized by law to investigate, prosecute, or participate in prosecuting the particular designated offense that is the subject of the application. No warrant may authorize interception or video surveillance longer than necessary to achieve its objective, and in no event longer than thirty days. The thirty-day period begins on the effective date designated in the warrant, which may be no later than ten days after the warrant is issued.",
    practiceNotes:
      "Calendar both clocks: the effective date must fall within ten days of issuance, and authorization ends at thirty days from that date or sooner if the objective was achieved. Interceptions outside that window are unauthorized.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-15",
    lawId: "CPL",
    section: "700.15",
    title: "Eavesdropping and video surveillance warrants; when issuable",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An eavesdropping or video surveillance warrant may issue only on an appropriate application conforming to Article 700, and only with probable cause to believe a particularly described person is committing, has committed, or is about to commit a particular designated offense; probable cause to believe particular communications (or, for video, particular observations) concerning that offense will be obtained; a showing that normal investigative procedures have been tried and failed, reasonably appear unlikely to succeed if tried, or are too dangerous to employ; and probable cause to believe the facilities or place to be intercepted or surveilled are being or are about to be used in connection with the offense, or are leased to, listed in the name of, or commonly used by that person.",
    practiceNotes:
      "The necessity showing is the usual battleground: boilerplate claims that normal techniques would fail, without case-specific facts, attack the warrant's foundation. Each of the five showings is mandatory, so test them one by one against the application.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-20",
    lawId: "CPL",
    section: "700.20",
    title: "Eavesdropping and video surveillance warrants; application",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An ex parte application must be in writing (except the emergency oral route in CPL 700.21), subscribed and sworn to by the applicant, and must contain the applicant's identity and authority; a full and complete statement of facts justifying the warrant, including probable cause of a particular designated offense, a particular description of the facilities or place, a particular description of the type of communications or observations sought, and the identity, if known, of the person committing the offense whose communications are to be intercepted or who is the surveillance subject; a statement that the communications or observations are not otherwise legally privileged; a full and complete statement that normal investigative procedures failed, reasonably appear unlikely to succeed, or are too dangerous; the period for which authorization is required, plus facts showing additional same-type communications will occur if authorization should not end at the first described communication; and a full and complete statement of all previous known applications involving the same persons, facilities, or places and the action taken on each. Facts may rest on personal knowledge or information and belief; informant-sourced facts require disclosed or described sources, facts establishing informant or information reliability, and the basis of the informant's knowledge so far as possible. Supporting affidavits from others may accompany the application.",
    practiceNotes:
      "Omissions are suppression ammunition: undisclosed prior applications for the same person or facility, a missing privilege statement, or thin informant-reliability facts each break a mandatory application element. Demand the full application under CPL 700.70 and audit it paragraph by paragraph.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-21",
    lawId: "CPL",
    section: "700.21",
    title: "Temporary authorization for eavesdropping or video surveillance in emergency situations",
    chapter: "Criminal Procedure Law",
    blackletter:
      "In an emergency where imminent danger of death or serious physical injury exists and preparing a written application is impractical without risking that death or injury, the application need not be in writing and may be communicated to a justice by telephone, radio, or other electronic means. The applicant must identify himself and the purpose after being sworn, and the oral application must meet CPL 700.20's requirements with the same factual allegations. The justice must place the applicant and any supporting person under oath and record the oaths and remaining communication by voice recording or verbatim stenographic or longhand notes; recordings or stenographic records must be transcribed, certified accurate, and filed with the original within twenty-four hours of warrant issuance, and longhand notes subscribed and filed within the same period. If the court finds an emergency and CPL 700.15 satisfied, it may issue a temporary warrant for no more than twenty-four hours, executed as Article 700 prescribes; that period may not be extended and a temporary warrant may not be renewed except by written application conforming to the article.",
    practiceNotes:
      "Emergency oral warrants live or die on the recording and the 24-hour filing: subpoena the transcription certification and filing stamp, and check that interception stopped at twenty-four hours unless a full written warrant followed.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.21",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-25",
    lawId: "CPL",
    section: "700.25",
    title: "Eavesdropping warrants; determination of application",
    chapter: "Criminal Procedure Law",
    blackletter:
      "If the application conforms to CPL 700.20, the justice may require additional testimony or documentary evidence and may examine any person under oath to determine whether grounds exist under CPL 700.15; any such examination must be recorded or summarized in writing. If the justice determines on the facts submitted that grounds exist, the justice may grant the application and issue an eavesdropping warrant under CPL 700.30. If the application does not conform to CPL 700.20, or the justice is not satisfied grounds exist, the application must be denied.",
    practiceNotes:
      "Ask whether the justice took sworn examination beyond the papers: it must be recorded or summarized in writing, and that record is part of what the defense can test. A nonconforming application left the justice no discretion but denial.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.25",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-30",
    lawId: "CPL",
    section: "700.30",
    title: "Eavesdropping and video surveillance warrants; form and content",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The warrant must contain the applicant's name, issuance date, and the issuing justice's subscription and title; the identity, if known, of the person whose communications are to be intercepted or who is the surveillance subject; the nature and location of the facilities or place covered; a particular description of the type of communications or observations sought and the particular designated offense; the law enforcement agency authorized to intercept or surveil; the authorized period, including whether interception automatically terminates when the described communication or observation is first obtained; a provision that authorization be executed as soon as practicable, conducted to minimize interception of communications or observations not otherwise subject to Article 700, and terminated on attainment of the objective or in any event in thirty days; express authorization for secret entry on private premises to install a device, if necessary; and optionally a direction that wire or electronic communication service providers furnish information, facilities, or technical assistance unobtrusively with minimum interference, though providers may not be directed to perform the intercept or use their premises for it.",
    practiceNotes:
      "Minimization is written into the warrant itself: compare the minimization logs against the warrant's described communications and designated offense. Secret entry needs express authorization in the warrant, and a provider ordered to perform the intercept itself exceeds this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-35",
    lawId: "CPL",
    section: "700.35",
    title: "Eavesdropping and video surveillance warrants; manner and time of execution",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The warrant must be executed according to its terms by a law enforcement officer who is a member of the agency the warrant authorizes. When authorization terminates, eavesdropping or video surveillance must cease and any installed device must as soon as practicable be removed or permanently inactivated by a justice-approved means; entry on private premises for removal or inactivation is deemed authorized by the warrant. Intercepted contents or observations must, if possible, be recorded on tape, wire, or a comparable device in a way protecting the recording from editing or other alterations. If an intercepted communication is in code or a foreign language and an expert cannot reasonably be obtained during interception, minimization may be accomplished as soon as practicable afterward where the warrant so authorizes in the manner it specifies. A service provider's good-faith reliance on a court order's validity is a complete defense to civil or criminal actions based solely on failure to comply with Article 700.",
    practiceNotes:
      "Execution defects to hunt: interceptors outside the authorized agency, devices left live after termination, unprotected or edited recordings, and post-hoc minimization of foreign-language calls without warrant authorization. The recording-integrity requirement supports demanding originals, not summaries.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.35",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-40",
    lawId: "CPL",
    section: "700.40",
    title: "Eavesdropping and video surveillance warrants; order of extension",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Before a warrant expires, the applicant may apply to the issuing justice, or another justice if the issuing justice is unavailable, for an extension order no longer than the justice deems necessary and in no event longer than thirty days. The extension application must conform in all respects to CPL 700.20 and additionally state the results obtained so far from the interception or a reasonable explanation of the failure to obtain results. CPL 700.15 and 700.25 govern determination of the application, the extension order must conform to CPL 700.30, and CPL 700.35 governs its execution.",
    practiceNotes:
      "Extensions are fresh warrants, not rubber stamps: each needs its own necessity and probable-cause showing plus a results statement. An extension sought after expiration, or one silent on results obtained, is vulnerable.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-50",
    lawId: "CPL",
    section: "700.50",
    title: "Eavesdropping and video surveillance warrants; progress reports and notice",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A warrant may require progress reports to the issuing justice, at intervals the justice sets, showing progress toward the authorized objective and the need for continued surveillance. Immediately on expiration of the warrant period, recordings must be made available to the issuing justice and sealed under the justice's directions. Within a reasonable time and no later than ninety days after termination of the warrant or expiration of an extension, written notice of the fact and date of issuance, the authorized period, and whether communications were or were not intercepted (or observations made) must be served on the person named in the warrant and such other parties or subjects as the justice in discretion determines is in the interest of justice, by service reasonably calculated to give notice in the manner the justice prescribes; on motion by a person served, the justice may make portions of the intercepted communications, applications, and warrants available for inspection in the interest of justice. On a showing of exigent circumstances, service of that notice may be postponed by court order for a reasonable period, renewable on a new showing.",
    practiceNotes:
      "Two defense clocks run from termination: immediate sealing of recordings with the issuing justice, and written notice within ninety days unless exigent-circumstances postponement was ordered. Late sealing and missing notice are classic suppression issues; calendar both from the termination date.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-55",
    lawId: "CPL",
    section: "700.55",
    title: "Eavesdropping and video surveillance warrants; custody of warrants, applications and recordings",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Applications and warrants under Article 700 are sealed by the justice. The warrant with a copy of the application papers is delivered to and retained by the applicant as authority for the surveillance; a copy of the warrant with all original application papers is retained by the issuing justice, and on denial a copy of the application papers is retained by the denying justice. Applications and warrants may be disclosed only on a showing of good cause before a court, may not be destroyed except on order of the issuing or denying justice, and in any event must be kept for ten years. Recordings are kept wherever the justice orders, may not be destroyed except on the issuing justice's order, and must be kept ten years; duplicate recordings may be made for use or disclosure under CPL 700.65 subdivisions one and two for investigations.",
    practiceNotes:
      "The ten-year retention and good-cause disclosure rules protect the suppression record: if papers or recordings were destroyed early or disclosed without a court showing, document it. Duplicates are allowed only for the investigation uses CPL 700.65 permits.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.55",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-60",
    lawId: "CPL",
    section: "700.60",
    title: "Eavesdropping warrants; reports to the administrative office of the United States courts",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Within thirty days after termination of an eavesdropping warrant or expiration of an extension order, the issuing or denying justice must submit to the administrative office of the United States courts the report federal law requires. In January of each year, the attorney general and each district attorney must likewise submit the federally required report to that office.",
    practiceNotes:
      "These federal reporting duties rarely decide suppression, but the reports can corroborate warrant dates, durations, and outcomes when the sealed papers are disputed. Note the section covers eavesdropping warrants and does not mention video surveillance.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-65",
    lawId: "CPL",
    section: "700.65",
    title: "Eavesdropping and video surveillance warrants; disclosure and use of information; order of amendment",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A law enforcement officer who lawfully obtained knowledge of intercepted contents, surveillance, or derivative evidence may disclose it to another law enforcement officer, and may use it, to the extent appropriate to proper performance of official duties. A person who received such information by authorized means may disclose it while testifying under oath in a criminal proceeding, grand jury proceeding, or CPLR Article 13-A or 13-B action, provided the CPL 700.50 seal is present or its absence satisfactorily explained as a prerequisite to use or disclosure, and a criminal court's exclusion or suppression order binds in the civil forfeiture actions. If, during authorized interception, officers intercept a communication or observation not otherwise sought that evidences any crime, its contents and derivative evidence may be disclosed and used among law enforcement, and may be used in testimony only when a justice amends the warrant to include it; the applicant must apply as soon as practicable by notifying the court, and during continuing surveillance within ten days after probable cause of an unnamed crime exists or when applying for an extension, whichever is earlier. The justice may grant amendment on finding the contents were otherwise intercepted in accordance with Article 700.",
    practiceNotes:
      "Other-crime intercepts are the trap: without a timely amendment order, that evidence cannot be used in testimony. Check the ten-day notice clock from when probable cause of the unnamed crime arose, and always verify the seal or its explained absence before any use.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.65",
    practice: ["criminal"],
  },
  {
    id: "cpl-700-70",
    lawId: "CPL",
    section: "700.70",
    title: "Eavesdropping warrants; notice before use of evidence",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Intercepted contents or derivative evidence may not be received in evidence or otherwise disclosed at a defendant's trial unless the People, within fifteen days after arraignment and before trial commences, furnish the defendant a copy of the eavesdropping warrant and accompanying application under which interception was authorized or approved. The trial court may extend that fifteen-day period on good cause shown if it finds the defendant will not be prejudiced by the delay in receiving the papers.",
    practiceNotes:
      "This is the defense's entitlement to the warrant and application: count fifteen days from arraignment, and if the People were late, force them to show good cause and no prejudice on the record before any intercepted evidence is used.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/700.70",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-15",
    lawId: "CPL",
    section: "450.15",
    title: "Appeal by defendant to intermediate appellate court; in what cases authorized by permission",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Where a defendant's appeal is not authorized as of right under CPL 450.10, the defendant may appeal to an intermediate appellate court only with a certificate granting leave to appeal issued under CPL 460.15, and only from: an order denying a CPL 440.10 motion to vacate a judgment other than one including a sentence of death; an order denying a defendant's CPL 440.20 motion to set aside a sentence other than one of death; or a sentence not otherwise appealable as of right under CPL 450.10(1) or (2).",
    practiceNotes:
      "Denied 440.10/440.20 motions are permission appeals, not appeals as of right: the leave application under CPL 460.15, made within the CPL 460.10(4) window, is the gate. Frame the application around a question of law or a clear abuse of discretion, because leave is discretionary.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-20",
    lawId: "CPL",
    section: "450.20",
    title: "Appeal by people to intermediate appellate court; in what cases authorized",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The People may appeal as of right to an intermediate appellate court only from enumerated sentences and orders: dismissal of an accusatory instrument or count under CPL 170.30, 170.50, or 210.20, or termination of a prosecution under CPL 180.85(4); reduction of indictment counts or dismissal with direction to file a prosecutor's information under CPL 210.20(1-a); an order setting aside a verdict and dismissing under CPL 290.10(1)(b) or 360.40; an order setting aside a verdict under CPL 330.30 or 370.10; a non-death sentence as prescribed in CPL 450.30(2)-(3); an order vacating a judgment under CPL 440.10 or setting aside a sentence under CPL 440.20 (other than death); denial of the People's CPL 440.40 motion to set aside a non-death sentence; a pretrial order suppressing evidence under CPL 710.20, provided the People file the CPL 450.50 statement; an order setting aside or modifying a forfeiture verdict under Penal Law 460.30; an order under CPL 400.27(12)(e) on intellectual disability in a capital case; an order granting forensic DNA testing under CPL 440.30(1-a); and the portion of an order dismissing an instrument or counts as a discovery sanction under CPL 245.80(2) for failure to comply with a CPL Article 245 discovery order.",
    practiceNotes:
      "The People's appeal right is purely statutory and closed-ended: an order not on this list is not appealable by the People, however wrong it seems. Defense counsel should check the cited subdivision first, and for suppression appeals confirm the CPL 450.50 statement was filed.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-30",
    lawId: "CPL",
    section: "450.30",
    title: "Appeal from sentence",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant's sentence appeal under CPL 450.10(2) may rest on the sentence being invalid as a matter of law or harsh or excessive. Invalid as a matter of law includes unauthorized terms, a sentence based on an erroneous determination of a prior valid conviction, and a resentence after probation or conditional-discharge revocation based on an improper revocation. A sentence appeal by permission under CPL 450.15(3) may rest only on harshness or excessiveness. The People's sentence appeal under CPL 450.20(4) may rest only on invalidity as a matter of law. An appeal from a sentence means the original sentence or a resentence after the original is vacated; the judgment is the conviction plus the original sentence only, so if resentencing occurs more than thirty days after the original sentence, a defendant who never filed a notice of appeal from the judgment may appeal only the resentence. If the People's successful sentence appeal produces a more severe resentence, a defendant who had not appealed the judgment may still appeal the conviction by filing and serving a notice of appeal or affidavit of errors within thirty days after the resentence, even if the CPL 460.10 period expired; only the conviction is reviewable on that appeal, and any challenge to the resentence needs a separate appeal.",
    practiceNotes:
      "Do not let a resentencing lull the defense past the judgment-appeal deadline: more than thirty days out, the conviction itself becomes unappealable absent the People's-appeal revival in subdivision 4. The People can never appeal a lawful sentence merely as too lenient.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-40",
    lawId: "CPL",
    section: "450.40",
    title: "Appeal by people from trial order of dismissal",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The People's appeal from a trial order of dismissal under CPL 450.20(2) may be based, as CPL 290.10 indicates, on either of two grounds: the trial evidence was legally sufficient to support the dismissed count or counts, or the evidence would have been legally sufficient had the court not erroneously excluded admissible evidence offered by the People. On the second ground, if the appellate court finds the offered evidence was improperly excluded and the People made an offer of proof under CPL 290.10(3), the appellate court must treat the excluded matter, as summarized in the offer of proof, as part of the People's case in deciding legal sufficiency.",
    practiceNotes:
      "For the People, the offer of proof is everything on an erroneous-exclusion appeal: no CPL 290.10(3) offer, no credit for the excluded evidence. For the defense, attack both the exclusion ruling and the sufficiency of the offer-of-proof summary.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-50",
    lawId: "CPL",
    section: "450.50",
    title: "Appeal by people from order suppressing evidence; filing of statement in appellate court",
    chapter: "Criminal Procedure Law",
    blackletter:
      "To appeal a suppression order under CPL 450.20(8), the People must file in the appellate court, in addition to a notice of appeal or affidavit of errors, a statement asserting that losing the suppressed evidence has rendered the sum of the proof available on a filed criminal charge either insufficient as a matter of law, or so weak in its entirety that any reasonable possibility of prosecuting the charge to a conviction has been effectively destroyed. Taking such an appeal bars prosecution of the accusatory instrument involving the suppressed evidence unless and until the suppression order is reversed on appeal and vacated.",
    practiceNotes:
      "The CPL 450.50 statement is a jurisdictional-style filing, not boilerplate: without it the People's suppression appeal fails, and with it the prosecution is frozen until reversal. Defense counsel should verify the statement was actually filed in the appellate court.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-55",
    lawId: "CPL",
    section: "450.55",
    title: "Appeal by people from order reducing a count of an indictment or directing the filing of a prosecutor's information",
    chapter: "Criminal Procedure Law",
    blackletter:
      "In taking an appeal under CPL 450.20(1-a) from an order reducing an indictment count or directing the filing of a prosecutor's information, the People file a notice of appeal. On either party's request, the hearing and determination of the appeal must be conducted expeditiously, under rules the chief administrator of the courts adopts, with the advice and consent of the administrative board of the courts, for expeditious briefing, hearing, and determination.",
    practiceNotes:
      "Either side can force expedition of a count-reduction appeal. Defense counsel should be ready to brief on a compressed schedule and consider whether expedition helps or hurts the client before requesting it.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.55",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-60",
    lawId: "CPL",
    section: "450.60",
    title: "Appeal to intermediate appellate court; to what court taken",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Appeals authorized by CPL 450.10 and 450.20 go to these intermediate appellate courts: from supreme court, to the appellate division of the department where the judgment, sentence, or order was entered; from county court, likewise to the appellate division of that department; from a local criminal court outside New York City, to the county court of that county, unless the appellate division of the second, third, or fourth department has established an appellate term and directed such appeals (or a classification of them) there instead; and from New York City criminal court, to the appellate division, first department if entered in New York or Bronx county and second department if entered in Kings, Queens, or Richmond county, unless that department's appellate term has been directed to take all such appeals.",
    practiceNotes:
      "Filing in the wrong intermediate court wastes the jurisdictional clock. Broome County supreme and county court appeals go to the Third Department; local-court appeals outside the city ordinarily start in county court unless an appellate term direction applies.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-70",
    lawId: "CPL",
    section: "450.70",
    title: "Appeal by defendant directly to court of appeals; in what cases authorized",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant may appeal directly to the court of appeals as of right only from superior-court judgments and orders in capital cases: a judgment including a sentence of death; an order denying a CPL 440.10 motion to vacate a judgment including a sentence of death; an order denying a CPL 440.20 motion to set aside a sentence of death; and an order denying a motion under CPL 400.27(11)(d) to set aside a sentence of death.",
    practiceNotes:
      "Direct Court of Appeals review as of right is death-sentence only. Every non-capital defendant reaches the Court of Appeals, if at all, by leave under CPL 450.90 and 460.20 after the intermediate appeal.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.70",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-80",
    lawId: "CPL",
    section: "450.80",
    title: "Appeal by people directly to court of appeals; in what cases authorized",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The People may appeal directly to the court of appeals as of right only from superior-court orders in capital cases: an order under CPL 440.10 vacating a judgment including a sentence of death; an order under CPL 440.20 setting aside a sentence of death; an order under CPL 400.27(11)(d) setting aside a sentence of death; and an order under CPL 400.27(12) setting aside a sentence of death.",
    practiceNotes:
      "Like the defense side, the People's direct appeal as of right exists only where a death sentence was vacated or set aside. Other adverse intermediate orders need leave under CPL 450.90.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.80",
    practice: ["criminal"],
  },
  {
    id: "cpl-450-90",
    lawId: "CPL",
    section: "450.90",
    title: "Appeal to court of appeals from order of intermediate appellate court; in what cases authorized",
    chapter: "Criminal Procedure Law",
    blackletter:
      "With a certificate granting leave to appeal under CPL 460.20, either the defendant or the people may appeal to the court of appeals from any adverse or partially adverse order of an intermediate appellate court entered on an appeal taken under CPL 450.10, 450.15, or 450.20; from an order granting or denying a motion to set aside an intermediate appellate court's order for ineffective assistance or wrongful deprivation of appellate counsel (a coram nobis application); or from an adverse or partially adverse intermediate order on an appeal from an order under CPL 440.46 or 440.47. An intermediate order is adverse to the appellant below when it affirms, adverse to the respondent below when it reverses, and partially adverse to each party when it modifies. An appeal from an intermediate order reversing or modifying a criminal court's judgment, sentence, or order lies only if the court of appeals determines the reversal or modification was on the law alone, or on the law and facts that but for the legal determination would not have led to reversal or modification, or if the appeal contends the corrective action taken or directed by the intermediate court, as CPL 470.10 defines it, was illegal.",
    practiceNotes:
      "Leave under CPL 460.20 is the only door for non-capital cases, and subdivision 2 narrows it further when the Appellate Division reversed or modified: pure fact-based or discretionary reversals are effectively unreviewable. Preserve questions of law below or there is nothing for the Court of Appeals to grant leave on.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/450.90",
    practice: ["criminal"],
  },
  {
    id: "cpl-460-10",
    lawId: "CPL",
    section: "460.10",
    title: "Appeal; how taken",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An appeal as of right to an intermediate appellate court or directly to the court of appeals is taken by filing a written notice of appeal in duplicate with the clerk of the criminal court within thirty days after imposition of sentence or, for an order not included in a judgment, within thirty days after service of a copy of the order on the appealing party, designating the appellate court. A defendant-appellant must serve a copy on the district attorney of the county embracing the criminal court within the same thirty days (on a direct court of appeals appeal the district attorney must immediately notify the defendant's custodian); the People must serve the defendant or the attorney who last appeared for the defendant. Filing and service as prescribed deems the appeal taken, and the clerk endorses the filing date and transmits the duplicate to the appellate court clerk. Local-court appeals recorded by a court stenographer follow the same route, with filing with the judge plus a copy to the appellate clerk where the local court has no clerk. Where local proceedings were not stenographically recorded, the appellant files an affidavit of errors or a notice of appeal within thirty days; a notice-first appellant must file the affidavit of errors within sixty days after receiving the transcript of the electronically recorded proceedings, serve it within three days after filing, and the local court must file its return within ten days after the affidavit. A permission appeal under CPL 450.15 requires a CPL 460.15 leave application within thirty days after service of the order, and if leave is granted, filing the certificate with a notice of appeal (or affidavit route for unrecorded local cases) within fifteen days after the certificate issues. An appeal to the court of appeals from an intermediate order requires a CPL 460.20 leave application within thirty days after service of the order, and issuance of the leave certificate itself constitutes taking the appeal. A premature or inaccurately describing instrument may be treated as valid in the appellate court's discretion in the interest of justice, and late service of a timely filed notice may be permitted for good cause where the omission was through mistake, inadvertence, or excusable neglect.",
    practiceNotes:
      "Thirty days to file and serve is jurisdictional in practice: file the duplicate notice with the sentencing court's clerk and serve the district attorney the same day, and keep proof of both. Subdivision 6 forgiveness for premature, misdescribed, or late-served papers is discretionary, never a plan.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/460.10",
    practice: ["criminal"],
  },
  {
    id: "pen-25-00",
    lawId: "PEN",
    section: "25.00",
    title: "Defenses; burden of proof",
    chapter: "Penal Law",
    blackletter:
      "When an ordinary statutory defense (one not declared an affirmative defense) is raised at trial, the People bear the burden of disproving it beyond a reasonable doubt. When a defense the statute declares to be an affirmative defense is raised at trial, the defendant bears the burden of establishing it by a preponderance of the evidence.",
    practiceNotes:
      "The label in the defining statute controls the burden: justification under Penal Law Article 35 is an ordinary defense the People must disprove beyond a reasonable doubt once raised, while entrapment, renunciation, and mental disease or defect are affirmative defenses the defendant must prove by a preponderance. Check the defining section before drafting a charge request.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/25.00",
    practice: ["criminal"],
  },
  {
    id: "pen-35-05",
    lawId: "PEN",
    section: "35.05",
    title: "Justification; generally",
    chapter: "Penal Law",
    blackletter:
      "Unless the later Article 35 provisions defining justifiable use of physical force limit it, conduct that would otherwise be an offense is justifiable and not criminal when it is required or authorized by law or judicial decree, or performed by a public servant in the reasonable exercise of official powers, duties, or functions; or when it is necessary as an emergency measure to avoid an imminent public or private injury about to occur through no fault of the actor, of such gravity that under ordinary standards of intelligence and morality the desirability and urgency of avoiding it clearly outweigh avoiding the injury the offense statute seeks to prevent. Necessity may not rest only on the morality or advisability of the statute, generally or as applied to a class of cases. When the defendant offers evidence of justification under the emergency subdivision, the court rules as a matter of law whether the claimed facts, if established, would constitute a defense.",
    practiceNotes:
      "This is New York's codified necessity (choice-of-evils) defense, and it is gated: the judge decides as a matter of law whether the proffered facts could qualify before a jury ever weighs them. Imminence, no fault in creating the situation, and a clear outweighing are all required; disagreement with the statute itself is never enough.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/35.05",
    practice: ["criminal"],
  },
  {
    id: "pen-35-25",
    lawId: "PEN",
    section: "35.25",
    title: "Justification; use of physical force to prevent or terminate larceny or criminal mischief",
    chapter: "Penal Law",
    blackletter:
      "A person may use physical force, other than deadly physical force, on another when and to the extent he or she reasonably believes it necessary to prevent or terminate what he or she reasonably believes is the other person's commission or attempted commission of larceny or criminal mischief with respect to property other than premises.",
    practiceNotes:
      "Property other than premises means movable property: non-deadly force only, tied to a reasonable belief that larceny or criminal mischief is occurring or being attempted. Defense of premises is Penal Law 35.20, and deadly force is never authorized by this section to protect property alone.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/35.25",
    practice: ["criminal"],
  },
  {
    id: "pen-35-27",
    lawId: "PEN",
    section: "35.27",
    title: "Justification; use of physical force in resisting arrest prohibited",
    chapter: "Penal Law",
    blackletter:
      "A person may not use physical force to resist an arrest, whether authorized or unauthorized, that is being effected or attempted by a police officer or peace officer when it would reasonably appear that the person effecting or attempting it is a police officer or peace officer.",
    practiceNotes:
      "Even an unlawful arrest must be challenged in court, not by force, so long as the officer's status would reasonably appear. The bar removes justification for the resistance itself; it does not decide whether the arrest was lawful or whether evidence from it is suppressible.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/35.27",
    practice: ["criminal"],
  },
  {
    id: "pen-40-10",
    lawId: "PEN",
    section: "40.10",
    title: "Renunciation",
    chapter: "Penal Law",
    blackletter:
      "Renunciation is an affirmative defense in four settings: for accomplice liability under Penal Law 20.00 (other than attempt), where under circumstances manifesting a voluntary and complete renunciation of criminal purpose the defendant withdrew before the offense and made a substantial effort to prevent it; for criminal facilitation, where before the facilitated felony the defendant made a substantial effort to prevent it; for attempt under Penal Law 110.00, where the defendant voluntarily and completely renounced, abandoned the effort, and if mere abandonment was insufficient took further affirmative steps that prevented the crime; and for solicitation or conspiracy where the solicited or contemplated crime was not committed and the defendant prevented it under a voluntary and complete renunciation. Renunciation is not voluntary and complete if motivated in whole or part by a belief that detection or apprehension has become more likely or the purpose harder to accomplish, or by a decision to postpone the conduct or transfer the effort to another victim or similar objective.",
    practiceNotes:
      "As an affirmative defense the defendant proves renunciation by a preponderance (Penal Law 25.00). Walking away because police appeared, or pausing to pick a better time or victim, defeats it. For accomplice and facilitation cases, withdrawal alone is not enough: a substantial effort to prevent the crime is required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/40.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-380-10",
    lawId: "CPL",
    section: "380.10",
    title: "Applicability",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The sentencing procedure in CPL Title J applies to sentencing for every offense, whether defined within or outside the Penal Law; where a judicial hearing officer conducted the trial under CPL 350.20, references to a court mean the judicial hearing officer. Where another law provides a different or inconsistent sentencing procedure for a non-criminal offense defined in that law, that other procedure applies instead.",
    practiceNotes:
      "Title J is the default sentencing code even for offenses defined outside the Penal Law. The only carve-out is a non-criminal offense whose own statute supplies an inconsistent sentencing procedure.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/380.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-380-60",
    lawId: "CPL",
    section: "380.60",
    title: "Authority for the execution of sentence",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Except where a sentence of death is pronounced, the sentence and commitment or certificate of conviction showing the sentence pronounced, or a certified copy, is itself the authority for execution of the sentence and serves as the order of commitment; no other warrant, order of commitment, or authority is necessary to justify or require execution.",
    practiceNotes:
      "The certificate of conviction doubles as the commitment order, so a challenge to custody authority usually turns on the certificate's accuracy, not on a missing separate warrant. Death sentences are the stated exception.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/380.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-380-70",
    lawId: "CPL",
    section: "380.70",
    title: "Minutes of sentence",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Where a person receives an indeterminate or determinate sentence of imprisonment, the court must deliver a certified copy of the stenographic minutes of the sentencing proceeding to the person in charge of the institution to which the defendant was delivered within thirty days after the sentence was imposed. The version effective until September 1, 2027 covers indeterminate and reformatory or alternative local reformatory sentences; the determinate-sentence wording takes effect September 1, 2027.",
    practiceNotes:
      "Sentencing minutes follow the defendant to the institution within thirty days. Those minutes are also the record that proves what was promised, imposed, and advised at sentencing, so obtain them before framing a sentence appeal or a CPL 440.20 motion.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/380.70",
    practice: ["criminal"],
  },
  {
    id: "cpl-380-80",
    lawId: "CPL",
    section: "380.80",
    title: "Reporting sentence to social services",
    chapter: "Criminal Procedure Law",
    blackletter:
      "When a person receives a sentence of imprisonment, the sentencing court must deliver the certificate of conviction and notify the commissioner of social services of the sentence imposed, and that commissioner in turn must deliver the certificate and notification to the appropriate local commissioner of social services.",
    practiceNotes:
      "Imprisonment sentences are reported through the state commissioner to the local social services commissioner, which is how benefits and case records catch up with incarceration. The duty is the court's; nothing here requires action by the defendant.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/380.80",
    practice: ["criminal"],
  },
  {
    id: "cpl-380-90",
    lawId: "CPL",
    section: "380.90",
    title: "Reporting sentences to schools",
    chapter: "Criminal Procedure Law",
    blackletter:
      "When a person under nineteen who is enrolled as a student in a public or private elementary or secondary school is sentenced for a crime, the sentencing court must notify the school's designated educational official of the conviction and sentence. The official may use the notification only for purposes related to the student's educational plan, successful school adjustment, and reentry into the community; it must be kept separate from school records, accessible only to the designated official, never part of the permanent school record or appended to student documentation, and destroyed when the student is no longer enrolled in the district.",
    practiceNotes:
      "The school notification is confidential by design: separate from the permanent record, single-official access, destroyed on disenrollment. If a sentence report surfaces in ordinary school records, this section is the authority that it does not belong there.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/380.90",
    practice: ["criminal"],
  },
  {
    id: "cpl-390-10",
    lawId: "CPL",
    section: "390.10",
    title: "Requirement of fingerprint report",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Where the defendant is convicted of an offense specified in CPL 160.10(1), the court may not pronounce sentence until it has received a fingerprint report from the Division of Criminal Justice Services or a police department report on the defendant's prior arrest record. The court may use the original fingerprint report obtained after arrest or arraignment, or direct that a new report be prepared and transmitted.",
    practiceNotes:
      "No fingerprint report, no sentence: for CPL 160.10(1) offenses the rap sheet is a precondition to pronouncing sentence, not an afterthought. Defense counsel should review the report for wrong-person or stale entries before it drives predicate or discretionary decisions.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/390.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-710-10",
    lawId: "CPL",
    section: "710.10",
    title: "Motion to suppress evidence; definitions of terms",
    chapter: "Criminal Procedure Law",
    blackletter:
      "In CPL Article 710: a defendant is a person charged by an accusatory instrument with an offense; evidence, when referring to matter in a prosecutor's possession or available to a prosecutor, means any tangible property or potential testimony that may be offered in evidence in a criminal action; potential testimony means information or factual knowledge of a person who is or may be available as a witness; eavesdropping means wiretapping, mechanical overhearing of a conversation, or intercepting or accessing an electronic communication as Penal Law 250.00 defines those terms; an aggrieved person includes but is not limited to an aggrieved person under CPLR 4506(2); video surveillance has the CPL 700.05 meaning; and pen register and trap and trace device have the CPL 705.00 meanings.",
    practiceNotes:
      "Article 710's definitions are broader than trial evidence: potential testimony in the prosecutor's hands counts as evidence for suppression purposes, and aggrieved-person standing expressly reaches beyond the CPLR 4506(2) floor. Ground a suppression motion's standing and scope in these definitions before reaching CPL 710.20.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/710.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-15",
    lawId: "CPL",
    section: "470.15",
    title: "Determination of appeals by intermediate appellate courts; scope of review",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On appeal to an intermediate appellate court from a judgment, sentence, or order of a criminal court, the court may consider any question of law or issue of fact involving error or defect that may have adversely affected the appellant, and must affirm, reverse, or modify. Modification includes reducing to a lesser included offense where the evidence is legally insufficient for the convicted offense but sufficient for the lesser, reversing unsupported counts while affirming the rest, and reversing an illegal or unduly harsh sentence while otherwise affirming. A reversal or modification must rest on the law, the facts, discretion in the interest of justice, or a combination. Determinations on the law include a duly protested ruling or instruction that deprived the defendant of a fair trial, legal insufficiency of the trial evidence, and an unauthorized or illegally imposed sentence; on the facts includes a verdict against the weight of the evidence; in the interest of justice includes an unprotested error that deprived the defendant of a fair trial and a legal but unduly harsh or severe sentence.",
    practiceNotes:
      "This is the Appellate Division's full power set: law, facts (weight of the evidence), and interest-of-justice review of unpreserved errors and harsh sentences. The Court of Appeals has none of the fact or discretion power, so frame unpreserved and sentence claims here, and preserved questions of law for further review.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-20",
    lawId: "CPL",
    section: "470.20",
    title: "Determination of appeals by intermediate appellate courts; corrective action upon reversal or modification",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On reversing or modifying, an intermediate appellate court must take or direct corrective action that rectifies any injustice to the appellant and protects the respondent's rights. Reversal after trial for prejudicial error or denial of a fair trial requires a new trial, whether the reversal is on the law or in the interest of justice. Reversal for legal insufficiency requires dismissal of the accusatory instrument. Modification for insufficiency on some counts requires dismissal of those counts, affirmance of the rest, and either reduction of the total sentence to what was imposed on the affirmed counts or remittal for resentencing, without limiting further discretionary sentence reduction. Reduction to a lesser included offense requires remittal for sentencing on the lesser. Reversal or modification because the verdict is against the weight of the evidence requires dismissal of the instrument or the reversed counts. Where the sentence is unduly harsh or severe, the appellate court itself imposes a legally authorized lesser sentence.",
    practiceNotes:
      "The remedy follows the ground: trial error means retrial, legal insufficiency or weight-of-the-evidence means dismissal, and an unduly harsh sentence is reduced by the appellate court itself rather than remitted. Plead the ground with the remedy in mind, because the same record can yield a retrial or a dismissal depending on how the claim is framed.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-25",
    lawId: "CPL",
    section: "470.25",
    title: "Determination of appeals by intermediate appellate courts; form and content of order",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An intermediate appellate court order affirming a judgment, sentence, or order need only state the affirmance. An order reversing or modifying must state whether the determination was on the law, on the facts, in the interest of justice, or on a specified combination; if decided without opinion, briefly state the specific grounds; state the corrective action taken or directed; and, if the determination is exclusively on the law, state whether the facts underlying the criminal court's judgment, sentence, or order were considered and determined to have been established. Without that last statement, it is presumed the intermediate court did not consider or determine the facts.",
    practiceNotes:
      "The stated basis controls what happens next: a reversal exclusively on the law with facts determined established lets the Court of Appeals reinstate the judgment under CPL 470.40, while silence on the facts forces a remittal for fact determination. Read the order's basis statement before planning further review.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.25",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-30",
    lawId: "CPL",
    section: "470.30",
    title: "Determination by court of appeals of appeals taken directly thereto from judgments and orders of criminal courts",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The CPL 470.15 and 470.20 scope-of-review and corrective-action rules for intermediate appellate courts apply, where appropriate, to Court of Appeals review of direct appeals from superior criminal courts under CPL 450.70 and 450.80. A death sentence is reviewed on the record by the Court of Appeals and that review may not be waived; beyond the ordinary powers the court determines whether the death sentence was imposed under the influence of passion, prejudice, or another arbitrary or impermissible factor including race, whether it is excessive or disproportionate to penalties in similar cases (including a race-based proportionality review on the defendant's request), and whether the decision to impose death was against the weight of the evidence. The decision must include the aggravating and mitigating factors established in the record and the similar cases considered, and the court may affirm, set aside and remand for a CPL 400.27 resentencing determination, or set aside and remand for resentencing to life without parole or a class A-I term other than life without parole.",
    practiceNotes:
      "Direct Court of Appeals appeals are narrow (CPL 450.70 and 450.80), and the death-sentence provisions are the only place that court does weight-of-the-evidence and proportionality review. For ordinary convictions, review runs through the Appellate Division under CPL 470.15 first.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-35",
    lawId: "CPL",
    section: "470.35",
    title: "Determination by court of appeals of appeals from orders of intermediate appellate courts; scope of review",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On appeal from an intermediate appellate court order affirming a criminal court judgment, sentence, or order, the Court of Appeals may decide not only questions of law raised or considered below but any question of law involving alleged error or defect in the criminal court proceedings, whether or not it was raised, considered, or determined in the intermediate court. On appeal from an order reversing or modifying, the court may decide any question of law the intermediate court determined as a basis for its order, any other question of law involving error or defect that may have adversely affected the party who was appellant below and is respondent in the Court of Appeals (even if not considered below, and the court may affirm on that other ground while rejecting the intermediate court's reasons), and the legality of the corrective action taken. The court must affirm, reverse, or modify the intermediate court order.",
    practiceNotes:
      "Court of Appeals review is questions of law only, but preservation in the Appellate Division is not the gate: a preserved trial-level question of law can be reached even if never argued below. Unpreserved errors and weight-of-the-evidence claims end at the Appellate Division under CPL 470.15.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.35",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-40",
    lawId: "CPL",
    section: "470.40",
    title: "Determination by court of appeals of appeals from intermediate appellate courts; corrective action upon reversal or modification",
    chapter: "Criminal Procedure Law",
    blackletter:
      "If the Court of Appeals reverses or modifies an intermediate court order that had affirmed, it takes or directs the corrective action the intermediate court would have been required or authorized to take under CPL 470.20 on the same grounds. If it reverses an intermediate court order that had reversed or modified because questions of law were erroneously determined for the appellant below, then where the intermediate court considered and determined the underlying facts established, the Court of Appeals reinstates and affirms the original judgment, sentence, or order and remits for any necessary further proceedings (or remits to the intermediate court for further fact determination where the facts were applied to an erroneous legal determination); where the facts were not, or are presumed not to have been, considered and determined, it remits to the intermediate court for determination of the facts. If it modifies because the intermediate court's corrective action was illegal, it either takes or directs the appropriate corrective action itself or remits for that action.",
    practiceNotes:
      "Whether a successful People appeal reinstates the conviction outright or goes back for fact-finding turns on the CPL 470.25 basis statement in the Appellate Division order. Check that statement before telling a client what a reversal below actually won.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-45",
    lawId: "CPL",
    section: "470.45",
    title: "Remission of case by appellate court to criminal court upon reversal or modification of judgment; action by criminal court",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On reversing or modifying a judgment and directing corrective action, an appellate court must remit the case to the criminal court where the judgment was entered. That court must execute the appellate direction and, depending on its nature, discharge the defendant from custody, exonerate bail, or issue a securing order.",
    practiceNotes:
      "Custody and bail consequences of an appellate win are executed by the trial court on remittal, not by the appellate order alone. If a client remains held after a reversal, the remedy runs through the remitted case and a securing-order determination there.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.45",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-50",
    lawId: "CPL",
    section: "470.50",
    title: "Reargument of appeal; motion and criteria for",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After determining an appeal taken under CPL Article 450, an appellate court may, in the interest of justice and for good cause shown, in its discretion order reargument or reconsideration on motion of a party adversely affected by the determination or on its own motion. It may direct further oral argument or confine reconsideration to the issues as previously argued or submitted, and on ordering reargument it must again determine the appeal under CPL Article 470. The Court of Appeals and each Appellate Division department may set rule-based time limits for reargument motions in their courts (and, for an Appellate Division, the other intermediate appellate courts in the department); absent such a rule, a reargument motion may be made at any time.",
    practiceNotes:
      "Reargument is discretionary and needs good cause in the interest of justice; it is not a second appeal on new arguments. Check the deciding court's own rule for the filing window before assuming the any-time default applies.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-55",
    lawId: "CPL",
    section: "470.55",
    title: "Status of accusatory instrument upon order of new trial or restoration of action to pre-pleading status",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On a new trial ordered after appellate reversal, the accusatory instrument is deemed to contain all counts and charge all offenses it contained when the previous trial commenced, even counts dismissed during that trial, except counts the defendant was acquitted or deemed acquitted of and counts dismissed on appeal or by another post-judgment order. On appellate reversal of a guilty-plea judgment that does not dismiss the entire instrument, absent express contrary direction the action is restored to pre-pleading status and the instrument is deemed to contain all counts it contained when the plea was entered, except counts dismissed on appeal or by another post-judgment order. Where the plea was accepted under CPL 220.30(3) as a complete disposition also dismissing other pending accusatory instruments in the same court, reversal completely restores those other instruments too, even if the reversal dismisses the entire instrument underlying the reversed judgment.",
    practiceNotes:
      "Winning a plea appeal revives the original charges, including counts dismissed as part of the bargain and even separately dismissed instruments covered by a CPL 220.30(3) complete-disposition plea. Advise on that exposure before appealing a plea; acquitted counts are the one category that never comes back.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.55",
    practice: ["criminal"],
  },
  {
    id: "cpl-470-60",
    lawId: "CPL",
    section: "470.60",
    title: "Dismissal of appeal",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After an appeal is taken and before it is determined, the appellate court where it is pending may, on the respondent's motion or its own motion, dismiss the appeal for mootness, lack of jurisdiction, failure of timely prosecution or perfection, or another substantial defect, irregularity, or failure of action by the appellant in prosecuting or perfecting the appeal. The motion requires reasonable notice to the appellant and an opportunity to be heard: notice to the People goes to the appropriate district attorney personally or by ordinary mail; notice to a defendant-appellant goes by ordinary mail to the last known residence or the institution of confinement, with similar notice to the attorney who last appeared, and the resulting order is served the same way. An intermediate appellate court order dismissing an appeal is appealable to the Court of Appeals only with a certificate granting leave issued by a Court of Appeals judge on an application made as CPL 460.20(3)(b) prescribes, on the ground that the dismissal was invalid as a matter of law or an abuse of discretion; the Court of Appeals affirms or reverses.",
    practiceNotes:
      "Failure to perfect is itself a dismissal ground, and the notice rules are built for incarcerated appellants: mail to the institution and to last counsel. Calendar perfection deadlines from the notice of appeal, because dismissal for non-prosecution needs no merits showing.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/470.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-460-20",
    lawId: "CPL",
    section: "460.20",
    title: "Certificate granting leave to appeal to court of appeals",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A certificate granting leave to appeal to the Court of Appeals from an intermediate appellate court order is a judge's order granting permission and certifying that the case involves a question of law that ought to be reviewed by the Court of Appeals. From an Appellate Division order, the certificate may be issued by a Court of Appeals judge or by a justice of the Appellate Division department that entered the order; from another intermediate appellate court's order, only by a Court of Appeals judge. An application to an Appellate Division justice is made on reasonable notice to the respondent; an application to a Court of Appeals judge is made to the chief judge by submission in writing, or first orally and then in writing, to the clerk of the Court of Appeals, who notifies the respondent and informs both parties which judge the chief judge designated. The deciding justice or judge may determine the application on papers, oral argument, or both, and must immediately file a copy of every certificate granting or denying leave with the clerk of the Court of Appeals.",
    practiceNotes:
      "Leave is the gate to the Court of Appeals, and only a question of law that ought to be reviewed qualifies. From an Appellate Division order there are two doors (a department justice or a Court of Appeals judge); from any other intermediate court, only a Court of Appeals judge can grant it.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/460.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-460-30",
    lawId: "CPL",
    section: "460.30",
    title: "Extension of time for taking appeal",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant who missed the prescribed period to file a notice of appeal, leave application, or affidavit of errors may move the intermediate appellate court (or the Court of Appeals, for appeals there) to extend the time to a date not more than thirty days after the motion is determined. The ground must be that the failure resulted from improper conduct of a public servant or improper conduct, death, or disability of the defendant's attorney, or from inability of the defendant and attorney to communicate about whether to appeal before the time expired because of the defendant's incarceration, through no lack of due diligence or fault of either. The motion must be made with due diligence after the time expired and in no case more than one year thereafter, in writing on reasonable notice to the People, with sworn allegations of the essential facts; the People may oppose. If the papers allege a legal basis and the essential allegations are conclusively substantiated by unquestionable documentary proof or conceded, the court must grant the motion; if no legal basis is alleged or an essential allegation is conclusively refuted by such proof, it may deny it; otherwise it orders the criminal court to hold a hearing and report findings of fact. An intermediate court order on the motion is appealable to the Court of Appeals only if it states the determination was on the law alone and a Court of Appeals judge issues a CPL 460.20 leave certificate.",
    practiceNotes:
      "This is the late-notice-of-appeal remedy, and it is narrow: attorney or public-servant misconduct, or incarceration-caused inability to communicate, with a hard one-year outer limit and only a thirty-day extension if granted. Sworn factual allegations are mandatory, and a hearing follows unless the papers conclusively prove or refute the claim.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/460.30",
    practice: ["criminal"],
  },
  {
    id: "ucc-2-201",
    lawId: "UCC",
    section: "2-201",
    title: "Formal requirements; statute of frauds (goods)",
    chapter: "Uniform Commercial Code",
    blackletter:
      "A contract for the sale of goods for the price of $500 or more is not enforceable unless there is some writing sufficient to indicate that a contract for sale has been made between the parties and signed by the party against whom enforcement is sought. Merchant confirmation exception, specially manufactured goods, admission, and payment/acceptance are statutory exceptions.",
    practiceNotes:
      "Use a signed quantity term. Between merchants, a confirmatory memo sent within a reasonable time can bind the recipient who does not object in writing within 10 days.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/UCC/2-201",
    practice: ["contracts"],
  },
  {
    id: "cpl-220-10",
    lawId: "CPL",
    section: "220.10",
    title: "Plea; kinds of pleas",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The only pleas to an indictment are those this section specifies. A defendant may as of right plead not guilty, and, subject to the plea floors of subdivision five, guilty to the entire indictment. A guilty plea to a lesser included offense on a single-count indictment, or on a multi-count indictment to some but not all counts, to lesser included offenses, or any combination, requires both court permission and the People's consent, as does a not-responsible plea under CPL 220.15. Subdivision five sets floors for those bargained pleas: class A drug felonies must plead to at least a class B felony (class B drug felonies to at least class D), other class B felonies and felony charges against an apparent predicate felony offender to at least a felony, and non-drug class A and class B or C violent felonies to tiered violent-felony floors, with specified weapon-possession and aggravated-harassment floors; the floors apply even if they eliminate every lesser-included option. A guilty plea to murder in the first degree is barred unless the court and the People consent and the agreed sentence is life without parole or another class A-I term. Juvenile and adolescent offenders are excepted from the paragraph (a)-(d) floors under their own rules. Paragraph (i) lets the court, with the People's consent, accept a plea below the paragraph (a), (b), (c), (d), (f), and (h) floors where, after reviewing the conduct, the available evidence, and the defendant's history and character, the prosecutor and court deem it in the interest of justice; the factors go on the record, but failure to state them does not entitle the defendant to vacatur. Paragraph (j) lets an apparent second felony, second felony drug, second violent, or persistent violent offender plead and receive any sentence authorized for a defendant without predicate status, with court permission, the People's consent, and an interest-of-justice determination; the People may require predicate adjudication as a plea condition or waive it, and the sentence does not change whether the conviction counts as a predicate for other purposes.",
    practiceNotes:
      "Bargained pleas need both consents; only not guilty and guilty to the whole indictment are rights. The paragraph (i) below-floor override is not a defendant entitlement and does not reach the murder-in-the-first-degree bar, and paragraph (j) predicate relief must be negotiated into the plea itself, not assumed at sentencing.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/220.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-220-15",
    lawId: "CPL",
    section: "220.15",
    title: "Plea; plea of not responsible by reason of mental disease or defect",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A plea of not responsible by reason of mental disease or defect requires court permission and the People's consent and goes to the entire indictment. The district attorney must state on the record or in writing the consent, satisfaction that the affirmative defense would be proven by a preponderance at trial, the detailed evidence including all known psychiatric evidence, and detailed non-conclusory reasons; the court may hold a hearing. Defense counsel must state an opinion on the defendant's capacity to understand the proceedings and assist in the defense, understanding of the consequences, whether any other viable defense exists, and the defense psychiatric evidence in detail. The court must personally confirm the defendant understands the charge and consequences and the rights waived, and must find a factual basis, voluntariness, and capacity. Before accepting, the court states in detail on the record that each element is provable beyond a reasonable doubt, the defense is provable by a preponderance, the plea is knowing and voluntary with a factual basis, and acceptance is required in the interest of the public and the effective administration of justice. After acceptance, CPL 330.20 governs.",
    practiceNotes:
      "This is not a unilateral insanity plea: without the district attorney's consent it cannot be entered at all, and acceptance triggers CPL 330.20 commitment proceedings, not release.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/220.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-220-20",
    lawId: "CPL",
    section: "220.20",
    title: "Plea; meaning of lesser included offense for plea purposes",
    chapter: "Criminal Procedure Law",
    blackletter:
      "For guilty pleas under CPL 220.10 subdivisions four and five, lesser included offense is broader than the CPL 1.20(37) definition. Deemed lesser included offenses include reckless and criminally negligent variants of intentional conduct, the criminally negligent variant of reckless conduct, solicitation, conspiracy, and facilitation where the participation allegations fit, harassment for assault or menacing charges, the designated underlying felony for felony murder (lowest degree only unless the count alleges a higher degree), drug sale and possession offenses of any degree for drug sale or possession charges, and specified hazardous-waste offenses. Subdivision two limits these deemed lessers to plea convictions only.",
    practiceNotes:
      "A CPL 220.20-only lesser is a plea option, not a jury-verdict lesser: at trial only the CPL 1.20(37) definition counts, so do not request a deemed lesser as a trial charge-down.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/220.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-220-30",
    lawId: "CPL",
    section: "220.30",
    title: "Plea; plea of guilty to part of indictment; plea covering other indictments",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A guilty plea under CPL 220.10 subdivision four or five that does not embrace the entire indictment is a plea of guilty to part of the indictment, and its entry and acceptance dispose of the entire indictment. With court permission and the People's consent, a guilty plea to the entire indictment or part of it may be entered on condition that it constitutes a complete disposition of one or more other pending indictments; indictments pending in other courts are not disposed of unless those courts and the appropriate prosecutors transmit written permission and consent as CPL 220.50 subdivision four prescribes, and the plea court then notifies them to dismiss. Covering pleas carry their own floors mirroring CPL 220.10 subdivision five, including limits on covering class A drug indictments, predicate-felony limits, violent-felony tiers, and the murder-in-the-first-degree restriction; a juvenile offender's covering plea must be to a crime of criminal responsibility. Subparagraph (x) lets the court and the People authorize a covering plea notwithstanding subparagraphs (i) through (vii) and (ix) in the interest of justice, with the factors on the record and omission no ground for vacatur.",
    practiceNotes:
      "The covering-plea override has a different exclusion list than CPL 220.10(5)(i): subparagraph (viii), covering a class A-II drug indictment with less than a class A or B plea, is excluded from the override, so check it separately before promising a global disposition.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/220.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-220-35",
    lawId: "CPL",
    section: "220.35",
    title: "Hearing on predicate felony conviction",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Where a misdemeanor plea disposing of the indictment, alone or covering other indictments, would be barred solely because the defendant appears to have a predicate felony conviction as defined in Penal Law 70.06(1)(b), and the defendant does not admit that conviction, the court may conduct the CPL 400.21 predicate hearing before the plea to determine whether the plea may proceed.",
    practiceNotes:
      "The hearing finding is binding at sentencing too: litigating predicate status to unlock a misdemeanor plea can lock in second-felony-offender status if the plea then fails or sentence follows on a felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/220.35",
    practice: ["criminal"],
  },
  {
    id: "cpl-220-40",
    lawId: "CPL",
    section: "220.40",
    title: "Plea; plea of not guilty; meaning",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A plea of not guilty denies every allegation of the indictment.",
    practiceNotes:
      "The plea itself creates no affirmative-defense notice or specification duty; alibi and mental-disease-or-defect notice obligations live in CPL Article 250, so do not cite this section for them.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/220.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-220-50",
    lawId: "CPL",
    section: "220.50",
    title: "Plea; entry of plea",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A plea is entered orally by the defendant in person; counsel may enter it only for a non-felony indictment with court permission and the defendant's written authorization, and a corporation pleads by counsel. If the defendant refuses to plead or stands mute, the court enters a not-guilty plea. Where court permission or the People's consent is a prerequisite, each must state reasons orally on the record or in a writing filed with the indictment, and any agreed sentence must be stated on the record or in writing. Forfeiture imposed as a plea condition requires the property description and estimated value stated at the plea, a prosecutor report to the DCJS commissioner within thirty days, and disposition under CPLR 1349. Subdivision seven requires a pre-plea on-record immigration-consequences warning for felony pleas, but failure to advise does not affect the plea's voluntariness or validity; that subdivision is marked repealed September 1, 2027. Subdivision eight requires advising a felony pleader of the loss of voting rights while serving a sentence in a correctional facility, restored on release.",
    practiceNotes:
      "Get the agreed sentence and both consents' reasons on the record; a missing subdivision-seven immigration warning does not by itself invalidate the plea, which is a separate ineffective-assistance analysis, and calendar that subdivision's September 1, 2027 repeal.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/220.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-220-51",
    lawId: "CPL",
    section: "220.51",
    title: "Notice before entry of plea or trial involving a public official",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Before trial and before accepting a felony guilty plea to an indictment or superior court information, the court must individually advise the defendant on the record that if the defendant was a public official, as defined in Retirement and Social Security Law 156(6), at the time of the alleged felony, the plea or conviction may lead to pension reduction or revocation proceedings under article 3-B of that law.",
    practiceNotes:
      "The warning applies before trial as well as at plea, and the trigger is public-official status at the time of the alleged crime, not at the plea.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/220.51",
    practice: ["criminal"],
  },
  {
    id: "cpl-220-60",
    lawId: "CPL",
    section: "220.60",
    title: "Plea; change of plea",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant who pleaded not guilty may as of right change to guilty to the entire indictment at any time before verdict, subject to CPL 220.10 subdivision five. Changing to guilty to part of the indictment, or to a not-responsible plea, requires court permission and the People's consent and must occur before verdict. Withdrawal of a guilty or not-responsible plea is allowed only in the court's discretion at any time before sentence, and the entire indictment as it existed when the plea was entered is restored. A defendant may plead guilty to counts covered by a special information under CPL 200.61 or 200.62 without admitting the special information, in which case the court holds the specified hearing unless the People consent otherwise.",
    practiceNotes:
      "Plea withdrawal is discretionary, not a right, and the deadline is imposition of sentence; post-sentence relief runs through CPL 440.10, and a successful withdrawal revives all original counts.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/220.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-340-20",
    lawId: "CPL",
    section: "340.20",
    title: "The plea",
    chapter: "Criminal Procedure Law",
    blackletter:
      "In a local criminal court, the plea rules of CPL Article 220 apply to an information to the extent they can be so applied, except as this section modifies them. The plea is entered orally by the defendant in person, unless the court permits counsel to enter it on the defendant's written subscribed waiver and authorization; a corporation pleads by counsel. Traffic-infraction-only cases follow Vehicle and Traffic Law 1805 through 1807. Any agreed sentence must be stated on the record or in writing.",
    practiceNotes:
      "Plea-floor and consent analysis for informations starts in CPL 220.10 by incorporation, but counsel entry here is broader than CPL 220.50(1): with court permission and a written waiver it covers misdemeanor informations.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/340.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-340-30",
    lawId: "CPL",
    section: "340.30",
    title: "Pre-trial discovery and notices of defenses",
    chapter: "Criminal Procedure Law",
    blackletter:
      "CPL Article 245 automatic discovery and CPL Article 250 notices of defenses, including mental disease or defect and alibi notice, apply to prosecutions on an information in a local criminal court.",
    practiceNotes:
      "This section imports discovery and defense notice into local-court cases; it is not a plea section, and plea mechanics for informations are in CPL 340.20.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/340.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-340-40",
    lawId: "CPL",
    section: "340.40",
    title: "Modes of trial",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Trial on an information in a local criminal court is by a single judge, except that a defendant who pleads not guilty to a misdemeanor information is entitled to a jury trial under CPL Article 360, waivable before trial under CPL 320.10(2) in favor of a bench trial. The jury entitlement holds even when the information also charges offenses not triable by jury, so there are no split jury and bench trials. An eligible youth with no prior crime conviction or youthful offender adjudication must receive a single-judge trial.",
    practiceNotes:
      "The jury right turns on a misdemeanor charge plus a not-guilty plea: a violation-only information gets no jury, and eligible-youth status overrides the jury entitlement entirely.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/340.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-705-00",
    lawId: "CPL",
    section: "705.00",
    title: "Definitions",
    chapter: "Criminal Procedure Law",
    blackletter:
      "For CPL Article 705, a pen register records or decodes impulses identifying numbers dialed or otherwise transmitted on the attached telephone line, excluding provider or customer billing, billing-incident recording, and ordinary-course cost-accounting devices. A trap and trace device captures incoming impulses identifying the originating number of the instrument or device from which a wire or electronic communication was transmitted. An applicant is a district attorney or assistant district attorney, and, when empowered by law to investigate or prosecute a designated crime, the attorney general, an assistant attorney general, the deputy attorney general in charge of the statewide organized crime task force, or an assistant deputy attorney general of that task force. A law enforcement agency is an agency empowered to investigate or arrest for a felony, or authorized to prosecute or participate in prosecuting a felony. A designated crime is a CPL 700.05(8) designated offense, a Penal Law 460.10(1) criminal act, first- or second-degree bail jumping under Penal Law 215.57 or 215.56, or aggravated harassment under Penal Law 240.30(1) or (2). Justice has the CPL 700.05(4) meaning.",
    practiceNotes:
      "Article 705 is narrower than Article 700 eavesdropping: it covers dialed and originating numbers, not communication content, and its designated-crime list adds bail jumping and aggravated harassment to the Article 700 list.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/705.00",
    practice: ["criminal"],
  },
  {
    id: "cpl-705-05",
    lawId: "CPL",
    section: "705.05",
    title: "Pen register and trap and trace authorizations; in general",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Under the circumstances Article 705 prescribes, a justice may issue an order authorizing use of a pen register or trap and trace device on the ex parte application of an applicant authorized by law to investigate, prosecute, or participate in prosecuting the designated crimes that are the subject of the application.",
    practiceNotes:
      "Authorization is ex parte and applicant-driven; there is no defense notice or adversarial hearing at issuance, so challenges ordinarily come later through suppression practice.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/705.05",
    practice: ["criminal"],
  },
  {
    id: "cpl-705-10",
    lawId: "CPL",
    section: "705.10",
    title: "Orders authorizing the use of a pen register or a trap and trace device; when issuable",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An order authorizing a pen register or trap and trace device may issue only on an appropriate application conforming to Article 705 and on a determination that the application sets forth specific, articulable facts warranting the applicant's reasonable suspicion that a designated crime has been, is being, or is about to be committed, and demonstrating that the information likely to be obtained is or will be relevant to an ongoing criminal investigation of that designated crime.",
    practiceNotes:
      "The showing is reasonable suspicion plus relevance to an ongoing investigation, not the probable-cause and necessity showing Article 700 requires for eavesdropping warrants; do not import Article 700 standards into a 705 challenge or vice versa.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/705.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-705-15",
    lawId: "CPL",
    section: "705.15",
    title: "Application for an order authorizing the use of a pen register or a trap and trace device",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An ex parte application for a pen register or trap and trace order, or an extension, must be in writing to a justice and subscribed and sworn to by the applicant. It must identify the applicant and the investigating law enforcement agency; state facts justifying issuance, including the specific facts supporting reasonable suspicion of the designated crime and the relevance of the information to the ongoing investigation, the identity if known of the person to whom the line is leased or in whose name it is listed, the identity if known of the investigation's subject, the number and if known physical location of the line and, for trap and trace, the order's geographic limits, and the designated crime or crimes involved; state the period of authorization required; and state the facts concerning all previous known applications involving any of the same persons or facilities and the action taken on each. Allegations may rest on personal knowledge, which must be stated, or on information and belief, with other persons' statements disclosed or described as sources.",
    practiceNotes:
      "Prior-application disclosure covers the same persons or facilities, so a renewal that omits an earlier denied application on the same line is a conformity defect under CPL 705.20(2), not a harmless omission.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/705.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-705-20",
    lawId: "CPL",
    section: "705.20",
    title: "Orders authorizing the use of a pen register or a trap and trace device; determination of application",
    chapter: "Criminal Procedure Law",
    blackletter:
      "If the justice determines from the facts submitted that grounds exist under CPL 705.10, the justice shall grant the application and issue the order. If the application does not conform to CPL 705.15, or the justice is not satisfied grounds exist, the application must be denied. The order must contain the applicant's name, the issuance date, and the issuing justice's subscription and title; the identity if known of the person to whom the line is leased or in whose name it is listed; the identity if known of the investigation's subject; the number and if known physical location of the line and, for trap and trace, the geographic limits; and a statement of the designated crime or crimes involved. On the applicant's request, the order shall direct furnishing of the information, facilities, and technical assistance necessary to install the device under CPL 705.25.",
    practiceNotes:
      "Denial is mandatory for a nonconforming application or an unsatisfied justice; check the issued order against the subdivision-three contents list item by item in any later challenge.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/705.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-705-25",
    lawId: "CPL",
    section: "705.25",
    title: "Pen register or trap and trace device orders; time period and extensions",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An order authorizes installation and use of a pen register or trap and trace device for a period not to exceed sixty days. Extensions may be granted only on an application under CPL 705.05 and on the judicial finding the section cross-references in CPL 705.10, and each extension period may not exceed sixty days.",
    practiceNotes:
      "Sixty days is the ceiling per order and per extension, with no aggregate cap stated in this section; the official text cross-references subdivision one of CPL 705.10 for the extension finding, although the reasonable-suspicion determination is stated in subdivision two, so cite the finding by substance as well as subdivision.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/705.25",
    practice: ["criminal"],
  },
  {
    id: "cpl-705-30",
    lawId: "CPL",
    section: "705.30",
    title: "Nondisclosure of existence of pen register or a trap and trace device",
    chapter: "Criminal Procedure Law",
    blackletter:
      "An order authorizing or approving installation and use of a pen register or trap and trace device shall direct that the order be sealed until otherwise ordered by the court, and that the person owning or leasing the line, or ordered to provide assistance, not disclose the existence of the device or of the investigation to the listed subscriber or to any other person unless or until otherwise ordered by the court.",
    practiceNotes:
      "Sealing and nondisclosure are mandatory order terms, not discretionary add-ons; unsealing requires a further court order, which is the route to obtaining the application and order for a suppression challenge.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/705.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-705-35",
    lawId: "CPL",
    section: "705.35",
    title: "Assistance in installation and use of a pen register or a trap and trace device",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On the request of an applicant authorized to use a pen register, a wire or electronic communication service provider, landlord, custodian, or other person shall forthwith furnish all information, facilities, and technical assistance necessary to install the pen register unobtrusively and with minimum interference with the services accorded the target party, if directed by court order. For trap and trace, the provider, landlord, custodian, or other person shall forthwith install the device on the appropriate line and furnish all information, facilities, and technical assistance including installation and operation, unobtrusively and with minimum interference, if directed by court order; unless otherwise ordered, trap and trace results are furnished to the applicant or agent at reasonable intervals during regular business hours for the order's duration. Persons furnishing facilities or assistance are reasonably compensated for reasonable expenses. No cause of action lies against a provider or its officers, employees, agents, or other specified persons for providing information, facilities, or assistance in accordance with a court order, and good-faith reliance on the order's validity is a complete defense to a civil or criminal action based entirely on failure to comply with Article 705.",
    practiceNotes:
      "Assistance duties run to landlords and custodians as well as providers, and trap-and-trace results flow during the order at reasonable business-hours intervals; provider immunity turns on acting in accordance with the order or in good-faith reliance on it.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/705.35",
    practice: ["criminal"],
  },
  {
    id: "cpl-710-50",
    lawId: "CPL",
    section: "710.50",
    title: "Motion to suppress evidence; in what courts made",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A motion to suppress evidence must be made in the superior court where an indictment is pending, or which impaneled or will impanel the grand jury if the defendant was held for grand jury action, with an alternative of county court when that superior court is supreme court; in the superior court that would have trial jurisdiction if an indictment resulted, when an undetermined felony complaint is pending in a local criminal court; or in the local criminal court itself when an information, simplified information, prosecutor's information, or misdemeanor complaint is pending there. If a superior court has determined the motion and a local criminal court later acquires trial jurisdiction through an information, prosecutor's information, or misdemeanor complaint, the superior court's determination binds the local court; if the motion was made but not yet determined when that instrument was filed, the superior court may not determine it and must refer it to the local court of trial jurisdiction.",
    practiceNotes:
      "Forum follows the pending instrument, and timing controls the binding-versus-referral rule: a superior-court suppression ruling made before reduction binds the local court, while a still-pending motion must be referred down.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/710.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-710-70",
    lawId: "CPL",
    section: "710.70",
    title: "Motion to suppress evidence; orders of suppression; effects of orders and of failure to make motion",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On granting a motion to suppress, the court must order the evidence excluded in the pending criminal action; when the order rests on CPL 710.20(1) and excludes tangible property unlawfully taken from the defendant's possession that is not otherwise subject to lawful retention, the court may on the defendant's request also order the property restored. An order finally denying suppression may be reviewed on appeal from an ensuing judgment of conviction even if the judgment rests on a guilty plea. The Article 710 motion is the exclusive method of challenging admissibility on CPL 710.20 grounds, and a defendant who does not make the motion before or in the course of the action waives judicial determination of the contention. Article 710 does not, however, preclude contending at trial that a pretrial statement should be disregarded as involuntarily made within CPL 60.45, even if admissibility was never submitted to the court or was determined adversely on motion; in a jury trial the court must submit voluntariness to the jury with instructions to disregard the statement on an involuntariness finding.",
    practiceNotes:
      "Two preservation rules cut opposite ways: failure to move waives CPL 710.20 challenges, but a final denial survives a guilty plea for appellate review, and statement voluntariness can still go to the jury under CPL 60.45 even after losing the Huntley motion.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/710.70",
    practice: ["criminal"],
  },
  {
    id: "cpl-460-15",
    lawId: "CPL",
    section: "460.15",
    title: "Certificate granting leave to appeal to intermediate appellate court",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A certificate granting leave to appeal to an intermediate appellate court is an order of one judge or justice of the intermediate appellate court to which the appeal is sought, granting permission and certifying that the case involves questions of law or fact which ought to be reviewed by that court. The application must be made as the rules of the appellate division of the department where the intermediate appellate court is located determine, and not more than one application may be made for such a certificate.",
    practiceNotes:
      "Only one leave application is allowed and department rules govern its manner; this is the intermediate-court analogue of the CPL 460.20 Court of Appeals certificate, but it reaches questions of fact as well as law.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/460.15",
    practice: ["criminal"],
  },
  {
    id: "cpl-715-10",
    lawId: "CPL",
    section: "715.10",
    title: "Pretrial motion to destroy dangerous drugs",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Subject to the notice limitation in subdivision two paragraph (b), a district attorney may move in a superior court for an order destroying dangerous drugs in felony cases involving possession or sale of such drugs. The motion must be in writing with a copy of the report of analysis attached, made either ex parte where no defendants have been arrested in connection with the seizure and affidavit shows the likelihood of any future arrest is nonexistent, or on notice when a defendant has been arraigned in superior court on an indictment charging a felony involving possession or sale of a dangerous drug and the drugs sought to be destroyed are material to prosecuting that indictment. On an ex parte motion the court may order destruction of all or part of the drugs; on a noticed motion, further proceedings follow CPL 715.20.",
    practiceNotes:
      "Ex parte destruction is available only with no arrests and no likelihood of future arrest; once a defendant is arraigned on a material-drugs indictment, destruction requires notice and CPL 715.20 proceedings, preserving the defense ability to test or challenge the analysis.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/715.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-160-10",
    lawId: "CPL",
    section: "160.10",
    title: "Fingerprinting; duties of police with respect thereto",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After arrest, or arraignment on a local criminal court accusatory instrument where attendance was secured by summons or appearance ticket in the circumstances of CPL 130.60 and 150.70, police must fingerprint the person if the charged offense is a felony, a Penal Law misdemeanor, or a non-Penal Law misdemeanor that would be a felony with a prior crime conviction. Police may also fingerprint on any arrest if identity cannot be ascertained, the identification given is reasonably suspected inaccurate, or the person is reasonably suspected of being sought for another offense. Where fingerprinting is required or permitted, photograph and palmprints may also be taken, under DCJS commissioner standards.",
    practiceNotes:
      "Mandatory fingerprinting turns on felony/Penal Law misdemeanor class; discretionary fingerprinting needs identity doubt or sought-for-other-offense suspicion.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/160.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-160-20",
    lawId: "CPL",
    section: "160.20",
    title: "Fingerprinting; forwarding of fingerprints",
    chapter: "Criminal Procedure Law",
    blackletter:
      "When fingerprints are taken as prescribed by CPL 160.10, the appropriate police officer or agency must forward two copies of the fingerprints to the division of criminal justice services without unnecessary delay.",
    practiceNotes:
      "Two copies to DCJS, without unnecessary delay.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/160.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-160-30",
    lawId: "CPL",
    section: "160.30",
    title: "Fingerprinting; duties of division of criminal justice services",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On receiving fingerprints under CPL 160.20, DCJS must classify them and search its records for a previous record, including juvenile delinquent and youthful offender adjudications, and promptly transmit a report of all information on file or that no previous record exists; a certified report is presumptive evidence of the facts certified. Illegible fingerprints must be returned with an explanation of defects and a request to retake them if possible.",
    practiceNotes:
      "Certified DCJS rap report is presumptive evidence; illegible prints are returned for retaking.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/160.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-160-50",
    lawId: "CPL",
    section: "160.50",
    title: "Order upon termination of criminal action in favor of the accused",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On termination in favor of the accused as defined in subdivision three (dismissals, acquittal, vacatur, declination, and specified marihuana/cannabis convictions, among others), the record must be sealed unless the district attorney on at least five days notice, or the court on its own motion on five days notice with reasons on the record, shows the interests of justice require otherwise. The clerk notifies DCJS and law enforcement; photographs, palmprints and fingerprints are destroyed or returned, copies sent to other jurisdictions are requested back, and official records are sealed and unavailable except to the accused or designated agent and enumerated exceptions such as law enforcement on ex parte motion showing justice requires access, gun-license issuers, parole/probation supervision, and police/peace officer employers. Specified marihuana-related convictions are vacated, dismissed and expunged as a nullity, and sealing eligibility for specified cannabis offenses cannot be waived in a plea.",
    practiceNotes:
      "Sealing is the default on favorable termination; the five-day interests-of-justice showing is the exception. Expungement, not mere sealing, for the listed marihuana convictions.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/160.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-160-55",
    lawId: "CPL",
    section: "160.55",
    title: "Order upon termination of criminal action by conviction for noncriminal offense; entry of waiver; administrative findings",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Regardless of the initial charge class, on termination by conviction of a traffic infraction or a violation other than driving while ability impaired under Vehicle and Traffic Law 1192(1), records are sealed on the same default terms as CPL 160.50 unless the district attorney or court on five days notice shows the interests of justice require otherwise: photographs, palmprints and fingerprints destroyed or returned (except family/household second-degree harassment prints), copies elsewhere requested back, and DCJS, police and prosecutor records sealed subject to enumerated access exceptions. Under-21 waiver and DMV administrative findings are sealed at age twenty-one or three years from the offense, whichever is greater.",
    practiceNotes:
      "A violation or traffic-infraction disposition seals like a favorable termination, except DWAI; family harassment prints are retained for law-enforcement access.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/160.55",
    practice: ["criminal"],
  },
  {
    id: "cpl-160-58",
    lawId: "CPL",
    section: "160.58",
    title: "Conditional sealing of certain controlled substance, marihuana or specified offense convictions",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant convicted of a Penal Law Article 220 or 221 offense or a CPL 410.91 specified offense who successfully completed judicial diversion under Article 216, drug treatment alternative to prison, or a similar judicially sanctioned drug treatment program and completed the sentence may have the offense conditionally sealed, plus up to three prior eligible Article 220/221 misdemeanors. The sentencing court acts on its own or defendant motion only after receiving a fingerprint-based criminal history including sealed records, identification of the misdemeanors, proof sentences are complete, and at least thirty days for district attorneys and courts of record to comment; a hearing may be held weighing seriousness, character and treatment completion, criminal history, rehabilitation and public safety. Sealed records remain available to the defendant, qualified and law-enforcement agencies, gun-license issuers, and police/peace officer employers; no sealing while a charge is pending, and a later misdemeanor or felony arrest unseals the records unless it ends favorably or in a noncriminal conviction, when they are conditionally resealed.",
    practiceNotes:
      "Conditional, not permanent: a new misdemeanor/felony arrest unseals unless it ends favorably or noncriminally.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/160.58",
    practice: ["criminal"],
  },
  {
    id: "cpl-160-59",
    lawId: "CPL",
    section: "160.59",
    title: "Sealing of certain convictions",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant convicted of up to two eligible offenses, not more than one a felony, may apply to the court of the most serious conviction to seal them; eligible offenses exclude Penal Law Article 130 sex offenses, Article 263, Article 125 felonies, violent felonies under PEN 70.02, class A felonies, certain Article 105 felonies and attempts, and sex-offender-registration offenses, with same-transaction offenses counting as one. The application needs certificates of disposition, sworn statements about other sealing applications and reasons, and service on the district attorney, who has forty-five days to object; the court obtains a fingerprint-based history including sealed records and any FBI report. Summary denial is mandatory for, among others, sex-offender registrants, prior maximum sealing, unmet waiting period, pending undisposed arrest, later crime, missing reasons statement, or two or more felonies or more than two crimes. Sealing is allowed only after at least ten years since sentence on the latest conviction or latest release from incarceration, excluding later incarceration time; if the district attorney opposes, a hearing is required, weighing elapsed time, seriousness, character and rehabilitation, victim statements, reentry impact, and public safety. Sealed convictions still count where a prior conviction enhances penalty or is an element, and eligibility cannot be waived in a plea.",
    practiceNotes:
      "Ten-year wait, max two eligible offenses and one felony, forty-five days for DA objection, hearing only if opposed.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/160.59",
    practice: ["criminal"],
  },
  {
    id: "cpl-160-60",
    lawId: "CPL",
    section: "160.60",
    title: "Effect of termination of criminal actions in favor of the accused",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On termination in favor of the accused as defined in CPL 160.50, the arrest and prosecution are deemed a nullity and the accused is restored in contemplation of law to the status occupied before arrest and prosecution. The arrest or prosecution does not disqualify the person from any lawful activity, occupation, profession or calling, and except where specifically required or permitted by statute or on specific authorization of a superior court, the person need not divulge information about the arrest or prosecution.",
    practiceNotes:
      "Nullity and restoration; no duty to divulge absent statute or superior court authorization.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/160.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-715-20",
    lawId: "CPL",
    section: "715.20",
    title: "Proceedings on motion upon notice",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On a noticed CPL 715.10 motion to destroy dangerous drugs, a hearing must be held not later than thirty days after the return date with the defendant present, conducted and recorded as at trial. The district attorney must establish by competent evidence the nature and quantity of the drugs; each party may call and cross-examine witnesses, object, and obtain rulings. If neither prosecution nor defendant will be prejudiced, the court may grant destruction of part or all of the drugs. The defendant may waive the hearing and consent by sworn affidavit or on-the-record declaration.",
    practiceNotes:
      "Thirty-day hearing, defendant present, DA proves nature and quantity; no-prejudice finding required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/715.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-720-30",
    lawId: "CPL",
    section: "720.30",
    title: "Youthful offender adjudication; post-judgment motions and appeal",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The Criminal Procedure Law provisions governing post-judgment motions and appeals in criminal cases apply to youthful offender adjudications wherever they can reasonably be so applied.",
    practiceNotes:
      "Post-judgment and appeal machinery carries over to youthful offender adjudications.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/720.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-720-35",
    lawId: "CPL",
    section: "720.35",
    title: "Youthful offender adjudication; effect thereof; records",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A youthful offender adjudication is not a judgment of conviction for a crime or other offense and does not disqualify the person from public office, public employment or a public license, except it is deemed a conviction only for transfer of supervision and custody under Executive Law 259-m; a prostitution-charged youth so adjudicated is a sexually exploited child. Official records are confidential and unavailable except where statute requires or permits or the court specifically authorizes, with narrow access for the youth or designated agent through the court, committing institutions, corrections and probation for authorized duties, and notice-only disclosure to a designated school educational official kept separate from school records and destroyed when enrollment ends; orders of protection and warrants may remain on the statewide registry while in effect, and Mental Hygiene Law Article 10 sex-offense records may be obtained by the named commissioners, case review panel and attorney general.",
    practiceNotes:
      "Not a conviction and no public-office/license disqualification; records confidential, school notice only and destroyed at disenrollment.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/720.35",
    practice: ["criminal"],
  },
  {
    id: "cpl-730-70",
    lawId: "CPL",
    section: "730.70",
    title: "Fitness to proceed; procedure following termination of custody by commissioner",
    chapter: "Criminal Procedure Law",
    blackletter:
      "When a defendant is in the commissioner's custody on expiration of a final or temporary observation order, commitment order, or last retention order, or when an order dismissing the indictment is served on the commissioner, the institution superintendent may retain the defendant for care and treatment for thirty days from that date. If the superintendent determines continued institutional care and treatment is required due to mental illness or defect, application for a certification order under Mental Hygiene Law 31.33 may be made before the thirty days expire.",
    practiceNotes:
      "Thirty-day retention after competency custody expires; certification under Mental Hygiene Law 31.33 must be sought within it.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/730.70",
    practice: ["criminal"],
  },
  {
    id: "cpl-260-10",
    lawId: "CPL",
    section: "260.10",
    title: "Jury trial; requirement thereof",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Except as otherwise provided in CPL 320.10 (waiver of jury trial), every trial of an indictment must be a jury trial.",
    practiceNotes:
      "Indictment trial is by jury unless jury trial is waived under CPL 320.10.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/260.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-260-20",
    lawId: "CPL",
    section: "260.20",
    title: "Jury trial; defendant's presence at trial",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A defendant must be personally present during the trial of an indictment, except that a defendant who conducts himself in so disorderly and disruptive a manner that trial cannot be carried on with him in the courtroom may be removed after the court warns him he will be removed if he continues and he continues the conduct.",
    practiceNotes:
      "Personal presence is mandatory; removal requires disorderly disruptive conduct plus a court warning and continuation.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/260.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-260-30",
    lawId: "CPL",
    section: "260.30",
    title: "Jury trial; in what order to proceed",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The general order of a jury trial is: jury selected and sworn; preliminary instructions; people's opening address; defendant's optional opening; people's evidence; defendant's optional evidence; rebuttal and surrebuttal in pattern, with discretionary interest-of-justice non-rebuttal evidence on rebuttal; defense summation; people's summation; court charge; jury retires to deliberate and if possible render a verdict.",
    practiceNotes:
      "Defense opens optionally but sums up first; the people open and present first and sum up last.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/260.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-300-30",
    lawId: "CPL",
    section: "300.30",
    title: "Court's charge; submission of indictment to jury; definitions of terms",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Submission of a count means submitting the charged offense, a lesser included offense, or both in the alternative; the court must at least submit the charged offense if supported by legally sufficient trial evidence, or if not, the greatest lesser included offense so supported. Consecutive counts are counts on which consecutive sentences may be imposed; concurrent counts permit only concurrent sentences; inclusory concurrent counts are concurrent counts where one charges a greater offense and the others lesser offenses included within it; inconsistent counts are counts where guilt of one necessarily negates guilt of the other.",
    practiceNotes:
      "These definitions drive which counts must or may be submitted under CPL 300.40.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/300.30",
    practice: ["criminal"],
  },
  {
    id: "cpl-300-40",
    lawId: "CPL",
    section: "300.40",
    title: "Court's charge; submission of indictment to jury; counts to be submitted",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The court may submit only counts supported by legally sufficient trial evidence; unsupported counts should be dismissed by trial order of dismissal. A single count must be submitted; consecutive-only counts must all be submitted; concurrent first-degree murder counts must all be submitted, while other concurrent-only indictments require at least one count, with discretion for non-inclusory counts and greatest-count-plus-alternative-lesser rules for inclusory counts, guilty on the greatest deeming lesser counts dismissed (not acquitted) and guilty on a lesser deeming greater counts acquitted. Mixed groups require at least one count per group plus each individual consecutive count. Inconsistent counts require at least one, and both may be submitted in the alternative with a guilty-on-one, not-guilty-on-the-other direction. No count need be submitted if the people consent (subject to CPL 300.50 lesser-included rights) or selectivity is needed to avoid an unduly heavy jury burden. Every count not submitted is deemed dismissed; refusing a consecutive count over the people's objection is deemed a trial order of dismissal.",
    practiceNotes:
      "Legally sufficient evidence is the gate; unsubmitted counts are deemed dismissed, which matters for retrial and appeal.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/300.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-310-10",
    lawId: "CPL",
    section: "310.10",
    title: "Jury deliberation; requirement of; where conducted",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After the charge the jury must retire to deliberate outside the courtroom, be continuously kept together under court officer (or appropriate public servant) supervision, and officers may not speak to jurors or permit others to except as court-authorized or for administerial duties. After notice and opportunity to be heard on the record outside the jury's presence, the court may recess deliberations and separate jurors for a specified reasonable period not beyond close of business on the second day following, or for good cause the third day, unless the defendant consents longer; weekend/holiday days roll to the next courthouse-open day, jurors must be admonished under CPL 270.40 before each recess, and deliberations may not resume until all twelve jurors reassemble.",
    practiceNotes:
      "Separation during deliberations is time-capped (second day, third for good cause) absent defense consent.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/310.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-310-20",
    lawId: "CPL",
    section: "310.20",
    title: "Jury deliberation; use of exhibits and other material",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Deliberating jurors may take exhibits received in evidence that the court in its discretion permits after hearing the parties; a court-prepared written list of submitted offenses and possible verdicts, which may include dates, complainant names or specific statutory language without definitions to distinguish same-article counts if the jury is instructed the notations only distinguish counts; and a court-prepared witness-name list if the jury requests it and the court finds it will assist.",
    practiceNotes:
      "Exhibits and lists go to the jury room only by court discretion; distinguishing notations must not define terms.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/310.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-310-40",
    lawId: "CPL",
    section: "310.40",
    title: "Verdict; rendition thereof",
    chapter: "Criminal Procedure Law",
    blackletter:
      "The verdict must be rendered and announced by the jury foreperson in the courtroom in the presence of the court, a prosecutor, defense counsel and the defendant; if the foreperson refuses or is unable, the court may designate another juror. Before announcing, the foreperson or designee must be asked whether the jury has agreed upon a verdict and must answer affirmatively.",
    practiceNotes:
      "Rendition requires the defendant's presence and an affirmative agreement answer before announcement.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/310.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-310-50",
    lawId: "CPL",
    section: "310.50",
    title: "Verdict; form; reconsideration of defective verdict",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Verdict form must follow the court's Article 300 instructions. A legally defective or nonconforming verdict must be explained and the jury directed to reconsider and render a proper verdict; if the jury persists, the court may record the verdict in its entirety as an acquittal as to any defendant or discharge the jury and authorize retrial, but must record an acquittal on any count where not-guilty intent is clear. An accepted verdict defective for failure to decide every instructed count is deemed an acquittal on every improperly ignored count. Enterprise corruption requires separate unanimous special verdicts on at least three criminal acts or lesser included offenses in the pattern, else the corruption verdict is recorded as an acquittal.",
    practiceNotes:
      "Ignored counts become acquittals; persistent defective verdicts risk acquittal recording or retrial, never conviction by default.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/310.50",
    practice: ["criminal"],
  },
  {
    id: "cpl-310-60",
    lawId: "CPL",
    section: "310.60",
    title: "Discharge of jury before rendition of verdict and effect thereof",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A deliberating jury may be discharged without a verdict only when it has deliberated extensively without agreement and agreement is unlikely within a reasonable time, when court, defendant and people all consent, or when a mistrial is declared under CPL 280.10. The defendant may then be retried on the indictment, deemed to contain all original counts except those dismissed or deemed acquittals under CPL 290.10(1).",
    practiceNotes:
      "Hung-jury discharge requires extensive deliberation plus unlikelihood of agreement; retrial excludes dismissed/acquitted counts.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/310.60",
    practice: ["criminal"],
  },
  {
    id: "cpl-310-70",
    lawId: "CPL",
    section: "310.70",
    title: "Rendition of partial verdict and effect thereof",
    chapter: "Criminal Procedure Law",
    blackletter:
      "If a deliberating jury has reached a verdict on some but not all submitted offenses or defendants, the court must order a partial verdict and terminate deliberation when ultimate agreement on the rest is so unlikely discharge would be authorized under CPL 310.60(1)(a); if reasonable possibility of agreement remains, the court may take the partial verdict and resume deliberation on the remainder or refuse the partial verdict and order deliberation on the entire case. Retrial on unresolved offenses is barred if conviction would be inconsistent with a rendered verdict, or if the unresolved offense and a higher-or-equal-grade convicted offense could not have drawn consecutive sentences. Submitted offense includes lesser included offenses submitted under CPL 300.50.",
    practiceNotes:
      "Partial verdicts are mandatory when the rest is hung, discretionary otherwise; inconsistency and consecutive-sentence bars limit retrial.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/310.70",
    practice: ["criminal"],
  },
  {
    id: "cpl-310-80",
    lawId: "CPL",
    section: "310.80",
    title: "Recording and checking of verdict and polling of jury",
    chapter: "Criminal Procedure Law",
    blackletter:
      "After rendition the verdict must be recorded on the minutes and read to the jury, and jurors collectively asked whether it is their verdict. On either party's application the jury must be polled, each juror separately asked whether the announced verdict is in all respects his verdict. If any juror answers negatively on collective or separate inquiry, the court must refuse the verdict and direct resumed deliberation; if no disagreement is expressed, the jury must be discharged except as provided in CPL 400.27.",
    practiceNotes:
      "Polling is a party's right on application; one negative answer sends the jury back.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/310.80",
    practice: ["criminal"],
  },
  {
    id: "cpl-330-10",
    lawId: "CPL",
    section: "330.10",
    title: "Disposition of defendant after verdict of acquittal",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On a verdict of complete acquittal the court must immediately discharge a defendant in the sheriff's custody or exonerate the bail of a defendant at liberty on bail. On a verdict of not responsible by reason of mental disease or defect, CPL 330.20 governs all subsequent proceedings.",
    practiceNotes:
      "Complete acquittal ends custody/bail at once; a not-responsible verdict routes into the CPL 330.20 examination/commitment track, not discharge.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/330.10",
    practice: ["criminal"],
  },
  {
    id: "cpl-330-20",
    lawId: "CPL",
    section: "330.20",
    title:
      "Procedure following verdict or plea of not responsible by reason of mental disease or defect",
    chapter: "Criminal Procedure Law",
    blackletter:
      "On a not-responsible verdict or plea the court must immediately issue an examination order; two designated psychiatric examiners examine (secure facility, generally 30 days plus up to 30 more; outpatient possible if the defendant was on bail/ROR), and firearm license revocation/surrender follows. At the initial hearing (within 10 days of the reports) the district attorney must establish a dangerous mental disorder (mental illness plus current physical danger to self or others) or mental illness: dangerous mental disorder means a six-month commitment order to a secure facility; mentally ill only means Mental Hygiene Law commitment plus an order of conditions (five years, extendable five for good cause, with optional special stay-away/no-harassment conditions); neither means discharge, with or without conditions. Retention then runs first (up to one year), second and subsequent (up to two years each), on commissioner application at least 30 days before expiry with hearing on demand; furlough (up to 14 days), transfer to non-secure, release (ends inpatient status, conditions continue), discharge (after three continuous years outpatient), and recommitment on a showing of dangerous mental disorder are each court-ordered after notice. Commissioner applications need a supporting psychiatric examiner affidavit or dismissal; rehearing/review within 30 days and permission appeals are provided, with advance written notice before discharge/release and immediate notice of escape.",
    practiceNotes:
      "Not-responsible is not release: the initial hearing sorts commitment vs civil commitment vs discharge, and retention can continue for years on repeated dangerous-mental-disorder findings.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/330.20",
    practice: ["criminal"],
  },
  {
    id: "cpl-330-40",
    lawId: "CPL",
    section: "330.40",
    title: "Motion to set aside verdict; procedure",
    chapter: "Criminal Procedure Law",
    blackletter:
      "A CPL 330.30(1) set-aside motion (legal error apparent on the record) need not be in writing, but the people get reasonable notice and an opportunity to oppose. CPL 330.30(2)/(3) motions (juror misconduct; newly discovered evidence) must be written on reasonable notice, with sworn allegations of all essential facts (personal knowledge, or information and belief with sources and grounds stated); the people may answer. The court must grant without a hearing if the papers allege a legal ground, contain sworn essential facts, and the people concede those facts; it may deny without a hearing if no legal ground is alleged or essential sworn facts are missing; otherwise it must hold a hearing, make essential findings, and the defendant bears the burden by a preponderance.",
    practiceNotes:
      "Ground controls form: record-error motions can be oral; misconduct/new-evidence motions live or die on sworn essential facts, with preponderance proof at any hearing.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/330.40",
    practice: ["criminal"],
  },
  {
    id: "cpl-330-50",
    lawId: "CPL",
    section: "330.50",
    title: "Motion to set aside verdict; order granting motion",
    chapter: "Criminal Procedure Law",
    blackletter:
      "Setting aside or modifying a verdict on CPL 330.30(1) grounds, the court takes the same action the appropriate appellate court would take on reversing or modifying the judgment on that ground. On CPL 330.30(2) juror-misconduct grounds the court must order a new trial. On CPL 330.30(3) newly-discovered-evidence grounds the court must order a new trial, except that if the new evidence probably would have produced conviction of a lesser offense, the court may set the verdict aside or, with the people's consent, modify it down to that lesser offense. On retrial the indictment is deemed to contain all counts/offenses charged when the first trial commenced, even counts dismissed during trial, except counts of acquittal or deemed acquittal.",
    practiceNotes:
      "Relief follows the ground; retrial revives trial-dismissed counts but never acquitted ones.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/CPL/330.50",
    practice: ["criminal"],
  },
  {
    id: "pen-240-20",
    lawId: "PEN",
    section: "240.20",
    title: "Disorderly conduct",
    chapter: "Penal Law",
    blackletter:
      "With intent to cause public inconvenience, annoyance or alarm, or recklessly creating a risk thereof: fighting or violent, tumultuous or threatening behavior; unreasonable noise; abusive or obscene language or gesture in a public place; disturbing a lawful assembly without authority; obstructing vehicular or pedestrian traffic; congregating in public and refusing a lawful police dispersal order; or creating a hazardous or physically offensive condition by an act serving no legitimate purpose. Violation.",
    practiceNotes:
      "The public-harm intent/risk element is the usual sufficiency fight; purely private annoyance is not disorderly conduct.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/240.20",
    practice: ["criminal"],
  },
  {
    id: "pen-240-25",
    lawId: "PEN",
    section: "240.25",
    title: "Harassment in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Intentionally and repeatedly harassing another by following them in or about a public place or places, or by a course of conduct or repeatedly committing acts placing them in reasonable fear of physical injury. Federally regulated labor activities are excluded. Class B misdemeanor.",
    practiceNotes:
      "Repetition plus reasonable fear of physical injury separates first-degree harassment from the second-degree violation.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/240.25",
    practice: ["criminal"],
  },
  {
    id: "pen-240-26",
    lawId: "PEN",
    section: "240.26",
    title: "Harassment in the second degree",
    chapter: "Penal Law",
    blackletter:
      "With intent to harass, annoy or alarm another: striking, shoving, kicking or otherwise subjecting them to physical contact, or attempting/threatening the same; following them in or about a public place or places; or a course of conduct or repeated acts alarming or seriously annoying them and serving no legitimate purpose. The following/course-of-conduct subdivisions exclude federally regulated labor activities. Violation.",
    practiceNotes:
      "A violation, not a crime; physical contact without injury is the classic subdivision-one charge.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/240.26",
    practice: ["criminal"],
  },
  {
    id: "pen-240-30",
    lawId: "PEN",
    section: "240.30",
    title: "Aggravated harassment in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Class A misdemeanor covering: with intent to harass, communicating or causing a communication (phone, computer/electronic, mail or other) threatening physical harm or unlawful property harm to the person or a CPL 530.11 family/household member, knowing or reasonably should know it will cause reasonable fear; with intent to harass or threaten, a telephone call with no purpose of legitimate communication (from November 1, 2027 the official text extends this to text, private/direct message, email or other electronic contact); bias-motivated physical contact (including removing religious clothing/headdress) based on belief/perception about race, color, national origin, ancestry, gender, gender identity or expression, religion, religious practice, age, disability or sexual orientation; physical contact (including spitting) with specified transit employees performing assigned duties; physical contact causing physical injury to the person or a family/household member; or harassment in the first degree after a PEN 240.25 conviction within the preceding ten years.",
    practiceNotes:
      "Threat-communication and bias-contact theories are distinct subdivisions; check which is charged and, for subdivision two, the November 1, 2027 electronic-contact expansion.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/240.30",
    practice: ["criminal"],
  },
  {
    id: "pen-240-31",
    lawId: "PEN",
    section: "240.31",
    title: "Aggravated harassment in the first degree",
    chapter: "Penal Law",
    blackletter:
      "With intent to harass, annoy, threaten or alarm, because of belief or perception (correct or not) about race, color, national origin, ancestry, gender, gender identity or expression, religion, religious practice, age, disability or sexual orientation: damaging premises primarily used for religious purposes (or maintained for religious instruction) with damage over fifty dollars; committing PEN 240.30(3) aggravated harassment second after a prior such or first-degree conviction within ten years; placing a swastika on real property without the owner/operator's express permission; setting a cross on fire in public view; or placing/displaying a noose on real property without express permission. Class E felony.",
    practiceNotes:
      "Bias motive is an element of every subdivision; the symbol subdivisions also need lack of express permission.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/240.31",
    practice: ["criminal"],
  },
  {
    id: "pen-240-32",
    lawId: "PEN",
    section: "240.32",
    title: "Aggravated harassment of an employee by an incarcerated individual",
    chapter: "Penal Law",
    blackletter:
      "An incarcerated individual/detainee (correctional or local correctional facility or Correction Law hospital) or juvenile respondent in an OCFS secure facility, with intent to harass, annoy, threaten or alarm a person in the facility known or reasonably should be known to be a facility, parole board, mental health, probation or police employee, causing or attempting to cause that employee to contact blood, seminal fluid, urine, feces or toilet-bowl contents by throwing, tossing or expelling it. Class E felony.",
    practiceNotes:
      "Fluid-contact plus employee-status knowledge are the elements; attempt is expressly included.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/240.32",
    practice: ["criminal"],
  },
  {
    id: "pen-240-35",
    lawId: "PEN",
    section: "240.35",
    title: "Loitering",
    chapter: "Penal Law",
    blackletter:
      "Loitering or remaining in a public place to gamble with cards, dice or other gambling paraphernalia; loitering/remaining in or about school grounds, college/university buildings or grounds, children's overnight or summer day camps, or entering a school bus, without custody/responsibility for a pupil or student, other specific legitimate reason, or written permission (or violating conspicuously posted camp rules); or loitering/remaining in a transportation facility without authorization to solicit or engage in merchandise/services business or to entertain by singing, dancing or playing an instrument. Violation. (Official text currently lists subdivisions 2, 5 and 6.)",
    practiceNotes:
      "Only subdivisions 2, 5 and 6 appear in the current official text; a charge citing another subdivision needs checking.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/240.35",
    practice: ["criminal"],
  },
  {
    id: "pen-240-36",
    lawId: "PEN",
    section: "240.36",
    title: "Loitering in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Loitering or remaining in any place with one or more persons for the purpose of unlawfully using or possessing a controlled substance as defined in PEN 220.00. Class B misdemeanor.",
    practiceNotes:
      "Purpose to unlawfully use/possess, in company, is the element; mere presence where drugs are used is the defense argument.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/240.36",
    practice: ["criminal"],
  },
  {
    id: "pen-260-00",
    lawId: "PEN",
    section: "260.00",
    title: "Abandonment of a child",
    chapter: "Penal Law",
    blackletter:
      "A parent, guardian or other person legally charged with the care or custody of a child less than fourteen years old deserts the child in any place with intent to wholly abandon the child. Not guilty under the safe-haven provision when the child is left with intent that the child be safe from physical injury and cared for appropriately, left with an appropriate person or in a suitable location with prompt notice to an appropriate person of the child's location, and the child is not more than thirty days old. Class E felony.",
    practiceNotes:
      "Caretaker status plus intent to wholly abandon are the elements; the thirty-day safe-haven conditions are a complete statutory carve-out, not mitigation.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.00",
    practice: ["criminal"],
  },
  {
    id: "pen-260-05",
    lawId: "PEN",
    section: "260.05",
    title: "Non-support of a child in the second degree",
    chapter: "Penal Law",
    blackletter:
      "A parent, guardian or other person legally charged with the care or custody of a child less than sixteen years old fails or refuses without lawful excuse to provide support when able to do so, or becomes unable when, though employable, he or she voluntarily terminates employment, voluntarily reduces earning capacity, or fails to diligently seek employment; or a parent, guardian or other person obligated by a court child-support order for a child less than eighteen years old knowingly fails or refuses without lawful excuse to provide support on the same ability/voluntary-unemployment terms. Class A misdemeanor.",
    practiceNotes:
      "Ability to pay, lawful excuse, and voluntary impoverishment are the battlegrounds; subdivision two requires knowledge plus a support order.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.05",
    practice: ["criminal"],
  },
  {
    id: "pen-260-06",
    lawId: "PEN",
    section: "260.06",
    title: "Non-support of a child in the first degree",
    chapter: "Penal Law",
    blackletter:
      "A parent, guardian or other person legally charged with the care or custody of a child less than sixteen years old, or obligated by a court child-support order for a child less than eighteen years old, fails or refuses without lawful excuse to provide support when able to do so, and has previously been convicted in the preceding five years of PEN 260.05 or of this section. Class E felony.",
    practiceNotes:
      "The five-year prior non-support conviction is the elevation element; unlike PEN 260.05 the text states only failure when able, with no voluntary-unemployment clause.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.06",
    practice: ["criminal"],
  },
  {
    id: "pen-260-10",
    lawId: "PEN",
    section: "260.10",
    title: "Endangering the welfare of a child",
    chapter: "Penal Law",
    blackletter:
      "Knowingly acting in a manner likely to be injurious to the physical, mental or moral welfare of a child less than seventeen years old, or directing or authorizing such a child to engage in an occupation involving a substantial risk of danger to life or health; or a parent, guardian or other person legally charged with the care or custody of a child less than eighteen years old fails or refuses to exercise reasonable diligence in the child's control to prevent the child from becoming an abused child, neglected child, juvenile delinquent or person in need of supervision as defined in Family Court Act articles ten, three and seven. The thirty-day safe-haven carve-out of PEN 260.00 also applies. Class A misdemeanor.",
    practiceNotes:
      "Subdivision one needs knowing conduct likely to injure, not actual injury; subdivision two is a caretaker reasonable-diligence omission theory tied to Family Court Act statuses.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.10",
    practice: ["criminal"],
  },
  {
    id: "pen-260-11",
    lawId: "PEN",
    section: "260.11",
    title: "Endangering the welfare of a child; corroboration",
    chapter: "Penal Law",
    blackletter:
      "No conviction for endangering the welfare of a child, or an attempt, upon the testimony of a victim incapable of consent because of mental defect or mental incapacity as to conduct constituting an offense or attempt referred to in PEN 130.16, without additional evidence sufficient under PEN 130.16 to sustain a conviction of an offense referred to in PEN 130.16 or an attempt.",
    practiceNotes:
      "Corroboration gate: the incapable-of-consent victim's testimony alone cannot sustain the endangering conviction for PEN 130.16-referred conduct.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.11",
    practice: ["criminal"],
  },
  {
    id: "pen-260-15",
    lawId: "PEN",
    section: "260.15",
    title: "Endangering the welfare of a child; defense",
    chapter: "Penal Law",
    blackletter:
      "Affirmative defense to a PEN 260.10 prosecution based on alleged failure or refusal to provide proper medical care or treatment to an ill child: the defendant is a parent, guardian or other person legally charged with the child's care or custody, is a member or adherent of an organized church or religious group whose tenets prescribe prayer as the principal treatment for illness, and treated or caused the ill child to be treated in accordance with those tenets.",
    practiceNotes:
      "Affirmative defense, so the defendant carries the burden; it covers only the medical-care theory of PEN 260.10, not other endangering conduct.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.15",
    practice: ["criminal"],
  },
  {
    id: "pen-260-20",
    lawId: "PEN",
    section: "260.20",
    title: "Unlawfully dealing with a child in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Knowingly permitting a child less than eighteen years old to enter or remain in a place, premises or establishment where sexual activity as defined by Penal Law articles 130, 230 or 263 or activity involving controlled substances as defined by article 220 is maintained or conducted, knowing or having reason to know such activity is being maintained or conducted; or giving, selling or causing to be given or sold any alcoholic beverage to a person less than twenty-one years old, except a parent or guardian, or instructional tasting by a student in a licensed or registered curriculum where tasting is required. No defense that the child acted as agent or representative of another. Affirmative defense to an alcohol sale: no conviction under this section or PEN 260.21 within the preceding five years and completion, after prosecution commenced, of an alcohol training awareness program under Alcoholic Beverage Control Law 17(12), with a reasonable adjournment to complete it. Class A misdemeanor.",
    practiceNotes:
      "Subdivision one needs knowledge or reason to know of the sexual/drug activity; the training-program affirmative defense is sale-only and time-limited by the five-year prior-conviction bar.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.20",
    practice: ["criminal"],
  },
  {
    id: "pen-260-21",
    lawId: "PEN",
    section: "260.21",
    title: "Unlawfully dealing with a child in the second degree",
    chapter: "Penal Law",
    blackletter:
      "An owner, lessee, manager or employee of a place where alcoholic beverages are sold or given away permits a child less than sixteen years old to enter or remain unless the child is accompanied by a parent, guardian or authorized adult, the entertainment or activity benefits or is under the auspices of a non-profit school, church or other educational or religious institution, entry is otherwise permitted by law, or the establishment is closed to the public for a specified period with no alcoholic beverages sold, served, given away or consumed and written notice to the State Liquor Authority at least ten days before the closing; or marking the body of a child less than eighteen years old with indelible ink or pigments by tattooing; or selling or causing to be sold tobacco in any form to a child less than twenty-one years old, with no defense that the child acted as agent or representative of another. Class B misdemeanor.",
    practiceNotes:
      "Three distinct theories: under-sixteen presence where alcohol is sold, tattooing a minor, and tobacco sale under twenty-one; the closed-to-public exception needs ten days' written SLA notice.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.21",
    practice: ["criminal"],
  },
  {
    id: "pen-260-24",
    lawId: "PEN",
    section: "260.24",
    title: "Endangering the welfare of an incompetent or physically disabled person in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Recklessly engaging in conduct likely to be injurious to the physical, mental or moral welfare of a person unable to care for himself or herself because of physical disability, mental disease or defect. Class A misdemeanor.",
    practiceNotes:
      "Recklessness is the mens rea; PEN 260.25 is the knowing-conduct felony counterpart on the same victim class.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.24",
    practice: ["criminal"],
  },
  {
    id: "pen-260-25",
    lawId: "PEN",
    section: "260.25",
    title: "Endangering the welfare of an incompetent or physically disabled person in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Knowingly acting in a manner likely to be injurious to the physical, mental or moral welfare of a person unable to care for himself or herself because of physical disability, mental disease or defect. Class E felony.",
    practiceNotes:
      "Knowing conduct elevates the PEN 260.24 recklessness misdemeanor to a class E felony; victim inability to self-care is an element either way.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.25",
    practice: ["criminal"],
  },
  {
    id: "pen-260-32",
    lawId: "PEN",
    section: "260.32",
    title: "Endangering the welfare of a vulnerable elderly person, or an incompetent or physically disabled person in the second degree",
    chapter: "Penal Law",
    blackletter:
      "A caregiver (as defined in PEN 260.31) for a vulnerable elderly person, or an incompetent or physically disabled person: with intent to cause physical injury causes such injury; recklessly causes physical injury; with criminal negligence causes physical injury by means of a deadly weapon or dangerous instrument; or subjects the person to sexual contact without consent, where lack of consent results from forcible compulsion, incapacity to consent as defined in Penal Law article 130, or absence of express or implied acquiescence. PEN 130.16 corroboration applies when lack of consent rests solely on incapacity from mental disability or mental incapacity, and it is an affirmative defense that the defendant did not know of the facts or conditions responsible for incapacity based solely on mental disability, mental incapacity or physical helplessness. Class E felony.",
    practiceNotes:
      "Caregiver status under PEN 260.31 is an element; the sexual-contact subdivision carries its own consent, corroboration and knowledge affirmative-defense rules.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.32",
    practice: ["criminal"],
  },
  {
    id: "pen-260-34",
    lawId: "PEN",
    section: "260.34",
    title: "Endangering the welfare of a vulnerable elderly person, or an incompetent or physically disabled person in the first degree",
    chapter: "Penal Law",
    blackletter:
      "A caregiver (as defined in PEN 260.31) for a vulnerable elderly person, or an incompetent or physically disabled person, with intent to cause physical injury causes serious physical injury to such person, or recklessly causes serious physical injury to such person. Class D felony.",
    practiceNotes:
      "Serious physical injury plus caregiver status distinguishes this class D felony from PEN 260.32 physical-injury liability.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.34",
    practice: ["criminal"],
  },
  {
    id: "pen-235-00",
    lawId: "PEN",
    section: "235.00",
    title: "Obscenity; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Definitions for PEN 235.05, 235.10 and 235.15. Material or performance is obscene only if all three prongs hold: (a) the average person applying contemporary community standards would find its predominant appeal, considered as a whole, is to the prurient interest in sex; (b) it depicts or describes in a patently offensive manner actual or simulated vaginal, oral or anal sexual contact, a crime under former PEN 130.50/130.45/130.40, sexual bestiality, masturbation, sadism, masochism, excretion or lewd exhibition of the genitals; and (c) considered as a whole it lacks serious literary, artistic, political and scientific value. Predominant appeal is judged for ordinary adults unless designed for children or another especially susceptible audience. Material is anything tangible capable of arousing interest; performance is a play, motion picture, dance or other exhibition before an audience; promote covers manufacture, issue, sale, giving, lending, mailing, delivery, publication, distribution, circulation, dissemination, presentation, exhibition, advertising and offers/agreements; wholesale promote is the same for resale; simulated is an explicit depiction/description creating the appearance of the listed conduct; criminal sexual act incorporates PEN 130.00(2), with marital status irrelevant.",
    practiceNotes:
      "All three obscenity prongs are required; failure of any one prong defeats obscenity. Wholesale/resale purpose is what separates PEN 235.07 from PEN 235.05.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.00",
    practice: ["criminal"],
  },
  {
    id: "pen-235-05",
    lawId: "PEN",
    section: "235.05",
    title: "Obscenity in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Knowing its content and character, promoting or possessing with intent to promote any obscene material, or producing, presenting or directing an obscene performance or participating in a portion that is obscene or contributes to its obscenity. Class A misdemeanor.",
    practiceNotes:
      "Knowledge of content and character is an element; simple private possession without intent to promote is not within this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.05",
    practice: ["criminal"],
  },
  {
    id: "pen-235-06",
    lawId: "PEN",
    section: "235.06",
    title: "Obscenity in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Committing obscenity in the third degree under PEN 235.05(1) or (2) after having previously been convicted of obscenity in the third degree. Class E felony.",
    practiceNotes:
      "The prior third-degree obscenity conviction is the sole elevation element over PEN 235.05.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.06",
    practice: ["criminal"],
  },
  {
    id: "pen-235-07",
    lawId: "PEN",
    section: "235.07",
    title: "Obscenity in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Knowing its content and character, wholesale promoting or possessing with intent to wholesale promote any obscene material, wholesale meaning for purposes of resale under PEN 235.00(5). Class D felony.",
    practiceNotes:
      "Resale purpose distinguishes first degree from the PEN 235.05 misdemeanor; no prior conviction is required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.07",
    practice: ["criminal"],
  },
  {
    id: "pen-235-10",
    lawId: "PEN",
    section: "235.10",
    title: "Obscenity; presumptions",
    chapter: "Penal Law",
    blackletter:
      "A person who promotes or wholesale promotes obscene material, or possesses it with intent to promote or wholesale promote, in the course of business is presumed to know its content and character. A person possessing six or more identical or similar obscene articles is presumed to possess them with intent to promote. Neither presumption applies to public or association libraries under Education Law 253(2), or their trustees/employees acting within their duties or employment.",
    practiceNotes:
      "Two distinct presumptions: business-course knowledge, and intent to promote from six or more identical or similar articles; the library carve-out covers both.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.10",
    practice: ["criminal"],
  },
  {
    id: "pen-235-15",
    lawId: "PEN",
    section: "235.15",
    title: "Obscenity or disseminating indecent material to minors in the second degree; defense",
    chapter: "Penal Law",
    blackletter:
      "Affirmative defense to obscenity, or to disseminating indecent material to minors in the second degree under PEN 235.21(3), that the recipients or audience consisted of persons or institutions with scientific, educational, governmental or similar justification for possessing, disseminating or viewing it. Affirmative defense to obscenity for a motion picture projectionist, stage employee, spotlight operator, cashier, doorman, usher, candy stand attendant, porter or other non-managerial/non-supervisory theatre employee with no financial interest beyond employment not tied to a proportion of gross receipts, and no responsibility for acquiring the obscene material.",
    practiceNotes:
      "Both are affirmative defenses; subdivision two is theatre-employee-specific and is lost by a gross-receipts interest or acquisition responsibility.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.15",
    practice: ["criminal"],
  },
  {
    id: "pen-235-20",
    lawId: "PEN",
    section: "235.20",
    title: "Disseminating indecent material to minors; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Definitions for PEN 235.21-235.24. Minor is under seventeen. Nudity, sexual conduct, sexual excitement and sado-masochistic abuse are defined terms. Material is harmful to minors only if, considered as a whole, it appeals to minors' prurient interest in sex, is patently offensive to prevailing adult-community standards of suitability for minors, and lacks serious literary, artistic, political and scientific value for minors. Access software is filtering/screening/enabling software that does not create or provide the communication content.",
    practiceNotes:
      "Harmful to minors is a three-prong test judged for minors, distinct from the PEN 235.00 obscenity test; minor means under seventeen, not eighteen.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.20",
    practice: ["criminal"],
  },
  {
    id: "pen-235-21",
    lawId: "PEN",
    section: "235.21",
    title: "Disseminating indecent material to minors in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Knowing its character and content: selling or loaning to a minor for monetary consideration a visual representation depicting nudity, sexual conduct or sado-masochistic abuse harmful to minors, or a book/pamphlet/magazine/printed matter/sound recording containing that matter or explicit detailed descriptions of sexual excitement, sexual conduct or sado-masochistic abuse harmful to minors as a whole; or exhibiting to a minor for monetary consideration, selling a minor an admission ticket/pass to, or admitting a minor for monetary consideration to premises showing a motion picture/show/presentation depicting nudity, sexual conduct or sado-masochistic abuse harmful to minors; or intentionally using a computer communication system to initiate or engage in a communication with a minor, knowing it depicts actual or simulated nudity, sexual conduct or sado-masochistic abuse harmful to minors. Class E felony.",
    practiceNotes:
      "Subdivisions one and two require monetary consideration; the computer-communication subdivision three does not, and carries different defenses under PEN 235.23(3).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.21",
    practice: ["criminal"],
  },
  {
    id: "pen-235-22",
    lawId: "PEN",
    section: "235.22",
    title: "Disseminating indecent material to minors in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Knowing the character and content of a communication depicting or describing in words or images actual or simulated nudity, sexual conduct or sado-masochistic abuse harmful to minors, intentionally using a computer communication system to initiate or engage in that communication with a minor, and by means of the communication importuning, inviting or inducing the minor to engage in vaginal, oral or anal sexual contact, sexual contact with the defendant, or a sexual performance, obscene sexual performance or sexual conduct for the defendant's benefit. Class D felony.",
    practiceNotes:
      "First degree adds the importuning/inducement element to the PEN 235.21(3) computer communication; both subdivisions must be proved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.22",
    practice: ["criminal"],
  },
  {
    id: "pen-235-23",
    lawId: "PEN",
    section: "235.23",
    title: "Disseminating indecent material to minors; presumption and defenses",
    chapter: "Penal Law",
    blackletter:
      "A person engaging in PEN 235.21 conduct is presumed to know the character and content of the material sold/loaned or presentation exhibited. Affirmative defense to PEN 235.21(1) or (2): reasonable cause to believe the minor was seventeen or more and the minor exhibited a draft card, driver's license, birth certificate or other official/apparently official document purporting to show seventeen or more. Defense to PEN 235.21(3) or PEN 235.22: reasonable effort to ascertain true age defeated by the minor's actions; good-faith reasonable effective appropriate access-restriction measures feasible under available technology; restricting access by verified credit card, debit account, adult access code or adult personal identification number; or a good-faith labelling/segregation mechanism enabling automatic blocking/screening by reasonably available software, without soliciting unscreened minors to access or circumvent.",
    practiceNotes:
      "Age-document affirmative defense covers only subdivisions one/two sales and exhibitions; the computer-communication defenses in subdivision three are framed as a defense, not an affirmative defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.23",
    practice: ["criminal"],
  },
  {
    id: "pen-235-24",
    lawId: "PEN",
    section: "235.24",
    title: "Disseminating indecent material to minors; limitations",
    chapter: "Penal Law",
    blackletter:
      "For PEN 235.21(3) and PEN 235.22 prosecutions, no liability solely for providing access or connection to or from a facility, system or network not under the person's control, including incidental transmission, downloading, intermediate storage or access software not creating the communication content; the limitation does not apply to a conspirator with an entity actively creating or knowingly distributing violating communications, a person knowingly advertising their availability, or a provider of access to a violating facility/system/network the person owns or controls. An employer is not liable for an employee/agent unless the conduct was within the scope of employment/agency and the employer, with knowledge, authorized or ratified it or recklessly disregarded it.",
    practiceNotes:
      "Mere conduit/access provision is protected; conspiracy, knowing advertising, own-network provision, and knowing employer ratification or reckless disregard are not.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/235.24",
    practice: ["criminal"],
  },
  {
    id: "pen-245-11",
    lawId: "PEN",
    section: "245.11",
    title: "Public display of offensive sexual material",
    chapter: "Penal Law",
    blackletter:
      "With knowledge of its character and content, displaying or permitting display on a window, showcase, newsstand, display rack, wall, door, billboard, display board, viewing or moving picture screen, marquee or similar place, easily visible from or in a public street, sidewalk or thoroughfare, transportation facility, or place accessible to the public without fee or admission limit such as minimum age (including schools, places of amusement, parks and playgrounds, excluding rooms/apartments designed for actual residence), of a pictorial, three-dimensional or other visual representation of a person or portion of the human body predominantly appealing to prurient interest in sex that depicts nudity or actual/simulated sexual conduct or sado-masochistic abuse, or appears to do so with genitals, pubic area, buttocks or female breast obscured by a covering/mark or otherwise obscured or altered. Class A misdemeanor.",
    practiceNotes:
      "Public visibility without an age/admission gate plus predominant prurient appeal are elements; covering the depicted area does not defeat liability under paragraph (b).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/245.11",
    practice: ["criminal"],
  },
  {
    id: "pen-245-00",
    lawId: "PEN",
    section: "245.00",
    title: "Public lewdness",
    chapter: "Penal Law",
    blackletter:
      "Intentionally exposing the private or intimate parts of one's body in a lewd manner, or committing any other lewd act: (a) in a public place, or (b)(i) in private premises where one may readily be observed from a public place or other private premises with intent to be so observed, or (b)(ii) while trespassing (PEN 140.05) in a dwelling (PEN 140.00(3)) under circumstances where one is observed by a lawful occupant. Class B misdemeanor.",
    practiceNotes:
      "Lewd manner/act plus the place-and-observation circumstances are elements; mere exposure without lewdness is the PEN 245.01 violation, and elevation to first degree is PEN 245.03.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/245.00",
    practice: ["criminal"],
  },
  {
    id: "pen-245-01",
    lawId: "PEN",
    section: "245.01",
    title: "Exposure of a person",
    chapter: "Penal Law",
    blackletter:
      "Appearing in a public place with the private or intimate parts of the body unclothed or exposed; for a female person that includes the portion of the breast below the top of the areola. Does not apply to breastfeeding infants or to a person entertaining or performing in a play, exhibition, show or entertainment. A violation. A city, town or village may still adopt a local law prohibiting such exposure in a public place at any time, whether or not the person is entertaining or performing.",
    practiceNotes:
      "No lewd-manner element, unlike PEN 245.00; the breastfeeding and performance carve-outs are in the section, but local exposure laws are expressly preserved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/245.01",
    practice: ["criminal"],
  },
  {
    id: "pen-245-02",
    lawId: "PEN",
    section: "245.02",
    title: "Promoting the exposure of a person",
    chapter: "Penal Law",
    blackletter:
      "Knowingly conducting, maintaining, owning, managing, operating or furnishing any public premise or place where a person in a public place appears with the private or intimate parts of the body unclothed or exposed; for a female person that includes the portion of the breast below the top of the areola. Does not apply to breastfeeding infants or to a person entertaining or performing in a play, exhibition, show or entertainment. A violation. A city, town or village may still adopt a local law prohibiting exposure substantially as defined here in a public place at any time, whether or not the person is entertaining or performing.",
    practiceNotes:
      "Premises-operator counterpart to PEN 245.01; knowledge is an element, and the same breastfeeding/performance carve-outs and local-law savings clause apply.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/245.02",
    practice: ["criminal"],
  },
  {
    id: "pen-245-03",
    lawId: "PEN",
    section: "245.03",
    title: "Public lewdness in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Either (1) being nineteen or older, intending to be observed by a person under sixteen in a place described in PEN 245.00(a) or (b), intentionally exposing the private or intimate parts of one's body in a lewd manner to alarm or seriously annoy that person, and being thereby observed by that person in that place; or (2) committing public lewdness (PEN 245.00) after a conviction within the preceding year of an offense under PEN 245.00 or this section. Class A misdemeanor.",
    practiceNotes:
      "Two distinct elevation routes: adult-to-under-16 exposure with alarm/annoy purpose plus actual observation, or a PEN 245.00/245.03 conviction within the preceding year.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/245.03",
    practice: ["criminal"],
  },
  {
    id: "pen-245-05",
    lawId: "PEN",
    section: "245.05",
    title: "Offensive exhibition",
    chapter: "Penal Law",
    blackletter:
      "Knowingly producing, operating, managing or furnishing premises for, or in any way promoting or participating in, an exhibition in the nature of public entertainment or amusement in which: (1) a person competes continuously without respite for more than eight consecutive hours in a dance contest, bicycle race or other physical-endurance contest; (2) a person is held up to ridicule or contempt by voluntarily submitting to indignities such as throwing balls or other articles at the head or body; or (3) a firearm is discharged or a knife, arrow or other sharp or dangerous instrument is thrown or propelled at or toward a person. A violation.",
    practiceNotes:
      "Despite the article placement this is not a sex offense: endurance contests over eight hours without respite, ridicule/indignity exhibitions, and weapons thrown or discharged toward a person.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/245.05",
    practice: ["criminal"],
  },
  {
    id: "pen-245-10",
    lawId: "PEN",
    section: "245.10",
    title: "Public display of offensive sexual material; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Definitions for PEN 245.11. Nudity: showing male or female genitals, pubic area or buttocks with less than a full opaque covering, the female breast with less than a fully opaque covering of any portion below the top of the nipple, or covered male genitals in a discernibly turgid state. Sexual conduct: masturbation, homosexuality, sexual intercourse, or physical contact with clothed or unclothed genitals, pubic area, buttocks or, for a female, breast. Sado-masochistic abuse: flagellation or torture by or upon a person clad in undergarments, a mask or bizarre costume, or being fettered, bound or otherwise physically restrained while so clothed. Transportation facility: any conveyance, premises or place used for or in connection with public passenger transportation by air, railroad, motor vehicle or any other method, including aircraft, watercraft, railroad cars, buses, and air, boat, railroad and bus terminals and stations and appurtenances.",
    practiceNotes:
      "These definitions apply only to PEN 245.11; note the older statutory wording (including 'homosexuality' and 'bizzare' in the official text) is not the PEN 130.00 definition set.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/245.10",
    practice: ["criminal"],
  },
  {
    id: "pen-245-15",
    lawId: "PEN",
    section: "245.15",
    title: "Unlawful dissemination or publication of an intimate image",
    chapter: "Penal Law",
    blackletter:
      "With intent to cause harm to another person's emotional, financial or physical welfare, intentionally disseminating or publishing a still or video image of that person with one or more intimate parts exposed or engaging in sexual conduct with another person, including an image created or altered by digitization, where the person may reasonably be identified from the image itself or information displayed with it, when the actor knew or reasonably should have known the person depicted did not consent -- including an image taken with consent where the person had a reasonable expectation it would remain private, whether or not the actor was present when it was taken. Intimate part means naked genitals, pubic area, anus or female nipple; disseminate/publish have the PEN 250.40 meanings; sexual conduct has the PEN 130.00(10) meaning; digitization is realistically altering an image using another person's image or computer-generated images. Does not apply to reporting unlawful conduct, lawful/common law-enforcement, legal-proceeding or medical-treatment dissemination, voluntary exposure in a public or commercial setting, or a legitimate public purpose; 47 U.S.C. 230 protections are neither limited nor enlarged. Class A misdemeanor.",
    practiceNotes:
      "Harm intent, identifiability, and known or reasonably knowable non-consent are all elements; digitized/deepfake images are expressly included, and the four exclusions in subdivision 3 are part of the section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/245.15",
    practice: ["criminal"],
  },
  {
    id: "pen-250-00",
    lawId: "PEN",
    section: "250.00",
    title: "Eavesdropping; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Definitions for Article 250. Wiretapping: intentional overhearing or recording of a telephonic or telegraphic communication by someone other than a sender or receiver, without consent of either, by any instrument, device or equipment (normal telephone/telegraph corporation operation and tariff/property-protection use excluded). Mechanical overhearing of a conversation: intentional overhearing or recording of a conversation or discussion, without consent of at least one party, by a person not present, by any instrument, device or equipment. Telephonic communication and aural transfer cover wire/cable voice transfers including switching stations and electronic storage. Electronic communication covers signs, signals, writing, images, sounds, data or intelligence transmitted in whole or part by wire, radio, electromagnetic, photoelectronic or photo-optical systems, excluding telephonic/telegraphic communications, tone-only paging, tracking-device communications, and communications readily accessible to the general public. Intercepting/accessing an electronic communication is intentionally acquiring, receiving, collecting, overhearing or recording it without sender or intended-receiver consent by device, except telephone-company ordinary-course or rights/property protection. Electronic communication service provides users the ability to send or receive wire or electronic communications. Unlawfully means not specifically authorized under CPL Article 700 or 705 for PEN 250.05, 250.10, 250.15, 250.20, 250.25, 250.30 and 250.35.",
    practiceNotes:
      "Consent structure differs by medium: wiretapping requires non-consent of both sender and receiver, mechanical overhearing only the absence of one party's consent, and electronic interception the absence of sender or intended-receiver consent; CPL 700/705 authorization is what makes conduct not 'unlawful'.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.00",
    practice: ["criminal"],
  },
  {
    id: "pen-250-05",
    lawId: "PEN",
    section: "250.05",
    title: "Eavesdropping",
    chapter: "Penal Law",
    blackletter:
      "Unlawfully engaging in wiretapping, mechanical overhearing of a conversation, or intercepting or accessing an electronic communication, as defined in PEN 250.00. Class E felony.",
    practiceNotes:
      "The substantive offense is short because PEN 250.00 supplies the definitions and the CPL 700/705 authorization limit on 'unlawfully'.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.05",
    practice: ["criminal"],
  },
  {
    id: "pen-250-10",
    lawId: "PEN",
    section: "250.10",
    title: "Possession of eavesdropping devices",
    chapter: "Penal Law",
    blackletter:
      "Possessing any instrument, device or equipment designed for, adapted to or commonly used in wiretapping or mechanical overhearing of a conversation, under circumstances evincing an intent to use it, or permit it to be used, in violation of PEN 250.05. Class A misdemeanor.",
    practiceNotes:
      "Possession alone is not enough: the circumstances must evince intent to use or permit use in violation of PEN 250.05, and the text covers wiretapping/mechanical-overhearing devices, not electronic-communication interception as such.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.10",
    practice: ["criminal"],
  },
  {
    id: "pen-250-15",
    lawId: "PEN",
    section: "250.15",
    title: "Failure to report wiretapping",
    chapter: "Penal Law",
    blackletter:
      "A telephone or telegraph corporation, having knowledge of the occurrence of unlawful wiretapping, failing to report it to an appropriate law enforcement officer or agency. Class B misdemeanor.",
    practiceNotes:
      "The duty runs only to telephone/telegraph corporations with knowledge of unlawful wiretapping; it is not a general citizen reporting duty.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.15",
    practice: ["criminal"],
  },
  {
    id: "pen-250-20",
    lawId: "PEN",
    section: "250.20",
    title: "Divulging an eavesdropping warrant",
    chapter: "Penal Law",
    blackletter:
      "Possessing information about the existence or content of an eavesdropping warrant issued under CPL Article 700, or about circumstances attending an application for such a warrant, and disclosing it to another person. Not criminal or unlawful when permitted by CPL 700.65, or when made to a state or federal agency specifically authorized by law to receive eavesdropping-warrant reports, in a legal proceeding, to a law enforcement officer or agency connected with the application, to a legislative committee or temporary state commission, to the telephone or telegraph corporation whose facilities are involved, or to an entity operating an electronic communications service whose facilities are involved. Class A misdemeanor.",
    practiceNotes:
      "Covers application circumstances as well as warrant existence/content; the CPL 700.65 and recipient-based exceptions are part of the offense definition.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.20",
    practice: ["criminal"],
  },
  {
    id: "pen-250-25",
    lawId: "PEN",
    section: "250.25",
    title: "Tampering with private communications",
    chapter: "Penal Law",
    blackletter:
      "Knowing he does not have sender or receiver consent: (1) opening or reading a sealed letter or other sealed private communication; (2) knowing such a communication was opened or read in violation of subdivision one, divulging its contents in whole or part, or a resume of any portion, without sender or receiver consent; (3) obtaining or attempting to obtain from a telephone or telegraph corporation employee, officer or representative, by connivance, deception, intimidation or any other manner, information about the contents or nature of a telephonic or telegraphic communication (law-enforcement obtaining under PEN 250.35 excepted); or (4) being such an employee, officer or representative, knowingly divulging the contents or nature of a telephonic or telegraphic communication (acting under PEN 250.35 excepted). Class B misdemeanor.",
    practiceNotes:
      "Sealed-letter opening, onward divulging of an unlawfully opened communication, and both sides of extracting or leaking telephone/telegraph contents are covered; the PEN 250.35 law-enforcement channel is carved out of subdivisions 3 and 4.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.25",
    practice: ["criminal"],
  },
  {
    id: "pen-250-30",
    lawId: "PEN",
    section: "250.30",
    title: "Unlawfully obtaining communications information",
    chapter: "Penal Law",
    blackletter:
      "Knowing he does not have the authorization of a telephone or telegraph corporation, obtaining or attempting to obtain, by deception, stealth or any other manner, from the corporation or its employee, officer or representative: (1) information concerning identification or location of wires, cables, lines, terminals or other apparatus used in furnishing telephone or telegraph service; or (2) information concerning a record of any communication passing over the corporation's telephone or telegraph lines. Class B misdemeanor.",
    practiceNotes:
      "This reaches infrastructure and records information obtained without corporate authorization, not the contents themselves; contents are PEN 250.25 territory.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.30",
    practice: ["criminal"],
  },
  {
    id: "pen-250-35",
    lawId: "PEN",
    section: "250.35",
    title: "Failing to report criminal communications",
    chapter: "Penal Law",
    blackletter:
      "A telephone or telegraph corporation, or an entity operating an electronic communications service, and any employee, officer or representative with knowledge that the corporation's or entity's facilities are being used to conduct any criminal business, traffic or transaction, must furnish or attempt to furnish to an appropriate law enforcement officer or agency all pertinent information within his possession relating to the matter and cooperate fully with any investigating officer or agency. Knowingly violating that duty is failing to report criminal communications. Class B misdemeanor.",
    practiceNotes:
      "Broader than PEN 250.15: it covers electronic-communications-service entities and their personnel, and the trigger is knowledge of criminal use of the facilities, not only unlawful wiretapping; PEN 250.25 subdivisions 3-4 route through this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.35",
    practice: ["criminal"],
  },
  {
    id: "pen-250-40",
    lawId: "PEN",
    section: "250.40",
    title: "Unlawful surveillance; definitions",
    chapter: "Penal Law",
    blackletter:
      "Definitions for PEN 250.45, 250.50, 250.55 and 250.60. Place and time when a person has a reasonable expectation of privacy: a place and time when a reasonable person would believe he or she could fully disrobe in privacy. Imaging device: any mechanical, digital or electronic viewing device, camera, cellular phone or other instrument capable of recording, storing or transmitting visual images usable to observe a person. Sexual or other intimate parts: male or female genitals, pubic area or buttocks, or the female breast below the top of the nipple, including parts covered only by an undergarment. Broadcast: electronically transmitting a visual image intending it be viewed. Disseminate: give, provide, lend, deliver, mail, send, forward, transfer or transmit, electronically or otherwise, to another person. Publish: disseminate intending dissemination to ten or more persons, or intending sale by another, or post/display/exhibit/circulate/advertise or allow access so as to make images available to the public, or disseminate intending such public availability. Sell: disseminate or publish in exchange for something of value.",
    practiceNotes:
      "The privacy test is the fully-disrobe formulation, and publish has a ten-or-more-persons prong plus public-availability prongs; PEN 245.15 borrows the disseminate/publish meanings from here.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.40",
    practice: ["criminal"],
  },
  {
    id: "pen-250-45",
    lawId: "PEN",
    section: "250.45",
    title: "Unlawful surveillance in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Intentionally using or installing, or permitting use or installation of, an imaging device to surreptitiously view, broadcast or record: (1) for own or another's amusement, entertainment or profit, or to degrade or abuse, a person dressing or undressing or the sexual or other intimate parts of such person at a place and time of reasonable expectation of privacy, without knowledge or consent; (2) the same for own or another's sexual arousal or gratification; (3) for no legitimate purpose, a person in a bedroom, changing room, fitting room, restroom, toilet, bathroom, washroom, shower or motel/hotel/inn guest room, without knowledge or consent, with a rebuttable presumption of no legitimate purpose from use or installation in such a room; (4) without knowledge or consent, under the clothing being worn, the sexual or other intimate parts of a person; or (5) for amusement, entertainment, profit, sexual arousal or gratification, or to degrade or abuse, a person in an identifiable manner engaging in sexual conduct (PEN 130.00(10)), in the same image with another person's sexual or intimate part, at a place and time of reasonable expectation of privacy, without knowledge or consent. Class E felony.",
    practiceNotes:
      "Five distinct prongs with different purpose elements; only subdivision 3 needs no intimate-parts or dressing element, and it carries the rebuttable no-legitimate-purpose presumption. Definitions are in PEN 250.40, exceptions in PEN 250.65.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.45",
    practice: ["criminal"],
  },
  {
    id: "pen-250-50",
    lawId: "PEN",
    section: "250.50",
    title: "Unlawful surveillance in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing unlawful surveillance in the second degree (PEN 250.45) having been previously convicted within the past ten years of unlawful surveillance in the first or second degree. Class D felony.",
    practiceNotes:
      "A pure prior-conviction enhancement: the ten-year window and the first-or-second-degree predicate are the only additions over PEN 250.45.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.50",
    practice: ["criminal"],
  },
  {
    id: "pen-250-55",
    lawId: "PEN",
    section: "250.55",
    title: "Dissemination of an unlawful surveillance image in the second degree",
    chapter: "Penal Law",
    blackletter:
      "With knowledge of the unlawful conduct by which an image or images of the sexual or other intimate parts of another person or persons were obtained, where that conduct would satisfy the essential elements of unlawful surveillance in the first or second degree (PEN 250.50 or 250.45), intentionally disseminating such image or images. Class A misdemeanor.",
    practiceNotes:
      "Knowledge of the unlawful obtaining plus intentional dissemination; selling or publishing, creator/accomplice dissemination, and repeat dissemination are the first-degree forms in PEN 250.60.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.55",
    practice: ["criminal"],
  },
  {
    id: "pen-250-60",
    lawId: "PEN",
    section: "250.60",
    title: "Dissemination of an unlawful surveillance image in the first degree",
    chapter: "Penal Law",
    blackletter:
      "(1) With knowledge of the unlawful conduct by which an image or images of the sexual or other intimate parts of another person or persons were obtained, where that conduct would satisfy the essential elements of unlawful surveillance in the first or second degree (PEN 250.50 or 250.45), selling or publishing such image or images; (2) having created a surveillance image in violation of PEN 250.45 or 250.50, or in violation of another jurisdiction's law including all essential elements of either crime, or having acted as accomplice to such crime or agent of the person who committed it, intentionally disseminating the unlawfully created image; or (3) committing dissemination in the second degree (PEN 250.55) having been previously convicted within the past ten years of dissemination of an unlawful surveillance image in the first or second degree. Class E felony.",
    practiceNotes:
      "Three routes up from PEN 250.55: sell/publish, creator-or-accomplice-or-agent dissemination (including out-of-state creation with all essential elements), and a ten-year prior dissemination conviction.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.60",
    practice: ["criminal"],
  },
  {
    id: "pen-250-65",
    lawId: "PEN",
    section: "250.65",
    title: "Additional provisions",
    chapter: "Penal Law",
    blackletter:
      "PEN 250.45, 250.50, 250.55 and 250.60 do not apply to: (a) law enforcement personnel engaged in their authorized duties; (b) a security system where written notice is conspicuously posted on the premises stating a video surveillance system has been installed for security purposes; or (c) video surveillance devices installed so their presence is clearly and immediately obvious. For PEN 250.55 and 250.60, PEN 235.15(2) and PEN 235.24(1)-(2) also apply.",
    practiceNotes:
      "Posted-notice security systems and obviously-present devices are outside the surveillance offenses entirely; the obscenity-article provisions cross-referenced for dissemination are PEN 235.15(2) and 235.24(1)-(2), both already in this bank.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/250.65",
    practice: ["criminal"],
  },
  {
    id: "pen-260-22",
    lawId: "PEN",
    section: "260.22",
    title: "Facilitating female genital mutilation",
    chapter: "Penal Law",
    blackletter:
      "Knowing that a person intends to engage in circumcising, excising or infibulating the whole or any part of the labia majora or labia minora or clitoris of a person under eighteen years of age, and except as provided in PEN 130.85(2), intentionally aiding the commission or attempted commission of such conduct. Class A misdemeanor.",
    practiceNotes:
      "An aiding offense keyed to knowledge of the intended act against a person under eighteen; the PEN 130.85(2) exception is part of the section and that section is not yet in this bank.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.22",
    practice: ["criminal"],
  },
  {
    id: "pen-260-35",
    lawId: "PEN",
    section: "260.35",
    title: "Misrepresentation by, or on behalf of, a caregiver for a child or children",
    chapter: "Penal Law",
    blackletter:
      "Intentionally making a false written statement about oneself or another while that person is being considered for employment, or while under employment as a caregiver, to a parent or guardian of a child or children or their agent, where the statement contains a materially false representation regarding the caregiver's background related to the ability to safely care for a child or children and a reasonable person would have relied on it in making an employment decision. Caregiver means a person employed or considered for employment to provide fifteen or more hours of care per week to a child or children in the child's or caregiver's home, excluding a child day care provider required to be licensed under the social services law. Class A misdemeanor, but any imprisonment imposed shall not exceed six months.",
    practiceNotes:
      "Written-statement, materiality, safe-care nexus and reasonable-reliance elements all matter; the fifteen-hours-per-week caregiver definition and six-month imprisonment cap are easy to miss.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/260.35",
    practice: ["criminal"],
  },
  {
    id: "pen-263-00",
    lawId: "PEN",
    section: "263.00",
    title: "Definitions",
    chapter: "Penal Law",
    blackletter:
      "Definitions for Article 263. Sexual performance: a performance or part thereof including, for PEN 263.16, sexual conduct by a child less than sixteen, or for PEN 263.05 or 263.15, sexual conduct by a child less than seventeen. Obscene sexual performance: a performance including, for PEN 263.11, sexual conduct by a child less than sixteen, or for PEN 263.10, sexual conduct by a child less than seventeen, in material that is obscene as PEN 235.00 defines it. Sexual conduct: actual or simulated vaginal, oral or anal sexual contact, sexual bestiality, masturbation, sado-masochistic abuse, or lewd exhibition of the genitals. Performance: any play, motion picture, photograph or dance, or any other visual representation exhibited before an audience. Promote: procure, manufacture, issue, sell, give, provide, lend, mail, deliver, transfer, transmute, publish, distribute, circulate, disseminate, present, exhibit or advertise, or offer or agree to do the same. Simulated: explicit depiction of subdivision-three conduct creating the appearance of it and exhibiting any uncovered portion of the breasts, genitals or buttocks. Oral/anal sexual conduct have the PEN 130.00(2) meanings; sado-masochistic abuse has the PEN 235.20(5) meaning. For PEN 263.10, 263.11, 263.15 and 263.16, possession, control and promotion exclude an attorney's conduct where the performance was provided in relation to representing a person under investigation or charged under the Penal Law or as a Family Court Act respondent, limited to representation use for the representation period.",
    practiceNotes:
      "Age cutoffs split by section: under sixteen for PEN 263.16/263.11, under seventeen for PEN 263.05/263.15/263.10; the attorney-representation exclusion in subdivision 9 is part of the definitions, not a separate defense section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/263.00",
    practice: ["criminal"],
  },
  {
    id: "pen-263-05",
    lawId: "PEN",
    section: "263.05",
    title: "Use of a child in a sexual performance",
    chapter: "Penal Law",
    blackletter:
      "Knowing the character and content thereof: employing, authorizing or inducing a child less than seventeen years of age to engage in a sexual performance, or, being a parent, legal guardian or custodian of such child, consenting to the child's participation in a sexual performance. Class C felony.",
    practiceNotes:
      "The production-side offense: employing/authorizing/inducing, plus parent/guardian/custodian consent as an alternative route. Definitions, including the under-seventeen sexual-performance cutoff for this section, are in PEN 263.00.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/263.05",
    practice: ["criminal"],
  },
  {
    id: "pen-263-10",
    lawId: "PEN",
    section: "263.10",
    title: "Promoting an obscene sexual performance by a child",
    chapter: "Penal Law",
    blackletter:
      "Knowing the character and content thereof, producing, directing or promoting any obscene performance which includes sexual conduct by a child less than seventeen years of age, including a performance created or altered by digitization as defined in PEN 245.15. Class D felony.",
    practiceNotes:
      "Obscene-material promoting offense with the under-seventeen cutoff; the digitization clause reaches created-or-altered performances as PEN 245.15 defines digitization. Compare PEN 263.15, the non-obscene promoting offense at the same grade.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/263.10",
    practice: ["criminal"],
  },
  {
    id: "pen-263-11",
    lawId: "PEN",
    section: "263.11",
    title: "Possessing an obscene sexual performance by a child",
    chapter: "Penal Law",
    blackletter:
      "Knowing the character and content thereof, knowingly having in possession or control, or knowingly accessing with intent to view, any obscene performance which includes sexual conduct by a child less than sixteen years of age, including a performance created or altered by digitization as defined in PEN 245.15. Class E felony.",
    practiceNotes:
      "Possession/control and access-with-intent-to-view are separate routes; the possession cutoff is under sixteen, one year lower than the promoting sections. The PEN 263.00 attorney-representation exclusion applies to this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/263.11",
    practice: ["criminal"],
  },
  {
    id: "pen-263-15",
    lawId: "PEN",
    section: "263.15",
    title: "Promoting a sexual performance by a child",
    chapter: "Penal Law",
    blackletter:
      "Knowing the character and content thereof, producing, directing or promoting any performance which includes sexual conduct by a child less than seventeen years of age, including a performance created or altered by digitization as defined in PEN 245.15. Class D felony.",
    practiceNotes:
      "Promoting without the obscenity element PEN 263.10 requires, at the same class D grade and under-seventeen cutoff; promote is broadly defined in PEN 263.00 (procure through advertise, including offers).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/263.15",
    practice: ["criminal"],
  },
  {
    id: "pen-263-16",
    lawId: "PEN",
    section: "263.16",
    title: "Possessing a sexual performance by a child",
    chapter: "Penal Law",
    blackletter:
      "Knowing the character and content thereof, knowingly having in possession or control, or knowingly accessing with intent to view, any performance which includes sexual conduct by a child less than sixteen years of age, including a performance created or altered by digitization as defined in PEN 245.15. Class E felony.",
    practiceNotes:
      "The non-obscene possession offense: possession/control or access with intent to view, under-sixteen cutoff, class E. With PEN 263.00/263.05/263.10/263.11/263.15 this completes Article 263 in this bank.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/263.16",
    practice: ["criminal"],
  },
  {
    id: "pen-230-00",
    lawId: "PEN",
    section: "230.00",
    title: "Prostitution",
    chapter: "Penal Law",
    blackletter:
      "Engaging, agreeing or offering to engage in sexual conduct with another person in return for a fee. Class B misdemeanor.",
    practiceNotes:
      "The seller-side base offense; agree/offer suffices, no completed conduct or payment required. Patronizing (buyer side) is PEN 230.02-230.08; promoting prostitution is PEN 230.15-230.32.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.00",
    practice: ["criminal"],
  },
  {
    id: "pen-230-02",
    lawId: "PEN",
    section: "230.02",
    title: "Patronizing a person for prostitution; definitions",
    chapter: "Penal Law",
    blackletter:
      "A person patronizes a person for prostitution when: (a) pursuant to a prior understanding, paying a fee to another person as compensation for that person or a third person having engaged in sexual conduct with him or her; (b) paying or agreeing to pay a fee pursuant to an understanding that in return that person or a third person will engage in sexual conduct with him or her; or (c) soliciting or requesting another person to engage in sexual conduct with him or her in return for a fee. Person who is patronized means the person with whom the defendant engaged or was to engage in sexual conduct under the understanding, or the person solicited or requested.",
    practiceNotes:
      "Three patronizing routes: payment after the fact under a prior understanding, payment/agreement in advance, and bare solicitation or request for a fee. The patronized-person definition fixes whose age counts in PEN 230.05/230.06/230.08.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.02",
    practice: ["criminal"],
  },
  {
    id: "pen-230-03",
    lawId: "PEN",
    section: "230.03",
    title: "Prostitution in a school zone",
    chapter: "Penal Law",
    blackletter:
      "Being nineteen years of age or older, during the hours school is in session, committing prostitution (PEN 230.00) at a place the person knows or reasonably should know is in a school zone, knowing or reasonably should know the act is within the direct view of children attending the school. School zone (also for PEN 230.08 and 230.19): in, on or within any building, structure, athletic playing field, playground or land within the real property boundary of a public or private elementary, parochial, intermediate, junior high, vocational or high school, or any public sidewalk, street, parking lot, park, playground or private land immediately adjacent to that boundary. Class A misdemeanor.",
    practiceNotes:
      "Age nineteen-plus, school-in-session hours, school-zone knowledge and direct-view-of-children knowledge are all elements; subdivision 2 carries the school-zone definition other sections borrow.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.03",
    practice: ["criminal"],
  },
  {
    id: "pen-230-04",
    lawId: "PEN",
    section: "230.04",
    title: "Patronizing a person for prostitution in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Patronizing a person for prostitution, as PEN 230.02 defines patronizing, with no age element for either party. Class A misdemeanor.",
    practiceNotes:
      "The base buyer-side offense; age of the person patronized is what raises it to PEN 230.05 (under eighteen) or PEN 230.06 (under fifteen/under eleven).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.04",
    practice: ["criminal"],
  },
  {
    id: "pen-230-05",
    lawId: "PEN",
    section: "230.05",
    title: "Patronizing a person for prostitution in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Being eighteen years old or more, patronizing a person for prostitution where the person patronized is less than eighteen years old. Class E felony.",
    practiceNotes:
      "Defendant eighteen-plus and person patronized under eighteen; PEN 230.07 gives a defense where the defendant lacked reasonable grounds to believe the person was under the specified age.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.05",
    practice: ["criminal"],
  },
  {
    id: "pen-230-06",
    lawId: "PEN",
    section: "230.06",
    title: "Patronizing a person for prostitution in the first degree",
    chapter: "Penal Law",
    blackletter:
      "(1) Patronizing a person for prostitution where the person patronized is less than eleven years old; or (2) being eighteen years old or more, patronizing a person for prostitution where the person patronized is less than fifteen years old. Class D felony.",
    practiceNotes:
      "Subdivision 1 has no defendant-age element (person patronized under eleven); subdivision 2 requires defendant eighteen-plus with person patronized under fifteen. PEN 230.07 age-belief defense applies.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.06",
    practice: ["criminal"],
  },
  {
    id: "pen-230-07",
    lawId: "PEN",
    section: "230.07",
    title: "Patronizing a person for prostitution; defense",
    chapter: "Penal Law",
    blackletter:
      "In any prosecution for patronizing a person for prostitution in the first or second degree, or patronizing a person for prostitution in a school zone, it is a defense that the defendant did not have reasonable grounds to believe the person was less than the age specified.",
    practiceNotes:
      "A reasonable-grounds age-belief defense limited to the age-graded patronizing offenses (PEN 230.05, 230.06 and the school-zone offense); it does not apply to base PEN 230.04, which has no age element.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.07",
    practice: ["criminal"],
  },
  {
    id: "pen-230-01",
    lawId: "PEN",
    section: "230.01",
    title: "Prostitution; affirmative defense",
    chapter: "Penal Law",
    blackletter:
      "In any prosecution under PEN 230.00, 230.03, 230.19, 230.20, subdivision 2 of PEN 230.25, subdivision 2 of PEN 230.30 or PEN 230.34-a, it is an affirmative defense that the defendant's participation in the offense was a result of having been a victim of compelling prostitution (PEN 230.33), sex trafficking (PEN 230.34), sex trafficking of a child (PEN 230.34-a), or trafficking in persons under the federal Trafficking Victims Protection Act (22 U.S.C. ch. 78).",
    practiceNotes:
      "Trafficking-victim affirmative defense, limited to the listed sections/subdivisions; it is an affirmative defense, so the defendant carries the burden on it, unlike the PEN 230.07 age-belief defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.01",
    practice: ["criminal"],
  },
  {
    id: "pen-230-08",
    lawId: "PEN",
    section: "230.08",
    title: "Patronizing a person for prostitution in a school zone",
    chapter: "Penal Law",
    blackletter:
      "Being twenty-one years old or more, patronizing a person for prostitution where the person patronized is less than eighteen years old, at a place the defendant knows or reasonably should know is in a school zone (as PEN 230.03(2) defines school zone). Class E felony.",
    practiceNotes:
      "Buyer-side school-zone offense: defendant twenty-one-plus, person patronized under eighteen, school-zone knowledge; unlike PEN 230.03 it has no school-in-session or direct-view element. PEN 230.07 age-belief defense applies.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.08",
    practice: ["criminal"],
  },
  {
    id: "pen-230-10",
    lawId: "PEN",
    section: "230.10",
    title: "Prostitution and patronizing a person for prostitution; no defense",
    chapter: "Penal Law",
    blackletter:
      "In any prosecution for prostitution or patronizing a person for prostitution, the sex of the two parties or prospective parties to the sexual conduct engaged in, contemplated or solicited is immaterial, and it is no defense that (1) such persons were of the same sex, or (2) the person who received, agreed to receive or solicited a fee was a male and the person who paid or agreed or offered to pay such fee was a female.",
    practiceNotes:
      "Sex-of-parties no-defense rule for prostitution and patronizing prosecutions; it negates only the two listed defenses and creates no offense or grade of its own.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.10",
    practice: ["criminal"],
  },
  {
    id: "pen-230-11",
    lawId: "PEN",
    section: "230.11",
    title: "Aggravated patronizing a minor for prostitution in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Being twenty-one years old or more, patronizing a person for prostitution where the person patronized is less than eighteen years old, and engaging in vaginal sexual contact, oral sexual contact, anal sexual contact, or aggravated sexual contact (as PEN 130.00 defines those terms) with the person patronized. Class E felony.",
    practiceNotes:
      "Aggravated patronizing requires the listed sexual contact with the person patronized, not patronizing alone; defendant twenty-one-plus, person patronized under eighteen in current official text.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.11",
    practice: ["criminal"],
  },
  {
    id: "pen-230-12",
    lawId: "PEN",
    section: "230.12",
    title: "Aggravated patronizing a minor for prostitution in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Being eighteen years old or more, patronizing a person for prostitution where the person patronized is less than fifteen years old, and engaging in vaginal sexual contact, oral sexual contact, anal sexual contact, or aggravated sexual contact (as PEN 130.00 defines those terms) with the person patronized. Class D felony.",
    practiceNotes:
      "Middle aggravated-patronizing grade: defendant eighteen-plus, person patronized under fifteen, plus the listed sexual contact; compare PEN 230.11 (twenty-one-plus/under eighteen, class E).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.12",
    practice: ["criminal"],
  },
  {
    id: "pen-230-13",
    lawId: "PEN",
    section: "230.13",
    title: "Aggravated patronizing a minor for prostitution in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Patronizing a person for prostitution where the person patronized is less than eleven years old, or being eighteen years old or more, patronizing a person for prostitution where the person patronized is less than thirteen years old, and in either case engaging in vaginal sexual contact, oral sexual contact, anal sexual contact, or aggravated sexual contact (as PEN 130.00 defines those terms) with the person patronized. Class B felony.",
    practiceNotes:
      "Top aggravated-patronizing grade: no defendant-age element on the under-eleven prong, eighteen-plus on the under-thirteen prong, listed sexual contact required on both.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.13",
    practice: ["criminal"],
  },
  {
    id: "pen-230-15",
    lawId: "PEN",
    section: "230.15",
    title: "Promoting prostitution; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Definitions for Article 230: (1) a person advances prostitution when, acting other than as a person in prostitution or as a patron thereof, knowingly causing or aiding a person to commit or engage in prostitution, procuring or soliciting patrons for prostitution, providing persons or premises for prostitution purposes, operating or assisting in the operation of a house of prostitution or a prostitution enterprise, or engaging in any other conduct designed to institute, aid or facilitate an act or enterprise of prostitution; (2) a person profits from prostitution when, acting other than as a person in prostitution receiving compensation for personally rendered prostitution services, accepting or receiving money or other property pursuant to an agreement or understanding whereby the person participates or is to participate in the proceeds of prostitution activity.",
    practiceNotes:
      "Advance/profit definitions drive every promoting grade (PEN 230.19-230.32); both definitions exclude acting as the person in prostitution, and advance also excludes acting as a patron.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.15",
    practice: ["criminal"],
  },
  {
    id: "pen-230-19",
    lawId: "PEN",
    section: "230.19",
    title: "Promoting prostitution in a school zone",
    chapter: "Penal Law",
    blackletter:
      "Being nineteen years old or more, knowingly advancing or profiting from prostitution that the defendant knows or reasonably should know is or will be committed in violation of PEN 230.03 in a school zone (as PEN 230.03(2) defines school zone) during the hours school is in session. Class E felony.",
    practiceNotes:
      "Promoter-side school-zone offense tied to a PEN 230.03 violation during school hours; PEN 230.01 trafficking-victim affirmative defense covers this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.19",
    practice: ["criminal"],
  },
  {
    id: "pen-230-20",
    lawId: "PEN",
    section: "230.20",
    title: "Promoting prostitution in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Knowingly (1) advancing or profiting from prostitution; or (2) with intent to advance or profit from prostitution, distributing or disseminating to ten or more people in a public place obscene material (as PEN 235.00(1)-(2) defines obscene material) or material that depicts nudity (as PEN 245.10(1) defines nudity). Class A misdemeanor.",
    practiceNotes:
      "Base promoting grade, plus a ten-or-more-people public-distribution prong for obscene/nudity material done with intent to advance or profit; PEN 230.01 affirmative defense covers this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.20",
    practice: ["criminal"],
  },
  {
    id: "pen-230-25",
    lawId: "PEN",
    section: "230.25",
    title: "Promoting prostitution in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Knowingly (1) advancing or profiting from prostitution by managing, supervising, controlling or owning, alone or in association with others, a house of prostitution or a prostitution business or enterprise involving prostitution activity by two or more persons in prostitution, or a business that sells travel-related services knowing the services include or are intended to facilitate travel for the purpose of patronizing a person for prostitution, including to a foreign jurisdiction regardless of prostitution's legality there; or (2) advancing or profiting from prostitution of a person less than nineteen years old. Class D felony.",
    practiceNotes:
      "Enterprise/house-of-prostitution and sex-travel-business prong, or person in prostitution under nineteen; PEN 230.01 affirmative defense covers only subdivision 2.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.25",
    practice: ["criminal"],
  },
  {
    id: "pen-230-30",
    lawId: "PEN",
    section: "230.30",
    title: "Promoting prostitution in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Knowingly (1) advancing prostitution by compelling a person by force or intimidation to engage in prostitution, or profiting from such coercive conduct by another; or (2) advancing or profiting from prostitution of a person less than eighteen years old. Class C felony.",
    practiceNotes:
      "Force/intimidation compulsion prong (including profiting from another's coercion), or person in prostitution under eighteen; PEN 230.01 affirmative defense covers only subdivision 2.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.30",
    practice: ["criminal"],
  },
  {
    id: "pen-230-32",
    lawId: "PEN",
    section: "230.32",
    title: "Promoting prostitution in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Knowingly advancing or profiting from prostitution of a person less than fifteen years old. Class B felony.",
    practiceNotes:
      "Top promoting grade in current official text is a single under-fifteen prong with no defendant-age element; compelling prostitution and sex trafficking are PEN 230.33-230.36; with PEN 230.40/230.45 that completes Article 230 in this bank.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.32",
    practice: ["criminal"],
  },
  {
    id: "pen-230-33",
    lawId: "PEN",
    section: "230.33",
    title: "Compelling prostitution",
    chapter: "Penal Law",
    blackletter:
      "Being eighteen years old or more, knowingly advancing prostitution by compelling a person less than eighteen years old to engage in prostitution, whether by force, intimidation, deception, manipulation, coercion, abuse of a position of power or authority, or abuse of the vulnerability or dependency of the person less than eighteen. Class B felony.",
    practiceNotes:
      "Compulsion of a person under eighteen by an adult, by any of the listed means including deception/manipulation and abuse of vulnerability, not force alone; PEN 230.35 bars treating the under-eighteen person as an accomplice.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.33",
    practice: ["criminal"],
  },
  {
    id: "pen-230-34",
    lawId: "PEN",
    section: "230.34",
    title: "Sex trafficking",
    chapter: "Penal Law",
    blackletter:
      "Intentionally advancing or profiting from prostitution by: (1) unlawfully providing a narcotic drug/preparation, concentrated cannabis, methadone, GHB or flunitrazepan (Rohypnol) to the person patronized with intent to impair judgment; (2) material false statements, misstatements or omissions to induce or maintain prostitution activity; (3) withholding, destroying or confiscating a passport, immigration or government identification document with intent to impair freedom of movement (agency-record correction without threat excepted); (4) requiring prostitution to retire, repay or service a real or purported debt; or (5) force or a scheme/plan/pattern instilling fear of physical injury or death, property damage, felony/unlawful-imprisonment conduct, criminal or deportation charges (reasonable-belief/sole-purpose affirmative defense), exposure of a secret, testimony manipulation, public-servant abuse, or other material harm to health, safety or immigration status. Class B felony.",
    practiceNotes:
      "Five trafficking means, each tied to intentionally advancing or profiting; no age element (child-specific offense is PEN 230.34-a). PEN 230.36 bars treating the person trafficked as an accomplice.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.34",
    practice: ["criminal"],
  },
  {
    id: "pen-230-34-a",
    lawId: "PEN",
    section: "230.34-a",
    title: "Sex trafficking of a child",
    chapter: "Penal Law",
    blackletter:
      "Being twenty-one years old or more, intentionally advancing or profiting from prostitution of a child less than eighteen years old. Knowledge of the child's age is not an element and not knowing, or believing the age to be eighteen or over, is no defense. For this section, advancing means acting other than as a person in prostitution or patron, with intent to cause prostitution, directly engaging in conduct facilitating an act or enterprise of prostitution; profiting means acting other than as the person in prostitution, with intent to facilitate prostitution, accepting money or property under an agreement to participate in prostitution proceeds. Class B felony.",
    practiceNotes:
      "Strict liability as to age and section-specific advance/profit definitions with intent elements, unlike PEN 230.15; defendant twenty-one-plus. PEN 230.01 affirmative defense covers PEN 230.34-a prosecutions of the victim.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.34-A",
    practice: ["criminal"],
  },
  {
    id: "pen-230-35",
    lawId: "PEN",
    section: "230.35",
    title: "Promoting or compelling prostitution; accomplice",
    chapter: "Penal Law",
    blackletter:
      "In a prosecution for promoting prostitution or compelling prostitution, a person less than eighteen years old from whose prostitution activity another person is alleged to have advanced or attempted to advance or profited or attempted to profit shall not be deemed to be an accomplice.",
    practiceNotes:
      "Accomplice bar protecting the under-eighteen person in promoting/compelling prosecutions; compare PEN 230.36 for sex trafficking, which has no age limit.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.35",
    practice: ["criminal"],
  },
  {
    id: "pen-230-36",
    lawId: "PEN",
    section: "230.36",
    title: "Sex trafficking; accomplice",
    chapter: "Penal Law",
    blackletter:
      "In a prosecution for sex trafficking, a person from whose prostitution activity another person is alleged to have advanced or attempted to advance or profited or attempted to profit shall not be deemed to be an accomplice.",
    practiceNotes:
      "Accomplice bar for the person trafficked in a PEN 230.34 prosecution, with no age element; compare PEN 230.35 (promoting/compelling, under eighteen only).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.36",
    practice: ["criminal"],
  },
  {
    id: "pen-230-40",
    lawId: "PEN",
    section: "230.40",
    title: "Permitting prostitution",
    chapter: "Penal Law",
    blackletter:
      "Having possession or control of premises or a vehicle known to be used for prostitution purposes or for advancing prostitution, and failing to make reasonable effort to halt or abate such use. Class B misdemeanor.",
    practiceNotes:
      "Premises/vehicle controller liability turns on knowledge plus failure of reasonable abatement effort, not on advancing or profiting (PEN 230.20).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.40",
    practice: ["criminal"],
  },
  {
    id: "pen-230-45",
    lawId: "PEN",
    section: "230.45",
    title: "Limited immunity from prosecution",
    chapter: "Penal Law",
    blackletter:
      "A victim of or witness to a crime (including one who becomes aware another is a victim) who engaged or allegedly engaged in PEN 230.00 or 230.03 conduct at or in reasonable proximity to the crime or under reasonably related circumstances, and in good faith (not prior to, during or subsequent to an arrest or investigation for that conduct) reports the crime, seeks/receives medically necessary health care, or attempts to assist investigation or prosecution, shall not be charged or prosecuted under PEN 230.00 or 230.03 for that conduct; crime includes an act reasonably appearing to be a crime. If erroneously charged, the victim/witness may request a hearing no later than fifteen days after the charges were filed; legally permissible hearsay is allowed, and clear-and-convincing proof of immunity requires dismissal.",
    practiceNotes:
      "Reporting/health-care/assistance immunity limited to PEN 230.00/230.03 charges; the fifteen-day hearing and clear-and-convincing dismissal route matter when a charge was filed anyway.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/230.45",
    practice: ["criminal"],
  },
  {
    id: "pen-265-00",
    lawId: "PEN",
    section: "265.00",
    title: "Definitions (firearms and other dangerous weapons)",
    chapter: "Penal Law",
    blackletter:
      "Definitions for Penal Law Article 265 and Article 400, including: machine-gun (rapid/automatic discharge with one continuous trigger pull, including a convertible pistol with pistol converter); firearm silencer; firearm (pistol/revolver, shotgun barrel under eighteen inches, rifle barrel under sixteen inches, altered weapon under twenty-six inches overall, assault weapon, or weapon with a fire-control housing component; antique firearm excluded); major component (barrel, slide/cylinder, frame, receiver); switchblade, gravity, pilum ballistic, metal knuckle, automatic and undetectable knives; deface (serial/identification marks); serialized; rifle and shotgun (shoulder-fired, single projectile per trigger pull); loaded firearm (loaded with ammunition, or possessed by one who at the same time possesses ammunition usable to discharge it); serious offense; armor piercing ammunition; disguised gun; semiautomatic; assault weapon (semiautomatic rifle/shotgun/pistol feature tests).",
    practiceNotes:
      "Loaded firearm (subdivision 15) includes simultaneous possession of usable ammunition, not only a round or magazine in the weapon; firearm, assault weapon and serious offense definitions drive PEN 265.01-265.03 grading. Full feature lists are in the official text.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.00",
    practice: ["criminal"],
  },
  {
    id: "pen-265-01",
    lawId: "PEN",
    section: "265.01",
    title: "Criminal possession of a weapon in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Possessing: (1) any firearm, electronic dart/stun gun, switchblade, pilum ballistic or metal knuckle knife, cane sword, billy, blackjack, bludgeon, plastic/metal knuckles, chuka stick, sand bag/club, wrist-brace slingshot or slungshot, shuriken or throwing star; (2) any dagger, dangerous knife, dirk, machete, razor, stiletto, imitation pistol, undetectable knife or other dangerous/deadly instrument or weapon with intent to use it unlawfully against another; (4) a rifle, shotgun, antique/black-powder/muzzle-loading firearm after a felony or serious-offense conviction; (5) any dangerous or deadly weapon while not a United States citizen; (6) a rifle/shotgun while certified not suitable and refusing to yield it on police demand (seizure/retention procedure stated); (7) knowingly, a bullet with explosive designed to detonate on impact; (8) armor piercing ammunition with intent to use it unlawfully against another; (9) a major component while prohibited from possessing a rifle/shotgun, or (second subdivision 9) knowingly a ghost gun while not a licensed gunsmith/dealer, with surrender/serialization exceptions; or (10) knowingly an unserialized or unfinished frame/receiver while not licensed, with surrender/serialization exceptions. Class A misdemeanor.",
    practiceNotes:
      "Per se weapons in subdivision 1 need no unlawful intent; subdivision 2 instruments do. Official text has two subdivisions numbered 9 and no subdivision 3; PEN 265.20 exemptions and PEN 400 licensing decide lawful possession.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.01",
    practice: ["criminal"],
  },
  {
    id: "pen-265-01-a",
    lawId: "PEN",
    section: "265.01-a",
    title: "Criminal possession of a weapon on school grounds",
    chapter: "Penal Law",
    blackletter:
      "Knowingly possessing a rifle, shotgun or firearm in or upon a building or grounds used for educational purposes of any school, college or university (forestry lands of the SUNY college of environmental science and forestry excepted), or upon a school bus as Vehicle and Traffic Law 142 defines it, without written authorization of the educational institution; a school as Education Law 1125(10) defines it may not authorize a teacher, administrator or other employee not primarily employed as a school resource officer, police/peace officer, or security guard with a special armed guard registration card. Class E felony.",
    practiceNotes:
      "Knowing possession plus educational building/grounds or school bus plus no written authorization; the employee-authorization limit is part of the section, not a separate defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.01-A",
    practice: ["criminal"],
  },
  {
    id: "pen-265-01-b",
    lawId: "PEN",
    section: "265.01-b",
    title: "Criminal possession of a firearm",
    chapter: "Penal Law",
    blackletter:
      "(1) Possessing any firearm; or (2) lawfully possessing a firearm before the effective date of the 2013 chapter that added this section, subject to PEN 400.00(16-a) registration, and knowingly failing to register it as that subdivision requires. Class E felony.",
    practiceNotes:
      "Standalone firearm-possession felony distinct from PEN 265.01(1) fourth-degree possession; exemptions (PEN 265.20) and licensing (PEN 400.00) are where lawful possession is decided.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.01-B",
    practice: ["criminal"],
  },
  {
    id: "pen-265-02",
    lawId: "PEN",
    section: "265.02",
    title: "Criminal possession of a weapon in the third degree",
    chapter: "Penal Law",
    blackletter:
      "(1) Committing PEN 265.01(1), (2), (3) or (5) fourth-degree possession after a previous conviction of any crime; (2) possessing an explosive/incendiary bomb or bombshell, firearm silencer, machine-gun or machine-gun-simulating adaptable firearm/weapon; (3) knowingly possessing a defaced machine-gun, firearm, rifle or shotgun (defaced to conceal or prevent detection of a crime or misrepresent identity); (5) possessing three or more firearms, or possessing a firearm outside home/place of business after a felony or Penal Law class A misdemeanor conviction within the preceding five years; (6) knowingly possessing a disguised gun; (7) possessing an assault weapon; (8) possessing a large capacity ammunition feeding device; (9) possessing an unloaded firearm while also committing a drug trafficking felony (PEN 10.00(21)) in the same criminal transaction; or (10) possessing an unloaded firearm while also committing a violent felony offense (PEN 70.02(1)) in the same criminal transaction. Class D felony.",
    practiceNotes:
      "Official text lists no subdivision 4. Prior-conviction, quantity, defaced/disguised, assault-weapon and same-transaction prongs are separate routes; definitions are PEN 265.00.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.02",
    practice: ["criminal"],
  },
  {
    id: "pen-265-04",
    lawId: "PEN",
    section: "265.04",
    title: "Criminal possession of a weapon in the first degree",
    chapter: "Penal Law",
    blackletter:
      "(1) Possessing any explosive substance with intent to use it unlawfully against the person or property of another; or (2) possessing ten or more firearms. Class B felony.",
    practiceNotes:
      "The ten-or-more-firearms prong states no unlawful-intent element; firearm counting turns on the PEN 265.00 definitions. PEN 265.15(4) makes unlicensed possession of the explosive substance presumptive evidence of the unlawful intent.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.04",
    practice: ["criminal"],
  },
  {
    id: "pen-265-05",
    lawId: "PEN",
    section: "265.05",
    title: "Unlawful possession of weapons by persons under sixteen",
    chapter: "Penal Law",
    blackletter:
      "A person under sixteen may not possess any air-gun, spring-gun or other instrument or weapon whose propelling force is a spring or air, any gun or instrument or weapon in or upon which loaded or blank cartridges may be used, any loaded or blank cartridges or ammunition for them, or any dangerous knife; possession of a rifle or shotgun or its ammunition by the holder of a hunting license or permit under Environmental Conservation Law Article 11, used in accordance with that law, is not governed by this section. A violator shall be adjudged a juvenile delinquent.",
    practiceNotes:
      "Age under sixteen is the element and the disposition is a juvenile-delinquent adjudication, not a graded crime; disposing of these items to a person under sixteen is PEN 265.10(5).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.05",
    practice: ["criminal"],
  },
  {
    id: "pen-265-06",
    lawId: "PEN",
    section: "265.06",
    title: "Unlawful possession of a weapon upon school grounds",
    chapter: "Penal Law",
    blackletter:
      "A person age sixteen or older knowingly possessing any air-gun, spring-gun or other instrument or weapon whose propelling force is a spring, air, piston or CO2 cartridge in or upon a building or grounds used for educational purposes of any school, college or university, without the written authorization of the educational institution. Violation.",
    practiceNotes:
      "Air/spring/CO2 weapons only, and only a violation; rifle, shotgun or firearm on school grounds is the class E felony in PEN 265.01-a. Written authorization negates this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.06",
    practice: ["criminal"],
  },
  {
    id: "pen-265-07",
    lawId: "PEN",
    section: "265.07",
    title:
      "Registration and serialization of firearms, rifles, shotguns, finished frames or receivers, and unfinished frames or receivers",
    chapter: "Penal Law",
    blackletter:
      "An unfinished frame or receiver is unserialized material that is not yet the frame or receiver of a firearm, rifle or shotgun but has been shaped or formed to become one and may readily be made functional through milling, drilling or other means. A person licensed as a gunsmith, or required to be, or a dealer in firearms under PEN 400.00, who possesses an unserialized firearm, rifle, shotgun, finished frame or receiver, or unfinished frame or receiver must, on or before the section's effective date and promptly upon taking possession thereafter: (a) engrave, cast, stamp or otherwise conspicuously place a unique serial number and his or her name or recognized abbreviation on it, meeting or exceeding the federal requirements for licensed importers and manufacturers under 18 U.S.C. 923(i) and its regulations at the time of assembly; and (b) register it with the Division of Criminal Justice Services under that division's regulations. Failure to comply is a class E felony.",
    practiceNotes:
      "The serialize-and-register duty runs to licensed or licensable gunsmiths and PEN 400.00 dealers, not to possessors generally; unlicensed ghost-gun and unfinished-frame possession is PEN 265.01(9)-(10).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.07",
    practice: ["criminal"],
  },
  {
    id: "pen-265-08",
    lawId: "PEN",
    section: "265.08",
    title: "Criminal use of a firearm in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Committing any class C violent felony offense as defined in PEN 70.02(1)(b) and either (1) possessing a deadly weapon that is a loaded weapon from which a shot readily capable of producing death or other serious injury may be discharged, or (2) displaying what appears to be a pistol, revolver, rifle, shotgun, machine gun or other firearm. Class C felony.",
    practiceNotes:
      "The underlying violent felony's class drives the degree: class C here, class B in PEN 265.09. The display prong needs only what appears to be a firearm; the possession prong needs a loaded weapon capable of discharging such a shot.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.08",
    practice: ["criminal"],
  },
  {
    id: "pen-265-09",
    lawId: "PEN",
    section: "265.09",
    title: "Criminal use of a firearm in the first degree",
    chapter: "Penal Law",
    blackletter:
      "(1) Committing any class B violent felony offense as defined in PEN 70.02(1)(a) and either (a) possessing a deadly weapon that is a loaded weapon from which a shot readily capable of producing death or other serious injury may be discharged, or (b) displaying what appears to be a pistol, revolver, rifle, shotgun, machine gun or other firearm. Class B felony. (2) Sentencing: on conviction, the court shall impose an additional consecutive five-year sentence on top of the underlying class B violent felony sentence where the person displayed such a loaded weapon in furtherance of the crime, unless the court finds on the record, given the nature and circumstances of the crime and the defendant's history and character, that the additional term would be unduly harsh and that omitting it is consistent with public safety and would not deprecate the seriousness of the crime; the five years plus the underlying indeterminate minimum is the new aggregate minimum, to be served in full without parole or conditional release during it. The sentencing subdivision does not apply where liability for the display rests on another's conduct under PEN 20.00.",
    practiceNotes:
      "The extra consecutive five years attaches to displaying a loaded weapon in furtherance, not to the display-of-apparent-firearm prong alone, and accomplice-only display liability is carved out; the unduly-harsh finding must be on the record.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.09",
    practice: ["criminal"],
  },
  {
    id: "pen-265-10",
    lawId: "PEN",
    section: "265.10",
    title:
      "Manufacture, transport, disposition and defacement of weapons and dangerous instruments and appliances",
    chapter: "Penal Law",
    blackletter:
      "(1) Manufacturing or causing manufacture of a machine-gun, ghost gun, unfinished frame or receiver, firearm silencer, major component of a firearm, assault weapon, large capacity ammunition feeding device or disguised gun: class D felony; a rapid-fire modification device: class E felony; a switchblade, pilum ballistic, metal knuckle or undetectable knife, billy, blackjack, bludgeon, plastic or metal knuckles, throwing star, chuka stick, sandbag, sandclub or slungshot: class A misdemeanor. (2) Transporting or shipping a machine-gun, ghost gun, firearm silencer, assault weapon, large capacity ammunition feeding device or disguised gun, or transporting or shipping five or more firearms as merchandise: class D felony; a rapid-fire modification device: class E felony; as merchandise, a firearm other than an assault weapon or specified knives and bludgeoning instruments: class A misdemeanor. (3) Disposing of a machine-gun, assault weapon, large capacity ammunition feeding device or firearm silencer: class D felony; a rapid-fire modification device: class E felony; knowingly buying, receiving, disposing of or concealing a machine-gun, firearm, large capacity ammunition feeding device, rifle or shotgun defaced to conceal or prevent detection of a crime or to misrepresent its identity: class D felony. (4) Disposing of PEN 265.01(1) weapons, instruments or appliances except a firearm: class A misdemeanor, or class D felony after a previous conviction of any crime. (5) Disposing of PEN 265.05 weapons, instruments, appliances or substances to a person under sixteen: class A misdemeanor. (6) Wilfully defacing a machine-gun, large capacity ammunition feeding device or firearm: class D felony. (7) A person other than a wholesale dealer or PEN 400.00-licensed gunsmith or dealer, lawfully possessing a firearm or semiautomatic rifle, disposing of it without first notifying in writing the licensing officer in New York City and Nassau and Suffolk counties, and elsewhere the Division of State Police at Albany: class A misdemeanor. (8) Intentionally designing or transforming a firearm, rifle, shotgun or machine-gun to resemble a toy gun by altering or concealing its original color or surface, for the purpose of selling it: class D felony. (9) Modifying a microstamping-enabled pistol or microstamping component with intent to prevent production of a microstamp: class B misdemeanor for a first offense, class A misdemeanor for a second or subsequent offense; replacing a damaged or replacement-needing component with another valid one for safe use, or replacing the pin for a legitimate sporting purpose used only for that purpose, is not unlawful. (10) A dealer in firearms or gunsmith who, on or after May 31, 2027, sells, transfers, disposes of, or transports or ships as merchandise a convertible pistol: class D felony. (11) Knowingly selling, offering to sell, transferring, distributing, selling access to, providing or otherwise disposing of digital firearm manufacturing code to a person holding neither both a PEN 400.00 gunsmith license and a valid federal firearms license: class A misdemeanor, with exceptions for reasonable belief the recipient will not use the code to violate subdivision 11 or 12, for transactions where neither party is in New York, and for recipients holding both licenses. (12) Possessing digital firearm manufacturing code with intent to illegally manufacture an item described in PEN 265.00(1), (2), (3) or (3-a), to distribute it in New York to a person the sender knows or reasonably should know is prohibited from possessing the product under PEN 265.02 or 18 U.S.C. 922(g), or to distribute it in New York to a person without both licenses: class A misdemeanor.",
    practiceNotes:
      "Grade turns on the act (manufacture, transport, dispose, deface) crossed with the item; subdivision 10's convertible-pistol dealer ban is dated May 31, 2027 in the current official text, and subdivisions 11-12 cover digital manufacturing code, not only physical weapons.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.10",
    practice: ["criminal"],
  },
  {
    id: "pen-265-11",
    lawId: "PEN",
    section: "265.11",
    title: "Criminal sale of a firearm in the third degree",
    chapter: "Penal Law",
    blackletter:
      "A person not authorized pursuant to law to possess a firearm who unlawfully either (1) sells, exchanges, gives or disposes of a firearm or large capacity ammunition feeding device to another person, or (2) possesses a firearm with intent to sell it. Class D felony.",
    practiceNotes:
      "One firearm (or a large capacity feeding device) is enough, and possess-with-intent-to-sell is the same degree; PEN 265.15(6) makes possession of three or more firearms presumptive evidence of intent to sell.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.11",
    practice: ["criminal"],
  },
  {
    id: "pen-265-12",
    lawId: "PEN",
    section: "265.12",
    title: "Criminal sale of a firearm in the second degree",
    chapter: "Penal Law",
    blackletter:
      "(1) Unlawfully selling, exchanging, giving or disposing of to another five or more firearms; or (2) unlawfully selling, exchanging, giving or disposing of to another person or persons a total of two or more firearms in a period of not more than one year. Class C felony.",
    practiceNotes:
      "Two routes with different counting windows: five or more to another at once, or a two-or-more total spread over not more than one year; the one-year aggregate is the lower threshold and the usual charging trap.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.12",
    practice: ["criminal"],
  },
  {
    id: "pen-265-13",
    lawId: "PEN",
    section: "265.13",
    title: "Criminal sale of a firearm in the first degree",
    chapter: "Penal Law",
    blackletter:
      "(1) Unlawfully selling, exchanging, giving or disposing of to another ten or more firearms; or (2) unlawfully selling, exchanging, giving or disposing of to another person or persons a total of three or more firearms in a period of not more than one year. Class B felony.",
    practiceNotes:
      "Ten or more at once, or three or more in aggregate within one year; compare PEN 265.12 (five at once, two within a year) and PEN 265.11 (a single firearm).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.13",
    practice: ["criminal"],
  },
  {
    id: "pen-265-14",
    lawId: "PEN",
    section: "265.14",
    title: "Criminal sale of a firearm with the aid of a minor",
    chapter: "Penal Law",
    blackletter:
      "A person over eighteen is guilty when a person under sixteen knowingly and unlawfully sells, exchanges, gives or disposes of a firearm in violation of Article 265, and the person over eighteen, acting with the mental culpability required for the commission of that conduct, solicits, requests, commands, importunes or intentionally aids the person under sixteen to engage in it. Class C felony.",
    practiceNotes:
      "The adult's liability is solicitation/aiding of the under-sixteen seller's unlawful firearm sale, with the culpability the underlying conduct requires; the official body's first sentence says criminal sale of a weapon while the title and grading sentence say firearm.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.14",
    practice: ["criminal"],
  },
  {
    id: "pen-265-15",
    lawId: "PEN",
    section: "265.15",
    title: "Presumptions of possession, unlawful intent and defacement",
    chapter: "Penal Law",
    blackletter:
      "Presumptive evidence rules: (1) a machine-gun present in any room, dwelling, structure or vehicle is presumptive evidence of its unlawful possession by all persons occupying the place where it is found; (2) a PEN 265.01, 265.02, 265.03, 265.04 or 265.05 weapon, instrument, appliance or substance present in a stolen vehicle is presumptive evidence of possession by all persons occupying the vehicle when it is found; (3) a firearm, large capacity ammunition feeding device, defaced firearm, rifle, shotgun or feeding device, firearm silencer, explosive or incendiary bomb, bombshell, switchblade, pilum ballistic or metal knuckle knife, dagger, dirk, stiletto, billy, blackjack, plastic or metal knuckles, chuka stick, sandbag, sandclub or slungshot present in an automobile other than a stolen one or a public omnibus is presumptive evidence of possession by all occupants when found, except where it is found on an occupant's person, where the automobile is operated for hire by a duly licensed driver in the due, lawful and proper pursuit of the trade (presumption does not apply to the driver), or where the weapon is a pistol or revolver and an occupant not present under duress holds a valid license to have and carry it concealed; (4) possession of the PEN 265.04 explosive substance by a person not licensed or otherwise authorized to possess it is presumptive evidence of intent to use it unlawfully against another's person or property, and possession of a dagger, dirk, stiletto, dangerous knife or other weapon, instrument, appliance or substance designed, made or adapted primarily as a weapon is presumptive evidence of intent to use it unlawfully against another; (5) possession of a defaced machine-gun, firearm, rifle or shotgun is presumptive evidence the possessor defaced it; (6) possession of three or more firearms is presumptive evidence of possession with intent to sell them.",
    practiceNotes:
      "The automobile presumption in subdivision 3 has three stated exceptions (on an occupant's person, licensed for-hire driver, licensed concealed pistol/revolver occupant not under duress) and does not cover stolen vehicles or public omnibuses, which subdivision 2 handles separately; subdivision 6 supplies the intent-to-sell inference behind PEN 265.11(2).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.15",
    practice: ["criminal"],
  },
  {
    id: "pen-265-01-c",
    lawId: "PEN",
    section: "265.01-c",
    title: "Criminal possession of a rapid-fire modification device",
    chapter: "Penal Law",
    blackletter:
      "Knowingly possessing any rapid-fire modification device. Class A misdemeanor.",
    practiceNotes:
      "Possession alone, knowingly, is the offense; manufacture, transport and disposition of a rapid-fire modification device are class E felonies under PEN 265.10(1)-(3), and PEN 265.20(a) exemptions apply to this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.01-C",
    practice: ["criminal"],
  },
  {
    id: "pen-265-01-d",
    lawId: "PEN",
    section: "265.01-d",
    title: "Criminal possession of a weapon in a restricted location",
    chapter: "Penal Law",
    blackletter:
      "Possessing a firearm, rifle or shotgun and entering into or remaining on or in private property where the person knows or reasonably should know the owner or lessee has not permitted such possession by clear and conspicuous signage indicating that carrying firearms, rifles or shotguns on the property is permitted, or by otherwise giving express consent. Class E felony. Does not apply to police officers (CPL 1.20), designated peace officers (CPL 2.10), qualified or qualified retired law enforcement officers authorized under 18 U.S.C. 926B/926C, registered security guards with a special armed registration card at their employment location during work hours, active-duty military, persons licensed under PEN 400.00(2)(c), (d) or (e) in the course of official duties, persons lawfully taking or attempting to take wildlife under a DEC hunting permit or license or ECL 11-0707/11-0709, or MTA/NYC Transit revenue-control and security employees authorized to carry in the scope of official duties.",
    practiceNotes:
      "The default on private property is no carry: permission must come from clear and conspicuous signage permitting it or express consent, and the knowledge element is knows or reasonably should know permission was not given. Compare PEN 265.01-e sensitive locations, which turns on the place type, not owner permission.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.01-D",
    practice: ["criminal"],
  },
  {
    id: "pen-265-01-e",
    lawId: "PEN",
    section: "265.01-e",
    title: "Criminal possession of a firearm, rifle or shotgun in a sensitive location",
    chapter: "Penal Law",
    blackletter:
      "Possessing a firearm, rifle or shotgun in or upon a sensitive location, knowing or reasonably should know it is a sensitive location. Class E felony. Sensitive locations include: government administration places including courts; health, behavioral health or chemical dependence care locations; places of worship (except persons responsible for security there); libraries, public playgrounds, public parks (not privately held land within a park not dedicated to public use, nor the forest preserve) and zoos; OCFS-licensed/regulated/certified/funded/approved children/youth/young-adult program locations, legally exempt childcare providers and NYC Health Code childcare programs; nursery schools, preschools and summer camps (PEN 265.20(7-c)-(7-e) camp activity preserved); OPWDD, OASAS, OMH and OTDA program locations; homeless, runaway youth, family, adult, domestic violence and emergency shelters and DV residential programs; DOH residential settings; educational institution, college, university, licensed private career school, school district, public/private/charter/non-public/BOCES/special act/preschool special education/disability school and state-operated or state-supported school buildings and grounds; public transportation/transit places, conveyances and vehicles and passenger-transport facilities including airports and stations; on-premise alcohol-consumption establishments and on-premise cannabis-consumption establishments; performance, art entertainment, gaming or sporting event places such as theaters, stadiums, racetracks, museums, amusement parks, performance venues, concerts, exhibits, conference centers, banquet halls and gaming/video lottery facilities; polling places; permitted or heightened-protection restricted public sidewalks/areas identified by clear and conspicuous signage; gatherings to collectively express constitutional rights to protest or assemble; and Times Square as identified by NYC with clear and conspicuous signage. Exempt: qualified/qualified retired law enforcement (18 U.S.C. 926B/926C), police officers, designated peace officers, retired police officers, special-armed-registration security guards at work, active-duty military, PEN 400.00(2)(c)-(e) licensees in official duties, government employees with express written consent for natural resource protection/management, lawful wildlife taking and hunter education/marksmanship/safe-handling training, persons operating a licensed/certified/authorized/funded sensitive-location program from their residence in compliance with applicable rules, MTA/NYC Transit revenue-control/security employees in official duties, lawful historical reenactments/educational programming/motion picture or theatrical productions, museum/historic-site antique storage or display staff in official duties, military ceremonies/funerals/honor guards, and lawful biathlon learning/practice/training/competition including travel for it.",
    practiceNotes:
      "Knowledge is knows or reasonably should know the place is sensitive; the list is place-type based and long, with carve-outs inside it (worship security, park private land/forest preserve, summer-camp activity) and a separate exempt-persons list. A PEN 400.00 carry license is not itself an exemption here.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.01-E",
    practice: ["criminal"],
  },
  {
    id: "pen-265-16",
    lawId: "PEN",
    section: "265.16",
    title: "Criminal sale of a firearm to a minor",
    chapter: "Penal Law",
    blackletter:
      "A person not authorized pursuant to law to possess a firearm who unlawfully sells, exchanges, gives or disposes of a firearm to another person who is or reasonably appears to be less than nineteen years of age and who is not licensed pursuant to law to possess a firearm. Class C felony.",
    practiceNotes:
      "The buyer's age test is is or reasonably appears to be under nineteen, and the buyer must also be unlicensed; the seller must be unauthorized to possess. Compare PEN 265.14, the adult who aids an under-sixteen seller.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.16",
    practice: ["criminal"],
  },
  {
    id: "pen-265-17",
    lawId: "PEN",
    section: "265.17",
    title: "Criminal purchase or disposal of a weapon",
    chapter: "Penal Law",
    blackletter:
      "(1) Knowing he or she is prohibited by law from possessing a firearm, rifle or shotgun because of a prior conviction or other disability rendering him or her ineligible to lawfully possess one in this state, or knowing he or she is the subject of an outstanding warrant of arrest on alleged commission of a felony or serious offense, purchasing or otherwise acquiring a firearm, rifle or shotgun from another person; (2) knowing it would be unlawful for another person to possess a firearm, rifle or shotgun, or knowing another person is the subject of such an outstanding warrant, purchasing or otherwise acquiring one for, on behalf of, or for the use of that other person (straw purchase); or (3) knowing another person is so prohibited, or is the subject of such an outstanding warrant, disposing of a firearm, rifle or shotgun to that other person. Class D felony.",
    practiceNotes:
      "Knowledge is the element in every prong, including knowledge of the outstanding felony/serious-offense warrant; prong 2 is the straw-purchase route and prong 3 the knowing transfer to a prohibited person.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.17",
    practice: ["criminal"],
  },
  {
    id: "pen-265-19",
    lawId: "PEN",
    section: "265.19",
    title: "Aggravated criminal possession of a weapon",
    chapter: "Penal Law",
    blackletter:
      "Committing criminal possession of a weapon in the second degree as defined in PEN 265.03(3) and also committing any violent felony offense as defined in PEN 70.02(1) or a drug trafficking felony as defined in PEN 10.00(21), arising out of the same criminal transaction. Class C felony.",
    practiceNotes:
      "Only the PEN 265.03(3) form of second-degree possession counts, and the violent or drug-trafficking felony must arise from the same criminal transaction.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.19",
    practice: ["criminal"],
  },
  {
    id: "pen-265-20",
    lawId: "PEN",
    section: "265.20",
    title: "Exemptions",
    chapter: "Penal Law",
    blackletter:
      "Exemptions from PEN 265.00(22)(h) and sections 265.01, 265.01-a, 265.01-b, 265.01-c, 265.02, 265.03, 265.04, 265.05, 265.10, 265.11, 265.12, 265.13, 265.15, 265.36, 265.37, 265.50, 265.55 and 270.05, including: (a)(1) possession by NY military when duly authorized, police officers, peace officers, US military/other service in official duty or duly authorized, defense-contract employees where necessary for manufacture/transport/installation/testing, and voluntary surrender to designated State Police, sheriff or local police officials on their terms (immunity only for unlawful possession of what is surrendered; an executor/administrator/lawful possessor of a decedent's weapon may possess up to fifteen days, then must deliver it as directed, with delivery on written request to a licensed/lawfully permitted named person and disposal under PEN 400.05 if no request within one year); (a)(2) prison/jail wardens and heads in official duty; (a)(3) licensed pistol/revolver possession and registered PEN 265.00(22)(e)-(f) weapons, with registration transmission on most license revocations and only PEN 400.00(16-a)(c) punishment for pre-2013 failure to register, but no bar to conviction under PEN 265.01(3) or 265.01-a; (a)(3-a) supervised live-fire range training under PEN 400.00; (a)(4)-(6) noncitizen hunting/trapping/fishing licensees' rifle/shotgun/crossbow/longbow and switchblade, and certificate-of-good-conduct rifle/shotgun possession except class A-I/violent felony convictions; (a)(7)-(7-f) supervised youth range possession (rifle/shotgun age twelve to under sixteen, air/compressed-gas/spring arms, pistol/revolver age fourteen to under twenty-one), licensed and approved pre-license pistol-range use, and more-than-seven-round magazines of ten-round-or-less capacity at ranges/competitions; (a)(8) manufacturers and repair/distribution/research transferees shipping direct to police, sheriffs, prisons/jails or military, or repair-and-return; (a)(9)-(9-a) regular and ordinary firearm transport as merchandise with written notice and withheld delivery for investigation, and licensed manufacturer pistol/revolver transport unloaded in a locked opaque container between business places (NYC only with police commissioner consent); (a)(10) licensed gunsmiths/dealers, except conduct prohibited by PEN 265.10(10); (a)(11) other-state police/sworn peace officers on official business in NY; (a)(12)-(13-a) college target pistol teams, higher-education gun-safety students, and nonresident competitors and convention/exhibition participants within forty-eight hours, unloaded in locked containers with program/registration documentation and home-jurisdiction license/registration; (a)(14) self-defense spray devices (pocket-sized, tear gas/pepper type, no more than 1.33 percent total capsaicinoids by regulation, warning label, directions/first-aid insert with toll-free number, proof of age, no more than two per sale) possessed for protection and used where physical force is justified under Article 35, except persons under eighteen or previously convicted of a felony or any assault (including out-of-state equivalents); (a)(16) disguised guns and assault weapons are not rifle/shotgun/pistol/revolver/firearm for paragraphs 3, 4, 5, 7, 7-a, 7-b, 9, 9-a, 10, 12, 13 and 13-a; (b) auxiliary police batons (24-26 inches, no more than 1.25 inches thick) in cities over one million and Suffolk County when duly authorized with training, never to strike except where deadly physical force is authorized; (c) billies/blackjacks possessed fulfilling NY, sister-state or permitted foreign-government purchase contracts (exempt from PEN 265.01, 265.10, 265.15); (d) automatic knives of an Education Law 216-c cutlery/knife museum and its people acting in museum business (exempt from PEN 265.01(1) and 265.15(4)); (e) qualified retired NY/federal law enforcement officers' duty-issued or duty-purchased large capacity feeding devices and comparable replacements, with qualification within twelve months before retirement and requalification at own expense within three years after retirement and every three years thereafter (exempt from PEN 265.02(8), 265.36, 265.37); (f) PEN 265.10(10) convertible-pistol exemptions for military, police, authorized peace officers, licensed gunsmiths/dealers, private-party transactions through a licensed dealer, pre-May 31, 2027 lawful private owners selling/transferring to dealers/gunsmiths and onward dealer/gunsmith transfers, and immediate-family transfers of pre-May 31, 2027 lawfully owned convertible pistols.",
    practiceNotes:
      "Exemption is section-specific: subdivision a lists the sections it switches off (265.01-d and 265.01-e are not in that list; they carry their own exempt-persons lists), and several paragraphs are conditioned on locked/unloaded transport, documentation, or surrender on official terms. Surrender immunity covers only unlawful possession of the surrendered item.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.20",
    practice: ["criminal"],
  },
  {
    id: "pen-265-25",
    lawId: "PEN",
    section: "265.25",
    title: "Certain wounds to be reported",
    chapter: "Penal Law",
    blackletter:
      "Every bullet wound, gunshot wound, powder burn or other injury arising from or caused by discharge of a gun or firearm, and every wound likely to or that may result in death actually or apparently inflicted by a knife, icepick or other sharp or pointed instrument, shall be reported at once to the police authorities of the city, town or village where the reporting person is located, by the attending/treating physician or, where treated in a hospital, sanitarium or other institution, its manager, superintendent or other person in charge. Failure to report is a class A misdemeanor. Does not apply to wounds, burns or injuries received by a member of the US or NY armed forces in actual performance of duty.",
    practiceNotes:
      "The duty runs to the treating physician or the institution's person in charge, and the report goes to police where the reporter is located, at once; only armed-forces duty injuries are carved out.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.25",
    practice: ["criminal"],
  },
  {
    id: "pen-265-30",
    lawId: "PEN",
    section: "265.30",
    title: "Certain convictions to be reported",
    chapter: "Penal Law",
    blackletter:
      "Every conviction under Article 265 or PEN 400.00 of a person who is not a citizen of the United States shall be certified to the proper officer of the United States government by the district attorney of the county in which the conviction was had.",
    practiceNotes:
      "A certification duty on the county district attorney, triggered by noncitizen status plus an Article 265 or PEN 400.00 conviction; the section states no penalty.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.30",
    practice: ["criminal"],
  },
  {
    id: "pen-265-35",
    lawId: "PEN",
    section: "265.35",
    title: "Prohibited use of weapons",
    chapter: "Penal Law",
    blackletter:
      "(1) Hunting with a dangerous weapon in any county wholly embraced within the territorial limits of a city: class A misdemeanor. (2) Wilfully discharging a loaded firearm or other gunpowder gun at an aircraft in motion in the air or in motion or stationary on the ground, or at a railway/street railroad train, locomotive, car, bus or vehicle on such railway, railroad or public highway: class D felony if any person's safety is endangered, otherwise class E felony. (3) Otherwise than in self defense or discharge of official duty: (a) wilfully discharging firearms, air-guns or other weapons or throwing deadly missiles in a public place or any place where a person is to be endangered, or in Putnam County within one-quarter mile of an occupied school building other than under supervised authorized instruction, although no injury ensues; (b) intentionally, without malice, pointing or aiming a firearm or gunpowder gun at or toward another person; (c) discharging a firearm or gunpowder gun without injury while intentionally, without malice, aimed at or toward a person; or (d) maiming or injuring another by discharge of a firearm or gunpowder gun pointed or aimed intentionally but without malice at that person: class A misdemeanor.",
    practiceNotes:
      "Subdivision 3 is the intentional-but-without-malice pointing/discharging family and expressly excludes self defense and official duty; subdivision 2 grades by whether safety was endangered, not by injury.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.35",
    practice: ["criminal"],
  },
  {
    id: "pen-265-37",
    lawId: "PEN",
    section: "265.37",
    title: "Unlawful possession of certain ammunition feeding devices",
    chapter: "Penal Law",
    blackletter:
      "Knowingly possessing an ammunition feeding device containing more than seven rounds of ammunition is unlawful. In the possessor's home: first offense a violation with a $200 fine, each subsequent offense a class B misdemeanor with a $200 fine and up to three months' imprisonment. Anywhere other than the home: first offense a class B misdemeanor with a $200 fine and up to six months' imprisonment, each subsequent offense a class A misdemeanor.",
    practiceNotes:
      "This is rounds loaded (more than seven), not device capacity; large capacity feeding device possession is PEN 265.02(8). Home versus elsewhere and first versus subsequent offense drive the grade, and PEN 265.20(a)/(e) exemptions apply.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.37",
    practice: ["criminal"],
  },
  {
    id: "pen-265-40",
    lawId: "PEN",
    section: "265.40",
    title: "Purchase of rifles and/or shotguns in contiguous states",
    chapter: "Penal Law",
    blackletter:
      "A contiguous state is any state with any portion of its border in common with New York's border; other terms take their Gun Control Act of 1968 (18 U.S.C. 921) meanings. A New York resident may lawfully purchase or otherwise obtain a rifle and/or shotgun in a contiguous state and receive or transport it into New York, provided the person is otherwise eligible to possess a rifle and/or shotgun under New York law.",
    practiceNotes:
      "A permission, not an offense: it covers rifles/shotguns only, contiguous states only, and only for a resident otherwise eligible to possess under NY law.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.40",
    practice: ["criminal"],
  },
  {
    id: "pen-265-45",
    lawId: "PEN",
    section: "265.45",
    title: "Failure to safely store rifles, shotguns, and firearms",
    chapter: "Penal Law",
    blackletter:
      "Version effective until January 19, 2027: an owner or custodian of a rifle, shotgun or firearm shall not store or otherwise leave it out of immediate possession or control without first securely locking it in an appropriate safe storage depository or rendering it incapable of being fired by a gun locking device appropriate to that weapon; and no person shall store or leave one out of immediate possession or control inside a vehicle without first removing the ammunition and securely locking it in an appropriate safe storage depository out of sight from outside the vehicle (police officers, qualified law enforcement officers under 18 U.S.C. 926B and US/NY military in official duty complying with applicable storage standards excepted). A safe storage depository is a fire, impact and tamper resistant safe or secure container incapable of being opened without its key, keypad, combination or other unlocking mechanism; a glove compartment is not one for vehicle storage; stricter local safe-storage acts are not superseded. No violation where a person obtained the weapon as a result of unlawful entry, or in a lawful act of self-defense or defense of another. A violation. Version effective January 19, 2027 (first degree, class A misdemeanor): subdivision one is narrowed to owners/custodians residing with a person under eighteen, a person known or reasonably known to be prohibited by an extreme risk protection order or 18 U.S.C. 922(g)(1), (4), (8) or (9), or a person known or reasonably known to be prohibited based on a felony or serious-offense conviction; vehicle, depository and local-act rules carry over; lawful under-eighteen access under PEN 265.20(a)(7)/(7-e) or ECL Article 11 hunting license/permit use is not a violation.",
    practiceNotes:
      "Two versions with a January 19, 2027 changeover: check the offense date. The current version is a violation with unlawful-entry and self-defense carve-outs; the incoming first-degree version is a class A misdemeanor keyed to residing with a minor or prohibited person, with youth lawful-use carve-outs instead.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.45",
    practice: ["criminal"],
  },
  {
    id: "pen-265-50",
    lawId: "PEN",
    section: "265.50",
    title: "Criminal manufacture, sale, or transport of an undetectable firearm, rifle or shotgun",
    chapter: "Penal Law",
    blackletter:
      "Knowingly manufacturing, causing to be manufactured, selling, exchanging, giving, disposing of, transporting, shipping, or possessing with intent to sell: (1) any firearm, rifle or shotgun that, after removal of grips, stocks and magazines, is not detectable by a metal detector calibrated to detect the Security Exemplar as defined under 18 U.S.C. 922(p); or (2) any major component of a firearm, rifle or shotgun that, if subject to detection devices commonly used at airports for security screening, does not generate an image adequately displaying the shape of the component. Class D felony.",
    practiceNotes:
      "The supply-side undetectable offense; mere knowing possession is PEN 265.55, a class E felony. PEN 265.20(a) exemptions list this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.50",
    practice: ["criminal"],
  },
  {
    id: "pen-265-55",
    lawId: "PEN",
    section: "265.55",
    title: "Criminal possession of an undetectable firearm, rifle or shotgun",
    chapter: "Penal Law",
    blackletter:
      "Knowingly possessing: (1) any firearm, rifle or shotgun that, after removal of grips, stocks and magazines, is not detectable by a metal detector calibrated to detect the Security Exemplar as defined under 18 U.S.C. 922(p); or (2) any major component of a firearm, rifle or shotgun that, if subject to detection devices commonly used at airports for security screening, does not generate an image adequately displaying the shape of the component. Class E felony.",
    practiceNotes:
      "Possession counterpart to PEN 265.50 manufacture/sale/transport (class D). PEN 265.20(a) exemptions list this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.55",
    practice: ["criminal"],
  },
  {
    id: "pen-265-60",
    lawId: "PEN",
    section: "265.60",
    title: "Criminal sale of a ghost gun in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Knowing or having reason to know it is a ghost gun, selling, exchanging, giving or disposing of a ghost gun to another person. Not guilty where the person voluntarily surrenders the ghost gun to a law enforcement official designated under PEN 265.20(a)(1)(f), or within six months after the section's effective date sells, exchanges, gives or disposes of it to a gunsmith licensed under PEN 400.00. Class E felony.",
    practiceNotes:
      "Knowledge is knows or has reason to know it is a ghost gun; voluntary surrender to a designated official is a complete carve-out, and the licensed-gunsmith route was time-limited to six months after the effective date.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.60",
    practice: ["criminal"],
  },
  {
    id: "pen-265-65",
    lawId: "PEN",
    section: "265.65",
    title: "Criminal purchase of a semiautomatic rifle",
    chapter: "Penal Law",
    blackletter:
      "Purchasing or taking possession of a semiautomatic rifle without possessing a license to purchase or take possession of a semiautomatic rifle as provided in PEN 400.00(2). Class A misdemeanor for the first offense, class E felony for subsequent offenses.",
    practiceNotes:
      "The buyer-side semiautomatic rifle license offense; the seller side is PEN 265.66. Grade turns on first versus subsequent offense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.65",
    practice: ["criminal"],
  },
  {
    id: "pen-265-66",
    lawId: "PEN",
    section: "265.66",
    title: "Criminal sale of a semiautomatic rifle",
    chapter: "Penal Law",
    blackletter:
      "Knowing or having reason to know it is a semiautomatic rifle, selling, exchanging, giving or disposing of a semiautomatic rifle to another person who does not possess a license to purchase or take possession of a semiautomatic rifle as provided in PEN 400.00(2). Class E felony.",
    practiceNotes:
      "Seller-side counterpart to PEN 265.65; the seller's knowledge goes to the rifle being semiautomatic, and the buyer's lack of the PEN 400.00(2) license completes the offense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/265.66",
    practice: ["criminal"],
  },
  {
    id: "pen-270-00",
    lawId: "PEN",
    section: "270.00",
    title: "Unlawfully dealing with fireworks and dangerous fireworks",
    chapter: "Penal Law",
    blackletter:
      "Fireworks includes display fireworks, articles pyrotechnic, special effects, aerial/audible consumer fireworks (sky rockets, bottle rockets, missile rockets, helicopters, aerial spinners, roman candles, mines, shell devices, reloadables, firecrackers, chasers, metal wire handheld sparklers), blank cartridges and explosive preparations, and sparkling devices (ground-based/hand-held spark-shower fountains and wooden sparklers within stated gram limits, plus party poppers and snappers); dangerous fireworks are fireworks capable of causing serious physical injury such as firecrackers over fifty milligrams, torpedoes, skyrockets/rockets, Roman candles and bombs (in cities of one million or more, also sparklers over ten inches or one-fourth inch diameter and chasers). Railroad/marine flares, paper-cap toy devices, bank security devices within limits, and (except in cities of one million or more) sparkling devices are excluded. Except as otherwise provided or with a PEN 405.00 permit: offering/exposing for sale, selling or furnishing fireworks or dangerous fireworks is a class B misdemeanor, a class A misdemeanor if valued at five hundred dollars or more; possessing, using or exploding them is a violation; selling/furnishing dangerous fireworks, fireworks or sparkling devices to a person under eighteen is a class A misdemeanor, and a class E felony for dangerous fireworks to an under-eighteen after a conviction under that subparagraph within the preceding five years. Possession valued at one hundred fifty dollars or more is a presumption of intent to offer or expose for sale. Exceptions cover out-of-state transportation, railroad/motor-vehicle signaling devices, blasting high explosives, US military and government use, and permitted motion picture/television/entertainment use, transport and storage; wholesale sparkling-device sales to authorized organizations/individuals, blank cartridges for entertainment/signal/dog purposes, out-of-city sparkling-device manufacture/sale, and (outside cities of one million or more) possession of sparkling devices lawfully obtained in another jurisdiction are not prohibited. Ammunition sales are not restricted by this section, except a firearms dealer selling ammunition designed exclusively for a pistol or revolver to a person not authorized to possess one is a class B misdemeanor.",
    practiceNotes:
      "Value thresholds drive grading: $150 possession presumes sale intent, $500 sale value elevates to class A. Sparkling devices are the carve-out outside NYC-sized cities, but sale to under-eighteen is still class A, and the repeat dangerous-fireworks-to-minor sale is the felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.00",
    practice: ["criminal"],
  },
  {
    id: "pen-270-05",
    lawId: "PEN",
    section: "270.05",
    title: "Unlawfully possessing or selling noxious material",
    chapter: "Penal Law",
    blackletter:
      "Noxious material is any container containing a drug or other substance capable of generating offensive, noxious or suffocating fumes, gases or vapors, or capable of immobilizing a person. Possessing such material under circumstances evincing intent to use it or cause it to be used to inflict physical injury or annoyance, damage another's property, or disturb the public peace is unlawful possession; possession is presumptive evidence of that intent. Bank security devices as described in PEN 270.00(1) may lawfully be stored, possessed, transported, used or discharged by banks and similar institutions and manufactured, stored, possessed, transported or sold to them. A person eighteen or older may lawfully possess a self-defense spray device as defined in PEN 265.20(a)(14) in accordance with that paragraph. Selling a self-defense spray device not authorized in accordance with PEN 265.20(a)(15) is unlawful selling. Class B misdemeanor.",
    practiceNotes:
      "Possession alone is presumptive evidence of the intent element, but lawful self-defense spray possession by an adult under PEN 265.20(a)(14) is expressly not unlawful; unauthorized spray sales are the selling prong.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.05",
    practice: ["criminal"],
  },
  {
    id: "pen-270-10",
    lawId: "PEN",
    section: "270.10",
    title: "Creating a hazard",
    chapter: "Penal Law",
    blackletter:
      "(1) Having discarded in any place where it might attract children a container with a compartment of more than one and one-half cubic feet capacity and a door or lid which locks or fastens automatically when closed and cannot easily be opened from the inside, failing to remove the door, lid, locking or fastening device; or (2) being the owner or otherwise having possession of property on which an abandoned well or cesspool is located, failing to cover it with suitable protective construction. Class B misdemeanor.",
    practiceNotes:
      "Two omission prongs: the discarded refrigerator-type container where children might be attracted, and the uncovered abandoned well or cesspool on property the person owns or possesses.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.10",
    practice: ["criminal"],
  },
  {
    id: "pen-270-15",
    lawId: "PEN",
    section: "270.15",
    title: "Unlawfully refusing to yield a party line",
    chapter: "Penal Law",
    blackletter:
      "A party line is a subscriber's line telephone circuit of two or more main telephone stations, each with a distinctive ring or telephone number; an emergency call is a call to a police or fire department, or for medical aid or ambulance service, necessitated by a situation where human life or property is in jeopardy and prompt summoning of aid is essential. Being informed that a party line is needed for an emergency call and refusing immediately to relinquish the line is unlawful refusing to yield a party line. Class B misdemeanor.",
    practiceNotes:
      "The trigger is being informed the line is needed for an emergency call; refusal must be of immediate relinquishment.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.15",
    practice: ["criminal"],
  },
  {
    id: "pen-270-20",
    lawId: "PEN",
    section: "270.20",
    title: "Unlawful wearing of body armor",
    chapter: "Penal Law",
    blackletter:
      "Acting alone or with one or more other persons, committing any violent felony offense defined in PEN 70.02 while possessing a firearm, rifle or shotgun and, in the course of and in furtherance of such crime, wearing body armor. Body armor is any product that is a personal protective body covering intended to protect against gunfire, whether worn alone or sold as a complement to another product or garment. Class E felony.",
    practiceNotes:
      "All three must coincide: a PEN 70.02 violent felony, possession of a firearm/rifle/shotgun, and wearing body armor in the course of and in furtherance of the crime; accomplice conduct counts.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.20",
    practice: ["criminal"],
  },
  {
    id: "pen-270-25",
    lawId: "PEN",
    section: "270.25",
    title: "Unlawful fleeing a police officer in a motor vehicle in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Knowing he or she has been directed to stop his or her motor vehicle by a uniformed police officer or a marked police vehicle by activation of either the lights or the lights and siren of such vehicle, thereafter attempting to flee such officer or vehicle by driving at speeds equal to or exceeding twenty-five miles per hour above the speed limit or engaging in reckless driving as defined by Vehicle and Traffic Law 1212. Class A misdemeanor.",
    practiceNotes:
      "Knowledge of the direction to stop, from a uniformed officer or marked vehicle with lights or lights and siren, plus flight at 25+ mph over the limit or reckless driving; serious physical injury elevates to PEN 270.30 second degree.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.25",
    practice: ["criminal"],
  },
  {
    id: "pen-270-21",
    lawId: "PEN",
    section: "270.21",
    title: "Unlawful purchase of body armor",
    chapter: "Penal Law",
    blackletter:
      "Not being engaged or employed in an eligible profession, knowingly purchasing or taking possession of body armor as defined in PEN 270.20(2). Eligible professions include police officers as defined in CPL 1.20, peace officers as defined in CPL 2.10, persons in military service in New York or military or other service for the United States, and other professions designated by the Department of State under Executive Law 144-a. Class A misdemeanor for a first offense, class E felony for any subsequent offense.",
    practiceNotes:
      "Buyer-side body-armor ban; the official article table of contents still captions this and PEN 270.22 as body vest while the section text says body armor. Eligible-profession status is the whole defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.21",
    practice: ["criminal"],
  },
  {
    id: "pen-270-22",
    lawId: "PEN",
    section: "270.22",
    title: "Unlawful sale of body armor",
    chapter: "Penal Law",
    blackletter:
      "Selling, exchanging, giving or disposing of body armor as defined in PEN 270.20(2) to an individual the seller knows or reasonably should have known is not engaged or employed in an eligible profession as defined in PEN 270.21. Class A misdemeanor for the first offense, class E felony for any subsequent offense.",
    practiceNotes:
      "Seller-side counterpart to PEN 270.21, with a know-or-reasonably-should-have-known standard as to the buyer's ineligibility; General Business Law 396-eee separately restricts sale/delivery.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.22",
    practice: ["criminal"],
  },
  {
    id: "pen-270-30",
    lawId: "PEN",
    section: "270.30",
    title: "Unlawful fleeing a police officer in a motor vehicle in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Committing unlawful fleeing a police officer in a motor vehicle in the third degree as defined in PEN 270.25, and as a result of such conduct a police officer or a third person suffers serious physical injury. Class E felony.",
    practiceNotes:
      "Result-aggravated fleeing: the PEN 270.25 flight plus serious physical injury to an officer or third person caused by the conduct; death elevates to PEN 270.35.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.30",
    practice: ["criminal"],
  },
  {
    id: "pen-270-35",
    lawId: "PEN",
    section: "270.35",
    title: "Unlawful fleeing a police officer in a motor vehicle in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing unlawful fleeing a police officer in a motor vehicle in the third degree as defined in PEN 270.25, and as a result of such conduct a police officer or a third person is killed. Class D felony.",
    practiceNotes:
      "Highest fleeing grade turns on a death resulting from the PEN 270.25 flight; serious physical injury short of death is PEN 270.30 second degree.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.35",
    practice: ["criminal"],
  },
  {
    id: "pen-270-40",
    lawId: "PEN",
    section: "270.40",
    title: "Unlawfully installing a gas meter",
    chapter: "Penal Law",
    blackletter:
      "Gas meter means any gas meter that measures usage of any end use customer of gas services. Installing the gas meter, or being the owner of the premises where the meter is unlawfully installed and knowing it was unlawfully installed. A meter is unlawfully installed when installed by any person other than a person acting on behalf of a utility corporation subject to Public Service Commission jurisdiction, unless that person has received a permit to install the gas meter from the appropriate permitting authority. Class B misdemeanor.",
    practiceNotes:
      "Two prongs: the installer, and the knowing premises owner. Utility-corporation installers and permit holders are the lawful routes.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/270.40",
    practice: ["criminal"],
  },
  {
    id: "pen-275-00",
    lawId: "PEN",
    section: "275.00",
    title: "Definitions",
    chapter: "Penal Law",
    blackletter:
      "Definitions for Article 275 (unauthorized recording): person means any individual, firm, partnership, corporation or association; owner means the person who owns or has the exclusive United States license to reproduce or distribute copies of sounds fixed in a master recording, or who owns the rights to record or authorize recording of a live performance; fixed means embodied in a recording by or under the author's authority sufficiently permanently to be perceived, reproduced or communicated for more than transitory duration; performer means the person or persons appearing in a performance; performance means a live or transmitted recitation, rendering or playing of images, musical, spoken or other sounds, or a combination, in an audible sequence; recording means an original record, disc, tape, cassette, wire, film, hard drive, flash drive, memory card or other storage medium on which sounds or images are or can be recorded, or a copy duplicating the original in whole or part.",
    practiceNotes:
      "Owner, fixed, performer, performance and recording definitions drive every Article 275 offense; recording expressly includes hard drives, flash drives and memory cards.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.00",
    practice: ["criminal"],
  },
  {
    id: "pen-275-05",
    lawId: "PEN",
    section: "275.05",
    title: "Manufacture of unauthorized recordings in the second degree",
    chapter: "Penal Law",
    blackletter:
      "(1) Knowingly and without the owner's consent, transferring or causing to be transferred any sound recording with intent to rent or sell it, cause it to be rented or sold for profit, or use it to promote the sale of any product; or (2) transporting within this state, for commercial advantage or private financial gain, a recording knowing the sounds were reproduced or transferred without the owner's consent. Applies only to sound recordings initially fixed prior to February 15, 1972. Class A misdemeanor.",
    practiceNotes:
      "Pre-1972 fixation limit is the key scope point: this section reaches only sound recordings initially fixed before February 15, 1972.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.05",
    practice: ["criminal"],
  },
  {
    id: "pen-275-10",
    lawId: "PEN",
    section: "275.10",
    title: "Manufacture of unauthorized recordings in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing manufacture of unauthorized recordings in the second degree as defined in PEN 275.05 and either (1) having previously been convicted of that crime within the past five years, or (2) committing it by manufacture of one thousand unauthorized sound recordings. Applies only to sound recordings initially fixed prior to February 15, 1972. Class E felony.",
    practiceNotes:
      "Elevation by five-year prior PEN 275.05 conviction or one thousand unauthorized sound recordings; the pre-1972 fixation limit carries over.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.10",
    practice: ["criminal"],
  },
  {
    id: "pen-275-15",
    lawId: "PEN",
    section: "275.15",
    title: "Manufacture or sale of an unauthorized recording of a performance in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Knowingly and without the performer's consent, recording or fixing or causing to be recorded or fixed a performance, with intent to sell or rent or cause it to be sold or rented, or to use it to promote the sale of any product; or knowingly possessing, transporting or advertising for sale, resale or rental, or selling, reselling, renting or offering for rental, sale or resale, any recording the person knows was produced in violation of this section. Class A misdemeanor.",
    practiceNotes:
      "Bootleg-performance offense: consent runs from the performer, not the recording owner, and downstream knowing possession/transport/advertising for sale is included.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.15",
    practice: ["criminal"],
  },
  {
    id: "pen-275-20",
    lawId: "PEN",
    section: "275.20",
    title: "Manufacture or sale of an unauthorized recording of a performance in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing manufacture or sale of an unauthorized recording of a performance in the second degree as defined in PEN 275.15 and either (1) having previously been convicted of that crime within the past five years, or (2) the commission involves at least one thousand unauthorized sound recordings or at least one hundred unauthorized audio-visual recordings. Class E felony.",
    practiceNotes:
      "Elevation by five-year prior PEN 275.15 conviction, or volume: 1,000 sound or 100 audio-visual unauthorized recordings.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.20",
    practice: ["criminal"],
  },
  {
    id: "pen-275-25",
    lawId: "PEN",
    section: "275.25",
    title: "Advertisement or sale of unauthorized recordings in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Knowingly advertising, offering for sale, resale or rental, or selling, reselling, renting, distributing or possessing for any such purpose, any recording produced or transferred without the owner's consent. Applies only to sound recordings initially fixed prior to February 15, 1972. Class A misdemeanor.",
    practiceNotes:
      "Downstream distribution counterpart to PEN 275.05 manufacture, with the same pre-1972 fixation limit; possession must be for sale/resale/rental purposes.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.25",
    practice: ["criminal"],
  },
  {
    id: "pen-275-30",
    lawId: "PEN",
    section: "275.30",
    title: "Advertisement or sale of unauthorized recordings in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing advertisement or sale of unauthorized recordings in the second degree as defined in PEN 275.25 and either (1) having previously been convicted of that crime within the past five years, or (2) the commission involves at least one thousand unauthorized sound recordings or at least one hundred unauthorized audiovisual recordings. Class E felony.",
    practiceNotes:
      "Elevation by five-year prior PEN 275.25 conviction, or volume: 1,000 sound or 100 audiovisual unauthorized recordings.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.30",
    practice: ["criminal"],
  },
  {
    id: "pen-275-32",
    lawId: "PEN",
    section: "275.32",
    title: "Unlawful operation of a recording device in a motion picture or live theater in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Operating a recording device in a motion picture theater or live theater without authority or written permission from the operator. Recording device means a photographic or video camera, or any audiovisual recording function of any device used for recording the sound or picture of a motion picture; operator means the owner or lessee or their authorized agent or employee; motion picture theater means a theater, screening room, auditorium or other venue utilized primarily for exhibition of a motion picture at the time of the offense; live theater means a concert hall, recital hall, theater or auditorium where a musical, dramatic, dance or other stage rendition is presented by professional performers appearing in person before a ticketed or otherwise authorized audience, excluding student school/college renditions and children's camp or similar programs. Violation.",
    practiceNotes:
      "Base theater-camcording offense is only a violation; written operator permission negates it, and school/college student and children's camp renditions are excluded from live theater.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.32",
    practice: ["criminal"],
  },
  {
    id: "pen-275-33",
    lawId: "PEN",
    section: "275.33",
    title: "Unlawful operation of a recording device in a motion picture or live theater in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Violating PEN 275.32 (1) for financial profit or commercial purposes, or (2) where the material recorded is fifteen or more minutes, or all or a substantial portion, of the motion picture or live theatrical performance, or (3) after a conviction within the past five years of violating PEN 275.32, PEN 275.34 or this section. Class A misdemeanor.",
    practiceNotes:
      "Elevation turns on profit/commercial purpose, fifteen-minutes-or-substantial-portion length, or a five-year prior theater-recording conviction.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.33",
    practice: ["criminal"],
  },
  {
    id: "pen-275-34",
    lawId: "PEN",
    section: "275.34",
    title: "Unlawful operation of a recording device in a motion picture or live theater in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing unlawful operation of a recording device in a motion picture or live theater in the second degree as defined in PEN 275.33 after having previously been convicted within the past ten years of violating PEN 275.33 or this section. Class E felony.",
    practiceNotes:
      "Felony elevation needs a ten-year prior PEN 275.33 or 275.34 conviction; a prior third-degree violation alone does not elevate to first degree.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.34",
    practice: ["criminal"],
  },
  {
    id: "pen-275-35",
    lawId: "PEN",
    section: "275.35",
    title: "Failure to disclose the origin of a recording in the second degree",
    chapter: "Penal Law",
    blackletter:
      "For commercial advantage or private financial gain, knowingly advertising or offering for sale, resale or rental, or selling, reselling or renting, or possessing for such purposes, a recording whose cover, box, jacket or label does not clearly and conspicuously disclose the actual name and address of the manufacturer or the name of the performer or principal artist. Omitting the manufacturer's actual name and address, omitting the performer or principal artist name, or omitting both, constitutes the failure to disclose. Class A misdemeanor.",
    practiceNotes:
      "Labeling offense, not a copying offense: either omission alone suffices, and commercial advantage or private financial gain plus knowledge are required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.35",
    practice: ["criminal"],
  },
  {
    id: "pen-275-40",
    lawId: "PEN",
    section: "275.40",
    title: "Failure to disclose the origin of a recording in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing failure to disclose the origin of a recording in the second degree as defined in PEN 275.35 and either (1) having been convicted of failure to disclose the origin of a recording in the first or second degree within the past five years, or (2) the commission involves at least one hundred unauthorized sound recordings or at least one hundred unauthorized audiovisual recordings. Class E felony.",
    practiceNotes:
      "Volume threshold here is 100 sound or 100 audiovisual recordings, lower than the 1,000-sound thresholds in PEN 275.10, 275.20 and 275.30.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.40",
    practice: ["criminal"],
  },
  {
    id: "pen-275-45",
    lawId: "PEN",
    section: "275.45",
    title: "Limitations of application",
    chapter: "Penal Law",
    blackletter:
      "Article 275 does not apply to (a) any broadcaster who, in connection with or as part of a radio, television or cable broadcast transmission, or for archival preservation, transfers recorded sounds or images, or (b) any person who transfers such sounds or images for personal use and without profit for the transfer. The article neither enlarges nor diminishes the rights of parties in civil litigation.",
    practiceNotes:
      "Broadcaster/archival and personal-use-without-profit transfers are carved out of the whole article; civil rights are expressly unaffected.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/275.45",
    practice: ["criminal"],
  },
  {
    id: "pen-280-00",
    lawId: "PEN",
    section: "280.00",
    title: "Definitions",
    chapter: "Penal Law",
    blackletter:
      "Definitions for Article 280 (unlawful use of a drone, added 2026). Drone means an unmanned aircraft and its associated operating system, including hardware and software managing flight control, navigation and sensors for autonomous or remote flight without direct human intervention from within or on the aircraft. Nefarious manner means conduct that (a) constitutes or facilitates a crime as defined in PEN 10.00(6), (b) recklessly creates a substantial risk of physical injury, (c) recklessly creates a substantial risk of property damage, (d) knowingly or intentionally interferes with an emergency response, law enforcement, search and rescue, disaster response, medical evacuation or other public safety operation, (e) knowingly or intentionally harasses, intimidates, stalks, surveils or physically menaces another person in a manner otherwise violating state or local law, (f) knowingly or intentionally delivers, attempts or facilitates delivery of contraband to a correctional, detention, secure treatment or other secure governmental facility, (g) operates a drone knowing it is equipped, modified or operated to discharge, drop, spray, project or release a projectile, substance or object creating a substantial risk of injury, property damage or disruption of public safety operations, or (h) unauthorized surveillance of a state or federal military installation. Recreational drone means a drone operated exclusively in compliance with 49 U.S.C. 44809, weighing 0.55 pounds or less on takeoff including everything on board or attached, solely for personal recreational purposes, not in connection with business, commercial, governmental or surveillance activity, and not while carrying a payload other than integral flight equipment or its onboard sensor system. Toy drone has the same 44809, 0.55-pound, recreational and non-commercial limits, plus visual line of sight without other devices or additional equipment and no camera, video transmission system or other sensor capable of recording or transmitting imagery, audio or geospatial data, and no non-integral payload. Prohibited space means any area within five hundred feet horizontally of the outer perimeter or boundary of an airport, state or federal military installation, state, local or federal correctional facility, police station, fire department station, emergency services dispatch station, large public gathering of five hundred or more persons including festivals, concerts or sporting events, critical infrastructure as defined in Public Officers Law 86(5), or school as defined in Education Law 1125(10), and the airspace up to four hundred feet vertically above the ground within those boundaries and, when not authorized by the Federal Aviation Administration, at any vertical distance above them.",
    practiceNotes:
      "Nefarious manner and prohibited space do the work in PEN 280.05; recreational and toy status both cap at 0.55 pounds on takeoff, and a camera disqualifies toy status.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/280.00",
    practice: ["criminal"],
  },
  {
    id: "pen-280-05",
    lawId: "PEN",
    section: "280.05",
    title: "Unlawful use of a drone",
    chapter: "Penal Law",
    blackletter:
      "Operating a drone (1) in a nefarious manner as defined in PEN 280.00(2), or (2) over prohibited space as defined in PEN 280.00(5) without express prior approval from someone the person reasonably believes has authority to grant it. Class A misdemeanor.",
    practiceNotes:
      "Single-grade offense with two prongs; the prohibited-space prong turns on express prior approval from someone reasonably believed authorized, subject to the PEN 280.10 exemptions.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/280.05",
    practice: ["criminal"],
  },
  {
    id: "pen-280-10",
    lawId: "PEN",
    section: "280.10",
    title: "Applicability and restrictions",
    chapter: "Penal Law",
    blackletter:
      "Article 280 does not apply to (1) a toy drone operated solely for recreation, unless operated in a manner that would recklessly create a substantial risk of physical injury or property damage; (2) a recreational drone operated solely for hobby or recreational purposes in compliance with all applicable federal laws, rules, regulations, authorizations, waivers or exemptions and all other applicable state and local laws, rules and regulations, unless operated recklessly creating such a substantial risk; (3) a drone operated for commercial, educational, agricultural, journalistic, infrastructure or other lawful purposes in compliance with all applicable federal and state and local laws, rules, regulations, authorizations, waivers or exemptions, unless operated recklessly creating such a substantial risk; or (4) a governmental employee, or a person acting on behalf of a state or local government entity, acting in a manner consistent with governmental duties.",
    practiceNotes:
      "Exemptions are conditional: recreational and lawful-purpose flights must comply with all other applicable federal, state and local rules, and reckless substantial-risk operation loses the first three exemptions.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/280.10",
    practice: ["criminal"],
  },
  {
    id: "pen-400-00",
    lawId: "PEN",
    section: "400.00",
    title: "Licensing and other provisions relating to firearms",
    chapter: "Penal Law",
    blackletter:
      "Firearms licensing framework (summary paraphrase; official text controls). No license is issued or renewed except by the licensing officer after investigation and a finding that all statements in a proper application are true, and only for an eligible applicant: generally twenty-one or older (honorably discharged service members excepted from the age restriction), of good moral character meaning the essential character, temperament and judgement necessary to be entrusted with a weapon and use it without endangering oneself or others, not convicted anywhere of a felony or serious offense and not subject to an outstanding felony or serious-offense arrest warrant, not a fugitive from justice, and not an unlawful user of or addicted to a controlled substance, among further statutory criteria. No person may engage in business as a gunsmith or dealer in firearms unless licensed under this section. License types include gunsmith/dealer licenses, semiautomatic rifle licenses to purchase or take possession of a semiautomatic rifle, and pistol or revolver licenses in the statutory categories. The section also governs application contents and investigation, public-record treatment and privacy exceptions for application information, license duration, amendment, suspension and revocation, and removal of weapons when a licensee becomes ineligible.",
    practiceNotes:
      "Licensing is investigation-first and eligibility-gated; serious offense includes offenses with all essential elements of a PEN 265.00(17) serious offense, and conviction or ineligibility triggers revocation and weapon removal.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/400.00",
    practice: ["criminal"],
  },
  {
    id: "pen-400-01",
    lawId: "PEN",
    section: "400.01",
    title: "License to carry and possess firearms for retired sworn members of the division of state police",
    chapter: "Penal Law",
    blackletter:
      "A license to carry or possess a firearm, or to purchase or take possession of a semiautomatic rifle, for a retired sworn member of the division of state police is granted in the same manner and on the same terms and conditions as licenses under PEN 400.00, except applications may be made to, and the licensing officer may be, the superintendent of state police. Retired sworn member means a former sworn member who on separation from the division was immediately entitled to retirement benefits under the retirement and social security law. Except for that licensing-officer designation for those who opt in, all PEN 400.00 provisions and requirements apply.",
    practiceNotes:
      "Only the licensing officer changes; eligibility and every other PEN 400.00 requirement still apply to retired state police licensees.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/400.01",
    practice: ["criminal"],
  },
  {
    id: "pen-400-02",
    lawId: "PEN",
    section: "400.02",
    title: "Statewide license and record database",
    chapter: "Penal Law",
    blackletter:
      "A statewide license and record database is created and maintained by the division of state police, at no cost to any municipality. Records assembled or collected for inclusion are not subject to disclosure under Public Officers Law article six. Granted license application records are periodically checked by the division of criminal justice services against criminal conviction, mental health and other necessary records for continued accuracy and whether a person remains a valid license holder, and pending applications are checked to determine whether a license may be granted; state agencies cooperate as otherwise authorized by law. On determining ineligibility or that a person is no longer a valid holder, DCJS notifies the licensing official, who must not issue or must revoke the license, with weapons removed consistent with PEN 400.00(11). Local and state law enforcement have access in performance of their duties, and database records are released pursuant to court order.",
    practiceNotes:
      "Database records are FOIL-exempt and released only by court order, but periodic DCJS checks drive non-issuance, revocation and weapon removal.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/400.02",
    practice: ["criminal"],
  },
  {
    id: "pen-400-03",
    lawId: "PEN",
    section: "400.03",
    title: "Sellers of ammunition",
    chapter: "Penal Law",
    blackletter:
      "A seller of ammunition (PEN 265.00(24)) must register with the superintendent of state police; a validly PEN 400.00-licensed dealer in firearms need not. Sellers and dealers must keep an electronic record approved as to form by the superintendent, entering at the time of every ammunition transaction the date, name, age, occupation and residence of the person from whom ammunition is received or to whom delivered, and the amount, calibre, manufacturer's name and serial number or other distinguishing mark. Once the PEN 400.02 statewide database is certified operational (plus thirty days), a dealer or seller may not transfer ammunition to a non-dealer/non-seller without first contacting the database with identifying information; if the purchaser is eligible the system assigns a unique identification number, and a completed transfer is reported back, creating a state-police-accessible record kept no longer than one year, not incorporated into the PEN 400.02 database or the PEN 400.00(16-a) registry, FOIL-exempt, and ammunition purchase evidence alone is not probable cause of a crime. If the superintendent certifies ammunition checks may run through NICS or the division of state police as point of contact, contacting the division satisfies the database subdivisions. No commercial transfer of ammunition may take place unless a licensed dealer or registered seller acts as intermediary for the database contact, and the dealer/seller-to-transferee transfer must occur in person. Penalties: unregistered seller who sells ammunition, first offense violation with a one-thousand-dollar fine, second offense class A misdemeanor; failure to keep a required record, first offense violation with a five-hundred-dollar fine, second offense class B misdemeanor and registration revoked.",
    practiceNotes:
      "Registration, electronic transaction records, database background check and in-person intermediary transfer are separate duties with separate penalty tracks; purchase records are capped at one year and are not probable cause by themselves.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/400.03",
    practice: ["criminal"],
  },
  {
    id: "pen-400-05",
    lawId: "PEN",
    section: "400.05",
    title:
      "Disposition of weapons and dangerous instruments, appliances and substances",
    chapter: "Penal Law",
    blackletter:
      "Any Article 265 weapon, instrument, appliance or substance unlawfully possessed, manufactured, transported or disposed of, or utilized in the commission of an offense, is declared a nuisance; when it comes into a police or peace officer's possession it must be surrendered immediately to the PEN 265.20(a)(1)(f) official, or to the superintendent of state police if it came into state police possession. The official must at least once each year destroy it or render it ineffective, useless and harmless, except the official must not destroy it if a judge or justice of a court of record or a district attorney files a certificate that non-destruction is necessary or proper to serve the ends of justice, or the official directs retention in a police or sheriff's laboratory for research, comparison, identification or crime prevention/detection. For any machine-gun or firearm taken from a person, the official must immediately notify the division of state police at Albany with calibre, make, model, manufacturer and serial number or other identifying mark, and a file search and notification of results must immediately be made; before destruction, a notice of intent to destroy with the same description must be forwarded, recorded, and searched without unnecessary delay. A firearm or other weapon surrendered or voluntarily delivered under PEN 265.20 and not declared a nuisance is retained no more than one year, during which the surrenderer may arrange sale or transfer to a licensed dealer or transfer back to himself or herself if a license has been issued; if no lawful disposition is made in time it is declared a nuisance and disposed of under this section.",
    practiceNotes:
      "Nuisance declaration turns on unlawful possession/manufacture/transport/disposal or use in an offense; voluntary surrender without a nuisance declaration gets the one-year sale/transfer-back window instead of destruction.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/400.05",
    practice: ["criminal"],
  },
  {
    id: "pen-400-06",
    lawId: "PEN",
    section: "400.06",
    title: "National instant criminal background checks",
    chapter: "Penal Law",
    blackletter:
      "Any dealer in firearms that sells, delivers or otherwise transfers any firearm must contact the division of state police to conduct a national instant criminal background check pursuant to Executive Law section 228. Failure to comply is a class A misdemeanor.",
    practiceNotes:
      "Dealer-side duty routed through the division of state police as point of contact; the waiting-period rule for rifles and shotguns is PEN 400.20, ammunition checks are PEN 400.03.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/400.06",
    practice: ["criminal"],
  },
  {
    id: "pen-400-10",
    lawId: "PEN",
    section: "400.10",
    title: "Report of theft or loss of a firearm, rifle or shotgun",
    chapter: "Penal Law",
    blackletter:
      "An owner or other person lawfully in possession of a firearm, rifle or shotgun who suffers its loss or theft, of ammunition together with a firearm, rifle or shotgun who suffers loss or theft of both, or of ammunition as a dealer in firearms or seller of ammunition who suffers its loss or theft, must within twenty-four hours of discovery report the facts and circumstances to a police department or sheriff's office. The receiving officer or department must forward notice to the division of state police via the New York Statewide Police Information Network, including caliber, make, model, manufacturer's name and serial number if any and any other distinguishing number or identification mark, and the division must receive, collect and file the information. Violation of the reporting duty is a class A misdemeanor.",
    practiceNotes:
      "The twenty-four-hour clock runs from discovery, and ammunition-only loss is reportable only for dealers and ammunition sellers; ammunition lost with a gun is reportable for any lawful possessor.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/400.10",
    practice: ["criminal"],
  },
  {
    id: "pen-400-20",
    lawId: "PEN",
    section: "400.20",
    title:
      "Waiting period in connection with the sale or transfer of a rifle or shotgun",
    chapter: "Penal Law",
    blackletter:
      "When a national instant criminal background check is required by state or federal law through NICS or its successor in connection with the sale or transfer of a rifle or shotgun, the rifle or shotgun may not be delivered until either NICS has issued a proceed response to the seller or transferor, or thirty calendar days have elapsed since the seller or transferor contacted NICS to initiate the check and NICS has not notified the seller or transferor that the transfer should be denied.",
    practiceNotes:
      "Two delivery gates only: proceed response, or thirty calendar days elapsed with no denial notice; the section states no separate penalty.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/400.20",
    practice: ["criminal"],
  },
  {
    id: "pen-400-30",
    lawId: "PEN",
    section: "400.30",
    title: "Application",
    chapter: "Penal Law",
    blackletter:
      "Nothing in Article 400 impairs or prevents the enactment or application of any local law, code, ordinance, rule or regulation that is more restrictive than any requirement set forth in or established by Article 400.",
    practiceNotes:
      "Article 400 is a floor, not a ceiling: more restrictive local firearms laws survive.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/400.30",
    practice: ["criminal"],
  },
  {
    id: "pen-405-00",
    lawId: "PEN",
    section: "405.00",
    title: "Permits for public displays of fireworks",
    chapter: "Penal Law",
    blackletter:
      "Notwithstanding PEN 270.00, the permit authority (office of fire prevention and control on state property, county park commission in a county park, city licensing agency or designated officer, village trustee-designated officer, town-board-designated officer outside villages) may grant a fireworks display permit to municipalities, fair associations, amusement parks, persons or organizations applying in writing, stating the sponsoring body and the persons in charge of firing, who must hold a valid pyrotechnician certificate of competence with a verified statement identifying authorized firers and certificate numbers, the date and time, exact location, number and kind of fireworks, storage manner and place, a diagram of the grounds, and other information the authority deems necessary. Applications must be made at least five days in advance; the permit must require firing-point compliance with labor commissioner rules, firers over eighteen, competent and physically fit, at least two operators constantly on duty, and at least two approved fire extinguishers at widely separated points; permits are nontransferable and sales, possession, use and distribution are lawful solely for the permitted display. No permit may issue for a display on property whose boundary is less than five hundred yards from a racing-law breeder's property. Before issuing, the authority must require an adequate bond of not less than one million dollars (state entities, county parks, cities, villages and towns excepted), or equivalent indemnity insurance, for damages caused by the display. Local fireworks-display ordinances are superseded, with local power preserved for television-broadcast fireworks and county or qualifying city local laws prohibiting sparkling devices within stated offense caps.",
    practiceNotes:
      "Permit, certified firers, five-day application, two operators, two extinguishers and a one-million-dollar bond are the operative gates; legality extends solely to the permitted display.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/405.00",
    practice: ["criminal"],
  },
  {
    id: "pen-405-05",
    lawId: "PEN",
    section: "405.05",
    title: "Seizure and destruction of fireworks",
    chapter: "Penal Law",
    blackletter:
      "Fireworks possessed unlawfully may be seized by any peace officer acting pursuant to special duties or police officer, who must deliver them to the magistrate before whom the arrested person is required to be taken. The magistrate, on examination of the defendant or without awaiting a delayed or prevented examination, must determine whether the fireworks were possessed in violation of PEN 270.00, and if so must cause them to be destroyed safely for their type or delivered to the district attorney of the county of indictment or trial as the interests of justice and public safety require. On conviction, the district attorney must cause the fireworks of the conviction remaining in the district attorney's possession or control to be destroyed safely for their type.",
    practiceNotes:
      "Destruction follows a magistrate finding of a PEN 270.00 violation, not seizure alone; the alternative is delivery to the district attorney.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/405.05",
    practice: ["criminal"],
  },
  {
    id: "pen-405-10",
    lawId: "PEN",
    section: "405.10",
    title: "Permits for indoor pyrotechnics",
    chapter: "Penal Law",
    blackletter:
      "Indoor pyrotechnics permit framework (summary paraphrase; official text controls). The section defines terms including airburst, areas of public assembly, performer, permit authority (office of fire prevention and control on state property, county park commission, city licensing agency or designated officer, village or town designated officer) and permittee: the owner of a place of public assembly or building where pyrotechnics are to be used is responsible for obtaining the permit, but may by written agreement or lease require or authorize a lessee, licensee, pyrotechnic operator or other party to be responsible. All uses of pyrotechnics in areas of public assembly must be approved by the permit authority, which must determine that appropriate crowd management, security, fire protection including sprinklers, and other emergency services are established, with planning and use coordinated with the venue manager and producer; before a production the permittee must submit a written pyrotechnics plan to the permit authority and keep it available at the site for safety inspectors after the permit is granted. Before granting a permit the authority must require an adequate bond of not less than five hundred thousand dollars (state entities, county parks, cities, villages and towns excepted) for damages caused by the permitted use, running to the facility owner for the use and benefit of injured persons and property owners.",
    practiceNotes:
      "Owner responsibility can be shifted only by written agreement or lease; approval, an on-site plan and a five-hundred-thousand-dollar bond precede lawful indoor use, and PEN 405.12-405.18 grade unpermitted use.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/405.10",
    practice: ["criminal"],
  },
  {
    id: "pen-405-12",
    lawId: "PEN",
    section: "405.12",
    title: "Unpermitted use of indoor pyrotechnics in the second degree",
    chapter: "Penal Law",
    blackletter:
      "A person responsible for obtaining a necessary indoor pyrotechnics permit under PEN 405.10(1)(o) who, without obtaining the permit or knowing he or she is not in compliance with its terms, intentionally ignites or detonates pyrotechnics for which the permit is required, or knowingly permits another to ignite or detonate such pyrotechnics, in a building as defined in PEN 405.10(1)(e). Class A misdemeanor.",
    practiceNotes:
      "Liability runs to the person responsible for the permit, and knowing noncompliance with an issued permit is treated the same as no permit.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/405.12",
    practice: ["criminal"],
  },
  {
    id: "pen-405-14",
    lawId: "PEN",
    section: "405.14",
    title: "Unpermitted use of indoor pyrotechnics in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing unpermitted use of indoor pyrotechnics in the second degree (PEN 405.12) after, within the previous five-year period, having been convicted one or more times of unpermitted use of indoor pyrotechnics in the second degree or in the first degree. Class E felony.",
    practiceNotes:
      "Repeat-conviction elevator only: same conduct as PEN 405.12 plus a qualifying conviction inside five years.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/405.14",
    practice: ["criminal"],
  },
  {
    id: "pen-405-16",
    lawId: "PEN",
    section: "405.16",
    title:
      "Aggravated unpermitted use of indoor pyrotechnics in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Committing unpermitted use of indoor pyrotechnics in the second degree (PEN 405.12) and, by igniting or detonating the indoor pyrotechnics, recklessly (1) causing physical injury to another person, or (2) damaging another person's property in an amount exceeding two hundred fifty dollars. Class E felony.",
    practiceNotes:
      "Reckless physical injury or over-two-hundred-fifty-dollar property damage aggravates; serious physical injury or death is PEN 405.18.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/405.16",
    practice: ["criminal"],
  },
  {
    id: "pen-405-18",
    lawId: "PEN",
    section: "405.18",
    title:
      "Aggravated unpermitted use of indoor pyrotechnics in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing unpermitted use of indoor pyrotechnics in the second degree (PEN 405.12) and, by igniting or detonating the indoor pyrotechnics, recklessly causing serious physical injury or death to another person. Class D felony.",
    practiceNotes:
      "Highest indoor-pyrotechnics grade: recklessly causing serious physical injury or death on top of the PEN 405.12 permit offense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/405.18",
    practice: ["criminal"],
  },
  {
    id: "pen-120-01",
    lawId: "PEN",
    section: "120.01",
    title: "Reckless assault of a child by a child day care provider",
    chapter: "Penal Law",
    blackletter:
      "A child day care provider or employee who recklessly causes serious physical injury to a child under eleven in their care. Class E felony.",
    practiceNotes:
      "Status element: provider/employee and child under care; recklessness, not intent to injure. Compare PEN 120.02 shaken/slammed infant brain injury.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.01",
    practice: ["criminal"],
  },
  {
    id: "pen-120-02",
    lawId: "PEN",
    section: "120.02",
    title: "Reckless assault of a child",
    chapter: "Penal Law",
    blackletter:
      "A person eighteen or older who recklessly causes serious physical injury to the brain of a child under five by shaking, or slamming or throwing the child so the head impacts a hard surface or object. Serious physical injury includes PEN 10.00(10) injury or extreme rotational cranial acceleration/deceleration with subdural, intracranial or retinal hemorrhaging. Class D felony.",
    practiceNotes:
      "Mechanism-specific: shaking/slamming/throwing plus brain injury; subdivision 2 supplies an alternative hemorrhaging-based definition.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.02",
    practice: ["criminal"],
  },
  {
    id: "pen-120-03",
    lawId: "PEN",
    section: "120.03",
    title: "Vehicular assault in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Causing serious physical injury while operating a motor vehicle in violation of Vehicle and Traffic Law 1192(2), (3), (4) or (4-a), a vessel/public vessel in violation of Navigation Law 49-a(2)(b)-(e), a heavy vehicle carrying flammable gas, radioactive material or explosives in violation of VTL 1192(1) where that cargo causes the injury, or a snowmobile/ATV in specified intoxication/impairment violations, where intoxication or impairment causes operation that causes the injury. Rebuttable presumption from causing serious injury while unlawfully intoxicated or impaired. Class E felony.",
    practiceNotes:
      "Causation is an element, aided by the rebuttable presumption; aggravators in PEN 120.04, aggravated vehicular assault PEN 120.04-a not yet banked.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.03",
    practice: ["criminal"],
  },
  {
    id: "pen-120-04",
    lawId: "PEN",
    section: "120.04",
    title: "Vehicular assault in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Vehicular assault in the second degree (PEN 120.03) plus one aggravator: .18 or more blood alcohol; knowing/reason to know license suspended or revoked on a DWI/refusal basis; prior VTL 1192 conviction within ten years; serious physical injury to more than one person; prior Article 120/125 motor-vehicle conviction; or a passenger child fifteen or less seriously injured in the vehicle or vessel. Rebuttable intoxication/impairment causation presumption. Class D felony.",
    practiceNotes:
      "Each subdivision is an alternative elevator over PEN 120.03; check the ten-year prior and .18 chemical-analysis proof.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.04",
    practice: ["criminal"],
  },
  {
    id: "pen-120-06",
    lawId: "PEN",
    section: "120.06",
    title: "Gang assault in the second degree",
    chapter: "Penal Law",
    blackletter:
      "With intent to cause physical injury, aided by two or more other persons actually present, causing serious physical injury to the victim or a third person. Class C felony.",
    practiceNotes:
      "No gang-membership element: two or more aiders actually present; intent is only physical injury though serious injury must result. Compare PEN 120.07.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.06",
    practice: ["criminal"],
  },
  {
    id: "pen-120-07",
    lawId: "PEN",
    section: "120.07",
    title: "Gang assault in the first degree",
    chapter: "Penal Law",
    blackletter:
      "With intent to cause serious physical injury, aided by two or more other persons actually present, causing serious physical injury to the victim or a third person. Class B felony.",
    practiceNotes:
      "Differs from PEN 120.06 only in intent: serious rather than physical injury; aiders actually present required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.07",
    practice: ["criminal"],
  },
  {
    id: "pen-120-08",
    lawId: "PEN",
    section: "120.08",
    title:
      "Assault on a peace officer, police officer, firefighter or emergency medical services professional",
    chapter: "Penal Law",
    blackletter:
      "With intent to prevent a peace officer, police officer, firefighter (including acting as paramedic/EMT giving first aid on duty), or EMS paramedic/technician from performing a lawful duty, causing serious physical injury to that person. Class C felony.",
    practiceNotes:
      "Specific intent to prevent a lawful duty plus serious physical injury; compare PEN 120.11 weapon/knowledge form.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.08",
    practice: ["criminal"],
  },
  {
    id: "pen-120-09",
    lawId: "PEN",
    section: "120.09",
    title: "Assault on a judge",
    chapter: "Penal Law",
    blackletter:
      "With intent to prevent a judge from performing official judicial duties, causing serious physical injury to the judge. Judge means a judge of a court of record or a justice court. Class C felony.",
    practiceNotes:
      "Intent to prevent official judicial duties; added intent to cause serious injury is PEN 120.09-a.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.09",
    practice: ["criminal"],
  },
  {
    id: "pen-120-09-a",
    lawId: "PEN",
    section: "120.09-a",
    title: "Aggravated assault on a judge",
    chapter: "Penal Law",
    blackletter:
      "With intent to cause serious physical injury and to prevent a judge from performing official judicial duties, causing serious physical injury to the judge. Judge means a judge of a court of record or a justice court. Class B felony.",
    practiceNotes:
      "Two specific intents distinguish it from PEN 120.09; official section suffix is 120.09-a.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.09-A",
    practice: ["criminal"],
  },
  {
    id: "pen-120-10",
    lawId: "PEN",
    section: "120.10",
    title: "Assault in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Four forms: (1) intent to cause serious physical injury, causing it with a deadly weapon or dangerous instrument; (2) intent to disfigure seriously and permanently or destroy, amputate or permanently disable a member or organ, causing such injury; (3) depraved-indifference reckless conduct creating a grave risk of death and causing serious physical injury; or (4) in the course/furtherance of a felony or attempted felony or immediate flight, defendant or another participant causes serious physical injury to a non-participant. Class B felony.",
    practiceNotes:
      "Charge the subdivision: weapon, permanent-disfigurement intent, depraved indifference, or felony-assault participant liability.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.10",
    practice: ["criminal"],
  },
  {
    id: "pen-120-11",
    lawId: "PEN",
    section: "120.11",
    title: "Aggravated assault upon a police officer or a peace officer",
    chapter: "Penal Law",
    blackletter:
      "With intent to cause serious physical injury to a person known or reasonably should be known to be a police or peace officer engaged in official duties, causing such injury with a deadly weapon or dangerous instrument. Class B felony.",
    practiceNotes:
      "Knowledge/reason to know officer status, official duties, weapon/instrument and serious-injury intent all required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.11",
    practice: ["criminal"],
  },
  {
    id: "pen-120-12",
    lawId: "PEN",
    section: "120.12",
    title: "Aggravated assault upon a person less than eleven years old",
    chapter: "Penal Law",
    blackletter:
      "A defendant eighteen or older commits assault in the third degree (PEN 120.00) on a person under eleven and was previously convicted of that crime on a person under eleven within the preceding ten years. Class E felony.",
    practiceNotes:
      "Repeat-offense elevator over PEN 120.00; both victim ages and ten-year prior must be proved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.12",
    practice: ["criminal"],
  },  {
    id: "pen-120-04-a",
    lawId: "PEN",
    section: "120.04-a",
    title: "Aggravated vehicular assault",
    chapter: "Penal Law",
    blackletter:
      "Reckless driving (Vehicle and Traffic Law 1212) plus vehicular assault in the second degree (PEN 120.03), plus one aggravator: .18 or more blood alcohol; knowing/reason to know license suspended or revoked on a DWI/refusal basis (including out-of-state equivalents); prior VTL 1192 conviction within ten years; serious physical injury to more than one person; prior Article 120/125 motor-vehicle conviction; or a passenger child fifteen or less seriously injured. Rebuttable intoxication/impairment causation presumption. Class C felony.",
    practiceNotes:
      "Adds reckless driving to the PEN 120.04 aggravators and raises class D to class C; compare PEN 120.03/120.04.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.04-A",
    practice: ["criminal"],
  },
  {
    id: "pen-120-13",
    lawId: "PEN",
    section: "120.13",
    title: "Menacing in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing menacing in the second degree (PEN 120.14) after a conviction within the preceding ten years for menacing in the second degree or menacing a police officer or peace officer (PEN 120.18). Class E felony.",
    practiceNotes:
      "Repeat-offense elevator over PEN 120.14; ten-year prior must be proved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.13",
    practice: ["criminal"],
  },
  {
    id: "pen-120-14",
    lawId: "PEN",
    section: "120.14",
    title: "Menacing in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Intentionally placing or attempting to place another in reasonable fear of physical injury, serious physical injury or death by displaying a deadly weapon, dangerous instrument or what appears to be a pistol, revolver, rifle, shotgun, machine gun or other firearm; or repeatedly following a person or engaging in a course of conduct or repeated acts over time intentionally placing or attempting to place another in such reasonable fear; or committing menacing in the third degree in violation of the stay-away part of a duly served order of protection (or one the defendant actually knows of from being present when issued) under Family Court Act article eight, CPL 530.12, or a competent out-of-state, territorial or tribal court. Class A misdemeanor.",
    practiceNotes:
      "Three alternative prongs: weapon display, repeated following/course of conduct, stay-away order violation; compare PEN 120.15 physical menace.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.14",
    practice: ["criminal"],
  },
  {
    id: "pen-120-15",
    lawId: "PEN",
    section: "120.15",
    title: "Menacing in the third degree",
    chapter: "Penal Law",
    blackletter:
      "By physical menace, intentionally placing or attempting to place another person in fear of death, imminent serious physical injury or physical injury. Class B misdemeanor.",
    practiceNotes:
      "Physical menace required; no weapon display element (that is PEN 120.14).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.15",
    practice: ["criminal"],
  },
  {
    id: "pen-120-16",
    lawId: "PEN",
    section: "120.16",
    title: "Hazing in the first degree",
    chapter: "Penal Law",
    blackletter:
      "In the course of another person's initiation into or affiliation with any organization, intentionally or recklessly engaging in conduct, including making physical contact with or requiring physical activity of that person, which creates a substantial risk of physical injury to that person or a third person and thereby causes such injury. Class A misdemeanor.",
    practiceNotes:
      "Injury must actually result; risk-only form is PEN 120.17 violation.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.16",
    practice: ["criminal"],
  },
  {
    id: "pen-120-17",
    lawId: "PEN",
    section: "120.17",
    title: "Hazing in the second degree",
    chapter: "Penal Law",
    blackletter:
      "In the course of another person's initiation into or affiliation with any organization, intentionally or recklessly engaging in conduct, including making physical contact with or requiring physical activity of that person, which creates a substantial risk of physical injury to that person or a third person. Violation.",
    practiceNotes:
      "No injury need result; compare PEN 120.16 where injury is caused.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.17",
    practice: ["criminal"],
  },
  {
    id: "pen-120-18",
    lawId: "PEN",
    section: "120.18",
    title: "Menacing a police officer or peace officer",
    chapter: "Penal Law",
    blackletter:
      "Intentionally placing or attempting to place a police officer or peace officer in reasonable fear of physical injury, serious physical injury or death by displaying a deadly weapon, knife, pistol, revolver, rifle, shotgun, machine gun or other firearm, whether operable or not, where the officer was performing official duties and the defendant knew or reasonably should have known the victim was a police or peace officer. Class D felony.",
    practiceNotes:
      "Operability expressly irrelevant; officer status knowledge and official duties required. Prior conviction elevates later PEN 120.14 to PEN 120.13.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.18",
    practice: ["criminal"],
  },
  {
    id: "pen-120-19",
    lawId: "PEN",
    section: "120.19",
    title: "Assault on a retail worker",
    chapter: "Penal Law",
    blackletter:
      "With intent to prevent a retail worker from performing an act within the scope of employment, causing physical injury to the retail worker, knowing or reasonably should have known the individual was a retail worker. Retail worker means a person whose usual place of work is a retail establishment, including an employee, owner, or person working there under arrangements with the establishment; retail establishment means a physical business or commercial entity selling goods, merchandise or services directly to consumers. Class E felony.",
    practiceNotes:
      "Specific intent to prevent work act plus physical injury; compare PEN 120.08 officer/EMS form.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.19",
    practice: ["criminal"],
  },
  {
    id: "pen-120-20",
    lawId: "PEN",
    section: "120.20",
    title: "Reckless endangerment in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Recklessly engaging in conduct which creates a substantial risk of serious physical injury to another person. Class A misdemeanor.",
    practiceNotes:
      "Risk only, no injury required; depraved-indifference grave-risk-of-death form is PEN 120.25.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.20",
    practice: ["criminal"],
  },
  {
    id: "pen-120-25",
    lawId: "PEN",
    section: "120.25",
    title: "Reckless endangerment in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Under circumstances evincing a depraved indifference to human life, recklessly engaging in conduct which creates a grave risk of death to another person. Class D felony.",
    practiceNotes:
      "Depraved indifference plus grave risk of death distinguish PEN 120.20.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.25",
    practice: ["criminal"],
  },
  {
    id: "pen-120-30",
    lawId: "PEN",
    section: "120.30",
    title: "Promoting a suicide attempt",
    chapter: "Penal Law",
    blackletter:
      "Intentionally causing or aiding another person to attempt suicide. Class E felony.",
    practiceNotes:
      "Attempt, not completed suicide; compare PEN 120.35 duress/deception limit on attempted-murder conviction.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.30",
    practice: ["criminal"],
  },
  {
    id: "pen-120-35",
    lawId: "PEN",
    section: "120.35",
    title: "Promoting a suicide attempt; when punishable as attempt to commit murder",
    chapter: "Penal Law",
    blackletter:
      "A person whose conduct constitutes both promoting a suicide attempt (PEN 120.30) and attempt to commit murder may not be convicted of attempt to commit murder unless the suicide attempt was caused or aided by use of duress or deception.",
    practiceNotes:
      "Conviction-limiting rule, not a standalone offense class; duress or deception is the gateway to attempted-murder liability.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.35",
    practice: ["criminal"],
  },
  {
    id: "pen-120-40",
    lawId: "PEN",
    section: "120.40",
    title: "Definitions (stalking)",
    chapter: "Penal Law",
    blackletter:
      "Definitions for the stalking sections (PEN 120.45-120.60): kidnapping means a kidnapping crime under Article 135; unlawful imprisonment means an unlawful imprisonment felony under Article 135; sex offense means an Article 130 felony, sexual misconduct (PEN 130.20), sexual abuse in the third degree (PEN 130.55) or sexual abuse in the second degree (PEN 130.60); immediate family means spouse, former spouse, parent, child, sibling, or any other person who regularly resides or has regularly resided in the household; specified predicate crime means a violent felony offense, listed sex/incest offenses (PEN 130.20, 130.25, 130.30, 130.55, 130.60, 130.70, 255.25, 255.26, 255.27, former 130.40/130.45), listed assault/menacing/coercion/harassment/criminal mischief/criminal tampering/arson/criminal contempt/endangering offenses (including PEN 120.00, 120.13, 120.14, 120.15, 135.60, 135.61, 135.65, 240.25, 240.30, 145.05, 145.10, 145.12, 145.20, 150.05, 150.10, 215.51, 260.10), stalking in the fourth, third or second degree (PEN 120.45, 120.50, 120.55), or an out-of-jurisdiction offense with all essential elements of such a crime where a sentence over one year or death was and is authorized in this state.",
    practiceNotes:
      "Predicate-crime and immediate-family definitions drive the PEN 120.50/120.55 elevators; check the victim relationship element.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.40",
    practice: ["criminal"],
  },
  {
    id: "pen-120-45",
    lawId: "PEN",
    section: "120.45",
    title: "Stalking in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Intentionally, and for no legitimate purpose, engaging in a course of conduct directed at a specific person, knowing or reasonably should knowing the conduct: (1) is likely to cause reasonable fear of material harm to the physical health, safety or property of that person, an immediate family member, or a third party acquainted with that person; or (2) causes material harm to that person's mental or emotional health, where the conduct consists of following, telephoning or initiating communication or contact with that person, an immediate family member, or an acquainted third party, after being previously clearly informed to cease; or (3) is likely to cause reasonable fear that employment, business or career is threatened, where the conduct consists of appearing, telephoning or initiating communication or contact at the place of employment or business after being previously clearly informed to cease. Following includes unauthorized GPS or other device tracking of movements or location. Class B misdemeanor.",
    practiceNotes:
      "Base stalking offense; subdivisions 2 and 3 require prior clear notice to cease, subdivision 1 does not.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.45",
    practice: ["criminal"],
  },
  {
    id: "pen-120-50",
    lawId: "PEN",
    section: "120.50",
    title: "Stalking in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Committing stalking in the fourth degree (PEN 120.45): (1) against three or more persons in three or more separate transactions not previously convicted; or (2) against any person after a specified predicate crime conviction (PEN 120.40(5)) within the preceding ten years where the predicate victim is the present victim or an immediate family member; or (4) after a stalking in the fourth degree conviction within the preceding ten years. Also (3) with intent to harass, annoy or alarm a specific person, intentionally engaging in a course of conduct directed at that person likely to cause reasonable fear of physical injury or serious physical injury, a sex offense, kidnapping, unlawful imprisonment or death of that person or an immediate family member. Class A misdemeanor.",
    practiceNotes:
      "Subdivision 3 is the fear-of-injury prong that PEN 120.55/120.60 build on; other prongs elevate PEN 120.45 by victims or priors.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.50",
    practice: ["criminal"],
  },
  {
    id: "pen-120-55",
    lawId: "PEN",
    section: "120.55",
    title: "Stalking in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Committing stalking in the third degree under PEN 120.50(3) and, in the course and furtherance: (1) displaying, or possessing and threatening use of, a listed weapon (including firearm, imitation pistol, dangerous instrument, deadly instrument or deadly weapon) or displaying what appears to be a pistol, revolver, rifle, shotgun, machine gun or other firearm; or (2) after a specified predicate crime conviction (PEN 120.40(5)) within the preceding five years against the present victim or an immediate family member; or (5) against ten or more persons in ten or more separate transactions not previously convicted. Also (3) committing stalking in the fourth degree after a prior PEN 120.50(4) stalking in the third degree conviction; or (4) being twenty-one or older, repeatedly following a person under fourteen or engaging in a course of conduct or repeated acts over time intentionally placing or attempting to place that under-fourteen person in reasonable fear of physical injury, serious physical injury or death. Class E felony.",
    practiceNotes:
      "Weapon display, five-year predicate, ten victims, repeat, and adult-targeting-child prongs; note the shorter five-year predicate window than PEN 120.50.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.55",
    practice: ["criminal"],
  },
  {
    id: "pen-120-60",
    lawId: "PEN",
    section: "120.60",
    title: "Stalking in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing stalking in the third degree under PEN 120.50(3) or stalking in the second degree (PEN 120.55) and, in the course and furtherance: (1) intentionally or recklessly causing physical injury to the victim; or (2) committing a class A misdemeanor defined in Article 130, a class E felony defined in PEN 130.25, former PEN 130.40 or PEN 130.85, or a class D felony defined in former PEN 130.45 or PEN 130.30. Class D felony.",
    practiceNotes:
      "Top stalking degree; requires the PEN 120.50(3)/120.55 base plus injury or a listed Article 130 offense in course and furtherance.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.60",
    practice: ["criminal"],
  },
  {
    id: "pen-120-70",
    lawId: "PEN",
    section: "120.70",
    title: "Luring a child",
    chapter: "Penal Law",
    blackletter:
      "Luring a child (a person less than seventeen years of age) into a motor vehicle, aircraft, watercraft, isolated area, building, or part thereof, for the purpose of committing against the child: an offense defined in PEN 70.02; an offense defined in PEN 125.25 or 125.27; a felony offense violating Article 130; an offense defined in PEN 135.25; an offense defined in PEN 230.30, 230.33, 230.34 or 230.34-a; an offense defined in PEN 255.25, 255.26 or 255.27; or an offense defined in PEN 263.05, 263.10 or 263.15. Does not preclude conviction for commission or attempted commission of any crime, including Article 135 offenses, if the evidence warrants. Class E felony, deemed class C felony if the intended underlying offense was a class A felony and class D felony if it was a class B felony.",
    practiceNotes:
      "Purpose element tied to the listed underlying offenses; class rises with the intended offense class.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/120.70",
    practice: ["criminal"],
  },
  {
    id: "pen-125-00",
    lawId: "PEN",
    section: "125.00",
    title: "Homicide defined",
    chapter: "Penal Law",
    blackletter:
      "Homicide means conduct which causes the death of a person under circumstances constituting murder, manslaughter in the first degree, manslaughter in the second degree, or criminally negligent homicide.",
    practiceNotes:
      "Article 125 umbrella definition; current text covers death of a person (see PEN 125.05).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.00",
    practice: ["criminal"],
  },
  {
    id: "pen-125-05",
    lawId: "PEN",
    section: "125.05",
    title: "Homicide and related offenses; definition",
    chapter: "Penal Law",
    blackletter:
      "For Article 125, person, when referring to the victim of a homicide, means a human being who has been born and is alive.",
    practiceNotes:
      "Born-and-alive victim definition for the whole homicide article.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.05",
    practice: ["criminal"],
  },
  {
    id: "pen-125-10",
    lawId: "PEN",
    section: "125.10",
    title: "Criminally negligent homicide",
    chapter: "Penal Law",
    blackletter:
      "With criminal negligence, causing the death of another person. Class E felony.",
    practiceNotes:
      "Lowest homicide culpability; compare reckless manslaughter in the second degree (PEN 125.15, next slice).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.10",
    practice: ["criminal"],
  },
  {
    id: "pen-125-11",
    lawId: "PEN",
    section: "125.11",
    title: "Aggravated criminally negligent homicide",
    chapter: "Penal Law",
    blackletter:
      "With criminal negligence, causing the death of a police officer or peace officer where the officer was in the course of performing official duties and the defendant knew or reasonably should have known the victim was a police officer or peace officer. Class C felony.",
    practiceNotes:
      "Officer-victim elevator over PEN 125.10; knowledge or reason to know of officer status required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.11",
    practice: ["criminal"],
  },
  {
    id: "pen-125-12",
    lawId: "PEN",
    section: "125.12",
    title: "Vehicular manslaughter in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Causing the death of another person and either: (1) operating a motor vehicle in violation of Vehicle and Traffic Law 1192(2), (3), (4) or (4-a), or a vessel or public vessel in violation of Navigation Law 49-a(2)(b)-(e), and as a result of intoxication or drug/combined impairment operating in a manner causing the death; or (2) operating a motor vehicle over eighteen thousand pounds gross vehicle weight rating containing flammable gas, radioactive materials or explosives in violation of Vehicle and Traffic Law 1192(1), where that material causes the death and alcohol impairment causes the manner of operation; or (3) operating a snowmobile in violation of Parks, Recreation and Historic Preservation Law 25.24(1)(b)-(d) or an all terrain vehicle in violation of Vehicle and Traffic Law 1192(2), (3), (4) or (4-a), and as a result of intoxication or drug/combined impairment operating in a manner causing the death. Rebuttable presumption that unlawful intoxication or impairment caused the manner of operation. Class D felony.",
    practiceNotes:
      "Intoxication/impairment causation is the contested element; rebuttable presumption applies once unlawful intoxication or impairment causing death is established.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.12",
    practice: ["criminal"],
  },
  {
    id: "pen-125-13",
    lawId: "PEN",
    section: "125.13",
    title: "Vehicular manslaughter in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Committing vehicular manslaughter in the second degree (PEN 125.12) plus one aggravator: (1) .18 or more blood alcohol by chemical analysis under Vehicle and Traffic Law 1194; (2) knowing or having reason to know license or privilege is suspended or revoked on a DWI or chemical-test-refusal basis (including out-of-state equivalents); (3) prior Vehicle and Traffic Law 1192 conviction within ten years (out-of-state equivalents counted); (4) causing the death of more than one other person; (5) prior Article 120/125 motor-vehicle conviction (out-of-state equivalents counted); (6) a passenger child fifteen or less is killed in the motor vehicle; or (7) a passenger child fifteen or less is killed in a vessel operated in violation of Navigation Law 49-a(2)(e-1). Rebuttable intoxication/impairment causation presumption. Class C felony.",
    practiceNotes:
      "Aggravator elevator over PEN 125.12; compare PEN 125.14, which adds reckless driving and raises to class B.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.13",
    practice: ["criminal"],
  },
  {
    id: "pen-125-14",
    lawId: "PEN",
    section: "125.14",
    title: "Aggravated vehicular homicide",
    chapter: "Penal Law",
    blackletter:
      "Engaging in reckless driving (Vehicle and Traffic Law 1212) plus vehicular manslaughter in the second degree (PEN 125.12), plus one aggravator: (1) .18 or more blood alcohol by chemical analysis under Vehicle and Traffic Law 1194; (2) knowing or having reason to know license or privilege is suspended or revoked on a DWI or chemical-test-refusal basis (including out-of-state equivalents); (3) prior Vehicle and Traffic Law 1192 conviction within ten years (out-of-state equivalents counted); (4) causing the death of more than one other person; (5) causing the death of one person and serious physical injury of at least one other; (6) prior Article 120/125 motor-vehicle conviction (out-of-state equivalents counted); or (7) a passenger child fifteen or less is killed. Rebuttable intoxication/impairment causation presumption. Class B felony.",
    practiceNotes:
      "Adds reckless driving to the PEN 125.13 aggravators (plus death-plus-serious-injury prong) and raises class C to class B; compare PEN 120.04-a aggravated vehicular assault.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.14",
    practice: ["criminal"],
  },
  {
    id: "pen-125-15",
    lawId: "PEN",
    section: "125.15",
    title: "Manslaughter in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Guilty when: (1) recklessly causing the death of another person; or (3) intentionally causing or aiding another person to commit suicide. Class C felony.",
    practiceNotes:
      "Reckless-killing manslaughter; compare criminally negligent homicide (PEN 125.10, failure to perceive risk) and depraved-indifference murder (PEN 125.25(2)). Subdivision 3 is the completed aiding-suicide offense behind the PEN 125.25(1)(b) affirmative defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.15",
    practice: ["criminal"],
  },
  {
    id: "pen-125-20",
    lawId: "PEN",
    section: "125.20",
    title: "Manslaughter in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Guilty when: (1) with intent to cause serious physical injury to another person, causing the death of that person or a third person; or (2) with intent to cause death, causing death under circumstances that do not constitute murder because of extreme emotional disturbance as defined in PEN 125.25(1)(a) (a mitigating circumstance reducing murder to manslaughter in the first degree, which need not be proved in a prosecution initiated under this subdivision); or (4) being eighteen or older and with intent to cause physical injury to a person under eleven, recklessly engaging in conduct creating a grave risk of serious physical injury to that person and thereby causing death. Class B felony.",
    practiceNotes:
      "Intent-to-injure and extreme-emotional-disturbance prongs; subdivision 2 is where a successful PEN 125.25(1)(a) defense lands. Compare aggravated manslaughter in the first degree (PEN 125.22) for officer victims.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.20",
    practice: ["criminal"],
  },
  {
    id: "pen-125-21",
    lawId: "PEN",
    section: "125.21",
    title: "Aggravated manslaughter in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Recklessly causing the death of a police officer or peace officer who was in the course of performing official duties, where the defendant knew or reasonably should have known the victim was a police officer or peace officer. Class C felony.",
    practiceNotes:
      "Officer-victim version of PEN 125.15(1); same class C grade, knowledge-or-reason-to-know element added. Compare PEN 125.11 (criminal negligence) and PEN 125.22 (intent).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.21",
    practice: ["criminal"],
  },
  {
    id: "pen-125-22",
    lawId: "PEN",
    section: "125.22",
    title: "Aggravated manslaughter in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Guilty when: (1) with intent to cause serious physical injury to a police officer or peace officer in the course of performing official duties, knowing or reasonably should knowing the victim was such an officer, causing the death of that officer or another police or peace officer; or (2) with intent to cause the death of such an officer, causing death under circumstances that do not constitute murder because of extreme emotional disturbance as defined in PEN 125.25(1)(a) (mitigating circumstance reducing murder to aggravated manslaughter in the first degree or manslaughter in the first degree, need not be proved in a prosecution initiated under this subdivision). Class B felony.",
    practiceNotes:
      "Officer-victim version of PEN 125.20(1)-(2); the landing offense when extreme emotional disturbance defeats PEN 125.26/125.27 officer-murder charges.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.22",
    practice: ["criminal"],
  },
  {
    id: "pen-125-26",
    lawId: "PEN",
    section: "125.26",
    title: "Aggravated murder",
    chapter: "Penal Law",
    blackletter:
      "Guilty when: (1) with intent to cause death, causing the death of the intended victim or of a third person described in (a)(i), (ii), (ii-a) or (iii) engaged in official duties, where (a)(i) the intended victim was a police officer (CPL 1.20(34)) on duty and the defendant knew or reasonably should have known it; (a)(ii) the intended victim was a listed peace officer (uniformed court officer, parole officer, probation officer, or division-for-youth employee, CPL 2.10) on duty with such knowledge; (a)(ii-a) the intended victim was a firefighter, emergency medical technician, ambulance driver, paramedic, physician or registered nurse on a first-response team, or other emergency-response individual engaged in such activities, with such knowledge; or (a)(iii) the intended victim was a state correctional institution or local correctional facility employee on duty with such knowledge; and (b) the defendant was more than eighteen years old; or (2) with intent to cause the death of a person under fourteen, causing that death while acting in an especially cruel and wanton manner under a course of conduct intended to inflict and inflicting torture (intentional and depraved infliction of extreme physical pain separate from the pain of the death itself), defendant more than eighteen. Affirmative defenses: extreme emotional disturbance (never a reasonable explanation where conduct resulted from discovery, knowledge or disclosure of the victim's sexual orientation, sex, gender, gender identity, gender expression or sex assigned at birth) and causing or aiding suicide without duress or deception; neither bars conviction of aggravated manslaughter in the first or second degree, manslaughter in the first or second degree, or any crime except murder in the second degree. Class A-I felony.",
    practiceNotes:
      "Officer/first-responder/corrections-employee intentional murder plus child-torture murder; overlaps PEN 125.27(1)(a)(i)-(iii) and (x) — check which was charged and the more-than-eighteen element.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.26",
    practice: ["criminal"],
  },
  {
    id: "pen-125-27",
    lawId: "PEN",
    section: "125.27",
    title: "Murder in the first degree",
    chapter: "Penal Law",
    blackletter:
      "With intent to cause the death of another person, causing the death of that person or a third person, defendant more than eighteen years old, plus one aggravator: (i) intended victim an on-duty police officer (CPL 1.20(34)) known or reasonably should known as such; (ii) intended victim a listed on-duty peace officer (uniformed court, parole or probation officer, division-for-youth employee) with such knowledge; (ii-a) intended victim a firefighter, emergency medical technician, ambulance driver, paramedic, first-response physician or registered nurse, or other emergency-response individual engaged in such activities, with such knowledge; (iii) intended victim an on-duty state correctional institution or local correctional facility employee with such knowledge; (iv) defendant confined in a state correctional institution or in custody on a life, commuted-life, or fifteen-to-life sentence, or escaped from such confinement and not returned; (v) witness killing to prevent testimony, retribution for prior testimony, or the same against a witness's immediate family member (spouse, parent, child, sibling, stepparent, grandparent, stepchild, grandchild); (vi) killing committed or procured under an agreement for receipt or expectation of anything of pecuniary value (murder for hire); (vii) victim killed in the course of and in furtherance of robbery, burglary first or second degree, kidnapping first degree, arson first or second degree, rape first degree, former PEN 130.50, sexual abuse first degree, aggravated sexual abuse first degree, or escape first degree, or immediate flight from such a crime or from attempted murder second degree — victim not a participant, and accomplice liability under PEN 20.00 counts only if defendant commanded the killing; (viii) same criminal transaction, with intent to cause serious physical injury or death to an additional person, causing an additional death, victim not a participant; (ix) prior murder conviction under this section or PEN 125.25, or out-of-jurisdiction equivalent; (x) especially cruel and wanton torture killing (intentional and depraved infliction of extreme physical pain, relishing or evidencing pleasure in it); (xi) intentionally causing the deaths of two or more additional persons in separate criminal transactions within twenty-four months in similar fashion or under a common scheme or plan; (xii) intended victim a judge (CPL 1.20(23)) killed because a judge; or (xiii) killing in furtherance of an act of terrorism (PEN 490.05(1)(b)). Affirmative defenses: extreme emotional disturbance (with the sexual-orientation/sex/gender-identity exclusion) and aiding suicide without duress or deception; neither bars manslaughter in the first or second degree or any crime except murder in the second degree. Class A-I felony.",
    practiceNotes:
      "Thirteen aggravators over intentional murder; (vii) is narrower than PEN 125.25(3) felony murder (degrees specified, accomplice limit). Sentencing exposure is life without parole eligibility under PEN 70.00 — verify current sentencing text separately.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/125.27",
    practice: ["criminal"],
  },
  {
    id: "pen-130-00",
    lawId: "PEN",
    section: "130.00",
    title: "Sex offenses; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Article 130 definitions (post-September 1, 2024 terminology): vaginal sexual contact is contact between penis and vagina or vulva; oral sexual contact is mouth to penis, anus, or vulva/vagina; anal sexual contact is penis to anus. Sexual contact is any touching of sexual or other intimate parts to gratify sexual desire of either party, including touching through clothing and emission of ejaculate on any part of the victim. Mentally disabled means a mental disease or defect rendering a person incapable of appraising the nature of conduct; mentally incapacitated means temporarily incapable of appraising or controlling conduct due to a narcotic or intoxicating substance administered without consent, or another act committed without consent; physically helpless means unconscious or otherwise physically unable to communicate unwillingness. Forcible compulsion is compelling by physical force or by an express or implied threat placing a person in fear of immediate death, physical injury, or immediate kidnapping of self or another. Foreign object is an instrument or article capable of causing physical injury when inserted in the vagina, urethra, penis, rectum, or anus. Sexual conduct means vaginal, oral, or anal sexual contact, aggravated sexual contact, or sexual contact; aggravated sexual contact is inserting a foreign object, other than for a valid medical purpose, in a child's vagina, urethra, penis, rectum, or anus, thereby causing physical injury. Married, health care provider, and mental health care provider are also defined.",
    practiceNotes:
      "Every Article 130 element runs through these definitions: penetration is not required for vaginal/oral/anal sexual contact as now defined, and forcible compulsion needs force or a qualifying immediate threat, not pressure alone. Check the offense date against the September 1, 2024 redefinition before using current terms for older conduct.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.00",
    practice: ["criminal"],
  },
  {
    id: "pen-130-05",
    lawId: "PEN",
    section: "130.05",
    title: "Sex offenses; lack of consent",
    chapter: "Penal Law",
    blackletter:
      "Lack of consent is an element of every Article 130 offense whether or not specifically stated. It results from forcible compulsion, incapacity to consent, or, for sexual abuse and forcible touching, any circumstances where the victim does not expressly or impliedly acquiesce; for rape in the third degree under PEN 130.25(7)-(9) (and former PEN 130.40(3)), it also results where the victim clearly expressed non-consent and a reasonable person in the actor's situation would have understood the words and acts as lack of consent. A person is deemed incapable of consent when under seventeen, mentally disabled, mentally incapacitated, physically helpless, or in specified custody/care settings where the actor is a covered employee or official who knows or reasonably should know of that status: state corrections or hospital custody, local correctional facility, OCFS residential care, health or mental health care provider with a client or patient during treatment (for specified offenses), resident or inpatient of covered OMH/OPWDD/OASAS residential facilities, a person detained or in law-enforcement custody where the actor is the detaining or knowing officer, or a person under local probation supervision where the actor is the supervising employee. Several custody paragraphs exclude spouses and carve out consenting-adult service recipients; volunteers and contractors are covered only with the specified written notice or agreement.",
    practiceNotes:
      "Identify which lack-of-consent theory is charged: force, incapacity category, non-acquiescence (sexual abuse/forcible touching only), or clear-expression (130.25(7)-(9) only). For custody theories, employee status, knowledge, and written-notice proof for contractors/volunteers are elements to test, not assumptions.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.05",
    practice: ["criminal"],
  },
  {
    id: "pen-130-10",
    lawId: "PEN",
    section: "130.10",
    title: "Sex offenses; limitation; defenses",
    chapter: "Penal Law",
    blackletter:
      "Where lack of consent rests solely on incapacity because the victim was mentally disabled, mentally incapacitated, or physically helpless, it is an affirmative defense that the defendant did not know of the facts or conditions responsible for the incapacity. Conduct for a valid medical or mental health care purpose is not a violation where incapacity rests on the health-care-provider paragraph of PEN 130.05(3)(h). In prosecutions for rape in the third degree, former PEN 130.40, aggravated sexual abuse in the fourth degree, or sexual abuse in the third degree on that provider theory, it is an affirmative defense that the client or patient consented after being expressly advised the conduct was not for a valid medical purpose. Where lack of consent rests solely on the victim being under seventeen, mentally disabled, a client or patient of a health care provider, detained in law-enforcement custody, or in state corrections or hospital custody, marriage to the victim (PEN 130.00(4)) is a defense.",
    practiceNotes:
      "Knowledge-of-incapacity and advised-consent are affirmative defenses the defense must prove; the marriage defense is narrower than the incapacity list. Pin down the exact incapacity theory before deciding which defense is even available.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.10",
    practice: ["criminal"],
  },
  {
    id: "pen-130-16",
    lawId: "PEN",
    section: "130.16",
    title: "Sex offenses; corroboration",
    chapter: "Penal Law",
    blackletter:
      "No conviction for an Article 130 offense (or attempt) where lack of consent results solely from incapacity due to the victim's mental defect or mental incapacity may rest solely on the victim's unsupported testimony; other evidence must tend both to establish that an attempt was made to engage the victim in the charged vaginal, oral, or anal sexual contact or sexual contact at the time, and to connect the defendant with the offense or attempt.",
    practiceNotes:
      "A narrow corroboration rule, not a general one: it applies only to mental-defect/mental-incapacity theories, and the corroboration must cover both the act and the defendant's connection. Test sufficiency on each prong separately.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.16",
    practice: ["criminal"],
  },
  {
    id: "pen-130-20",
    lawId: "PEN",
    section: "130.20",
    title: "Sexual misconduct",
    chapter: "Penal Law",
    blackletter:
      "Sexual misconduct: engaging in vaginal, oral, or anal sexual contact with another person without that person's consent, or engaging in sexual conduct with an animal or a dead human body. Class A misdemeanor.",
    practiceNotes:
      "The residual non-consent offense: lack of consent here can rest on forcible compulsion or incapacity under PEN 130.05, while the clear-expression theory is charged as rape in the third degree under PEN 130.25(7)-(9). Check which consent theory the accusatory instrument actually alleges.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.20",
    practice: ["criminal"],
  },
  {
    id: "pen-130-25",
    lawId: "PEN",
    section: "130.25",
    title: "Rape in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Rape in the third degree: (1)-(3) vaginal, oral, or anal sexual contact with a person incapable of consent by a factor other than being under seventeen; (4)-(6) actor twenty-one or older engaging in vaginal, oral, or anal sexual contact with a person under seventeen; or (7)-(9) vaginal, oral, or anal sexual contact without consent where lack of consent is by a factor other than incapacity, meaning the victim clearly expressed non-consent under PEN 130.05(2)(d). Class E felony.",
    practiceNotes:
      "Three distinct theories with different proof: non-age incapacity, age (21+/under-17, no force needed), and clear-expression non-consent. Verify both ages on the alleged date and which subdivision is charged before assessing a plea or sufficiency.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.25",
    practice: ["criminal"],
  },
  {
    id: "pen-130-30",
    lawId: "PEN",
    section: "130.30",
    title: "Rape in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Rape in the second degree: (1)-(3) actor eighteen or older engaging in vaginal, oral, or anal sexual contact with a person under fifteen, or (4)-(6) vaginal, oral, or anal sexual contact with a person incapable of consent by reason of being mentally disabled or mentally incapacitated. It is an affirmative defense to subdivisions 1-3 that the defendant was less than four years older than the victim at the time of the act. Class D felony.",
    practiceNotes:
      "The less-than-four-years age-gap defense is affirmative and applies only to the age subdivisions, not the mental-disability/incapacity subdivisions. Exact birth dates, not ages in years, decide it.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.30",
    practice: ["criminal"],
  },
  {
    id: "pen-130-53",
    lawId: "PEN",
    section: "130.53",
    title: "Persistent sexual abuse",
    chapter: "Penal Law",
    blackletter:
      "Persistent sexual abuse: committing forcible touching (PEN 130.52), sexual abuse in the third degree (PEN 130.55), or sexual abuse in the second degree (PEN 130.60), having within the previous ten years, excluding incarceration time, been convicted two or more times in separate criminal transactions with sentence imposed on separate occasions of forcible touching, sexual abuse in the third or second degree, or any Article 130 felony (including attempt). Class E felony.",
    practiceNotes:
      "A recidivist elevation of misdemeanor touching/abuse: test each predicate for separate transaction, separate sentencing occasion, the ten-year window net of incarceration, and whether the predicate was an Article 130 felony or listed misdemeanor.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.53",
    practice: ["criminal"],
  },
  {
    id: "pen-130-55",
    lawId: "PEN",
    section: "130.55",
    title: "Sexual abuse in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Sexual abuse in the third degree: subjecting another person to sexual contact without consent, with an affirmative defense where lack of consent was due solely to the other person being under seventeen, that person was more than fourteen, and the defendant was less than five years older. Class B misdemeanor.",
    practiceNotes:
      "Non-acquiescence suffices for lack of consent here under PEN 130.05(2)(c). The age-gap affirmative defense fails if any other non-consent factor is proved or the complainant was fourteen or under.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.55",
    practice: ["criminal"],
  },
  {
    id: "pen-130-60",
    lawId: "PEN",
    section: "130.60",
    title: "Sexual abuse in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Sexual abuse in the second degree: subjecting another person to sexual contact when that person is incapable of consent by a factor other than being under seventeen, or is less than fourteen years old. Class A misdemeanor.",
    practiceNotes:
      "No actor-age element: the under-fourteen theory turns only on the complainant's age, and the incapacity theory excludes age alone. Compare PEN 130.65, where forcible compulsion, physical helplessness, or younger ages make it a felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.60",
    practice: ["criminal"],
  },
  {
    id: "pen-130-65-a",
    lawId: "PEN",
    section: "130.65-a",
    title: "Aggravated sexual abuse in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Aggravated sexual abuse in the fourth degree: inserting a foreign object in the vagina, urethra, penis, rectum, or anus of a person incapable of consent by a factor other than being under seventeen, or inserting a finger in the vagina, urethra, penis, rectum, or anus causing physical injury to such a person. Conduct for a valid medical purpose is not a violation. Class E felony.",
    practiceNotes:
      "The entry-level aggravated offense: foreign-object insertion needs no injury, finger insertion does, and both need non-age incapacity. Force, physical helplessness, or child ages move the same conduct to PEN 130.66-130.70.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.65-a",
    practice: ["criminal"],
  },
  {
    id: "pen-130-66",
    lawId: "PEN",
    section: "130.66",
    title: "Aggravated sexual abuse in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Aggravated sexual abuse in the third degree: (1) inserting a foreign object or a finger in the vagina, urethra, penis, rectum, or anus of another person by forcible compulsion, when that person is incapable of consent by being physically helpless, when that person is under eleven, or when that person is under thirteen and the actor is eighteen or older; or (2) inserting a foreign object causing physical injury to a person incapable of consent by being mentally disabled or mentally incapacitated. Valid medical purpose conduct is excluded. Class D felony.",
    practiceNotes:
      "Subdivision 1 needs no injury; subdivision 2 requires injury plus mental disability/incapacity. Finger insertion causing injury under forcible compulsion or helplessness is second degree (PEN 130.67), and foreign-object insertion causing injury on those theories is first degree (PEN 130.70).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.66",
    practice: ["criminal"],
  },
  {
    id: "pen-130-67",
    lawId: "PEN",
    section: "130.67",
    title: "Aggravated sexual abuse in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Aggravated sexual abuse in the second degree: inserting a finger in the vagina, urethra, penis, rectum, or anus of another person causing physical injury, by forcible compulsion, when that person is incapable of consent by being physically helpless, or when that person is less than eleven years old. Conduct for a valid medical purpose is not a violation. Class C felony.",
    practiceNotes:
      "Finger plus injury plus force, helplessness, or under-eleven. Without injury the same theories are third degree (PEN 130.66); foreign-object insertion causing injury on these theories is first degree (PEN 130.70). Injury proof is the grading element.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.67",
    practice: ["criminal"],
  },
  {
    id: "pen-130-70",
    lawId: "PEN",
    section: "130.70",
    title: "Aggravated sexual abuse in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Aggravated sexual abuse in the first degree: inserting a foreign object in the vagina, urethra, penis, rectum, or anus of another person causing physical injury, by forcible compulsion, when that person is incapable of consent by being physically helpless, or when that person is less than eleven years old. Conduct for a valid medical purpose is not a violation. Class B felony.",
    practiceNotes:
      "The top aggravated grade: foreign object (PEN 130.00 definition), physical injury, and force, helplessness, or under-eleven. It is also a predicate for predatory sexual assault (PEN 130.95/130.96), so charging and plea exposure compound.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.70",
    practice: ["criminal"],
  },
  {
    id: "pen-130-75",
    lawId: "PEN",
    section: "130.75",
    title: "Course of sexual conduct against a child in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Course of sexual conduct against a child in the first degree: over a period of not less than three months, engaging in two or more acts of sexual conduct including at least one act of vaginal, oral, or anal sexual contact or aggravated sexual contact, with a child less than eleven years old, or, being eighteen or older, with a child less than thirteen years old. A person may not be subsequently prosecuted for any other sexual offense involving the same victim unless that offense occurred outside the time period charged under this section. Class B felony.",
    practiceNotes:
      "A course-of-conduct charge: the three-month span, two-plus acts, and at least one qualifying contact act must all be proved, and the charged period bars later same-victim sex-offense prosecutions inside it. Pin the period boundaries in the indictment and bill of particulars.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.75",
    practice: ["criminal"],
  },
  {
    id: "pen-130-80",
    lawId: "PEN",
    section: "130.80",
    title: "Course of sexual conduct against a child in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Course of sexual conduct against a child in the second degree: over a period of not less than three months, engaging in two or more acts of sexual conduct with a child less than eleven years old, or, being eighteen or older, with a child less than thirteen years old. A person may not be subsequently prosecuted for any other sexual offense involving the same victim unless that offense occurred outside the time period charged under this section. Class D felony.",
    practiceNotes:
      "Same course structure as PEN 130.75 but no qualifying contact act is required, which is why it grades lower. If the proof includes vaginal, oral, or anal sexual contact or aggravated sexual contact, expect the first-degree charge instead.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.80",
    practice: ["criminal"],
  },
  {
    id: "pen-130-85",
    lawId: "PEN",
    section: "130.85",
    title: "Female genital mutilation",
    chapter: "Penal Law",
    blackletter:
      "Female genital mutilation: knowingly circumcising, excising, or infibulating the whole or any part of the labia majora, labia minora, or clitoris of a person under eighteen, or, being a parent, guardian, or other person legally responsible for the care or custody of a child under eighteen, knowingly consenting to such circumcision, excision, or infibulation. It is not a violation if necessary to the person's health and performed by a person licensed where performed as a medical practitioner, or performed on a person in labor or who has just given birth for medical purposes connected with that labor or birth by a licensed medical practitioner, midwife, or trainee. For the health-necessity exception, no account is taken of any belief that the procedure is required by custom or ritual. Class E felony.",
    practiceNotes:
      "Two defendants are covered: the person performing the act and the legally responsible caregiver who knowingly consents. Custom or ritual belief is expressly excluded from the health exception, and knowingly aiding the intended act against a child is a separate class A misdemeanor already in this bank.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.85",
    practice: ["criminal"],
  },
  {
    id: "pen-130-90",
    lawId: "PEN",
    section: "130.90",
    title: "Facilitating a sex offense with a controlled substance",
    chapter: "Penal Law",
    blackletter:
      "Facilitating a sex offense with a controlled substance: knowingly and unlawfully possessing a controlled substance or a prescription-only preparation, compound, mixture, or substance, administering it to another person without that person's consent and with intent to commit against that person conduct constituting an Article 130 felony, and committing or attempting to commit that felony conduct. Class D felony.",
    practiceNotes:
      "Both halves are required: non-consensual administration with intent, plus commission or attempt of the intended Article 130 felony. Administration alone, without the attempt, does not complete this offense; test consent, intent, and the attempt proof separately.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.90",
    practice: ["criminal"],
  },
  {
    id: "pen-130-91",
    lawId: "PEN",
    section: "130.91",
    title: "Sexually motivated felony",
    chapter: "Penal Law",
    blackletter:
      "Sexually motivated felony: committing a specified offense for the purpose, in whole or substantial part, of the actor's own direct sexual gratification. Specified offenses are listed felonies including assault in the second or first degree, gang assault in the second or first degree, stalking in the first degree, strangulation in the second or first degree, manslaughter in the second degree (subdivision one) or first degree, murder in the second degree, aggravated murder, murder in the first degree, kidnapping in the second or first degree, burglary in the third, second, or first degree, arson in the second or first degree, robbery in the third, second, or first degree, promoting prostitution in the second or first degree, compelling prostitution, sex trafficking of a child, disseminating indecent material to minors in the first degree, use of a child in a sexual performance, promoting an obscene sexual performance by a child, promoting a sexual performance by a child, and felony attempt or conspiracy to commit any of those.",
    practiceNotes:
      "A purpose element layered on a listed felony, not a standalone act: the sexual-gratification purpose must be proved as whole or substantial part. Sentencing consequences are in PEN 130.92 and PEN 70.80, including sex-offense sentencing exposure for an underlying violent felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.91",
    practice: ["criminal"],
  },
  {
    id: "pen-130-92",
    lawId: "PEN",
    section: "130.92",
    title: "Sentencing",
    chapter: "Penal Law",
    blackletter:
      "Sentencing for a sexually motivated felony: when the specified felony is a violent felony offense under PEN 70.02, the sexually motivated felony is deemed a violent felony offense; the sexually motivated felony is deemed the same offense level as the specified offense committed; and persons convicted of a sexually motivated felony must be sentenced under PEN 70.80.",
    practiceNotes:
      "Read with PEN 130.91 and PEN 70.80 before advising on exposure: the label does not raise the offense level, but it imports violent-felony treatment where applicable and mandatory sex-offense sentencing provisions.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.92",
    practice: ["criminal"],
  },
  {
    id: "pen-130-95",
    lawId: "PEN",
    section: "130.95",
    title: "Predatory sexual assault",
    chapter: "Penal Law",
    blackletter:
      "Predatory sexual assault: committing rape in the first degree, a crime formerly defined in PEN 130.50, aggravated sexual abuse in the first degree, or course of sexual conduct against a child in the first degree, and (1) in the course of the crime or immediate flight, causing serious physical injury to the victim or using or threatening the immediate use of a dangerous instrument, or (2) having engaged in such conduct against one or more additional persons, or (3) having previously been convicted of an Article 130 felony, incest (PEN 255.25), or use of a child in a sexual performance (PEN 263.05). Class A-II felony.",
    practiceNotes:
      "An aggravated overlay on four predicate sex offenses: serious injury, dangerous instrument, additional victims, or a qualifying prior conviction. Each subdivision has different proof; subdivision 3 turns entirely on the prior-conviction record.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.95",
    practice: ["criminal"],
  },
  {
    id: "pen-130-96",
    lawId: "PEN",
    section: "130.96",
    title: "Predatory sexual assault against a child",
    chapter: "Penal Law",
    blackletter:
      "Predatory sexual assault against a child: being eighteen years old or more, committing rape in the first degree, a crime formerly defined in PEN 130.50, aggravated sexual abuse in the first degree, or course of sexual conduct against a child in the first degree, where the victim is less than thirteen years old. Class A-II felony.",
    practiceNotes:
      "No injury, weapon, or prior conviction is needed: adult actor, predicate offense, and victim under thirteen complete it. Verify both ages on the alleged dates, since the eighteen/under-thirteen pairing is the whole aggravator.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/130.96",
    practice: ["criminal"],
  },
  {
    id: "pen-135-00",
    lawId: "PEN",
    section: "135.00",
    title: "Unlawful imprisonment, kidnapping and custodial interference; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Article 135 definitions: restrain means intentionally and unlawfully restricting a person's movements so as to interfere substantially with liberty, by moving or confining the person without consent and knowing the restriction is unlawful; without consent includes force, intimidation, or deception, or any means at all for a child less than sixteen or an incompetent person whose lawful custodian has not acquiesced. Abduct means restraining with intent to prevent liberation by secreting or holding the person where they are not likely to be found, or by using or threatening deadly physical force. Relative means a parent, ancestor, brother, sister, uncle, or aunt.",
    practiceNotes:
      "These three definitions drive the whole article: restraint alone is unlawful imprisonment, restraint plus the abduction intent/manner is kidnapping, and relative status feeds the affirmative defenses (PEN 135.15, 135.30) and custodial interference (PEN 135.45). Consent analysis for under-sixteens turns on the custodian, not the child.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.00",
    practice: ["criminal"],
  },
  {
    id: "pen-135-05",
    lawId: "PEN",
    section: "135.05",
    title: "Unlawful imprisonment in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Unlawful imprisonment in the second degree: restraining another person (as defined in PEN 135.00). Class A misdemeanor.",
    practiceNotes:
      "The base restraint offense: intentional, unlawful, substantial interference with liberty without consent. Exposure to a risk of serious physical injury elevates it to first degree (PEN 135.10); abduction intent makes it kidnapping (PEN 135.20). The relative/sole-purpose affirmative defense is PEN 135.15.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.05",
    practice: ["criminal"],
  },
  {
    id: "pen-135-10",
    lawId: "PEN",
    section: "135.10",
    title: "Unlawful imprisonment in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Unlawful imprisonment in the first degree: restraining another person under circumstances exposing that person to a risk of serious physical injury. Class E felony.",
    practiceNotes:
      "Risk, not actual injury, is the grading element over second degree (PEN 135.05): the circumstances of the restraint must expose the victim to a risk of serious physical injury. Document the conditions (duration, environment, vulnerability, means) that create the risk.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.10",
    practice: ["criminal"],
  },
  {
    id: "pen-135-15",
    lawId: "PEN",
    section: "135.15",
    title: "Unlawful imprisonment; defense",
    chapter: "Penal Law",
    blackletter:
      "Affirmative defense to unlawful imprisonment: the person restrained was a child less than sixteen years old, the defendant was a relative of the child (PEN 135.00), and the defendant's sole purpose was to assume control of the child.",
    practiceNotes:
      "All three prongs must hold, and sole purpose is usually the fight: any additional motive defeats it. The parallel kidnapping defense (PEN 135.30) has no age prong. This is an affirmative defense the defendant must prove by a preponderance.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.15",
    practice: ["criminal"],
  },
  {
    id: "pen-135-20",
    lawId: "PEN",
    section: "135.20",
    title: "Kidnapping in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Kidnapping in the second degree: abducting another person (restraining with intent to prevent liberation by secreting/holding where not likely to be found, or by using or threatening deadly physical force, PEN 135.00). Class B felony.",
    practiceNotes:
      "Abduction is the line between unlawful imprisonment and kidnapping: secreting or deadly-force threat plus intent to prevent liberation. Ransom purpose, twelve-hour restraint with listed intents, or death elevates to first degree (PEN 135.25); the relative/sole-purpose affirmative defense is PEN 135.30.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.20",
    practice: ["criminal"],
  },
  {
    id: "pen-135-25",
    lawId: "PEN",
    section: "135.25",
    title: "Kidnapping in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Kidnapping in the first degree: abducting another person and (1) intending to compel a third person to pay or deliver money or property as ransom, or to engage in or refrain from particular conduct; or (2) restraining the person abducted for more than twelve hours with intent to inflict physical injury or sexually violate or abuse them, accomplish or advance a felony, terrorize them or a third person, or interfere with a governmental or political function; or (3) the person abducted dies during the abduction or before being able to return or be returned to safety, with statutory presumptions of death from prolonged silence (parents/guardians/lawful custodians for under-sixteens and incompetent persons; a person the victim would extremely likely have visited or communicated with in other cases). Class A-I felony.",
    practiceNotes:
      "Three distinct aggravators: ransom/compulsion purpose, the twelve-hour-plus restraint with a listed intent, or death. The death presumptions are evidentiary shortcuts with specific predicates; plead which prong and build the timeline (abduction start, twelve-hour mark, communications) precisely.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.25",
    practice: ["criminal"],
  },
  {
    id: "pen-135-30",
    lawId: "PEN",
    section: "135.30",
    title: "Kidnapping; defense",
    chapter: "Penal Law",
    blackletter:
      "Affirmative defense to kidnapping: the defendant was a relative of the person abducted (PEN 135.00) and the defendant's sole purpose was to assume control of that person.",
    practiceNotes:
      "Unlike the unlawful-imprisonment defense (PEN 135.15), there is no under-sixteen prong here. Sole purpose to assume control is the contested element; ransom or other motives defeat it. Defendant's burden by a preponderance.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.30",
    practice: ["criminal"],
  },
  {
    id: "pen-135-35",
    lawId: "PEN",
    section: "135.35",
    title: "Labor trafficking",
    chapter: "Penal Law",
    blackletter:
      "Labor trafficking: compelling or inducing another to engage in labor, or recruiting, enticing, harboring, or transporting them for labor, by intentionally (1) requiring the labor to retire, repay, or service a real or purported debt the actor caused by a systematic ongoing course of conduct with intent to defraud; (2) withholding, destroying, or confiscating an actual or purported passport, immigration document, or government identification document with intent to impair freedom of movement (with a carve-out for non-threatening agency record-correction attempts); or (3) using force or a scheme, plan, or pattern instilling fear that noncompliance will bring physical or serious physical injury or death, property damage, a felony or unlawful imprisonment in the second degree, criminal charges or deportation proceedings (with an affirmative defense for a reasonably believed true charge where the sole purpose was making good the wrong), exposure of a secret tending to subject a person to hatred, contempt, or ridicule, testimony or withheld testimony about a legal claim or defense, or abuse of a public servant position. Class D felony.",
    practiceNotes:
      "Three means theories: debt bondage, document confiscation, and coercive fear. The victim is not an accomplice (PEN 135.36); drugging to impair judgment is aggravated labor trafficking (PEN 135.37). Identify the specific subdivision theory in the indictment, since each has different proof and defenses.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.35",
    practice: ["criminal"],
  },
  {
    id: "pen-135-36",
    lawId: "PEN",
    section: "135.36",
    title: "Labor trafficking; accomplice",
    chapter: "Penal Law",
    blackletter:
      "In a labor trafficking prosecution, a person who was compelled or induced, or recruited, enticed, harbored, or transported, to engage in labor is not deemed an accomplice.",
    practiceNotes:
      "A victim-protection rule: the trafficked worker cannot be treated as an accomplice to the trafficking. It matters for charging decisions, accomplice-corroboration instructions, and any attempt to leverage the victim's own labor or related conduct.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.36",
    practice: ["criminal"],
  },
  {
    id: "pen-135-37",
    lawId: "PEN",
    section: "135.37",
    title: "Aggravated labor trafficking",
    chapter: "Penal Law",
    blackletter:
      "Aggravated labor trafficking: compelling or inducing another to engage in labor, or recruiting, enticing, harboring, or transporting them to engage in labor, by intentionally and unlawfully providing a controlled substance to that person with intent to impair their judgment. Class C felony.",
    practiceNotes:
      "The aggravator is the means: unlawfully supplying a controlled substance to impair judgment, in place of the debt, document, or fear theories of basic labor trafficking (PEN 135.35). Proof needs the substance, its unlawfulness, and the judgment-impairment intent.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.37",
    practice: ["criminal"],
  },
  {
    id: "pen-135-45",
    lawId: "PEN",
    section: "135.45",
    title: "Custodial interference in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Custodial interference in the second degree: (1) being a relative of a child less than sixteen years old, intending to hold the child permanently or for a protracted period and knowing there is no legal right to do so, taking or enticing the child from the lawful custodian; or (2) knowing there is no legal right to do so, taking or enticing from lawful custody an incompetent person or another person entrusted by authority of law to the custody of another person or institution. Class A misdemeanor.",
    practiceNotes:
      "Knowledge of no legal right is central in both prongs, and the child prong also needs relative status plus permanent/protracted intent. Removing the victim from the state or endangering safety/health elevates to first degree (PEN 135.50). Custody orders and their service/knowledge are usually the decisive documents.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.45",
    practice: ["criminal"],
  },
  {
    id: "pen-135-50",
    lawId: "PEN",
    section: "135.50",
    title: "Custodial interference in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Custodial interference in the first degree: committing custodial interference in the second degree (PEN 135.45) and (1) with intent to permanently remove the victim from this state, removing the victim from the state; or (2) under circumstances exposing the victim to a risk that safety will be endangered or health materially impaired. It is an affirmative defense to subdivision one that the victim had been abandoned or the taking was necessary in an emergency to protect the victim from mistreatment or abuse the victim had been subjected to or threatened with. Class E felony.",
    practiceNotes:
      "Two elevators over second degree: out-of-state removal with permanent intent, or safety/health risk. The abandonment/emergency-protection affirmative defense applies only to the removal prong, not the risk prong — plead and prove accordingly.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.50",
    practice: ["criminal"],
  },
  {
    id: "pen-135-55",
    lawId: "PEN",
    section: "135.55",
    title: "Substitution of children",
    chapter: "Penal Law",
    blackletter:
      "Substitution of children: having been temporarily entrusted with a child less than one year old, intending to deceive a parent, guardian or other lawful custodian, substituting, producing or returning a child other than the one entrusted. Class E felony.",
    practiceNotes:
      "Completes the custodial-interference family in Article 135. The under-one-year and intent-to-deceive elements are both required; a good-faith mix-up without deceptive intent is not this offense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.55",
    practice: ["criminal"],
  },
  {
    id: "pen-135-60",
    lawId: "PEN",
    section: "135.60",
    title: "Coercion in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Coercion in the third degree: compelling or inducing a person to engage in conduct they have a legal right to abstain from, to abstain from conduct they have a legal right to engage in, to join a group, organization or criminal enterprise they have a right to abstain from joining, or to produce, disseminate or display an image depicting their nudity or sexual conduct (PEN 235.20(2)-(3)), by instilling fear that if the demand is not complied with the actor or another will: (1) cause physical injury; (2) cause property damage; (3) engage in other criminal conduct; (4) accuse a person of a crime or cause criminal charges to be instituted; (5) expose a secret or publicize an asserted fact, true or false, tending to subject a person to hatred, contempt or ridicule; (6) cause a strike, boycott or other collective labor action injurious to a business (not coercive when the compelled act benefits the group in whose interest the actor purports to act); (7) testify, provide information, or withhold testimony or information about another's legal claim or defense; (8) use or abuse a public-servant position by performing or refusing an official act so as to affect a person adversely; (9) perform another act not materially benefiting the actor but calculated to materially harm health, safety, business, calling, career, financial condition, reputation or personal relationships; or (10) report immigration status or suspected immigration status. Class A misdemeanor.",
    practiceNotes:
      "This is the base coercion offense; older mirrors mislabel it second degree. Sexual-contact compulsion elevates to second degree (135.61); injury/property-damage fear or compelling a felony, injury or public-servant duty violation elevates to first degree (135.65). The threatened-charge affirmative defense is 135.75.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.60",
    practice: ["criminal"],
  },
  {
    id: "pen-135-61",
    lawId: "PEN",
    section: "135.61",
    title: "Coercion in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Coercion in the second degree: committing coercion in the third degree (PEN 135.60) and thereby compelling or inducing a person to engage in vaginal sexual contact, oral sexual contact or anal sexual contact as defined in PEN 130.00. Class E felony.",
    practiceNotes:
      "The elevator over third degree is the compelled sexual contact, using current post-2024 PEN 130.00 terminology. Identify the specific 135.60 threat subdivision as well as the contact prong.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.61",
    practice: ["criminal"],
  },
  {
    id: "pen-135-65",
    lawId: "PEN",
    section: "135.65",
    title: "Coercion in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Coercion in the first degree: committing coercion in the third degree (PEN 135.60) and (1) doing so by instilling fear of physical injury to a person or damage to property; or (2) thereby compelling or inducing the victim to commit or attempt a felony, cause or attempt physical injury to a person, or violate their duty as a public servant. Class D felony.",
    practiceNotes:
      "Two independent elevators: the type of threat (injury/property damage) or what the victim is compelled to do. Either prong must be pleaded and proved; the base 135.60 conduct is still an element.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.65",
    practice: ["criminal"],
  },
  {
    id: "pen-135-70",
    lawId: "PEN",
    section: "135.70",
    title: "Coercion; no defense",
    chapter: "Penal Law",
    blackletter:
      "Coercion; no defense: coercion and attempted coercion are not mutually exclusive with bribe receiving by a labor official (PEN 180.20) or bribe receiving (PEN 200.05); it is no defense to a coercion or attempted-coercion prosecution that by the same conduct the defendant also committed one of those bribe-receiving crimes.",
    practiceNotes:
      "Overlap with bribe receiving does not defeat a coercion charge. Check the accusatory instrument for both theories arising from the same conduct.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.70",
    practice: ["criminal"],
  },
  {
    id: "pen-135-75",
    lawId: "PEN",
    section: "135.75",
    title: "Coercion; defense",
    chapter: "Penal Law",
    blackletter:
      "Coercion; defense: in a prosecution for coercion committed by instilling fear that the victim or another person would be charged with a crime, it is an affirmative defense that the defendant reasonably believed the threatened charge to be true and their sole purpose was to compel or induce the victim to take reasonable action to make good the wrong that was the subject of the threatened charge.",
    practiceNotes:
      "Narrow affirmative defense: reasonable belief in the charge plus sole make-good purpose. Any additional purpose defeats it; defendant bears the burden by a preponderance.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/135.75",
    practice: ["criminal"],
  },
  {
    id: "pen-140-00",
    lawId: "PEN",
    section: "140.00",
    title: "Criminal trespass and burglary; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Definitions for Article 140: (1) premises includes building and any real property; (2) building, beyond its ordinary meaning, includes a structure, vehicle or watercraft used for overnight lodging, for carrying on business, or as an elementary or secondary school, and an inclosed motor truck or trailer; where a building consists of units separately secured or occupied, each unit is deemed a separate building and an occupant of one unit is not deemed an occupant of another; (3) dwelling is a building usually occupied by a person lodging there at night; (4) night is the period between thirty minutes after sunset and thirty minutes before sunrise; (5) a person enters or remains unlawfully when not licensed or privileged to do so; a person who enters or remains in or about a school building without written permission from someone authorized to issue it, or without a legitimate reason or legitimate business relating to the school's operation, does so without license and privilege.",
    practiceNotes:
      "These definitions decide most Article 140 grading fights: dwelling versus building, separate units, and license or privilege. School-entry license has its own written-permission rule in subdivision five.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.00",
    practice: ["criminal"],
  },
  {
    id: "pen-140-05",
    lawId: "PEN",
    section: "140.05",
    title: "Trespass",
    chapter: "Penal Law",
    blackletter:
      "Trespass: knowingly entering or remaining unlawfully in or upon premises (PEN 140.00). Violation.",
    practiceNotes:
      "The base Article 140 offense and a violation, not a crime. Fenced property, schools, public housing or railroad zones elevate to criminal trespass third degree (140.10); a dwelling elevates to second degree (140.15).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.05",
    practice: ["criminal"],
  },
  {
    id: "pen-140-10",
    lawId: "PEN",
    section: "140.10",
    title: "Criminal trespass in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal trespass in the third degree: knowingly entering or remaining unlawfully in a building or upon real property (a) fenced or otherwise enclosed in a manner designed to exclude intruders; (b) where the building is an elementary or secondary school, children's overnight camp or summer day camp (Public Health Law 1392), in violation of conspicuously posted entry/use rules; (c) in a city over one million, where the building is such a school or camp, in violation of a personally communicated request to leave from a principal, custodian or other person in charge; (d) outside such a city, where the building is such a school or camp, in violation of a personally communicated request to leave from a school board member, trustee or other person in charge; (e) where the building is a public housing project, in violation of conspicuously posted entry/use rules; (f) where the building is a public housing project, in violation of a personally communicated request to leave from a housing police officer or other person in charge; or (g) where the property is a railroad or rapid-transit right-of-way or yard designated and conspicuously posted as a no-trespass railroad zone. Class B misdemeanor.",
    practiceNotes:
      "Each paragraph is a separate theory with its own proof: enclosure design, posted rules, or a personally communicated request from the right official. Plead the paragraph; posted-rule and request-to-leave theories are not interchangeable.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.10",
    practice: ["criminal"],
  },
  {
    id: "pen-140-15",
    lawId: "PEN",
    section: "140.15",
    title: "Criminal trespass in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal trespass in the second degree: knowingly entering or remaining unlawfully in a dwelling (PEN 140.00(3), a building usually occupied by a person lodging there at night). Class A misdemeanor.",
    practiceNotes:
      "Dwelling status is the elevator over trespass and third-degree criminal trespass. No intent to commit a crime inside is required; that intent is what makes it burglary instead.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.15",
    practice: ["criminal"],
  },
  {
    id: "pen-140-17",
    lawId: "PEN",
    section: "140.17",
    title: "Criminal trespass in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal trespass in the first degree: knowingly entering or remaining unlawfully in a building and, in the course of the crime, (1) possessing, or knowing another participant possesses, an explosive or a deadly weapon; (2) possessing a firearm, rifle or shotgun (PEN 265.00) with ammunition possessed or readily accessible that can be discharged from it; or (3) knowing another participant possesses such a firearm, rifle or shotgun under the subdivision-two circumstances. Class D felony.",
    practiceNotes:
      "Armed trespass in a building, graded like third-degree burglary but without the intent-to-commit-a-crime element. Knowledge of a participant's weapon counts under subdivisions one and three.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.17",
    practice: ["criminal"],
  },
  {
    id: "pen-140-30",
    lawId: "PEN",
    section: "140.30",
    title: "Burglary in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Burglary in the first degree: knowingly entering or remaining unlawfully in a dwelling with intent to commit a crime therein, and in effecting entry, while in the dwelling, or in immediate flight, the actor or another participant (1) is armed with explosives or a deadly weapon; (2) causes physical injury to a non-participant; (3) uses or threatens the immediate use of a dangerous instrument; or (4) displays what appears to be a pistol, revolver, rifle, shotgun, machine gun or other firearm, with an affirmative defense that it was not a loaded weapon from which a shot readily capable of producing death or other serious physical injury could be discharged. Class B felony.",
    practiceNotes:
      "Dwelling plus a weapon, injury, dangerous-instrument or apparent-firearm aggravator. The not-loaded affirmative defense applies only to the display prong (subdivision four), and participant conduct counts for every prong.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.30",
    practice: ["criminal"],
  },
  {
    id: "pen-140-35",
    lawId: "PEN",
    section: "140.35",
    title: "Possession of burglar's tools",
    chapter: "Penal Law",
    blackletter:
      "Possession of burglar's tools: possessing any tool, instrument or other article adapted, designed or commonly used for committing or facilitating offenses involving forcible entry into premises, larceny by a physical taking, or theft of services as defined in PEN 165.15(4), (5) and (6), under circumstances evincing an intent to use it, or knowledge that some person intends to use it, in the commission of an offense of such character. Class A misdemeanor.",
    practiceNotes:
      "Possession alone is not enough: the People must prove the article's adapted/designed/commonly-used character and circumstances evincing intent or knowledge. Ordinary tools need the surrounding circumstances to carry the intent element.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.35",
    practice: ["criminal"],
  },
  {
    id: "pen-140-40",
    lawId: "PEN",
    section: "140.40",
    title: "Unlawful possession of radio devices",
    chapter: "Penal Law",
    blackletter:
      "Unlawful possession of a radio device: possessing a radio device -- any device capable of receiving a wireless voice transmission on any frequency allocated for police use, or any device capable of transmitting and receiving a wireless voice transmission -- with intent to use it in the commission of robbery, burglary, larceny, gambling or a violation of PEN Article 220. Class B misdemeanor.",
    practiceNotes:
      "Intent to use the device in a listed offense is the element that criminalizes possession; mere possession of a scanner or two-way radio is not the offense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/140.40",
    practice: ["criminal"],
  },
  {
    id: "pen-145-00",
    lawId: "PEN",
    section: "145.00",
    title: "Criminal mischief in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal mischief in the fourth degree: having no right to do so nor any reasonable ground to believe one has such right, (1) intentionally damaging property of another person; (2) intentionally participating in the destruction of an abandoned building as defined in RPAPL 1971-a; (3) recklessly damaging property of another person in an amount exceeding two hundred fifty dollars; or (4) with intent to prevent a person from communicating a request for emergency assistance, intentionally disabling or removing telephonic, TTY or similar communication sending equipment while that person is attempting to seek or seeking emergency assistance from police, law enforcement, fire or emergency medical services, or from another person or entity to protect oneself or a third person from imminent physical injury -- an ownership interest in the equipment is not a defense to subdivision four. Class A misdemeanor.",
    practiceNotes:
      "Four separate theories: intentional damage of any amount, abandoned-building destruction, reckless damage over $250, and disabling emergency-communication equipment. Subdivision four expressly defeats an ownership-interest defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.00",
    practice: ["criminal"],
  },
  {
    id: "pen-145-05",
    lawId: "PEN",
    section: "145.05",
    title: "Criminal mischief in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal mischief in the third degree: with intent to damage property of another person, and having no right to do so nor any reasonable ground to believe one has such right, (1) damaging another's motor vehicle by breaking into it when locked with intent to steal property, having been convicted three or more times within the previous ten years, in separate criminal transactions with sentence imposed on separate occasions, of criminal mischief in the fourth, third, second or first degree; or (2) damaging property of another person in an amount exceeding two hundred fifty dollars. Class E felony.",
    practiceNotes:
      "The felony elevator is intent plus damage over $250, or the locked-vehicle break-in theory with three qualifying priors in ten years. Reckless damage over $250 stays fourth degree under 145.00(3).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.05",
    practice: ["criminal"],
  },
  {
    id: "pen-145-10",
    lawId: "PEN",
    section: "145.10",
    title: "Criminal mischief in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal mischief in the second degree: with intent to damage property of another person, and having no right to do so nor any reasonable ground to believe one has such right, damaging property of another person in an amount exceeding one thousand five hundred dollars. Class D felony.",
    practiceNotes:
      "Intent plus damage exceeding $1,500. The amount of damage is an element the People must prove, typically through repair cost or value evidence.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.10",
    practice: ["criminal"],
  },
  {
    id: "pen-145-12",
    lawId: "PEN",
    section: "145.12",
    title: "Criminal mischief in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal mischief in the first degree: with intent to damage property of another person, and having no right to do so nor any reasonable ground to believe one has such right, damaging property of another person by means of an explosive. Class B felony.",
    practiceNotes:
      "The explosive means, not the dollar amount, grades this to a class B felony; no minimum damage amount is stated.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.12",
    practice: ["criminal"],
  },
  {
    id: "pen-145-13",
    lawId: "PEN",
    section: "145.13",
    title: "Definitions",
    chapter: "Penal Law",
    blackletter:
      "Definitions for PEN 145.00, 145.05, 145.10 and 145.12: 'property of another' includes all property in which another person has an ownership interest, whether or not the person who damages the property, or any other person, also has an interest in it.",
    practiceNotes:
      "Co-ownership is no shield: jointly owned property is still property of another for criminal mischief if another person holds an ownership interest.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.13",
    practice: ["criminal"],
  },
  {
    id: "pen-145-14",
    lawId: "PEN",
    section: "145.14",
    title: "Criminal tampering in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal tampering in the third degree: having no right to do so nor any reasonable ground to believe one has such right, tampering with property of another person with intent to cause substantial inconvenience to that person or to a third person. Class B misdemeanor.",
    practiceNotes:
      "Tampering plus intent to cause substantial inconvenience; actual damage is not required, which separates it from criminal mischief.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.14",
    practice: ["criminal"],
  },
  {
    id: "pen-145-15",
    lawId: "PEN",
    section: "145.15",
    title: "Criminal tampering in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal tampering in the second degree: having no right to do so nor any reasonable ground to believe one has such right, tampering or making connection with property of a gas, electric, sewer, steam or water-works corporation, telephone or telegraph corporation, common carrier, nuclear powered electric generating facility, or public utility operated by a municipality or district. It is an affirmative defense that the defendant did not engage in the conduct for a larcenous or otherwise unlawful or wrongful purpose. Class A misdemeanor.",
    practiceNotes:
      "Utility-property tampering or unauthorized connection; the no-larcenous-or-wrongful-purpose defense is affirmative, so the defendant bears that burden.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.15",
    practice: ["criminal"],
  },
  {
    id: "pen-145-20",
    lawId: "PEN",
    section: "145.20",
    title: "Criminal tampering in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal tampering in the first degree: with intent to cause a substantial interruption or impairment of a service rendered to the public, and having no right to do so nor any reasonable ground to believe one has such right, damaging or tampering with property of a gas, electric, sewer, steam or water-works corporation, telephone or telegraph corporation, common carrier, nuclear powered electric generating facility, or public utility operated by a municipality or district, and thereby causing such substantial interruption or impairment of service. Class D felony.",
    practiceNotes:
      "Requires both intent to interrupt public service and actually causing a substantial interruption or impairment; second degree (145.15) needs neither.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.20",
    practice: ["criminal"],
  },
  {
    id: "pen-145-22",
    lawId: "PEN",
    section: "145.22",
    title: "Cemetery desecration in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Cemetery desecration in the second degree: (a) with intent to damage property of another person, and having no right to do so nor any reasonable ground to believe one has such right, damaging any real or personal property maintained as a cemetery plot, grave, burial place or other place of interment of human remains; or (b) with intent to steal personal property, stealing personal property located at such a place and owned by the person or organization maintaining or owning it or by the estate, next-of-kin or representatives of the deceased person interred there. Class A misdemeanor.",
    practiceNotes:
      "Two theories: intentional damage to interment property, or stealing personal property from an interment place. Amount elevates to first degree under 145.23.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.22",
    practice: ["criminal"],
  },
  {
    id: "pen-145-23",
    lawId: "PEN",
    section: "145.23",
    title: "Cemetery desecration in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Cemetery desecration in the first degree: with intent to damage property of another person, and having no right to do so nor any reasonable ground to believe one has such right, (a) damaging real or personal property maintained as a cemetery plot, grave, burial place or other place of interment of human remains in an amount exceeding two hundred fifty dollars; (b) with intent to steal personal property, stealing such property exceeding two hundred fifty dollars in value located at an interment place and owned by its maintainer/owner or the deceased's estate, next-of-kin or representatives; or (c) committing cemetery desecration in the second degree (PEN 145.22) having been previously convicted of that crime within the preceding five years. Class E felony.",
    practiceNotes:
      "Damage or theft over $250, or a second-degree cemetery desecration with a qualifying prior within five years, elevates to the class E felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.23",
    practice: ["criminal"],
  },
  {
    id: "pen-145-25",
    lawId: "PEN",
    section: "145.25",
    title: "Reckless endangerment of property",
    chapter: "Penal Law",
    blackletter:
      "Reckless endangerment of property: recklessly engaging in conduct that creates a substantial risk of damage to another person's property in an amount exceeding two hundred fifty dollars. Class B misdemeanor.",
    practiceNotes:
      "Risk creation is enough; no actual damage need occur. That separates it from reckless criminal mischief in the fourth degree under 145.00(3), which requires actual reckless damage over $250.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.25",
    practice: ["criminal"],
  },
  {
    id: "pen-145-26",
    lawId: "PEN",
    section: "145.26",
    title: "Aggravated cemetery desecration in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Aggravated cemetery desecration in the second degree: having no right to do so nor any reasonable ground to believe one has such right, opening a casket, crypt or similar vessel containing a buried or otherwise interred human body or human remains in a cemetery and unlawfully removing a body, bodily part, human remains or any object contained in the vessel, for the purpose of obtaining unlawful possession of it for oneself or a third person. Class E felony.",
    practiceNotes:
      "The aggravator over ordinary cemetery desecration (145.22/145.23) is opening the casket or crypt itself and removing remains or contents to possess them unlawfully.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.26",
    practice: ["criminal"],
  },
  {
    id: "pen-145-27",
    lawId: "PEN",
    section: "145.27",
    title: "Aggravated cemetery desecration in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Aggravated cemetery desecration in the first degree: committing aggravated cemetery desecration in the second degree (PEN 145.26) after having been previously convicted within the past five years of cemetery desecration in the second degree (PEN 145.22), cemetery desecration in the first degree (PEN 145.23) or aggravated cemetery desecration in the second degree (PEN 145.26). Class D felony.",
    practiceNotes:
      "A qualifying cemetery-desecration prior within five years is the sole elevator from the class E to the class D felony; the prior conviction is an element to prove.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.27",
    practice: ["criminal"],
  },
  {
    id: "pen-145-30",
    lawId: "PEN",
    section: "145.30",
    title: "Unlawfully posting advertisements",
    chapter: "Penal Law",
    blackletter:
      "Unlawfully posting advertisements: (1) having no right to do so nor any reasonable ground to believe one has such right, posting, painting or otherwise affixing to another person's property any advertisement, poster, notice or other matter designed to benefit a person other than the property owner; (2) where the matter is a commercial advertisement, the vendor of the specified product, service or entertainment is presumed to be a person who placed it or caused it to be placed. Violation.",
    practiceNotes:
      "Only a violation, not a crime. The commercial-advertisement presumption points liability at the vendor whose product, service or entertainment is advertised.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.30",
    practice: ["criminal"],
  },
  {
    id: "pen-145-35",
    lawId: "PEN",
    section: "145.35",
    title: "Tampering with a consumer product; consumer product defined",
    chapter: "Penal Law",
    blackletter:
      "Definition for PEN 145.40 and 145.45: a 'consumer product' is any drug, food, beverage or other thing displayed or offered for sale to the public for administration into or ingestion by a human being, or for application to any external surface of a human being.",
    practiceNotes:
      "Definitional only; the offenses are in 145.40 (second degree) and 145.45 (first degree). The product must be displayed or offered for public sale for ingestion, administration or external application.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.35",
    practice: ["criminal"],
  },
  {
    id: "pen-145-40",
    lawId: "PEN",
    section: "145.40",
    title: "Tampering with a consumer product in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with a consumer product in the second degree: having no right to do so nor any reasonable ground to believe one has such right, and with intent to cause physical injury to another person or to instill fear of such physical injury, altering, adulterating or otherwise contaminating a consumer product as defined in PEN 145.35. Class A misdemeanor.",
    practiceNotes:
      "Intent to injure or to instill fear of injury plus contamination; no actual injury or risk of serious injury need be shown at this degree.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.40",
    practice: ["criminal"],
  },
  {
    id: "pen-145-45",
    lawId: "PEN",
    section: "145.45",
    title: "Tampering with a consumer product in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with a consumer product in the first degree: having no right to do so nor any reasonable ground to believe one has such right, and with intent to cause physical injury to another person or to instill fear of such physical injury, altering, adulterating or otherwise contaminating a consumer product as defined in PEN 145.35 and thereby creating a substantial risk of serious physical injury to one or more persons. Class E felony.",
    practiceNotes:
      "Same conduct and intent as second degree (145.40); the felony elevator is actually creating a substantial risk of serious physical injury.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.45",
    practice: ["criminal"],
  },
  {
    id: "pen-145-50",
    lawId: "PEN",
    section: "145.50",
    title: "Penalties for littering on railroad tracks and rights-of-way",
    chapter: "Penal Law",
    blackletter:
      "Penalties for littering on railroad tracks and rights-of-way: (1) no person may throw, dump, deposit or place, or cause to be thrown, dumped, deposited or placed, any refuse, trash, garbage, rubbish, litter or nauseous or offensive matter on railroad tracks or within railroad rights-of-way; (2) reasonable use of ashes, sand, salt or similar material for traction or hazard reduction on a highway or road within a railroad right-of-way is not prohibited; (3) a first violation is punishable by a fine up to two hundred fifty dollars and/or up to eight hours of service for a public or not-for-profit corporation, association, institution or agency, and a second or subsequent violation by a fine up to five hundred dollars and/or up to eight hours of such service; (4) the section does not apply to a railroad or its employees depositing matter pursuant to railroad rules, regulations or procedures.",
    practiceNotes:
      "Fine-and-service penalty scheme rather than a graded crime; note the traction-material and railroad-employee carve-outs.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.50",
    practice: ["criminal"],
  },
  {
    id: "pen-145-60",
    lawId: "PEN",
    section: "145.60",
    title: "Making graffiti",
    chapter: "Penal Law",
    blackletter:
      "Making graffiti: (1) 'graffiti' means etching, painting, covering, drawing upon or otherwise placing a mark on public or private property with intent to damage the property; (2) no person may make graffiti of any type on any building, public or private, or on any other real or personal property owned by any person, firm or corporation or any public agency or instrumentality, without the express permission of the owner or operator. Class A misdemeanor.",
    practiceNotes:
      "Intent to damage is built into the graffiti definition, and express owner/operator permission is the dividing line; no minimum damage amount.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.60",
    practice: ["criminal"],
  },
  {
    id: "pen-145-65",
    lawId: "PEN",
    section: "145.65",
    title: "Possession of graffiti instruments",
    chapter: "Penal Law",
    blackletter:
      "Possession of graffiti instruments: possessing any tool, instrument, article, substance, solution or other compound designed or commonly used to etch, paint, cover, draw upon or otherwise place a mark on property the possessor has no permission or authority to mark, under circumstances evincing an intent to use it to damage such property. Class B misdemeanor.",
    practiceNotes:
      "Like burglar's tools (140.35), possession alone is not enough: circumstances must evince intent to use the instrument to damage property the person may not mark.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.65",
    practice: ["criminal"],
  },
  {
    id: "pen-145-70",
    lawId: "PEN",
    section: "145.70",
    title: "Criminal possession of a taximeter accelerating device",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of a taximeter accelerating device: (1) a 'taximeter' is an instrument or device that automatically calculates and displays the charge to a passenger in a vehicle licensed under local law to transport members of the public for hire; (2) a 'taximeter accelerating device' causes a taximeter to increase the displayed charge above the maximum amount permitted by local law; (3) knowingly possessing such a device with intent to use it unlawfully, with a rebuttable presumption that knowing possession is intended for unlawful use. Class A misdemeanor.",
    practiceNotes:
      "Knowing possession triggers a rebuttable presumption of unlawful-use intent; the device must push the fare above the local-law maximum.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/145.70",
    practice: ["criminal"],
  },
  {
    id: "pen-150-00",
    lawId: "PEN",
    section: "150.00",
    title: "Arson; definitions",
    chapter: "Penal Law",
    blackletter:
      "Definitions for Article 150 arson: (1) 'building,' in addition to its ordinary meaning, includes any structure, vehicle or watercraft used for overnight lodging of persons, or used by persons for carrying on business therein; where a building consists of two or more units separately secured or occupied, each unit is not a separate building. (2) 'Motor vehicle' includes every vehicle operated or driven upon a public highway propelled by any power other than muscular power, except electrically-driven invalid chairs operated by an invalid, vehicles running only upon rails or tracks, and snowmobiles as defined in Vehicle and Traffic Law article 47.",
    practiceNotes:
      "Arson 'building' is broader than burglary's dwelling: overnight-lodging or business structures, vehicles and watercraft count, but separately secured units in one building are not separate buildings.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/150.00",
    practice: ["criminal"],
  },
  {
    id: "pen-150-01",
    lawId: "PEN",
    section: "150.01",
    title: "Arson in the fifth degree",
    chapter: "Penal Law",
    blackletter:
      "Arson in the fifth degree: intentionally damaging property of another without the owner's consent by intentionally starting a fire or causing an explosion. Class A misdemeanor.",
    practiceNotes:
      "The only misdemeanor arson: any property of another, not just a building or motor vehicle, but both the damage and the fire/explosion must be intentional and non-consensual.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/150.01",
    practice: ["criminal"],
  },
  {
    id: "pen-150-05",
    lawId: "PEN",
    section: "150.05",
    title: "Arson in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Arson in the fourth degree: (1) recklessly damaging a building or motor vehicle by intentionally starting a fire or causing an explosion. (2) Affirmative defense: no person other than the defendant had a possessory or proprietary interest in the building or motor vehicle. Class E felony.",
    practiceNotes:
      "Reckless as to the damage but intentional as to starting the fire; sole-interest ownership is an affirmative defense the defendant must prove.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/150.05",
    practice: ["criminal"],
  },
  {
    id: "pen-150-10",
    lawId: "PEN",
    section: "150.10",
    title: "Arson in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Arson in the third degree: (1) intentionally damaging a building or motor vehicle by starting a fire or causing an explosion. (2) Affirmative defense, all three required: (a) no person other than the defendant had a possessory or proprietary interest, or all such persons consented; (b) the defendant's sole intent was to destroy or damage the building or motor vehicle for a lawful and proper purpose; and (c) the defendant had no reasonable ground to believe the conduct might endanger another person's life or safety or damage another building or motor vehicle. Class C felony.",
    practiceNotes:
      "Intentional building/vehicle fire damage; the lawful-purpose affirmative defense fails if any prong fails, including reasonable ground to foresee danger.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/150.10",
    practice: ["criminal"],
  },
  {
    id: "pen-150-15",
    lawId: "PEN",
    section: "150.15",
    title: "Arson in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Arson in the second degree: intentionally damaging a building or motor vehicle by starting a fire, when (a) another person who is not a participant in the crime is present in the building or motor vehicle at the time, and (b) the defendant knows that fact or the circumstances render the presence of such a person therein a reasonable possibility. Class B felony.",
    practiceNotes:
      "Occupied-building arson by fire only (explosion alone is not this section); knowledge can be proved by reasonable-possibility circumstances, and the person present must be a non-participant.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/150.15",
    practice: ["criminal"],
  },
  {
    id: "pen-150-20",
    lawId: "PEN",
    section: "150.20",
    title: "Arson in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Arson in the first degree: (1) intentionally damaging a building or motor vehicle by causing an explosion or a fire, when (a) the explosion or fire is caused by an incendiary device propelled, thrown or placed inside or near the building or motor vehicle, or by an explosive, or either causes serious physical injury to another person other than a participant or was caused with the expectation or receipt of financial advantage or pecuniary profit by the actor; and (b) another non-participant person is present in the building or motor vehicle at the time; and (c) the defendant knows that fact or the circumstances render such presence a reasonable possibility. (2) 'Incendiary device' means a breakable container designed to explode or produce uncontained combustion upon impact, containing flammable liquid and having a wick or similar ignitable device. Class A-I felony.",
    practiceNotes:
      "Highest arson needs an aggravator (incendiary device/explosive, serious injury to a non-participant, or profit motive) plus a non-participant present and knowledge/reasonable possibility; insurance-profit fires are the classic pecuniary prong.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/150.20",
    practice: ["criminal"],
  },
  {
    id: "pen-155-00",
    lawId: "PEN",
    section: "155.00",
    title: "Larceny; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Definitions applicable to Title J larceny: (1) 'property' means any money, compensation for labor or services, personal or real property, computer data or program, thing in action, evidence of debt or contract, or any article, substance or thing of value, including gas, steam, water or electricity provided for a charge or compensation; (2) 'obtain' includes bringing about a transfer or purported transfer of property or a legal interest, to the obtainer or another; (3) 'deprive' means withholding permanently or so long/under such circumstances that the major portion of economic value or benefit is lost, or disposing so recovery is unlikely; (4) 'appropriate' means exercising control permanently or so long as to acquire the major portion of economic value or benefit, or disposing for one's own or a third person's benefit; (5) 'owner' means a person with a right to possession superior to the taker's (a thief has superior right against a later larcenous taker; joint owners have no superiority over each other; lawful possessor beats a mere security-interest holder absent contrary agreement); (6) 'secret scientific material' defined; (7)-(7-c) credit card, debit card, public benefit card and access device defined by cross-reference; (8) 'service' includes labor, professional/computer/transportation service, hotel accommodations, restaurant services, entertainment, equipment supply and public-utility commodities (a service ticket is property, not service); (9) cable television service; (10) 'workforce'; (11)-(13) residential real property, commercial property and mixed-use property; (14) 'incompetent'; (15) 'incapacitated person'; (16) 'elderly person' means sixty or older.",
    practiceNotes:
      "Owner means superior right to possession, not title; deprive/appropriate turn on loss/acquisition of the major portion of economic value, so temporary takings usually fail unless that threshold is met.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.00",
    practice: ["criminal"],
  },
  {
    id: "pen-155-05",
    lawId: "PEN",
    section: "155.05",
    title: "Larceny; defined",
    chapter: "Penal Law",
    blackletter:
      "Larceny defined: (1) a person steals property and commits larceny when, with intent to deprive another of property or to appropriate it to himself or a third person, he wrongfully takes, obtains or withholds it from an owner. (2) Included ways: (a) common-law larceny by trespassory taking, larceny by trick, embezzlement, or obtaining by false pretenses; (b) acquiring lost property (exercising control over property known lost/mislaid or delivered by mistake without reasonable measures to return it); (c) issuing a bad check (PEN 190.05); (d) false promise pursuant to a scheme to defraud, with intent/belief of non-performance provable only by facts wholly consistent with guilty intent and excluding to a moral certainty every innocent hypothesis, never from non-performance alone; (e) extortion by instilling fear of future physical injury, property damage, other crime, criminal accusation/removal proceedings, exposure of a secret or asserted fact tending to hatred/contempt/ridicule, injurious strike/boycott (except for the group's benefit), testimony/information threats, public-servant abuse, or other materially harmful act; (f) wage theft (hiring, services performed, failure to pay minimum/overtime or promised wage if greater; nonpayments aggregable into one count across counties and across a workforce); (g) deed theft (intentionally altering/falsifying/forging/misrepresenting a conveyance or financing instrument to deceive, defraud or unlawfully transfer/encumber residential or commercial property; misrepresenting oneself as owner/authorized representative with intent to defraud to obtain ownership or possession; or taking/obtaining/transferring title by fraud, misrepresentation, forgery, larceny, false pretenses, false promise or other fraudulent practice).",
    practiceNotes:
      "One larceny crime, many theories; false-promise intent has the moral-certainty proof guard, and wage/deed theft are the newest theories grading into grand larceny by property type.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.05",
    practice: ["criminal"],
  },
  {
    id: "pen-155-10",
    lawId: "PEN",
    section: "155.10",
    title: "Larceny; no defense",
    chapter: "Penal Law",
    blackletter:
      "Larceny by extortion (and attempt) and bribe receiving by a labor official (PEN 180.20) or bribe receiving (PEN 200.05) are not mutually exclusive; it is no defense to larceny by extortion or its attempt that the same conduct also committed one of those bribe-receiving crimes.",
    practiceNotes:
      "Overlap with bribe receiving does not defeat an extortion-larceny charge.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.10",
    practice: ["criminal"],
  },
  {
    id: "pen-155-15",
    lawId: "PEN",
    section: "155.15",
    title: "Larceny; defenses",
    chapter: "Penal Law",
    blackletter:
      "Larceny defenses: (1) in a prosecution for larceny by trespassory taking or embezzlement, it is an affirmative defense that the property was appropriated under a claim of right made in good faith; (2) in larceny by extortion by fear of a criminal charge, it is an affirmative defense that the defendant reasonably believed the threatened charge true and his sole purpose was to compel or induce reasonable action to make good the wrong that was the subject of the threatened charge.",
    practiceNotes:
      "Good-faith claim of right is affirmative (defendant's burden) and only for trespassory taking/embezzlement theories; the extortion defense needs both reasonable belief and sole make-good purpose.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.15",
    practice: ["criminal"],
  },
  {
    id: "pen-155-20",
    lawId: "PEN",
    section: "155.20",
    title: "Larceny; value of stolen property",
    chapter: "Penal Law",
    blackletter:
      "Value of stolen property: (1) generally market value at the time and place of the crime, or if that cannot be satisfactorily ascertained, replacement cost within a reasonable time after the crime; (2) certain written instruments without readily ascertainable market value: evidence of debt (check, draft, promissory note) is the amount due/collectable, ordinarily face amount less any satisfied portion, whether or not issued or delivered; a transportation/entertainment/service ticket is its stated price or the issuer's general-public price; any other instrument affecting a valuable legal right, privilege or obligation is the greatest economic loss the owner might reasonably suffer from its loss; (3) gas, steam, water or electricity provided for charge is valued over any consecutive twelve-month period; (4) value that cannot be satisfactorily ascertained under subdivisions one and two is deemed less than two hundred fifty dollars.",
    practiceNotes:
      "Grading value is market value at time/place; unascertainable value defaults under $250, keeping the charge petit absent another grand-larceny prong.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.20",
    practice: ["criminal"],
  },
  {
    id: "pen-155-35",
    lawId: "PEN",
    section: "155.35",
    title: "Grand larceny in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Grand larceny in the third degree: stealing property when (1) the value exceeds three thousand dollars; or (2) the property is an automated teller machine or its contents; or (3) retail goods or merchandise stolen pursuant to a common scheme or plan or single ongoing intent, value exceeding three thousand dollars by aggregate value regardless of same owner (aggregation and other charges not limited); and, in a second subdivision numbered 3, committing deed theft of one commercial real property regardless of value. Class D felony.",
    practiceNotes:
      "Value over $3,000, any ATM/contents, aggregated retail theft over $3,000, or deed theft of one commercial property; note the two subdivisions numbered 3 in current official text.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.35",
    practice: ["criminal"],
  },
  {
    id: "pen-155-40",
    lawId: "PEN",
    section: "155.40",
    title: "Grand larceny in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Grand larceny in the second degree: stealing property when (1) the value exceeds fifty thousand dollars; or (2) the property, regardless of nature and value, is obtained by extortion instilling fear that the actor or another will (a) cause future physical injury, (b) cause property damage, or (c) use or abuse a public-servant position, within or related to official duties or by failing/refusing an official duty, so as to affect a person adversely; or (3) retail goods or merchandise stolen under a common scheme or plan or single ongoing intent, aggregate value exceeding fifty thousand dollars regardless of same owner (aggregation/other charges not limited); and, in a second subdivision numbered 3, committing deed theft regardless of value of (a) one residential real property, (b) one commercial mixed-use property with at least one residential unit, or (c) two or more commercial properties. Class C felony.",
    practiceNotes:
      "Over $50,000, the three enumerated extortion fears at any value, aggregated retail theft over $50,000, or deed theft of a home/mixed-use/two commercial properties; note the two subdivisions numbered 3.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.40",
    practice: ["criminal"],
  },
  {
    id: "pen-155-42",
    lawId: "PEN",
    section: "155.42",
    title: "Grand larceny in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Grand larceny in the first degree, in two separately amended versions that cannot be put together: version one covers stealing property when (1) value exceeds one million dollars, or (2) retail goods or merchandise stolen under a common scheme or plan or single ongoing intent with aggregate value exceeding one million dollars regardless of same owner (aggregation/other charges not limited); version two covers (1) stealing property valued over one million dollars, or (2) deed theft regardless of value of (a) residential real property occupied as a home by at least one person, (b) residential real property involving a home owned by an elderly, incompetent, incapacitated or physically disabled person, or (c) three or more residential real properties. Class B felony.",
    practiceNotes:
      "Highest larceny: over $1 million (including aggregated retail theft) or deed theft of an occupied/vulnerable-owner home or three-plus residences; official text carries both separately amended versions.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.42",
    practice: ["criminal"],
  },
  {
    id: "pen-155-43",
    lawId: "PEN",
    section: "155.43",
    title: "Aggravated grand larceny of an automated teller machine",
    chapter: "Penal Law",
    blackletter:
      "Aggravated grand larceny of an automated teller machine: committing grand larceny in the third degree as defined in PEN 155.35(2) (ATM or its contents) after a previous conviction of grand larceny in the third degree within the previous five years. Class C felony.",
    practiceNotes:
      "Repeat ATM grand larceny within five years of a prior third-degree grand larceny conviction raises the class D ATM offense to class C.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.43",
    practice: ["criminal"],
  },
  {
    id: "pen-155-45",
    lawId: "PEN",
    section: "155.45",
    title: "Larceny; pleading and proof",
    chapter: "Penal Law",
    blackletter:
      "Larceny pleading and proof: (1) where taking from the person or obtaining by extortion is an element, a larceny indictment must so specify; in all other cases an indictment, information or complaint is sufficient if it alleges the defendant stole property of the nature or value required for the charged crime, without designating the particular way, manner or theory of larceny. (2) Proof of any conduct constituting larceny under PEN 155.05 supports any larceny accusatory instrument other than one charging larceny by extortion, which must be supported by proof of extortion larceny.",
    practiceNotes:
      "Theory need not be pleaded or matched at proof except extortion (and from-the-person must be specified in the indictment); a variance in larceny theory alone is not fatal.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/155.45",
    practice: ["criminal"],
  },
  {
    id: "pen-160-00",
    lawId: "PEN",
    section: "160.00",
    title: "Robbery; defined",
    chapter: "Penal Law",
    blackletter:
      "Robbery is forcible stealing: in the course of committing a larceny, using or threatening the immediate use of physical force upon another person for the purpose of (1) preventing or overcoming resistance to the taking of the property or to its retention immediately after the taking, or (2) compelling the owner or another person to deliver up the property or engage in other conduct aiding the larceny.",
    practiceNotes:
      "Force or threatened immediate force must serve a taking/retention/delivery purpose during the larceny; force unrelated to the taking is assault plus larceny, not robbery.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/160.00",
    practice: ["criminal"],
  },
  {
    id: "pen-160-05",
    lawId: "PEN",
    section: "160.05",
    title: "Robbery in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Robbery in the third degree: forcibly stealing property (PEN 160.00), with no added aggravator. Class D felony.",
    practiceNotes:
      "Baseline robbery; no weapon, injury, accomplice or vehicle element, and unlike first/second degree it is not a violent felony offense under PEN 70.02.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/160.05",
    practice: ["criminal"],
  },
  {
    id: "pen-165-00",
    lawId: "PEN",
    section: "165.00",
    title: "Misapplication of property",
    chapter: "Penal Law",
    blackletter:
      "Misapplication of property: knowingly possessing another's personal property under an agreement to return it at a future time and (a) loaning, leasing, pledging, pawning or otherwise encumbering it without the owner's consent so as to risk the owner being unable to recover it or suffering pecuniary loss, or (b) intentionally refusing to return rental personal property valued over one hundred dollars for thirty days after the owner's written demand (in person or certified mail to the rental-agreement address) stating the return date/time, non-consent and demand, and the class A misdemeanor warning; owner/personal property/rental agreement take General Business Law 399-w(1) meanings. Defenses: under (a), recovering the property unencumbered with no material economic loss to the owner by the time prosecution began; under (b), owner recovery without material loss, accidental destruction or theft making return impossible, or the owner's failure to comply with General Business Law 399-w. Class A misdemeanor.",
    practiceNotes:
      "Pawn/encumber a borrowed item, or hold rental property thirty days past a compliant written demand; cure before prosecution and accidental loss are defenses.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.00",
    practice: ["criminal"],
  },
  {
    id: "pen-165-05",
    lawId: "PEN",
    section: "165.05",
    title: "Unauthorized use of a vehicle in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Unauthorized use of a vehicle in the third degree: (1) knowing there is no owner consent, taking, operating, exercising control over, riding in or otherwise using a vehicle (non-consensual conduct is presumed knowing); (2) having custody under a compensated service agreement (maintenance, repair or use), intentionally using/operating it without consent for one's own purposes in gross deviation from the agreed purpose; or (3) having custody under a return-at-a-specified-time agreement, intentionally retaining/withholding it without consent so long beyond that time as to grossly deviate. Gross deviation includes, for custody of fifteen days or less under a written agreement, retaining at least seven days beyond the agreed period and more than two days after service/refused service of an in-person or certified-mail notice stating the return date/time, non-consent/demand, and the class A misdemeanor warning. Class A misdemeanor.",
    practiceNotes:
      "Joyriding and gross-deviation overholding; no intent to permanently deprive needed, which is what separates it from larceny of the vehicle.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.05",
    practice: ["criminal"],
  },
  {
    id: "pen-165-06",
    lawId: "PEN",
    section: "165.06",
    title: "Unauthorized use of a vehicle in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Unauthorized use of a vehicle in the second degree: committing unauthorized use in the third degree under PEN 165.05(1) after a previous conviction, within the preceding ten years, of third-degree unauthorized use under PEN 165.05(1) or of second-degree unauthorized use. Class E felony.",
    practiceNotes:
      "Repeat non-consensual vehicle use within ten years; only the subdivision-one theory of 165.05 elevates, not service/overholding custody theories.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.06",
    practice: ["criminal"],
  },
  {
    id: "pen-165-07",
    lawId: "PEN",
    section: "165.07",
    title: "Unlawful use of secret scientific material",
    chapter: "Penal Law",
    blackletter:
      "Unlawful use of secret scientific material: with intent to appropriate to oneself or another the use of secret scientific material, having no right to do so and no reasonable ground to believe there is such a right, making a tangible reproduction or representation of it by writing, photographing, drawing, or mechanically or electronically reproducing or recording it. Class E felony.",
    practiceNotes:
      "Copying trade-secret scientific material is the crime even if the original stays put; reasonable belief in a right negates an element.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.07",
    practice: ["criminal"],
  },
  {
    id: "pen-165-08",
    lawId: "PEN",
    section: "165.08",
    title: "Unauthorized use of a vehicle in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Unauthorized use of a vehicle in the first degree: knowing there is no owner consent, taking, operating, exercising control over, riding in or otherwise using a vehicle with intent to use it in the course of or commission of a class A, B, C or D felony or in immediate flight from one (non-consensual conduct is presumed knowing). Class D felony.",
    practiceNotes:
      "Getaway/felony-use intent elevates joyriding to class D; the intended felony must be class A-D.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.08",
    practice: ["criminal"],
  },
  {
    id: "pen-165-09",
    lawId: "PEN",
    section: "165.09",
    title: "Auto stripping in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Auto stripping in the third degree: (1) removing or intentionally destroying or defacing any part of a vehicle other than an abandoned vehicle (Vehicle and Traffic Law 1224(1)) without the owner's permission, or (2) removing or intentionally destroying or defacing any part of an abandoned vehicle, with a defense that the person was authorized by law or by the owner's permission. Class A misdemeanor.",
    practiceNotes:
      "Parts removal/defacement; abandoned-vehicle stripping is covered too, subject to the lawful-authorization/permission defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.09",
    practice: ["criminal"],
  },  {
    id: "pen-165-10",
    lawId: "PEN",
    section: "165.10",
    title: "Auto stripping in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Auto stripping in the second degree: (1) committing auto stripping in the third degree (PEN 165.09) after a conviction within the last five years under PEN 165.09 or this section, or (2) removing or intentionally destroying, defacing, disguising or altering any part of two or more non-abandoned vehicles (Vehicle and Traffic Law 1224(1)) without the owner's permission, where the parts' aggregate value exceeds one thousand dollars. Class E felony.",
    practiceNotes:
      "Repeat stripping within five years, or two-plus vehicles over $1,000 aggregate; abandoned vehicles are excluded from the value prong.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.10",
    practice: ["criminal"],
  },
  {
    id: "pen-165-11",
    lawId: "PEN",
    section: "165.11",
    title: "Auto stripping in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Auto stripping in the first degree: removing or intentionally destroying, defacing, disguising or altering any part of three or more non-abandoned vehicles (Vehicle and Traffic Law 1224(1)) without the owner's permission, where the parts' aggregate value exceeds three thousand dollars. Class D felony.",
    practiceNotes:
      "Top auto-stripping grade needs both three-plus vehicles and over $3,000 aggregate; no repeat-conviction prong.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.11",
    practice: ["criminal"],
  },
  {
    id: "pen-165-15",
    lawId: "PEN",
    section: "165.15",
    title: "Theft of services",
    chapter: "Penal Law",
    blackletter:
      "Theft of services (summary paraphrase; official text controls): (1) obtaining/attempting a service, or inducing the supplier to extend credit, using a credit/debit card known to be stolen; (2) intent to avoid restaurant or transient-guest lodging charges, avoiding/attempting by unjustifiable failure/refusal, stealth or known-false misrepresentation (nonpayment presumed intent); (3) intent to get public transportation without paying or avoid its lawful charge, by force, intimidation, stealth, deception, mechanical tampering or unjustifiable nonpayment; (4) intent to avoid telecom/cable/utility charges by tampering/connecting to supplier equipment, selling/making available a decoder/descrambler defeating encryption/jamming/addressed switching (provider's own use excepted), known-false misrepresentation, or other artifice/trick/deception/code/device, with presumptive-evidence rules for tampered/connected equipment and decoder sales and a carve-out for non-decoding converters and FCC type-accepted receivers; (5) intent to avoid telephone charges by selling/making available or using, without consent, an existing/canceled/revoked access device, or knowingly obtaining telecom service fraudulently via unauthorized/false/fictitious name, ID, number or access device (access device defined); (6) intent to avoid meter-measured charges by tampering with the meter/related equipment or preventing its measuring function without supplier consent, with presumptions; (7) knowingly accepting metered gas/steam/electricity diverted from, or misregistered by, the meter or diverted from supplier pipes/wires/conductors, with presumption; (8) intent to obtain gas/electricity/water/steam/telephone service without supplier consent by tampering with supply/prevention equipment; (9) intent to avoid theatre/concert admission or ski lift/gondola/rope-tow charge, obtaining/attempting admission unpaid; (10) obtaining/controlling another's employee labor or business/commercial/industrial equipment/facilities, knowing no entitlement, intending commercial/substantial benefit, and using/diverting it; (11) intent to avoid computer/computer-service/network charges, using/accessing or attempting and avoiding/attempting payment, overcoming anti-unauthorized-use coding being presumptive evidence; (12) intent to avoid barbershop/salon/beauty-shop charges by unjustifiable nonpayment, stealth or known-false misrepresentation. Class A misdemeanor, except: first-offense cable theft under (4)(a)/(c)/(d) valued at one hundred dollars or less, first-offense (9), and first-offense (12) are violations; telephone theft under (5)(a)/(b) over one thousand dollars or after a (5)(a) conviction within five years is a class E felony.",
    practiceNotes:
      "One section, twelve service-theft theories; check the grading provisos — first-offense cable/theatre/salon can be only a violation, big/repeat telephone-access-device theft a felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.15",
    practice: ["criminal"],
  },
  {
    id: "pen-165-16",
    lawId: "PEN",
    section: "165.16",
    title: "Unauthorized sale of certain transportation services",
    chapter: "Penal Law",
    blackletter:
      "Unauthorized sale of certain transportation services: intending that another avoid paying the MTA, NYC Transit Authority or a subsidiary/affiliate its lawful railroad/subway/bus/mass-transit charge, selling that person access for value without authorization through an unlimited or doctored farecard, only where the sale occurs in an authority transportation facility (PEN 240.00(2)) and public notice of the prohibition/exemptions is on the farecard or conspicuously posted. Defenses: selling a value farecard (not doctored) relinquishing all rights on sale, or an accommodation sale of a non-doctored farecard at the purchaser's request when none was immediately available, if lawfully acquired and the seller did not unlawfully create the unavailability. Farecard, unlimited farecard and doctored farecard are defined in subdivision three. Class B misdemeanor (official classification line reads 'Unauthorized sale of transportation service').",
    practiceNotes:
      "Swipe-selling with unlimited/doctored farecards inside noticed facilities; ordinary value-card resale and genuine accommodation sales are defenses.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.16",
    practice: ["criminal"],
  },
  {
    id: "pen-165-17",
    lawId: "PEN",
    section: "165.17",
    title: "Unlawful use of credit card, debit card or public benefit card",
    chapter: "Penal Law",
    blackletter:
      "Unlawful use of credit card, debit card or public benefit card: in obtaining or attempting to obtain property or a service, using or displaying such a card known to be revoked or cancelled. Class A misdemeanor.",
    practiceNotes:
      "Revoked/cancelled card, not stolen — contrast theft of services with a stolen card (PEN 165.15(1)) and stolen-property possession of a card (PEN 165.45(2)).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.17",
    practice: ["criminal"],
  },
  {
    id: "pen-165-20",
    lawId: "PEN",
    section: "165.20",
    title: "Fraudulently obtaining a signature",
    chapter: "Penal Law",
    blackletter:
      "Fraudulently obtaining a signature: with intent to defraud or injure another, or to acquire a substantial benefit for oneself or a third person, obtaining a person's signature to a written instrument by a misrepresentation of fact known to be false. Class A misdemeanor.",
    practiceNotes:
      "Genuine signature procured by known-false statements; distinct from forgery of the signature itself.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.20",
    practice: ["criminal"],
  },
  {
    id: "pen-165-25",
    lawId: "PEN",
    section: "165.25",
    title: "Jostling",
    chapter: "Penal Law",
    blackletter:
      "Jostling: in a public place, intentionally and unnecessarily (1) placing a hand in the proximity of a person's pocket or handbag, or (2) jostling or crowding another person while a third person's hand is in the proximity of that person's pocket or handbag. Class A misdemeanor.",
    practiceNotes:
      "Pickpocket-proximity conduct; no taking or touching of property need be proved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.25",
    practice: ["criminal"],
  },
  {
    id: "pen-165-30",
    lawId: "PEN",
    section: "165.30",
    title: "Fraudulent accosting",
    chapter: "Penal Law",
    blackletter:
      "Fraudulent accosting: accosting a person in a public place intending to defraud them of money or other property by a trick, swindle or confidence game; statements or conduct of a kind commonly used in a known type of confidence game, at the accosting or later/elsewhere, presume that intent. Class A misdemeanor.",
    practiceNotes:
      "Confidence-game approach in public; the known-game presumption supplies intent evidence.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.30",
    practice: ["criminal"],
  },
  {
    id: "pen-165-35",
    lawId: "PEN",
    section: "165.35",
    title: "Fortune telling",
    chapter: "Penal Law",
    blackletter:
      "Fortune telling: for a fee or compensation directly or indirectly solicited or received, claiming/pretending to tell fortunes or holding oneself out as able, by claimed/pretended occult powers, to answer questions, advise on personal matters, or exorcise/influence/affect evil spirits or curses; conduct solely as entertainment/amusement in a show or exhibition is excepted. Class B misdemeanor.",
    practiceNotes:
      "Paid occult claims; pure entertainment shows are carved out.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.35",
    practice: ["criminal"],
  },
  {
    id: "pen-165-40",
    lawId: "PEN",
    section: "165.40",
    title: "Criminal possession of stolen property in the fifth degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of stolen property in the fifth degree: knowingly possessing stolen property intending to benefit oneself or a non-owner, or to impede the owner's recovery. Class A misdemeanor.",
    practiceNotes:
      "Baseline stolen-property possession; no value threshold — value/kind aggravators start at fourth degree (PEN 165.45).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.40",
    practice: ["criminal"],
  },
  {
    id: "pen-165-45",
    lawId: "PEN",
    section: "165.45",
    title: "Criminal possession of stolen property in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of stolen property in the fourth degree: knowingly possessing stolen property intending to benefit oneself or a non-owner, or to impede the owner's recovery, and (1) value exceeds one thousand dollars, (2) property is a credit/debit/public benefit card, (3) the possessor is a collateral loan broker or in the business of buying/selling/dealing in property, (4) property is one or more firearms, rifles or shotguns (PEN 265.00), (5) value exceeds one hundred dollars and property is a motor vehicle other than a motorcycle (Vehicle and Traffic Law 125, 123), (6) property is a scroll, religious vestment, vessel or other item worth at least one hundred dollars kept/used for religious worship in a place of worship of a religious corporation, or (7) property is anhydrous/liquified ammonia gas intended/known to be for methamphetamine manufacture. Class E felony.",
    practiceNotes:
      "Any one aggravator elevates; cards, guns, dealer status and ammonia need no $1,000 value.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.45",
    practice: ["criminal"],
  },
  {
    id: "pen-165-50",
    lawId: "PEN",
    section: "165.50",
    title: "Criminal possession of stolen property in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of stolen property in the third degree: knowingly possessing stolen property intending to benefit oneself or a non-owner, or to impede the owner's recovery, where the value exceeds three thousand dollars. Class D felony.",
    practiceNotes:
      "Pure value grade over $3,000; second/first degree raise the threshold to $50,000/$1,000,000 (PEN 165.52/165.54).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.50",
    practice: ["criminal"],
  },  {
    id: "pen-165-52",
    lawId: "PEN",
    section: "165.52",
    title: "Criminal possession of stolen property in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of stolen property in the second degree: knowingly possessing stolen property intending to benefit oneself or a non-owner, or to impede the owner's recovery, where the value exceeds fifty thousand dollars. Class C felony.",
    practiceNotes:
      "Pure value grade over $50,000; a pending 2026 bill would add residential/commercial real-property prongs but is not current law in this bank.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.52",
    practice: ["criminal"],
  },
  {
    id: "pen-165-54",
    lawId: "PEN",
    section: "165.54",
    title: "Criminal possession of stolen property in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of stolen property in the first degree: knowingly possessing stolen property intending to benefit oneself or a non-owner, or to impede the owner's recovery, where the value exceeds one million dollars. Class B felony.",
    practiceNotes:
      "Top stolen-property grade is value-only over $1,000,000, mirroring grand larceny first degree (PEN 155.42).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.54",
    practice: ["criminal"],
  },
  {
    id: "pen-165-55",
    lawId: "PEN",
    section: "165.55",
    title: "Criminal possession of stolen property; presumptions",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of stolen property; presumptions: (1) knowing possession of stolen property presumes intent to benefit oneself or a non-owner or impede the owner's recovery; (2) a collateral loan broker or property dealer possessing stolen property is presumed to know it was stolen if it was obtained without reasonable inquiry into the transferor's legal right to possess it; (3) possessing two or more stolen credit, debit or public benefit cards presumes knowledge they were stolen; (4) possessing three or more air-transportation tickets or equivalent instruments stolen by being obtained from the issuer or its agent with one or more stolen or forged credit cards presumes knowledge they were stolen.",
    practiceNotes:
      "Intent and knowledge presumptions for CPSP prosecutions; dealer reasonable-inquiry failure is the pawnbroker trap.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.55",
    practice: ["criminal"],
  },
  {
    id: "pen-165-60",
    lawId: "PEN",
    section: "165.60",
    title: "Criminal possession of stolen property; no defense",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of stolen property; no defense: in any CPSP prosecution it is no defense that (1) the person who stole the property has not been convicted, apprehended or identified, (2) the defendant stole or participated in the larceny of the property, or (3) the larceny did not occur in this state.",
    practiceNotes:
      "Thief-possessor and out-of-state-larceny arguments are cut off; the thief can be convicted of possessing what they stole.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.60",
    practice: ["criminal"],
  },
  {
    id: "pen-165-65",
    lawId: "PEN",
    section: "165.65",
    title: "Criminal possession of stolen property; corroboration",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of stolen property; corroboration: (1) a CPSP defendant who participated in the larceny may not be convicted solely on an accomplice in the larceny's testimony unsupported by corroborative evidence tending to connect the defendant with the criminal possession; (2) unless inconsistent with subdivision one, conviction may rest solely on the testimony of the person the defendant obtained the property from or the person the defendant disposed of it to.",
    practiceNotes:
      "Accomplice-in-the-larceny testimony needs corroboration; source/recipient testimony alone can suffice.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.65",
    practice: ["criminal"],
  },
  {
    id: "pen-165-66",
    lawId: "PEN",
    section: "165.66",
    title: "Fostering the sale of stolen goods",
    chapter: "Penal Law",
    blackletter:
      "Fostering the sale of stolen goods: for financial gain, alone or in concert, (1) using any internet website, application, online marketplace, digital service or other platform or venue, including a physical building, public or private space or location, to offer for sale retail goods or merchandise that are stolen or unlawfully obtained, and (2) knowing or having reason to know (knew or should have known) they were stolen or unlawfully obtained. Class A misdemeanor.",
    practiceNotes:
      "Online-marketplace fencing of stolen retail goods; negligence-grade knowledge (should have known) suffices.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.66",
    practice: ["criminal"],
  },
  {
    id: "pen-165-70",
    lawId: "PEN",
    section: "165.70",
    title: "Trademark counterfeiting; definitions",
    chapter: "Penal Law",
    blackletter:
      "Trademark counterfeiting definitions (for PEN 165.71-165.74): (1) trademark means (a) a word, name, symbol or device or combination adopted and used to identify and distinguish a person's goods, in use and registered, filed or recorded under this or another state's law or registered in the US Patent and Trademark Office principal register, or (b) the International Olympic Committee five-rings symbol, the US Olympic Committee emblem, marks falsely representing IOC/USOC association or authorization, or Olympic, Olympiad or Citius Altius Fortius wording tending to confuse, mistake, deceive or falsely suggest a USOC connection; (2) counterfeit trademark is a spurious or imitation trademark used in trafficking in goods and in selling, offering or distributing goods, identical with or substantially indistinguishable from a subdivision-one trademark, excluding marks the user was authorized to use for that type of goods wherever made and unregistered trade-dress/packaging imitation such as color or shape; (3) traffic means transporting, transferring or disposing to another for anything of value, or obtaining control intending to do so; (4) goods means products, services, objects, materials, devices or substances identified by a trademark.",
    practiceNotes:
      "Registration (or Olympic marks) is the gate; authorized overruns and unregistered trade dress are not counterfeit trademarks.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.70",
    practice: ["criminal"],
  },
  {
    id: "pen-165-71",
    lawId: "PEN",
    section: "165.71",
    title: "Trademark counterfeiting in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Trademark counterfeiting in the third degree: intending to deceive or defraud another, or to evade a lawful restriction on the sale, resale, offering for sale or distribution of goods, manufacturing, distributing, selling or offering for sale goods bearing a counterfeit trademark, or possessing a trademark known to be counterfeit to affix it to goods. Class A misdemeanor.",
    practiceNotes:
      "Baseline counterfeit-goods offense, no value threshold; possessing the fake mark itself to affix is covered.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.71",
    practice: ["criminal"],
  },
  {
    id: "pen-165-72",
    lawId: "PEN",
    section: "165.72",
    title: "Trademark counterfeiting in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Trademark counterfeiting in the second degree: the PEN 165.71 conduct (intent to deceive/defraud or evade a lawful sale restriction; manufacturing, distributing, selling or offering counterfeit-trademark goods, or possessing a known counterfeit trademark to affix) where the retail value of all such goods exceeds one thousand dollars. Class E felony.",
    practiceNotes:
      "Retail value over $1,000 aggregates all counterfeit goods; grade turns on retail, not wholesale, value.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.72",
    practice: ["criminal"],
  },
  {
    id: "pen-165-73",
    lawId: "PEN",
    section: "165.73",
    title: "Trademark counterfeiting in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Trademark counterfeiting in the first degree: the PEN 165.71 conduct (intent to deceive/defraud or evade a lawful sale restriction; manufacturing, distributing, selling or offering counterfeit-trademark goods, or possessing a known counterfeit trademark to affix) where the retail value of all such goods exceeds one hundred thousand dollars. Class C felony.",
    practiceNotes:
      "Top counterfeiting grade over $100,000 retail value; no intermediate $10,000 grade exists.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.73",
    practice: ["criminal"],
  },
  {
    id: "pen-165-74",
    lawId: "PEN",
    section: "165.74",
    title: "Seizure and distribution or destruction of goods bearing counterfeit trademarks",
    chapter: "Penal Law",
    blackletter:
      "Seizure and distribution or destruction of goods bearing counterfeit trademarks: goods manufactured, sold, offered for sale, distributed or produced in violation of this article may be seized by any police officer; within forty-eight hours after the defendant's arraignment the magistrate must determine whether probable cause exists to believe the goods violated this article and, on that finding, the court authorizes retaining them as evidence pending trial; on conviction the articles are destroyed or donated, destruction excluding auction, sale or distribution in original form, donation at the court's discretion on a law-enforcement agency's request under General Business Law 360-m restrictions and procedures for indigent individuals.",
    practiceNotes:
      "48-hour post-arraignment probable-cause check on seized counterfeit goods; convicted goods are destroyed or donated, never resold as-is.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/165.74",
    practice: ["criminal"],
  },  {
    id: "pen-170-00",
    lawId: "PEN",
    section: "170.00",
    title: "Forgery; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Forgery definitions (for PEN Article 170): (1) written instrument means any instrument or article, including computer data or a computer program, containing written or printed matter or its equivalent, used to recite, embody, convey or record information or as a symbol or evidence of value, right, privilege or identification, capable of being used to some person's advantage or disadvantage; a COVID-19 vaccination card from a vaccine provider showing date, vaccine type and lot number and bearing a government logo or indication of governmental creation counts as a written instrument; (2) complete written instrument purports to be genuine and fully drawn in every essential feature, and an endorsement, attestation or acknowledgment is both a complete instrument itself and part of the main instrument; (3) incomplete written instrument contains some content or authentication matter but needs more to be complete; (4) falsely make means making or drawing a complete or incomplete instrument purporting to be the authentic creation of its ostensible maker or drawer when that maker is fictitious or did not authorize it; (5) falsely complete means adding, inserting or changing matter to transform an incomplete instrument into a complete one without authority so it purports to be authentic or fully authorized; (6) falsely alter means changing a complete or incomplete instrument without authority by erasure, obliteration, deletion, insertion, transposition or otherwise so it purports to be authentic or fully authorized; (7) forged instrument is one falsely made, completed or altered; (8) electronic access device means a mobile identification number or electronic serial number usable to obtain telephone service.",
    practiceNotes:
      "Written instrument is broad -- computer data and COVID vaccination cards included; falsely make/complete/alter are three distinct theories.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.00",
    practice: ["criminal"],
  },
  {
    id: "pen-170-05",
    lawId: "PEN",
    section: "170.05",
    title: "Forgery in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Forgery in the third degree: with intent to defraud, deceive or injure another, falsely making, completing or altering a written instrument. Class A misdemeanor.",
    practiceNotes:
      "Baseline forgery of any written instrument; instrument type grades it up to PEN 170.10/170.15.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.05",
    practice: ["criminal"],
  },
  {
    id: "pen-170-10",
    lawId: "PEN",
    section: "170.10",
    title: "Forgery in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Forgery in the second degree: with intent to defraud, deceive or injure another, falsely making, completing or altering a written instrument that is, purports to be, or if completed would become or represent: (1) a deed, will, codicil, contract, assignment, commercial instrument, credit card (PEN 155.00(7)), or other instrument that does or may evidence, create, transfer, terminate or otherwise affect a legal right, interest, obligation or status; (2) a public record or an instrument filed or required or authorized by law to be filed in or with a public office or public servant; (3) a written instrument officially issued or created by a public office, public servant or governmental instrumentality; (4) part of an issue of tokens, public transportation transfers, certificates or other articles made and designed as symbols of value usable in place of money to buy property or services; or (5) a prescription of a duly licensed physician or other authorized person for any drug, or any instrument or device used in taking or administering prescription-required drugs. Class D felony.",
    practiceNotes:
      "Deeds, wills, contracts, credit cards, public records and prescriptions are the felony forgery instruments; forged checks typically charge here.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.10",
    practice: ["criminal"],
  },
  {
    id: "pen-170-15",
    lawId: "PEN",
    section: "170.15",
    title: "Forgery in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Forgery in the first degree: with intent to defraud, deceive or injure another, falsely making, completing or altering a written instrument that is, purports to be, or if completed would become or represent: (1) part of an issue of money, stamps, securities or other valuable instruments issued by a government or governmental instrumentality; or (2) part of an issue of stock, bonds or other instruments representing interests in or claims against a corporate or other organization or its property. Class C felony.",
    practiceNotes:
      "Counterfeiting government money/securities or corporate stock/bonds is the top forgery grade.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.15",
    practice: ["criminal"],
  },
  {
    id: "pen-170-20",
    lawId: "PEN",
    section: "170.20",
    title: "Criminal possession of a forged instrument in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of a forged instrument in the third degree: knowing it is forged and intending to defraud, deceive or injure another, uttering or possessing a forged instrument. Class A misdemeanor.",
    practiceNotes:
      "Uttering counts the same as possessing; knowledge plus intent to defraud are both required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.20",
    practice: ["criminal"],
  },
  {
    id: "pen-170-25",
    lawId: "PEN",
    section: "170.25",
    title: "Criminal possession of a forged instrument in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of a forged instrument in the second degree: knowing it is forged and intending to defraud, deceive or injure another, uttering or possessing a forged instrument of a kind specified in PEN 170.10 (deed, will, contract, credit card, public record, government-issued instrument, value tokens/transfers, or prescription). Class D felony.",
    practiceNotes:
      "Possession grade tracks the PEN 170.10 instrument list; forged checks and IDs usually land here.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.25",
    practice: ["criminal"],
  },
  {
    id: "pen-170-30",
    lawId: "PEN",
    section: "170.30",
    title: "Criminal possession of a forged instrument in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of a forged instrument in the first degree: knowing it is forged and intending to defraud, deceive or injure another, uttering or possessing a forged instrument of a kind specified in PEN 170.15 (government money, stamps or securities, or corporate stock or bonds). Class C felony.",
    practiceNotes:
      "Top possession grade mirrors PEN 170.15 instruments -- counterfeit currency or securities.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.30",
    practice: ["criminal"],
  },
  {
    id: "pen-170-35",
    lawId: "PEN",
    section: "170.35",
    title: "Criminal possession of a forged instrument; no defense",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of a forged instrument; no defense: it is no defense that the defendant forged or participated in forging the instrument in issue, but a person may not be convicted of both criminal possession of a forged instrument and forgery for the same instrument.",
    practiceNotes:
      "Forger-possessor can be charged with possession, but forgery and possession of the same instrument cannot both result in conviction.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.35",
    practice: ["criminal"],
  },
  {
    id: "pen-170-40",
    lawId: "PEN",
    section: "170.40",
    title: "Criminal possession of forgery devices",
    chapter: "Penal Law",
    blackletter:
      "Criminal possession of forgery devices: (1) making or possessing, knowing its character, any plate, die or other device, apparatus, equipment or article specifically designed for use in counterfeiting or otherwise forging written instruments; or (2) intending to use, or to aid or permit another to use, it for forgery, making or possessing any device, apparatus, equipment or article capable of or adaptable to such use. Class D felony.",
    practiceNotes:
      "Purpose-built plates/dies need only knowledge; general adaptable equipment needs forgery intent.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.40",
    practice: ["criminal"],
  },
  {
    id: "pen-170-45",
    lawId: "PEN",
    section: "170.45",
    title: "Criminal simulation",
    chapter: "Penal Law",
    blackletter:
      "Criminal simulation: (1) intending to defraud, making or altering any object so it appears to have an antiquity, rarity, source or authorship it does not in fact possess; or (2) knowing its true character and intending to defraud, uttering or possessing an object so simulated. Class A misdemeanor.",
    practiceNotes:
      "Fake antiques/art provenance offense -- objects, not written instruments, so it is not forgery.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.45",
    practice: ["criminal"],
  },
  {
    id: "pen-170-50",
    lawId: "PEN",
    section: "170.50",
    title: "Unlawfully using slugs; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Unlawfully using slugs definitions (for PEN 170.55 and 170.60): (1) coin machine means a coin box, turnstile, vending machine or other mechanical or electronic device or receptacle designed to receive a coin, bill or purpose-made token and in return automatically offer, provide, assist in providing or permit acquiring property or a service; (2) slug means an object or article that by size, shape or other quality can be inserted or deposited in a coin machine as an improper substitute for a genuine coin, bill or token; (3) value of a slug means the value of the coin, bill or token it can substitute for.",
    practiceNotes:
      "Slug value is face value of what it replaces -- that number grades PEN 170.60.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.50",
    practice: ["criminal"],
  },
  {
    id: "pen-170-55",
    lawId: "PEN",
    section: "170.55",
    title: "Unlawfully using slugs in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Unlawfully using slugs in the second degree: (1) intending to defraud the owner of a coin machine, inserting or depositing a slug in the machine; or (2) making, possessing or disposing of a slug intending to enable a person to insert or deposit it in a coin machine. Class B misdemeanor.",
    practiceNotes:
      "Using or supplying slugs is a class B misdemeanor until aggregate value exceeds $100 (PEN 170.60).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.55",
    practice: ["criminal"],
  },
  {
    id: "pen-170-60",
    lawId: "PEN",
    section: "170.60",
    title: "Unlawfully using slugs in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Unlawfully using slugs in the first degree: making, possessing or disposing of slugs intending to enable a person to insert or deposit them in a coin machine, where the value of the slugs exceeds one hundred dollars. Class E felony.",
    practiceNotes:
      "Value over $100 of slugs held for use is the felony line; mere use stays PEN 170.55.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.60",
    practice: ["criminal"],
  },
  {
    id: "pen-170-65",
    lawId: "PEN",
    section: "170.65",
    title: "Forgery of a vehicle identification number",
    chapter: "Penal Law",
    blackletter:
      "Forgery of a vehicle identification number: (1) knowingly destroying, covering, defacing, altering or otherwise changing the form or appearance of a vehicle identification number on any vehicle or component part except tires; (2) removing such a number from a vehicle or component part except as the Vehicle and Traffic Law requires; (3) affixing a vehicle identification number to a vehicle except in accordance with the Vehicle and Traffic Law; or (4) with intent to defraud, knowingly manufacturing, producing or reproducing a vehicle identification number label, sticker or plate not made in accordance with US National Highway Safety Administration rules and/or the Vehicle and Traffic Law. Class E felony.",
    practiceNotes:
      "VIN tampering, removal, re-affixing and fake VIN plates; tires are expressly excepted.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.65",
    practice: ["criminal"],
  },
  {
    id: "pen-170-70",
    lawId: "PEN",
    section: "170.70",
    title: "Illegal possession of a vehicle identification number",
    chapter: "Penal Law",
    blackletter:
      "Illegal possession of a vehicle identification number: (1) knowingly possessing a vehicle identification number label, sticker or plate removed from the vehicle or part it was manufacturer-affixed to under 49 U.S.C. 32101 et seq. or the Vehicle and Traffic Law; (2) knowingly possessing a vehicle or part with a VIN label, sticker or plate or stamped/embossed VIN destroyed, covered, defaced, altered or changed, or with the manufacturer-affixed label removed, except when Vehicle and Traffic Law provisions and regulations were complied with; or (3) knowingly possessing a vehicle or part that by law or regulation must have a VIN, either with a label, sticker or plate not manufacturer-affixed under 49 U.S.C. 32101 et seq. or the Vehicle and Traffic Law, or with a VIN affixed, stamped or embossed other than by the manufacturer or in accordance with those laws. Class E felony.",
    practiceNotes:
      "Possessing removed VIN plates or vehicles with tampered/missing/non-manufacturer VINs; VTL compliance is the escape.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/170.70",
    practice: ["criminal"],
  },
  {
    id: "pen-175-00",
    lawId: "PEN",
    section: "175.00",
    title: "Definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "False written statement definitions (for PEN Article 175): (1) enterprise means any entity of one or more persons, corporate or otherwise, public or private, engaged in business, commercial, professional, industrial, eleemosynary, social, political or governmental activity; (2) business record means any writing or article, including computer data or a computer program, kept or maintained by an enterprise to evidence or reflect its condition or activity; (3) written instrument means any instrument or article, including computer data or a computer program, containing written or printed matter or its equivalent, used to recite, embody, convey or record information or as a symbol or evidence of value, right, privilege or identification, capable of being used to some person's advantage or disadvantage.",
    practiceNotes:
      "Enterprise and business record are broad -- computer data counts, and a one-person entity qualifies.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/175.00",
    practice: ["criminal"],
  },
  {
    id: "pen-175-05",
    lawId: "PEN",
    section: "175.05",
    title: "Falsifying business records in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Falsifying business records in the second degree: with intent to defraud, (1) making or causing a false entry in an enterprise's business records; (2) altering, erasing, obliterating, deleting, removing or destroying a true entry; (3) omitting a true entry in violation of a duty known to be imposed by law or by the nature of the person's position; or (4) preventing the making of a true entry or causing its omission. Class A misdemeanor.",
    practiceNotes:
      "Baseline falsifying-business-records charge; intent to defraud is the mens rea, no other crime need be intended (that elevates to PEN 175.10).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/175.05",
    practice: ["criminal"],
  },
  {
    id: "pen-175-10",
    lawId: "PEN",
    section: "175.10",
    title: "Falsifying business records in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Falsifying business records in the first degree: committing falsifying business records in the second degree (PEN 175.05) where the intent to defraud includes an intent to commit another crime or to aid or conceal its commission. Class E felony.",
    practiceNotes:
      "Felony grade turns entirely on the added intent to commit, aid or conceal another crime.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/175.10",
    practice: ["criminal"],
  },
  {
    id: "pen-175-15",
    lawId: "PEN",
    section: "175.15",
    title: "Falsifying business records; defense",
    chapter: "Penal Law",
    blackletter:
      "Falsifying business records defense: in any prosecution for falsifying business records, it is an affirmative defense that the defendant was a clerk, bookkeeper or other employee who, without personal benefit, merely executed the orders of the employer or of a superior officer or employee generally authorized to direct the defendant's activities.",
    practiceNotes:
      "Affirmative defense for subordinate employees acting on orders without personal benefit; defendant bears the burden.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/175.15",
    practice: ["criminal"],
  },
  {
    id: "pen-175-20",
    lawId: "PEN",
    section: "175.20",
    title: "Tampering with public records in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with public records in the second degree: knowing the person lacks authority from anyone entitled to grant it, knowingly removing, mutilating, destroying, concealing, making a false entry in or falsely altering any record or other written instrument filed with, deposited in, or otherwise constituting a record of a public office or public servant. Class A misdemeanor.",
    practiceNotes:
      "No intent to defraud required at this grade -- unauthorized knowing tampering suffices; defraud intent makes it PEN 175.25.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/175.20",
    practice: ["criminal"],
  },
  {
    id: "pen-175-25",
    lawId: "PEN",
    section: "175.25",
    title: "Tampering with public records in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with public records in the first degree: knowing the person lacks authority from anyone entitled to grant it, and with intent to defraud, knowingly removing, mutilating, destroying, concealing, making a false entry in or falsely altering any record or other written instrument filed with, deposited in, or otherwise constituting a record of a public office or public servant. Class D felony.",
    practiceNotes:
      "Same conduct as PEN 175.20 plus intent to defraud jumps two grades to a class D felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/175.25",
    practice: ["criminal"],
  },
  {
    id: "pen-175-30",
    lawId: "PEN",
    section: "175.30",
    title: "Offering a false instrument for filing in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Offering a false instrument for filing in the second degree: knowing a written instrument contains a false statement or false information, offering or presenting it to a public office or public servant with knowledge or belief that it will be filed with, registered or recorded in or otherwise become part of that office's or servant's records. Class A misdemeanor.",
    practiceNotes:
      "Knowledge of falsity plus expected filing; no intent to defraud needed at this grade.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/175.30",
    practice: ["criminal"],
  },
  {
    id: "pen-175-35",
    lawId: "PEN",
    section: "175.35",
    title: "Offering a false instrument for filing in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Offering a false instrument for filing in the first degree: (1) knowing a written instrument contains a false statement or false information, and with intent to defraud the state or any political subdivision, public authority or public benefit corporation, offering or presenting it to a public office, public servant, public authority or public benefit corporation with knowledge or belief it will be filed, registered, recorded or otherwise become part of its records; or (2) committing offering a false instrument for filing in the second degree where the instrument is a UCC 9-502 financing statement, the asserted collateral is property of a state or local officer (Public Officers Law section 2) or a judge or justice of the unified court system, the statement relates to no actual transaction, and it was filed in retaliation for that person's performance of official duties. Class E felony.",
    practiceNotes:
      "Two felony paths: intent to defraud a public entity, or retaliatory fake UCC financing statements against officials and judges.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/175.35",
    practice: ["criminal"],
  },
  {
    id: "pen-175-40",
    lawId: "PEN",
    section: "175.40",
    title: "Issuing a false certificate",
    chapter: "Penal Law",
    blackletter:
      "Issuing a false certificate: being a public servant authorized by law to make or issue official certificates or other official written instruments, and with intent to defraud, deceive or injure another, issuing such an instrument, or making it with intent that it be issued, knowing it contains a false statement or false information. Class E felony.",
    practiceNotes:
      "Only public servants authorized to issue official certificates; making with intent to issue counts even before issuance.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/175.40",
    practice: ["criminal"],
  },
  {
    id: "pen-175-45",
    lawId: "PEN",
    section: "175.45",
    title: "Issuing a false financial statement",
    chapter: "Penal Law",
    blackletter:
      "Issuing a false financial statement: with intent to defraud, (1) knowingly making or uttering a written instrument purporting to describe a person's financial condition or ability to pay that is inaccurate in some material respect; or (2) representing in writing that such an instrument describing financial condition or ability to pay as of a prior date is accurate as to current condition or ability to pay, knowing it is materially inaccurate in that respect. Class A misdemeanor.",
    practiceNotes:
      "Material inaccuracy is the line; stale statements re-presented as current are the second theory.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/175.45",
    practice: ["criminal"],
  },
  {
    id: "pen-178-00",
    lawId: "PEN",
    section: "178.00",
    title: "Criminal diversion of prescription medications and prescriptions; definitions",
    chapter: "Penal Law",
    blackletter:
      "Criminal diversion definitions (for PEN Article 178): (1) prescription medication or device means any article for which a prescription is required to be lawfully sold, delivered or distributed by a person authorized by law to practice pharmacy; (2) prescription means a direction or authorization by written prescription form or oral prescription permitting a person to lawfully obtain a prescription medication or device from an authorized dispenser; (3) criminal diversion act means knowingly (a) transferring or delivering, for anything of pecuniary value, a prescription medication or device with knowledge or reasonable grounds to know the recipient has no medical need for it, (b) receiving, for anything of pecuniary value, a prescription medication or device with knowledge or reasonable grounds to know the seller or transferor is not authorized by law to sell or transfer it, (c) transferring or delivering a prescription for anything of pecuniary value, or (d) receiving a prescription for anything of pecuniary value. Prescribing, dispensing or receipt of brand-name or generic mifepristone or any medication-abortion drug is not a criminal diversion act solely because it is no longer FDA-approved or no longer bears the current label, if its labeling was true and accurate when manufactured and the drug is recommended for the prescribed purpose under current World Health Organization guidelines.",
    practiceNotes:
      "Pecuniary value exchange is required; the mifepristone/medication-abortion carve-out turns on manufacture-time labeling and WHO guidelines.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/178.00",
    practice: ["criminal"],
  },
  {
    id: "pen-178-05",
    lawId: "PEN",
    section: "178.05",
    title: "Criminal diversion of prescription medications and prescriptions; limitation",
    chapter: "Penal Law",
    blackletter:
      "Criminal diversion limitation: PEN Article 178 does not apply to (a) a duly licensed physician or other person authorized to issue a prescription acting in good faith in the lawful course of the profession, (b) a duly licensed pharmacist acting in good faith in the lawful course of pharmacy practice, or (c) a person acting in good faith seeking treatment for a medical condition or assisting another to obtain treatment. No provision of the article on sale of a prescription medication or device authorizes any act prohibited by Public Health Law Article 33 or PEN Article 220.",
    practiceNotes:
      "Good-faith prescribers, pharmacists and treatment-seekers are outside the article; controlled-substance laws still apply.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/178.05",
    practice: ["criminal"],
  },
  {
    id: "pen-178-10",
    lawId: "PEN",
    section: "178.10",
    title: "Criminal diversion of prescription medications and prescriptions in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal diversion of prescription medications and prescriptions in the fourth degree: committing a criminal diversion act (PEN 178.00). Class A misdemeanor.",
    practiceNotes:
      "Baseline diversion grade; benefit value and priors elevate under PEN 178.15-178.25.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/178.10",
    practice: ["criminal"],
  },
  {
    id: "pen-178-15",
    lawId: "PEN",
    section: "178.15",
    title: "Criminal diversion of prescription medications and prescriptions in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal diversion of prescription medications and prescriptions in the third degree: (1) committing a criminal diversion act where the value of the benefit exchanged exceeds one thousand dollars; or (2) committing criminal diversion in the fourth degree having previously been convicted of criminal diversion in the fourth degree. Class E felony.",
    practiceNotes:
      "Over $1,000 benefit or a prior fourth-degree conviction makes it a felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/178.15",
    practice: ["criminal"],
  },
  {
    id: "pen-178-20",
    lawId: "PEN",
    section: "178.20",
    title: "Criminal diversion of prescription medications and prescriptions in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal diversion of prescription medications and prescriptions in the second degree: committing a criminal diversion act where the value of the benefit exchanged exceeds three thousand dollars. Class D felony.",
    practiceNotes:
      "Benefit over $3,000; value of the benefit exchanged, not drug quantity, grades the offense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/178.20",
    practice: ["criminal"],
  },
  {
    id: "pen-178-25",
    lawId: "PEN",
    section: "178.25",
    title: "Criminal diversion of prescription medications and prescriptions in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal diversion of prescription medications and prescriptions in the first degree: committing a criminal diversion act where the value of the benefit exchanged exceeds fifty thousand dollars. Class C felony.",
    practiceNotes:
      "Top diversion grade over $50,000 benefit exchanged.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/178.25",
    practice: ["criminal"],
  },
  {
    id: "pen-178-26",
    lawId: "PEN",
    section: "178.26",
    title: "Fraud and deceit related to controlled substances",
    chapter: "Penal Law",
    blackletter:
      "Fraud and deceit related to controlled substances: (1) no person shall willfully (a) obtain or attempt to obtain a controlled substance, a prescription for one, or an official New York state prescription form by fraud, deceit, misrepresentation or subterfuge, by concealment of a material fact, or by use of a false name or giving a false address; (b) make a false statement in any prescription, order, application, report or record required by Public Health Law Article 33; (c) falsely assume the title of, or represent being, a licensed manufacturer, distributor, pharmacy, pharmacist, practitioner, researcher, approved institutional dispenser, owner or employee of a registered outsourcing facility or other authorized person to obtain a controlled substance; (d) make or utter any false or forged prescription or written order; (e) affix any false or forged label to a package or receptacle containing controlled substances; or (f) imprint on or affix to any controlled substance a false or forged code number or symbol. (2) Possession of a false or forged controlled-substance prescription by anyone other than a pharmacist lawfully pursuing the profession is presumptive evidence of intent to use it to illegally obtain a controlled substance. (3) Possession of a blank official prescription form by a person it was not lawfully issued to is presumptive evidence of the same intent. (4) A person supplied a controlled substance or prescription by one practitioner during treatment who, with intent to deceive, intentionally withholds or fails to disclose that fact and is supplied by another practitioner during that treatment violates this section. (5) Public Health Law 3396(1) applies. Class A misdemeanor.",
    practiceNotes:
      "Doctor-shopping nondisclosure and forged-prescription possession presumptions live here; presumptions are evidence, not elements.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/178.26",
    practice: ["criminal"],
  },
  {
    id: "pen-180-00",
    lawId: "PEN",
    section: "180.00",
    title: "Commercial bribing in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Commercial bribing in the second degree: conferring, offering or agreeing to confer any benefit on an employee, agent or fiduciary, without the consent of that person's employer or principal, intending to influence the recipient's conduct in relation to the employer's or principal's affairs. Class A misdemeanor.",
    practiceNotes:
      "Private-sector kickback baseline; lack of employer/principal consent plus intent to influence are the core elements.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.00",
    practice: ["criminal"],
  },
  {
    id: "pen-180-03",
    lawId: "PEN",
    section: "180.03",
    title: "Commercial bribing in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Commercial bribing in the first degree: the PEN 180.00 conduct (benefit to an employee, agent or fiduciary without employer/principal consent, intending to influence conduct in the employer's or principal's affairs) where the benefit's value exceeds $1,000 and it causes economic harm to the employer or principal exceeding $250. Class E felony.",
    practiceNotes:
      "Felony grade needs BOTH thresholds: benefit over $1,000 and economic harm over $250.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.03",
    practice: ["criminal"],
  },
  {
    id: "pen-180-05",
    lawId: "PEN",
    section: "180.05",
    title: "Commercial bribe receiving in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Commercial bribe receiving in the second degree: an employee, agent or fiduciary who, without the employer or principal's consent, solicits, accepts or agrees to accept any benefit from another person on an agreement or understanding that it will influence conduct in relation to the employer's or principal's affairs. Class A misdemeanor.",
    practiceNotes:
      "Recipient-side counterpart to PEN 180.00; the agreement/understanding to be influenced must be proved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.05",
    practice: ["criminal"],
  },
  {
    id: "pen-180-08",
    lawId: "PEN",
    section: "180.08",
    title: "Commercial bribe receiving in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Commercial bribe receiving in the first degree: the PEN 180.05 conduct (employee, agent or fiduciary soliciting or accepting a benefit without employer/principal consent on an understanding it will influence conduct in the employer's or principal's affairs) where the benefit's value exceeds $1,000 and it causes economic harm to the employer or principal exceeding $250. Class E felony.",
    practiceNotes:
      "Recipient-side felony; both the $1,000 benefit and $250 economic-harm thresholds must be met.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.08",
    practice: ["criminal"],
  },
  {
    id: "pen-180-10",
    lawId: "PEN",
    section: "180.10",
    title: "Bribery of labor official; definition of term",
    chapter: "Penal Law",
    blackletter:
      "Labor-official definition (for PEN Article 180): a labor official is any duly appointed representative of a labor organization, or any duly appointed trustee or representative of an employee welfare trust fund.",
    practiceNotes:
      "Definition only; it supplies the status element for PEN 180.15 and 180.25.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.10",
    practice: ["criminal"],
  },
  {
    id: "pen-180-15",
    lawId: "PEN",
    section: "180.15",
    title: "Bribing a labor official",
    chapter: "Penal Law",
    blackletter:
      "Bribing a labor official: conferring, offering or agreeing to confer any benefit on a labor official (PEN 180.10), intending to influence the official regarding any acts, decisions or duties as a labor official. Class D felony.",
    practiceNotes:
      "No dollar threshold and no consent element, unlike commercial bribing; straight class D felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.15",
    practice: ["criminal"],
  },
  {
    id: "pen-180-20",
    lawId: "PEN",
    section: "180.20",
    title: "Bribing a labor official; defense",
    chapter: "Penal Law",
    blackletter:
      "Bribing-a-labor-official defense: in a PEN 180.15 prosecution it is a defense that the defendant conferred or agreed to confer the benefit because of the labor official's conduct constituting larceny by extortion, attempted extortion, coercion, or attempted coercion.",
    practiceNotes:
      "Extortion/coercion by the official is a complete defense for the payer -- contrast PEN 180.30 for the receiver.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.20",
    practice: ["criminal"],
  },
  {
    id: "pen-180-25",
    lawId: "PEN",
    section: "180.25",
    title: "Bribe receiving by a labor official",
    chapter: "Penal Law",
    blackletter:
      "Bribe receiving by a labor official: a labor official (PEN 180.10) soliciting, accepting or agreeing to accept any benefit from another person on an agreement or understanding that it will influence the official regarding any acts, decisions or duties as a labor official. Class D felony.",
    practiceNotes:
      "Receiver-side counterpart to PEN 180.15, same class D felony grade.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.25",
    practice: ["criminal"],
  },
  {
    id: "pen-180-30",
    lawId: "PEN",
    section: "180.30",
    title: "Bribe receiving by a labor official; no defense",
    chapter: "Penal Law",
    blackletter:
      "Bribe receiving by a labor official; no defense: PEN 180.25 and larceny by extortion, attempted extortion, coercion or attempted coercion are not mutually exclusive, and it is no defense to a PEN 180.25 prosecution that the same conduct also constituted one of those other crimes.",
    practiceNotes:
      "The official cannot escape PEN 180.25 by showing the taking was really extortion or coercion.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.30",
    practice: ["criminal"],
  },
  {
    id: "pen-180-35",
    lawId: "PEN",
    section: "180.35",
    title: "Sports bribery and tampering; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Sports bribery and tampering definitions (for PEN Article 180): (1) sports contest means any professional or amateur sport or athletic game or contest viewed by the public; (2) sports participant means a person who participates or expects to participate as player, contestant or team member, or as coach, manager, trainer or other person directly associated with a player, contestant or team; (3) sports official means a person who acts or expects to act as umpire, referee, judge or otherwise to officiate; (4) pari-mutuel betting is betting authorized under the pari-mutuel revenue law (L.1940, ch. 254, as amended); (5) pari-mutuel horse race is a horse race on which such betting is conducted.",
    practiceNotes:
      "Definitions only; participant vs official status drives which prong of PEN 180.40/180.45 applies.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.35",
    practice: ["criminal"],
  },
  {
    id: "pen-180-40",
    lawId: "PEN",
    section: "180.40",
    title: "Sports bribing",
    chapter: "Penal Law",
    blackletter:
      "Sports bribing: (1) conferring, offering or agreeing to confer any benefit on a sports participant intending to influence the participant not to give best efforts in a sports contest; or (2) conferring, offering or agreeing to confer any benefit on a sports official intending to influence the official to perform duties improperly. Class D felony.",
    practiceNotes:
      "Payer side is a class D felony; the participant prong requires intent to suppress best efforts.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.40",
    practice: ["criminal"],
  },
  {
    id: "pen-180-45",
    lawId: "PEN",
    section: "180.45",
    title: "Sports bribe receiving",
    chapter: "Penal Law",
    blackletter:
      "Sports bribe receiving: (1) a sports participant soliciting, accepting or agreeing to accept any benefit on an agreement or understanding of being influenced not to give best efforts in a sports contest; or (2) a sports official soliciting, accepting or agreeing to accept any benefit on an agreement or understanding of performing duties improperly. Class E felony.",
    practiceNotes:
      "Receiver side grades one step below the payer (PEN 180.40 class D vs class E here).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.45",
    practice: ["criminal"],
  },
  {
    id: "pen-180-50",
    lawId: "PEN",
    section: "180.50",
    title: "Tampering with a sports contest in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with a sports contest in the second degree: intending to influence a sports contest's outcome, tampering with a sports participant, sports official, or any animal, equipment or other thing involved in conducting or operating the contest, in a manner contrary to the rules and usages purporting to govern it. Class A misdemeanor.",
    practiceNotes:
      "General tampering grade; the horse-racing-specific conduct in PEN 180.51 is the felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.50",
    practice: ["criminal"],
  },
  {
    id: "pen-180-51",
    lawId: "PEN",
    section: "180.51",
    title: "Tampering with a sports contest in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with a sports contest in the first degree: intending to influence a pari-mutuel horse race's outcome by (1) administering a Public Health Law 3306 controlled substance to an equine animal in the race in any manner; (2) knowingly entering, furnishing for entry, bringing into the state for entry, or riding/driving in the race a horse under an assumed name, deceptively out of its proper class, or painted, disguised or represented as a different horse; (3) knowingly and falsely registering with the Jockey Club, U.S. Trotting Association, American Quarter Horse Association or National Steeplechase and Hunt Association a horse previously registered under a different name; or (4) agreeing with others to enter such a misrepresented or drugged animal, where conviction requires an overt act in furtherance alleged and proved. Class E felony.",
    practiceNotes:
      "Ringer/doped-horse felony; the agreement prong uniquely requires a pleaded and proved overt act.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.51",
    practice: ["criminal"],
  },
  {
    id: "pen-180-52",
    lawId: "PEN",
    section: "180.52",
    title: "Impairing the integrity of a pari-mutuel betting system in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Impairing the integrity of a pari-mutuel betting system in the second degree: intending to obtain a payment for oneself or a third person, or intending to defraud any person, (1) altering, changing or interfering with equipment or a device used in connection with pari-mutuel betting; or (2) causing false, inaccurate, delayed or unauthorized data, impulse or signal to be fed into, transmitted over, registered in or displayed on such equipment or device. Class E felony.",
    practiceNotes:
      "Baseline betting-system tampering; payment value over $1,500 elevates to PEN 180.53.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.52",
    practice: ["criminal"],
  },
  {
    id: "pen-180-53",
    lawId: "PEN",
    section: "180.53",
    title: "Impairing the integrity of a pari-mutuel betting system in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Impairing the integrity of a pari-mutuel betting system in the first degree: the PEN 180.52 conduct (altering or interfering with pari-mutuel betting equipment, or feeding false, inaccurate, delayed or unauthorized data, impulse or signal into it) done intending to obtain a payment for oneself or a third person, or intending to defraud any person, where the payment's value exceeds $1,500. Class D felony.",
    practiceNotes:
      "Felony upgrade turns on the payment value exceeding $1,500.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.53",
    practice: ["criminal"],
  },
  {
    id: "pen-180-54",
    lawId: "PEN",
    section: "180.54",
    title: "Rent gouging; definition of term",
    chapter: "Penal Law",
    blackletter:
      "Rent gouging definition: as used in Article 180, lawful rental and other lawful charges means rent registered, reported or contracted for under chapter 403 of the laws of 1983, article two of the Private Housing Finance Law, or section 8 of the federal Housing Act of 1968, or rent in a court-approved stipulation of settlement, even if later decreased by DHCR or a court.",
    practiceNotes:
      "Baseline definition for the rent-gouging grades; the lawful charge is measured against the regulated/contracted figure, not a later decrease.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.54",
    practice: ["criminal"],
  },
  {
    id: "pen-180-55",
    lawId: "PEN",
    section: "180.55",
    title: "Rent gouging in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Rent gouging in the third degree: in connection with leasing, renting or using real property, soliciting, accepting or agreeing to accept consideration worth less than $250 in addition to lawful rental and other lawful charges, on an understanding that furnishing it will increase, or failing to furnish it will decrease, the possibility of obtaining or renewing the lease, rental or use. Class B misdemeanor.",
    practiceNotes:
      "Under-$250 side payment above lawful charges tied to obtaining or renewing the lease.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.55",
    practice: ["criminal"],
  },
  {
    id: "pen-180-56",
    lawId: "PEN",
    section: "180.56",
    title: "Rent gouging in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Rent gouging in the second degree: in connection with leasing, renting or using real property, soliciting, accepting or agreeing to accept consideration worth $250 or more in addition to lawful rental and other lawful charges, on an understanding that furnishing it will increase, or failing to furnish it will decrease, the possibility of obtaining or renewing the lease, rental or use. Class A misdemeanor.",
    practiceNotes:
      "Same conduct as PEN 180.55 at $250 or more; the amount alone grades it up.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.56",
    practice: ["criminal"],
  },
  {
    id: "pen-180-57",
    lawId: "PEN",
    section: "180.57",
    title: "Rent gouging in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Rent gouging in the first degree: in a scheme constituting a systematic ongoing course of conduct involving three or more rent-regulated apartment units, soliciting, accepting or agreeing to accept consideration in three separate transactions, knowing it exceeds lawful rental and other lawful charges, on an understanding it affects obtaining or renewing the lease, and thereby obtaining it. Class E felony.",
    practiceNotes:
      "Felony grade needs a systematic scheme, three or more regulated units, three separate transactions, knowledge, and actual obtaining.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/180.57",
    practice: ["criminal"],
  },
  {
    id: "pen-185-00",
    lawId: "PEN",
    section: "185.00",
    title: "Fraud in insolvency",
    chapter: "Penal Law",
    blackletter:
      "Fraud in insolvency: with intent to defraud a creditor, knowing an administrator (assignee/trustee for creditors, liquidator, receiver or similar) has been or is about to be appointed, or a composition or creditor-benefit arrangement made or about to be made, conveying, concealing, destroying or encumbering the debtor's estate, obtaining a substantial part of it, presenting a writing known to contain a false material statement about the estate, or misrepresenting or refusing to disclose the estate's existence, amount or location to the administrator. Class A misdemeanor.",
    practiceNotes:
      "Four theories: disposing of, grabbing, false-writing, and nondisclosure; knowledge of the pending creditor proceeding plus intent to defraud are core.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/185.00",
    practice: ["criminal"],
  },
  {
    id: "pen-185-05",
    lawId: "PEN",
    section: "185.05",
    title: "Fraud involving a security interest",
    chapter: "Penal Law",
    blackletter:
      "Fraud involving a security interest: having executed a security agreement creating a security interest in personal property securing a monetary obligation, either (1) with a right to sell and a duty to account, selling or disposing of the property and wrongfully failing to account for the proceeds, or (2) with no right to sell, knowingly secreting, withholding or disposing of the property in violation of the agreement. Class A misdemeanor.",
    practiceNotes:
      "Two prongs turn on whether the agreement allowed sale: failure to account versus unauthorized secreting/disposal.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/185.05",
    practice: ["criminal"],
  },
  {
    id: "pen-185-10",
    lawId: "PEN",
    section: "185.10",
    title: "Fraudulent disposition of mortgaged property",
    chapter: "Penal Law",
    blackletter:
      "Fraudulent disposition of mortgaged property: having executed a mortgage of real or personal property (or an instrument intended to operate as one), selling, assigning, exchanging, secreting, injuring, destroying or otherwise disposing of property on which the mortgage is then a lien, intending to defraud the mortgagee or a purchaser. Class A misdemeanor.",
    practiceNotes:
      "Intent to defraud the mortgagee or purchaser, while the lien is live, is the gravamen.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/185.10",
    practice: ["criminal"],
  },
  {
    id: "pen-185-15",
    lawId: "PEN",
    section: "185.15",
    title: "Fraudulent disposition of property subject to a conditional sale contract",
    chapter: "Penal Law",
    blackletter:
      "Fraudulent disposition of property subject to a conditional sale contract: before the condition is performed, the buyer or a legal successor in interest sells, assigns, mortgages, exchanges, secretes, injures, destroys or otherwise disposes of the goods under claim of full ownership, intending to defraud another. Class A misdemeanor.",
    practiceNotes:
      "Claim of full ownership before the condition is performed distinguishes this from a mere contract breach.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/185.15",
    practice: ["criminal"],
  },
  {
    id: "pen-187-00",
    lawId: "PEN",
    section: "187.00",
    title: "Definitions",
    chapter: "Penal Law",
    blackletter:
      "Residential mortgage fraud definitions: person means any individual or entity; residential mortgage loan is credit primarily secured by a mortgage, deed of trust or other lien on residential real property or co-op stock/proprietary lease; residential real property is property used or intended as a home (including one-to-four family, condo and co-op units, excluding unimproved land for future dwellings); residential mortgage fraud is knowingly, with intent to defraud, presenting, causing to be presented, or preparing a written statement for soliciting, applying for, underwriting or closing such a loan (or a related county-clerk filing) that contains materially false information or conceals material information to mislead.",
    practiceNotes:
      "The defined act in subdivision 4 drives every grade in Article 187; proceeds amount only grades it.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/187.00",
    practice: ["criminal"],
  },
  {
    id: "pen-187-05",
    lawId: "PEN",
    section: "187.05",
    title: "Residential mortgage fraud in the fifth degree",
    chapter: "Penal Law",
    blackletter:
      "Residential mortgage fraud in the fifth degree: committing residential mortgage fraud as defined in PEN 187.00 (knowingly, with intent to defraud, presenting or preparing a materially false or misleading written statement in connection with a residential mortgage loan). Class A misdemeanor.",
    practiceNotes:
      "Baseline grade; no proceeds threshold.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/187.05",
    practice: ["criminal"],
  },
  {
    id: "pen-187-10",
    lawId: "PEN",
    section: "187.10",
    title: "Residential mortgage fraud in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Residential mortgage fraud in the fourth degree: committing residential mortgage fraud and thereby receiving proceeds or other funds aggregating more than $1,000. Class E felony.",
    practiceNotes:
      "Proceeds over $1,000 make it a felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/187.10",
    practice: ["criminal"],
  },
  {
    id: "pen-187-15",
    lawId: "PEN",
    section: "187.15",
    title: "Residential mortgage fraud in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Residential mortgage fraud in the third degree: committing residential mortgage fraud and thereby receiving proceeds or other funds aggregating more than $3,000. Class D felony.",
    practiceNotes:
      "Proceeds over $3,000; aggregate across the scheme.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/187.15",
    practice: ["criminal"],
  },
  {
    id: "pen-187-01",
    lawId: "PEN",
    section: "187.01",
    title: "Limitation on prosecution",
    chapter: "Penal Law",
    blackletter:
      "Limitation on prosecution: an individual who applies for a residential mortgage loan intending to occupy the property securing it is not liable under Article 187 as a principal, but may still be charged as an accessory if they aid another person or entity committing an Article 187 crime.",
    practiceNotes:
      "Owner-occupant applicants are shielded as principals only; accessory liability and other statutes are untouched.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/187.01",
    practice: ["criminal"],
  },
  {
    id: "pen-187-20",
    lawId: "PEN",
    section: "187.20",
    title: "Residential mortgage fraud in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Residential mortgage fraud in the second degree: committing residential mortgage fraud as defined in PEN 187.00 and thereby receiving proceeds or other funds aggregating more than $50,000. Class C felony.",
    practiceNotes:
      "Proceeds over $50,000; aggregate across the scheme.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/187.20",
    practice: ["criminal"],
  },
  {
    id: "pen-187-25",
    lawId: "PEN",
    section: "187.25",
    title: "Residential mortgage fraud in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Residential mortgage fraud in the first degree: committing residential mortgage fraud as defined in PEN 187.00 and thereby receiving proceeds or other funds aggregating more than $1,000,000. Class B felony.",
    practiceNotes:
      "Top grade; proceeds over one million dollars, aggregated.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/187.25",
    practice: ["criminal"],
  },
  {
    id: "pen-190-00",
    lawId: "PEN",
    section: "190.00",
    title: "Issuing a bad check; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Bad-check definitions for Article 190: check means a check, draft or similar sight order not post-dated at utterance; drawer is the named primary obligor; representative drawer signs for the principal; uttering is delivering (or causing delivery) so the recipient gains rights against the drawer; passing is a payee/holder/bearer delivering another's check to a third person other than for collection; funds means money or credit; insufficient funds means no account or less than the check amount, and a no-account dishonor counts as insufficient funds.",
    practiceNotes:
      "Post-dated checks fall outside the definition; utter versus pass identifies the actor.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.00",
    practice: ["criminal"],
  },
  {
    id: "pen-190-05",
    lawId: "PEN",
    section: "190.05",
    title: "Issuing a bad check",
    chapter: "Penal Law",
    blackletter:
      "Issuing a bad check: either (1) as drawer or representative drawer, uttering a check knowing the drawer lacks sufficient funds with the drawee to cover it, intending or believing payment will be refused on presentation, and payment is in fact refused; or (2) passing another's check with the same knowledge, intent or belief, and actual refusal. Class B misdemeanor.",
    practiceNotes:
      "Knowledge plus intent/belief of refusal plus actual dishonor; amount does not grade it.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.05",
    practice: ["criminal"],
  },
  {
    id: "pen-190-10",
    lawId: "PEN",
    section: "190.10",
    title: "Issuing a bad check; presumptions",
    chapter: "Penal Law",
    blackletter:
      "Bad-check presumptions: a subscribing or representative drawer is presumed to know of insufficiency existing at utterance; intent or belief that an ultimately dishonored check would be refused is presumed if there was no account at utterance, or if funds were insufficient at utterance, presentation came within thirty days, and funds were still insufficient at presentation. Dishonor and insufficiency at presentation may be proved by notice of protest or a sworn certificate from an authorized drawee representative, which is presumptive evidence.",
    practiceNotes:
      "Presumptions supply knowledge/intent proof; they are evidentiary, not elements themselves.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.10",
    practice: ["criminal"],
  },
  {
    id: "pen-190-15",
    lawId: "PEN",
    section: "190.15",
    title: "Issuing a bad check; defenses",
    chapter: "Penal Law",
    blackletter:
      "Bad-check affirmative defenses: (1) the defendant or someone for them made full satisfaction of the check amount within ten days after dishonor; or (2) the defendant acted only as an employee representative drawer, without personal benefit, merely carrying out orders of the employer or a superior generally authorized to direct them.",
    practiceNotes:
      "Ten-day full payment after dishonor is the classic cure defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.15",
    practice: ["criminal"],
  },
  {
    id: "pen-190-20",
    lawId: "PEN",
    section: "190.20",
    title: "False advertising",
    chapter: "Penal Law",
    blackletter:
      "False advertising: with intent to promote sale or increase consumption of property or services, making or causing a false or misleading statement in an advertisement addressed to the public or a substantial number of people, or publishing an advertisement violating the federal Truth in Lending Act chapter and its regulations. It is an affirmative defense that the statement was not knowingly or recklessly made or caused. Class A misdemeanor.",
    practiceNotes:
      "Public-facing ads only; lack of knowledge/recklessness is an affirmative defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.20",
    practice: ["criminal"],
  },
  {
    id: "pen-190-23",
    lawId: "PEN",
    section: "190.23",
    title: "False personation",
    chapter: "Penal Law",
    blackletter:
      "False personation: after being informed of the consequences, knowingly misrepresenting one's actual name, date of birth or address to a police officer or peace officer with intent to prevent the officer from ascertaining that information. Class B misdemeanor.",
    practiceNotes:
      "Warning of consequences first is an element; distinct from impersonating another.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.23",
    practice: ["criminal"],
  },
  {
    id: "pen-190-25",
    lawId: "PEN",
    section: "190.25",
    title: "Criminal impersonation in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal impersonation in the second degree: (1) impersonating another and acting in that character intending to obtain a benefit or injure/defraud another; (2) pretending to represent a person or organization and so acting with the same intent; (3) pretending to be a public servant (including unauthorized uniform/badge/insignia or claiming agency authority) intending to induce submission to pretended authority, solicit funds, or cause reliance; (4) impersonating another, or pretending to be a public servant, by internet/electronic communication with benefit/injury/defraud or submission/reliance intent; or (5) using another's electronic signature without permission intending benefit or injury/defraud. Class A misdemeanor.",
    practiceNotes:
      "Five theories; public-servant pretense needs submission, solicitation or reliance intent.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.25",
    practice: ["criminal"],
  },
  {
    id: "pen-190-26",
    lawId: "PEN",
    section: "190.26",
    title: "Criminal impersonation in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal impersonation in the first degree: pretending to be a police officer or federal law enforcement officer (CPL 2.15), including unauthorized uniform/badge/insignia or claiming police/federal authority, intending to induce submission or reliance and, in the course of the pretense, committing or attempting a felony; or pretending to be a licensed physician or other authorized prescriber and communicating an oral prescription to a pharmacist that must be reduced to writing under Public Health Law 3332. Class E felony.",
    practiceNotes:
      "Police pretense alone is second degree; felony-in-course or fake-prescriber call elevates.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.26",
    practice: ["criminal"],
  },
  {
    id: "pen-190-27",
    lawId: "PEN",
    section: "190.27",
    title: "Criminal sale of a police uniform",
    chapter: "Penal Law",
    blackletter:
      "Criminal sale of a police uniform: selling or offering for sale a police officer's uniform to anyone unless shown valid photo ID proving the buyer belongs to the department that authorized that uniform, or a purchase authorization for specified uniforms signed by that department's chief or commissioner accompanied by personal photo ID. Police officer includes federal law enforcement officers under CPL 2.15; uniform includes any identifying part such as shield, badge, numbers or insignia. Class A misdemeanor.",
    practiceNotes:
      "Seller-side offense; ID/authorization check is the compliance gate.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.27",
    practice: ["criminal"],
  },
  {
    id: "pen-190-30",
    lawId: "PEN",
    section: "190.30",
    title: "Unlawfully concealing a will",
    chapter: "Penal Law",
    blackletter:
      "Unlawfully concealing a will: with intent to defraud, concealing, secreting, suppressing, mutilating or destroying a will, codicil or other testamentary instrument. Class E felony.",
    practiceNotes:
      "Intent to defraud plus concealment/destruction of a testamentary instrument; no probate filing required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.30",
    practice: ["criminal"],
  },
  {
    id: "pen-190-35",
    lawId: "PEN",
    section: "190.35",
    title: "Misconduct by corporate official",
    chapter: "Penal Law",
    blackletter:
      "Misconduct by corporate official: (1) a stock-corporation director knowingly concurring in a vote/act intended to make an unlawful dividend, pay out capital stock to a stockholder unlawfully, discount/receive a note or debt evidence for a called capital-stock installment or to let a stockholder withdraw paid-in money, or apply corporate funds to buy its own shares except as law provides; or (2) a director/officer issuing or concurring to issue capital stock beyond the duly authorized amount, or selling/agreeing to sell or being interested in selling shares they do not actually own (bona fide public-offering underwriter/dealer sales excepted). Class B misdemeanor.",
    practiceNotes:
      "Stock corporations only; knowing concurrence for the dividend/capital theories.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.35",
    practice: ["criminal"],
  },
  {
    id: "pen-190-40",
    lawId: "PEN",
    section: "190.40",
    title: "Criminal usury in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal usury in the second degree: not being authorized or permitted by law, knowingly charging, taking or receiving money or other property as interest on a loan or forbearance of money or other property at a rate exceeding twenty-five percent per year, or the equivalent rate for a longer or shorter period. Class E felony.",
    practiceNotes:
      "The 25% criminal-usury ceiling; authorization by law is the carve-out.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.40",
    practice: ["criminal"],
  },
  {
    id: "pen-190-42",
    lawId: "PEN",
    section: "190.42",
    title: "Criminal usury in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal usury in the first degree: the same unauthorized knowing charge/taking/receipt of interest above twenty-five percent per year (or equivalent) as PEN 190.40, plus either a prior conviction for criminal usury or its attempt, or conduct that was part of a scheme or business of making or collecting usurious loans. Class C felony.",
    practiceNotes:
      "Same rate threshold as second degree; prior conviction or loan-sharking scheme/business elevates.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.42",
    practice: ["criminal"],
  },
  {
    id: "pen-190-45",
    lawId: "PEN",
    section: "190.45",
    title: "Possession of usurious loan records",
    chapter: "Penal Law",
    blackletter:
      "Possession of usurious loan records: with knowledge of its contents, possessing any writing, paper, instrument or article used to record criminally usurious transactions prohibited by PEN 190.40. Class A misdemeanor.",
    practiceNotes:
      "Knowledge of contents required; records must be of 190.40-prohibited transactions.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.45",
    practice: ["criminal"],
  },
  {
    id: "pen-190-50",
    lawId: "PEN",
    section: "190.50",
    title: "Unlawful collection practices",
    chapter: "Penal Law",
    blackletter:
      "Unlawful collection practices: with intent to enforce a claim or judgment for money or property, knowingly sending, mailing or delivering a notice, document or instrument that has no judicial or official sanction and whose format/appearance simulates a summons, complaint, court order or process, or a government insignia, seal or printed form, or is otherwise calculated to induce belief it has judicial or official sanction. Class B misdemeanor.",
    practiceNotes:
      "Fake court papers to collect a debt; genuinely issued process is outside the section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.50",
    practice: ["criminal"],
  },
  {
    id: "pen-190-55",
    lawId: "PEN",
    section: "190.55",
    title: "Making a false statement of credit terms",
    chapter: "Penal Law",
    blackletter:
      "Making a false statement of credit terms: knowingly and willfully violating chapter two of the federal Truth in Lending Act and its regulations (as amended) by understating or failing to state the interest rate required to be disclosed, or by failing to make, or making a false, inaccurate or incomplete statement of, other credit terms in violation of that act. Class A misdemeanor.",
    practiceNotes:
      "State crime keyed to federal Truth in Lending disclosure duties; knowing and willful.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.55",
    practice: ["criminal"],
  },
  {
    id: "pen-190-60",
    lawId: "PEN",
    section: "190.60",
    title: "Scheme to defraud in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Scheme to defraud in the second degree: engaging in a scheme constituting a systematic ongoing course of conduct with intent to defraud more than one person, or to obtain property from more than one person by false or fraudulent pretenses, representations or promises, and so obtaining property from one or more of them. The prosecution must prove the identity of at least one person from whom property was obtained, but not of any other intended victim. Class A misdemeanor.",
    practiceNotes:
      "More-than-one-person intent plus property actually obtained; PEN 190.65 first degree is the felony grade.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.60",
    practice: ["criminal"],
  },
  {
    id: "pen-190-70",
    lawId: "PEN",
    section: "190.70",
    title: "Scheme to defraud the state by unlawfully selling prescriptions",
    chapter: "Penal Law",
    blackletter:
      "Scheme to defraud the state by unlawfully selling prescriptions: with intent to defraud the state, engaging in a scheme constituting a systematic, ongoing course of conduct to make, sell, deliver for sale or offer for sale one or more prescriptions, and so obtaining goods or services from the state worth more than $1,000, or causing the state to reimburse another more than $1,000 for delivering such goods or services. Class A misdemeanor.",
    practiceNotes:
      "State as victim; over-$1,000 obtained or reimbursed is the threshold.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.70",
    practice: ["criminal"],
  },
  {
    id: "pen-190-72",
    lawId: "PEN",
    section: "190.72",
    title: "Unauthorized radio transmission",
    chapter: "Penal Law",
    blackletter:
      "Unauthorized radio transmission: knowingly making or causing a radio transmission in New York on a frequency assigned and licensed by the FCC for AM stations (530-1700 kHz) or FM stations (88-108 MHz), without authorization or first obtaining a license from the FCC or a duly authorized federal agency, in violation of federal law. Class A misdemeanor.",
    practiceNotes:
      "Pirate AM/FM broadcasting; pending bills to make it a class D felony are not current law.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.72",
    practice: ["criminal"],
  },
  {
    id: "pen-190-75",
    lawId: "PEN",
    section: "190.75",
    title: "Criminal use of an access device in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal use of an access device in the second degree: knowingly using an access device (as defined in PEN 155.00(7-c)) without the owner's consent, intending to unlawfully obtain telecommunications services for oneself or a third person. Class A misdemeanor.",
    practiceNotes:
      "Telecommunications services only; no value threshold at second degree.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.75",
    practice: ["criminal"],
  },
  {
    id: "pen-190-76",
    lawId: "PEN",
    section: "190.76",
    title: "Criminal use of an access device in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Criminal use of an access device in the first degree: knowingly using an access device (as defined in PEN 155.00(7-c)) without the owner's consent, intending to unlawfully obtain telecommunications services for oneself or a third person, and so obtaining such services worth more than $1,000. Class E felony.",
    practiceNotes:
      "Over-$1,000 in telecommunications services obtained elevates second degree to a felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.76",
    practice: ["criminal"],
  },  {
    id: "pen-190-77",
    lawId: "PEN",
    section: "190.77",
    title: "Offenses involving theft of identity; definitions",
    chapter: "Penal Law",
    blackletter:
      "Definitions for the identity-theft offenses: personal identifying information (for PEN 190.78, 190.79, 190.80, 190.80-a and 190.85) covers name, address, telephone number, date of birth, driver's license and social security numbers, place of employment, mother's maiden name, financial, savings, checking, brokerage, credit and debit card account numbers or codes, ATM number or code, taxpayer identification number, computer system password, signature or copy, electronic signature, unique biometric data (fingerprint, voice print, retinal or iris image), telephone calling card number, mobile identification number or code, electronic serial number or personal identification number, medical information, health insurance information, or any other name, number, code or information usable alone or with other information to assume another person's identity. Also defines electronic signature (State Technology Law 302(3)), personal identification number, member of the armed forces, medical information and health insurance information.",
    practiceNotes:
      "The catch-all identity-assumption clause is broad; check which defined term the charged section actually uses -- 190.81-190.83 use a narrower list.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.77",
    practice: ["criminal"],
  },
  {
    id: "pen-190-78",
    lawId: "PEN",
    section: "190.78",
    title: "Identity theft in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Identity theft in the third degree: knowingly and with intent to defraud assuming another person's identity by presenting oneself as, acting as, or using the personal identifying information of that person, and thereby obtaining goods, money, property or services or using credit in that person's name or causing financial loss to that or another person, or committing a class A misdemeanor or higher-level crime. Class A misdemeanor.",
    practiceNotes:
      "No dollar threshold at third degree; knowledge, intent to defraud and the thereby-result are the contested elements.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.78",
    practice: ["criminal"],
  },
  {
    id: "pen-190-79",
    lawId: "PEN",
    section: "190.79",
    title: "Identity theft in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Identity theft in the second degree: the same knowing, intent-to-defraud identity assumption as PEN 190.78, and thereby obtaining goods, money, property, services or credit in the other person's name in an aggregate amount exceeding $500, or causing financial loss exceeding $500, or committing, attempting or acting as accessory to a felony, or committing third-degree identity theft after a listed identity-theft, unlawful-possession, skimmer or grand-larceny conviction within the last five years. Class E felony.",
    practiceNotes:
      "Aggregate amount and the five-year prior-conviction window drive elevation; itemize transactions and verify the prior is a listed offense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.79",
    practice: ["criminal"],
  },
  {
    id: "pen-190-80-a",
    lawId: "PEN",
    section: "190.80-a",
    title: "Aggravated identity theft",
    chapter: "Penal Law",
    blackletter:
      "Aggravated identity theft: knowingly and with intent to defraud assuming another person's identity by presenting oneself as, acting as, or using that person's personal identifying information, knowing that person is a member of the armed forces presently deployed outside the continental United States, and thereby obtaining goods, money, property, services or credit in the member's name exceeding $500 in aggregate, or causing the member financial loss exceeding $500. Class D felony.",
    practiceNotes:
      "Double knowledge element -- armed-forces membership and present deployment outside the continental United States -- plus the over-$500 result.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.80-A",
    practice: ["criminal"],
  },
  {
    id: "pen-190-81",
    lawId: "PEN",
    section: "190.81",
    title: "Unlawful possession of personal identification information in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Unlawful possession of personal identification information in the third degree: knowingly possessing another person's financial services, savings, checking, brokerage, credit card, debit card or ATM account number or code, personal identification number, mother's maiden name, computer system password, electronic signature or unique biometric data (fingerprint, voice print, retinal or iris image), knowing the information is intended to be used in furtherance of a crime defined in the Penal Law. Class A misdemeanor.",
    practiceNotes:
      "Possession plus knowledge of intended criminal use; the listed categories are narrower than the PEN 190.77 definition.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.81",
    practice: ["criminal"],
  },
  {
    id: "pen-190-82",
    lawId: "PEN",
    section: "190.82",
    title: "Unlawful possession of personal identification information in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Unlawful possession of personal identification information in the second degree: knowingly possessing 250 or more items of the personal identification information listed in PEN 190.81 (account numbers or codes, personal identification number, mother's maiden name, computer password, electronic signature, unique biometric data) of another person, knowing the information is intended to be used in furtherance of a crime defined in the Penal Law. Class E felony.",
    practiceNotes:
      "The 250-item count is the elevation element; how items are counted (duplicates, same person) is worth challenging.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.82",
    practice: ["criminal"],
  },
  {
    id: "pen-190-83",
    lawId: "PEN",
    section: "190.83",
    title: "Unlawful possession of personal identification information in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Unlawful possession of personal identification information in the first degree: committing second-degree unlawful possession (PEN 190.82) and, with intent to further second-degree identity theft, supervising more than three accomplices; or after a listed identity-theft, unlawful-possession, skimmer or grand-larceny conviction within the last five years; or with intent to further second-degree identity theft, supervising more than two accomplices while knowing the information belongs to a member of the armed forces presently deployed outside the continental United States. Class D felony.",
    practiceNotes:
      "Supervision counts differ by prong (more than three generally, more than two for the deployed-service-member prong).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.83",
    practice: ["criminal"],
  },
  {
    id: "pen-190-84",
    lawId: "PEN",
    section: "190.84",
    title: "Defenses",
    chapter: "Penal Law",
    blackletter:
      "Affirmative defenses to identity theft or unlawful possession of personal identification information under Article 190: the person was under 21 and used or possessed another's information solely to purchase alcohol; was under 18 and did so solely to purchase tobacco products; or used or possessed the information solely to misrepresent age to gain access to an age-restricted place.",
    practiceNotes:
      "Affirmative defense, so the defendant carries the burden; solely-for-the-purpose wording is the limit.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.84",
    practice: ["criminal"],
  },
  {
    id: "pen-190-85",
    lawId: "PEN",
    section: "190.85",
    title: "Unlawful possession of a skimmer device in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Unlawful possession of a skimmer device in the second degree: possessing a skimmer device -- a device designed or adapted to obtain personal identifying information from a credit card, debit card, public benefit card, access card or device, or other card or device containing such information -- with intent that it be used in furtherance of identity theft or unlawful possession of personal identification information under Article 190. Class A misdemeanor.",
    practiceNotes:
      "Intent for the device's use, not mere possession of dual-use hardware, is the element to test.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.85",
    practice: ["criminal"],
  },
  {
    id: "pen-190-86",
    lawId: "PEN",
    section: "190.86",
    title: "Unlawful possession of a skimmer device in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Unlawful possession of a skimmer device in the first degree: committing second-degree skimmer possession (PEN 190.85) after a listed identity-theft, unlawful-possession, skimmer or grand-larceny conviction within the last five years. Class E felony.",
    practiceNotes:
      "Elevation is prior-conviction only; verify the prior is listed and inside the five-year window.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.86",
    practice: ["criminal"],
  },
  {
    id: "pen-190-87",
    lawId: "PEN",
    section: "190.87",
    title: "Immigrant assistant services fraud in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Immigrant assistance services fraud in the second degree: with intent to defraud a person seeking immigrant assistance services (General Business Law Article 28-C) from the defendant, violating General Business Law 460-d with intent to obtain property from that person by false or fraudulent pretenses, representations or promises, and thereby wrongfully obtaining such property. Class A misdemeanor. The official section caption reads assistant; the body reads assistance.",
    practiceNotes:
      "Incorporates the General Business Law 460-d prohibited acts; identify the specific 460-d violation charged. There is no PEN 190.88.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.87",
    practice: ["criminal"],
  },
  {
    id: "pen-190-89",
    lawId: "PEN",
    section: "190.89",
    title: "Immigrant assistance services fraud in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Immigrant assistance services fraud in the first degree: the same conduct as PEN 190.87 -- intent to defraud a person seeking immigrant assistance services, violating General Business Law 460-d to obtain property by false or fraudulent pretenses, representations or promises -- where the property wrongfully obtained exceeds $1,000 in value. Class E felony.",
    practiceNotes:
      "Over-$1,000 property value elevates second degree to a felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.89",
    practice: ["criminal"],
  },
  {
    id: "pen-190-90",
    lawId: "PEN",
    section: "190.90",
    title: "Unlawful compensation in a veterans' benefits matter",
    chapter: "Penal Law",
    blackletter:
      "Unlawful compensation in a veterans' benefits matter: knowingly and willfully violating paragraph (a) of subdivision two of General Business Law 349-f, the pension-poaching provision restricting soliciting, contracting for, charging or receiving fees or compensation in a veterans' benefits matter except as permitted under federal law or state law. Class A misdemeanor.",
    practiceNotes:
      "Newer section incorporating General Business Law 349-f(2)(a); the federal-permission exception lives in that incorporated text.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/190.90",
    practice: ["criminal"],
  },
  {
    id: "pen-195-02",
    lawId: "PEN",
    section: "195.02",
    title: "Concealment of a human corpse",
    chapter: "Penal Law",
    blackletter:
      "Concealment of a human corpse: having a reasonable expectation that a human corpse or part of one will be produced for or used as physical evidence in an official proceeding, an autopsy as part of a criminal investigation, or an examination by law enforcement personnel as part of a criminal investigation, concealing, altering or destroying the corpse or part, alone or in concert with another, with intent to prevent its production, use or discovery. Class E felony.",
    practiceNotes:
      "Reasonable expectation of evidentiary use plus intent to prevent production, use or discovery are the contested elements; mere failure to report a death is not this crime.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.02",
    practice: ["criminal"],
  },
  {
    id: "pen-195-05",
    lawId: "PEN",
    section: "195.05",
    title: "Obstructing governmental administration in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Obstructing governmental administration in the second degree: intentionally obstructing, impairing or perverting the administration of law or another governmental function, or preventing or attempting to prevent a public servant from performing an official function, by intimidation, physical force or interference, by an independently unlawful act, by interfering (with or without physical force) with radio, telephone, television or other telecommunications systems owned or operated by the state or a county, city, town, village, fire district or emergency medical service, or by releasing a dangerous animal intending it to obstruct governmental administration; or, intending to violate a closing or sealing order issued to address a public health or safety concern, damaging or removing a padlock or device installed to effectuate the order. Class A misdemeanor.",
    practiceNotes:
      "The caption says second degree but the body and classification line say simply obstructing governmental administration, class A misdemeanor. Mere words or passive noncompliance, without intimidation, force, interference or an independently unlawful act, are the usual sufficiency fight.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.05",
    practice: ["criminal"],
  },
  {
    id: "pen-195-06",
    lawId: "PEN",
    section: "195.06",
    title: "Killing or injuring a police animal",
    chapter: "Penal Law",
    blackletter:
      "Killing or injuring a police animal: intentionally killing or injuring any animal while it is in the performance of its duties and under the supervision of a police or peace officer. Class A misdemeanor.",
    practiceNotes:
      "Intent plus on-duty-and-supervised status are required; killing a police work dog or horse is the class E felony in PEN 195.06-a.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.06",
    practice: ["criminal"],
  },
  {
    id: "pen-195-06-a",
    lawId: "PEN",
    section: "195.06-a",
    title: "Killing a police work dog or police work horse",
    chapter: "Penal Law",
    blackletter:
      "Killing a police work dog or police work horse: intentionally killing a police work dog or police work horse while it is in the performance of its duties and under the supervision of a police officer. A police work dog or horse is a dog or horse owned or harbored by a state or municipal police department or a state or federal law enforcement agency, trained to aid law enforcement officers and actually being used for police work purposes. Class E felony.",
    practiceNotes:
      "Felony counterpart to PEN 195.06: killing only (not injuring), dog or horse only, and the trained-and-actually-used definition must be proved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.06-A",
    practice: ["criminal"],
  },
  {
    id: "pen-195-07",
    lawId: "PEN",
    section: "195.07",
    title: "Obstructing governmental administration in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Obstructing governmental administration in the first degree: committing obstructing governmental administration in the second degree (PEN 195.05) by interfering with a telecommunications system, thereby causing serious physical injury to another person. Class E felony.",
    practiceNotes:
      "Only the telecommunications-interference theory of 195.05 elevates, and only when it causes serious physical injury.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.07",
    practice: ["criminal"],
  },
  {
    id: "pen-195-08",
    lawId: "PEN",
    section: "195.08",
    title: "Obstructing governmental administration by means of a self-defense spray device",
    chapter: "Penal Law",
    blackletter:
      "Obstructing governmental administration by means of a self-defense spray device: with intent to prevent a police officer or peace officer from performing a lawful duty, causing temporary physical impairment to a police or peace officer by intentionally discharging a self-defense spray device as defined in PEN 265.20(a)(14). Class D felony.",
    practiceNotes:
      "Intent to prevent a lawful duty plus actual temporary physical impairment; lawful-duty status and who discharged the spray are the contested points.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.08",
    practice: ["criminal"],
  },
  {
    id: "pen-195-10",
    lawId: "PEN",
    section: "195.10",
    title: "Refusing to aid a peace or a police officer",
    chapter: "Penal Law",
    blackletter:
      "Refusing to aid a peace or a police officer: upon command by a peace or police officer identifiable or identified as such, unreasonably failing or refusing to aid the officer in effecting an arrest or in preventing another person from committing any offense. Class B misdemeanor.",
    practiceNotes:
      "Requires an actual command from an identifiable officer and an unreasonable refusal; no general duty to volunteer help.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.10",
    practice: ["criminal"],
  },
  {
    id: "pen-195-15",
    lawId: "PEN",
    section: "195.15",
    title: "Obstructing firefighting operations",
    chapter: "Penal Law",
    blackletter:
      "Obstructing firefighting operations: intentionally and unreasonably obstructing the efforts of a firefighter in extinguishing a fire, or preventing or dissuading another from extinguishing or helping to extinguish a fire; obstructing a firefighter, police officer or peace officer performing duties amid imminent danger from an explosion, threat of explosion, or toxic fumes or gases; or obstructing a firefighter performing emergency medical care on a sick or injured person. Class A misdemeanor.",
    practiceNotes:
      "Intentional and unreasonable obstruction is required; being present, filming, or slow compliance alone is the sufficiency fight.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.15",
    practice: ["criminal"],
  },
  {
    id: "pen-195-16",
    lawId: "PEN",
    section: "195.16",
    title: "Obstructing emergency medical services",
    chapter: "Penal Law",
    blackletter:
      "Obstructing emergency medical services: intentionally and unreasonably obstructing the efforts of any emergency medical service, technician, personnel, system or unit specified in Public Health Law 3001 in the performance of their duties. Class A misdemeanor.",
    practiceNotes:
      "The covered responders are defined by Public Health Law 3001; intentional and unreasonable obstruction must be proved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.16",
    practice: ["criminal"],
  },
  {
    id: "pen-195-17",
    lawId: "PEN",
    section: "195.17",
    title: "Obstruction of governmental duties by means of a bomb, destructive device, explosive, or hazardous substance",
    chapter: "Penal Law",
    blackletter:
      "Obstruction of governmental duties by means of a bomb, destructive device, explosive, or hazardous substance: in furtherance of a felony offense, knowingly and unlawfully installing or causing to be installed a bomb, destructive device, explosive, or hazardous substance in any object, place, or compartment subject to a search, so as to obstruct, prevent, hinder or delay the administration of law or performance of a government function. Class D felony.",
    practiceNotes:
      "Booby-trap theory: furtherance of a felony, a place subject to search, and obstructive purpose are all required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.17",
    practice: ["criminal"],
  },
  {
    id: "pen-195-20",
    lawId: "PEN",
    section: "195.20",
    title: "Defrauding the government",
    chapter: "Penal Law",
    blackletter:
      "Defrauding the government: a public servant or party officer engaging in a scheme constituting a systematic ongoing course of conduct with intent to defraud the state, a political subdivision, or a governmental instrumentality, or to obtain property, services or other resources from it by false or fraudulent pretenses, representations or promises, or to defraud it by using its property, services or resources for private business or other compensated non-governmental purposes, and thereby obtaining property, services or other resources worth more than $1,000. Class E felony.",
    practiceNotes:
      "Public servant or party officer only; systematic ongoing scheme and over-$1,000 obtained are required, so a single small misuse is not this felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/195.20",
    practice: ["criminal"],
  },
  {
    id: "pen-200-03",
    lawId: "PEN",
    section: "200.03",
    title: "Bribery in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Bribery in the second degree: conferring, or offering or agreeing to confer, any benefit valued in excess of $5,000 upon a public servant upon an agreement or understanding that the public servant's vote, opinion, judgment, action, decision or exercise of discretion as a public servant will thereby be influenced. Class C felony.",
    practiceNotes:
      "Same quid pro quo as PEN 200.00 third degree; the over-$5,000 benefit value elevates to a class C felony. Value the benefit as conferred, not as hoped.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.03",
    practice: ["criminal"],
  },  {
    id: "pen-200-04",
    lawId: "PEN",
    section: "200.04",
    title: "Bribery in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Bribery in the first degree: conferring, or offering or agreeing to confer, (1) any benefit upon a public servant upon an agreement or understanding that the public servant's vote, opinion, judgment, action, decision or exercise of discretion will thereby be influenced in the investigation, arrest, detention, prosecution or incarceration of any person for a class A felony defined in Article 220 (controlled substances) or an attempt to commit one; or (2) any benefit valued in excess of $100,000 upon a public servant upon such an agreement or understanding. Class B felony.",
    practiceNotes:
      "Two elevators over PEN 200.00/200.03: the Article 220 class A drug-felony subject matter (any benefit value), or a benefit over $100,000. Check which prong is charged; prong 1 needs the underlying class A felony or attempt identified.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.04",
    practice: ["criminal"],
  },
  {
    id: "pen-200-05",
    lawId: "PEN",
    section: "200.05",
    title: "Bribery; defense",
    chapter: "Penal Law",
    blackletter:
      "Bribery defense: in any prosecution for bribery, it is a defense that the defendant conferred or agreed to confer the benefit upon the public servant as a result of conduct of the public servant constituting larceny by extortion, attempted extortion, coercion, or attempted coercion.",
    practiceNotes:
      "The payer-side shield: a benefit extracted by the official's own extortion or coercion is a defense to bribery. Contrast PEN 200.15, which denies the mirror defense to the bribe-receiving official.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.05",
    practice: ["criminal"],
  },
  {
    id: "pen-200-11",
    lawId: "PEN",
    section: "200.11",
    title: "Bribe receiving in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Bribe receiving in the second degree: a public servant soliciting, accepting or agreeing to accept any benefit valued in excess of $5,000 from another person upon an agreement or understanding that his or her vote, opinion, judgment, action, decision or exercise of discretion as a public servant will thereby be influenced. Class C felony.",
    practiceNotes:
      "Mirror of PEN 200.03 from the official's side; solicitation alone completes it, and the over-$5,000 value elevates over PEN 200.10 third degree.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.11",
    practice: ["criminal"],
  },
  {
    id: "pen-200-12",
    lawId: "PEN",
    section: "200.12",
    title: "Bribe receiving in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Bribe receiving in the first degree: a public servant soliciting, accepting or agreeing to accept (a) any benefit upon an agreement or understanding that his or her vote, opinion, judgment, action, decision or exercise of discretion will thereby be influenced in the investigation, arrest, detention, prosecution or incarceration of any person for a class A felony defined in Article 220 (controlled substances) or an attempt to commit one; or (b) any benefit valued in excess of $100,000 upon such an agreement or understanding. Class B felony.",
    practiceNotes:
      "Official-side mirror of PEN 200.04, with the same two prongs: Article 220 class A drug-felony subject matter, or benefit over $100,000.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.12",
    practice: ["criminal"],
  },
  {
    id: "pen-200-15",
    lawId: "PEN",
    section: "200.15",
    title: "Bribe receiving; no defense",
    chapter: "Penal Law",
    blackletter:
      "Bribe receiving; no defense: (1) bribe receiving and larceny by extortion, attempted extortion, coercion and attempted coercion are not mutually exclusive, and it is no defense to bribe receiving that by the same conduct the defendant also committed one of those crimes; (2) it is no defense to any Article 200 prosecution that the public servant did not have power or authority to perform the act or omission for which the bribe, gratuity or reward was given.",
    practiceNotes:
      "Two doors closed: the official cannot recharacterize the taking as mere extortion to escape bribe receiving, and lack of actual authority to deliver the promised act is no defense anywhere in Article 200.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.15",
    practice: ["criminal"],
  },
  {
    id: "pen-200-20",
    lawId: "PEN",
    section: "200.20",
    title: "Rewarding official misconduct in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Rewarding official misconduct in the second degree: knowingly conferring, or offering or agreeing to confer, any benefit upon a public servant for having violated his duty as a public servant. Class E felony.",
    practiceNotes:
      "Backward-looking payment for a duty already violated, so no advance quid pro quo agreement is needed as in bribery; knowledge of the violation is the culpable mental state.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.20",
    practice: ["criminal"],
  },
  {
    id: "pen-200-22",
    lawId: "PEN",
    section: "200.22",
    title: "Rewarding official misconduct in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Rewarding official misconduct in the first degree: knowingly conferring, or offering or agreeing to confer, any benefit upon a public servant for having violated his duty as a public servant in the investigation, arrest, detention, prosecution or incarceration of any person for a class A felony defined in Article 220 (controlled substances) or an attempt to commit one. Class C felony.",
    practiceNotes:
      "Same reward-for-past-violation theory as PEN 200.20, elevated to a class C felony only by the Article 220 class A drug-felony subject matter; benefit value does not matter.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.22",
    practice: ["criminal"],
  },
  {
    id: "pen-200-25",
    lawId: "PEN",
    section: "200.25",
    title: "Receiving reward for official misconduct in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Receiving reward for official misconduct in the second degree: a public servant soliciting, accepting or agreeing to accept any benefit from another person for having violated his duty as a public servant. Class E felony.",
    practiceNotes:
      "Official-side mirror of PEN 200.20: payment for a duty violation already committed, no advance agreement required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.25",
    practice: ["criminal"],
  },
  {
    id: "pen-200-27",
    lawId: "PEN",
    section: "200.27",
    title: "Receiving reward for official misconduct in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Receiving reward for official misconduct in the first degree: a public servant soliciting, accepting or agreeing to accept any benefit from another person for having violated his duty as a public servant in the investigation, arrest, detention, prosecution or incarceration of any person for a class A felony defined in Article 220 (controlled substances) or an attempt to commit one. Class C felony.",
    practiceNotes:
      "Official-side mirror of PEN 200.22; the Article 220 class A drug-felony subject matter is the sole elevator over PEN 200.25.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.27",
    practice: ["criminal"],
  },
  {
    id: "pen-200-30",
    lawId: "PEN",
    section: "200.30",
    title: "Giving unlawful gratuities",
    chapter: "Penal Law",
    blackletter:
      "Giving unlawful gratuities: knowingly conferring, or offering or agreeing to confer, any benefit upon a public servant for having engaged in official conduct which he was required or authorized to perform, and for which he was not entitled to any special or additional compensation. Class A misdemeanor.",
    practiceNotes:
      "The lawful-act counterpart to rewarding misconduct: even a tip for doing the job right is a crime when no special compensation is authorized. No quid pro quo agreement needed.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.30",
    practice: ["criminal"],
  },
  {
    id: "pen-200-35",
    lawId: "PEN",
    section: "200.35",
    title: "Receiving unlawful gratuities",
    chapter: "Penal Law",
    blackletter:
      "Receiving unlawful gratuities: a public servant soliciting, accepting or agreeing to accept any benefit for having engaged in official conduct which he was required or authorized to perform, and for which he was not entitled to any special or additional compensation. Class A misdemeanor.",
    practiceNotes:
      "Official-side mirror of PEN 200.30; solicitation alone completes it, and the conduct rewarded was lawful, required or authorized official action.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.35",
    practice: ["criminal"],
  },
  {
    id: "pen-200-40",
    lawId: "PEN",
    section: "200.40",
    title: "Bribe giving and bribe receiving for public office; definition of term",
    chapter: "Penal Law",
    blackletter:
      "Definition for bribe giving and bribe receiving for public office: as used in PEN 200.45 and 200.50, party officer means a person who holds any position or office in a political party, whether by election, appointment or otherwise.",
    practiceNotes:
      "Definition only, no offense or classification; it widens PEN 200.45/200.50 beyond public servants to anyone holding a political party position.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.40",
    practice: ["criminal"],
  },
  {
    id: "pen-200-45",
    lawId: "PEN",
    section: "200.45",
    title: "Bribe giving for public office",
    chapter: "Penal Law",
    blackletter:
      "Bribe giving for public office: conferring, or offering or agreeing to confer, any money or other property upon a public servant or a party officer upon an agreement or understanding that some person will or may be appointed to a public office or designated or nominated as a candidate for public office. Class D felony.",
    practiceNotes:
      "Buying an appointment or nomination, not an official act; party officer is defined in PEN 200.40. Mirror offense is PEN 200.50.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.45",
    practice: ["criminal"],
  },
  {
    id: "pen-200-50",
    lawId: "PEN",
    section: "200.50",
    title: "Bribe receiving for public office",
    chapter: "Penal Law",
    blackletter:
      "Bribe receiving for public office: a public servant or a party officer soliciting, accepting or agreeing to accept any money or other property from another person upon an agreement or understanding that some person will or may be appointed to a public office or designated or nominated as a candidate for public office. Class D felony.",
    practiceNotes:
      "Recipient-side mirror of PEN 200.45; solicitation alone completes it, and the seller need not be able to deliver the appointment or nomination.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.50",
    practice: ["criminal"],
  },
  {
    id: "pen-200-55",
    lawId: "PEN",
    section: "200.55",
    title: "Impairing the integrity of a government licensing examination",
    chapter: "Penal Law",
    blackletter:
      "Impairing the integrity of a government licensing examination: with intent to obtain a benefit for oneself or another person, wrongfully altering or changing an applicant's grade on a government licensing examination, causing a false or inaccurate grade to be entered into a government licensing registry, providing answers with intent to wrongfully benefit another to current questions on a pending government licensing examination, or wrongfully providing a copy of a current test used to determine competence in a licensed profession, trade, craft or other vocation. Class D felony.",
    practiceNotes:
      "Four insider/cheating theories, each gated by intent to obtain a benefit; the answers prong additionally requires intent to wrongfully benefit another.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.55",
    practice: ["criminal"],
  },
  {
    id: "pen-200-56",
    lawId: "PEN",
    section: "200.56",
    title: "Corrupt use of position or authority",
    chapter: "Penal Law",
    blackletter:
      "Corrupt use of position or authority: (1) while holding public office, or being nominated or seeking a nomination for it, corruptly using or promising to use official authority or influence, possessed or anticipated, to confer or help secure any office, public employment, nomination, confirmation, promotion or salary increase, on consideration that the benefited person's or another's vote or political influence or action be given for a candidate, officer or party, or on any other corrupt condition; (2) a state or political-subdivision public officer or employee with, or claiming, authority or influence over nomination, public employment, confirmation, promotion, removal or salary, corruptly promising or threatening to use it to affect, or on account of, a public officer's or employee's vote or political action; (3) corruptly making, tendering or offering to procure a nomination or appointment to public office or place, or accepting or requesting one, on payment or contribution of valuable consideration or a promise of it; or (4) corruptly making a gift, promise or contribution on condition of receiving an appointment or election to public office or public employment, or receiving, retaining or being promoted in one, or exemption from removal or discharge. Class E felony.",
    practiceNotes:
      "Patronage-corruption catch-all closing Article 200: trading jobs, nominations and promotions for votes, political action or valuable consideration. Broader than PEN 200.45/200.50, which require money or property for an appointment or nomination.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/200.56",
    practice: ["criminal"],
  },
  {
    id: "pen-205-00",
    lawId: "PEN",
    section: "205.00",
    title: "Escape and other offenses relating to custody; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Definitions for Article 205: detention facility means any place used for confinement, pursuant to a court order, of a person charged with or convicted of an offense, charged with being or adjudicated a youthful offender, person in need of supervision or juvenile delinquent, held for extradition or as a material witness, or otherwise confined pursuant to a court order; custody means restraint by a public servant pursuant to an authorized arrest or a court order; contraband means any article or thing a person confined in a detention facility is prohibited from obtaining or possessing by statute, rule, regulation or order; dangerous contraband means contraband capable of such use as may endanger the safety or security of a detention facility or any person in it.",
    practiceNotes:
      "Definition only, no offense or classification. Custody vs detention facility is the grading line for escape in PEN 205.05/205.10/205.15; contraband vs dangerous contraband grades PEN 205.20/205.25.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.00",
    practice: ["criminal"],
  },
  {
    id: "pen-205-05",
    lawId: "PEN",
    section: "205.05",
    title: "Escape in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Escape in the third degree: escaping from custody. Class A misdemeanor.",
    practiceNotes:
      "Base escape offense; custody is restraint by a public servant under an authorized arrest or court order (PEN 205.00). Detention-facility escapes and higher underlying felony classes elevate under PEN 205.10/205.15.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.05",
    practice: ["criminal"],
  },
  {
    id: "pen-205-10",
    lawId: "PEN",
    section: "205.10",
    title: "Escape in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Summary paraphrase (official text controls): escape in the second degree covers escaping from a detention facility, and escaping from custody after being arrested for, charged with or convicted of a class C, class D or class E felony. Class E felony.",
    practiceNotes:
      "Middle grade: the place (detention facility) or a mid-level underlying felony class elevates PEN 205.05; class A/B underlying felonies and felony detention-facility escapes are PEN 205.15. Check the official text for the youthful-offender prong.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.10",
    practice: ["criminal"],
  },
  {
    id: "pen-205-15",
    lawId: "PEN",
    section: "205.15",
    title: "Escape in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Escape in the first degree: (1) having been charged with or convicted of a felony, escaping from a detention facility; (2) having been arrested for, charged with or convicted of a class A or class B felony, escaping from custody; or (3) having been adjudicated a youthful offender, which finding was substituted for the conviction of a felony, escaping from a detention facility. Class D felony.",
    practiceNotes:
      "Top escape grade. Note prong 1 requires charged with or convicted of a felony (arrest alone is not enough for the detention-facility prong), while prong 2 includes arrest for a class A or B felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.15",
    practice: ["criminal"],
  },
  {
    id: "pen-205-16",
    lawId: "PEN",
    section: "205.16",
    title: "Absconding from temporary release in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Absconding from temporary release in the second degree: having been released from confinement in a correctional institution or division for youth facility to participate in a program of work release, intentionally failing to return to the institution or facility of confinement at or before the time prescribed for return. Class A misdemeanor. Official page notes: expires September 1, 2027.",
    practiceNotes:
      "Work-release-specific absconding; the broader temporary-release offense is PEN 205.17. Intentional failure to return by the prescribed time is the act, no breaking out required.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.16",
    practice: ["criminal"],
  },
  {
    id: "pen-205-17",
    lawId: "PEN",
    section: "205.17",
    title: "Absconding from temporary release in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Absconding from temporary release in the first degree: having been released from confinement in a correctional institution under the jurisdiction of the state department of corrections and community supervision, or a facility under the jurisdiction of the state office of children and family services, to participate in a program of temporary release, intentionally failing to return to the institution or facility of confinement at or before the time prescribed for return. Class E felony. Official page notes: expires September 1, 2027.",
    practiceNotes:
      "Felony counterpart to PEN 205.16: state DOCCS/OCFS temporary release generally, not only work release. Sunset date is on the official page; verify renewal before relying on it after September 1, 2027.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.17",
    practice: ["criminal"],
  },
  {
    id: "pen-205-18",
    lawId: "PEN",
    section: "205.18",
    title: "Absconding from a furlough program",
    chapter: "Penal Law",
    blackletter:
      "Absconding from a furlough program: having been released from confinement in an institution under the jurisdiction of the commissioner of correction in a city with a population of one million or more, or of a county which elects to have this article apply to it, to participate in a furlough program, intentionally failing to return to the institution of confinement at or before the time prescribed for return. Class A misdemeanor. Official page notes: repealed September 1, 2027.",
    practiceNotes:
      "Local furlough counterpart to the state temporary-release offenses; the official page says repealed (not expires) September 1, 2027, unlike PEN 205.16/205.17.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.18",
    practice: ["criminal"],
  },
  {
    id: "pen-205-19",
    lawId: "PEN",
    section: "205.19",
    title: "Absconding from a community treatment facility",
    chapter: "Penal Law",
    blackletter:
      "Absconding from a community treatment facility: having been released from confinement in a correctional institution under the jurisdiction of the state department of corrections and community supervision by transfer to a community treatment facility, leaving that facility without authorization, or intentionally failing to return to it at or before the prescribed return time. Class E felony. Official page notes: expires September 1, 2027.",
    practiceNotes:
      "Transfer-to-treatment variant of the absconding offenses; unlike PEN 205.16/205.17 it also covers leaving without authorization, not only late return. Sunset date is on the official page; verify renewal before relying on it after September 1, 2027.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.19",
    practice: ["criminal"],
  },
  {
    id: "pen-205-20",
    lawId: "PEN",
    section: "205.20",
    title: "Promoting prison contraband in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Promoting prison contraband in the second degree: (1) knowingly and unlawfully introducing any contraband into a detention facility; or (2) being confined in a detention facility, knowingly and unlawfully making, obtaining or possessing any contraband. Class A misdemeanor.",
    practiceNotes:
      "Contraband is defined in PEN 205.00 as anything a confined person is prohibited from obtaining or possessing by statute, rule, regulation or order -- the facility rule is an element to prove. Dangerous contraband elevates to PEN 205.25.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.20",
    practice: ["criminal"],
  },
  {
    id: "pen-205-25",
    lawId: "PEN",
    section: "205.25",
    title: "Promoting prison contraband in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Promoting prison contraband in the first degree: (1) knowingly and unlawfully introducing any dangerous contraband into a detention facility; or (2) being confined in a detention facility, knowingly and unlawfully making, obtaining or possessing any dangerous contraband. Class D felony.",
    practiceNotes:
      "Dangerous contraband (PEN 205.00) is contraband capable of use endangering the safety or security of the facility or anyone in it; that capability, not the label alone, separates this felony from PEN 205.20.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.25",
    practice: ["criminal"],
  },
  {
    id: "pen-205-35",
    lawId: "PEN",
    section: "205.35",
    title: "Evading arrest by concealment of identity",
    chapter: "Penal Law",
    blackletter:
      "Evading arrest by concealment of identity: in the course of committing a felony or class A misdemeanor, or in immediate flight from one, wearing a mask or facial covering or otherwise obscuring the face, completely or partially, for no legitimate purpose and with intent to prevent identification, apprehension or arrest for that crime. Class B misdemeanor.",
    practiceNotes:
      "Current official text is the mask/facial-covering offense; older mirrors carry a different, repealed formulation. Legitimate purpose and specific intent to prevent identification are both elements, and the underlying crime must be a felony or class A misdemeanor.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.35",
    practice: ["criminal"],
  },
  {
    id: "pen-205-50",
    lawId: "PEN",
    section: "205.50",
    title: "Hindering prosecution; definition of term",
    chapter: "Penal Law",
    blackletter:
      "Definition for PEN 205.55/205.60/205.65: a person renders criminal assistance when, intending to prevent, hinder or delay discovery or apprehension of, or the lodging of a criminal charge against, a person known or believed to have committed a crime or to be sought by law enforcement for one, or intending to help a person profit or benefit from a crime, the person (1) harbors or conceals that person; (2) warns of impending discovery or apprehension; (3) provides money, transportation, a weapon, a disguise or other means of avoiding discovery or apprehension; (4) prevents or obstructs, by force, intimidation or deception, anyone from an act that might aid discovery, apprehension or charging; (5) suppresses physical evidence by concealment, alteration or destruction; or (6) aids the person to protect or expeditiously profit from an advantage derived from the crime.",
    practiceNotes:
      "Definition only, no classification. Specific intent plus one of the six listed acts; mere silence or failure to report is not listed. The grade in PEN 205.55/205.60/205.65 turns on the assisted person's felony class.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.50",
    practice: ["criminal"],
  },
  {
    id: "pen-205-55",
    lawId: "PEN",
    section: "205.55",
    title: "Hindering prosecution in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Hindering prosecution in the third degree: rendering criminal assistance (PEN 205.50) to a person who has committed a felony. Class A misdemeanor.",
    practiceNotes:
      "Base hindering grade; any felony by the assisted person suffices. Class B/C and class A underlying felonies elevate to PEN 205.60/205.65. Pending bills would raise these classifications; they are not current law.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.55",
    practice: ["criminal"],
  },
  {
    id: "pen-205-60",
    lawId: "PEN",
    section: "205.60",
    title: "Hindering prosecution in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Hindering prosecution in the second degree: rendering criminal assistance (PEN 205.50) to a person who has committed a class B or class C felony. Class E felony.",
    practiceNotes:
      "Middle hindering grade, keyed to the assisted person's class B or C felony; unlike PEN 205.65 it states no separate knowing-or-believing element about the class.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.60",
    practice: ["criminal"],
  },
  {
    id: "pen-205-65",
    lawId: "PEN",
    section: "205.65",
    title: "Hindering prosecution in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Hindering prosecution in the first degree: rendering criminal assistance (PEN 205.50) to a person who has committed a class A felony, knowing or believing that person engaged in conduct constituting a class A felony. Class D felony.",
    practiceNotes:
      "Top hindering grade; the knowing-or-believing element about class A conduct is express here and absent from PEN 205.55/205.60, so what the defendant knew about the underlying crime matters.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/205.65",
    practice: ["criminal"],
  },  {
    id: "pen-210-00",
    lawId: "PEN",
    section: "210.00",
    title: "Perjury and related offenses; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Definitions for Article 210: (1) oath includes an affirmation and every other mode authorized by law of attesting to the truth of that which is stated; (2) swear means to state under oath; (3) testimony is an oral statement under oath in a proceeding before a court, body, agency, public servant or other person authorized by law to conduct the proceeding and administer or cause the oath to be administered; (4) an affidavit, deposition or other subscribed written instrument is one for which an oath is required by law when, without an oath or swearing, it would not have legal efficacy in a court or before a public or governmental body, agency or public servant under statute or regulation; (5) a person swears falsely by intentionally making a false statement not believed true while giving testimony or under oath in a subscribed written instrument, and false swearing in a subscribed instrument is not complete until delivered to another with intent it be uttered or published as true; (6) attesting officer is a notary public or other person authorized to administer oaths for affidavits, depositions and subscribed instruments and certify appearance and swearing; (7) jurat is the attesting officer's certification clause that the subscriber appeared and swore to the truth of the contents.",
    practiceNotes:
      "Definition only, no classification. Delivery-with-intent-to-publish completes written false swearing; an undelivered signed false affidavit is not yet complete perjury under subdivision 5.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.00",
    practice: ["criminal"],
  },
  {
    id: "pen-210-05",
    lawId: "PEN",
    section: "210.05",
    title: "Perjury in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Perjury in the third degree: swearing falsely (PEN 210.00(5) -- intentionally making a false statement not believed true while giving testimony or under oath in a subscribed written instrument). Class A misdemeanor.",
    practiceNotes:
      "Base perjury grade; no materiality, testimony, or public-servant element required. Material false testimony elevates to PEN 210.15, material subscribed instruments meant to mislead a public servant to PEN 210.10.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.05",
    practice: ["criminal"],
  },
  {
    id: "pen-210-10",
    lawId: "PEN",
    section: "210.10",
    title: "Perjury in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Perjury in the second degree: swearing falsely where the false statement is (a) made in a subscribed written instrument for which an oath is required by law, (b) made with intent to mislead a public servant in the performance of official functions, and (c) material to the action, proceeding or matter involved. Class E felony.",
    practiceNotes:
      "Written-instrument felony grade; all three prongs required. Compare PEN 210.40, the apparently-sworn counterpart where no oath was actually administered but a jurat was affixed.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.10",
    practice: ["criminal"],
  },
  {
    id: "pen-210-15",
    lawId: "PEN",
    section: "210.15",
    title: "Perjury in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Perjury in the first degree: swearing falsely where the false statement (a) consists of testimony and (b) is material to the action, proceeding or matter in which it is made. Class D felony.",
    practiceNotes:
      "Top perjury grade, keyed to material oral testimony. Some mirror tables mislabel this a class E felony; the statutory body says class D felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.15",
    practice: ["criminal"],
  },
  {
    id: "pen-210-20",
    lawId: "PEN",
    section: "210.20",
    title: "Perjury; pleading and proof where inconsistent statements involved",
    chapter: "Penal Law",
    blackletter:
      "Inconsistent-statements perjury procedure: where a person made two statements under oath inconsistent to the degree one is necessarily false, each if false would be perjuriously so, and each was made within New York jurisdiction and the limitations period for the crime charged, inability to establish specifically which is false does not preclude prosecution: (1) the indictment or information may set forth both statements and charge, without designating either, that one is false and perjuriously made; (2) falsity may be established by proof or showing of irreconcilable inconsistency; (3) the highest convictable degree is set by hypothetically assuming each statement false -- same degree for both caps at that degree, different degrees cap at the lesser.",
    practiceNotes:
      "Procedural rule, no classification. Note CPL 210.20 (motion to dismiss indictment) is a different law with the same number; this is Penal Law 210.20. PEN 210.50 corroboration expressly excepts prosecutions under this section.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.20",
    practice: ["criminal"],
  },
  {
    id: "pen-210-25",
    lawId: "PEN",
    section: "210.25",
    title: "Perjury; defense",
    chapter: "Penal Law",
    blackletter:
      "Perjury retraction defense: in any prosecution for perjury, it is an affirmative defense that the defendant retracted the false statement in the course of the proceeding in which it was made, before the false statement substantially affected the proceeding and before it became manifest that its falsity was or would be exposed.",
    practiceNotes:
      "Affirmative defense, so the defendant carries it; both timing conditions must hold -- retraction after substantial effect, or after exposure became manifest, does not qualify. By its terms it covers perjury prosecutions, not the apparently-sworn or punishable-statement offenses.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.25",
    practice: ["criminal"],
  },
  {
    id: "pen-210-30",
    lawId: "PEN",
    section: "210.30",
    title: "Perjury; no defense",
    chapter: "Penal Law",
    blackletter:
      "No defense to a perjury prosecution that: (1) the defendant was not competent to make the false statement alleged; (2) the defendant mistakenly believed the false statement to be immaterial; or (3) the oath was administered or taken irregularly, or the attesting officer's authority or jurisdiction was defective, if the defect was excusable under any statute or rule of law.",
    practiceNotes:
      "Bars three specific defenses; mistaken belief about materiality is expressly not a defense even though materiality is an element of PEN 210.10/210.15. The irregular-oath bar only applies where the defect was excusable.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.30",
    practice: ["criminal"],
  },
  {
    id: "pen-210-35",
    lawId: "PEN",
    section: "210.35",
    title: "Making an apparently sworn false statement in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Making an apparently sworn false statement in the second degree: (a) subscribing a written instrument knowing it contains a statement in fact false and not believed true, (b) intending or believing the instrument will be uttered or delivered with a jurat affixed, and (c) the instrument is uttered or delivered with a jurat affixed. Class A misdemeanor.",
    practiceNotes:
      "Covers the fake-sworn affidavit gap: no oath need actually have been administered, but a jurat must actually be affixed and the instrument uttered or delivered. Note CPL 210.35 (grand jury defective proceeding) is a different law with the same number.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.35",
    practice: ["criminal"],
  },
  {
    id: "pen-210-40",
    lawId: "PEN",
    section: "210.40",
    title: "Making an apparently sworn false statement in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Making an apparently sworn false statement in the first degree: committing PEN 210.35 where (a) the written instrument is one for which an oath is required by law, (b) the false statement is made with intent to mislead a public servant in the performance of official functions, and (c) the false statement is material to the action, proceeding or matter involved. Class E felony.",
    practiceNotes:
      "Felony apparently-sworn grade mirroring PEN 210.10's three prongs, but without an actually administered oath. All three prongs required on top of the PEN 210.35 base.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.40",
    practice: ["criminal"],
  },
  {
    id: "pen-210-45",
    lawId: "PEN",
    section: "210.45",
    title: "Making a punishable false written statement",
    chapter: "Penal Law",
    blackletter:
      "Making a punishable false written statement: knowingly making a false statement, not believed true, in a written instrument bearing a legally authorized form notice that false statements made therein are punishable. Class A misdemeanor.",
    practiceNotes:
      "The form-notice offense behind verified accusatory instruments and supporting depositions: no oath, jurat, or materiality element, but the instrument must bear the legally authorized punishable-false-statements notice and the statement must be knowingly false and disbelieved.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.45",
    practice: ["criminal"],
  },
  {
    id: "pen-210-50",
    lawId: "PEN",
    section: "210.50",
    title: "Perjury and related offenses; requirement of corroboration",
    chapter: "Penal Law",
    blackletter:
      "Corroboration requirement: in any prosecution for perjury (except an inconsistent-statements prosecution under PEN 210.20), or for making an apparently sworn false statement, or making a punishable false written statement, falsity of a statement may not be established by the uncorroborated testimony of a single witness.",
    practiceNotes:
      "Defense-protective proof rule across Article 210 offenses; one contradicting witness alone cannot establish falsity. The PEN 210.20 inconsistent-statements route is expressly excepted.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/210.50",
    practice: ["criminal"],
  },
  {
    id: "pen-215-00",
    lawId: "PEN",
    section: "215.00",
    title: "Bribing a witness",
    chapter: "Penal Law",
    blackletter:
      "Bribing a witness: conferring, offering or agreeing to confer any benefit on a witness or person about to be called as a witness in any action or proceeding, on an agreement or understanding that (a) the witness's testimony will thereby be influenced, or (b) the witness will absent himself or otherwise avoid or seek to avoid appearing or testifying. Class D felony.",
    practiceNotes:
      "Benefit plus agreement-or-understanding are the contested elements; a payment with no link to testimony or non-appearance is not this offense. Compare PEN 215.05 (the witness who takes the benefit) and PEN 215.10 (wrongful inducement without a benefit). Pending bills would raise the grade; they are not current law.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.00",
    practice: ["criminal"],
  },
  {
    id: "pen-215-05",
    lawId: "PEN",
    section: "215.05",
    title: "Bribe receiving by a witness",
    chapter: "Penal Law",
    blackletter:
      "Bribe receiving by a witness: a witness or person about to be called as a witness in any action or proceeding solicits, accepts or agrees to accept any benefit from another person on an agreement or understanding that (a) his testimony will thereby be influenced, or (b) he will absent himself or otherwise avoid or seek to avoid appearing or testifying. Class D felony.",
    practiceNotes:
      "Mirror of PEN 215.00 from the witness's side; solicitation alone completes it, no benefit need change hands. The agreement-or-understanding element separates it from legitimate witness fees and expenses.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.05",
    practice: ["criminal"],
  },
  {
    id: "pen-215-10",
    lawId: "PEN",
    section: "215.10",
    title: "Tampering with a witness in the fourth degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with a witness in the fourth degree: knowing a person is or is about to be called as a witness in an action or proceeding, (a) wrongfully inducing or attempting to induce that person to absent himself or otherwise avoid or seek to avoid appearing or testifying, or (b) knowingly making a false statement or practicing fraud or deceit with intent to affect that person's testimony. Class A misdemeanor.",
    practiceNotes:
      "Base tampering grade and the only one reaching any action or proceeding, not just criminal ones; no threat or injury required. Lawful advice about rights or privileges is not wrongful inducement -- the wrongfulness element is where advice-of-counsel and privilege claims are fought.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.10",
    practice: ["criminal"],
  },
  {
    id: "pen-215-11",
    lawId: "PEN",
    section: "215.11",
    title: "Tampering with a witness in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with a witness in the third degree: knowing a person is about to be called as a witness in a criminal proceeding, wrongfully compelling or attempting to compel that person (1) to absent himself or otherwise avoid or seek to avoid appearing or testifying, or (2) to swear falsely, in either case by instilling fear that the actor will cause physical injury to that person or another person. Class E felony.",
    practiceNotes:
      "Fear-of-physical-injury is the elevating element over PEN 215.10, and the proceeding must be criminal. Threats of non-physical harm (job, reputation, exposure) do not meet subdivision 1 or 2 as written.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.11",
    practice: ["criminal"],
  },
  {
    id: "pen-215-12",
    lawId: "PEN",
    section: "215.12",
    title: "Tampering with a witness in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with a witness in the second degree: (1) intentionally causing physical injury to a person to obstruct, delay, prevent or impede testimony in a criminal proceeding by that person or another, or to compel that person or another to swear falsely; or (2) intentionally causing physical injury to a person on account of that person or another having testified in a criminal proceeding. Class D felony.",
    practiceNotes:
      "Actual intentional physical injury, not merely fear of it, plus a testimony-linked purpose or retaliatory motive. The injury victim and the witness need not be the same person under either subdivision.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.12",
    practice: ["criminal"],
  },
  {
    id: "pen-215-13",
    lawId: "PEN",
    section: "215.13",
    title: "Tampering with a witness in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with a witness in the first degree: (1) intentionally causing serious physical injury to a person to obstruct, delay, prevent or impede testimony in a criminal proceeding by that person or another, or to compel that person or another to swear falsely; or (2) intentionally causing serious physical injury to a person on account of that person or another having testified in a criminal proceeding. Class B felony.",
    practiceNotes:
      "Top tampering grade; serious physical injury (PEN 10.00(10)) is the only element separating it from PEN 215.12. Medical proof of the serious-injury threshold is usually the grading fight.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.13",
    practice: ["criminal"],
  },
  {
    id: "pen-215-14",
    lawId: "PEN",
    section: "215.14",
    title: "Employer unlawfully penalizing witness or victim",
    chapter: "Penal Law",
    blackletter:
      "Employer unlawfully penalizing witness or victim: a victim of an offense on which an accusatory instrument is based, a person subpoenaed to attend a criminal proceeding as a witness under CPL Article 610, or a person exercising victim rights under CPL 380.50, CPL 390.30 or Executive Law 259-i(2), who notifies the employer or agent before the attendance day of intent to appear as a witness, consult with the district attorney, or exercise rights under the CPL, Family Court Act or Executive Law, may not be discharged or penalized for the absence caused by that service; the party who sought the attendance must provide verification of service on employer request, and the employer may withhold wages during attendance. Discharge or penalty in violation is a class B misdemeanor. Victim includes the aggrieved party, next of kin if deceased, a victim representative or good samaritan as defined in Executive Law 621(6)-(7), and a person pursuing an order of protection under the CPL or Family Court Act.",
    practiceNotes:
      "Prior-day notice to the employer is a condition of the protection, and wage withholding during attendance is expressly allowed -- only discharge or other penalty is criminal. Verification of service runs from the party who sought attendance, not the employee.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.14",
    practice: ["criminal"],
  },
  {
    id: "pen-215-15",
    lawId: "PEN",
    section: "215.15",
    title: "Intimidating a victim or witness in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Intimidating a victim or witness in the third degree: knowing another person possesses information relating to a criminal transaction, and other than in the course of that transaction or immediate flight from it, (1) wrongfully compelling or attempting to compel that person to refrain from communicating the information to any court, grand jury, prosecutor, police officer or peace officer by instilling fear the actor will cause physical injury to that person or another; or (2) intentionally damaging the property of that person or another to compel refraining from communicating, or on account of having communicated, such information to any court, grand jury, prosecutor, police officer or peace officer. Class E felony.",
    practiceNotes:
      "Unlike PEN 215.11, no pending proceeding or witness status is needed -- possessing information about a criminal transaction is enough -- but conduct during the transaction or immediate flight is expressly excluded. Subdivision 2 property damage needs no fear element.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.15",
    practice: ["criminal"],
  },
  {
    id: "pen-215-16",
    lawId: "PEN",
    section: "215.16",
    title: "Intimidating a victim or witness in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Intimidating a victim or witness in the second degree: other than in the course of the criminal transaction or immediate flight from it, (1) intentionally causing physical injury to another person to obstruct, delay, prevent or impede communication of information relating to a criminal transaction to any court, grand jury, prosecutor, police officer or peace officer, or to compel that person or another to swear falsely; (2) intentionally causing physical injury to another person on account of that person or another having communicated such information; or (3) recklessly causing physical injury to another person by intentionally damaging property, to obstruct communication or on account of a communication. Class D felony.",
    practiceNotes:
      "Subdivision 3 is the odd one out: recklessness as to the injury suffices when it flows from intentional property damage. Subdivisions 1 and 2 require intentional injury, mirroring PEN 215.12 but keyed to communication of information rather than testimony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.16",
    practice: ["criminal"],
  },
  {
    id: "pen-215-17",
    lawId: "PEN",
    section: "215.17",
    title: "Intimidating a victim or witness in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Intimidating a victim or witness in the first degree: other than in the course of the criminal transaction or immediate flight from it, (1) intentionally causing serious physical injury to another person to obstruct, delay, prevent or impede communication of information relating to a criminal transaction to any court, grand jury, prosecutor, police officer or peace officer, or to compel that person or another to swear falsely; or (2) intentionally causing serious physical injury to another person on account of that person or another having communicated such information. Class B felony.",
    practiceNotes:
      "Top intimidation grade; no reckless-property-damage prong as in PEN 215.16(3) -- serious physical injury must be intentional. Compare PEN 215.13, the testimony-keyed counterpart at the same class B grade.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.17",
    practice: ["criminal"],
  },
  {
    id: "pen-215-19",
    lawId: "PEN",
    section: "215.19",
    title: "Bribing a juror",
    chapter: "Penal Law",
    blackletter:
      "Bribing a juror: conferring, offering or agreeing to confer any benefit on a juror on an agreement or understanding that the juror's vote, opinion, judgment, decision or other action as a juror will thereby be influenced. Class D felony.",
    practiceNotes:
      "No payment need be accepted and no verdict need change; the offer on the stated understanding completes it. Compare PEN 215.22 (rewarding a juror after service) and PEN 215.25 (unauthorized communication with a juror), both misdemeanors.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.19",
    practice: ["criminal"],
  },
  {
    id: "pen-215-20",
    lawId: "PEN",
    section: "215.20",
    title: "Bribe receiving by a juror",
    chapter: "Penal Law",
    blackletter:
      "Bribe receiving by a juror: a juror solicits, accepts or agrees to accept any benefit from another person on an agreement or understanding that his vote, opinion, judgment, decision or other action as a juror will thereby be influenced. Class D felony.",
    practiceNotes:
      "Mirror of PEN 215.19 from the juror's side; solicitation alone suffices. Selling information about a pending case before discharge is the lesser PEN 215.28 misconduct offense, not this section, absent the influence understanding.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.20",
    practice: ["criminal"],
  },  {
    id: "pen-215-22",
    lawId: "PEN",
    section: "215.22",
    title: "Providing a juror with a gratuity",
    chapter: "Penal Law",
    blackletter:
      "Providing a juror with a gratuity: a person who was a party in a concluded civil or criminal action or proceeding, or a person with regard to whom a grand jury has taken action under CPL 190.60 (or someone acting on behalf of such a party or person), directly or indirectly confers, offers to confer or agrees to confer any benefit on a person he or she knows has served as a juror in that action or proceeding or on that grand jury, with intent to reward that person for the service. Class A misdemeanor.",
    practiceNotes:
      "Post-service reward, not pre-verdict influence -- that is PEN 215.19/215.20. Knowledge that the recipient served as juror in the actor's own concluded case or grand jury, plus intent to reward the service, are the contested elements.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.22",
    practice: ["criminal"],
  },
  {
    id: "pen-215-23",
    lawId: "PEN",
    section: "215.23",
    title: "Tampering with a juror in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with a juror in the second degree: prior to discharge of the jury, (1) conferring, or offering or agreeing to confer, any payment or benefit on a juror or on a third person acting on behalf of the juror, in consideration for the juror or third person supplying information in relation to an action or proceeding pending or about to be brought before the juror; or (2) acting on behalf of a juror, accepting or agreeing to accept any payment or benefit for oneself or for the juror in consideration for supplying such information prior to discharge. Class B misdemeanor.",
    practiceNotes:
      "Buying or selling juror information before discharge; no intent to influence the outcome need be shown. Compare PEN 215.25 (unauthorized communication with intent to influence) and PEN 215.28 (the juror's own sale of information, only a violation).",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.23",
    practice: ["criminal"],
  },
  {
    id: "pen-215-25",
    lawId: "PEN",
    section: "215.25",
    title: "Tampering with a juror in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Tampering with a juror in the first degree: with intent to influence the outcome of an action or proceeding, communicating with a juror in that action or proceeding, except as authorized by law. Class A misdemeanor.",
    practiceNotes:
      "Communication plus intent to influence the outcome; no benefit, payment or threat is required, which separates it from PEN 215.19 bribery and PEN 215.23 information-buying. Lawful authorization is a complete answer.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.25",
    practice: ["criminal"],
  },
  {
    id: "pen-215-28",
    lawId: "PEN",
    section: "215.28",
    title: "Misconduct by a juror in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Misconduct by a juror in the second degree: in relation to an action or proceeding pending or about to be brought before him and prior to discharge, a juror accepts or agrees to accept any payment or benefit for himself or for a third person in consideration for supplying any information concerning the action or proceeding. Violation.",
    practiceNotes:
      "The juror's side of the PEN 215.23 information sale, graded only a violation -- the lowest grade in Article 215. Selling a vote instead is PEN 215.20 (class D felony) or PEN 215.30.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.28",
    practice: ["criminal"],
  },
  {
    id: "pen-215-30",
    lawId: "PEN",
    section: "215.30",
    title: "Misconduct by a juror in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Misconduct by a juror in the first degree: a juror, in relation to an action or proceeding pending or about to be brought before him, agrees to give a vote, opinion, judgment, decision or report for or against any party to the action or proceeding. Class A misdemeanor.",
    practiceNotes:
      "A bare agreement to vote a particular way completes it; no benefit need be offered or accepted. With a benefit on an influence understanding it becomes PEN 215.20 bribe receiving, a class D felony.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.30",
    practice: ["criminal"],
  },
  {
    id: "pen-215-35",
    lawId: "PEN",
    section: "215.35",
    title: "Tampering with physical evidence; definitions of terms",
    chapter: "Penal Law",
    blackletter:
      "Tampering with physical evidence; definitions of terms, applicable to PEN 215.40: (1) physical evidence means any article, object, document, record or other thing of physical substance which is or is about to be produced or used as evidence in an official proceeding; (2) official proceeding means any action or proceeding conducted by or before a legally constituted judicial, legislative, administrative or other governmental agency or official, in which evidence may properly be received.",
    practiceNotes:
      "Definition-only section feeding PEN 215.40. The is-or-is-about-to-be-produced limit and the official-proceeding requirement are where 215.40 charges are fought; purely private disputes fall outside both definitions.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.35",
    practice: ["criminal"],
  },
  {
    id: "pen-215-45",
    lawId: "PEN",
    section: "215.45",
    title: "Compounding a crime",
    chapter: "Penal Law",
    blackletter:
      "Compounding a crime: (a) soliciting, accepting or agreeing to accept any benefit on an agreement or understanding that the actor will refrain from initiating a prosecution for a crime; or (b) conferring, or offering or agreeing to confer, any benefit on another person on an agreement or understanding that the other person will refrain from initiating a prosecution for a crime. Affirmative defense: the benefit did not exceed an amount the defendant reasonably believed due as restitution or indemnification for harm caused by the crime. Class A misdemeanor.",
    practiceNotes:
      "Both sides of the hush-money bargain are covered. The restitution affirmative defense protects genuine settlements up to a reasonably believed amount due; anything above that, or tied to silence rather than repayment, loses the defense.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.45",
    practice: ["criminal"],
  },
  {
    id: "pen-215-52",
    lawId: "PEN",
    section: "215.52",
    title: "Aggravated criminal contempt",
    chapter: "Penal Law",
    blackletter:
      "Aggravated criminal contempt: (1) in violation of a duly served order of protection, or one the defendant has actual knowledge of because present in court when it was issued, or an order of protection issued by a court of competent jurisdiction in another state, territorial or tribal jurisdiction, intentionally or recklessly causing physical injury or serious physical injury to a person for whose protection the order was issued; (2) committing criminal contempt in the first degree under PEN 215.51(b) or (d) after a prior aggravated criminal contempt conviction; or (3) committing criminal contempt in the first degree under PEN 215.51(b)(i), (ii), (iii), (v) or (vi) or 215.51(c) after a prior first-degree criminal contempt conviction under 215.51(b), (c) or (d) within the preceding five years. Class D felony.",
    practiceNotes:
      "Top contempt grade, built on pre-existing PEN 215.50/215.51. Subdivision 1 needs injury plus a qualifying order and service or actual knowledge; subdivisions 2 and 3 are pure recidivist elevators keyed to specific 215.51 paragraphs.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.52",
    practice: ["criminal"],
  },
  {
    id: "pen-215-54",
    lawId: "PEN",
    section: "215.54",
    title: "Criminal contempt; prosecution and punishment",
    chapter: "Penal Law",
    blackletter:
      "Criminal contempt; prosecution and punishment: adjudication for criminal contempt under Judiciary Law 750(A) does not bar a prosecution for criminal contempt under PEN 215.50 based on the same conduct, but on conviction under 215.50 the court in sentencing must take the previous punishment into consideration.",
    practiceNotes:
      "No double-jeopardy-style bar between Judiciary Law summary contempt and a PEN 215.50 prosecution for the same conduct; the protection is at sentencing, where prior punishment must be considered.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.54",
    practice: ["criminal"],
  },
  {
    id: "pen-215-55",
    lawId: "PEN",
    section: "215.55",
    title: "Bail jumping in the third degree",
    chapter: "Penal Law",
    blackletter:
      "Bail jumping in the third degree: released from custody or allowed to remain at liberty by court order, on bail or on own recognizance, on condition of subsequently appearing personally in connection with a criminal action or proceeding, and not appearing personally on the required date or voluntarily within thirty days thereafter. Class A misdemeanor.",
    practiceNotes:
      "Base bail-jumping grade for any criminal action or proceeding. The thirty-day voluntary-appearance window is an element, not a grace defense -- appearance within it defeats the charge.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.55",
    practice: ["criminal"],
  },
  {
    id: "pen-215-56",
    lawId: "PEN",
    section: "215.56",
    title: "Bail jumping in the second degree",
    chapter: "Penal Law",
    blackletter:
      "Bail jumping in the second degree: released from custody or allowed to remain at liberty by court order, on bail or on own recognizance, on condition of subsequently appearing personally in connection with a charge of committing a felony, and not appearing personally on the required date or voluntarily within thirty days thereafter. Class E felony.",
    practiceNotes:
      "Elevated over PEN 215.55 solely by the pending charge being a felony; the thirty-day voluntary-appearance window applies the same way. An indictment charging a class A or B felony moves it to PEN 215.57.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.56",
    practice: ["criminal"],
  },
  {
    id: "pen-215-57",
    lawId: "PEN",
    section: "215.57",
    title: "Bail jumping in the first degree",
    chapter: "Penal Law",
    blackletter:
      "Bail jumping in the first degree: released from custody or allowed to remain at liberty by court order, on bail or on own recognizance, on condition of subsequently appearing personally in connection with an indictment pending against him charging a class A or class B felony, and not appearing personally on the required date or voluntarily within thirty days thereafter. Class D felony.",
    practiceNotes:
      "Top bail-jumping grade; it requires both an indictment and a class A or B felony charge in it. A felony complaint without indictment, or a class C-or-lower indictment, stays at PEN 215.56.",
    officialUrl: "https://www.nysenate.gov/legislation/laws/PEN/215.57",
    practice: ["criminal"],
  },
];


export const CASES: CaseDoc[] = [
  {
    id: "eschbach",
    name: "Eschbach v. Eschbach",
    bluebook: "Eschbach v. Eschbach, 56 N.Y.2d 167 (1982)",
    court: "N.Y. Court of Appeals",
    year: 1982,
    holding:
      "Best-interest custody determinations consider the child's needs, the home environment, parental guidance, financial status, each parent's relative fitness, and the effect of a change. Stability and the quality of the home are weighty; sibling unity is a factor. Appellate courts give great deference to the trial court's unique opportunity to observe the parties.",
    officialUrl: "https://www.courtlistener.com/?q=Eschbach+v.+Eschbach+56+NY2d+167",
    statutes: ["drl-70", "drl-240"],
    practice: ["family"],
  },
  {
    id: "tropea",
    name: "Matter of Tropea v. Tropea",
    bluebook: "Matter of Tropea v. Tropea, 87 N.Y.2d 727 (1996)",
    court: "N.Y. Court of Appeals",
    year: 1996,
    holding:
      "Relocation petitions are decided by a true best-interest inquiry. There is no formulaic 'exceptional circumstances' threshold. Courts weigh the reasons for the move, the effect on the child's relationship with the noncustodial parent, the quality of the relationships, the feasibility of preserving contact, and the child's needs.",
    officialUrl: "https://www.courtlistener.com/?q=Tropea+v+Tropea+87+NY2d+727",
    statutes: ["drl-70", "drl-240"],
    practice: ["family"],
  },
  {
    id: "friederwitzer",
    name: "Friederwitzer v. Friederwitzer",
    bluebook: "Friederwitzer v. Friederwitzer, 55 N.Y.2d 89 (1982)",
    court: "N.Y. Court of Appeals",
    year: 1982,
    holding:
      "A prior custody award, even one based on a stipulation, may be modified upon a showing of a change in circumstances such that modification is in the child's best interests. The existence of a prior agreement is a weighty but not conclusive factor.",
    officialUrl: "https://www.courtlistener.com/?q=Friederwitzer+v+Friederwitzer+55+NY2d+89",
    statutes: ["drl-70", "drl-240"],
    practice: ["family"],
  },
  {
    id: "bennett-jeffreys",
    name: "Matter of Bennett v. Jeffreys",
    bluebook: "Matter of Bennett v. Jeffreys, 40 N.Y.2d 543 (1976)",
    court: "N.Y. Court of Appeals",
    year: 1976,
    holding:
      "A parent has a superior right to custody of a child as against a nonparent, unless extraordinary circumstances (surrender, abandonment, unfitness, persistent neglect, or other extraordinary circumstances) exist. Only then does the court reach a best-interest analysis as between parent and nonparent.",
    officialUrl: "https://www.courtlistener.com/?q=Bennett+v+Jeffreys+40+NY2d+543",
    statutes: ["drl-70", "fca-651"],
    practice: ["family"],
  },
  {
    id: "holterman",
    name: "Holterman v. Holterman",
    bluebook: "Holterman v. Holterman, 3 N.Y.3d 1 (2004)",
    court: "N.Y. Court of Appeals",
    year: 2004,
    holding:
      "Interprets CSSA application, including how enhanced-earning-capacity awards interact with child support. CSSA is mandatory; deviations require the statutory recitals.",
    officialUrl: "https://www.courtlistener.com/?q=Holterman+v+Holterman+3+NY3d+1",
    statutes: ["drl-240"],
    practice: ["family"],
  },
  {
    id: "wood-lucy",
    name: "Wood v. Lucy, Lady Duff-Gordon",
    bluebook: "Wood v. Lucy, Lady Duff-Gordon, 222 N.Y. 88 (1917)",
    court: "N.Y. Court of Appeals",
    year: 1917,
    holding:
      "A promise may be implied to use reasonable efforts where that implication is necessary to give the transaction the business efficacy the parties intended. Exclusive-agency arrangements carry an implied obligation to use reasonable efforts.",
    officialUrl: "https://www.courtlistener.com/?q=Wood+v+Lucy+Lady+Duff-Gordon+222+NY+88",
    statutes: ["gol-5-701"],
    practice: ["contracts"],
  },
  {
    id: "www-assoc",
    name: "W.W.W. Associates, Inc. v. Giancontieri",
    bluebook: "W.W.W. Associates, Inc. v. Giancontieri, 77 N.Y.2d 157 (1990)",
    court: "N.Y. Court of Appeals",
    year: 1990,
    holding:
      "When a contract is complete, clear and unambiguous on its face, it must be enforced according to its terms. Extrinsic evidence is not admissible to create an ambiguity. This is the cornerstone of NY merger-clause drafting.",
    officialUrl: "https://www.courtlistener.com/?q=WWW+Associates+Giancontieri+77+NY2d+157",
    statutes: ["gol-15-301"],
    practice: ["contracts"],
  },
  {
    id: "greenfield",
    name: "Greenfield v. Philles Records, Inc.",
    bluebook: "Greenfield v. Philles Records, Inc., 98 N.Y.2d 562 (2002)",
    court: "N.Y. Court of Appeals",
    year: 2002,
    holding:
      "A written agreement that is complete, clear and unambiguous must be enforced according to the plain meaning of its terms. Courts may not add or excise terms under the guise of interpretation.",
    officialUrl: "https://www.courtlistener.com/?q=Greenfield+v+Philles+Records+98+NY2d+562",
    statutes: ["gol-15-301"],
    practice: ["contracts"],
  },
  {
    id: "vermont-teddy",
    name: "Vermont Teddy Bear Co. v. 538 Madison Realty Co.",
    bluebook: "Vermont Teddy Bear Co. v. 538 Madison Realty Co., 1 N.Y.3d 470 (2004)",
    court: "N.Y. Court of Appeals",
    year: 2004,
    holding:
      "Courts will not rewrite a clear lease allocation of repair and casualty risk. Parties to a commercial lease are free to allocate risk as they see fit; the court enforces the bargain.",
    officialUrl: "https://www.courtlistener.com/?q=Vermont+Teddy+Bear+538+Madison+1+NY3d+470",
    statutes: ["rpl-231"],
    practice: ["contracts", "real-property"],
  },
  {
    id: "redbridge",
    name: "159 MP Corp. v. Redbridge Bedford, LLC",
    bluebook: "159 MP Corp. v. Redbridge Bedford, LLC, 33 N.Y.3d 353 (2019)",
    court: "N.Y. Court of Appeals",
    year: 2019,
    holding:
      "Freedom of contract is a deeply rooted NY public policy. A commercial tenant's contractual waiver of the right to declare a Yellowstone-style declaratory judgment was enforceable. Sophisticated parties may bargain away even valuable litigation rights if the waiver is clear.",
    officialUrl: "https://www.courtlistener.com/?q=159+MP+Corp+Redbridge+Bedford+33+NY3d+353",
    statutes: ["gol-5-1401"],
    practice: ["contracts", "real-property"],
  },
  {
    id: "hooper",
    name: "Hooper Associates, Ltd. v. AGS Computers, Inc.",
    bluebook: "Hooper Associates, Ltd. v. AGS Computers, Inc., 74 N.Y.2d 487 (1989)",
    court: "N.Y. Court of Appeals",
    year: 1989,
    holding:
      "A promise to indemnify for attorneys' fees must be unmistakably clear. NY will not infer a fee-shifting indemnity from general language.",
    officialUrl: "https://www.courtlistener.com/?q=Hooper+Associates+AGS+Computers+74+NY2d+487",
    statutes: ["gol-5-1103"],
    practice: ["contracts", "civil"],
  },
  {
    id: "bdo-seidman",
    name: "BDO Seidman v. Hirshberg",
    bluebook: "BDO Seidman v. Hirshberg, 93 N.Y.2d 382 (1999)",
    court: "N.Y. Court of Appeals",
    year: 1999,
    holding:
      "A non-compete is enforceable only to the extent it is reasonable in time, geography and scope, necessary to protect a legitimate interest (trade secrets, confidential information, or goodwill with clients the employee independently serviced), not harmful to the public, and not unduly burdensome. Overbreadth is partially enforceable (blue-pencil in equity) rather than void in toto in the employee context under this doctrine.",
    officialUrl: "https://www.courtlistener.com/?q=BDO+Seidman+v+Hirshberg+93+NY2d+382",
    statutes: ["lab-190"],
    practice: ["employment", "contracts"],
  },
  {
    id: "maxton",
    name: "Maxton Builders, Inc. v. Lo Galbo",
    bluebook: "Maxton Builders, Inc. v. Lo Galbo, 68 N.Y.2d 373 (1986)",
    court: "N.Y. Court of Appeals",
    year: 1986,
    holding:
      "Down-payment forfeiture clauses in real-estate contracts are generally enforceable as liquidated damages where the deposit is 10% or less, absent unconscionability. Draft the liquidated-damages clause as the exclusive remedy if that is the bargain.",
    officialUrl: "https://www.courtlistener.com/?q=Maxton+Builders+Lo+Galbo+68+NY2d+373",
    statutes: ["gol-5-701"],
    practice: ["contracts", "real-property"],
  },
  {
    id: "rose-spa",
    name: "Rose v. Spa Realty Associates",
    bluebook: "Rose v. Spa Realty Associates, 42 N.Y.2d 338 (1977)",
    court: "N.Y. Court of Appeals",
    year: 1977,
    holding:
      "A no-oral-modification clause can be overcome by partial performance that is unequivocally referable to the alleged oral modification, or by estoppel. Drafting should require that any waiver be in a signed writing and that course of performance not constitute waiver.",
    officialUrl: "https://www.courtlistener.com/?q=Rose+v+Spa+Realty+Associates+42+NY2d+338",
    statutes: ["gol-15-301"],
    practice: ["contracts"],
  },
  {
    id: "people-goetz",
    name: "People v. Goetz",
    bluebook: "People v. Goetz, 68 N.Y.2d 96 (1986)",
    court: "N.Y. Court of Appeals",
    year: 1986,
    holding:
      "Justification (PL 35.15) uses a hybrid objective-subjective standard: the defendant must actually believe deadly force is necessary, and that belief must be reasonable in light of the circumstances as the defendant perceived them.",
    officialUrl: "https://www.courtlistener.com/?q=People+v+Goetz+68+NY2d+96",
    statutes: ["pl-15-05"],
    practice: ["criminal"],
  },
  {
    id: "people-bay",
    name: "People v. Bay",
    bluebook: "People v. Bay, 41 N.Y.3d 200 (2023)",
    court: "N.Y. Court of Appeals",
    year: 2023,
    holding:
      "The People's certificate of compliance under CPL Art. 245 must be filed in good faith after exercising due diligence. An invalid COC does not stop the 30.30 clock. Discovery readiness is now a speedy-trial fact.",
    officialUrl: "https://www.courtlistener.com/?q=People+v+Bay+41+NY3d+200",
    statutes: ["cpl-30-30", "cpl-245-20"],
    practice: ["criminal"],
  },
  {
    id: "mapp-ohio",
    name: "Mapp v. Ohio",
    bluebook: "Mapp v. Ohio, 367 U.S. 643 (1961)",
    court: "U.S. Supreme Court",
    year: 1961,
    holding:
      "The exclusionary rule applies to the states through the Fourteenth Amendment. Evidence obtained by an unconstitutional search and seizure is inadmissible in state criminal proceedings.",
    officialUrl: "https://www.courtlistener.com/?q=Mapp+v+Ohio+367+US+643",
    statutes: ["cpl-710-20"],
    practice: ["criminal"],
  },
  {
    id: "miranda-arizona",
    name: "Miranda v. Arizona",
    bluebook: "Miranda v. Arizona, 384 U.S. 436 (1966)",
    court: "U.S. Supreme Court",
    year: 1966,
    holding:
      "Statements obtained during custodial interrogation are inadmissible unless the defendant was first advised of the right to remain silent and to counsel, and knowingly, intelligently, and voluntarily waived those rights.",
    officialUrl: "https://www.courtlistener.com/?q=Miranda+v+Arizona+384+US+436",
    statutes: ["cpl-710-20"],
    practice: ["criminal"],
  },
  {
    id: "terry-ohio",
    name: "Terry v. Ohio",
    bluebook: "Terry v. Ohio, 392 U.S. 1 (1968)",
    court: "U.S. Supreme Court",
    year: 1968,
    holding:
      "A brief investigatory stop requires reasonable suspicion supported by specific, articulable facts that criminal activity is afoot. A limited frisk for weapons requires a reasonable belief that the person is armed and dangerous.",
    officialUrl: "https://www.courtlistener.com/?q=Terry+v+Ohio+392+US+1",
    statutes: ["cpl-710-20", "cpl-140-20"],
    practice: ["criminal"],
  },
  {
    id: "dunaway-ny",
    name: "Dunaway v. New York",
    bluebook: "Dunaway v. New York, 442 U.S. 200 (1979)",
    court: "U.S. Supreme Court",
    year: 1979,
    holding:
      "Taking a suspect into custody and transporting him to the stationhouse for interrogation on less than probable cause violates the Fourth Amendment. Statements obtained as a result are subject to suppression.",
    officialUrl: "https://www.courtlistener.com/?q=Dunaway+v+New+York+442+US+200",
    statutes: ["cpl-710-20", "cpl-140-20"],
    practice: ["criminal"],
  },
  {
    id: "wong-sun",
    name: "Wong Sun v. United States",
    bluebook: "Wong Sun v. United States, 371 U.S. 471 (1963)",
    court: "U.S. Supreme Court",
    year: 1963,
    holding:
      "Evidence derived from an unlawful search or arrest is subject to suppression as fruit of the poisonous tree unless the connection has become so attenuated as to dissipate the taint.",
    officialUrl: "https://www.courtlistener.com/?q=Wong+Sun+v+United+States+371+US+471",
    statutes: ["cpl-710-20"],
    practice: ["criminal"],
  },
  {
    id: "brady-maryland",
    name: "Brady v. Maryland",
    bluebook: "Brady v. Maryland, 373 U.S. 83 (1963)",
    court: "U.S. Supreme Court",
    year: 1963,
    holding:
      "Suppression by the prosecution of evidence favorable to the accused violates due process when the evidence is material to guilt or punishment, irrespective of the prosecution's good or bad faith.",
    officialUrl: "https://www.courtlistener.com/?q=Brady+v+Maryland+373+US+83",
    statutes: ["cpl-245-20"],
    practice: ["criminal"],
  },
  {
    id: "batson-kentucky",
    name: "Batson v. Kentucky",
    bluebook: "Batson v. Kentucky, 476 U.S. 79 (1986)",
    court: "U.S. Supreme Court",
    year: 1986,
    holding:
      "A prosecutor's use of peremptory challenges to exclude jurors on the basis of race violates the Equal Protection Clause. The defendant must establish a prima facie case of discrimination; the prosecutor must then offer a race-neutral explanation.",
    officialUrl: "https://www.courtlistener.com/?q=Batson+v+Kentucky+476+US+79",
    statutes: [],
    practice: ["criminal"],
  },
  {
    id: "crawford-washington",
    name: "Crawford v. Washington",
    bluebook: "Crawford v. Washington, 541 U.S. 36 (2004)",
    court: "U.S. Supreme Court",
    year: 2004,
    holding:
      "The Confrontation Clause bars admission of out-of-court testimonial statements unless the declarant is unavailable and the defendant had a prior opportunity for cross-examination.",
    officialUrl: "https://www.courtlistener.com/?q=Crawford+v+Washington+541+US+36",
    statutes: [],
    practice: ["criminal"],
  },
  {
    id: "people-huntley",
    name: "People v. Huntley",
    bluebook: "People v. Huntley, 15 N.Y.2d 72 (1965)",
    court: "N.Y. Court of Appeals",
    year: 1965,
    holding:
      "A defendant is entitled to a pre-trial hearing on the voluntariness of statements attributed to him. The People bear the burden of showing beyond a reasonable doubt that the statement was voluntarily made. This is the state-law mechanism for challenging confessions and admissions in New York practice.",
    officialUrl: "https://www.courtlistener.com/?q=People+v+Huntley+15+NY2d+72",
    statutes: ["cpl-710-20"],
    practice: ["criminal"],
  },
];

export function statuteById(id: string) {
  return STATUTES.find((s) => s.id === id);
}

export function caseById(id: string) {
  return CASES.find((c) => c.id === id);
}

export function searchCorpus(q: string): { statutes: StatuteDoc[]; cases: CaseDoc[] } {
  const n = q.trim().toLowerCase();
  if (!n) return { statutes: STATUTES, cases: CASES };
  const hit = (s: string) => s.toLowerCase().includes(n);
  return {
    statutes: STATUTES.filter(
      (s) =>
        hit(s.section) ||
        hit(s.title) ||
        hit(s.chapter) ||
        hit(s.blackletter) ||
        hit(s.lawId) ||
        hit(s.id),
    ),
    cases: CASES.filter(
      (c) =>
        hit(c.name) ||
        hit(c.bluebook) ||
        hit(c.holding) ||
        hit(c.court) ||
        c.statutes.some((id) => hit(id)),
    ),
  };
}

function statuteCitation(s: StatuteDoc): Citation {
  return {
    id: s.id,
    kind: "statute",
    bluebook: `${s.chapter} § ${s.section}`,
    url: s.officialUrl,
    verified: true,
    source: "corpus",
    holding: s.blackletter,
  };
}

function caseCitation(c: CaseDoc): Citation {
  return {
    id: c.id,
    kind: "case",
    bluebook: c.bluebook,
    court: c.court,
    year: c.year,
    url: c.officialUrl,
    verified: true,
    source: "corpus",
    holding: c.holding,
  };
}

export function citationsForPractice(practice: string): Citation[] {
  return [
    ...STATUTES.filter((s) => s.practice.includes(practice as never)).map(statuteCitation),
    ...CASES.filter((c) => c.practice.includes(practice as never)).map(caseCitation),
  ];
}

/**
 * Provenance for a template's wired-in authority: the exact required statutes
 * and cases the instrument skeleton cites, as verified-bank citations. Used
 * when a draft is produced offline so the work product records its sources.
 */
export function corpusCitationsForTemplate(tmpl: ContractTemplate): Citation[] {
  return [
    ...tmpl.requiredStatutes
      .map((id) => statuteById(id))
      .filter((s): s is StatuteDoc => Boolean(s))
      .map(statuteCitation),
    ...tmpl.requiredCases
      .map((id) => caseById(id))
      .filter((c): c is CaseDoc => Boolean(c))
      .map(caseCitation),
  ];
}

export const CRIMINAL_STATUTES = STATUTES.filter((s) => s.practice.includes("criminal"));
export const CRIMINAL_CASES = CASES.filter((c) => c.practice.includes("criminal"));

function uniqueById<T extends { id: string }>(items: T[]): T[] {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}

function ancillaryPractices(context: string): Set<string> {
  const n = context.toLowerCase();
  const practices = new Set<string>();
  if (/\b(cplr|cvp|habeas|writ|article\s+70)\b/.test(n)) practices.add("civil");
  if (/\b(drl|fca|family court|custody|visitation|order of protection)\b/.test(n)) practices.add("family");
  return practices;
}

export function searchCriminalCenteredCorpus(q: string): { statutes: StatuteDoc[]; cases: CaseDoc[] } {
  const n = q.trim().toLowerCase();
  if (!n) return { statutes: CRIMINAL_STATUTES, cases: CRIMINAL_CASES };
  const terms = n.split(/[^a-z0-9.]+/).filter((term) => term.length >= 3);
  const hit = (value: string) => terms.some((term) => value.toLowerCase().includes(term));
  return {
    statutes: uniqueById([
      ...CRIMINAL_STATUTES.filter(
        (statute) =>
          hit(statute.id) ||
          hit(statute.title) ||
          hit(statute.chapter) ||
          hit(statute.section) ||
          hit(statute.blackletter) ||
          hit(statute.lawId),
      ),
      ...STATUTES.filter(
        (statute) =>
          !statute.practice.includes("criminal") &&
          (hit(statute.id) ||
            hit(statute.title) ||
            hit(statute.chapter) ||
            hit(statute.section) ||
            hit(statute.blackletter) ||
            hit(statute.lawId)),
      ),
    ]),
    cases: uniqueById([
      ...CRIMINAL_CASES.filter(
        (opinion) =>
          hit(opinion.id) ||
          hit(opinion.name) ||
          hit(opinion.bluebook) ||
          hit(opinion.holding),
      ),
      ...CASES.filter(
        (opinion) =>
          !opinion.practice.includes("criminal") &&
          (hit(opinion.id) ||
            hit(opinion.name) ||
            hit(opinion.bluebook) ||
            hit(opinion.holding)),
      ),
    ]),
  };
}

export function corpusPromptBlock(context = ""): string {
  const ancillary = ancillaryPractices(context);
  const statutes = uniqueById([
    ...CRIMINAL_STATUTES,
    ...STATUTES.filter((s) => s.practice.some((practice) => ancillary.has(practice))),
  ]);
  const cases = uniqueById([
    ...CRIMINAL_CASES,
    ...CASES.filter((c) => c.practice.some((practice) => ancillary.has(practice))),
  ]);
  const statuteLines = statutes.map(
    (s) =>
      `- ${s.chapter} § ${s.section} (${s.id}): ${s.title}. ${s.blackletter} Source: ${s.officialUrl}`,
  ).join("\n");
  const caseLines = cases.map(
    (c) => `- ${c.bluebook} — ${c.holding} Source: ${c.officialUrl}`,
  ).join("\n");
  return `VERIFIED NEW YORK CRIMINAL-CENTERED AUTHORITY BANK (criminal authority first; intersecting authority included only when the matter context calls for it; cite ONLY these plus any verified live hits provided):\n\nSTATUTES:\n${statuteLines}\n\nCASES:\n${caseLines}`;
}
