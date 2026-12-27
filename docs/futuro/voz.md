# Voz: comandos rápidos e notas em áudio (M56)

> Situação: **M56.2 pronto (v0.290.0, 22/12)**, junto com o M47 e o M27. **M56.1 pronto (v0.362.0, 27/12)**, pela prévia simples `docs/previas/m56-notas-em-audio.png`. Falta a parte 2, o **M56.3**. Pedido do Leonardo: "comandos rápidos por voz através do botão +, notas em áudio".
> **Afeta:** botão + (todas as telas), Notas, Finanças, Agenda, Núcleo, Saúde, Listas, Rotinas (M54), Sincronizar (áudios no Drive), backup.

## 1. Comandos por voz no botão +
- **Segurar o +** (ou tocar no 🎤 do menu do +) abre a escuta: "Pode falar…". Soltar ou tocar de novo termina.
- O app mostra **o que entendeu** antes de salvar, num cartão com **Salvar · Corrigir · Cancelar**. Nada é salvo sem você ver.

| Você fala | O app entende |
|---|---|
| "Gastei 32 reais no mercado" | Nova despesa: R$ 32,00, categoria Mercado, hoje |
| "Recebi 150 de freela" | Nova receita: R$ 150,00, Freelance |
| "Dentista sexta às 15h" | Novo compromisso: sexta, 15:00 (usa o M27) |
| "Lembrar de pagar a internet amanhã" | Nova tarefa com data |
| "Bebi meio litro de água" | Água +500 ml (Saúde e hábito) |
| "Comprar leite e ovos" | Itens na lista de Mercado |
| "Anotar: ideia para o projeto de repasse…" | Nova nota com o texto |
| "Começar meditação" / "Começar caminhada" | Abre a prática |
| "Pular o bloco de estudos" | Marca o bloco da rotina como pulado (M54) |

- Frase que não encaixa em nenhum comando vira **nota de texto**, para não perder nada.
- **Como funciona:** o reconhecimento de fala do próprio navegador (no Android, o mesmo do teclado do Google), em português. Precisa de internet para entender a fala; sem internet, o + oferece gravar uma **nota em áudio**.
- As regras que transformam a frase em despesa, compromisso etc. ficam **no app** (`src/falar.ts` e `src/textoLivre.ts`, com testes), as mesmas do "escrever do seu jeito" (M27).

### Como ficou (v0.290.0)
- Segurar o + (0,4 s) em qualquer tela que tem o +, no celular e no computador. Soltar termina; arrastar até o ✕ cancela; tocar abre o menu de sempre. **Não** há 🎤 no menu do +.
- Cartão **O que entendi**: tipo (com **Trocar**), a frase e os campos. **Corrigir** abre a janela completa já preenchida (despesa, entrada, tarefa, compromisso, diário) ou deixa editar a frase (nota, água, lista). Faltou valor, categoria, fonte ou cartão, ou é parcelado: o botão vira **Completar**. Depois de salvar, **Desfazer**.
- Na 1ª vez, o navegador pede o microfone e o dedo sai do +: a escuta segue com **Pronto · Cancelar**.
- Gasto: categoria do último gasto com o mesmo nome, ou o nome dela na frase, ou palavras conhecidas (mercado, luz, uber…); forma de pagamento dita ou a do último gasto da categoria. "Comprar" com dia vira tarefa. "Às 3", sem dizer o período, vira 15h.
- Sem internet: oferece gravar uma nota em áudio (M56.1, v0.362.0). Práticas e rotinas por voz: M56.3.
- Código: `src/VozMais.tsx` (gesto e cartão), `src/falar.ts`, `src/textoLivre.ts`, `src/vozHold.ts`. (`src/voz.ts` é outra coisa: a voz do áudio guiado, M58.)

### Escrever pelo + (M81, v0.361.0, 27/12)
Prévia: `docs/previas/m81-rapidao.png`. A mesma folha da voz, só que escrevendo.
- **Linha "Escreva qualquer coisa…"** no topo dos 12 menus do + (`EscreverLinha.tsx`). Telas em que o + abre direto um formulário (Agenda, Tarefas) não têm menu, então não têm a linha; as duas já têm o "Escreva do seu jeito".
- **Folha Escrever** (`Entendi` sem `frase`, em `VozMais.tsx`): o campo fica embaixo, colado no teclado (`--kb` e `--vvh` em `keyboard.ts`), e o que o app entendeu aparece em cima a cada letra. Enter salva. Faltou categoria ou cartão: **Completar** abre a janela completa.
- **Jeito curto** (`tipoCurto` em `falar.ts`, vale para a voz também): número numa ponta e, no resto, palavra conhecida, categoria da pessoa ou gasto que já existe; com centavos, basta o número. Dois números soltos, dia no futuro, mais de 7 palavras ou nada conhecido ("sala 12", "7 receitas rápidas"): continua nota.
- **Atalhos do ícone** (Android): `#/inicio/escrever`, `#/financas/nova` e `#/diario/fechar`. O Chrome mostra só os 3 primeiros do `manifest.webmanifest`.
- **Guardar no MyKhaos** (`guardar.ts`, `Guardar.tsx`, `compartilhado.ts`): o que vem do Compartilhar abre em `#/inicio/guardar`. Marcado de saída: a última escolha naquele site (só no aparelho); trailer, filme ou site de streaming → Filme; Instagram e TikTok, na 1ª vez → Filme (como era); 3 linhas curtas ou mais → Lista; coisa a fazer ou com dia → Tarefa; resto → Nota. A lista não guarda o link (a folha avisa).
- **Ligações:** Finanças, Agenda, Tarefas, Notas, Diário, Listas e Água, pelos mesmos caminhos da voz. Sem aviso no sino, widget ou Jornada novos.

## 2. Notas em áudio
- Em **Notas › + › Nota em áudio** (e pelo + segurado, sem internet): gravar, pausar, ouvir antes de salvar.
- A nota mostra o player (tocar, avançar, velocidade 1x, 1,5x, 2x), a duração e um título (você escreve ou o app sugere a data e a hora).
- **Transcrição (parte 2, revista em 27/12): só no computador**, com um botão **Transcrever** na nota, que serve também para os áudios gravados no celular (a testar antes de prometer). No celular a nota guarda só o áudio: há relatos de que o Chrome do Android não grava e reconhece a fala ao mesmo tempo (o áudio sai mudo; sem confirmação oficial), e o reconhecimento a partir de um áudio pronto (`start(audioTrack)`) não aparece como suportado lá. Para texto no celular, segurar o + e dizer "anotar…".

### Como ficou (v0.362.0)
- **Um** áudio por nota e por registro do Diário; **vários**, com nome, por página de notebook (cartão **Áudios desta página**, ⋮ para mudar o nome ou tirar).
- Fechar com algo gravado e não salvo pergunta antes (✕, voltar do celular, toque fora e puxar para baixo). Enquanto pergunta, a gravação fica pausada.
- Aos 10 minutos, para sozinho e abre a conferência. A tela fica acesa enquanto grava. Se uma ligação toma o microfone, guarda o que já foi gravado.
- Nos dados, só a referência: `audios: { id, name, type, size, secs, wave }[]`, em nota, registro e página. É **sempre lista** porque o `sync.ts` só percebe exclusão de itens de lista. O arquivo segue o caminho das fotos (`files.ts`, `attachments.ts`, `cloud.ts`): apagar a nota, o registro ou o áudio apaga nos dois lugares. Não vai no arquivo de backup.
- Formato: WebM/Opus a 32 kbps (uns 2,5 MB em 10 min); no iPhone, MP4. O Chrome grava sem a duração no arquivo, então o player mede ao abrir para dar para avançar.
- Código: `src/audio.ts` (regras, com teste), `src/modules/Audio.tsx` (gravador, player, cartões), `src/useAwake.ts` (tela acesa, que saiu das práticas). Endereço do gravador: `#/arquivo/audio`.
- **Falta conferir no celular de verdade:** o microfone, a gravação com a tela bloqueada e a subida para o Drive (aqui foi testado com microfone simulado).
- **Onde ficam os áudios:** no aparelho, como as fotos do Diário, e vão para o **Google Drive** pela sincronização (N9). Limite de 10 minutos por nota, para não pesar.
- Também dá para gravar áudio **no Diário** (desabafo do dia) e **numa página de notebook** (explicar com as próprias palavras).

## Já funciona hoje, sem construir nada
O microfone do teclado do Google (🎤 no teclado) já escreve por voz em qualquer campo do app: nota, diário, descrição de despesa.

## Privacidade
- O app só ouve enquanto você segura o + ou o botão de gravar. Nunca em segundo plano.
- O navegador pede a permissão do microfone na primeira vez.
- O reconhecimento de fala do navegador envia o áudio para o serviço do Google para virar texto (como o teclado). Os áudios das notas ficam só no aparelho e no seu Drive.

## Divisão
| Parte | O que entra | Tam. |
|---|---|---|
| ~~M56.1~~ feito (v0.362.0) | Notas em áudio: gravar, ouvir, guardar no aparelho e no Drive, no Diário e nos notebooks | M |
| ~~M56.2~~ feito (v0.290.0) | Comandos por voz no + com o cartão "o que entendi" (despesa, receita, tarefa, compromisso, água, lista, nota) | M |
| M56.3 | Comandos das Rotinas e das práticas, transcrição das notas em áudio | P a M |
