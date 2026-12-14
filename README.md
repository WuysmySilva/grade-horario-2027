# Grade de Horário 2027 – Colégio Batista Brasil (Vila Mariana)

Plataforma onde cada professor entra com o **e-mail @redebatista.edu.br e a senha Microsoft**, se identifica (nome + RA) no primeiro acesso e monta **só o seu horário**. A coordenação e a direção veem e ajustam **todas as grades**.

> ⚠️ Mantenha este repositório **privado**: a lista de professores (nome, matrícula e função) está dentro do código.

## Estrutura

| Pasta | O que é |
|---|---|
| `public/index.html` | A plataforma (versão Vercel) |
| `api/` | Funções da Vercel: login Microsoft, salvar horários, permissões |
| `azure/` | A mesma plataforma preparada para o Azure Static Web Apps (alternativa) |
| `versao-claude/` | A versão que roda como artefato do Claude |

---

## Publicar na Vercel

São 3 partes: **(A)** registrar o app na Microsoft da escola (TI), **(B)** criar o projeto na Vercel com o banco de dados, **(C)** configurar as variáveis.

### A. Registrar o login Microsoft (feito por quem administra o Microsoft 365 da rede)

1. Entre em **portal.azure.com** → **Microsoft Entra ID** → **Registros de aplicativo** → **Novo registro**.
2. Nome: `Grade de Horário 2027`.
3. Tipos de conta: **Contas somente neste diretório organizacional**.
4. URI de redirecionamento: tipo **Web**, endereço `https://NOME-DO-PROJETO.vercel.app/api/callback` (use o endereço que a Vercel der na parte B; dá para ajustar depois em **Autenticação**).
5. Registrar. Na tela **Visão geral**, copie:
   - **ID do aplicativo (cliente)** → vai em `MS_CLIENT_ID`
   - **ID do diretório (locatário)** → vai em `MS_TENANT_ID`
6. **Certificados e segredos** → **Novo segredo do cliente** → copie o **Valor** na hora (ele some depois) → vai em `MS_CLIENT_SECRET`.

### B. Criar o projeto na Vercel

1. Entre em **vercel.com** com a conta do GitHub **WuysmySilva**.
2. **Add New… → Project** → importe `grade-horario-2027`.
3. Framework Preset: **Other**. Não mexa em Build/Output. Clique em **Deploy**.
4. Anote o endereço do site (ex.: `grade-horario-2027.vercel.app`) e confira se é o mesmo usado no passo A.4.
5. No projeto: **Storage → Create Database → Upstash for Redis** (plano gratuito) → **Connect** ao projeto. Isso cria sozinho as variáveis `KV_REST_API_URL` e `KV_REST_API_TOKEN`.

### C. Variáveis de ambiente (Project → Settings → Environment Variables)

| Nome | Valor |
|---|---|
| `MS_CLIENT_ID` | do passo A.5 |
| `MS_TENANT_ID` | do passo A.5 |
| `MS_CLIENT_SECRET` | do passo A.6 |
| `SESSION_SECRET` | uma frase longa e aleatória (mín. 32 caracteres) – só para assinar o login |
| `COORD_EMAILS` | e-mails da Andrea, Anne, Breno e Ana Flávia, separados por vírgula |
| `DOMINIO` | `redebatista.edu.br` |
| `APP_URL` | `https://grade-horario-2027.vercel.app` (o endereço do site) |

Depois: **Deployments → … → Redeploy** para valer as variáveis.

### Testar
Abra o site → **Entrar com Microsoft** → e-mail e senha da escola. Mande o link para os professores.

---

## Regras que a plataforma garante (no servidor)

- Só entra quem fizer login Microsoft com e-mail **@redebatista.edu.br** do diretório da escola.
- Primeiro acesso: nome + **RA**; depois o nome fica preso à conta. Um RA só pode estar em **uma** conta.
- Professor só salva o **próprio** horário. Só a coordenação (`COORD_EMAILS`) edita os outros, remove horários e preenche as regentes.
- Aula geminada pelo botão "+ Geminar".

## Alternativa: Azure Static Web Apps

Use a pasta `azure/`: crie um Static Web App (plano Free) apontando para este repositório com **App location `azure/src`**, **Api location `azure/api`**, Output em branco; crie uma conta de armazenamento e configure `STORAGE_CONNECTION`, `COORD_EMAILS` e `DOMINIO`.
