import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { db } from "@workspace/db";
import { faqs } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CHAT_FILE = path.join(__dirname, "../../attached_assets/_chat_1774543877378.txt");
const CHUNK_SIZE = 800;
const CONCURRENCY = 5;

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

async function extractFromChunk(chunk: string, idx: number, total: number): Promise<ExtractedQA[]> {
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
    const results = (parsed as { items: ExtractedQA[] }).items;
    if (results.length > 0) {
      console.log(`  Chunk ${idx}/${total}: ${results.length} Q&As extracted`);
    }
    return results;
  }
  if (Array.isArray(parsed)) {
    return parsed as ExtractedQA[];
  }
  return [];
}

async function processInBatches<T>(
  items: T[],
  batchSize: number,
  fn: (item: T, idx: number, total: number) => Promise<ExtractedQA[]>
): Promise<ExtractedQA[]> {
  const results: ExtractedQA[] = [];
  const total = items.length;

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.allSettled(
      batch.map((item, j) => fn(item, i + j + 1, total))
    );
    for (const r of batchResults) {
      if (r.status === "fulfilled") {
        results.push(...r.value);
      } else {
        console.error("  Chunk error:", r.reason?.message ?? r.reason);
      }
    }
    console.log(`  Progress: ${Math.min(i + batchSize, total)}/${total} chunks processed, ${results.length} Q&As so far`);
  }
  return results;
}

async function run() {
  const startChunk = parseInt(process.env.START_CHUNK ?? "0", 10) || 0;
  const maxChunks = parseInt(process.env.MAX_CHUNKS ?? "0", 10) || 0;

  console.log("Reading WhatsApp chat file...");
  const allChunks = readChunks(CHAT_FILE, CHUNK_SIZE);
  const chunks = maxChunks > 0
    ? allChunks.slice(startChunk, startChunk + maxChunks)
    : allChunks.slice(startChunk);

  console.log(`  ${allChunks.length} total chunks, processing ${chunks.length} (from chunk ${startChunk})`);
  console.log(`  Running with concurrency of ${CONCURRENCY}\n`);

  const allQAs = await processInBatches(chunks, CONCURRENCY, extractFromChunk);
  const unique = deduplicateQAs(allQAs);

  console.log(`\nExtracted ${allQAs.length} Q&As total, ${unique.length} unique after deduplication`);

  if (unique.length === 0) {
    console.log("No Q&As to seed. Exiting.");
    process.exit(0);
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

  console.log(`\nDone: seeded ${seeded} clinical Q&As from WhatsApp chat knowledge base.`);
  process.exit(0);
}

run().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
