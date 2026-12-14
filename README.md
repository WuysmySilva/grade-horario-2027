# Grade de Horário 2027 – Colégio Batista Brasil (Vila Mariana)

Plataforma onde cada professor **cria o próprio acesso** com o e-mail **@redebatista.edu.br**, nome, **RA** e uma **senha**, e depois monta **só o seu horário**. A coordenação e a direção veem e ajustam **todas as grades**. Não depende do TI nem do login Microsoft.

> ⚠️ Mantenha este repositório **privado**: a lista de professores (nome, matrícula e função) está dentro do código.

## Estrutura

| Pasta | O que é |
|---|---|
| `public/index.html` | A plataforma (versão Vercel) |
| `api/` | Funções da Vercel: cadastro, login, senhas, horários e permissões |
| `api/_profs.json` | Lista de professores (RA → nome e função) usada para validar o cadastro |
| `azure/` | Versão alternativa para Azure Static Web Apps com login Microsoft |
| `versao-claude/` | A versão que roda como artefato do Claude |

---

## Publicar na Vercel

1. Entre em **vercel.com** com o GitHub **WuysmySilva** → **Add New… → Project** → importe `grade-horario-2027` → Framework **Other** → **Deploy**.
2. No projeto: **Storage → Create Database → Upstash for Redis** (plano gratuito) → **Connect**. Isso cria sozinho `KV_REST_API_URL` e `KV_REST_API_TOKEN`.
3. **Settings → Environment Variables**:

| Nome | Valor |
|---|---|
| `SESSION_SECRET` | uma frase longa e aleatória (mín. 32 caracteres), só para assinar o login |
| `COORD_EMAILS` | e-mails da Andrea, Anne, Breno e Ana Flávia, separados por vírgula |
| `DOMINIO` | `redebatista.edu.br` |

4. **Deployments → ⋯ → Redeploy**.

## Como funciona o acesso

- **Primeiro acesso (professor):** e-mail @redebatista.edu.br + nome + RA + senha. Só cria se o RA bater com o nome, e cada RA e cada e-mail só têm um cadastro.
- **Primeiro acesso (coordenação/direção):** escolher "Sou da coordenação ou direção". Só funciona para e-mails listados em `COORD_EMAILS`.
- **Entrar:** e-mail + senha. Depois de 10 tentativas erradas, o e-mail fica bloqueado por 15 minutos.
- **Esqueceu a senha:** a coordenação clica em **Zerar senha** no Resumo e passa a senha provisória; o professor troca em **Trocar senha**, no topo.
- As senhas ficam guardadas com criptografia (scrypt); ninguém, nem a coordenação, consegue vê-las.
- O professor só salva o **próprio** horário; só a coordenação edita os outros, remove horários e preenche as regentes.

**Limite:** o site não confirma que a pessoa é dona do e-mail digitado (não envia e-mail de confirmação). Para criar a conta é preciso acertar nome + RA, e cada RA só abre uma conta. Se alguém se cadastrar no lugar de outro, a coordenação remove o cadastro.

## Atualizar a lista de professores

Edite `api/_profs.json` (RA → nome e função) e a lista `PROFS` dentro de `public/index.html`.

## Alternativa: Azure Static Web Apps

Use a pasta `azure/`: crie um Static Web App (plano Free) apontando para este repositório com **App location `azure/src`**, **Api location `azure/api`**, Output em branco; crie uma conta de armazenamento e configure `STORAGE_CONNECTION`, `COORD_EMAILS` e `DOMINIO`.
