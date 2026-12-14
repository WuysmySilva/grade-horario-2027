// Envia para a tela de login da Microsoft
const crypto = require("crypto");
const { baseUrl } = require("./_lib");
module.exports = (req, res) => {
  const faltam = ["MS_CLIENT_ID", "MS_CLIENT_SECRET", "SESSION_SECRET"].filter(n => !process.env[n]);
  if (faltam.length) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(500).end(`<p style="font:16px Poppins,sans-serif;max-width:560px;margin:60px auto">Configuração incompleta na Vercel. Falta(m): <b>${faltam.join(", ")}</b>.<br>Cadastre em Settings → Environment Variables e faça Redeploy.</p>`);
  }
  const state = crypto.randomBytes(16).toString("base64url");
  const tenant = process.env.MS_TENANT_ID || "organizations";
  const p = new URLSearchParams({
    client_id: process.env.MS_CLIENT_ID,
    response_type: "code",
    redirect_uri: baseUrl(req) + "/api/callback",
    response_mode: "query",
    scope: "openid profile email",
    state,
    prompt: "select_account",
  });
  res.setHeader("Set-Cookie", `estado=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  res.writeHead(302, { Location: `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize?${p}` });
  res.end();
};
