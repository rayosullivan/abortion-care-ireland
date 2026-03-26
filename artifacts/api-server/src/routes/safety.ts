import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { safetyEvents, redFlagPathways } from "@workspace/db";
import { getEmergencyContacts } from "../lib/safety-classifier.js";

const router: IRouter = Router();

interface RedFlagBody {
  symptoms: string[];
  daysSinceProcedure?: number;
  procedureType: string;
  lang?: string;
}

type RedFlagLevel = "expected" | "contact_clinician" | "seek_urgent_care";

interface CachedPathway {
  symptomKey: string;
  level: RedFlagLevel;
  name: string;
}

let pathwayCache: CachedPathway[] | null = null;
let pathwayCacheAt = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

function urgencyToLevel(urgencyLevel: string): RedFlagLevel {
  if (urgencyLevel === "emergency") return "seek_urgent_care";
  if (urgencyLevel === "gp_urgent") return "contact_clinician";
  return "expected";
}

async function getPathways(): Promise<CachedPathway[]> {
  const now = Date.now();
  if (pathwayCache && now - pathwayCacheAt < CACHE_TTL_MS) {
    return pathwayCache;
  }

  const rows = await db
    .select()
    .from(redFlagPathways)
    .where(undefined);

  pathwayCache = rows.map((r) => ({
    symptomKey: r.symptomKey,
    level: urgencyToLevel(r.urgencyLevel),
    name: r.clinicalNoteEn ?? r.recommendedAction.substring(0, 60),
  }));
  pathwayCacheAt = now;
  return pathwayCache;
}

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

function assessRedFlags(
  symptoms: string[],
  pathways: CachedPathway[],
  procedureType: string,
  daysSinceProcedure: number | undefined
): {
  level: RedFlagLevel;
  matchedPathways: string[];
} {
  const symptomSet = new Set(symptoms);
  const matched: CachedPathway[] = [];

  for (const pathway of pathways) {
    if (symptomSet.has(pathway.symptomKey)) {
      matched.push(pathway);
    }
  }

  if (matched.length === 0) {
    return { level: "expected", matchedPathways: [] };
  }

  let maxLevel = matched.reduce<RedFlagLevel>(
    (best, p) => {
      const order: RedFlagLevel[] = ["seek_urgent_care", "contact_clinician", "expected"];
      return order.indexOf(p.level) < order.indexOf(best) ? p.level : best;
    },
    "expected"
  );

  if (
    maxLevel === "contact_clinician" &&
    daysSinceProcedure !== undefined &&
    daysSinceProcedure <= 1
  ) {
    maxLevel = "seek_urgent_care";
  }

  if (procedureType === "surgical" && maxLevel === "contact_clinician") {
    const highRiskSurgical = new Set([
      "still_positive",
      "foul_discharge",
      "heavy_bleeding_moderate",
    ]);
    if (symptoms.some((s) => highRiskSurgical.has(s))) {
      maxLevel = "seek_urgent_care";
    }
  }

  return {
    level: maxLevel,
    matchedPathways: matched.filter((p) => p.level === maxLevel).map((p) => p.name),
  };
}

router.post("/redflags/check", async (req, res) => {
  try {
    const { symptoms = [], procedureType = "unknown", daysSinceProcedure, lang = "en" } = req.body as RedFlagBody;

    const pathways = await getPathways();
    const { level, matchedPathways } = assessRedFlags(symptoms, pathways, procedureType, daysSinceProcedure);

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
