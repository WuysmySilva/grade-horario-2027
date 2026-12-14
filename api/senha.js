// Trocar a própria senha (POST {atual, nova}) ou, para a coordenação, gerar senha provisória (POST {zerar: email})
const crypto = require("crypto");
const { db, exigeLogin, hashSenha, confereSenha, corpo, K_USR } = require("./_lib");
module.exports = async (req, res) => {
  const u = exigeLogin(req, res); if (!u) return;
  if (req.method !== "POST") return res.status(405).end();
  const b = corpo(req); const r = db();
  if (b.zerar) {
    if (!u.coord) return res.status(403).json({ erro: "Só a coordenação zera senhas." });
    const alvo = String(b.zerar).toLowerCase();
    const v = await r.hget(K_USR, alvo); if (!v) return res.status(404).json({ erro: "Este e-mail não tem cadastro." });
    const x = JSON.parse(v);
    const prov = crypto.randomBytes(4).toString("hex");
    Object.assign(x, hashSenha(prov), { temporaria: true });
    await r.hset(K_USR, { [alvo]: JSON.stringify(x) });
    return res.json({ ok: true, provisoria: prov });
  }
  const v = await r.hget(K_USR, u.email); if (!v) return res.status(404).json({ erro: "Cadastro não encontrado." });
  const x = JSON.parse(v);
  if (!confereSenha(b.atual || "", x.sal, x.hash)) return res.status(401).json({ erro: "Senha atual incorreta." });
  if (String(b.nova || "").length < 6) return res.status(400).json({ erro: "A nova senha precisa ter pelo menos 6 caracteres." });
  Object.assign(x, hashSenha(b.nova)); delete x.temporaria;
  await r.hset(K_USR, { [u.email]: JSON.stringify(x) });
  res.json({ ok: true });
};
