// Volta do login da Microsoft: troca o código pelo token e cria a sessão
const { criaSessao, baseUrl, DOMINIO } = require("./_lib");
module.exports = async (req, res) => {
  const { code, state, error } = req.query || {};
  if (error) return res.status(400).send("Login cancelado ou recusado: " + String(error).slice(0, 100));
  if (!code || !state || state !== (req.cookies && req.cookies.estado)) return res.status(400).send("Sessão de login inválida. Tente entrar de novo.");
  const tenant = process.env.MS_TENANT_ID || "organizations";
  const r = await fetch(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.MS_CLIENT_ID,
      client_secret: process.env.MS_CLIENT_SECRET,
      grant_type: "authorization_code",
      code: String(code),
      redirect_uri: baseUrl(req) + "/api/callback",
      scope: "openid profile email",
    }),
  });
  const t = await r.json().catch(() => ({}));
  if (!r.ok || !t.id_token) return res.status(401).send("Não foi possível concluir o login com a Microsoft.");
  // O id_token veio direto da Microsoft por HTTPS nesta troca, então podemos ler as informações dele
  const c = JSON.parse(Buffer.from(t.id_token.split(".")[1], "base64url").toString());
  if (process.env.MS_TENANT_ID && c.tid !== process.env.MS_TENANT_ID) return res.status(403).send("Conta de outra organização.");
  const email = String(c.preferred_username || c.email || "").toLowerCase();
  if (!email.endsWith("@" + DOMINIO)) return res.status(403).send("Acesso exclusivo para contas @" + DOMINIO + ".");
  criaSessao(res, { id: "ms-" + c.oid, email, nome: c.name || "" });
  res.writeHead(302, { Location: "/" });
  res.end();
};
