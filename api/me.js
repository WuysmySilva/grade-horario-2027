const { exigeLogin } = require("./_lib");
module.exports = (req, res) => {
  const u = exigeLogin(req, res); if (!u) return;
  res.json({ id: u.id, email: u.email, name: u.nome, coord: u.coord });
};
