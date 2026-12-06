# Voz: comandos rápidos e notas em áudio (M56)

> Situação: **ideia especificada (06/12)**, aguardando aprovação. Pedido do Leonardo: "comandos rápidos por voz através do botão +, notas em áudio".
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
- As regras que transformam a frase em despesa, compromisso etc. ficam **no app** (`src/voz.ts`, com testes), as mesmas do "escrever do seu jeito" (M27).

## 2. Notas em áudio
- Em **Notas › + › Nota em áudio** (e pelo + segurado, sem internet): gravar, pausar, ouvir antes de salvar.
- A nota mostra o player (tocar, avançar, velocidade 1x, 1,5x, 2x), a duração e um título (você escreve ou o app sugere a data e a hora).
- **Transcrição (opcional):** enquanto grava, o app pode escrever o que você fala embaixo (quando houver internet), para dar para buscar depois. Se não der, a nota fica só com o áudio.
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
| M56.1 | Notas em áudio: gravar, ouvir, guardar no aparelho e no Drive, no Diário e nos notebooks | M |
| M56.2 | Comandos por voz no + com o cartão "o que entendi" (despesa, receita, tarefa, compromisso, água, lista, nota) | M |
| M56.3 | Comandos das Rotinas e das práticas, transcrição das notas em áudio | P a M |
