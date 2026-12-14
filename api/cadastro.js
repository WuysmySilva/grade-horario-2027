// Primeiro acesso: cria o usuário com e-mail institucional, RA e senha
const crypto = require("crypto");
const PROFS = require("./_profs.json");
const { db, criaSessao, hashSenha, corpo, K_USR, DOMINIO, COORD } = require("./_lib");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = corpo(req);
  const email = String(b.email || "").trim().toLowerCase();
  const ra = String(b.ra || "").replace(/\D/g, "");
  const senha = String(b.senha || "");
  if (!/^[^@\s]+@/.test(email) || !email.endsWith("@" + DOMINIO)) return res.status(400).json({ erro: "Use seu e-mail institucional @" + DOMINIO + "." });
  if (senha.length < 6) return res.status(400).json({ erro: "A senha precisa ter pelo menos 6 caracteres." });
  const coord = COORD.includes(email);
  let chapa = "", nome = String(b.nome || "").trim().slice(0, 80), funcao = "";
  if (!coord && !b.chapa) return res.status(403).json({ erro: "Este e-mail não está na lista da coordenação. Fale com a coordenação." });
  if (!coord) {
    chapa = Object.keys(PROFS).find(c => c.padStart(6, "0") === ra.padStart(6, "0")) || "";
    if (!chapa || chapa !== String(b.chapa || "")) return res.status(400).json({ erro: "O RA não confere com o nome selecionado. Confira ou fale com a coordenação." });
    nome = PROFS[chapa].nome; funcao = PROFS[chapa].funcao;
  }
  const r = db();
  const todos = (await r.hgetall(K_USR)) || {};
  if (todos[email]) return res.status(409).json({ erro: "Este e-mail já tem cadastro. Use “Entrar”." });
  if (chapa) for (const v of Object.values(todos)) {
    try { if (JSON.parse(v).chapa === chapa) return res.status(409).json({ erro: "Este RA já tem cadastro com outro e-mail. Fale com a coordenação." }); } catch {}
  }
  const { sal, hash } = hashSenha(senha);
  const u = { id: "u-" + crypto.randomBytes(8).toString("hex"), email, chapa, nome, funcao, sal, hash, criado: Date.now() };
  await r.hset(K_USR, { [email]: JSON.stringify(u) });
  criaSessao(res, { id: u.id, email, nome, chapa, funcao });
  res.json({ ok: true });
};
