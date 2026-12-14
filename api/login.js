// Envia para a tela de login da Microsoft
const crypto = require("crypto");
const { baseUrl } = require("./_lib");
module.exports = (req, res) => {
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
