# M70: Cards de vídeo pelo link (YouTube e YT Music)

**Situação:** **feito na v0.275.0 (20/12).** Aprovado em 16/12 ("perfeito demais" na prévia; "pode documentar e preparar sessão para construir"). Tamanho **M**, uma sessão nova.
**Prévia (simples, aprovada):** https://claude.ai/artifact/Sa6voXz9kJhT4MowPQqNdj

## A ideia (palavras do Leonardo)
"Atalhos para music players como YouTube Music […] para playlist de estudos, salvar registro com link de músicas." "Para vídeos e links em cursos/notebooks, além do link mostrar um card com a thumbnail do vídeo carregada através do link."

## Decidido na conversa (16/12)
- **Só YouTube e YT Music.** Spotify fica de fora (ele quase não usa).
- **Sem player dentro do app** (descartado): ele tem YouTube Premium, que já dá a janelinha (PiP) e tocar com a tela bloqueada. Tocar no card **abre no app do YouTube/YT Music**.
- **Sem integração com conta** (login, API, puxar playlists): descartado.

## O que construir
1. **Regra pura `src/videoLink.ts`** (+ `src/videoLink.test.ts`): reconhece links de `youtube.com/watch?v=`, `youtu.be/`, `youtube.com/shorts/`, `music.youtube.com/watch?v=`, `…/playlist?list=` e `m.youtube.com`; devolve `{ kind: 'video' | 'playlist', id, app: 'youtube' | 'ytmusic', thumb }`. Capa: `https://i.ytimg.com/vi/<id>/hqdefault.jpg` (sem chave, sem login). Playlist sem vídeo no link: capa padrão (ícone de música no cartão escuro). Link que não é do YouTube: `null` (fica como link comum).
2. **Título automático (tentativa):** buscar pelo oEmbed do YouTube; se o navegador bloquear, o campo título fica para digitar. Conferir na construção; não é obrigatório.
3. **Componente `VideoCard`** (2 tamanhos, como na prévia): **grande** (capa 16:9, duração se houver, selo YouTube, título, botão verde "Assistir no YouTube" + "✓ Vista") e **compacto** (capa pequena à esquerda + título + origem). Tocar abre o link (no celular, o próprio app do YouTube/YT Music abre).
4. **Onde aparece:**
   - **Fontes de Estudos** (`StudySource`, já tem `url` e `kind: 'video'`): link do YouTube vira card. Cursos importados já trazem links: passam a mostrar o card. **"✓ Vista"**: campo novo na fonte (`watchedAt`, com padrão `null` no `normalize()`).
   - **Notebook (editor único, `Editor.tsx`)**: colar um link do YouTube abre a janelinha "Link colado" (prévia tela 3): **Inserir como card** · **Só o link** · "Também salvar em Músicas de estudo". O card vira um nó do documento (`doc`), e o texto simples (`content`) guarda o link. Vale também em Notas e Diário, que usam o mesmo editor.
   - **Músicas de estudo** (tela nova em Estudos, prévia tela 1): playlists e músicas soltas em cards, fichas de filtro com contagem (Foco, Leitura, Aulas + criar categoria), botão verde de tocar. O + cria "Nova música ou playlist" (colar link). Dados: lista nova no IndexedDB com padrão no `normalize()`.

## Ligações
- **Jornada:** nada novo (abrir música não vale ponto, para não virar truque).
- **Widgets:** opcional e depois: "Tocar para estudar" no Início (atalho para a playlist favorita). Não entra neste item.
- **Avisos:** nenhum.
- **Barra e subabas:** Músicas de estudo entra como **ferramenta de Estudos** (`src/moduleBar.ts`, hoje o `extra` é a Biblioteca); conferir na construção se cabe na barra ou vai para o ⋮/Biblioteca. Também um atalho na tela do **Foco** ("Tocar playlist").
- **Outros módulos (Mapa):** Estudos (Fontes, Cursos, Notebook, Foco), Notas e Diário (editor compartilhado). Parecido com o **M34** (Listas: Filmes e séries, guarda links): reaproveitar o `videoLink.ts` lá quando for construído.
- **Design:** prévia simples aprovada (link acima).

## Testes
- `src/videoLink.test.ts`: os formatos de link, playlist, link estranho, link que não é do YouTube.
- Navegador (Pixel 7): fonte com vídeo, colar link no Notebook, tela Músicas de estudo, o + dela.

## Como ficou (v0.275.0)
- `src/videoLink.ts` (`parseVideoLink`) e `src/musicas.ts` (guardar sem repetir, grupos e fichas), com testes. Componente `src/VideoCard.tsx` (grande e compacto) e nó do editor `src/modules/estudos/videoNode.ts` (`videoCard`; no `content` fica o link).
- **Barra:** a de Estudos está cheia (Ciclos · Estudos · Revisar), então **Músicas de estudo** ficou no **⋮ da casa de Estudos**, com atalho **Tocar playlist** no Foco (primeira playlist de Foco, senão a primeira guardada).
- **Materiais:** card compacto com "Vista em dd/mm" ou "Não vista"; marcar vista no lápis (**Já vi este vídeo**). Na **página do notebook** (aula), card grande com **Assistir no YouTube** e **✓ Vista**.
- **Título automático:** pelo oEmbed do YouTube; se o navegador bloquear, o campo fica para digitar. Não deu para conferir no ambiente de teste (YouTube bloqueado lá); confira no celular.
