// Funções comuns: sessão (cookie assinado), banco (Upstash Redis) e permissões.
const crypto = require("crypto");
const { Redis } = require("@upstash/redis");

const DOMINIO = (process.env.DOMINIO || "redebatista.edu.br").toLowerCase();
const COORD = (process.env.COORD_EMAILS || "").toLowerCase().split(/[,;\s]+/).filter(Boolean);
const SECRET = process.env.SESSION_SECRET || "";
const K_PROF = "grade2027:professores";
const K_REG = "grade2027:regentes";
const K_USR = "grade2027:usuarios";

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
// Senhas: scrypt com sal aleatório (nunca guardamos a senha em si)
function hashSenha(senha, sal = crypto.randomBytes(16).toString("hex")) {
  return { sal, hash: crypto.scryptSync(String(senha), sal, 64).toString("hex") };
}
function confereSenha(senha, sal, hash) {
  const h = crypto.scryptSync(String(senha), sal, 64);
  const esperado = Buffer.from(hash, "hex");
  return h.length === esperado.length && crypto.timingSafeEqual(h, esperado);
}
// Lê o corpo JSON da requisição
function corpo(req) { return req.body && typeof req.body === "object" ? req.body : {}; }
// Limite de tentativas por e-mail (10 a cada 15 minutos)
async function tentativas(email) {
  const k = "grade2027:falhas:" + email;
  const n = await db().incr(k);
  if (n === 1) await db().expire(k, 900);
  return n;
}
module.exports = { db, criaSessao, leSessao, exigeLogin, baseUrl, hashSenha, confereSenha, corpo, tentativas, K_PROF, K_REG, K_USR, DOMINIO, COORD };
