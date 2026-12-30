import { bodyOf, isAddress, LIMITS, subjectOf, SUPPORT_EMAIL, type SupportMessage } from "@/lib/support";

const answer = (status: number) => Response.json({ ok: status === 200 }, { status });

/** Sends the support form to our inbox through Resend. Without RESEND_API_KEY the page never calls this: it opens the visitor's email app. */
export const POST = async (request: Request) => {
  const key = process.env.RESEND_API_KEY;
  if (!key) return answer(503);
  // only our own page may use it
  const origin = request.headers.get("origin");
  if (!origin || URL.parse(origin)?.host !== request.headers.get("host")) return answer(403);

  const data = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!data) return answer(400);
  // people don't see this field, so only a bot fills it in; it's told all went well
  if (data.website) return answer(200);
  const fields = Object.keys(LIMITS) as (keyof SupportMessage)[];
  if (!fields.every((field) => typeof data[field] === "string" && data[field].trim() && data[field].length <= LIMITS[field])) return answer(400);
  const sent = Object.fromEntries(fields.map((field) => [field, (data[field] as string).trim()])) as unknown as SupportMessage;
  if (!isAddress(sent.email)) return answer(400);

  const res = await fetch(process.env.RESEND_URL ?? "https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: process.env.SUPPORT_FROM ?? "YaYKit support <onboarding@resend.dev>",
      to: [SUPPORT_EMAIL],
      reply_to: sent.email,
      subject: subjectOf(sent),
      text: bodyOf(sent),
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!res?.ok) console.error("The support email didn't go out:", res?.status ?? "no answer");
  return answer(res?.ok ? 200 : 502);
};
