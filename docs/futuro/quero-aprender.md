# M83 · Quero aprender (Estudos)

**Situação:** pronto (v0.358.0, 27/12). **Tamanho:** M. **Prévia aprovada:** `docs/previas/estudos-quero-aprender.png`.

## De onde veio
O Leonardo queria um lugar para temas "que despertam a curiosidade", "para a melhoria profissional" e "que eu quero estudar", sem saber se era Estudos ou Crescer. Regra combinada: *jeito de pensar, aprender ou agir → Crescer; assunto do mundo para conhecer → Estudos*.

## Como ficou
- **Onde:** aba **Quero aprender** na Biblioteca (`#/estudos/biblioteca/aprender`) e atalho na casa de Estudos (o Foco ficou do tamanho dos outros).
- **Tema:** só o nome é preciso. Motivo, por que chamou a atenção, livro indicado (só o nome) e link são opcionais. O mesmo tema não entra duas vezes.
- **Motivos** (fichas com contagem): Curiosidade, Profissional e Pessoal, mais os que a pessoa criar. Criar, renomear e apagar em **+ › Motivos dos temas**; apagar um motivo não apaga os temas. Motivo novo, ou renomeado, usa o ícone de etiqueta.
- **Começar a estudar:** **Criar um curso** (Importar curso, com o pedido já no tema), **Abrir um notebook** (criado uma vez; depois continua no mesmo) ou **Marcar horário na Semana** (estudo livre, em qualquer semana). Ciclo não: ele precisa dos tópicos de um curso.
- **Selo na lista:** Curso, Notebook ou Na Semana. Ele sai dos dados de verdade: some se o notebook for excluído ou se o dia do horário passar. O curso é reconhecido pelo nome, quando traz o tema inteiro.
- **Livro indicado:** **Anexar** abre Novo livro com o título escrito; com o livro na estante, vira **Ver**.
- **Já aprendi:** sai da lista e das contagens e fica no fim da tela, com volta.
- **Sugestões:** os 5 temas das imagens (Geopolítica, Neuroplasticidade, Epigenética, Vendas e Educação financeira). Somem conforme são guardados; um tema excluído volta a aparecer ali.

## Ligações
- **Afeta:** Estudos (casa, Biblioteca, + e guia), Ciclos › Semana (horário livre) e, por ele, a Agenda.
- **Jornada:** nada próprio. O estudo feito pelo tema (Foco, notebook, horário) conta como hoje.
- **Widgets e avisos:** nenhum, de propósito: o tema fica guardado sem cobrança.
- **Barra e subabas:** aba nova na Biblioteca; a barra não muda.
- **Busca:** nome, motivo de interesse e livro; tocar abre o tema.
- **Dados:** `study.wishes` e `study.wishCats`, com padrão em `normalizeStudy()`; entram no backup, na sincronização e no arquivo de Estudos (que junta os dois lados).
- **Código:** `src/queroAprender.ts` (regras e testes) e `src/modules/estudos/QueroAprender.tsx`.
