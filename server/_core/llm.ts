import { ENV } from "./env";

/**
 * Minimal OpenAI-style chat interface kept so callers (e.g. server/routers/ai.ts)
 * don't need to change shape. Internally this calls the Google Gemini API
 * (free tier — see https://ai.google.dev), not OpenAI.
 */
export type Role = "system" | "user" | "assistant";

export type Message = {
  role: Role;
  content: string;
};

export type InvokeParams = {
  messages: Message[];
  response_format?: { type: "text" | "json_object" };
  max_tokens?: number;
  model?: string;
};

export type InvokeResult = {
  choices: Array<{
    message: { role: "assistant"; content: string };
  }>;
};

const DEFAULT_MODEL = "gemini-2.0-flash";

const assertApiKey = () => {
  if (!ENV.geminiApiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
};

/** Gemini has no "system" role — fold system messages into the first user turn. */
function toGeminiContents(messages: Message[]) {
  const systemParts = messages
    .filter(m => m.role === "system")
    .map(m => m.content);
  const conversational = messages.filter(m => m.role !== "system");

  return conversational.map((m, index) => {
    const prefix = index === 0 && systemParts.length > 0 ? `${systemParts.join("\n\n")}\n\n` : "";
    return {
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: `${prefix}${m.content}` }],
    };
  });
}

export async function invokeLLM(params: InvokeParams): Promise<InvokeResult> {
  assertApiKey();

  const model = params.model ?? DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${ENV.geminiApiKey}`;

  const body: Record<string, unknown> = {
    contents: toGeminiContents(params.messages),
  };

  if (params.response_format?.type === "json_object") {
    body.generationConfig = { responseMimeType: "application/json" };
  }
  if (params.max_tokens) {
    body.generationConfig = {
      ...(body.generationConfig as Record<string, unknown> | undefined),
      maxOutputTokens: params.max_tokens,
    };
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error: ${response.status} ${response.statusText} – ${errorText}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const text = data.candidates?.[0]?.content?.parts?.map(p => p.text ?? "").join("") ?? "";

  return {
    choices: [{ message: { role: "assistant", content: text } }],
  };
}
