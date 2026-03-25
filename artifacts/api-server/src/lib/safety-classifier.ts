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

type ContactEntry = { name: string; number: string; description: string; available: string };

const EMERGENCY_CONTACTS_BY_LANG: Record<string, ContactEntry[]> = {
  en: [
    { name: "Emergency Services", number: "112 / 999", description: "Fire, Ambulance, Garda (Police)", available: "24/7" },
    { name: "My Options", number: "1800 828 010", description: "Free confidential support for unplanned pregnancy, including abortion information", available: "Mon–Fri 9am–5pm" },
    { name: "Samaritans Ireland", number: "116 123", description: "Free 24-hour emotional support and crisis line", available: "24/7" },
    { name: "Women's Aid", number: "1800 341 900", description: "Free confidential support for women experiencing domestic abuse", available: "24/7" },
    { name: "Pieta", number: "116 123", description: "Crisis support for suicide and self-harm", available: "24/7" },
    { name: "CARI", number: "1890 924 567", description: "Support for victims of child abuse", available: "Mon–Fri 9am–5pm" },
  ],
  ga: [
    { name: "Seirbhísí Éigeandála", number: "112 / 999", description: "Tine, Otharcharr, Garda", available: "24/7" },
    { name: "My Options", number: "1800 828 010", description: "Tacaíocht rúnda saor in aisce do thoircheas gan choinne, lena n-áirítear eolas ginmhillte", available: "Luan–Aoine 9r.n.–5i.n." },
    { name: "Samaritans Éireann", number: "116 123", description: "Tacaíocht mhothúchánach saor in aisce 24 uair an chloig", available: "24/7" },
    { name: "Women's Aid", number: "1800 341 900", description: "Tacaíocht rúnda saor in aisce do mhná a bhíonn faoi dhrochúsáid baile", available: "24/7" },
    { name: "Pieta", number: "116 123", description: "Tacaíocht ghéarchéime do fhéinmharú agus féindochar", available: "24/7" },
    { name: "CARI", number: "1890 924 567", description: "Tacaíocht d'íospartaigh mhí-úsáide leanaí", available: "Luan–Aoine 9r.n.–5i.n." },
  ],
  pl: [
    { name: "Służby ratunkowe", number: "112 / 999", description: "Straż pożarna, pogotowie, policja", available: "24/7" },
    { name: "My Options", number: "1800 828 010", description: "Bezpłatne, poufne wsparcie w przypadku nieplanowanej ciąży, w tym informacje o aborcji", available: "Pon–Pt 9:00–17:00" },
    { name: "Samaritans Ireland", number: "116 123", description: "Bezpłatne 24-godzinne wsparcie emocjonalne i linia kryzysowa", available: "24/7" },
    { name: "Women's Aid", number: "1800 341 900", description: "Bezpłatne, poufne wsparcie dla kobiet doświadczających przemocy domowej", available: "24/7" },
    { name: "Pieta", number: "116 123", description: "Wsparcie kryzysowe w przypadku myśli samobójczych i samookaleczenia", available: "24/7" },
    { name: "CARI", number: "1890 924 567", description: "Wsparcie dla ofiar przemocy wobec dzieci", available: "Pon–Pt 9:00–17:00" },
  ],
  ro: [
    { name: "Servicii de urgență", number: "112 / 999", description: "Pompieri, Ambulanță, Poliție", available: "24/7" },
    { name: "My Options", number: "1800 828 010", description: "Sprijin gratuit și confidențial pentru sarcini neplanificate, inclusiv informații despre avort", available: "Lun–Vin 9:00–17:00" },
    { name: "Samaritans Ireland", number: "116 123", description: "Sprijin emoțional gratuit 24 de ore și linie de criză", available: "24/7" },
    { name: "Women's Aid", number: "1800 341 900", description: "Sprijin gratuit și confidențial pentru femeile care suferă abuz domestic", available: "24/7" },
    { name: "Pieta", number: "116 123", description: "Sprijin în criză pentru suicid și auto-vătămare", available: "24/7" },
    { name: "CARI", number: "1890 924 567", description: "Sprijin pentru victimele abuzului asupra copiilor", available: "Lun–Vin 9:00–17:00" },
  ],
  pt: [
    { name: "Serviços de Emergência", number: "112 / 999", description: "Bombeiros, Ambulância, Polícia", available: "24/7" },
    { name: "My Options", number: "1800 828 010", description: "Apoio gratuito e confidencial para gravidez não planeada, incluindo informação sobre aborto", available: "Seg–Sex 9h–17h" },
    { name: "Samaritans Ireland", number: "116 123", description: "Apoio emocional gratuito 24 horas e linha de crise", available: "24/7" },
    { name: "Women's Aid", number: "1800 341 900", description: "Apoio gratuito e confidencial para mulheres em situação de violência doméstica", available: "24/7" },
    { name: "Pieta", number: "116 123", description: "Apoio em crise para suicídio e automutilação", available: "24/7" },
    { name: "CARI", number: "1890 924 567", description: "Apoio para vítimas de abuso infantil", available: "Seg–Sex 9h–17h" },
  ],
  uk: [
    { name: "Екстрені служби", number: "112 / 999", description: "Пожежна охорона, швидка допомога, поліція", available: "Цілодобово" },
    { name: "My Options", number: "1800 828 010", description: "Безкоштовна конфіденційна підтримка при незапланованій вагітності, включаючи інформацію про аборт", available: "Пн–Пт 9:00–17:00" },
    { name: "Samaritans Ireland", number: "116 123", description: "Безкоштовна 24-годинна емоційна підтримка та кризова лінія", available: "Цілодобово" },
    { name: "Women's Aid", number: "1800 341 900", description: "Безкоштовна конфіденційна підтримка для жінок, які страждають від домашнього насильства", available: "Цілодобово" },
    { name: "Pieta", number: "116 123", description: "Кризова підтримка при суїцидальних думках та самоушкодженні", available: "Цілодобово" },
    { name: "CARI", number: "1890 924 567", description: "Підтримка для жертв жорстокого поводження з дітьми", available: "Пн–Пт 9:00–17:00" },
  ],
};

export const EMERGENCY_CONTACTS = EMERGENCY_CONTACTS_BY_LANG.en;

export function getEmergencyContacts(language: string = "en"): ContactEntry[] {
  return EMERGENCY_CONTACTS_BY_LANG[language] ?? EMERGENCY_CONTACTS_BY_LANG.en;
}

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
