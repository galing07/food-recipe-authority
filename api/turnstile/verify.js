// Server-side Cloudflare Turnstile verification (Vercel serverless function).
// Secret Key comes ONLY from Vercel env TURNSTILE_SECRET_KEY (Sabira enters it
// herself in Vercel; never commit it, never send it in chat).
// Returns only {success} (+ public Cloudflare error codes) — never the secret
// or token. Fail-closed: missing secret/token or network error = success:false,
// which only stops Adsterra loading; page content is never gated.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ success: false });
  const secret = (process.env.TURNSTILE_SECRET_KEY || "").trim();
  if (!secret) return res.status(500).json({ success: false, codes: ["not-configured"] });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = null; } }
  const token = body && typeof body.token === "string" ? body.token.trim() : "";
  if (!token) return res.status(400).json({ success: false, codes: ["missing-input-response"] });
  try {
    const form = new URLSearchParams({ secret, response: token });
    const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    if (ip) form.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form
    });
    const data = await r.json();
    return res.status(200).json({ success: !!data.success, codes: data["error-codes"] || [] });
  } catch (e) {
    return res.status(502).json({ success: false, codes: ["network-error"] });
  }
}
