"""Gera public/estudos/curso-claude.json: "Curso de Claude para desenvolvimento" (pacote pessoal).
Conferido com a documentação oficial do Claude Code em 15/11/2026 (trilha 1) e 06/12/2026 (trilha 2). Rode: python3 docs/estudos/pacote-curso-claude.py public/estudos/curso-claude.json"""
import json, sys

D = 'https://code.claude.com/docs/en/'
F = {
 'overview': ('Claude Code: visão geral', D + 'overview', 'doc', 'Instalação e o que ele faz.'),
 'workflows': ('Claude Code: fluxos comuns (inclui modo plano)', D + 'common-workflows', 'doc', ''),
 'memory': ('Claude Code: memória e CLAUDE.md', D + 'memory', 'doc', ''),
 'permissions': ('Claude Code: permissões', D + 'permissions', 'doc', ''),
 'modes': ('Claude Code: modos de permissão', D + 'permission-modes', 'doc', ''),
 'commands': ('Claude Code: lista de comandos', D + 'commands', 'doc', ''),
 'skills': ('Claude Code: skills', D + 'skills', 'doc', ''),
 'agents': ('Claude Code: subagentes', D + 'sub-agents', 'doc', ''),
 'hooks': ('Claude Code: guia de hooks', D + 'hooks-guide', 'doc', ''),
 'mcp': ('Claude Code: MCP', D + 'mcp', 'doc', ''),
 'web': ('Claude Code na web e no celular', D + 'claude-code-on-the-web', 'doc', ''),
 'costs': ('Claude Code: custos e uso', D + 'costs', 'doc', ''),
 'settings': ('Claude Code: configurações', D + 'settings', 'doc', ''),
 'mcpsite': ('Model Context Protocol (site oficial)', 'https://modelcontextprotocol.io', 'site', ''),
 'skillsrepo': ('Exemplos de skills da Anthropic', 'https://github.com/anthropics/skills', 'site', 'Skills prontas para estudar o formato.'),
 'interactive': ('Claude Code: atalhos do teclado e modo interativo', D + 'interactive-mode', 'doc', ''),
 'model': ('Claude Code: modelo e esforço', D + 'model-config', 'doc', ''),
 'cloudenv': ('Claude Code: ambientes na nuvem', D + 'cloud-environments', 'doc', 'Rede, variáveis, segredos de rede e script de preparo.'),
}

def page(serve, como, exemplo, cuidados, exercicio, prompt):
    md = "## Para que serve\n" + serve + "\n## Como funciona\n" + como
    if exemplo:
        md += "\n## Exemplo\n" + exemplo
    md += "\n## Cuidados\n" + "\n".join("- " + c for c in cuidados)
    md += "\n## Exercício\n" + exercicio + "\n## Prompt para praticar\n> " + prompt + "\n"
    return md

T = []
def topic(nome, fontes, *a):
    T.append({"nome": nome, "pagina": page(*a), "fontes": [F[k][1] for k in fontes]})

topic("O que é o Claude Code e onde usar", ['overview', 'web'],
 "O Claude Code é um assistente que **trabalha dentro do seu projeto**: lê os arquivos, edita, roda comandos e testes, e usa o Git. Você conversa em português e ele age, pedindo permissão quando precisa.",
 "- Funciona no **terminal**, no **VS Code** e no **JetBrains**, no **app de computador**, na **web** (claude.ai/code) e no **celular** (aba Code do app Claude).\n- Todos leem as mesmas instruções do projeto (`CLAUDE.md`), as mesmas configurações e as mesmas ferramentas conectadas (MCP).\n- No computador ele trabalha nos seus arquivos. Na web e no celular, ele trabalha numa **máquina na nuvem** com uma cópia do repositório do GitHub (é assim que o Central Pessoal é feito).",
 "Você escreve: \"rode os testes e corrija o que falhar\". Ele roda `npm test`, lê o erro, abre o arquivo, corrige, roda de novo e mostra o que mudou.",
 ["Ele erra: confira sempre o resultado (testes, prévia no navegador).", "Ele só sabe do projeto o que lê ou o que você conta: contexto bom = resultado bom.", "No celular, o trabalho fica na nuvem até virar commit e PR."],
 "Liste 3 tarefas do Central Pessoal que você já pediu e diga, para cada uma, que ferramentas o Claude Code precisou usar (ler arquivo, editar, rodar comando, GitHub).",
 "Me explique a diferença entre conversar com o Claude no chat comum e usar o Claude Code num projeto. Use exemplos de um app pessoal em React e diga quando usar cada um.")

topic("Instalar e a primeira sessão no computador", ['overview'],
 "Ter o Claude Code no seu computador para estudar e mexer no projeto com calma, vendo cada passo.",
 "- Windows (PowerShell): `irm https://claude.ai/install.ps1 | iex`. Mac/Linux: `curl -fsSL https://claude.ai/install.sh | bash`. Confira com `claude --version`.\n- No Windows, instale também o **Git for Windows**.\n- Entre na pasta do projeto e digite `claude`. Na primeira vez, ele pede o login da sua conta Claude.\n- Pedido único sem abrir conversa: `claude -p \"explique o src/store.tsx\"`.\n- `/help` mostra os comandos; `/exit` sai.",
 "```\ngit clone https://github.com/leoemfs/Central-Pessoal\ncd Central-Pessoal\nclaude\n```\nDepois: \"me dê um tour de 5 minutos por este projeto\".",
 ["Instale pela forma oficial: a instalação nativa se atualiza sozinha.", "Rode sempre dentro da pasta do projeto: é ela que ele enxerga.", "Comece só lendo e perguntando, antes de pedir mudanças."],
 "Instale, clone o Central Pessoal e peça o tour. Anote 3 coisas que você não sabia sobre o app.",
 "Sou iniciante e vou instalar o Claude Code no Windows pela primeira vez. Me guie passo a passo, dizendo o que devo ver em cada etapa e o que fazer se aparecer erro.")

topic("Como pedir: explorar, planejar, fazer e conferir", ['workflows'],
 "Conseguir bons resultados de primeira. O jeito de pedir muda tudo.",
 "1. **Explorar:** \"leia X e me explique como funciona Y\" (sem mudar nada).\n2. **Planejar:** \"proponha um plano para Z\" (ou use o modo plano).\n3. **Fazer:** aprove o plano e deixe ele construir.\n4. **Conferir:** \"rode os testes\", \"abra no navegador e me mostre\".\n\nAjuda muito:\n- citar arquivos com `@caminho/arquivo`;\n- colar prints e mensagens de erro;\n- dizer **o que é sucesso** (\"pronto quando o teste X passar\");\n- dar exemplos do que você quer.",
 "Pedido fraco: \"melhora a lista de compras\". Pedido bom: \"na lista de mercado, os itens marcados devem descer para 'No carrinho'. Pronto quando: marcar desce, desmarcar volta ao corredor, e os testes de `src/lists.test.ts` passam\".",
 ["Um pedido por vez: tarefas misturadas viram resultados misturados.", "Se ele foi para o caminho errado, interrompa (Esc) e corrija cedo.", "Peça para ele perguntar quando não tiver certeza."],
 "Reescreva um pedido antigo seu ao Claude no formato: o que, onde, por que e \"pronto quando\".",
 "Vou te mandar um pedido que fiz para um assistente de código. Reescreva no melhor formato (contexto, objetivo, critério de pronto, limites) e explique cada mudança: [cole o pedido]")

topic("CLAUDE.md: as instruções do projeto", ['memory'],
 "Guardar as regras do projeto num arquivo que o Claude lê **toda vez que começa**. É por isso que ele já sabe responder em português simples e seguir a Central no Central Pessoal.",
 "- `CLAUDE.md` na raiz do projeto (ou `.claude/CLAUDE.md`): regras do projeto, vão para o Git.\n- `~/.claude/CLAUDE.md`: suas regras para todos os projetos.\n- `CLAUDE.local.md`: notas pessoais do projeto (fora do Git).\n- `@arquivo` dentro do CLAUDE.md importa outro arquivo.\n- `.claude/rules/*.md`: regras por assunto, que podem valer só para certas pastas.\n- **Memória automática:** o próprio Claude anota aprendizados por projeto; `/memory` mostra e edita.\n- `/init` cria um CLAUDE.md inicial olhando o projeto.",
 "```\n# Regras técnicas\n- Rode `npm test` e `npm run build` antes do PR.\n- Todo campo novo precisa de padrão em `normalize()` (src/data.ts).\n```",
 ["Mantenha curto (até umas 200 linhas): longo demais, ele segue menos.", "Regras concretas e conferíveis (\"rode npm test\") funcionam; vagas (\"código bom\") não.", "É uma orientação, não uma trava: para algo que deve acontecer **sempre**, use um hook."],
 "Leia o `CLAUDE.md` do Central Pessoal e classifique cada regra em: jeito de conversar, fluxo de trabalho, regra técnica ou Git. Qual você mudaria?",
 "Aqui está o CLAUDE.md do meu projeto. Aponte regras vagas, repetidas ou que se contradizem e proponha uma versão mais curta e clara: [cole o arquivo]")

topic("Permissões e modos de trabalho", ['permissions', 'modes'],
 "Decidir o quanto o Claude pode fazer sozinho, com segurança.",
 "- Ler arquivos não pede permissão. Editar, rodar comandos e acessar a internet pedem, a não ser que você libere.\n- **Modos** (troque com Shift+Tab no terminal):\n- **Manual** (`default`): pergunta no primeiro uso de cada coisa.\n- **Aceitar edições** (`acceptEdits`): edita arquivos sem perguntar.\n- **Plano** (`plan`): só lê e planeja, não edita.\n- **Auto** (`auto`): segue sem perguntar o rotineiro; um verificador confere cada ação antes.\n- Regras fixas em `.claude/settings.json`, no bloco `permissions`, com listas `allow`, `ask` e `deny`. O `deny` sempre vence.",
 "```\n{\"permissions\": {\n  \"allow\": [\"Bash(npm run *)\", \"Bash(npm test)\"],\n  \"deny\": [\"Read(./.env)\"]\n}}\n```",
 ["\"Sim, não pergunte de novo\" grava uma regra em `.claude/settings.local.json`.", "Regras de permissão não são uma barreira de segurança completa: o isolamento (sandbox, nuvem) é que protege de verdade.", "Modos que pulam todas as permissões são só para máquinas isoladas."],
 "Escreva 3 regras `allow` e 1 `deny` que fariam sentido para o Central Pessoal, e explique cada uma.",
 "Explique os modos de permissão do Claude Code como se eu fosse iniciante, com um exemplo de quando usar cada um num projeto pessoal, e os riscos de cada um.")

topic("Modo plano: pensar antes de mexer", ['workflows', 'modes'],
 "Ver e aprovar o plano **antes** de qualquer mudança. Evita retrabalho em tarefas médias e grandes.",
 "- Entre com Shift+Tab até aparecer \"plan mode\", com `/plan` ou abrindo com `claude --permission-mode plan`.\n- O Claude explora o projeto e apresenta o plano.\n- Você escolhe: aprovar e deixar ele seguir, aprovar e revisar cada edição, ou continuar planejando.\n- Ctrl+G abre o plano no seu editor para você ajustar.",
 "\"/plan adicionar repetição semanal na Agenda\" → ele lê `Agenda.tsx`, `types.ts` e `data.ts`, e propõe: campo novo, padrão no normalize, regra pura com teste, tela. Você aprova ou pede ajuste.",
 ["Use para tudo que mexe em mais de um arquivo.", "Leia o plano de verdade: é a hora mais barata de corrigir o rumo.", "No Central Pessoal, a Central e os documentos de `docs/futuro/` fazem o papel de plano aprovado."],
 "Pegue um item da fila da Central e peça um plano no modo plano. Compare com o que está no documento do item.",
 "Antes de mexer em código, me mostre um plano para [tarefa]: arquivos afetados, passos, riscos e como vamos testar. Não edite nada até eu aprovar.")

topic("Comandos com barra (/) mais úteis", ['commands'],
 "Atalhos para controlar a sessão sem ter que explicar em texto.",
 "- `/init`: cria o CLAUDE.md.\n- `/memory`: edita as memórias e instruções.\n- `/plan`: entra no modo plano.\n- `/clear`: começa do zero (use entre tarefas diferentes).\n- `/compact`: resume a conversa para liberar espaço.\n- `/context`: mostra o que está ocupando o contexto.\n- `/rewind`: volta a um ponto anterior.\n- `/model` e `/effort`: trocam o modelo e o quanto ele pensa.\n- `/code-review` e `/security-review`: revisão do que mudou.\n- `/usage`: mostra quanto você usou.\n- `/mcp`, `/hooks`, `/agents`, `/skills`: mostram o que está ligado.\n- `/help`: lista tudo.",
 "Terminou uma tarefa e vai começar outra? `/clear`. Conversa longa e ele começou a esquecer coisas? `/compact foque na tarefa da Agenda`.",
 ["Os comandos só funcionam no começo da mensagem.", "Na nuvem, alguns comandos funcionam diferente (ex.: `/model sonnet` com o nome, sem menu).", "Uma skill com o mesmo nome de um comando substitui o comando."],
 "Numa sessão, use `/context` antes e depois de `/compact` e anote a diferença.",
 "Liste os 10 comandos com / do Claude Code que mais ajudam um iniciante e dê uma situação real para cada um.")

topic("Skills: o que são e como funcionam", ['skills', 'skillsrepo'],
 "Ensinar ao Claude um **jeito de fazer** que você repete (uma receita) e que ele carrega **só quando precisa**. Economiza explicação e uso.",
 "- Uma skill é uma pasta com um arquivo `SKILL.md`: um cabeçalho (YAML) e as instruções em texto.\n- Onde ficam: `.claude/skills/<nome>/SKILL.md` (do projeto, vai para o Git) ou `~/.claude/skills/<nome>/SKILL.md` (suas, em todos os projetos).\n- O campo `description` diz **quando** usar: o Claude lê só as descrições e abre a skill inteira quando o pedido combina.\n- Você também chama direto: `/nome-da-skill`.\n- Campos úteis: `disable-model-invocation: true` (só você chama), `allowed-tools`, `argument-hint`.\n- `$ARGUMENTS` recebe o que você escreve depois do comando.\n- Arquivos de apoio (exemplos, scripts) ficam na mesma pasta.\n- Já vêm algumas prontas: `/code-review`, `/simplify`, `/loop`.",
 None,
 ["Descrição vaga = a skill nunca é usada sozinha. Diga quando usar.", "Campo com nome errado é ignorado em silêncio.", "Sessões na nuvem (web e celular) não leem as skills do seu computador: as do projeto precisam estar no Git."],
 "Abra o repositório de exemplos de skills da Anthropic, escolha uma e explique o cabeçalho e as instruções.",
 "Me explique como as skills do Claude Code são carregadas (descrição primeiro, conteúdo só quando usada) e por que isso economiza contexto. Compare skill, CLAUDE.md e comando com /.")

topic("Criar sua primeira skill", ['skills'],
 "Transformar um pedido que você faz sempre num comando seu.",
 "1. Crie a pasta `.claude/skills/nova-versao/`.\n2. Crie o `SKILL.md` com o cabeçalho e as instruções.\n3. Use com `/nova-versao` (não precisa reiniciar).\n4. Ajuste a descrição até ele usar sozinho na hora certa.",
 "```\n---\ndescription: Fecha um item da Central. Use quando o Leonardo disser que um item foi testado e aprovado.\ndisable-model-invocation: true\nargument-hint: [id do item]\n---\nPara o item $ARGUMENTS:\n1. Mova-o para Feito em docs/CENTRAL.md com a versão e o PR.\n2. Atualize o README.md e o documento do item.\n3. Rode npm test e npm run build.\n```",
 ["Uma skill, uma tarefa.", "Escreva como para uma pessoa nova no projeto: passos claros e o que é \"pronto\".", "Teste com um caso real antes de confiar."],
 "Escreva (no notebook) uma skill para uma tarefa sua do dia a dia no projeto. Depois peça ao Claude para revisar.",
 "Quero criar uma skill do Claude Code para [tarefa]. Me ajude a escrever o SKILL.md: descrição que dispare na hora certa, passos, critério de pronto e o que ela não deve fazer.")

topic("Subagentes: ajudantes com contexto próprio", ['agents'],
 "Mandar uma parte do trabalho para um ajudante que trabalha **em separado** e volta só com o resumo. A conversa principal fica limpa.",
 "- Cada subagente tem as próprias instruções, ferramentas e modelo.\n- Prontos: **Explore** (busca no código, só leitura), **Plan** (pesquisa para o plano), **general-purpose** (tarefas com várias etapas).\n- Os seus: arquivos `.md` em `.claude/agents/` (projeto) ou `~/.claude/agents/`, com `name`, `description` e, se quiser, `tools` e `model`.\n- Use dizendo \"use o agente X para...\" ou com `@agent-nome`.",
 "```\n---\nname: revisor\ndescription: Revisa mudanças de código procurando bugs e regras do CLAUDE.md quebradas\ntools: Read, Glob, Grep\nmodel: sonnet\n---\nVocê é um revisor de código. Aponte problemas concretos, com arquivo e linha.\n```",
 ["Subagentes também gastam uso: use quando o trabalho é grande ou paralelo.", "Eles não veem a sua conversa: escreva o pedido completo.", "Sem `name` ou `description` o arquivo é ignorado."],
 "Escreva um subagente \"testador\" para o Central Pessoal (só leitura e rodar testes). Quais ferramentas ele deve ter?",
 "Explique quando vale usar um subagente no Claude Code e quando é melhor fazer na conversa principal, com 3 exemplos de um projeto React.")

topic("Hooks: o que deve acontecer sempre", ['hooks'],
 "Rodar algo **automaticamente** em momentos certos (antes ou depois de uma edição, ao terminar), sem depender de o Claude lembrar.",
 "- Ficam em `.claude/settings.json`, no bloco `hooks`.\n- Momentos (eventos): `PreToolUse` (antes de uma ação), `PostToolUse` (depois), `Stop` (ao terminar a resposta), `SessionStart`, `Notification`, entre outros.\n- `matcher` escolhe a ferramenta (ex.: `Edit|Write`).\n- O hook recebe os dados da ação em JSON. Se sair com código **2**, a ação é **bloqueada** e o motivo volta para o Claude.\n- `/hooks` mostra os hooks ligados.\n- Nestas conversas do Central Pessoal, um hook avisa ao terminar se ficou algo sem enviar (push) para o GitHub.",
 "```\n{\"hooks\": {\"PostToolUse\": [{\n  \"matcher\": \"Edit|Write\",\n  \"hooks\": [{\"type\": \"command\", \"command\": \"npx prettier --write \\\"$(jq -r '.tool_input.file_path')\\\"\"}]\n}]}}\n```\nFormata cada arquivo logo depois que ele edita.",
 ["CLAUDE.md orienta; hook garante.", "Teste o hook com cuidado: um hook com erro pode travar o trabalho.", "O JSON das configurações não aceita comentários."],
 "Pense em uma regra do `CLAUDE.md` do Central Pessoal que deveria ser um hook. Descreva o evento, o matcher e o que o comando faria.",
 "Quero um hook do Claude Code que impeça editar arquivos .env e outro que rode os testes ao terminar. Escreva os dois, explique linha por linha e os riscos.")

topic("MCP: conectar o Claude a outras ferramentas", ['mcp', 'mcpsite'],
 "Dar ao Claude acesso a serviços de fora (GitHub, Notion, Figma, bancos de dados, Google...) de um jeito padronizado.",
 "- MCP (Model Context Protocol) é um padrão aberto: cada **servidor MCP** oferece ferramentas que aparecem para o Claude.\n- Adicionar: `claude mcp add --transport http notion https://mcp.notion.com/mcp`.\n- Servidor local: `claude mcp add --transport stdio nome -- npx -y pacote`.\n- `claude mcp list` lista; `/mcp` mostra a situação e faz o login.\n- Para o projeto todo: arquivo `.mcp.json` na raiz.\n- Nestas conversas do Central Pessoal, o GitHub chega pelo MCP: é por ele que eu crio e mesclo PRs.",
 None,
 ["Só conecte servidores em que você confia: o conteúdo que vem de fora pode tentar dar ordens ao Claude.", "Cada servidor ligado ocupa contexto: desligue o que não usa.", "Para bancos de dados, use um usuário só de leitura."],
 "Liste 3 serviços que você usa e que seriam úteis conectados ao Claude Code. Para um deles, procure se já existe servidor MCP.",
 "Explique o que é MCP com uma analogia simples, como um servidor MCP expõe ferramentas para o Claude e quais cuidados de segurança tomar.")

topic("Git, GitHub e PRs com o Claude", ['workflows', 'web'],
 "Trabalhar com segurança: cada mudança num branch, revisada num PR e só depois publicada.",
 "- **Commit:** um pacote de mudanças com uma mensagem.\n- **Branch:** uma linha de trabalho separada (aqui, um branch por conversa).\n- **PR:** pedido para juntar o branch ao `main`, com descrição e testes.\n- Ao mesclar no Central Pessoal, o GitHub Actions publica no GitHub Pages.\n- O Claude escreve commits e PRs, resolve conflitos e responde a comentários. `/code-review` revisa antes.\n- Regra deste projeto: sem force push e sem rebase. PR de código você mescla; de documentos, o Claude mescla.",
 None,
 ["Leia o resumo do PR antes de mesclar.", "Conflito = duas mudanças no mesmo lugar: peça para juntar sem perder nada dos dois lados.", "Nunca guarde senhas no repositório."],
 "Abra um PR antigo do Central Pessoal no GitHub e identifique: branch, commits, arquivos mudados e o resumo dos testes.",
 "Explique branch, commit, PR, merge e conflito usando o exemplo de duas pessoas editando a mesma receita, e depois o equivalente no Git.")

topic("Sessões na nuvem: web e celular", ['web'],
 "Programar pelo celular, como você faz no Central Pessoal: o Claude trabalha numa máquina na nuvem que continua rodando mesmo com o celular bloqueado.",
 "- Comece em claude.ai/code, na aba Code do app ou com `claude --cloud \"tarefa\"` no terminal.\n- A sessão clona o repositório do GitHub. O que ficou só no seu computador (sem push) não vai.\n- O resultado volta como commits num branch e um PR.\n- `claude --teleport` traz uma sessão da nuvem para o terminal do computador.\n- `/autofix-pr` faz o Claude acompanhar o PR e corrigir falhas de teste e comentários.",
 None,
 ["A nuvem não lê as skills e configurações só do seu computador: o que precisa valer lá deve estar no repositório.", "A máquina é recolhida depois de um tempo parada: o que importa precisa virar commit.", "Usa o mesmo limite do seu plano."],
 "Compare: o que você faz pelo celular hoje e o que faria no computador com o Claude Code no terminal. Quando cada um é melhor?",
 "Explique como funciona uma sessão do Claude Code na nuvem: de onde vem o código, onde ele roda, como o resultado volta e o que se perde quando a sessão termina.")

topic("Economizar uso e manter o contexto limpo", ['costs'],
 "Fazer mais com o seu limite. É o mesmo motivo do combinado de \"até 10% por dia\" na Central.",
 "- **Contexto** é tudo o que o Claude está \"vendo\": conversa, arquivos lidos, instruções. A cada mensagem, tudo isso é reenviado.\n- `/clear` entre tarefas diferentes; `/compact` para resumir uma conversa longa.\n- Escolha o modelo: os médios para o dia a dia e o maior só para problemas difíceis (`/model`). `/effort` diminui o quanto ele pensa.\n- CLAUDE.md curto e receitas em **skills** (só carregam quando precisa).\n- Desligue servidores MCP que não usa.\n- Modo plano evita trabalho jogado fora.\n- `/usage` mostra o gasto e dá dicas.",
 None,
 ["Sessão aberta o dia todo fica cara até para perguntas pequenas: comece uma nova para cada assunto.", "Prévias visuais e testes no navegador consomem bastante: peça só quando vale a pena.", "Subagentes e tarefas agendadas também contam."],
 "Olhe uma conversa longa sua e aponte 3 momentos em que um `/clear` ou uma conversa nova teria economizado.",
 "Me dê um checklist de 10 hábitos para usar o Claude Code gastando menos, do mais importante para o menos importante, explicando o porquê de cada um.")

topic("Configurações: settings.json", ['settings', 'permissions'],
 "Saber onde ficam e como mudar as configurações sem quebrar nada.",
 "- `~/.claude/settings.json`: suas, em todos os projetos.\n- `.claude/settings.json`: do projeto, vai para o Git.\n- `.claude/settings.local.json`: suas, só neste projeto.\n- Ordem de força: da empresa > linha de comando > local > projeto > suas.\n- Listas (como `permissions.allow`) se somam; valores únicos, o mais forte vence.\n- `/config` muda pelo menu; `/status` mostra quais arquivos foram lidos.",
 "```\n{\n  \"$schema\": \"https://json.schemastore.org/claude-code-settings.json\",\n  \"permissions\": {\"allow\": [\"Bash(npm run test *)\"], \"deny\": [\"Read(./.env)\"]}\n}\n```",
 ["JSON não aceita comentários nem vírgula sobrando: um erro invalida o arquivo.", "Na nuvem, só valem as configurações que estão no repositório.", "Prefira mudar pelo `/config` quando estiver começando."],
 "Desenhe (no mapa mental) os 3 arquivos de configuração e o que você colocaria em cada um.",
 "Explique os níveis de configuração do Claude Code (usuário, projeto, local, empresa) com um exemplo de conflito entre eles e qual valor vence.")

# ---------- Trilha 2: Usar o Claude gastando menos (pedida em 05/12, conferida em 06/12/2026) ----------
T1 = T
T = []

topic("O que gasta uso: tokens e contexto", ['costs'],
 "Entender de onde vem o gasto, para saber onde economizar.",
 "- O Claude lê e escreve em **tokens** (pedaços de palavras). O seu limite é contado em tokens.\n- **Contexto** é tudo o que ele está vendo: instruções (CLAUDE.md, descrições de skills e ferramentas), a conversa, os arquivos lidos e as saídas dos comandos.\n- A cada mensagem sua, e a cada vez que ele usa uma ferramenta, **o contexto inteiro é reenviado**. Por isso uma pergunta pequena numa conversa enorme custa caro.\n- O **cache** (uma memória de curto prazo) deixa mais barato o que se repete. Depois de uma pausa longa, a primeira mensagem relê tudo sem esse desconto.\n- O que ele **pensa** e **escreve** também conta.\n- Também gastam: subagentes, tarefas agendadas e o próprio resumo do `/compact`.",
 'Uma sessão aberta desde cedo, com 40 arquivos lidos: a pergunta "o teste passou?" reenvia tudo isso. A mesma pergunta numa conversa nova custa quase nada.',
 ["O gasto cresce com o tamanho da conversa, não com o tamanho da sua pergunta.", "Ler arquivos grandes inteiros enche o contexto rápido: peça o trecho exato.", "Saídas longas de comandos (testes, logs) também ficam no contexto."],
 "Pense na última conversa longa que você teve com o Claude no Central Pessoal. Liste o que ficou no contexto sem precisar (arquivos, testes, prévias).",
 "Me explique, com uma analogia do dia a dia, o que são tokens, contexto e cache no Claude Code, e por que uma conversa longa gasta mais mesmo com perguntas curtas.")

topic("Ver o gasto: /usage e /context", ['costs', 'commands'],
 "Medir antes de cortar: você vê o que pesa e muda o hábito certo.",
 "- `/usage`: nas assinaturas, mostra as barras de uso do plano e uma **divisão do que consumiu** (skills, subagentes, servidores MCP), com **recomendações**. As teclas `d` e `w` trocam entre o último dia e a última semana.\n- Se aparecer `f to fix`, a tecla `f` aplica as recomendações que ele consegue.\n- `/context`: mostra o que está ocupando o contexto agora.\n- Enquanto ele trabalha, ao lado do indicador aparece quantos tokens a resposta atual já produziu.\n- `/insights`: um relatório de como você trabalha (pedidos mal entendidos, sugestões).\n- Na web e no celular, o uso do plano aparece em claude.ai, em Configurações › Uso.",
 'Você roda `/usage` e vê "25% Trim CLAUDE.md · 49k tokens per request": um quarto do seu uso recente carregava um CLAUDE.md enorme. Encurtar resolve.',
 ["Os números do `/usage` são estimativas feitas no seu aparelho: o uso de outros aparelhos não entra.", "A porcentagem de cada recomendação mostra a parte do uso a que ela se aplica, não quanto você vai economizar.", "No Central Pessoal, o número do dia vem de você: eu não vejo o medidor."],
 "Se tiver o Claude Code no computador, rode `/context` no começo de uma sessão e de novo depois de ele ler 3 arquivos. Anote o que cresceu.",
 "Vou colar a saída do meu /usage (ou do /context). Me diga o que mais pesa e quais 3 mudanças de hábito trariam mais economia: [cole aqui]")

topic("/clear, /compact e uma conversa por assunto", ['costs', 'commands'],
 "Manter a conversa curta. É o hábito que mais economiza.",
 "- `/clear`: começa do zero e **não custa nada**. Use ao trocar de assunto.\n- Antes de limpar, `/rename nome` dá um nome à sessão; depois, `/resume` volta nela.\n- `/compact`: resume a conversa para liberar espaço. Dá para dizer o que guardar: `/compact foque nos testes e no que mudou`.\n- O `/compact` lê a conversa toda para resumir, então é um pedido grande. Se você não precisa continuar o assunto, `/clear` é melhor.\n- Quando o contexto chega perto do limite, ele resume sozinho.\n- No CLAUDE.md dá para dizer o que guardar nos resumos (um bloco \"Compact instructions\").\n- Na web e no celular: **uma sessão nova por item**, como nos pacotes do Central Pessoal.",
 'Terminou o curso de Excel e vai mexer nas Finanças? Sessão nova. A conversa da Agenda ficou longa, mas falta pouco? `/compact guarde o plano e os arquivos mudados`.',
 ["Depois do `/clear` ele esquece tudo: o que importa precisa estar num arquivo (a Central, o documento do item).", "Resumir várias vezes seguidas perde detalhes: é melhor começar de novo com um bom resumo.", "Na nuvem a conversa também é resumida sozinha quando enche; você percebe porque ele passa a lembrar menos detalhes."],
 "Escreva em 5 linhas o resumo que você daria para começar uma conversa nova sobre um item em andamento: o que é, o que já foi feito, o que falta e onde está anotado.",
 "Resuma esta conversa em até 10 linhas para eu começar uma sessão nova sem perder nada importante: objetivo, decisões, arquivos mudados, o que falta e onde está anotado.")

topic("Pedidos que economizam", ['costs', 'workflows'],
 "Pedido vago faz o Claude procurar no projeto todo. Pedido certeiro vai direto ao ponto.",
 "- Diga **onde**: o arquivo, a tela ou o módulo (`@src/modules/estudos/Biblioteca.tsx`).\n- Diga **o que é pronto**: \"pronto quando o teste X passar\". Ele confere sozinho e erra menos.\n- **Um assunto por pedido.**\n- **Mande um print** do problema: vale mais que um parágrafo.\n- Corrija cedo: **Esc** interrompe; `/rewind` (ou Esc duas vezes) volta a um ponto anterior.\n- Junte perguntas pequenas numa mensagem só: cada mensagem reenvia o contexto.\n- Peça respostas curtas quando não precisa de explicação.",
 'Caro: "melhora o Estudos". Barato: "na Biblioteca, o curso de Excel não aparece na lista (print). Ache o motivo em Biblioteca.tsx e corrija. Pronto quando o curso aparecer e o npm test passar".',
 ["Pedido curto demais também sai caro: ele adivinha, erra e você pede de novo.", '"Faça uma análise geral do código" é um dos pedidos mais caros que existem.', "Se ele começou pelo caminho errado, pare logo: cada passo errado é uso jogado fora."],
 "Pegue 3 pedidos seus recentes e reescreva cada um com: onde, o que fazer e pronto quando.",
 "Reescreva este pedido para gastar menos uso: deixe claro onde mexer, o que fazer, o critério de pronto e o que não fazer. Explique o que mudou: [cole o pedido]")

topic("CLAUDE.md enxuto e documentos lidos só quando precisa", ['memory', 'costs'],
 "O CLAUDE.md é carregado no começo de **toda** sessão e fica no contexto o tempo todo. Cada linha a mais é paga em todas as mensagens.",
 "- Mantenha abaixo de umas **200 linhas**, só com o essencial.\n- Regras de uma tarefa específica (revisar PR, criar curso) vão para **skills**: só carregam quando usadas.\n- Os detalhes ficam em documentos que ele abre **só quando precisa**. No Central Pessoal: \"leia `docs/CENTRAL.md`\" e \"abra só o documento do item\" em `docs/futuro/`.\n- Cuidado com `@arquivo` dentro do CLAUDE.md: ele importa o arquivo inteiro em todas as sessões. Para \"leia quando precisar\", escreva só o caminho, sem `@`.\n- O `/usage` avisa quando o CLAUDE.md está pesando.",
 "O CLAUDE.md do Central Pessoal manda ler a Central primeiro e abrir só o documento do item. Assim a história de todos os itens não entra em toda conversa.",
 ["Regra repetida em dois lugares gasta em dobro e pode se contradizer.", "O que deve acontecer sempre (ex.: rodar testes) fica melhor num hook do que num texto longo.", "Releia de tempos em tempos: regra velha que ninguém usa só ocupa espaço."],
 "Conte as linhas do CLAUDE.md do Central Pessoal. Marque 3 trechos que poderiam virar skill ou ir para um documento lido só quando precisa.",
 "Aqui está meu CLAUDE.md. Separe o que precisa estar sempre carregado do que pode virar skill ou documento lido só quando necessário, e proponha uma versão com menos da metade do tamanho: [cole]")

topic("Skills sob demanda: por que economizam", ['skills', 'costs'],
 "Ter receitas prontas sem pagar por elas o tempo todo.",
 "- No começo da sessão, só o **nome e a descrição** de cada skill entram no contexto.\n- O conteúdo inteiro só carrega quando a skill é usada: por você, com `/nome`, ou pelo Claude, quando o pedido combina com a descrição.\n- Depois de carregada, ela fica na conversa até o fim (ou até o `/clear`).\n- A descrição tem limite: na lista, o texto de `description` (mais `when_to_use`) é cortado em 1.536 caracteres.\n- Arquivos de apoio na pasta da skill (exemplos, referências) só são lidos quando ela manda.\n- `disable-model-invocation: true` faz só você chamar a skill, e a descrição sai da lista que o Claude vê.\n- Uma skill de \"visão geral do projeto\" evita que ele leia vários arquivos para se localizar.",
 'A skill que cria cursos para o app ocupa só uma linha de descrição até você pedir um curso. Aí ela carrega as regras completas.',
 ["Skill grande demais (mais de 500 linhas) pesa quando carrega: divida em arquivos de apoio.", "Muitas skills com descrições longas também somam: escreva descrições curtas e certeiras.", "Uma skill usada no começo de uma conversa longa continua ocupando espaço: `/clear` quando terminar."],
 "Escolha uma regra do CLAUDE.md que só vale para uma tarefa e escreva a descrição (1 ou 2 frases) da skill que a substituiria.",
 "Me explique como as skills do Claude Code entram no contexto (descrição, conteúdo, arquivos de apoio) e me ajude a decidir o que do meu projeto deveria virar skill: [descreva as tarefas que você repete]")

topic("Criar e organizar suas skills", ['skills', 'skillsrepo', 'web'],
 "Montar sua caixa de receitas no lugar certo, para funcionar no computador e na nuvem.",
 "- **Do projeto:** `.claude/skills/<nome>/SKILL.md`. Vai para o Git e funciona também na web e no celular.\n- **Suas:** `~/.claude/skills/<nome>/SKILL.md`. Valem em todos os projetos **do seu computador**; a nuvem não vê.\n- Na nuvem também carregam as skills que você **ativa no claude.ai**.\n- Mesmo nome nos dois lugares: a sua vence a do projeto.\n- Estrutura: um `SKILL.md` curto, com o roteiro, mais arquivos de apoio (`exemplos.md`, `scripts/`) citados no texto.\n- Campos úteis: `description` (quando usar), `argument-hint`, `disable-model-invocation`, `allowed-tools`, `model` e `effort` (modelo e esforço só para aquela tarefa) e `context: fork` (roda num subagente separado).\n- `$ARGUMENTS` (ou `$0`, `$1`...) recebe o que você escreve depois do comando.\n- Os comandos antigos em `.claude/commands/` continuam funcionando; para coisa nova, prefira skill.",
 "```\n.claude/skills/\n  fechar-item/\n    SKILL.md      (passos para mover o item para Feito)\n  curso/\n    SKILL.md      (como montar um curso)\n    modelo.md     (exemplo de curso, lido só quando precisa)\n```",
 ["Campo com nome errado é ignorado sem aviso.", "Uma skill, uma tarefa: skill que faz tudo nunca dispara na hora certa.", "Teste com `/nome` antes de confiar que ele vai usar sozinho."],
 "Desenhe (no mapa mental ou no notebook) as 3 skills que mais ajudariam no Central Pessoal e onde cada uma ficaria: no projeto ou só suas.",
 "Quero organizar minhas skills do Claude Code. Para cada tarefa abaixo, diga se vira skill do projeto ou pessoal, o nome, a descrição e se precisa de arquivos de apoio: [liste as tarefas]")

topic("Comandos que mais ajudam a economizar", ['commands', 'costs'],
 "Os comandos certos na hora certa, sem gastar texto explicando.",
 "- `/clear`: conversa nova (troca de assunto).\n- `/compact [o que guardar]`: resume a conversa.\n- `/rename` e `/resume`: dão nome e voltam a uma sessão.\n- `/rewind`: volta a conversa e o código a um ponto anterior.\n- `/context`: o que está ocupando espaço.\n- `/usage`: uso do plano e recomendações.\n- `/model` troca o modelo; `/effort` troca o esforço.\n- `/plan`: planeja antes de mexer (evita retrabalho).\n- `/mcp`: desliga servidores de ferramentas que você não está usando.\n- `/skills`, `/agents` e `/hooks`: mostram o que está ligado.",
 "Rotina de uma tarefa: `/plan` → aprovar → construir → testar → `/clear`.",
 ["O comando só funciona no começo da mensagem.", "Na web e no celular alguns comandos não aparecem ou funcionam diferente; para trocar de assunto, abra uma sessão nova.", "Uma skill com o mesmo nome de um comando toma o lugar dele."],
 "Monte a sua \"cola\" com 5 comandos e a situação de uso de cada um, e guarde no notebook.",
 "Monte uma cola de bolso com os comandos com / do Claude Code que mais ajudam a gastar menos, com uma linha de quando usar cada um, para eu consultar no dia a dia.")

topic("Atalhos do teclado no terminal", ['interactive'],
 "Controlar o Claude sem digitar: interromper, voltar e mudar de modo.",
 "- **Esc**: interrompe a resposta na hora (ele guarda o que já fez). Use assim que ele for pelo caminho errado.\n- **Esc Esc**: com o campo vazio, abre o menu para voltar a um ponto anterior; com texto, limpa o rascunho.\n- **Shift+Tab**: troca o modo (Manual, Aceitar edições, Plano...).\n- **Ctrl+C**: interrompe; com o campo vazio, apertar duas vezes sai.\n- **Ctrl+R**: procura pedidos antigos.\n- **Ctrl+O**: mostra os detalhes do que ele fez.\n- **Ctrl+B**: manda um comando demorado para o segundo plano.\n- **Ctrl+T**: mostra ou esconde a lista de tarefas dele.\n- **Ctrl+G**: abre o pedido no seu editor de texto (bom para pedidos longos).\n- **Ctrl+V**: cola uma imagem (print).\n- No começo da mensagem: `/` chama comando ou skill; `!` roda um comando do terminal direto; `@` cita um arquivo.",
 'Ele começou a reescrever o arquivo inteiro e você queria só uma linha: **Esc** e escreva "só a linha 42". Errou feio? **Esc Esc** e volte ao ponto antes do erro.',
 ["Os atalhos variam conforme o terminal (no Mac, os que usam Alt precisam de um ajuste no terminal).", "Na web e no celular não há esses atalhos: lá você usa os botões da tela.", "`!` roda o comando de verdade no seu computador: confira antes de apertar Enter."],
 "Numa sessão de teste, use Esc para interromper uma resposta e Esc Esc para voltar. Anote o que aconteceu com os arquivos.",
 "Me ensine os 8 atalhos de teclado mais úteis do Claude Code no terminal, em ordem de importância, com uma situação real para cada um.")

topic("Modelo e esforço certos para cada tarefa", ['model', 'costs'],
 "Não usar um caminhão para levar um envelope.",
 "- `/model` troca o modelo:\n- `haiku`: rápido e econômico, para tarefas simples;\n- `sonnet`: o dia a dia de programação;\n- `opus`: problemas difíceis e decisões grandes (é o padrão nas assinaturas);\n- `opusplan`: usa o opus para planejar e o sonnet para executar.\n- `/effort` muda o quanto ele pensa: `low`, `medium`, `high`, `xhigh` ou `max`. Pensar também gasta, então esforço menor gasta menos.\n- `/effort auto` volta ao padrão do modelo.\n- Subagentes e skills podem ter modelo próprio (ex.: `model: haiku` para tarefas simples).\n- Troque de modelo no começo de uma tarefa, não no meio: a troca faz perder o desconto do cache.",
 "Trocar um texto na tela: `sonnet` com `/effort low`. Planejar a Carreira inteira: `opus` com esforço alto, no modo plano.",
 ["Modelo fraco demais para a tarefa sai mais caro: erra e precisa refazer.", "O limite da sessão e o da semana valem para todos os modelos juntos: trocar de modelo não devolve o limite.", "Na nuvem, use o nome direto (`/model sonnet`)."],
 "Para 5 tarefas do Central Pessoal (corrigir um texto, módulo novo, curso, erro nas contas, ajuste de cor), escolha o modelo e o esforço e explique por quê.",
 "Vou listar tarefas do meu projeto. Para cada uma, recomende o modelo (haiku, sonnet ou opus) e o esforço (low a max) no Claude Code, pensando em gastar menos sem perder qualidade: [liste]")

topic("Subagentes: quando economizam e quando gastam", ['agents', 'costs'],
 "Saber quando vale a pena mandar um ajudante.",
 "- O subagente trabalha com **contexto próprio** e devolve só o resumo. A conversa principal fica limpa.\n- **Economiza** quando a tarefa gera muita saída: rodar testes, ler logs, procurar em muitos arquivos, ler documentação.\n- **Gasta mais** quando a tarefa é pequena: ele começa do zero, relê o que precisa e tem custo próprio.\n- Dá para escolher um modelo menor para ele (`model: haiku`).\n- Equipes de agentes (vários Claude trabalhando juntos) gastam muito mais: só para trabalhos grandes e bem separados.\n- No Central Pessoal, a regra é: subagente só quando você pedir.",
 'Bom uso: "use um subagente para rodar todos os testes e me diga só o que falhou". Mau uso: um subagente para trocar uma palavra num arquivo que já está aberto.',
 ["Ele não vê a sua conversa: o pedido precisa ser completo.", "Vários subagentes ao mesmo tempo multiplicam o gasto.", "O `/usage` mostra quanto os subagentes consumiram."],
 "Liste 3 tarefas do Central Pessoal em que um subagente economizaria e 3 em que ele gastaria mais.",
 "Explique quando um subagente do Claude Code economiza uso e quando gasta mais, e me ajude a escrever um subagente econômico (modelo pequeno, poucas ferramentas) para [tarefa].")

topic("Ambientes na nuvem: rede, segredos e preparo", ['cloudenv', 'web'],
 "Entender a \"máquina\" onde o Claude trabalha quando você usa a web ou o celular, e configurar só o necessário.",
 "- Toda sessão na nuvem roda num **ambiente**. Se você não criou nenhum, ela usa o **Default**.\n- O ambiente guarda:\n- **Acesso à rede** (Network access): `None` (nada), `Limited` (o padrão: npm, GitHub e outros endereços já liberados, mais os domínios que você listar) ou `Full` (qualquer site).\n- **Variáveis de ambiente**: configurações no formato `NOME=valor`. Quem usa o ambiente consegue ler.\n- **Segredos de rede** (Network secrets): chaves de API que o Claude usa **sem ver**. A chave é colocada só nos pedidos para o endereço que você indicar.\n- **Script de preparo** (Setup script): instala ferramentas antes de o Claude começar. Ele não enxerga as variáveis nem os segredos.\n- O script roda na primeira sessão. Se terminar em até uns 5 minutos, a máquina pronta fica guardada e as próximas sessões já começam com tudo instalado. Ele roda de novo quando você muda o script ou a rede, e a cada uns 7 dias.\n- Onde mexer: em claude.ai/code, no seletor de ambiente embaixo da caixa de mensagem; numa sessão aberta, na setinha depois do título, em **Edit cloud environment**.\n- Vai junto o que está no repositório (`CLAUDE.md`, `.claude/skills`, `.claude/settings.json`). O que está só no seu computador não vai.",
 "O Central Pessoal usa o ambiente Default, com rede `Limited` e sem script de preparo: o npm e o GitHub já vêm liberados, e o navegador de testes já vem instalado.",
 ["**Nunca cole chave ou senha no chat** nem numa variável de ambiente: use os Segredos de rede.", "Libere só os domínios de que a tarefa precisa; `Full` só se for mesmo necessário.", "Script de preparo com erro impede a sessão de começar: use `|| true` no que não for essencial."],
 "Abra o seletor de ambiente em claude.ai/code e confira qual ambiente o Central Pessoal usa e qual nível de rede ele tem.",
 "Me explique, como para um iniciante, o que é um ambiente na nuvem do Claude Code (rede, variáveis, segredos, script de preparo) e quando eu precisaria mudar cada um num projeto pessoal.")

topic("A rotina econômica do Central Pessoal", ['costs', 'memory'],
 "Juntar tudo numa rotina que você já usa, entendendo por que cada parte economiza.",
 "- **Orçamento por dia** (até 10% do limite semanal): o combinado do CLAUDE.md.\n- **A Central é a memória:** ideias e decisões ficam em `docs/CENTRAL.md`, não na conversa. Assim dá para limpar a conversa sem perder nada.\n- **Um documento por item** em `docs/futuro/`: o Claude abre só o do item.\n- **Anotar → especificar → aprovar → construir → testar:** aprovar antes evita construir errado.\n- **Uma sessão por pacote** e PRs pequenos: conversas curtas e fáceis de revisar.\n- **Tamanho P, M ou G** antes de construir: avisa o que é caro.\n- **Prévia visual só quando a tela muda bastante:** é das partes mais caras.\n- **Mensagem pronta** para a próxima sessão: começa sem reexplicar.",
 "Fim de um pacote: o Claude manda o link do PR e a mensagem pronta do próximo. Você mescla, abre uma sessão nova e cola a mensagem. A conversa nova começa leve e já sabe o que fazer.",
 ["Conversa que mistura vários assuntos fica cara: separe em itens na Central.", "Se a sessão ficou longa, peça um resumo e comece outra.", "Teste no celular você mesmo quando puder: os testes no navegador feitos pelo Claude gastam bastante."],
 "Escreva a mensagem que você colaria para começar uma sessão nova sobre o próximo item da sua fila.",
 "Revise a minha rotina de trabalho com o Claude (vou descrever) e aponte onde ainda estou gastando uso sem necessidade, com uma sugestão prática para cada ponto: [descreva]")

T2 = T

pack = {
 "formato": "central-pessoal/pacote-de-estudo", "versao": 1,
 "id": "curso-claude", "nome": "Curso de Claude para desenvolvimento",
 "area": {"nome": "Inteligência artificial", "catalogo": "ia"},
 "temas": [{"nome": "Curso de Claude para desenvolvimento", "trilhas": [{
   "nome": "Claude Code na prática",
   "descricao": "Usar o Claude Code de verdade: pedir bem, CLAUDE.md, permissões, modo plano, skills, subagentes, hooks, MCP, GitHub, nuvem e economia de uso.",
   "pagina": "## Sobre esta trilha\nO curso foi escrito como eu, o Claude, ensinaria uma pessoa a trabalhar comigo em projetos de software. Conferido com a documentação oficial em 15/11/2026.\n\nCada página tem: **para que serve**, **como funciona**, exemplo, **cuidados**, um **exercício** e um **prompt para praticar**.\n\n> As próximas trilhas (Fundamentos, Conversar bem, Construir com a API e Fluxo profissional) chegam pelo mesmo link. Importe de novo: só o que é novo entra.",
   "topicos": T1},
  {
   "nome": "Usar o Claude gastando menos",
   "descricao": "Fazer mais com o mesmo limite: contexto, /usage, /clear e /compact, pedidos certeiros, CLAUDE.md enxuto, skills, comandos, atalhos, modelo e esforço, subagentes e ambientes na nuvem.",
   "pagina": "## Sobre esta trilha\nPedida em 05/12 para usar o Claude no Central Pessoal gastando menos do limite semanal. Conferida com a documentação oficial em 06/12/2026.\n\nA ideia central: **o Claude relê a conversa inteira a cada mensagem**. Quase toda economia vem de manter essa conversa curta e focada, e de carregar instruções só quando precisa.\n\nCada página tem: **para que serve**, **como funciona**, exemplo, **cuidados**, um **exercício** e um **prompt para praticar**.",
   "topicos": T2}]}],
 "notebook": {"nome": "Curso de Claude", "descricao": "Como trabalhar com o Claude em desenvolvimento de software."},
 "fontes": [{"titulo": v[0], "url": v[1], "tipo": v[2], "nota": v[3]} for v in F.values()],
 "mapas": [{"nome": "Claude Code: as peças", "raiz": {"texto": "Claude Code", "filhos": [
   {"texto": "Onde usar", "filhos": [{"texto": "Terminal"}, {"texto": "VS Code e app"}, {"texto": "Web e celular (nuvem)"}]},
   {"texto": "Instruções", "filhos": [{"texto": "CLAUDE.md"}, {"texto": "Memória automática"}, {"texto": ".claude/rules"}]},
   {"texto": "Controle", "filhos": [{"texto": "Permissões"}, {"texto": "Modos: Manual, Edições, Plano, Auto"}, {"texto": "settings.json"}]},
   {"texto": "Extensões", "filhos": [{"texto": "Skills (receitas)"}, {"texto": "Subagentes (ajudantes)"}, {"texto": "Hooks (sempre acontece)"}, {"texto": "MCP (outras ferramentas)"}]},
   {"texto": "Trabalho", "filhos": [{"texto": "Explorar → planejar → fazer → conferir"}, {"texto": "Git, branch e PR"}, {"texto": "/clear, /compact, /usage"}]},
 ]}},
  {"nome": "Gastar menos: o que fazer", "raiz": {"texto": "Gastar menos", "filhos": [
   {"texto": "Conversa curta", "filhos": [{"texto": "/clear ao trocar de assunto"}, {"texto": "/compact dizendo o que guardar"}, {"texto": "Uma sessão por item"}]},
   {"texto": "Pedir bem", "filhos": [{"texto": "Onde + o quê + pronto quando"}, {"texto": "Print do problema"}, {"texto": "Esc cedo, /rewind"}]},
   {"texto": "Instruções leves", "filhos": [{"texto": "CLAUDE.md com menos de 200 linhas"}, {"texto": "Skills só quando precisa"}, {"texto": "Documentos lidos sob demanda"}]},
   {"texto": "Ferramenta certa", "filhos": [{"texto": "haiku · sonnet · opus"}, {"texto": "/effort menor no simples"}, {"texto": "Subagente para saída longa"}]},
   {"texto": "Medir", "filhos": [{"texto": "/usage (recomendações)"}, {"texto": "/context"}]},
   {"texto": "Nuvem", "filhos": [{"texto": "Rede Limited"}, {"texto": "Segredos de rede, nunca no chat"}, {"texto": "Script de preparo"}]},
  ]}}],
 "ciclos": [{"nome": "Ciclo 1: Claude Code na prática", "trilha": "Claude Code na prática"},
  {"nome": "Ciclo 2: usar o Claude gastando menos", "trilha": "Usar o Claude gastando menos"}],
}
json.dump(pack, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
