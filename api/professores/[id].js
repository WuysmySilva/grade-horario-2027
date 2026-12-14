// Salva ou remove o horário de um professor
const { db, exigeLogin, K_PROF, K_USR } = require("../_lib");
module.exports = async (req, res) => {
  const u = exigeLogin(req, res); if (!u) return;
  const id = String(req.query.id || "").replace(/[^A-Za-z0-9_\-]/g, "").slice(0, 100);
  if (!id) return res.status(400).json({ erro: "Id inválido." });
  if (!u.coord && id !== u.id) return res.status(403).json({ erro: "Você só pode editar o seu horário." });
  const r = db();
  if (req.method === "DELETE") {
    if (!u.coord) return res.status(403).json({ erro: "Só a coordenação remove horários." });
    await r.hdel(K_PROF, id);
    // remove também o cadastro (login) ligado a este horário, para a pessoa poder se cadastrar de novo
    const usuarios = (await r.hgetall(K_USR)) || {};
    for (const [email, v] of Object.entries(usuarios)) { try { if (JSON.parse(v).id === id) await r.hdel(K_USR, email); } catch {} }
    return res.status(204).end();
  }
  if (req.method !== "PUT") return res.status(405).end();
  const body = req.body;
  if (!body || typeof body !== "object" || JSON.stringify(body).length > 60000) return res.status(400).json({ erro: "Dados inválidos." });
  const tudo = (await r.hgetall(K_PROF)) || {};
  let atual = null; try { atual = tudo[id] ? JSON.parse(tudo[id]) : null; } catch {}
  if (!u.coord && atual && atual.chapa && body.chapa !== atual.chapa)
    return res.status(403).json({ erro: "Seu nome já está vinculado. Fale com a coordenação para trocar." });
  if (body.chapa) for (const [outro, v] of Object.entries(tudo)) {
    if (outro === id) continue;
    try { if (JSON.parse(v).chapa === body.chapa) return res.status(409).json({ erro: "Este RA já está vinculado a outra conta." }); } catch {}
  }
  if (!u.coord && u.chapa) { body.chapa = u.chapa; body.nome = u.nome; body.funcao = u.funcao || body.funcao || ""; }
  body.email = id === u.id ? u.email : (atual && atual.email) || body.email || "";
  await r.hset(K_PROF, { [id]: JSON.stringify(body) });
  res.json({ ok: true });
};
