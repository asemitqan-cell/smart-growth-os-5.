const ALLOWED_EMAIL = "asem.itqan@gmail.com";
let cachedKeys = null;
let cachedAt = 0;

function base64urlToBytes(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}

function jsonResponse(status, message) {
  return new Response(
    `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>مكتبة الشروق</title><body style="font-family:Arial,sans-serif;background:#101d2b;color:#fff;display:grid;place-items:center;min-height:90vh;text-align:center"><main><h2>الوصول إلى مكتبة الشروق غير متاح</h2><p>${message}</p></main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }
  );
}

async function getKeys(teamDomain) {
  const now = Date.now();
  if (cachedKeys && now - cachedAt < 5 * 60 * 1000) return cachedKeys;
  const response = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`, { cf: { cacheTtl: 300 } });
  if (!response.ok) throw new Error("Unable to load Access signing keys");
  cachedKeys = await response.json();
  cachedAt = now;
  return cachedKeys;
}

async function verifyAccessJwt(token, env) {
  const teamDomain = (env.CF_ACCESS_TEAM_DOMAIN || "").replace(/^https?:\\/\\//, "").replace(/\\/$/, "");
  const audience = env.CF_ACCESS_AUD;
  if (!teamDomain || !audience) throw new Error("Access environment is not configured");

  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed JWT");
  const header = JSON.parse(new TextDecoder().decode(base64urlToBytes(parts[0])));
  const claims = JSON.parse(new TextDecoder().decode(base64urlToBytes(parts[1])));
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported JWT");

  const keys = await getKeys(teamDomain);
  const jwk = (keys.keys || []).find(key => key.kid === header.kid);
  if (!jwk) throw new Error("Unknown signing key");

  const publicKey = await crypto.subtle.importKey(
    "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
  );
  const signed = new TextEncoder().encode(parts[0] + "." + parts[1]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, base64urlToBytes(parts[2]), signed);
  if (!valid) throw new Error("Invalid JWT signature");

  const now = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://${teamDomain}`;
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (claims.iss !== expectedIssuer || !aud.includes(audience) ||
      !claims.sub || !claims.exp || claims.exp <= now ||
      (claims.nbf && claims.nbf > now)) throw new Error("Invalid JWT claims");

  if (String(claims.email || "").toLowerCase() !== ALLOWED_EMAIL) {
    throw new Error("Email is not allowlisted");
  }
}

export async function onRequest(context) {
  const token = context.request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return jsonResponse(401, "سجّل الدخول بالبريد المصرّح به.");
  try {
    await verifyAccessJwt(token, context.env);
  } catch (error) {
    const status = String(error.message).includes("not configured") ? 503 : 403;
    return jsonResponse(status, status === 503 ? "إعدادات الحماية لم تكتمل بعد." : "هذا الحساب غير مصرح له بالدخول.");
  }
  return context.next();
}
