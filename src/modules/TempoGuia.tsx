import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os 3 passos do guia "Como usar Tempo" (N16). */
export const TEMPO_STEPS: GuideStep[] = [
  {
    icon: 'mapPin',
    title: 'De onde vem a previsão',
    text: [
      'Use a **localização do celular** (ele pede permissão uma vez) ou **escolha uma cidade** pelo nome.',
      'Para trocar depois: ⋮ › **Trocar cidade**, ou Configurações › Ajustes dos módulos › **Cidade do Tempo**.',
    ],
    to: 'Escolher a cidade',
    go: 'tempo/cidade',
  },
  {
    icon: 'weather',
    title: 'Widget no Início',
    text: [
      'O widget **Tempo** tem 3 tamanhos: **P** com a temperatura, **M** com a cidade e a máxima e mínima, **G** com as próximas horas e os próximos 4 dias.',
      'Numa pilha com **Girar sozinha**, o Tempo aparece de manhã. Sem internet, fica a última previsão guardada.',
    ],
  },
  {
    icon: 'rain',
    title: 'Hoje vai chover',
    text: [
      'Quando a chance de chuva passa de **60%** no que resta do dia, o sino avisa uma vez, com o horário. **Ok, entendi** tira o aviso até amanhã.',
      'Se você tem um **compromisso com hora** no mesmo período (manhã, tarde ou noite), o aviso diz qual é.',
      'Prefere só o widget, ou só o aviso? Configurações › Notificações › **Avisos dos módulos** › Hoje vai chover.',
    ],
  },
];

export function TempoGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="tempo" label="Tempo" steps={TEMPO_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez no Tempo (arquivado em `settings.guidesOff`). */
export function TempoGuideCard() {
  return <GuideCard id="tempo" label="Tempo" summary="Três passos: a cidade, o widget e o aviso de chuva." steps={TEMPO_STEPS} />;
}
