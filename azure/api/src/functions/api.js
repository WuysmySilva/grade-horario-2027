// API da Grade de Horário 2027 – Colégio Batista Brasil (Vila Mariana)
// Login: Microsoft (Azure Static Web Apps). Dados: Azure Table Storage.
const { app } = require("@azure/functions");
const { TableClient } = require("@azure/data-tables");

const DOMINIO = (process.env.DOMINIO || "redebatista.edu.br").toLowerCase();
const COORD = (process.env.COORD_EMAILS || "").toLowerCase().split(/[,;\s]+/).filter(Boolean);
const TABELA = process.env.TABELA || "grade2027";
let tabela = null;
async function db() {
  if (!tabela) {
    tabela = TableClient.fromConnectionString(process.env.STORAGE_CONNECTION, TABELA);
    try { await tabela.createTable(); } catch (e) { /* já existe */ }
  }
  return tabela;
}

// Quem está logado (cabeçalho que o Static Web Apps envia já verificado)
function quem(req) {
  const h = req.headers.get("x-ms-client-principal");
  if (!h) return null;
  try {
    const p = JSON.parse(Buffer.from(h, "base64").toString("utf8"));
    const email = String(p.userDetails || "").toLowerCase();
    const nome = ((p.claims || []).find(c => c.typ === "name") || {}).val || "";
    return { id: p.userId, email, nome, coord: COORD.includes(email) };
  } catch { return null; }
}
const json = (status, body) => ({ status, jsonBody: body });
function guarda(req) {
  const u = quem(req);
  if (!u) return { r: json(401, { erro: "Faça login." }) };
  if (!u.email.endsWith("@" + DOMINIO)) return { r: json(403, { erro: "Acesso só para @" + DOMINIO, email: u.email }) };
  return { u };
}
const limpaId = s => String(s || "").replace(/[^A-Za-z0-9_\-]/g, "").slice(0, 100);

app.http("me", { methods: ["GET"], authLevel: "anonymous", route: "me", handler: async req => {
  const { u, r } = guarda(req); if (r) return r;
  return json(200, { id: u.id, email: u.email, name: u.nome, coord: u.coord });
}});

app.http("professores", { methods: ["GET"], authLevel: "anonymous", route: "professores", handler: async req => {
  const { r } = guarda(req); if (r) return r;
  const t = await db(); const out = [];
  for await (const e of t.listEntities({ queryOptions: { filter: "PartitionKey eq 'prof'" } })) {
    try { out.push({ id: e.rowKey, data: JSON.parse(e.data) }); } catch {}
  }
  return json(200, out);
}});

app.http("professor", { methods: ["PUT", "DELETE"], authLevel: "anonymous", route: "professores/{id}", handler: async req => {
  const { u, r } = guarda(req); if (r) return r;
  const id = limpaId(req.params.id);
  if (!id) return json(400, { erro: "Id inválido." });
  // Professor só mexe no próprio horário; coordenação mexe em todos
  if (!u.coord && id !== u.id) return json(403, { erro: "Você só pode editar o seu horário." });
  const t = await db();
  if (req.method === "DELETE") {
    if (!u.coord) return json(403, { erro: "Só a coordenação remove horários." });
    try { await t.deleteEntity("prof", id); } catch {}
    return { status: 204 };
  }
  const texto = await req.text();
  if (texto.length > 60000) return json(400, { erro: "Dados grandes demais." });
  let body; try { body = JSON.parse(texto); } catch { return json(400, { erro: "JSON inválido." }); }
  if (typeof body !== "object" || !body) return json(400, { erro: "Dados inválidos." });
  // Professor não troca o nome/RA depois de vinculado; e um RA só pode estar em uma conta
  let atual = null;
  try { const e = await t.getEntity("prof", id); atual = JSON.parse(e.data); } catch {}
  if (!u.coord && atual && atual.chapa && body.chapa !== atual.chapa)
    return json(403, { erro: "Seu nome já está vinculado. Fale com a coordenação para trocar." });
  if (body.chapa) {
    for await (const e of t.listEntities({ queryOptions: { filter: "PartitionKey eq 'prof'" } })) {
      if (e.rowKey === id) continue;
      try { if (JSON.parse(e.data).chapa === body.chapa) return json(409, { erro: "Este RA já está vinculado a outra conta." }); } catch {}
    }
  }
  body.email = id === u.id ? u.email : (atual && atual.email) || "";
  await t.upsertEntity({ partitionKey: "prof", rowKey: id, data: JSON.stringify(body) }, "Replace");
  return json(200, { ok: true });
}});

app.http("regentes", { methods: ["GET", "PUT"], authLevel: "anonymous", route: "regentes", handler: async req => {
  const { u, r } = guarda(req); if (r) return r;
  const t = await db();
  if (req.method === "GET") {
    try { const e = await t.getEntity("cfg", "regentes"); return json(200, JSON.parse(e.data)); } catch { return json(200, {}); }
  }
  if (!u.coord) return json(403, { erro: "Só a coordenação edita as regentes." });
  const texto = await req.text();
  if (texto.length > 20000) return json(400, { erro: "Dados grandes demais." });
  let body; try { body = JSON.parse(texto); } catch { return json(400, { erro: "JSON inválido." }); }
  await t.upsertEntity({ partitionKey: "cfg", rowKey: "regentes", data: JSON.stringify(body) }, "Replace");
  return json(200, { ok: true });
}});
