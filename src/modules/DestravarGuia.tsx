import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os 4 passos do guia "Como usar Destravar" (N18). */
export const DESTRAVAR_STEPS: GuideStep[] = [
  {
    icon: 'bolt',
    title: 'Agora só isso',
    text: [
      'A casa mostra **uma coisa só**, da sua Agenda ou escrita na hora. **Trocar** escolhe outra.',
      'Diga qual é o **primeiro passo bem pequeno** ("Abrir a pasta"). Ele fica guardado na tarefa.',
    ],
    to: 'Escolher uma coisa',
    go: 'destravar/trocar',
  },
  {
    icon: 'timer',
    title: 'Começar 2 minutos',
    text: [
      'O cronômetro para sozinho nos **2 minutos**. Pode sair da tela: um reloginho acompanha você.',
      'Seu **pet** ou **personagem** faz junto, lendo ao lado do relógio. Tocar nele troca um pelo outro; o **⋮** tira a companhia.',
      'No fim, escolha **Continuar mais 10** ou **Parar por aqui**: os dois contam. Na Jornada, cada começo dá **10 XP e 3 ouro** (até 3 por dia); continuar dá mais **5 XP e 2 ouro**.',
    ],
  },
  {
    icon: 'list',
    title: 'Despejar a cabeça',
    text: [
      'Em **Despejar**, escreva uma coisa por linha, sem organizar. Depois, com calma, cada linha vira **Tarefa**, **Nota** ou **Agora**.',
      'A ficha ao lado é um palpite: tocar nela já manda para lá. Tocar no texto mostra todas as opções; deslizar para a esquerda exclui.',
    ],
    to: 'Abrir o Despejar',
    go: 'despejar',
  },
  {
    icon: 'lock',
    title: 'O que me travou?',
    text: [
      '**Não agora** (ou parar antes dos 2 minutos) pergunta, sem cobrança, o que travou, e sugere um jeito de tentar. A tarefa descansa e volta amanhã. Se quiser, **Ler 1 min** abre um texto do Crescer sobre aquilo.',
      'O que você marcar fica em **Travas**, mês a mês, com **O que mais travou** e **Quando você mais começa**. No Início, dá para pôr o widget **Agora só isso** (⋮ › Personalizar cartões › Adicionar widget).',
    ],
    to: 'Ver as Travas',
    go: 'travas',
  },
];

export function DestravarGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="destravar" label="Destravar" steps={DESTRAVAR_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez em Destravar (arquivado em `settings.guidesOff`). */
export function DestravarGuideCard() {
  return <GuideCard id="destravar" label="Destravar" summary="Quatro passos: uma coisa só, 2 minutos, despejar e travas." steps={DESTRAVAR_STEPS} />;
}
