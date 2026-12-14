// Funções comuns: sessão (cookie assinado), banco (Upstash Redis) e permissões.
const crypto = require("crypto");
const { Redis } = require("@upstash/redis");

const DOMINIO = (process.env.DOMINIO || "redebatista.edu.br").toLowerCase();
const COORD = (process.env.COORD_EMAILS || "").toLowerCase().split(/[,;\s]+/).filter(Boolean);
const SECRET = process.env.SESSION_SECRET || "";
const K_PROF = "grade2027:professores";
const K_REG = "grade2027:regentes";

let redis = null;
function db() {
  if (!redis) redis = new Redis({
    url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
    automaticDeserialization: false,
  });
  return redis;
}

const b64 = s => Buffer.from(s).toString("base64url");
const sign = v => crypto.createHmac("sha256", SECRET).update(v).digest("base64url");

function criaSessao(res, dados) {
  const v = b64(JSON.stringify({ ...dados, exp: Date.now() + 12 * 3600 * 1000 }));
  res.setHeader("Set-Cookie", `sessao=${v}.${sign(v)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${12 * 3600}`);
}
function leSessao(req) {
  const c = (req.cookies && req.cookies.sessao) || "";
  const [v, s] = c.split(".");
  if (!v || !s || !SECRET) return null;
  const esperado = sign(v);
  if (s.length !== esperado.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(esperado))) return null;
  try { const d = JSON.parse(Buffer.from(v, "base64url").toString()); return d.exp > Date.now() ? d : null; } catch { return null; }
}
// Retorna o usuário logado ou responde 401/403
function exigeLogin(req, res) {
  const u = leSessao(req);
  if (!u) { res.status(401).json({ erro: "Faça login." }); return null; }
  if (!u.email.endsWith("@" + DOMINIO)) { res.status(403).json({ erro: "Acesso só para @" + DOMINIO, email: u.email }); return null; }
  return { ...u, coord: COORD.includes(u.email) };
}
function baseUrl(req) {
  return (process.env.APP_URL || `https://${req.headers["x-forwarded-host"] || req.headers.host}`).replace(/\/$/, "");
}
module.exports = { db, criaSessao, leSessao, exigeLogin, baseUrl, K_PROF, K_REG, DOMINIO };
