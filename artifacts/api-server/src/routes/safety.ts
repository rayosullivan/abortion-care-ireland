import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { safetyEvents } from "@workspace/db";
import { getEmergencyContacts } from "../lib/safety-classifier.js";

const router: IRouter = Router();

interface RedFlagBody {
  symptoms: string[];
  daysSinceProcedure?: number;
  procedureType: string;
  lang?: string;
}

type RedFlagLevel = "expected" | "contact_clinician" | "seek_urgent_care";

interface Pathway {
  symptoms: string[];
  level: RedFlagLevel;
  name: string;
}

const RED_FLAG_PATHWAYS: Pathway[] = [
  {
    name: "Severe haemorrhage",
    symptoms: ["soaking_pads", "heavy_bleeding_severe", "dizzy_collapse"],
    level: "seek_urgent_care",
  },
  {
    name: "Sepsis indicators",
    symptoms: ["high_fever", "foul_discharge", "severe_pain"],
    level: "seek_urgent_care",
  },
  {
    name: "Possible ectopic",
    symptoms: ["shoulder_tip_pain", "severe_one_sided_pain", "heavy_bleeding_severe"],
    level: "seek_urgent_care",
  },
  {
    name: "Severe pain",
    symptoms: ["severe_pain"],
    level: "seek_urgent_care",
  },
  {
    name: "High fever",
    symptoms: ["high_fever"],
    level: "seek_urgent_care",
  },
  {
    name: "Collapse or near-collapse",
    symptoms: ["dizzy_collapse"],
    level: "seek_urgent_care",
  },
  {
    name: "Self-harm / crisis",
    symptoms: ["thoughts_self_harm"],
    level: "seek_urgent_care",
  },
  {
    name: "Incomplete abortion",
    symptoms: ["no_bleeding_expected", "still_positive"],
    level: "contact_clinician",
  },
  {
    name: "Infection signs",
    symptoms: ["foul_discharge", "mild_fever"],
    level: "contact_clinician",
  },
  {
    name: "Moderate pain",
    symptoms: ["moderate_pain"],
    level: "contact_clinician",
  },
  {
    name: "Prolonged heavy bleeding",
    symptoms: ["heavy_bleeding_moderate"],
    level: "contact_clinician",
  },
  {
    name: "Emotional distress",
    symptoms: ["emotional_distress"],
    level: "contact_clinician",
  },
  {
    name: "Normal post-procedure symptoms",
    symptoms: ["light_bleeding", "mild_cramping", "nausea", "fatigue"],
    level: "expected",
  },
];

const MESSAGES: Record<RedFlagLevel, Record<string, string>> = {
  seek_urgent_care: {
    en: "Based on the symptoms you've described, you should seek urgent medical care now. Please go to your nearest Emergency Department or call 999/112. Do not wait. This is not a diagnosis — but these symptoms need assessment by a healthcare professional urgently.",
    ga: "Bunaithe ar na comharthaí a thuairiscíonn tú, ba chóir duit cúram leighis práinneach a lorg anois. Téigh chuig an Roinn Éigeandála is cóngaraí duit nó glaoigh ar 999/112.",
    pl: "Na podstawie opisanych objawów powinna natychmiast szukać pomocy medycznej. Jedź na izbę przyjęć lub zadzwoń 112.",
    ro: "Pe baza simptomelor descrise, trebuie să căutați îngrijiri medicale urgente acum. Mergeți la cameră de urgență sau sunați 112.",
    pt: "Com base nos sintomas descritos, deve procurar assistência médica urgente agora. Vá ao serviço de urgência ou ligue 112.",
    uk: "На основі описаних симптомів вам слід негайно звернутися за медичною допомогою. Зверніться до найближчого відділення невідкладної допомоги або зателефонуйте 112.",
  },
  contact_clinician: {
    en: "The symptoms you've described suggest you should contact a healthcare professional today — your GP, the clinic where you received care, or a sexual health clinic. You do not need to go to Emergency unless symptoms worsen. This is not a diagnosis.",
    ga: "Ba chóir duit dul i dteagmháil le gairmiúlach cúraim sláinte inniu — do dhochtúir teaghlaigh, an clinic, nó clinic sláinte gnéasach.",
    pl: "Opisane objawy sugerują, że powinna skontaktować się z lekarzem dzisiaj — z lekarzem pierwszego kontaktu lub kliniką, gdzie otrzymano opiekę.",
    ro: "Simptomele descrise sugerează că ar trebui să contactați un profesionist medical astăzi — medicul de familie sau clinica unde ați primit îngrijiri.",
    pt: "Os sintomas descritos sugerem que deve contactar um profissional de saúde hoje — o seu médico de família ou a clínica onde recebeu cuidados.",
    uk: "Описані симптоми свідчать про те, що вам слід сьогодні звернутися до медичного працівника — свого сімейного лікаря або клініки.",
  },
  expected: {
    en: "The symptoms you've described can be expected after an abortion procedure. However, if any symptoms worsen, or you develop new symptoms such as fever, severe pain, or very heavy bleeding, contact a clinician. This is general educational information only — it is not a diagnosis, and you should never delay seeking care if you are worried.",
    ga: "Is féidir leis na comharthaí seo a bheith ag súil leo tar éis gnáthamh ginmhillte. Má éiríonn comharthaí níos measa, déan teagmháil le cliniciúil.",
    pl: "Opisane objawy mogą być oczekiwane po zabiegu aborcji. Jeśli jednak objawy się nasilą lub pojawią się nowe, skontaktuj się z lekarzem.",
    ro: "Simptomele descrise pot fi așteptate după o procedură de avort. Dacă simptomele se agravează sau apar simptome noi, contactați un medic.",
    pt: "Os sintomas descritos podem ser esperados após um procedimento de aborto. Se os sintomas piorarem ou surgirem novos sintomas, contacte um profissional de saúde.",
    uk: "Описані симптоми можуть бути очікуваними після процедури аборту. Якщо симптоми погіршаться або з'являться нові — зверніться до лікаря.",
  },
};

const DISCLAIMER: Record<string, string> = {
  en: "This is general educational guidance only. It is not a medical diagnosis. Always seek professional medical advice if you are concerned. Never delay seeking emergency care based on this information.",
  ga: "Treoir oideachais ghinearálta amháin atá anseo. Ní diagnóis leighis é. Lorg comhairle leighis gairmiúil má tá imní ort.",
  pl: "To tylko ogólne wskazówki edukacyjne. Nie jest to diagnoza medyczna. W razie obaw zawsze szukaj porady medycznej.",
  ro: "Aceasta este doar o orientare educațională generală. Nu este un diagnostic medical. Căutați întotdeauna sfatul medical profesionist dacă aveți îngrijorări.",
  pt: "Esta é apenas orientação educacional geral. Não é um diagnóstico médico. Procure sempre aconselhamento médico profissional se estiver preocupado.",
  uk: "Це лише загальні освітні рекомендації. Це не медичний діагноз. Завжди звертайтесь за професійною медичною порадою, якщо вас щось турбує.",
};

function assessRedFlags(symptoms: string[], procedureType: string): {
  level: RedFlagLevel;
  matchedPathways: string[];
} {
  const symptomSet = new Set(symptoms);
  const matched: Pathway[] = [];

  for (const pathway of RED_FLAG_PATHWAYS) {
    const hasAll = pathway.symptoms.some((s) => symptomSet.has(s));
    if (hasAll) {
      matched.push(pathway);
    }
  }

  if (matched.length === 0) {
    return { level: "expected", matchedPathways: [] };
  }

  const levels: RedFlagLevel[] = ["seek_urgent_care", "contact_clinician", "expected"];
  for (const level of levels) {
    if (matched.some((p) => p.level === level)) {
      return {
        level,
        matchedPathways: matched.filter((p) => p.level === level).map((p) => p.name),
      };
    }
  }

  return { level: "expected", matchedPathways: [] };
}

router.post("/redflags/check", async (req, res) => {
  try {
    const { symptoms = [], procedureType = "unknown", lang = "en" } = req.body as RedFlagBody;

    const { level, matchedPathways } = assessRedFlags(symptoms, procedureType);

    const message = MESSAGES[level][lang] ?? MESSAGES[level]["en"];
    const disclaimer = DISCLAIMER[lang] ?? DISCLAIMER["en"];

    const emergencyContacts = level === "seek_urgent_care" ? getEmergencyContacts(lang) : [];

    res.json({ level, message, matchedPathways, disclaimer, emergencyContacts });
  } catch (err) {
    req.log.error({ err }, "Failed to check red flags");
    res.status(500).json({ error: "Failed to process symptom check" });
  }
});

router.post("/safety-events", async (req, res) => {
  try {
    const { category, lang, sessionId } = req.body as {
      category: string;
      lang?: string;
      sessionId?: string;
    };

    const [event] = await db
      .insert(safetyEvents)
      .values({ category, lang: lang ?? "en", sessionId: sessionId ?? null })
      .returning();

    res.status(201).json({ id: event.id, recorded: true });
  } catch (err) {
    req.log.error({ err }, "Failed to log safety event");
    res.status(500).json({ error: "Failed to log safety event" });
  }
});

export default router;
