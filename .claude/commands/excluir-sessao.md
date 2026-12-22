---
description: Confere se está tudo salvo e arquiva esta sessão sozinho (não arquiva se faltar algo)
---
O Leonardo quer **arquivar esta sessão**. Digitar este comando já é a autorização: não pergunte de novo.

1. Faça, em silêncio, as conferências 1 a 5 do `/encerrar-sessao` (`.claude/commands/encerrar-sessao.md`).
2. **Faltou algo?** Não arquive. Responda **«Ainda não:»** + o que falta e a ação para resolver (ex.: «mesclar o PR …»). Pare aqui.
3. **Tudo certo?** Pegue o id e o nome **desta** sessão com `get_session` (ferramenta `claude-code-remote`, sem `session_id`).
4. **Antes** de arquivar, escreva a despedida, porque depois a sessão fecha: **«Arquivando «<nome>»: tudo enviado e mesclado.»** + uma linha do que ficou entregue (versão e PR). Se a conversa já combinou um próximo assunto, lembre: «Para continuar, abra uma sessão e digite /nova-sessao <assunto>».
5. Por último, chame `archive_session` com o id desta sessão. É a última ação: nada depois dela.

Regras:
- Arquive **só esta sessão**, nunca outra.
- **Arquivar não apaga:** a sessão sai da lista principal, fica só para leitura e pode ser desarquivada. Apagar de vez só o Leonardo faz, no app.
- Se a ferramenta não existir ou falhar, diga isso e peça para ele arquivar pelo menu da sessão no app.
