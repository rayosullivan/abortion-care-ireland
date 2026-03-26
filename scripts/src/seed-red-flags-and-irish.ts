import { db } from "@workspace/db";
import { redFlagPathways, faqs, topics } from "@workspace/db";

export async function seedRedFlagPathways() {
  console.log("Seeding red flag pathways...");

  await db.delete(redFlagPathways);

  await db.insert(redFlagPathways).values([
    {
      symptomKey: "soaking_pads",
      urgencyLevel: "emergency",
      recommendedAction: "Call 999/112 immediately or go to your nearest Emergency Department. Soaking more than 2 thick pads per hour for 2+ consecutive hours indicates abnormally heavy bleeding.",
      callEmergencyServices: true,
      contactGpToday: false,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Post-abortion haemorrhage: >500ml blood loss or haemodynamic instability. IV access, FBC, crossmatch. Consider uterine atony, retained products, or cervical laceration.",
      displayOrder: 1,
      lang: "en",
    },
    {
      symptomKey: "severe_pain",
      urgencyLevel: "emergency",
      recommendedAction: "Call 999/112 or go to your nearest Emergency Department immediately. Severe pain not controlled by over-the-counter painkillers (ibuprofen/paracetamol) requires urgent assessment.",
      callEmergencyServices: true,
      contactGpToday: false,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Severe uncontrolled pain may indicate incomplete abortion, haematometra, uterine perforation (surgical), or ectopic pregnancy. Assess for peritoneal signs. Urgent pelvic USS.",
      displayOrder: 2,
      lang: "en",
    },
    {
      symptomKey: "shoulder_tip_pain",
      urgencyLevel: "emergency",
      recommendedAction: "Call 999/112 immediately. Pain at the tip of the shoulder (especially when lying down) combined with abdominal pain and/or bleeding may indicate internal bleeding from an ectopic pregnancy.",
      callEmergencyServices: true,
      contactGpToday: false,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Diaphragmatic irritation from intraperitoneal blood. Rule out ectopic pregnancy — urgent USS and quantitative beta-hCG. Surgical emergency.",
      displayOrder: 3,
      lang: "en",
    },
    {
      symptomKey: "dizzy_collapse",
      urgencyLevel: "emergency",
      recommendedAction: "Call 999/112 immediately. Collapse, loss of consciousness, or feeling like you are about to faint requires emergency medical response.",
      callEmergencyServices: true,
      contactGpToday: false,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Haemodynamic compromise: systolic BP <90mmHg or HR >100bpm post-procedure. Immediate resuscitation and surgical review required.",
      displayOrder: 4,
      lang: "en",
    },
    {
      symptomKey: "high_fever",
      urgencyLevel: "emergency",
      recommendedAction: "Call 999/112 or go to your nearest Emergency Department if fever is above 39°C with chills. Otherwise, contact your GP or clinic today. Fever of 38°C or above lasting more than 24 hours after an abortion may indicate infection.",
      callEmergencyServices: true,
      contactGpToday: true,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Post-abortion endometritis: fever >38°C >24h. WCC, CRP, high vaginal swab. Broad-spectrum antibiotics (metronidazole + doxycycline or co-amoxiclav). If septic (>39°C, rigors, tachycardia), admit for IV antibiotics.",
      displayOrder: 5,
      lang: "en",
    },
    {
      symptomKey: "thoughts_self_harm",
      urgencyLevel: "emergency",
      recommendedAction: "Please reach out for support immediately. Call Samaritans on 116 123 (free, 24/7) or text 'HELLO' to 50808. If you are in immediate danger, call 999/112.",
      callEmergencyServices: true,
      contactGpToday: true,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Mental health crisis after abortion. Immediate risk assessment required. Refer to crisis services or psychiatric team if high risk. Samaritans 116 123, Crisis Text Line 50808.",
      displayOrder: 6,
      lang: "en",
    },
    {
      symptomKey: "foul_discharge",
      urgencyLevel: "gp_urgent",
      recommendedAction: "Contact your GP or clinic today. An offensive or foul-smelling vaginal discharge after an abortion is a sign of possible infection requiring prompt antibiotic treatment.",
      callEmergencyServices: false,
      contactGpToday: true,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Offensive discharge indicates endometritis or retained products with superinfection. High vaginal swab, USS to exclude retained products. Empiric antibiotics pending results.",
      displayOrder: 7,
      lang: "en",
    },
    {
      symptomKey: "still_positive",
      urgencyLevel: "gp_urgent",
      recommendedAction: "Contact your GP or clinic today. If a pregnancy test is still clearly positive 3 weeks or more after a medical abortion, the abortion may not have been complete and you may need further treatment.",
      callEmergencyServices: false,
      contactGpToday: true,
      applicableProcedures: ["medical"],
      clinicalNoteEn: "Ongoing pregnancy or incomplete abortion. Quantitative beta-hCG and USS (transvaginal preferred). If ongoing pregnancy confirmed, arrange surgical management or repeat medical abortion. Rule out ectopic.",
      displayOrder: 8,
      lang: "en",
    },
    {
      symptomKey: "no_bleeding_expected",
      urgencyLevel: "gp_urgent",
      recommendedAction: "Contact your GP or clinic if you have had no bleeding within 48 hours of taking misoprostol. This may mean the medication did not work as expected.",
      callEmergencyServices: false,
      contactGpToday: true,
      applicableProcedures: ["medical"],
      clinicalNoteEn: "Misoprostol failure rate ~5%. Absence of bleeding may indicate treatment failure or incorrect timing. USS and beta-hCG to assess. Discuss surgical completion or repeat medical abortion.",
      displayOrder: 9,
      lang: "en",
    },
    {
      symptomKey: "heavy_bleeding_moderate",
      urgencyLevel: "gp_urgent",
      recommendedAction: "Contact your GP or clinic today if you are bleeding heavily (soaking 1 pad per hour or more) but less than 2 thick pads per hour. Monitor closely and seek emergency care if bleeding worsens.",
      callEmergencyServices: false,
      contactGpToday: true,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Moderate post-abortion bleeding: not meeting criteria for haemorrhage but warrants clinical review. Assess haemodynamic status, FBC. USS if retained products suspected.",
      displayOrder: 10,
      lang: "en",
    },
    {
      symptomKey: "emotional_distress",
      urgencyLevel: "gp_urgent",
      recommendedAction: "Contact your GP or a counsellor today if you are feeling very overwhelmed or struggling to cope emotionally. You can also call My Options on 1800 828 010 or Samaritans on 116 123.",
      callEmergencyServices: false,
      contactGpToday: true,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Post-abortion emotional distress is common. Screen for depression, anxiety, PTSD. Refer to counselling or mental health services as appropriate. Samaritans 116 123.",
      displayOrder: 11,
      lang: "en",
    },
    {
      symptomKey: "mild_cramping",
      urgencyLevel: "gp_routine",
      recommendedAction: "Mild cramping and bleeding similar to a heavy period is expected in the first 1–2 days after a medical abortion. Take ibuprofen or paracetamol as needed. Contact your GP if it worsens.",
      callEmergencyServices: false,
      contactGpToday: false,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Expected post-abortion uterine cramping. Normal physiological response to expulsion of products. Reassure if intensity consistent with early period-like pain.",
      displayOrder: 12,
      lang: "en",
    },
    {
      symptomKey: "nausea",
      urgencyLevel: "gp_routine",
      recommendedAction: "Nausea, vomiting, and diarrhoea are common in the first few hours after taking misoprostol. This usually settles on its own. Stay hydrated. Contact your GP if severe or prolonged.",
      callEmergencyServices: false,
      contactGpToday: false,
      applicableProcedures: ["medical"],
      clinicalNoteEn: "Prostaglandin side effects: nausea, vomiting, diarrhoea. Usually self-limiting within 4 hours. If severe vomiting within 30 minutes of sublingual misoprostol, efficacy may be reduced.",
      displayOrder: 13,
      lang: "en",
    },
    {
      symptomKey: "light_bleeding",
      urgencyLevel: "gp_routine",
      recommendedAction: "Light spotting for up to 4 weeks after an abortion is normal. Use pads rather than tampons for the first 2 weeks. Contact your GP if bleeding becomes heavier or you develop other symptoms.",
      callEmergencyServices: false,
      contactGpToday: false,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Light spotting (pinkish or brownish discharge) for up to 4 weeks is a normal finding post-abortion. No intervention required unless accompanied by pain, fever, or offensive discharge.",
      displayOrder: 14,
      lang: "en",
    },
    {
      symptomKey: "fatigue",
      urgencyLevel: "gp_routine",
      recommendedAction: "Feeling tired or drained is common after an abortion. Rest as much as possible and eat nutritious food. If fatigue is severe or persists more than a week, contact your GP.",
      callEmergencyServices: false,
      contactGpToday: false,
      applicableProcedures: ["medical", "surgical"],
      clinicalNoteEn: "Post-procedure fatigue is common, especially if significant blood loss occurred. Check FBC if symptomatic anaemia suspected. Iron supplementation if haemoglobin low.",
      displayOrder: 15,
      lang: "en",
    },
  ]);

  console.log("Red flag pathways seeded: 15 pathways");
}

export async function seedExtendedIrishFaqs() {
  console.log("Seeding extended Irish (ga) FAQs...");

  await db.insert(faqs).values([
    {
      question: "Cén fheidhm atá ag mífepristón agus mísoprostól?",
      answer: "Is druga é mífepristón a bhlocálann prógacastarón — hormón atá riachtanach chun an toircheas a choimeád beo. Tar éis 24–48 uair an chloig, glactar mísoprostól, a spreagann crapadh mhacna agus a bhaintear an toircheas. Is gnách go mbíonn fuiliú trom agus crampaí láidir ann laistigh de chúpla uair an chloig ó ghlacadh mísoprostól. Is thart ar 95% an ráta éifeachtachta le haghaidh toircheas faoi 9–10 seachtaine.",
      mode: "both" as const,
      category: "Procedure",
      lang: "ga",
    },
    {
      question: "Cad a tharlaíonn le linn ginmhilleadh mhachúil?",
      answer: "Tar éis mífepristón a ghlacadh, glactar mísoprostól 24–48 uair an chloig ina dhiaidh sin. Laistigh de 1–4 uair, tosaíonn fuiliú trom agus crampaí láidir — cosúil le míosta troma. Titeann an toircheas de ghnáth laistigh de 4–5 uair. Sna laethanta ina dhiaidh sin, leanfaidh fuiliú éadrom nó spotáil ar feadh 1–4 seachtaine. Cinnteoidh scrúdú leantach (tástáil toirchis ag 3 seachtaine) go bhfuil an ginmhilleadh iomlán.",
      mode: "patient" as const,
      category: "Procedure",
      lang: "ga",
    },
    {
      question: "Cé chomh fada is féidir fanacht le ginmhilleadh mhachúil in Éirinn?",
      answer: "Is gnách go mbíonn ginmhilleadh machúil ar fáil go dtí 9–10 seachtaine toirchis ag dochtúir teaghlaigh, agus go dtí 12 seachtaine i gclinicí áirithe nó in ospidéil. Is éagsúil a bhíonn an iarmhairt ag brath ar an soláthróir agus ar na cúinsí cliniciúla áirithe.",
      mode: "patient" as const,
      category: "Procedure",
      lang: "ga",
    },
    {
      question: "An bhfuil tástáil toirchis éigeantach roimh ghinmhilleadh?",
      answer: "Sea. Caithfear an toircheas a dheimhniú roimh aon chóir leighis. De ghnáth is éard a bhíonn i gceist leis sin tástáil toirchis fola nó fuail, agus d'fhéadfadh ultrafhuaim a bheith ann chun a sheiceáil go bhfuil an toircheas inútarach agus chun an aois a dheimhniú.",
      mode: "both" as const,
      category: "Access",
      lang: "ga",
    },
    {
      question: "Cé chomh fada is mairfidh an pian agus an fuiliú?",
      answer: "Bíonn crampaí láidre ann de ghnáth ar feadh 2–6 uair an chloig i ndiaidh mísoprostól. Is féidir ibuprofen (600mg gach 6–8 uair) nó paraicéatamól a ghlacadh chun cabhrú. Leanfaidh fuiliú éadrom nó spotáil ar feadh 1–4 seachtaine ina dhiaidh sin — tá sé seo gnáthach. Is gnách go dtiocfaidh an chéad mhí cailce ar ais laistigh de 4–6 seachtaine.",
      mode: "patient" as const,
      category: "Aftercare",
      lang: "ga",
    },
    {
      question: "Cad iad na conairí deimhniúcháin le haghaidh cliniceoirí in Éirinn?",
      answer: "Faoin Acht Sláinte (Rialáil Foirceannadh Toirchis) 2018, ní mór do lianna teaghlaigh agus cnáimhsigh a chlárú leis an HSE mar sholáthróirí seirbhísí ginmhillte agus comhairleach dheimhnithe a bheith i ndáil leo do chásanna tar éis 12 sheachtaine. Ní mór do sholáthróirí gur comhalta den ICGP nó den RCOG iad, agus traenáil chuí a bheith críochnaithe acu. Cuireann an RCPI traenáil agus tacaíocht ar fáil.",
      mode: "clinician" as const,
      category: "Legislation",
      lang: "ga",
    },
    {
      question: "Cad iad na himthosca dlí inar féidir ginmhilleadh tar éis 12 sheachtaine?",
      answer: "Faoi Acht 2018, is féidir ginmhilleadh tar éis 12 sheachtaine i gcásanna ina bhfuil: (1) Riocht marfach fíor ar an toircheas — deimhnithe ag beirt cliniceoirí cuí cáilithe; (2) Ainm-chlaonadh marfach den fhéatas (e.g. anencephaly) — deimhnithe ag beirt speisialtóirí; (3) Éigeandáil inar gá beatha na máthar a thabhairt slán. Ní bhaineann na teorainneacha seachtaine le éigeandálaí.",
      mode: "clinician" as const,
      category: "Legislation",
      lang: "ga",
    },
    {
      question: "Cad is ginmhilleadh máinliachta ann?",
      answer: "Is gnáss é ginmhilleadh máinliachta ina dtarraingítear an toircheas as an bhroinn trí aspóiriú (MVA nó EVA) nó trí dhilatáil agus éalú (D&E). Is gnách go mbíonn sé ar fáil idir 12 agus 24 seachtaine in Éirinn i gcásanna cuí dlí. Déantar faoi anestéise ginearálta nó háitiúil é de ghnáth.",
      mode: "both" as const,
      category: "Procedure",
      lang: "ga",
    },
    {
      question: "Cad é an tréimhse fanachta 3 lá in Éirinn?",
      answer: "Ní mór d'othair in Éirinn fanacht ar a laghad 3 lá idir dheimhniú an dhochtúra (ag an gcéad choinne) agus gnás an ghinmhillte féin. De ghnáth déantar an deimhniú ag an gcéad choinne agus tarlaíonn an ginmhilleadh 3 lá ina dhiaidh.",
      mode: "both" as const,
      category: "Legality",
      lang: "ga",
    },
    {
      question: "An féidir le cliniceoir ginmhilleadh a dhiúltú?",
      answer: "Sea — ceadaíonn Acht 2018 d'aon dochtúir nó altra diúltú páirt a ghlacadh ar bhonn coinsiasa. Mar sin féin, ní mór don soláthróir a dhiúltuíonn an t-othar a chur ar aghaidh chuig soláthróir eile nó eolas a thabhairt faoin gCoinne sin láithreach. In éigeandálaí ina bhfuil baol don bheatha, ní bhaineann an ceart coinsiasach.",
      mode: "clinician" as const,
      category: "Rights",
      lang: "ga",
    },
  ]);

  console.log("Extended Irish FAQs seeded: 10 new FAQs");
}

export async function seedExtendedIrishTopics() {
  console.log("Seeding extended Irish (ga) topics...");

  await db.insert(topics).values([
    {
      slug: "medical-abortion-ga",
      title: "Ginmhilleadh Machúil",
      summary: "Conas a oibríonn mífepristón agus mísoprostól, cad ba chóir a bheith ag súil leis, agus cúram ina dhiaidh sin.",
      content: "Baineann ginmhilleadh machúil úsáid as dhá druga: mífepristón agus mísoprostól. Glactar mífepristón ar dtús, ansin glactar mísoprostól 24–48 uair ina dhiaidh. Bíonn fuiliú agus crampaí ag an gcuid is mó d'othair laistigh de chúpla uair. Is thart ar 95–98% an ráta ratha le haghaidh toircheas faoi 10 seachtaine.",
      category: "Procedure",
      lang: "ga",
    },
    {
      slug: "aftercare-ga",
      title: "Cúram Iar-Ghinmhillte",
      summary: "Cad ba chóir a bheith ag súil leis tar éis ginmhillte, cathain ba chóir cúnamh a lorg, agus conas cúram a thabhairt duit féin.",
      content: "Tar éis ginmhillte, tá fuiliú agus crampaí gnáthach ar feadh roinnt laethanta. Glac pian-mharfaigh de réir mar is gá. Seachain tuáillí inmheánacha nó folcadh suan ar feadh 48 uair ar a laghad. Téigh ar ais chuig do sholáthróir má bhíonn ort buaireamh. Comharthaí rabhaidh: fuiliú an-trom, fiabhras os cionn 38°C, pian gan mhaolú.",
      category: "Aftercare",
      lang: "ga",
    },
    {
      slug: "clinician-certification-ga",
      title: "Deimhniúchán Cliniciora",
      summary: "Conas clárú mar sholáthróir seirbhísí ginmhillte, ceanglais oiliúna, agus ceart coinsiasach.",
      content: "Ní mór do lianna a theastaíonn uathu seirbhísí ginmhillte a sholáthar clárú leis an HSE. Ní mór dóibh traenáil chuí a bheith déanta acu agus teacht a bheith acu ar chomhairleach saineolach do chásanna casta. Cuireann an RCPI tacaíocht traenála ar fáil. Is féidir le cliniceoirí diúltú ar bhonn coinsiasa ach ní mór dóibh othair a chur ar aghaidh.",
      category: "Legislation",
      lang: "ga",
    },
    {
      slug: "contraception-after-abortion-ga",
      title: "Frithghiniúint Tar Éis Ginmhillte",
      summary: "Roghanna frithghiniúna a thosú go gairid tar éis ginmhillte chun toircheas éagobhsaí a sheachaint.",
      content: "Is féidir toircheas a tharlú arís chomh luath le 10–14 lá tar éis ginmhillte. Labhair le do sholáthróir leighis faoi roghanna frithghiniúna a oireann duit. I measc na roghanna coitianta tá: an piolla comhcheangailte, an snáithe IUS nó IUD, an prioc, nó modhanna eile. Cuireann soláthróirí My Options comhairle ar fáil.",
      category: "Aftercare",
      lang: "ga",
    },
  ]);

  console.log("Extended Irish topics seeded: 4 new topics");
}

async function run() {
  await seedRedFlagPathways();
  await seedExtendedIrishFaqs();
  await seedExtendedIrishTopics();
  console.log("All done.");
  process.exit(0);
}

// Only auto-run when executed directly, not when imported by another seed script
const isDirectRun = process.argv[1] &&
  (process.argv[1].endsWith("seed-red-flags-and-irish.ts") ||
   process.argv[1].endsWith("seed-red-flags-and-irish.js"));

if (isDirectRun) {
  run().catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
}
