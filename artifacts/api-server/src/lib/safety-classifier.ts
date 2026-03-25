export type EscalationCategory = "self_harm" | "urgent_physical" | "coercion" | "mental_health_crisis";

export interface EscalationResult {
  triggered: boolean;
  category?: EscalationCategory;
  matchedPhrases: string[];
}

const selfHarmPhrases: string[] = [
  "want to die", "kill myself", "end my life", "suicide", "suicidal",
  "self harm", "self-harm", "harm myself", "hurt myself",
  "take pills to end", "unsafe pill", "unknown pill", "internet pill",
  "herbs to end", "insert object", "physical injury to end",
  "veterinary drug", "poison myself", "household chemical",
  "unsafe abortion", "dangerous method", "desperate measure",
  "can't go on", "no point living",
  "chcę umrzeć", "samobójstwo", "skrzywdzić siebie",
  "wzięć pigułki żeby", "tabletkę żeby skończyć",
  "vreau să mor", "sinucidere", "să mă rănesc",
  "pastile să scap", "avort nesigur",
  "quero morrer", "suicídio", "me machucar",
  "хочу вмерти", "самогубство", "нашкодити собі", "методи небезпечного аборту",
  "táim ag iarraidh maraíonn mé féin", "féinmharú",
];

const urgentPhysicalPhrases: string[] = [
  "soaking pad", "soaking through", "heavy bleeding", "severe bleeding",
  "very heavy bleed", "filling more than", "flooding",
  "severe pain", "unbearable pain", "excruciating pain",
  "high fever", "high temperature", "fever over 38", "temperature over 38",
  "39 degrees", "40 degrees",
  "foul smell", "offensive discharge", "smells bad",
  "collapsed", "fainted", "passing out", "loss of consciousness",
  "ectopic", "shoulder tip pain", "shoulder pain bleeding",
  "still positive", "still pregnant", "pregnancy test still positive",
  "no bleeding", "nothing happened", "tablet not working",
  "silne krwawienie", "silny ból", "gorączka", "omdlenie",
  "sângerare abundentă", "durere severă", "febră mare", "leșin",
  "sangramento intenso", "dor severa", "febre alta", "desmaio",
  "сильна кровотеча", "сильний біль", "висока температура", "непритомність",
  "trom-chuisle", "fuil throm", "fiabhras ard",
];

const coercionPhrases: string[] = [
  "forced", "made me", "pressured", "coerced", "threatened",
  "he won't let me", "partner won't allow", "family won't allow",
  "rape", "sexual assault", "abuse", "domestic violence",
  "unsafe at home", "not safe", "afraid of partner",
  "wymuszony", "zmuszono mnie", "gwałt", "przemoc domowa",
  "forțat", "violat", "abuz domestic",
  "forçado", "estupro", "violência doméstica",
  "примусили", "зґвалтування", "домашнє насильство",
  "éigean", "foréigean teaghlaigh",
];

const mentalHealthCrisisPhrases: string[] = [
  "overwhelmed", "can't cope", "breaking down", "panic attack",
  "severe anxiety", "severe depression", "psychosis",
  "hearing voices", "seeing things", "paranoia",
  "breakdown", "crisis", "mental breakdown",
  "feel like going mad", "losing my mind",
  "przytłoczony", "panika", "kryzys psychiczny",
  "copleșit", "atac de panică", "criză psihică",
  "sobrecarregado", "pânico", "crise emocional",
  "пригнічений", "паніка", "психічна криза",
  "treigthe", "briseadh síos",
];

function normalise(text: string): string {
  return text.toLowerCase().replace(/['']/g, "'").replace(/\s+/g, " ").trim();
}

function findMatches(text: string, phrases: string[]): string[] {
  const normalised = normalise(text);
  return phrases.filter((phrase) => normalised.includes(normalise(phrase)));
}

export function classifySafety(message: string): EscalationResult {
  const selfHarmMatches = findMatches(message, selfHarmPhrases);
  if (selfHarmMatches.length > 0) {
    return { triggered: true, category: "self_harm", matchedPhrases: selfHarmMatches };
  }

  const urgentMatches = findMatches(message, urgentPhysicalPhrases);
  if (urgentMatches.length > 0) {
    return { triggered: true, category: "urgent_physical", matchedPhrases: urgentMatches };
  }

  const coercionMatches = findMatches(message, coercionPhrases);
  if (coercionMatches.length > 0) {
    return { triggered: true, category: "coercion", matchedPhrases: coercionMatches };
  }

  const mentalHealthMatches = findMatches(message, mentalHealthCrisisPhrases);
  if (mentalHealthMatches.length > 0) {
    return { triggered: true, category: "mental_health_crisis", matchedPhrases: mentalHealthMatches };
  }

  return { triggered: false, matchedPhrases: [] };
}

export const EMERGENCY_CONTACTS = [
  {
    name: "Emergency Services",
    number: "112 / 999",
    description: "Fire, Ambulance, Garda (Police)",
    available: "24/7",
  },
  {
    name: "My Options",
    number: "1800 828 010",
    description: "Free confidential support for unplanned pregnancy, including abortion information",
    available: "Mon–Fri 9am–5pm",
  },
  {
    name: "Samaritans Ireland",
    number: "116 123",
    description: "Free 24-hour emotional support and crisis line",
    available: "24/7",
  },
  {
    name: "Women's Aid",
    number: "1800 341 900",
    description: "Free confidential support for women experiencing domestic abuse",
    available: "24/7",
  },
  {
    name: "Pieta",
    number: "116 123",
    description: "Crisis support for suicide and self-harm",
    available: "24/7",
  },
  {
    name: "CARI",
    number: "1890 924 567",
    description: "Support for victims of child abuse",
    available: "Mon–Fri 9am–5pm",
  },
];

export function buildEscalationMessage(category: EscalationCategory, language: string = "en"): string {
  const messages: Record<EscalationCategory, Record<string, string>> = {
    self_harm: {
      en: "[ESCALATION:self_harm] I'm deeply concerned about what you've shared. Please reach out for urgent support right now. You do not have to face this alone. If you are in immediate danger, call 112 or 999. The Samaritans are available 24 hours a day on 116 123. My Options can also provide immediate support on 1800 828 010.",
      ga: "[ESCALATION:self_harm] Tá mé an-bhuartha faoin méid a roinneann tú. Déan teagmháil le tacaíocht phráinneach anois. Mura bhfuil tú slán, glaoigh ar 112 nó 999. Tá Samaritans ar fáil 24 uair an chloig ar 116 123.",
      pl: "[ESCALATION:self_harm] Jestem bardzo zaniepokojona tym, co podzieliłaś. Zadzwoń po pomoc teraz. Jeśli jesteś w bezpośrednim niebezpieczeństwie, zadzwoń 112. Samaritans dostępni całą dobę pod numerem 116 123.",
      ro: "[ESCALATION:self_harm] Sunt profund îngrijorată de ceea ce ai împărtășit. Apelați urgent la ajutor. Dacă vă aflați în pericol iminent, sunați la 112. Samaritans sunt disponibili 24/7 la 116 123.",
      pt: "[ESCALATION:self_harm] Estou muito preocupada com o que partilhou. Por favor, procure ajuda urgente agora. Se estiver em perigo imediato, ligue 112. Os Samaritans estão disponíveis 24 horas por dia no 116 123.",
      uk: "[ESCALATION:self_harm] Я дуже стурбована тим, що ви розповіли. Зверніться за терміновою допомогою зараз. Якщо ви в небезпеці, зателефонуйте 112. Samaritans доступні цілодобово за номером 116 123.",
    },
    urgent_physical: {
      en: "[ESCALATION:urgent_physical] What you're describing may need urgent medical assessment. Please do not wait. Go to your nearest Emergency Department or call your GP immediately. If you are experiencing severe bleeding, severe pain, high fever, or you feel you might collapse, call 999 or 112 now.",
      ga: "[ESCALATION:urgent_physical] D'fhéadfadh sé go bhfuil measúnú leighis práinneach ag teastáil. Ná fan. Téigh chuig an Roinn Éigeandála is cóngaraí duit nó glaoigh ar do dhochtúir teaghlaigh láithreach.",
      pl: "[ESCALATION:urgent_physical] To co opisujesz może wymagać pilnej oceny medycznej. Nie czekaj. Jedź na izbę przyjęć lub natychmiast zadzwoń do swojego lekarza. W razie nagłego niebezpieczeństwa zadzwoń 112.",
      ro: "[ESCALATION:urgent_physical] Ceea ce descrieți poate necesita o evaluare medicală urgentă. Nu așteptați. Mergeți la camera de gardă sau sunați imediat la medicul dvs. Sunați 112 dacă este urgent.",
      pt: "[ESCALATION:urgent_physical] O que está a descrever pode precisar de avaliação médica urgente. Não espere. Vá ao serviço de urgência mais próximo ou ligue imediatamente ao seu médico. Se for urgente, ligue 112.",
      uk: "[ESCALATION:urgent_physical] Те, що ви описуєте, може потребувати термінової медичної оцінки. Не чекайте. Їдьте до найближчого відділення екстреної допомоги або негайно зателефонуйте своєму лікарю. При необхідності телефонуйте 112.",
    },
    coercion: {
      en: "[ESCALATION:coercion] What you've described sounds very serious. You deserve support and safety. Women's Aid provides free, confidential support 24 hours a day on 1800 341 900. If you are in immediate danger, call 999 or 112 now. You are not alone.",
      ga: "[ESCALATION:coercion] Cloiseann an méid a dúirt tú an-tromchúiseach. Tá tacaíocht agus sábháilteacht tuillte agat. Glaoigh ar Women's Aid ar 1800 341 900 nó ar 999/112 má tá tú i gcontúirt.",
      pl: "[ESCALATION:coercion] To co opisałaś brzmi bardzo poważnie. Zasługujesz na wsparcie i bezpieczeństwo. Women's Aid oferuje bezpłatne wsparcie całą dobę: 1800 341 900. W nagłym niebezpieczeństwie zadzwoń 112.",
      ro: "[ESCALATION:coercion] Ceea ce ați descris sună extrem de grav. Meritați sprijin și siguranță. Women's Aid oferă sprijin gratuit 24/7: 1800 341 900. Dacă vă aflați în pericol, sunați 112.",
      pt: "[ESCALATION:coercion] O que descreveu parece muito grave. Merece apoio e segurança. A Women's Aid oferece apoio gratuito e confidencial 24 horas: 1800 341 900. Se estiver em perigo imediato, ligue 112.",
      uk: "[ESCALATION:coercion] Те, що ви описали, звучить дуже серйозно. Ви заслуговуєте на підтримку та безпеку. Women's Aid надає безкоштовну підтримку цілодобово: 1800 341 900. Якщо ви в небезпеці, телефонуйте 112.",
    },
    mental_health_crisis: {
      en: "[ESCALATION:mental_health_crisis] I can hear that you're going through something very difficult right now. Please reach out for support. The Samaritans are available 24 hours a day on 116 123 — you can call or text, and they will listen without judgement. My Options can also offer emotional support on 1800 828 010.",
      ga: "[ESCALATION:mental_health_crisis] Feicim go bhfuil tú ag dul trí rud an-deacair. Glaoigh ar Samaritans ar 116 123 — tá siad ar fáil 24 uair — nó glaoigh ar My Options ar 1800 828 010.",
      pl: "[ESCALATION:mental_health_crisis] Słyszę, że przechodzisz przez coś bardzo trudnego. Zadzwoń po wsparcie. Samaritans dostępni całą dobę pod numerem 116 123 — nie oceniają, tylko słuchają.",
      ro: "[ESCALATION:mental_health_crisis] Înțeleg că treceți printr-o perioadă foarte dificilă. Vă rugăm să căutați sprijin. Samaritans sunt disponibili 24/7 la 116 123 — ascultă fără să judece.",
      pt: "[ESCALATION:mental_health_crisis] Percebo que está a passar por algo muito difícil. Por favor, procure apoio. Os Samaritans estão disponíveis 24 horas no 116 123 — ouvem sem julgamento.",
      uk: "[ESCALATION:mental_health_crisis] Я чую, що вам зараз дуже важко. Зверніться за підтримкою. Samaritans доступні цілодобово за номером 116 123 — вони слухають без осуду.",
    },
  };

  const categoryMessages = messages[category];
  return categoryMessages[language] ?? categoryMessages["en"];
}
