// Nomes das professoras regentes (só a coordenação edita)
const { db, exigeLogin, K_REG } = require("./_lib");
module.exports = async (req, res) => {
  const u = exigeLogin(req, res); if (!u) return;
  if (req.method === "GET") { const v = await db().get(K_REG); try { return res.json(v ? JSON.parse(v) : {}); } catch { return res.json({}); } }
  if (req.method !== "PUT") return res.status(405).end();
  if (!u.coord) return res.status(403).json({ erro: "Só a coordenação edita as regentes." });
  if (!req.body || typeof req.body !== "object" || JSON.stringify(req.body).length > 20000) return res.status(400).json({ erro: "Dados inválidos." });
  await db().set(K_REG, JSON.stringify(req.body));
  res.json({ ok: true });
};
