// Login com e-mail e senha
const { db, criaSessao, confereSenha, corpo, tentativas, K_USR } = require("./_lib");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = corpo(req);
  const email = String(b.email || "").trim().toLowerCase();
  if (!email) return res.status(400).json({ erro: "Informe o e-mail." });
  if ((await tentativas(email)) > 10) return res.status(429).json({ erro: "Muitas tentativas. Espere 15 minutos." });
  const v = await db().hget(K_USR, email);
  let u = null; try { u = v ? JSON.parse(v) : null; } catch {}
  if (!u || !confereSenha(b.senha || "", u.sal, u.hash)) return res.status(401).json({ erro: "E-mail ou senha incorretos." });
  await db().del("grade2027:falhas:" + email);
  criaSessao(res, { id: u.id, email, nome: u.nome, chapa: u.chapa, funcao: u.funcao });
  res.json({ ok: true, trocar: !!u.temporaria });
};
