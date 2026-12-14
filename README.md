# Grade de Horário 2027 – Colégio Batista Brasil (Vila Mariana)

Plataforma onde cada professor entra com o **e-mail @redebatista.edu.br e a senha Microsoft**, se identifica (nome + RA) no primeiro acesso e monta **só o seu horário**. A coordenação e a direção veem e ajustam **todas as grades**.

Ela fica hospedada no **Azure Static Web Apps (plano gratuito)**, com o login Microsoft pronto, e os dados ficam numa **tabela do Azure Storage** (custo de centavos por mês).

## O que tem nesta pasta

| Pasta / arquivo | O que é |
|---|---|
| `src/index.html` | A plataforma (o mesmo visual do Claude) |
| `src/staticwebapp.config.json` | Exige login Microsoft para abrir qualquer página |
| `api/` | A parte que guarda os horários e confere as permissões |

## Como publicar (uns 15 minutos)

Se a escola tiver um TI que cuida do Microsoft 365/Azure, peça para fazer junto: pode ser preciso aprovar o login no Azure.

**1. Subir no GitHub**
1. Entre em github.com com a conta **WuysmySilva** → **New repository** → nome `grade-horario-2027` → **Private** → Create.
2. Clique em **uploading an existing file**, arraste **o conteúdo** desta pasta (as pastas `src` e `api` e este arquivo) e confirme em **Commit changes**.

**2. Criar onde os dados ficam**
1. Entre em portal.azure.com com a conta da escola.
2. **Criar um recurso → Conta de armazenamento (Storage account)**. Região: Brazil South. Desempenho: Standard. Redundância: LRS. Criar.
3. Na conta criada: **Segurança + rede → Chaves de acesso → Mostrar → copie a "Cadeia de conexão" (Connection string)**.

**3. Criar o site**
1. **Criar um recurso → Static Web App**.
2. Plano: **Free**. Origem: **GitHub** → autorize e escolha o repositório `grade-horario-2027`, branch `main`.
3. Detalhes do build: Predefinição **Custom**, App location `src`, Api location `api`, Output location em branco.
4. Criar. Em 2 a 3 minutos o GitHub publica o site sozinho.

**4. Configurar (Static Web App → Configurações → Variáveis de ambiente)**

| Nome | Valor |
|---|---|
| `STORAGE_CONNECTION` | a cadeia de conexão copiada no passo 2 |
| `COORD_EMAILS` | e-mails da Andrea, Anne, Breno e Ana Flávia, separados por vírgula |
| `DOMINIO` | `redebatista.edu.br` |

Salve. Quem está em `COORD_EMAILS` tem acesso a todas as grades; todos os outros e-mails da escola entram como professor.

**5. Testar e divulgar**
- Abra o endereço do site (aparece na página do Static Web App, termina em `azurestaticapps.net`).
- Entre com seu e-mail e senha da escola. Se aparecer um pedido de "aprovação do administrador", o TI precisa aprovar o app uma vez.
- Mande o link para os professores.

## Regras que a plataforma garante

- Só entra quem fizer login com e-mail **@redebatista.edu.br** (outros e-mails veem "Acesso restrito").
- No primeiro acesso o professor escolhe o nome e confirma o **RA**; depois disso o nome fica preso à conta dele.
- Um RA só pode estar ligado a **uma** conta.
- O professor só consegue salvar o **próprio** horário. Só a coordenação edita os horários dos outros, remove horários e preenche as professoras regentes.
- Aula geminada: botão "+ Geminar" abaixo da aula.

## Para mudar a lista da coordenação

Edite a variável `COORD_EMAILS` no Azure. Não é preciso mexer no código.

## Outras pastas

- `versao-claude/index.html`: a mesma plataforma na versão que roda como artefato do Claude (dados guardados no Claude). Não é usada no Azure.

> ⚠️ Mantenha este repositório **privado**: a lista de professores (nome, matrícula e função) está dentro de `src/index.html`.
