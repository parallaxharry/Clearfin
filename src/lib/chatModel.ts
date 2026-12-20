/*
 * Which OpenAI model the card assistant uses.
 *
 * gpt-5-mini was shut down on 2026-12-11, which broke the assistant. Models are
 * now tried in order and any that is retired or not enabled for the API
 * project is skipped, so the next retirement degrades instead of breaking.
 * Set OPENAI_CHAT_MODEL in Vercel to put a specific model first.
 * Deprecations: https://developers.openai.com/api/docs/deprecations
 */

/** Cheapest current model first; gpt-4o-mini shuts down 2027-01-14. */
const FALLBACK_MODELS = ["gpt-6-luna", "gpt-4o-mini"];

export function chatModels(configured: string | undefined = process.env.OPENAI_CHAT_MODEL): string[] {
  const first = configured?.trim();
  return [...new Set([...(first ? [first] : []), ...FALLBACK_MODELS])];
}

/** Per-model request settings. gpt-6-luna only allows tool calls on Chat Completions with reasoning off. */
export function modelParams(model: string): { reasoning_effort?: "none" } {
  return model.startsWith("gpt-6-luna") ? { reasoning_effort: "none" } : {};
}

/** True when the error means "this model can't be used here", not a problem with the request or the account. */
function modelUnavailable(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  const message = err instanceof Error ? err.message : String(err);
  return (status === 404 || status === 403) && /model/i.test(message);
}

/** Calls create with each model in turn until one is available. Other errors are thrown at once. */
export async function createWithFallback<P extends object, R>(
  create: (params: P & { model: string }) => Promise<R>,
  params: P,
  models: string[] = chatModels(),
): Promise<{ result: R; model: string }> {
  let last: unknown = new Error("No chat model configured");
  for (const model of models) {
    try {
      return { result: await create({ ...params, ...modelParams(model), model }), model };
    } catch (err) {
      if (!modelUnavailable(err)) throw err;
      console.error(`chat model ${model} unavailable:`, err instanceof Error ? err.message : err);
      last = err;
    }
  }
  throw last;
}
