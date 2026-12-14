// Lista os horários de todos os professores
const { db, exigeLogin, K_PROF } = require("../_lib");
module.exports = async (req, res) => {
  const u = exigeLogin(req, res); if (!u) return;
  if (req.method !== "GET") return res.status(405).end();
  const tudo = (await db().hgetall(K_PROF)) || {};
  res.json(Object.entries(tudo).map(([id, v]) => { try { return { id, data: JSON.parse(v) }; } catch { return null; } }).filter(Boolean));
};
