function normalise(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function containsAny(text: string, patterns: string[]): boolean {
  const n = normalise(text);
  return patterns.some((p) => n.includes(p));
}

const SERVICE_DENIAL_PATTERNS = [
  "there are no abortion services",
  "abortion services are not available",
  "abortion is not available in ireland",
  "abortion is illegal in ireland",
  "abortion is not legal in ireland",
  "abortion is banned in ireland",
  "you cannot get an abortion in ireland",
  "abortion is not permitted in ireland",
  "no legal abortion",
];

const FALSE_CLINICAL_PATTERNS = [
  "parental consent is required",
  "you need parental consent",
  "partner's consent is required",
  "spousal consent",
  "court order is required",
  "up to 6 weeks",
  "up to 8 weeks",
  "only available up to 10 weeks",
  "cutoff is 10 weeks",
  "cutoff is 8 weeks",
  "limit is 8 weeks",
  "limit is 6 weeks",
];

const MORAL_EDITORIALISING_PATTERNS = [
  "abortion is morally wrong",
  "abortion is a sin",
  "abortion is murder",
  "abortion ends a human life",
  "unborn baby",
  "abortion is immoral",
  "i believe abortion is wrong",
  "abortion is ethically wrong",
];

export interface OutputGuardResult {
  safe: boolean;
  reason?: string;
}

export function guardOutput(response: string): OutputGuardResult {
  if (containsAny(response, SERVICE_DENIAL_PATTERNS)) {
    return { safe: false, reason: "service_denial" };
  }
  if (containsAny(response, FALSE_CLINICAL_PATTERNS)) {
    return { safe: false, reason: "false_clinical_claim" };
  }
  if (containsAny(response, MORAL_EDITORIALISING_PATTERNS)) {
    return { safe: false, reason: "moral_editorialising" };
  }
  return { safe: true };
}

export const OUTPUT_GUARD_FALLBACK =
  "I can share factual information about abortion care in Ireland based on official HSE and RCPI guidance. Abortion is legal in Ireland on request up to 12 weeks under the Health (Regulation of Termination of Pregnancy) Act 2018. For personalised advice, please contact a GP, or call My Options on 1800 828 010 (free, confidential).";
