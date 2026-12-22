---
description: Sem PR nem merge aberto desta sessão, arquiva a sessão sozinho
---
O Leonardo quer **arquivar esta sessão**. Digitar este comando já é a autorização: não pergunte de novo.

**1. Há PR ou merge aberto desta sessão?** Confira em silêncio, só isto (sem testes, sem conferir publicação nem a Central):
- **PR aberto:** `gh api "repos/{owner}/{repo}/pulls?state=open&per_page=100"`. É desta sessão se saiu de um branch usado nela, se foi aberto por ela nesta conversa ou se a descrição tem o link dela (`claude.ai/code/session_…`).
- **Merge pendente:** `git fetch origin main`; `git status --short` vazio e `git log origin/main..HEAD` vazio (nada feito aqui ficou fora da `main`).
- Se uma conferência falhar (ex.: sem acesso ao GitHub), não dá para saber: não arquive e diga o motivo.

**2. Há algo aberto:** não arquive. Responda **«Ainda não:»** + o link do PR para mesclar, ou o que falta enviar. Pare aqui.

**3. Não há nada aberto:** arquive.
- Pegue o id e o nome **desta** sessão com `get_session` (ferramenta `claude-code-remote`, sem `session_id`).
- Escreva antes, porque depois a sessão fecha: **«Arquivando «<nome>»: nenhum PR ou merge aberto.»**
- Chame `archive_session` com esse id. É a última ação.

Regras:
- Arquive **só esta sessão**, nunca outra.
- Arquivar não apaga: a sessão fica só para leitura e pode ser desarquivada.
- Se a ferramenta não existir ou falhar, diga isso e peça para ele arquivar pelo menu da sessão no app.
