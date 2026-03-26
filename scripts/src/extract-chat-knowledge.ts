import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { db } from "@workspace/db";
import { faqs } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CHAT_FILE = path.join(__dirname, "../../attached_assets/_chat_1774543877378.txt");
const CHUNK_SIZE = 400;
const BATCH_PAUSE_MS = 800;

interface ExtractedQA {
  question: string;
  answer: string;
  category: string;
}

const SYSTEM_PROMPT = `You are a clinical knowledge extractor. You are reading a WhatsApp group chat between Irish GPs who provide early medical abortion (EMA) care under Ireland's Health (Regulation of Termination of Pregnancy) Act 2018.

Your task is to extract genuine clinical Q&As and practical guidance nuggets from the conversation.

Rules:
- ONLY extract content that is clinically useful for a GP or other clinician providing abortion care in Ireland
- DO NOT extract social chatter, political discussion, meeting logistics, or personal messages
- DO NOT include any personal names, specific patient details, or identifying information
- DO anonymise: replace any real names or identifying details with general references ("a clinician", "a patient", "Irish legislation", etc.)
- Extract Q&As where a real clinical question was asked and answered clearly by peers
- Also extract clear clinical guidance statements (e.g., "mifepristone should be re-dosed if vomited within 90 minutes")
- Focus on: medication protocols, gestational limits, rhesus testing, ectopic risk, follow-up protocols, certification, referral thresholds, red flags, STI screening, breastfeeding, contraception, surgical vs medical pathway decisions
- Phrase questions as a clinician would ask them, answers as concise clinical guidance

Return a JSON object with a key "items" containing an array. If there is nothing clinically useful in this chunk, return {"items": []}.

Format:
{
  "items": [
    {
      "question": "...",
      "answer": "...",
      "category": "one of: Medications, Gestational Limits, Rhesus & Anti-D, Ectopic Risk, Follow-up & Complications, Certification & Administration, Referral Pathways, STI Screening, Breastfeeding & Contraception, Fatal Fetal Anomaly, Surgical Pathway, Patient Communication"
    }
  ]
}`;

function readChunks(filePath: string, chunkSize: number): string[] {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");
  const chunks: string[] = [];
  for (let i = 0; i < lines.length; i += chunkSize) {
    const chunk = lines.slice(i, i + chunkSize).join("\n");
    if (chunk.trim().length > 0) {
      chunks.push(chunk);
    }
  }
  return chunks;
}

function deduplicateQAs(items: ExtractedQA[]): ExtractedQA[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.question.toLowerCase().slice(0, 80);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function extractFromChunk(chunk: string): Promise<ExtractedQA[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Extract clinical Q&As from this WhatsApp conversation chunk:\n\n${chunk}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const text = response.choices[0]?.message?.content ?? '{"items":[]}';
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return [];
    }

    if (
      parsed &&
      typeof parsed === "object" &&
      "items" in parsed &&
      Array.isArray((parsed as Record<string, unknown>).items)
    ) {
      return (parsed as { items: ExtractedQA[] }).items;
    }
    if (Array.isArray(parsed)) {
      return parsed as ExtractedQA[];
    }
    const firstArray = Object.values(parsed as object).find(Array.isArray);
    return (firstArray as ExtractedQA[]) ?? [];
  } catch (err) {
    console.error("  GPT error on chunk:", (err as Error).message);
    return [];
  }
}

async function run() {
  console.log("Reading WhatsApp chat file...");
  const chunks = readChunks(CHAT_FILE, CHUNK_SIZE);
  console.log(`  ${chunks.length} chunks to process (${CHUNK_SIZE} lines each)`);

  const allQAs: ExtractedQA[] = [];
  let chunkIndex = 0;

  for (const chunk of chunks) {
    chunkIndex++;
    process.stdout.write(`  Processing chunk ${chunkIndex}/${chunks.length}...`);
    const extracted = await extractFromChunk(chunk);
    if (extracted.length > 0) {
      process.stdout.write(` found ${extracted.length} Q&As\n`);
      allQAs.push(...extracted);
    } else {
      process.stdout.write(` nothing clinical\n`);
    }
    if (chunkIndex < chunks.length) {
      await new Promise((r) => setTimeout(r, BATCH_PAUSE_MS));
    }
  }

  const unique = deduplicateQAs(allQAs);
  console.log(`\nExtracted ${allQAs.length} Q&As, ${unique.length} unique after deduplication`);

  if (unique.length === 0) {
    console.log("No Q&As to seed. Exiting.");
    return;
  }

  console.log("Seeding into database...");
  let seeded = 0;
  for (const qa of unique) {
    if (!qa.question || !qa.answer || qa.question.length < 10 || qa.answer.length < 20) {
      continue;
    }
    await db.insert(faqs).values({
      question: qa.question.trim(),
      answer: qa.answer.trim(),
      mode: "clinician",
      category: qa.category || "Clinical Practice",
      lang: "en",
    });
    seeded++;
  }

  console.log(`\nSeeded ${seeded} clinical Q&As from WhatsApp chat knowledge base.`);
  process.exit(0);
}

run().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
