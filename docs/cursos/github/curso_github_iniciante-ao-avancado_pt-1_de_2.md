---
formato: central-pessoal/curso
versao: 1
id: curso-github
nome: Curso de GitHub completo
area: Desenvolvimento de software
catalogo: dev
notebook: Curso de GitHub
notebook_descricao: Git e GitHub do zero ao fluxo usado no MyKhaos.
parte: 1
---

# Tema: Curso de GitHub completo

## Trilha: Git do zero
Descrição: A base de tudo, no seu computador: salvar versões, escrever boas mensagens, ver o histórico e desfazer sem medo.

A base de tudo: o Git no seu computador. Cada aula tem a explicação, um exemplo **do próprio MyKhaos**, cuidados, um **exercício**, uma dica e um **prompt para praticar**. No fim há uma prova.

Ao terminar, você consegue salvar versões com sentido, descobrir quando algo mudou e desfazer um erro sem perder trabalho.

> O jogo **Learn Git Branching** (nos materiais) ajuda muito a visualizar.

> Depois desta trilha vêm **GitHub e colaboração**, **Automação e publicação**, **Git avançado**, **Segurança e boas práticas** e **GitHub com IA**. O curso termina com um projeto.

### Tópico: Controle de versão: o que é Git e o que é GitHub
Fontes: https://git-scm.com/book/pt-br/v2/Primeiros-Passos-Sobre-Controle-de-Vers%C3%A3o, https://docs.github.com/pt/get-started/getting-started-with-git

#### Explicação
Guardar **cada versão** do projeto, saber o que mudou, quem mudou e por quê, e poder voltar atrás. É o "Ctrl+Z" do projeto inteiro, com histórico para sempre.

- **Git** é o programa que guarda as versões. Roda no seu computador (ou na máquina do Claude na nuvem).
- **GitHub** é o site que guarda uma cópia do repositório na internet e acrescenta colaboração: PRs, revisão, issues, automações (Actions) e sites (Pages).
- Cada versão salva é um **commit**: uma foto do projeto com uma mensagem.
- O Git é **distribuído**: cada cópia tem o histórico inteiro.

#### Exemplo
O MyKhaos tem centenas de commits. Cada versão do app (v0.16, v0.17… até a de hoje) virou um ou mais commits e um PR no GitHub. Ao mesclar, o GitHub publica o app sozinho.

#### Cuidados
- Git ≠ GitHub: dá para usar Git sem GitHub, mas não o contrário.
- O histórico é público num repositório público: nada de senhas ou dados pessoais.
- Commits pequenos e frequentes contam a história melhor do que um commit gigante.

#### Exercício
Abra o repositório do MyKhaos no GitHub e encontre: quantos commits ele tem, o último commit e quem fez.

> Dica: na dúvida, pense assim: o **Git** é o caderno com todas as versões; o **GitHub** é a estante na internet onde o caderno fica guardado e outras pessoas podem ler.

#### Prompt para praticar
> Explique a diferença entre Git e GitHub com uma analogia do dia a dia e depois com um exemplo real de um app pessoal publicado no GitHub Pages.

#### Perguntas
- O que é um commit? | Uma versão salva do projeto, com uma mensagem
- Qual dos dois é um site: Git ou GitHub? | GitHub
- O que quer dizer "distribuído"? | Cada cópia do projeto tem o histórico inteiro

#### Questionário
1. O GitHub saiu do ar por uma hora. O que você ainda consegue fazer no seu computador?
- [x] Fazer commits e ver o histórico
- [ ] Abrir os arquivos, mas sem salvar versões até ele voltar
- [ ] Fazer commits, mas sem ver o histórico, que fica no site
> O Git roda no computador e tem o histórico completo. Só o envio espera o site voltar.
2. O que o GitHub acrescenta ao Git?
- [ ] A possibilidade de voltar a uma versão antiga
- [ ] O histórico de quem mudou cada arquivo
- [x] Pull requests, issues, automações e publicação de sites
> Versões e histórico já são do Git. O GitHub junta a colaboração em volta.
3. Você apagou uma senha de um arquivo num repositório público e fez um commit. Ela sumiu?
- [ ] Sim, o commit novo tira a senha também das versões antigas
- [ ] Sim, mas só depois de enviar o commit com git push
- [x] Não, ela continua nas versões antigas
> O histórico guarda tudo. Senha que entrou no Git precisa ser trocada.

### Tópico: Instalar e configurar o Git
Fontes: https://git-scm.com/downloads, https://git-scm.com/book/pt-br/v2/Primeiros-Passos-Sobre-Controle-de-Vers%C3%A3o

#### Explicação
Deixar o Git pronto no seu computador, com o seu nome e e-mail nos commits.

1. Instale pelo site oficial (no Windows, o Git for Windows já traz o Git Bash).
2. Confira: `git --version`.
3. Diga quem você é (vale para todos os projetos):
```
git config --global \
  user.name "Ana Souza"
git config --global \
  user.email "ana@exemplo.com"
```
Depois, mais duas coisas:
- Nome padrão do ramo principal: `git config --global init.defaultBranch main`.
- Veja tudo: `git config --list`.

#### Exemplo
Nos commits do MyKhaos você vê dois autores: você (quando mescla pelo GitHub) e o Claude (`Co-Authored-By`), porque as conversas na nuvem configuram o autor assim.

#### Cuidados
- Use no `user.email` o mesmo e-mail da conta do GitHub, para os commits aparecerem no seu perfil.
- O GitHub permite um e-mail "noreply" para esconder o seu e-mail real.
- Configuração `--global` vale para todos os projetos; sem ela, só para o projeto atual.

#### Exercício
Instale o Git, configure nome e e-mail e mostre o resultado de `git config --list`.

> Dica: se um dia o commit aparecer no GitHub com um boneco cinza no lugar da sua foto, o e-mail do `git config` é diferente do e-mail da conta.

#### Prompt para praticar
> Vou instalar o Git no Windows pela primeira vez. Me guie passo a passo, incluindo as opções do instalador que um iniciante deve escolher e como conferir se deu certo.

#### Perguntas
- Que comando mostra se o Git está instalado? | git --version
- Por que configurar nome e e-mail? | Para cada commit dizer quem fez
- O que muda sem o --global? | A configuração vale só para o projeto atual

#### Questionário
1. Os seus commits aparecem no GitHub sem ligação com o seu perfil. Qual é a causa mais provável?
- [x] O e-mail do Git não está na sua conta
- [ ] O nome no Git está diferente do nome da sua conta
- [ ] Faltou entrar no site do GitHub antes de fazer o commit
> O GitHub liga o commit à pessoa pelo e-mail.
2. Você quer usar outro e-mail só no projeto do trabalho. Como?
- [ ] Criar outra conta no computador só para ele
- [x] Rodar o git config sem --global, dentro da pasta dele
- [ ] Trocar o e-mail global antes de cada commit
> Sem --global, a escolha fica guardada só naquele projeto e ganha da geral.
3. Para que serve o e-mail noreply do GitHub?
- [ ] Juntar num só lugar os avisos de todos os projetos
- [x] Assinar commits sem mostrar o seu e-mail real
- [ ] Entrar na conta quando você esquece a senha
> Num repositório público, qualquer pessoa vê o e-mail dos commits.

### Tópico: O repositório: criar, clonar e a pasta .git
Fontes: https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Obtendo-um-Reposit%C3%B3rio-Git, https://github.com/leoemfs/Central-Pessoal

#### Explicação
Ter um projeto sob controle do Git, seja começando do zero ou copiando um que já existe.

- `git init`: transforma a pasta atual num repositório (cria a pasta escondida `.git`).
- `git clone <endereço>`: baixa um repositório inteiro, com todo o histórico.
- A pasta `.git` é o "cofre": guarda todas as versões. **Não mexa nela à mão.**
- `git status`: o comando que você mais vai usar. Mostra o que mudou.

#### Exemplo
```
git clone <endereço do MyKhaos>
cd Central-Pessoal
git status
```
Cada conversa do Claude na nuvem começa exatamente assim: clonando o repositório.

#### Cuidados
- Apagar a pasta `.git` apaga o histórico local.
- Não crie um repositório dentro de outro.
- Clone por HTTPS no começo: é o mais simples.

#### Exercício
Clone o MyKhaos, rode `git status` e `git log --oneline -5` e anote o que aparece.

> Dica: rode `git status` antes e depois de cada comando, até virar costume. Ele diz onde você está e quase sempre sugere o próximo passo.

#### Prompt para praticar
> Me explique o que existe dentro da pasta .git de um repositório (em alto nível, sem detalhes internos demais) e por que clonar traz o histórico inteiro.

#### Perguntas
- Qual comando copia um repositório que já existe? | git clone
- Qual comando começa um repositório na pasta atual? | git init
- Onde fica guardado o histórico? | Na pasta escondida .git

#### Questionário
1. Você baixou o projeto pelo botão Download ZIP. O que falta nele?
- [ ] Os arquivos que começam com ponto
- [ ] As mudanças feitas na última semana
- [x] O histórico, porque a pasta .git não vem junto
> O ZIP é só a foto de hoje. Para ter o histórico, use git clone.
2. Qual é o comando que você roda para saber o que mudou?
- [x] git status
- [ ] git commit
- [ ] git init
> Ele mostra os arquivos mudados e o que já está preparado.
3. Alguém apagou a pasta .git do computador para liberar espaço. O que se perdeu ali?
- [x] O histórico dali e os commits não enviados
- [ ] Os arquivos do projeto, que ficam guardados dentro dela
- [ ] O histórico inteiro, inclusive o que já estava no GitHub
> Os arquivos ficam e o GitHub tem a cópia dele. O que não foi enviado se foi.

### Tópico: As três áreas: trabalho, preparação e histórico
Fontes: https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Obtendo-um-Reposit%C3%B3rio-Git, https://learngitbranching.js.org/?locale=pt_BR

#### Explicação
Entender o caminho de uma mudança até virar versão. É a ideia mais importante do Git.

1. **Área de trabalho:** os arquivos como estão na pasta. Você edita aqui.
2. **Área de preparação** (staging): o que vai entrar no próximo commit. Você escolhe com `git add`.
3. **Histórico** (repositório): as versões salvas, com `git commit`.

```
git status          # o que mudou
git add conta.ts    # um arquivo
git add -A          # prepara tudo
git commit -m "mensagem"
```

#### Exemplo
Quando o Claude termina um item, ele faz `git add -A` e `git commit` com uma mensagem como "M30 (v0.62): mapa mental em tela cheia".

#### Cuidados
- `git add .` prepara tudo da pasta atual: confira com `git status` antes.
- Dá para preparar só parte das mudanças e deixar o resto para outro commit.
- Arquivo novo só entra no Git depois do primeiro `git add`.

#### Exercício
Num projeto de teste, crie 2 arquivos, prepare só um, faça o commit e confira com `git status` que o outro ficou de fora.

> Dica: pense numa caixa de correio: você junta as coisas na mesa (trabalho), põe na caixa só o que vai (preparação) e lacra com uma etiqueta (commit).

#### Prompt para praticar
> Explique as três áreas do Git (trabalho, preparação e histórico) com a analogia de preparar uma caixa para mandar pelo correio, e me dê um exercício de 10 minutos.

#### Perguntas
- Quais são as três áreas? | Trabalho, preparação e histórico
- Que comando leva um arquivo para a preparação? | git add
- Que comando salva a versão? | git commit

#### Questionário
1. Você editou dois arquivos, preparou só um e fez o commit. Onde está a mudança do outro?
- [ ] No commit, junto com o primeiro
- [x] Na área de trabalho, fora do commit
- [ ] Perdida: o commit a descartou
> O commit leva só o que foi preparado com git add.
2. Você preparou um arquivo e depois mudou mais uma linha nele. O que entra no commit?
- [ ] A versão mais nova, com a linha extra
- [x] A versão de quando você deu git add
- [ ] Nada, porque o arquivo mudou
> A preparação é uma foto. Para incluir a linha nova, rode git add de novo.
3. Um arquivo acabou de ser criado e nunca entrou no Git. O que o git status diz dele?
- [x] Que ele não é acompanhado (untracked)
- [ ] Que ele mudou desde o último commit (modified)
- [ ] Que ele já está pronto para o commit (staged)
> Arquivo novo só passa a ser acompanhado depois do primeiro git add.

### Tópico: Commits e boas mensagens
Fontes: https://www.conventionalcommits.org/pt-br/v1.0.0/, https://github.com/leoemfs/Central-Pessoal

#### Explicação
Salvar versões que contam uma história fácil de entender depois, por você ou por outra pessoa.

- Um commit = uma mudança com sentido completo ("corrige o total da fatura", não "várias coisas").
- Mensagem: uma primeira linha curta dizendo **o que** mudou; se precisar, uma linha em branco e depois o **porquê**.
- Padrão comum (Conventional Commits): `feat:`, `fix:`, `docs:`.
- `git commit --amend` corrige o último commit, mas **só antes de enviar**.

#### Exemplo
O MyKhaos usa o código do item e a versão: "N2.4 (v0.60): Arsenal, provador, loja...". Assim, o histórico conversa com a Central.

#### Cuidados
- Mensagens como "ajustes" ou "wip" não ajudam ninguém.
- Não misture assuntos num commit só.
- Não use `--amend` em commits que já foram enviados.

#### Exercício
Leia os últimos 20 commits do MyKhaos (`git log --oneline -20`) e escolha o melhor e o pior título. Reescreva o pior.

> Dica: complete a frase "se eu aplicar este commit, ele vai…". O que você escrever depois disso é um bom título.

#### Prompt para praticar
> Aqui estão 5 mensagens de commit minhas. Reescreva cada uma num formato bom e explique a regra que você usou: [cole as mensagens]

#### Perguntas
- Quantas mudanças cabem num commit bom? | Uma, com sentido completo
- O que vai no corpo da mensagem? | O porquê da mudança
- Quando não se deve usar o --amend? | Depois que o commit já foi enviado

#### Questionário
1. Qual título conta melhor o que aconteceu?
- [ ] Ajustes finais depois da conversa de ontem, agora vai
- [ ] Mudei umas coisas no arquivo da fatura
- [x] Corrige a soma da fatura quando há estorno
> Quem lê daqui a seis meses entende sem abrir o código.
2. Você corrigiu um erro e aproveitou para trocar as cores da tela. Como salvar?
- [ ] Num commit só, para ir mais rápido
- [x] Em dois commits, um para cada assunto
- [ ] Sem commit, até ter mais mudanças
> Separado, dá para desfazer as cores sem perder a correção.
3. No padrão Conventional Commits, qual palavra marca a correção de um defeito?
- [ ] feat
- [x] fix
- [ ] docs
> feat é novidade e docs é documentação.

### Tópico: Ver o histórico e as diferenças
Fontes: https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Obtendo-um-Reposit%C3%B3rio-Git, https://docs.github.com/pt/repositories/working-with-files/using-files/getting-permanent-links-to-files

#### Explicação
Investigar: o que mudou, quando e por quê. Ajuda a achar quando um bug apareceu.

- `git log --oneline`: uma linha por commit.
- `git log --oneline --graph --all`: o desenho dos ramos.
- `git diff`: o que mudou e ainda não foi preparado.
- `git diff --staged`: o que já foi preparado.
- `git show <commit>`: o que um commit mudou.
- `git log -p -- src/finance.ts`: a história de um arquivo.
- `git blame arquivo`: quem mudou cada linha por último.

#### Exemplo
No GitHub, a aba **Commits** e a visão de cada PR (aba "Files changed") mostram as mesmas diferenças, em verde (acrescentado) e vermelho (removido).

#### Cuidados
- Para sair do `git log` comprido, aperte `q`.
- O `blame` não serve para culpar ninguém: ele mostra o contexto da mudança.
- Diferença grande demais? Olhe arquivo por arquivo.

#### Exercício
Use `git log -p -- src/boxes.ts` e descubra qual commit criou as Caixinhas.

> Dica: no site do GitHub, abra um arquivo e toque em **History** (ou Histórico): é o mesmo que `git log -p` daquele arquivo, sem decorar comando.

#### Prompt para praticar
> Me ensine a investigar quando um bug apareceu usando git log, git diff e git show, com um passo a passo para um projeto React.

#### Perguntas
- Que comando mostra uma linha por commit? | git log --oneline
- Que comando mostra o que um commit mudou? | git show e o código do commit
- Como sair do git log comprido? | Apertando a tecla q

#### Questionário
1. Você deu git add e quer rever tudo antes do commit. Qual comando mostra?
- [ ] git diff
- [ ] git blame
- [x] git diff --staged
> O git diff sozinho mostra só o que ainda não foi preparado.
2. Uma linha do código parece estranha. Como descobrir de que mudança ela veio?
- [x] Com git blame no arquivo
- [ ] Com git status na pasta do projeto
- [ ] Com git diff antes do próximo commit
> O blame mostra, linha por linha, o último commit que mexeu nela.
3. Num diff, o que quer dizer uma linha em vermelho com sinal de menos?
- [ ] Ela tem um erro que precisa ser corrigido
- [x] Ela existia e foi tirada
- [ ] Ela é nova e ainda não foi salva
> Verde com sinal de mais é o que entrou.

### Tópico: Desfazer com segurança
Fontes: https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Desfazendo-Coisas, https://learngitbranching.js.org/?locale=pt_BR

#### Explicação
Corrigir erros sem medo e sem perder trabalho.

- **Mudança não preparada:** `git restore arquivo` volta ao último commit (perde a edição).
- **Tirar da preparação:** `git restore --staged arquivo`.
- **Commit já enviado:** `git revert <commit>` cria um commit novo que desfaz o antigo. O histórico continua honesto. **É o jeito seguro.**
- **Voltar o ramo:** `git reset` leva o ramo para trás. Com `--hard`, apaga mudanças. Use só em commits que **ninguém mais tem**.
- **Salvar para depois:** `git stash` guarda as mudanças e `git stash pop` traz de volta.

#### Exemplo
A regra do projeto é "sem force push e sem rebase": nada que reescreva a história já enviada ao GitHub. Para desfazer algo publicado, o caminho é um commit novo (revert ou correção).

#### Cuidados
- `restore` e `reset --hard` apagam edições não salvas: confira antes.
- Nunca reescreva commits que já estão no GitHub.
- Na dúvida, crie um ramo de segurança antes de mexer: `git branch backup`.

#### Exercício
Num projeto de teste: faça 3 commits, desfaça o do meio com `git revert` e veja o histórico.

> Dica: antes de qualquer comando de desfazer, rode `git status`. Se houver algo que você não quer perder, faça um commit ou um `git stash` primeiro.

#### Prompt para praticar
> Explique a diferença entre git restore, git revert e git reset com exemplos, e me diga qual usar em cada situação, do mais seguro para o mais perigoso.

#### Perguntas
- Qual é o jeito seguro de desfazer um commit já enviado? | git revert
- O que o git restore faz com a edição do arquivo? | Joga fora e volta ao último commit
- Para que serve o git stash? | Guardar mudanças para depois, sem fazer commit

#### Questionário
1. Um commit enviado ontem quebrou o app. Qual caminho é o mais seguro?
- [ ] git reset --hard para o dia anterior e enviar à força
- [ ] Apagar o repositório e clonar de novo
- [x] git revert no commit que quebrou
> O revert não reescreve o histórico que os outros já têm.
2. Você preparou um arquivo por engano, mas quer manter a edição. O que usar?
- [ ] git restore no arquivo
- [ ] git reset --hard
- [x] git restore --staged no arquivo
> Com --staged, ele só sai da preparação. Sem isso, a edição se perde.
3. Qual destes comandos apaga edições que você não salvou?
- [x] git reset --hard
- [ ] git log --oneline -20
- [ ] git revert no último commit
> O --hard deixa os arquivos iguais ao commit escolhido, sem perguntar.

### Tópico: .gitignore: o que não entra no Git
Fontes: https://docs.github.com/pt/get-started/getting-started-with-git/ignoring-files, https://github.com/github/gitignore

#### Explicação
Manter fora do Git o que não é código: bibliotecas baixadas, arquivos gerados, senhas e arquivos pessoais.

- O arquivo `.gitignore`, na raiz, lista padrões a ignorar:
```
node_modules/
dist/
.env
*.log
```
- `node_modules/`: as bibliotecas (o `npm install` baixa de novo).
- `dist/`: o app montado (o GitHub Actions gera na hora de publicar).
- `.env`: chaves e senhas, **nunca** no Git.

#### Exemplo
Abra o `.gitignore` do MyKhaos e veja o que ele deixa de fora. Por isso o repositório é leve, mesmo o app usando várias bibliotecas.

#### Cuidados
- O `.gitignore` não tira do Git o que já foi commitado: aí precisa de `git rm --cached arquivo`.
- Se uma senha já foi commitada, troque a senha: o histórico guarda tudo.
- Use os modelos prontos do GitHub para cada linguagem.

#### Exercício
Escreva um `.gitignore` para um projeto Node com React e compare com o modelo oficial do GitHub.

> Dica: crie o `.gitignore` **antes** do primeiro commit. Tirar uma pasta depois dá trabalho, e o histórico continua com ela.

#### Prompt para praticar
> Explique o que deve e o que não deve ir para o Git num projeto React com Vite, com um .gitignore comentado linha por linha.

#### Perguntas
- Para que serve o .gitignore? | Listar o que o Git deve deixar de fora
- Por que node_modules fica de fora? | Porque dá para baixar de novo com npm install
- Que tipo de arquivo nunca deve entrar? | O que tem senha ou chave, como o .env

#### Questionário
1. Você pôs uma pasta no .gitignore, mas ela continua aparecendo no GitHub. Por quê?
- [x] Ela já tinha sido commitada antes
- [ ] O .gitignore vale para arquivos, não para pastas
- [ ] Falta enviar o .gitignore sozinho, num PR separado
> O .gitignore não tira o que já está no Git. É preciso git rm --cached.
2. Uma chave de acesso foi enviada por engano. Qual é a primeira coisa a fazer?
- [ ] Apagar a linha e fazer outro commit
- [x] Trocar a chave no serviço de onde ela veio
- [ ] Pôr o arquivo no .gitignore
> Ela continua no histórico, e alguém pode já ter copiado.
3. O que a linha *.log faz no .gitignore?
- [x] Ignora os arquivos que terminam em .log
- [ ] Ignora os arquivos .log só na pasta principal do projeto
- [ ] Guarda num registro os arquivos que ficaram de fora
> O asterisco vale por qualquer nome, em qualquer pasta do projeto.

### Tópico: O caminho de uma mudança no MyKhaos
Fontes: https://github.com/leoemfs/Central-Pessoal, https://docs.github.com/pt/get-started/getting-started-with-git, https://docs.github.com/pt/pull-requests/reference/pull-requests

#### Explicação
Juntar tudo da trilha e ver o fluxo real, do pedido até o app atualizado no seu celular.

1. A conversa clona o repositório (`git clone`) e trabalha num **ramo** próprio.
2. Antes de começar, traz o que há de novo no `main` (`git fetch` e `git merge`).
3. Edita, testa e faz commits (`git add`, `git commit`).
4. Envia o ramo ao GitHub (`git push`).
5. Abre um **PR** do ramo para o `main`.
6. Você revisa e **mescla**.
7. O GitHub Actions monta e publica no GitHub Pages.
8. O app no celular se atualiza ao fechar e abrir.

#### Exemplo
Os passos 5 a 7 são o assunto da próxima trilha (GitHub e colaboração) e da trilha de Actions e Pages.

#### Cuidados
- Sempre traga o `main` antes de começar e antes de abrir o PR: evita conflitos.
- Um PR por item deixa fácil de revisar e de desfazer.
- Se o PR mostra conflito, peça para resolver sem perder nada dos dois lados.

#### Exercício
Desenhe este fluxo no mapa mental do curso, com um ramo para cada passo.

> Dica: quando algo não chegar ao celular, refaça o caminho de trás para frente: publicou? Mesclou? O PR existe? O commit foi enviado? O problema está no primeiro "não".

#### Prompt para praticar
> Explique o fluxo clone → branch → commit → push → pull request → merge → deploy como uma história, usando um app pessoal como exemplo, e diga onde cada erro comum acontece.

#### Perguntas
- Que passo vem entre o commit e o PR? | O push, que envia o ramo ao GitHub
- Quem publica o app depois do merge? | O GitHub Actions
- Por que trazer o main antes de abrir o PR? | Para evitar conflitos

#### Questionário
1. Você mesclou o PR e o app no celular continua igual. O que olhar primeiro?
- [ ] Se o celular tem espaço para a versão nova
- [x] Se a publicação na aba Actions terminou sem erro
- [ ] Se o commit tem uma mensagem boa
> Depois do merge, a publicação ainda leva alguns minutos. Depois, feche e abra o app.
2. Por que o trabalho é feito num ramo, e não direto no main?
- [ ] Porque o GitHub só aceita commits feitos em ramos
- [ ] Porque o ramo guarda o histórico, e o main não
- [x] Porque o main é o que vai para o ar
> O ramo deixa testar e revisar sem mexer no que está publicado.
3. Qual é a ordem certa?
- [x] commit, push, PR, merge, publicação
- [ ] push, commit, merge, PR, publicação
- [ ] PR, commit, push, publicação, merge
> Primeiro salva, depois envia, propõe, aceita e só então publica.

# Prova: Git do zero
1. Qual frase está certa?
- [ ] O Git e o GitHub são o mesmo programa
- [ ] O GitHub guarda versões; o Git só mostra
- [x] O Git funciona sem internet; o GitHub é um site
> O Git roda no computador. O GitHub guarda e mostra repositórios Git.
2. Você quer mandar para o próximo commit só o arquivo conta.ts. O que faz?
- [ ] git commit, e escolhe o arquivo na lista que aparece
- [ ] git add -A e depois git commit
- [x] git add conta.ts e depois git commit
> O git add escolhe o que entra. O -A levaria tudo.
3. O que o git clone traz?
- [x] Os arquivos e o histórico inteiro
- [ ] Os arquivos de hoje, sem as versões antigas
- [ ] Os arquivos e só os commits do último mês
> Cada cópia é completa.
4. Um commit já está no GitHub e precisa ser desfeito. Qual comando?
- [ ] git commit --amend
- [ ] git reset --hard
- [x] git revert
> O revert acrescenta um commit. Os outros dois mudam o que já foi enviado.
5. Que comando mostra o que mudou, o que está preparado e em que ramo você está?
Resposta: git status
> É o comando para rodar sempre que estiver em dúvida.
6. Qual arquivo não deveria estar no repositório?
- [x] O .env com a chave de um serviço
- [ ] O package.json com a lista de bibliotecas
- [ ] O README.md com a explicação do projeto
> Chaves e senhas ficam fora do Git.
7. Para que serve um commit pequeno?
- [x] Para entender e desfazer uma mudança de cada vez
- [ ] Para gastar menos espaço no computador
- [ ] Para o GitHub aceitar mais rápido
> Um commit gigante mistura assuntos e não dá para desfazer só uma parte.
8. O git diff não mostra nada, mas você editou um arquivo. Qual é a causa mais provável?
- [ ] O arquivo é grande demais para o git diff
- [x] Ele já foi preparado com git add
- [ ] Falta enviar com git push para comparar
> Depois do add, a diferença aparece em git diff --staged.

## Trilha: GitHub e colaboração
Descrição: Do primeiro envio ao merge: conta segura, ramos, pull requests, revisão, conflitos, issues, README e fork.

Até aqui, o Git guardou versões no seu computador. Agora o projeto **sai de casa**: vai para o GitHub, ganha ramos, propostas de mudança, conversa e revisão.

São doze aulas, em três partes:
- **chegar lá**: a conta, a página do repositório, a conexão com o computador, enviar e receber;
- **propor e aceitar mudanças**: ramo, pull request, revisão, merge e conflito;
- **organizar e participar**: issues, README e projetos de outras pessoas.

Ao terminar, você consegue abrir um pull request, entender o que ele muda, revisar com calma, mesclar do jeito certo e resolver um conflito sem perder trabalho. É o caminho que todo item do MyKhaos faz antes de chegar ao seu celular.

> Para praticar, você vai criar um repositório só seu, o **treino-github** (na segunda aula). Pode errar à vontade nele: ninguém depende desse projeto.

### Tópico: Sua conta: e-mail, senha e verificação em duas etapas
Fontes: https://docs.github.com/pt/account-and-profile/how-tos/account-management/creating-an-account-on-github, https://docs.github.com/pt/authentication/securing-your-account-with-two-factor-authentication-2fa, https://docs.github.com/pt/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address

#### Explicação
A conta do GitHub guarda os seus projetos e **assina** o que você faz. Quem entra nela pode mudar o app que você publica, então vale cuidar dela como cuida da conta do banco.

Três ajustes, todos em **Settings** (Configurações), no menu da sua foto:
- **Verificação em duas etapas (2FA)**: além da senha, o GitHub pede um código do celular ou uma chave de acesso (**passkey**). O próprio GitHub exige isso de quem contribui com código.
- **Códigos de recuperação**: uma lista de códigos para usar se você perder o celular. Guarde **fora** do celular.
- **E-mail dos commits**: em **Emails**, marque a opção de manter o endereço privado. O GitHub cria um endereço "noreply" para você usar no Git.

Uma **passkey** é o jeito mais simples: você entra com a digital ou o rosto, sem digitar código.

#### Exemplo
Você troca de celular e o aplicativo de códigos não veio junto. Na tela de entrada, escolha usar um **código de recuperação**, digite um da lista e entre. Depois, configure o aplicativo no celular novo. Sem a lista, recuperar a conta pode ser impossível.

#### Exercício
1. Abra **Settings › Password and authentication** e veja se a verificação em duas etapas está ligada.
2. Baixe os códigos de recuperação e guarde num lugar que não seja o seu celular.
3. Em **Settings › Emails**, veja qual é o seu endereço noreply.

> Dica: cada código de recuperação vale **uma vez só**. Se usar vários, gere uma lista nova.

#### Prompt para praticar
> Quero deixar a minha conta do GitHub segura. Me faça perguntas, uma de cada vez, sobre como ela está hoje e, no fim, me dê uma lista do que falta, em ordem de importância.

#### Perguntas
- Para que servem os códigos de recuperação? | Entrar na conta quando você perde o celular
- O que é uma passkey? | Uma chave que usa a digital ou o rosto para entrar
- Onde guardar os códigos de recuperação? | Fora do celular

#### Questionário
1. Alguém descobriu a sua senha do GitHub. O que ainda protege a conta?
- [x] A verificação em duas etapas
- [ ] O endereço noreply usado nos commits
- [ ] O repositório ser privado
> Sem o código ou a passkey, a senha sozinha não abre a conta.
2. Por que usar o endereço noreply nos commits?
- [ ] Porque o GitHub recusa commits com e-mail comum
- [ ] Porque ele deixa o envio mais rápido
- [x] Porque o e-mail do commit fica visível
> Quem abre o histórico consegue ver o e-mail de cada autor.
3. Qual é o pior lugar para guardar os códigos de recuperação?
- [ ] Num papel guardado em casa
- [x] No mesmo celular que gera os códigos
- [ ] Num gerenciador de senhas
> Se o celular some, os dois somem juntos.

### Tópico: A página do repositório, parte por parte
Fontes: https://docs.github.com/pt/repositories/creating-and-managing-repositories/about-repositories, https://docs.github.com/pt/get-started/accessibility/keyboard-shortcuts, https://docs.github.com/pt/repositories/working-with-files/using-files/getting-permanent-links-to-files, https://github.com/leoemfs/Central-Pessoal

#### Explicação
A página de um repositório parece cheia de botões, mas quase tudo está em **sete lugares**:
- **Code**: os arquivos, o README e o número de commits;
- **Issues**: a lista de problemas e ideias;
- **Pull requests**: as mudanças propostas, abertas e já aceitas;
- **Actions**: as automações e o resultado de cada uma;
- **Projects**: quadros de tarefas;
- **Insights**: gráficos de atividade;
- **Settings**: configurações. Só aparece para quem manda no repositório.

Ao abrir um arquivo, três botões resolvem quase tudo:
- **Raw**: o texto puro, para copiar;
- **Blame**: quem mudou cada linha por último;
- **History**: todas as versões daquele arquivo.

No computador, a tecla **T** abre a busca de arquivos pelo nome. Em tela estreita, as últimas abas ficam escondidas num menu. No celular, o aplicativo GitHub mostra as mesmas partes numa lista.

#### Exemplo
No repositório do MyKhaos, abra `src/finance.ts` e toque em **History**. Cada linha é um commit que mexeu nas contas do app, com a data e a mensagem. Toque numa delas para ver, em verde e vermelho, o que mudou.

#### Exercício
1. Crie o seu repositório de treino: no **+** do alto do site, escolha **New repository**, dê o nome `treino-github`, deixe **público**, ligue a opção de criar um README e confirme. Todas as próximas aulas usam ele.
2. Abra o repositório do MyKhaos, aperte **T** e procure `boxes`. Que arquivos aparecem?
3. Abra um deles, toque no número de uma linha e veja que o endereço da página muda.

Resultado do passo 2: `src/boxes.ts`, as regras das caixinhas, e `src/boxes.test.ts`, os testes delas.

> Dica: para mandar a alguém o link de uma linha que **não vai mudar com o tempo**, toque no número dela e aperte **Y**. O endereço passa a apontar para aquela versão do arquivo.

#### Prompt para praticar
> Sou iniciante no GitHub. Monte uma caça ao tesouro com 8 perguntas para eu responder só navegando na página de um repositório público, da mais fácil para a mais difícil. No fim, dê o gabarito.

#### Perguntas
- Em que aba ficam as mudanças propostas? | Pull requests
- O que o botão Blame mostra? | Quem mudou cada linha por último
- O que a tecla T abre no computador? | A busca de arquivos pelo nome

#### Questionário
1. Você quer saber se a última publicação do app deu certo. Em que aba olha?
- [x] Actions
- [ ] Insights
- [ ] Code
> As automações, inclusive a de publicar, mostram o resultado ali.
2. Você abriu o projeto de outra pessoa e não achou Settings. Por quê?
- [x] Só quem administra o repositório vê
- [ ] O projeto é público, e projeto público não tem essa aba
- [ ] A pessoa ainda não configurou o projeto
> A aba depende da sua permissão, não do projeto.
3. Você mandou o link de uma linha e, um mês depois, ele mostra outra coisa. O que faltou?
- [ ] Copiar o link pelo celular
- [x] Apertar Y antes de copiar o endereço
- [ ] Abrir o arquivo pelo botão Raw
> Sem isso, o link aponta para a versão mais nova do arquivo, que muda.

### Tópico: Conectar o computador: HTTPS, chave SSH e gh
Fontes: https://docs.github.com/pt/get-started/git-basics/about-remote-repositories, https://docs.github.com/pt/authentication/connecting-to-github-with-ssh/about-ssh, https://docs.github.com/pt/get-started/git-basics/caching-your-github-credentials-in-git, https://docs.github.com/pt/github-cli/github-cli/quickstart

#### Explicação
Para enviar commits, o seu computador precisa provar que é você. **A senha da conta não serve** para isso: o GitHub parou de aceitá-la no Git em 2021.

Há três jeitos:
- **HTTPS com gerenciador de credenciais** (Git Credential Manager): o endereço começa com `https://`. No primeiro envio, abre uma janela do navegador, você entra e o computador lembra. O Git for Windows já vem com ele. É o melhor para começar.
- **GitHub CLI (gh)**: um programa do GitHub para o terminal, instalado à parte. O comando `gh auth login` faz as perguntas e deixa tudo pronto.
- **SSH**: o endereço começa com `git@github.com:`. Você cria um par de chaves e põe a **pública** na conta. A **privada** nunca sai do computador.

O nome do endereço guardado no projeto é **remoto**. O principal se chama **origin**.

#### Exemplo
```
git remote -v
gh auth login
gh auth status
```
O primeiro comando mostra para onde o projeto envia. O segundo conecta a conta. O terceiro confirma com que usuário você está.

#### Exercício
1. No projeto que você clonou, rode `git remote -v`. O endereço é HTTPS ou SSH?
2. Escolha um dos três jeitos e conecte a sua conta.
3. Rode de novo `git remote -v`: por que aparecem duas linhas, **fetch** e **push**?

Resultado do passo 3: uma é o endereço de onde o Git busca, a outra é para onde ele envia. Quase sempre são iguais.

> Dica: se um programa pedir "password" no terminal, ele quer um **token**, não a senha do site. Prefira o `gh auth login`, que cuida disso sozinho.

#### Prompt para praticar
> Vou conectar o meu computador com Windows ao GitHub pela primeira vez. Compare HTTPS com gerenciador de credenciais, GitHub CLI e SSH para o meu caso, recomende um e me guie passo a passo, esperando eu confirmar cada etapa.

#### Perguntas
- Qual é o nome do remoto principal? | origin
- Qual chave do SSH vai para o GitHub? | A pública
- O que o comando gh auth login faz? | Conecta o computador à sua conta do GitHub

#### Questionário
1. Você digitou a senha certa do site e o terminal recusou o envio. Por quê?
- [x] O GitHub não aceita a senha da conta no Git
- [ ] No terminal, a senha precisa ser digitada duas vezes
- [ ] O repositório é público, e aí não se usa senha
> Desde 2021 é preciso token, chave ou o login pelo navegador.
2. Um tutorial pede para você colar a chave privada num site. O que fazer?
- [ ] Colar, se o site for conhecido
- [ ] Colar e trocar a chave no dia seguinte
- [x] Não colar: a privada nunca sai do computador
> Quem tem a chave privada envia commits como se fosse você. Só a pública vai para a conta.
3. O endereço do remoto é https://github.com/ana/treino.git. Que tipo de conexão é essa?
- [ ] SSH
- [ ] Um arquivo do computador
- [x] HTTPS
> O de SSH começaria com git@github.com.

### Tópico: Enviar e receber: push, fetch e pull
Fontes: https://docs.github.com/pt/get-started/using-git/pushing-commits-to-a-remote-repository, https://docs.github.com/pt/get-started/using-git/getting-changes-from-a-remote-repository, https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Trabalhando-com-Reposit%C3%B3rios-Remotos

#### Explicação
O seu computador e o GitHub têm **duas cópias** do projeto. Elas só se falam quando você manda:
- `git push`: **envia** os seus commits;
- `git fetch`: **busca** o que há de novo, mas não mexe nos seus arquivos;
- `git pull`: busca **e já junta** no seu ramo. É um fetch com um merge em seguida.

No primeiro envio de um ramo novo, use `git push -u origin nome-do-ramo`. O `-u` liga o seu ramo ao de lá. Depois, basta `git push`.

O nome `origin/main` é a **lembrança** que o seu computador tem do main do GitHub, desde a última busca. Ela só se atualiza com fetch ou pull.

##### Quando o envio é recusado
A mensagem **rejected** quer dizer que o GitHub tem commits que você ainda não tem. Ao lado dela aparece **fetch first** ou **non-fast-forward**, e a saída é a mesma. Não force. Traga e envie de novo:
```
git pull
git push
```
Na primeira vez, o `git pull` pode parar e falar em **divergent branches**: ele quer saber como juntar os dois lados. Responda uma vez só, e a escolha fica guardada:
```
git config --global \
  pull.rebase false
```

#### Exemplo
Você mesclou um PR pelo celular. No computador, o projeto ainda está na versão de ontem:
```
git switch main
git fetch
git status
```
O Git responde que o seu ramo está **atrás** de `origin/main` por alguns commits. Aí, `git pull` traz tudo.

#### Exercício
1. No treino-github, mude o README **pelo site** e salve.
2. No computador, rode `git fetch` e `git status`. O arquivo já mudou na sua pasta?
3. Rode `git pull` e abra o arquivo.
4. Mude outra linha, faça o commit e envie com `git push`.

Resultado do passo 2: ainda não. O fetch só avisa que há novidade.

> Dica: comece o dia com `git pull` e termine com `git push`. Quase todo conflito nasce de ficar dias sem trocar.

#### Prompt para praticar
> Explique push, fetch e pull com a analogia de duas agendas de papel que precisam ficar iguais. Depois, me dê 5 situações e pergunte qual comando eu usaria em cada uma, corrigindo as minhas respostas.

#### Perguntas
- Qual é a diferença entre fetch e pull? | O fetch só busca; o pull busca e já junta
- Para que serve o -u no primeiro push? | Ligar o seu ramo ao ramo do GitHub
- O que é origin/main? | A última versão do main do GitHub que o seu computador viu

#### Questionário
1. Você quer ver se há novidade no GitHub sem mudar nada nos seus arquivos. Qual comando?
- [x] git fetch
- [ ] git pull
- [ ] git status
> O fetch busca a novidade e não mexe na pasta. O status só compara com o que já foi buscado.
2. O push foi recusado com a mensagem rejected. O que fazer?
- [x] Trazer com git pull e enviar de novo
- [ ] Usar git push --force, que passa por cima
- [ ] Apagar o ramo do GitHub e enviar tudo de novo
> Há commits lá que você não tem. Forçar apagaria o trabalho que está no GitHub.
3. Você fez três commits e desligou o computador sem dar push. O que há no GitHub?
- [ ] Os três commits, porque o GitHub salva sozinho
- [ ] Só o último commit, com as mudanças dos três
- [x] A versão de antes dos três commits
> Commit salva no seu computador. Quem envia é o push.

### Tópico: Ramos: trabalhar sem mexer no que está no ar
Fontes: https://docs.github.com/pt/pull-requests/reference/branches, https://git-scm.com/book/pt-br/v2/Ramifica%C3%A7%C3%A3o-Branching-no-Git-Ramifica%C3%A7%C3%A3o-Branching-e-Mesclagem-Merging-B%C3%A1sicas, https://learngitbranching.js.org/?locale=pt_BR

#### Explicação
Um **ramo** (branch) é uma linha de trabalho separada. Você muda o que quiser nele e o **main** continua igual até você juntar.

Os comandos do dia a dia:
- `git switch -c cores-novas`: cria um ramo e entra nele;
- `git switch main`: volta para o main;
- `git branch`: lista os ramos, com um asterisco no atual;
- `git branch -d cores-novas`: apaga um ramo que já foi juntado.

Por dentro, um ramo é só uma **etiqueta** que aponta para um commit. Por isso criar um é instantâneo e não duplica os arquivos.

Muitos tutoriais usam `git checkout -b`. Faz a mesma coisa: o `switch` é o comando mais novo e mais claro.

##### Bons nomes
Curtos, sem espaço e sem acento, dizendo o assunto: `corrige-total-fatura`, `tela-de-sono`.

#### Exemplo
Cada conversa do Claude no MyKhaos cria um ramo que começa com `claude/`. Duas conversas podem trabalhar ao mesmo tempo, cada uma no seu, sem uma ver o meio do trabalho da outra.

#### Exercício
1. No treino-github, crie o ramo `teste-cores`.
2. Mude uma linha do README e faça o commit.
3. Volte para o main com `git switch main` e abra o README. A sua mudança está lá?
4. Volte para o ramo e confira de novo.

Resultado do passo 3: não está. Ela aparece de novo no passo 4, porque o Git troca os arquivos da pasta quando você troca de ramo.

> Dica: antes de criar um ramo, vá para o main e atualize com `git pull`. Assim ele nasce da versão mais nova.

#### Prompt para praticar
> Me ensine ramos do Git com um desenho feito de texto, mostrando o main e dois ramos com commits. Depois mostre como o desenho fica quando um deles é juntado ao main.

#### Perguntas
- O que é um ramo por dentro? | Uma etiqueta que aponta para um commit
- Que comando cria um ramo e já entra nele? | git switch -c e o nome
- O que acontece com o main enquanto você trabalha em outro ramo? | Nada, ele continua igual

#### Questionário
1. Você está no meio de uma tela nova e aparece um erro urgente no app. O que o ramo permite?
- [x] Corrigir em outro ramo, criado do main
- [ ] Corrigir na própria tela nova e publicar as duas juntas
- [ ] Guardar o erro para quando a tela ficar pronta
> Cada assunto no seu ramo: o erro vai para o ar sem levar a tela incompleta.
2. Você criou um arquivo, fez o commit num ramo e voltou ao main. O arquivo sumiu da pasta. O que houve?
- [ ] O Git apagou o arquivo ao trocar de ramo
- [ ] O commit falhou e precisa ser refeito
- [x] Nada de errado: ele está guardado no outro ramo
> A pasta mostra os arquivos do ramo em que você está.
3. Qual é o melhor nome para um ramo que corrige o total da fatura?
- [ ] Correção do total da fatura
- [ ] ramo-novo-2
- [x] corrige-total-fatura
> Diz o assunto, sem espaço e sem acento. Nome de ramo não aceita espaço.

### Tópico: O pull request: propor uma mudança
Fontes: https://docs.github.com/pt/pull-requests/reference/pull-requests, https://docs.github.com/pt/pull-requests/how-tos/create-pull-requests/creating-a-pull-request, https://github.com/leoemfs/Central-Pessoal/pulls?q=is%3Apr+is%3Amerged, https://www.youtube.com/watch?v=glUSV7MSDo4

#### Explicação
Um **pull request**, ou PR, é um pedido: "olhem o que mudei neste ramo; posso juntar ao main?". Ele não muda nada sozinho. Fica aberto para conversa, testes e revisão até alguém **mesclar** ou **fechar**.

Todo PR tem quatro abas:
- **Conversation**: a explicação, os comentários e o resultado dos testes;
- **Commits**: as versões que estão nele;
- **Checks**: os testes automáticos, em detalhe;
- **Files changed**: tudo o que muda, em verde e vermelho.

Para abrir um: envie o ramo com `git push`, entre no site e toque em **Compare & pull request**. Confira os dois ramos no topo: **base** é quem recebe, **compare** é quem traz as mudanças.

##### Uma boa descrição responde
- o que muda para quem usa;
- por que mudou;
- como foi conferido;
- o que ficou de fora.

Ainda não está pronto? Abra como **rascunho** (Draft). Ele mostra o trabalho, mas não deixa mesclar.

#### Exemplo
Um PR do MyKhaos costuma ter este começo:

> Importar Estudos mostrava "Algo deu errado" no Chrome novo. Os dados entravam certos, mas o Desfazer sumia. Conferido: testes, build e importação no navegador.

Quem lê sabe o que era, o que mudou e no que confiar, sem abrir o código.

#### Cuidados
- Enquanto o PR está aberto, cada push no ramo **entra nele**. Não precisa abrir outro.
- PR com vários assuntos é difícil de revisar e de desfazer.
- **Fechar** não é mesclar: a mudança não entra, mas o ramo continua lá.

#### Exercício
1. No treino-github, crie um ramo, mude duas linhas do README, faça o commit e envie.
2. Abra o PR pelo site e escreva a descrição com os quatro pontos.
3. Faça mais um commit no mesmo ramo, envie e veja a aba **Commits** do PR.

> Dica: antes de pedir para alguém olhar, abra você mesmo a aba **Files changed**. Metade dos esquecimentos aparece aí.

#### Prompt para praticar
> Vou colar o resumo das mudanças que fiz. Escreva a descrição de um pull request com: o que muda para quem usa, por que mudou, como conferi e o que ficou de fora. Texto curto e sem termos técnicos. [cole o resumo]

#### Perguntas
- O que é um pull request? | Um pedido para juntar as mudanças de um ramo em outro
- Qual ramo é a base? | O que recebe as mudanças, em geral o main
- Para que serve o PR em rascunho? | Mostrar um trabalho que ainda não pode ser mesclado

#### Questionário
1. Você abriu um PR e achou um erro nele. Qual é o caminho?
- [x] Corrigir no mesmo ramo e dar push
- [ ] Fechar este PR e abrir outro já com a correção
- [ ] Mesclar e corrigir no próximo PR
> O PR acompanha o ramo: o commit novo entra sozinho.
2. Um PR está com os ramos trocados no topo: base é o seu ramo e compare é o main. O que ele faria?
- [ ] Publicaria o app mais rápido
- [x] Traria o main para o seu ramo
- [ ] A mesma coisa, a ordem não importa
> A base recebe. Para a mudança ir ao ar, a base precisa ser o main.
3. Onde você vê exatamente quais linhas mudam?
- [ ] Conversation
- [ ] Insights
- [x] Files changed
> É a aba mais importante para quem revisa.

### Tópico: Revisar um PR com calma
Fontes: https://docs.github.com/pt/pull-requests/reference/pull-request-reviews, https://docs.github.com/pt/pull-requests/how-tos/review-pull-requests/commenting-on-a-pull-request, https://github.com/leoemfs/Central-Pessoal/pulls?q=is%3Apr+is%3Amerged

#### Explicação
Revisar é responder a duas perguntas: **isso faz o que prometeu?** e **isso quebra alguma coisa?** Você não precisa saber programar para fazer uma boa revisão.

Uma ordem que funciona:
1. Leia a **descrição**. Se não entendeu o objetivo, pergunte antes de tudo.
2. Veja os **testes** no fim da conversa: verde, vermelho ou ainda rodando.
3. Passe pela aba **Files changed**. Marque **Viewed** em cada arquivo já visto.
4. Compare com o pedido: há arquivo mudado que não tem nada a ver?
5. **Experimente** a mudança, se der.

Para comentar numa linha, toque no **+** que aparece ao lado dela. No fim, em **Submit review** (Enviar revisão), escolha:
- **Comment**: só uma observação;
- **Approve**: por mim, pode juntar;
- **Request changes**: precisa mudar antes.

#### Exemplo
Um PR diz "muda a cor do botão", mas a lista de arquivos mostra `src/data.ts`, que cuida dos seus dados. Vale perguntar na linha: "por que este arquivo mudou?". Pode haver um bom motivo. Se não houver, você evitou um problema.

#### Cuidados
- Teste verde quer dizer que **os testes que existem** passaram, não que tudo está certo.
- Num PR seu, o GitHub não deixa você aprovar a si mesmo. Ainda assim, vale reler tudo.

#### Exercício
1. Abra a lista de PRs já mesclados do MyKhaos e escolha um pequeno.
2. Leia só a descrição e escreva, em uma frase, o que você espera ver mudado.
3. Abra **Files changed** e compare. Teve surpresa?

> Dica: em mudança grande, comece pelos arquivos de **teste**. Eles contam, em frases curtas, o que o código promete fazer.

#### Prompt para praticar
> Vou colar a descrição de um pull request e a lista de arquivos mudados. Aja como revisor: diga o que combina com o objetivo, o que parece fora do assunto e que três perguntas eu devo fazer antes de aceitar. [cole aqui]

#### Perguntas
- Quais são as duas perguntas da revisão? | Faz o que prometeu? Quebra alguma coisa?
- O que o Request changes quer dizer? | Que algo precisa mudar antes de juntar
- Teste verde garante que está tudo certo? | Não, só que os testes que existem passaram

#### Questionário
1. Um PR sobre a tela de sono muda também um arquivo de Finanças. O que você faz?
- [ ] Aprova, porque os testes passaram
- [x] Pergunta, na linha, por que ele mudou
- [ ] Fecha o PR e pede outro
> Pode ter motivo, mas mudança fora do assunto sempre merece uma pergunta.
2. Você gostou da mudança, mas tem uma dúvida pequena que não impede nada. O que escolher?
- [ ] Request changes, para garantir que alguém responda
- [ ] Fechar o PR até a dúvida ser resolvida
- [x] Comment ou Approve, com a dúvida escrita
> Request changes segura o PR. Guarde para o que realmente precisa mudar.
3. Para que serve marcar Viewed num arquivo?
- [ ] Aprovar só aquele arquivo
- [ ] Avisar ao autor que o arquivo está certo
- [x] Lembrar o que você já olhou
> Se o arquivo mudar depois, a marca sai sozinha.

### Tópico: Mesclar: os três jeitos
Fontes: https://docs.github.com/pt/pull-requests/reference/pull-request-merges, https://docs.github.com/pt/pull-requests/how-tos/merge-and-close-pull-requests/reverting-a-pull-request, https://git-scm.com/book/pt-br/v2/Ramifica%C3%A7%C3%A3o-Branching-no-Git-Ramifica%C3%A7%C3%A3o-Branching-e-Mesclagem-Merging-B%C3%A1sicas

#### Explicação
Mesclar (merge) é aceitar o PR: as mudanças entram na base. O botão verde tem uma setinha com até três opções:
- **Create a merge commit**: junta todos os commits do ramo e cria mais um, que marca a junção. O histórico mostra tudo como aconteceu.
- **Squash and merge**: espreme os commits do ramo em **um só**. O main fica com uma linha por PR.
- **Rebase and merge**: recoloca os commits, um a um, no fim do main, sem marca de junção.

Para a maioria dos projetos pequenos, os dois primeiros bastam. **Merge commit** guarda a história completa. **Squash** deixa a lista mais limpa.

Depois do merge, o GitHub oferece **Delete branch**. Pode apagar: os commits já estão no main.

##### E se deu errado?
O PR mesclado ganha um botão **Revert**. Ele abre um **PR novo** que desfaz tudo aquilo. Nada some do histórico.

#### Exemplo
No MyKhaos, os PRs entram com **merge commit**. No histórico aparecem linhas como "Merge pull request #742", e dentro delas os commits daquele item. Se um item der problema, um Revert desfaz o item inteiro.

#### Cuidados
- Mesclou pelo site? O seu computador ainda não sabe. Volte para o main e rode `git pull`.
- Depois de um **squash**, o `git branch -d` se recusa a apagar o ramo do computador, porque os commits dele viraram outro. Confira que o PR foi mesclado e use `git branch -D`.

#### Exercício
1. No treino-github, faça um PR com três commits pequenos.
2. Mescle com **Squash and merge** e veja a lista de commits do main. Quantos entraram?
3. Faça outro PR igual e mescle com **Create a merge commit**. O que mudou na lista?
4. Use o **Revert** num deles.

Resultado: com squash entra um commit. Com merge commit entram os três e mais o da junção.

> Dica: combine **um jeito só** para o projeto e fique nele. Histórico misturado é mais difícil de ler do que qualquer um dos três.

#### Prompt para praticar
> Compare merge commit, squash e rebase para um projeto pessoal com um dono e um assistente de IA abrindo os PRs. Mostre como fica o histórico em cada caso, com um desenho de texto, e recomende um.

#### Perguntas
- O que o squash faz com os commits do ramo? | Junta todos em um só
- O que acontece quando você toca em Revert num PR mesclado? | Abre um PR novo que desfaz aquele
- Pode apagar o ramo depois do merge? | Sim, os commits já estão no main

#### Questionário
1. Você quer que o main tenha exatamente uma linha por item. Qual jeito escolher?
- [x] Squash and merge
- [ ] Create a merge commit
- [ ] Rebase and merge
> O squash espreme o ramo todo num commit.
2. Um item publicado ontem deu problema. Qual é o caminho mais simples no GitHub?
- [ ] Apagar o ramo do item e publicar
- [ ] Tirar o PR da lista
- [x] Usar o Revert no PR dele e mesclar o novo
> O Revert cria a mudança contrária, que passa pelos mesmos testes.
3. Um PR com 4 commits foi mesclado com merge commit. Quantos commits entraram no main?
- [x] 5
- [ ] 1
- [ ] 4
> Os quatro do ramo e mais um, que marca a junção.

### Tópico: Conflitos: entender e resolver
Fontes: https://docs.github.com/pt/pull-requests/reference/merge-conflicts, https://docs.github.com/pt/pull-requests/how-tos/merge-and-close-pull-requests/resolving-a-merge-conflict-on-github, https://docs.github.com/pt/pull-requests/how-tos/merge-and-close-pull-requests/resolving-a-merge-conflict-using-the-command-line, https://www.youtube.com/watch?v=PsKJbdGtQYc

#### Explicação
Conflito acontece quando **a mesma parte** do mesmo arquivo mudou nos dois ramos. O Git não sabe qual versão vale e pergunta. Não é erro, e nada se perdeu.

Ele marca o arquivo assim:
```
<<<<<<< HEAD
Total do mês
=======
Total de dezembro
>>>>>>> tela-nova
```
- Entre `<<<<<<<` e `=======` está a versão do ramo em que você está.
- Entre `=======` e `>>>>>>>` está a versão que está chegando.

No site, no lugar de **HEAD** pode aparecer o nome do ramo. O sentido é o mesmo.

Resolver é **escolher o texto final** e apagar as três linhas de marca. Pode ser um lado, o outro ou uma mistura.

##### Dois caminhos
- **No site**: conflito simples ganha o botão **Resolve conflicts** no PR.
- **No terminal**: no seu ramo, traga o main, arrume, prepare e salve.
```
git switch tela-nova
git fetch
git merge origin/main
# arrume os arquivos marcados
git add -A
git commit
git push
```
Quer desistir no meio? `git merge --abort` volta para antes do merge.

#### Exemplo
Duas conversas do Claude mudaram a primeira linha da lista de novidades. A solução não é escolher uma: as **duas** linhas ficam, a mais nova em cima. Ler o que cada lado queria é mais importante do que saber o comando.

#### Exercício
1. No treino-github, crie o ramo `titulo-a`, mude a primeira linha do README e abra um PR.
2. No main, pelo site, mude **a mesma linha** para outro texto.
3. Volte ao PR e veja o aviso de conflito.
4. Resolva pelo site, juntando as duas ideias, e mescle.

> Dica: antes do commit, procure por `<<<<` no projeto inteiro. Marca esquecida quebra o app.

#### Prompt para praticar
> Vou colar um trecho com as marcas de conflito do Git. Explique, em português simples, o que cada lado queria, sugira o texto final e diga em que caso a sua sugestão estaria errada. [cole o trecho]

#### Perguntas
- Quando acontece um conflito? | Quando os dois ramos mudam a mesma parte de um arquivo
- O que precisa sair do arquivo depois de resolver? | As três linhas de marca do Git
- Que comando desiste de um merge no meio? | git merge --abort

#### Questionário
1. Um ramo mudou a linha 10 e o outro a linha 200 do mesmo arquivo. O que acontece?
- [ ] Dá conflito
- [ ] A linha 200 se perde
- [x] O Git junta sozinho
> Só há conflito quando as mudanças se encontram no mesmo trecho.
2. O PR mostra conflito. O que se perdeu até agora?
- [ ] A versão do main, que foi coberta pela do ramo
- [ ] A versão do ramo, que espera ser reescrita
- [x] Nada, as duas versões estão guardadas
> O Git parou justamente para não escolher por você.
3. Você resolveu, enviou, e a tela mostra a linha com vários sinais de menor. O que faltou?
- [ ] Fazer mais um push para o site atualizar
- [x] Apagar as marcas do conflito
- [ ] Rodar git merge --abort depois de resolver
> As marcas são texto comum: se ficarem, vão junto para o app.

### Tópico: Issues: anotar, organizar e fechar sozinho
Fontes: https://docs.github.com/pt/issues/tracking-your-work-with-issues/learning-about-issues/about-issues, https://docs.github.com/pt/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue, https://docs.github.com/pt/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects

#### Explicação
Uma **issue** é um cartão: um defeito, uma ideia ou uma tarefa, com conversa e histórico. É a memória do projeto, para nada depender de lembrar.

O que cada uma pode ter:
- **etiquetas** (labels): `bug`, `ideia`, `urgente`;
- **responsável** (assignee): quem vai cuidar;
- **marco** (milestone): um grupo com prazo, como "versão 2";
- **subtarefas** (sub-issues): uma issue grande dividida em partes.

Escreva **Closes #12** na descrição de um PR e a issue 12 se fecha sozinha quando ele for mesclado no ramo principal. Também valem `Fixes` e `Resolves`. Só `#12`, sem a palavra, cria um link e não fecha nada.

Para enxergar tudo junto existe o **Projects**: as mesmas issues num quadro com colunas (a fazer, fazendo, feito), numa tabela ou numa linha do tempo.

##### Uma boa issue de defeito
1. O que você fez, passo a passo.
2. O que esperava.
3. O que aconteceu, com uma foto da tela.
4. Aparelho e versão.

#### Exemplo
Título ruim: "não funciona".

Título bom: **"Importar Estudos mostra erro no Chrome novo"**. No texto: os passos, o que devia aparecer, a foto e a versão v0.346.0. Com isso, quem corrige começa pela causa e não pelas perguntas.

O MyKhaos usa a **Central** (`docs/CENTRAL.md`) no lugar das issues. A ideia é a mesma: cada item com código, situação e o PR que resolveu.

#### Exercício
1. No treino-github, crie uma issue com um defeito inventado, seguindo os quatro pontos.
2. Ponha uma etiqueta.
3. Faça um PR com **Closes #** e o número dela na descrição e mescle.
4. Volte à issue: quem a fechou?

> Dica: uma issue por assunto. Se no meio da conversa surgir outra ideia, abra outra e deixe o link.

#### Prompt para praticar
> Vou descrever, do meu jeito, um problema num app. Transforme em uma issue com título claro, passos para repetir, o que eu esperava, o que aconteceu e o que falta saber. Se faltar algo importante, me pergunte antes. [descreva]

#### Perguntas
- O que Closes #12 faz num PR? | Fecha a issue 12 quando o PR é mesclado
- Para que serve uma etiqueta? | Separar as issues por tipo
- O que não pode faltar numa issue de defeito? | Os passos para repetir o problema

#### Questionário
1. Você escreveu só #12 na descrição do PR e a issue continuou aberta depois do merge. Por quê?
- [x] Faltou a palavra Closes, Fixes ou Resolves
- [ ] A issue tinha mais de uma etiqueta
- [ ] Issue só fecha à mão
> Sozinho, o número só cria um link entre os dois.
2. Qual título ajuda mais quem vai corrigir?
- [x] Botão Salvar não responde na tela de sono
- [ ] Urgente!!! O app parou e eu preciso dele hoje
- [ ] Problema no app depois da última atualização
> Diz o que e onde, sem precisar abrir.
3. Você tem 40 issues e quer ver o que está a fazer, fazendo e feito. O que usar?
- [ ] A aba Insights, com os gráficos de atividade
- [ ] Uma etiqueta com o nome do mês
- [x] Um quadro do Projects
> O Projects mostra as mesmas issues em colunas.

### Tópico: README e Markdown: a porta de entrada
Fontes: https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes, https://docs.github.com/pt/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax, https://github.com/leoemfs/Central-Pessoal

#### Explicação
O arquivo `README.md`, na raiz, aparece logo abaixo da lista de arquivos. É a primeira coisa que alguém lê e responde a três perguntas: **o que é, para quem é e como usar**.

Ele é escrito em **Markdown**, um jeito de formatar com sinais simples. Issues, PRs e comentários usam o mesmo:
```
# Título
## Subtítulo
**negrito** e *itálico*
- item de lista
- [ ] tarefa por fazer
- [x] tarefa feita
[texto](endereço)
> citação
```
Para mostrar código, ponha entre crases. Um bloco inteiro vai entre duas linhas com três crases.

##### Um README que ajuda
1. Uma frase dizendo o que é.
2. Uma foto da tela.
3. Como abrir ou instalar.
4. O que ainda não funciona.
5. A licença, se outras pessoas puderem usar.

**Sem licença, ninguém tem permissão** para copiar ou usar o seu código, mesmo que ele esteja público.

#### Exemplo
Este curso também é Markdown: os títulos, as listas e as caixas de dica que você está lendo saíram de um arquivo `.md` guardado no repositório do MyKhaos.

#### Exercício
1. No treino-github, escreva um README com título, uma frase, uma lista de três itens e duas tarefas, uma feita.
2. Use a aba **Preview** para ver como fica antes de salvar.
3. Abra o README do MyKhaos e procure as cinco partes da lista acima. Qual falta?

> Dica: numa issue ou num PR, as caixinhas `- [ ]` podem ser marcadas com um toque, sem editar o texto. Ótimo para acompanhar etapas.

#### Prompt para praticar
> Vou explicar o meu projeto em 5 frases. Escreva um README.md curto, em Markdown, com o que é, para quem é, como usar, o que ainda falta e um lugar para a foto da tela. [explique o projeto]

#### Perguntas
- Quais são as três perguntas do README? | O que é, para quem é e como usar
- Como se faz negrito em Markdown? | Com dois asteriscos de cada lado
- Um código público sem licença pode ser copiado? | Não, falta a permissão do autor

#### Questionário
1. Como escrever uma tarefa ainda não feita em Markdown?
- [ ] Um traço e colchetes com um x dentro
- [ ] Um sinal de maior no começo
- [x] Um traço e colchetes com um espaço dentro
> O x marca a tarefa como feita. O sinal de maior faz uma citação.
2. Onde o README aparece no site?
- [ ] Dentro de Settings, na parte de descrição
- [x] Logo abaixo da lista de arquivos
- [ ] Numa aba própria, ao lado de Pull requests
> Por isso ele é a porta de entrada do projeto.
3. Você quer que outras pessoas possam usar o seu código. O que falta num repositório que já é público?
- [ ] Um README em inglês explicando o projeto
- [x] Um arquivo de licença
- [ ] Um convite para cada pessoa que pedir
> Público quer dizer que dá para ler. Quem permite usar é a licença.

### Tópico: Fork: participar do projeto dos outros
Fontes: https://docs.github.com/pt/pull-requests/reference/forks, https://docs.github.com/pt/pull-requests/how-tos/work-with-forks/fork-a-repo, https://docs.github.com/pt/get-started/exploring-projects-on-github/contributing-to-a-project, https://www.youtube.com/watch?v=b32O0dJkUHE

#### Explicação
Num projeto que não é seu, você não pode enviar um ramo. O caminho é o **fork**: uma cópia do repositório inteiro **na sua conta**, onde você manda.

O passo a passo:
1. Toque em **Fork** na página do projeto.
2. Clone a **sua** cópia e crie um ramo.
3. Faça a mudança, o commit e o push para a sua cópia.
4. Abra um PR do seu fork para o projeto original.
5. Quem cuida do projeto revisa, comenta e decide.

Fork, clone e ramo confundem no começo:
- **clone**: cópia no seu computador;
- **fork**: cópia na sua conta do GitHub;
- **ramo**: linha de trabalho dentro de um repositório.

O fork **não se atualiza sozinho**. O botão **Sync fork** traz o que há de novo no original.

##### Antes de contribuir
Leia o arquivo `CONTRIBUTING.md`, procure uma issue parecida e comece pequeno: um erro de digitação ou uma explicação melhor já são uma boa primeira contribuição. A etiqueta **good first issue** marca tarefas para iniciantes.

#### Exemplo
Você achou uma palavra errada na documentação de uma biblioteca. No site, abra o arquivo e toque no **lápis**. O GitHub cria o fork e o ramo para você, e no fim oferece abrir o PR. Tudo sem instalar nada.

#### Exercício
1. Faça um fork de um repositório público pequeno, seu ou de um amigo.
2. Descubra, na sua cópia, onde está escrito de que projeto ela veio.
3. Toque em **Sync fork**. O que ele diz?
4. Procure, em qualquer projeto conhecido, uma issue com a etiqueta **good first issue**.

Resultado do passo 2: logo abaixo do nome do repositório, em "forked from".

> Dica: um fork de projeto público também é **público**. Não ponha nele nada que você não mostraria.

#### Prompt para praticar
> Quero fazer a minha primeira contribuição num projeto aberto e não sou programador. Sugira 5 tipos de contribuição que não precisam de código, diga como encontrar um projeto que aceite cada uma e escreva um comentário educado para eu me apresentar.

#### Perguntas
- Onde fica a cópia criada por um fork? | Na sua conta do GitHub
- Como atualizar um fork? | Com o botão Sync fork
- O que a etiqueta good first issue marca? | Uma tarefa boa para quem está começando

#### Questionário
1. Você quer corrigir um projeto que não é seu. Por que precisa do fork?
- [ ] Porque o clone não traz o histórico
- [ ] Porque o original só aceita issues
- [x] Porque você não pode enviar ramos para o original
> No seu fork você tem permissão. De lá sai o PR.
2. Qual é a diferença entre clone e fork?
- [ ] O clone traz só os arquivos; o fork traz também o histórico
- [x] O clone fica no computador; o fork, na sua conta
- [ ] Nenhuma: são dois nomes para a mesma cópia do projeto
> Muitas vezes você usa os dois: fork no site e clone do seu fork.
3. Quem decide se o seu PR entra no projeto original?
- [ ] Você, assim que os testes ficarem verdes
- [ ] O GitHub, se não houver conflito
- [x] Quem cuida daquele projeto
> O PR é um pedido. Pode ser aceito, comentado ou recusado.

# Prova: GitHub e colaboração
1. O que protege a conta quando alguém descobre a senha?
- [x] A verificação em duas etapas
- [ ] Ter só repositórios privados na conta
- [ ] Usar SSH no lugar de HTTPS
> Falta o código ou a passkey para entrar.
2. Você fez commits no computador e eles não aparecem no GitHub. O que faltou?
- [x] git push
- [ ] git fetch
- [ ] git add
> O commit fica no computador até ser enviado.
3. O envio foi recusado porque há commits novos no GitHub. Qual é a saída certa?
- [ ] git push --force
- [ ] Apagar o ramo do GitHub e enviar outro
- [x] git pull e depois git push
> Primeiro você traz, depois envia. Forçar apagaria o trabalho que está lá.
4. Num PR do ramo tela-sono para o main, qual é a base?
- [ ] tela-sono
- [ ] origin
- [x] main
> A base é quem recebe as mudanças.
5. Todos os testes de um PR estão verdes. O que ainda vale fazer?
- [x] Ler o que mudou e experimentar
- [ ] Nada, verde quer dizer perfeito
- [ ] Fechar e abrir de novo
> Os testes só conferem o que alguém lembrou de testar.
6. Dois ramos mudaram a mesma linha e surgiu um conflito. O que você faz?
- [ ] Refaz o trabalho num ramo novo
- [x] Escolhe o texto final e apaga as marcas
- [ ] Força o envio do seu ramo
> As duas versões estão no arquivo, esperando a sua decisão.
7. Que palavra em inglês, antes de #30, faz o PR fechar a issue 30 ao ser mesclado?
Resposta: Closes (também valem Fixes e Resolves)
> Só o número cria um link, sem fechar.
8. Um PR mesclado ontem quebrou uma tela. Qual botão do GitHub desfaz sem apagar o histórico?
- [x] Revert
- [ ] Delete branch
- [ ] Sync fork
> Ele abre um PR novo com a mudança contrária.

## Trilha: Automação e publicação
Descrição: Fazer o GitHub testar e publicar por você: Actions, gatilhos, testes, logs, segredos, artefatos e Pages.

Quando você mescla um PR do MyKhaos, ninguém copia arquivo para lugar nenhum. Uma máquina do GitHub acorda, baixa o projeto, roda os testes, monta o app e publica. Esta trilha mostra **como isso funciona** e como fazer o mesmo num projeto seu.

São doze aulas, em três partes:
- **as peças**: o que é o Actions, o arquivo do workflow, os gatilhos, as máquinas e as actions prontas;
- **no dia a dia**: teste automático, leitura de erro, segredos, cache e artefatos;
- **publicar**: GitHub Pages, o workflow de publicação e o endereço do site.

Ao terminar, você consegue ler os dois workflows do MyKhaos linha por linha, descobrir por que uma publicação falhou e pôr um site no ar.

> Tudo aqui pode ser praticado no **treino-github**, da trilha anterior, direto pelo site.

### Tópico: O que é o GitHub Actions
Fontes: https://docs.github.com/pt/actions/get-started/understand-github-actions, https://docs.github.com/pt/actions/get-started/quickstart, https://github.com/leoemfs/Central-Pessoal/tree/main/.github/workflows, https://www.youtube.com/watch?v=ecXzb6az1rg

#### Explicação
O **GitHub Actions** é um robô que mora no repositório. Quando algo acontece, ele faz uma lista de tarefas que você escreveu antes. Serve para o que é **repetido, chato e fácil de esquecer**.

As cinco palavras que você precisa:
- **workflow**: a receita, num arquivo de texto;
- **evento**: o que dispara a receita, como um push;
- **job**: um conjunto de tarefas que roda numa máquina;
- **step**: cada tarefa, na ordem;
- **runner**: a máquina que executa, emprestada pelo GitHub.

As receitas ficam sempre na pasta `.github/workflows/`. Pôs o arquivo lá, ele já vale.

Duas siglas aparecem muito: **CI** é testar cada mudança sozinho; **CD** é publicar sozinho o que passou.

#### Exemplo
O MyKhaos tem dois workflows:
- **Testes**: roda em todo PR. Se algo quebrar, o PR fica vermelho.
- **Publicar no GitHub Pages**: roda quando algo entra no main. Testa de novo, monta e publica.

Por isso você só precisa tocar em mesclar.

#### Exercício
1. Abra a aba **Actions** do MyKhaos. Quais são os dois nomes na lista da esquerda?
2. Abra a execução mais recente de **Publicar no GitHub Pages**. Quantos jobs ela tem?
3. Quanto tempo ela levou?

Resultado do passo 2: dois, **build** e **deploy**.

> Dica: antes de automatizar, faça a tarefa **à mão** uma vez e anote cada comando. Essa lista já é quase o workflow pronto.

#### Prompt para praticar
> Me faça 5 perguntas sobre o que eu repito em um projeto pessoal e, com as respostas, diga o que vale automatizar com GitHub Actions, o que não vale a pena e por quê.

#### Perguntas
- Em que pasta ficam os workflows? | .github/workflows
- O que é um runner? | A máquina que executa os jobs
- O que quer dizer CI? | Testar cada mudança automaticamente

#### Questionário
1. Qual tarefa combina mais com o Actions?
- [ ] Escolher a cor da tela nova
- [x] Rodar os testes a cada PR
- [ ] Decidir qual ideia fazer primeiro
> Automação serve para o que é sempre igual. Escolher é com você.
2. O que é um evento?
- [ ] Um erro que aparece no log
- [x] Aquilo que dispara o workflow
- [ ] A máquina do GitHub que faz as tarefas
> Push, abertura de PR e horário marcado são eventos.
3. Você apagou o arquivo de testes da pasta de workflows. O que muda?
- [x] Os PRs deixam de ser testados sozinhos
- [ ] Nada, o GitHub guarda uma cópia
- [ ] O app sai do ar
> A receita vale enquanto o arquivo existir no repositório.

### Tópico: Anatomia de um workflow
Fontes: https://docs.github.com/pt/actions/reference/workflows-and-actions/workflow-syntax, https://docs.github.com/pt/actions/get-started/quickstart, https://github.com/leoemfs/Central-Pessoal/tree/main/.github/workflows

#### Explicação
Um workflow é um arquivo **YAML**: texto em que o **recuo** (os espaços no começo da linha) diz o que está dentro do quê. São sempre espaços, nunca Tab.
```
name: Testes
on:
  pull_request:
jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v7
    - run: npm ci
    - run: npm test
```
Lendo de cima para baixo:
- `name`: o nome que aparece na aba Actions;
- `on`: quando roda;
- `jobs`: os trabalhos. Aqui há um, chamado `testes`;
- `runs-on`: em que máquina;
- `steps`: as tarefas, na ordem. Cada traço é uma.

Um step é de um destes dois tipos:
- `uses`: usa uma **action pronta**, feita por alguém;
- `run`: roda um **comando**, igual ao que você digitaria no terminal.

Se um step falha, os seguintes não rodam e o job fica vermelho.

O `@v7` é a versão da action. Ela muda com o tempo: a aula **Actions prontas** mostra como conferir.

#### Exemplo
O arquivo acima é quase o `testes.yml` do MyKhaos, com uma versão mais nova da action. Em português: "em todo PR, pegue uma máquina Linux, baixe o projeto, instale as bibliotecas e rode os testes".

#### Exercício
1. Abra `.github/workflows/testes.yml` no MyKhaos. Quais linhas ele tem a mais do que o exemplo?
2. No treino-github, crie `.github/workflows/ola.yml` pelo site, com `on: push` e um step `run: echo "Olá"`.
3. Salve e veja a execução na aba **Actions**.

O arquivo do passo 2, para conferir:
```
name: Olá
on: push
jobs:
  ola:
    runs-on: ubuntu-latest
    steps:
    - run: echo "Olá"
```

> Dica: erro de recuo é o defeito mais comum. Editando pelo site do GitHub, ele sublinha a linha com problema antes de você salvar.

#### Prompt para praticar
> Vou colar um workflow do GitHub Actions. Explique cada linha em português simples, diga em que momento ele roda e o que aconteceria se eu apagasse cada bloco. [cole o arquivo]

#### Perguntas
- O que o recuo faz num arquivo YAML? | Mostra o que está dentro do quê
- Qual é a diferença entre uses e run? | uses chama uma action pronta; run roda um comando
- O que acontece com os steps depois de um que falhou? | Não rodam

#### Questionário
1. Qual linha diz quando o workflow roda?
- [ ] name
- [ ] runs-on
- [x] on
> O on lista os eventos que disparam a receita.
2. Você copiou um workflow e ele nem aparece para rodar, com aviso de erro no arquivo. O que olhar primeiro?
- [ ] O nome do repositório, que precisa estar no arquivo
- [x] O recuo das linhas, feito com espaços
- [ ] A versão do Git instalada no computador
> Um espaço a mais muda o sentido do arquivo inteiro.
3. Por que o primeiro step costuma ser o actions/checkout?
- [x] Porque a máquina começa vazia, sem o seu projeto
- [ ] Porque ele instala o Git na sua conta
- [ ] Porque ele confere se há conflito no PR
> Sem baixar o projeto, não há o que testar.

### Tópico: Gatilhos: quando ele roda
Fontes: https://docs.github.com/pt/actions/reference/workflows-and-actions/events-that-trigger-workflows, https://docs.github.com/pt/actions/reference/workflows-and-actions/workflow-syntax, https://github.com/leoemfs/Central-Pessoal/tree/main/.github/workflows

#### Explicação
O bloco `on` escolhe os momentos. Os mais usados:
- `push`: quando chegam commits. Dá para limitar a um ramo;
- `pull_request`: quando um PR abre ou recebe commits;
- `workflow_dispatch`: cria o botão **Run workflow**, para rodar à mão;
- `schedule`: em horário marcado, como toda segunda de manhã.
```
on:
  push:
    branches: [main]
  workflow_dispatch:
  schedule:
  - cron: '30 8 * * 1'
    timezone: America/Sao_Paulo
```
O `cron` tem cinco partes: **minuto, hora, dia do mês, mês e dia da semana** (0 é domingo). O asterisco quer dizer "todos". O exemplo roda toda segunda, às 8h30 de Brasília.

A linha `timezone` diz em que fuso a hora está escrita. **Sem ela, vale o UTC**, três horas à frente de Brasília: para rodar às 8h30, você escreveria 11h30.

Dá para filtrar por arquivo com `paths`. Assim, mudar só um texto não dispara os testes.

#### Exemplo
O workflow de publicar do MyKhaos usa `push` no `main` e `workflow_dispatch`. O primeiro publica depois de cada merge. O segundo permite publicar de novo à mão, se algo falhar no meio.

#### Cuidados
- O horário marcado pode **atrasar**, ou até não rodar, quando o GitHub está cheio. Fuja da hora cheia.
- Num repositório público parado há 60 dias, o GitHub desliga os horários marcados.
- O menor intervalo é de 5 minutos.
- O horário marcado e o botão **Run workflow** só valem quando o arquivo está no ramo principal.

#### Exercício
1. Escreva o cron para rodar todo dia às 7h15 de Brasília, com a linha `timezone`.
2. Escreva o mesmo horário **sem** a linha `timezone`.
3. Escreva outro para o dia 1 de cada mês, às 9h, com a linha `timezone`.
4. No treino-github, abra o `ola.yml`, troque `on: push` por um `on:` com duas linhas embaixo, `push:` e `workflow_dispatch:`, e rode pelo botão.

Resultados:
- passo 1: `15 7 * * *`
- passo 2: `15 10 * * *`
- passo 3: `0 9 1 * *`

> Dica: ponha `workflow_dispatch` em quase todo workflow. Um dia você vai querer rodar de novo sem precisar inventar um commit.

#### Prompt para praticar
> Vou dizer em português quando quero que uma tarefa rode. Escreva o bloco on do GitHub Actions, com o cron e a linha timezone para o horário de Brasília, e explique cada parte. Quero: [descreva o horário]

#### Perguntas
- O que o workflow_dispatch cria? | Um botão para rodar à mão
- Em que fuso o cron conta sem a linha timezone? | UTC, três horas à frente de Brasília
- Quais são as cinco partes do cron? | Minuto, hora, dia do mês, mês e dia da semana

#### Questionário
1. Você quer que os testes rodem antes de a mudança entrar no main. Qual gatilho?
- [x] pull_request
- [ ] push no main
- [ ] schedule
> No push do main, a mudança já entrou.
2. Um cron diz 0 12 * * *, sem a linha timezone. Que horas são em Brasília?
- [ ] 12h
- [ ] 15h
- [x] 9h
> Sem timezone, o horário está em UTC. Tire três horas.
3. A tarefa marcada para meio-dia em ponto roda às 12h10. O que houve?
- [ ] Erro na conta do fuso
- [ ] Falta de permissão
- [x] Atraso normal em horário cheio
> O GitHub não garante o minuto exato. Marcar 12h17, por exemplo, costuma atrasar menos.

### Tópico: Jobs e máquinas
Fontes: https://docs.github.com/pt/actions/concepts/runners/github-hosted-runners, https://docs.github.com/pt/actions/reference/workflows-and-actions/workflow-syntax, https://docs.github.com/pt/billing/concepts/product-billing/github-actions

#### Explicação
Cada job roda numa **máquina nova e vazia**, que some no fim. O que um job cria, o outro não vê, a não ser que você guarde.

Jobs rodam **ao mesmo tempo**. Para pôr em ordem, use `needs`:
```
jobs:
  build:
    runs-on: ubuntu-latest
  deploy:
    needs: build
    runs-on: ubuntu-latest
```
O `deploy` só começa se o `build` der certo.

As máquinas mais usadas são três: `ubuntu-latest` (Linux), `windows-latest` e `macos-latest`. Use Linux, a não ser que precise das outras: é a mais rápida para começar e a mais barata.

##### Quanto custa
- **Repositório público**: as máquinas comuns são gratuitas.
- **Repositório privado**: a conta gratuita tem uma cota por mês, contada em dólares. Em dezembro de 2026 eram 12 dólares, uns 2.000 minutos de Linux. Windows gasta mais, e Mac, dez vezes mais. Acabou a cota, os jobs param. Só há cobrança se você cadastrou um cartão.

Dois ajustes evitam desperdício:
- `timeout-minutes: 10` derruba um job travado. Sem ele, o limite é de 6 horas;
- `concurrency` cancela a execução antiga quando chega outra mais nova.

#### Exemplo
No MyKhaos, o `deploy.yml` tem `concurrency` com `cancel-in-progress: true`. Se você mescla dois PRs seguidos, a primeira publicação é cancelada e só a segunda termina. É por isso que às vezes aparece uma execução **cinza**, cancelada. Não é erro.

#### Exercício
1. Abra uma execução de **Publicar no GitHub Pages** e veja o desenho dos jobs. Qual linha do arquivo cria a seta entre eles?
2. No treino-github, faça um workflow com dois jobs sem `needs` e veja se começam juntos.
3. Acrescente `needs` e rode de novo.

> Dica: um job por **motivo de falha**. Testar e publicar separados deixam claro, só pela cor, em que parte deu errado.

#### Prompt para praticar
> Explique jobs, steps, needs e concurrency do GitHub Actions usando uma cozinha de restaurante como comparação. Depois, me dê um caso para eu montar no papel e corrija a minha resposta.

#### Perguntas
- Um job enxerga os arquivos criados por outro? | Não, cada um roda numa máquina nova
- Para que serve o needs? | Esperar outro job dar certo antes de começar
- O que o concurrency evita? | Duas execuções do mesmo tipo ao mesmo tempo

#### Questionário
1. O job build criou a pasta dist e o job deploy não a encontra. Por quê?
- [x] Cada job tem a sua máquina, que começa vazia
- [ ] A pasta dist está no .gitignore
- [ ] Falta espaço em disco
> Para passar arquivos entre jobs, guarde um artefato.
2. Uma publicação aparece como cancelada logo depois de outro merge. O que significa?
- [ ] O app saiu do ar até alguém publicar de novo
- [x] A mais nova tomou o lugar dela
- [ ] O teste falhou e o GitHub parou no meio
> Com cancel-in-progress, só a última execução importa.
3. Um teste travou e ficou rodando por horas. O que teria evitado isso?
- [x] timeout-minutes
- [ ] needs
- [ ] workflow_dispatch
> Ele derruba o job que passa do tempo que você marcou.

### Tópico: Actions prontas: usar sem susto
Fontes: https://github.com/marketplace?type=actions, https://docs.github.com/pt/actions/reference/security/secure-use, https://github.com/actions/checkout

#### Explicação
Uma **action** é uma peça pronta que você encaixa com `uses`. O endereço tem três partes: `dono/nome@versão`.
```
- uses: actions/checkout@v7
- uses: actions/setup-node@v7
  with:
    node-version: 22
    cache: npm
```
O bloco `with` passa as opções. Cada action tem uma página que lista as que aceita.

As que você mais vai ver, todas do próprio GitHub:
- `actions/checkout`: baixa o seu projeto na máquina;
- `actions/setup-node`: instala o Node;
- `actions/cache`: guarda downloads para a próxima vez;
- `actions/upload-artifact`: guarda arquivos do resultado.

##### Cuidado com quem escreve
Uma action roda **dentro do seu projeto** e pode ler o que está nele. Antes de usar uma de fora, veja quem fez, quantas pessoas usam e quando foi atualizada.

A versão `@v7` é uma etiqueta, e o dono pode movê-la. Para travar de verdade, use o código completo do commit no lugar dela. Nas do GitHub, a etiqueta costuma bastar. Nas de desconhecidos, prefira o código.

##### Qual versão usar
Os números desta trilha são de dezembro de 2026. Na página de cada action, em **Releases**, está o mais novo. Copiou um workflow antigo da internet? Confira os números antes de usar.

#### Exemplo
Os dois workflows do MyKhaos só usam actions de `actions/`, o dono oficial. São quatro ao todo: `checkout`, `setup-node`, `upload-pages-artifact` e `deploy-pages`. Nenhuma de terceiros.

Em dezembro de 2026, cada execução mostrava um aviso amarelo: **Node.js 20 is deprecated**. O motivo: `checkout` e `setup-node` ainda estavam na versão 4, feita para um Node antigo. Tudo funcionava, mas era hora de trocar o número.

#### Exercício
1. Conte as linhas `uses` dos dois workflows do MyKhaos. Quantas são? E quantas actions **diferentes**?
2. Abra a página do `actions/checkout`, em **Releases**, e veja a versão mais nova. É a mesma que o MyKhaos usa?
3. Procure no **Marketplace** uma action que comente em PRs. Você confiaria nela? Diga por quê.

Resultado do passo 1: seis linhas, quatro actions diferentes. Duas aparecem nos dois arquivos.

> Dica: um aviso amarelo de "deprecated" no resumo da execução quer dizer que uma action está velha. Funciona hoje, mas trocar a versão agora evita uma quebra depois.

#### Prompt para praticar
> Vou colar uma linha uses de uma action do GitHub que não conheço. Diga o que preciso verificar antes de confiar nela, o que ela poderia fazer de ruim no meu projeto e como travar a versão com segurança. [cole a linha]

#### Perguntas
- O que o actions/checkout faz? | Baixa o seu projeto na máquina
- Onde vão as opções de uma action? | No bloco with
- Qual é a forma mais segura de travar a versão? | Usar o código completo do commit

#### Questionário
1. Por que desconfiar de uma action de um desconhecido?
- [ ] Ela costuma ser cobrada depois do primeiro mês
- [ ] Ela só funciona no repositório de quem a fez
- [x] Ela pode ler o que há no seu projeto
> O que ela faz tem o mesmo alcance do seu workflow.
2. Na linha actions/setup-node@v7, o que é o v7?
- [x] A versão da action
- [ ] A versão do Node
- [ ] O número de máquinas
> A versão do Node vai no with, em node-version.
3. Apareceu um aviso amarelo de deprecated, mas tudo funcionou. O que fazer?
- [ ] Ignorar: amarelo não é erro
- [x] Planejar a troca para a versão nova
- [ ] Apagar o workflow e refazer
> Um dia a versão antiga para de funcionar, e o aviso é a chance de trocar com calma.

### Tópico: O primeiro teste automático
Fontes: https://docs.github.com/pt/actions/tutorials/build-and-test-code/nodejs, https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets, https://github.com/leoemfs/Central-Pessoal/tree/main/.github/workflows

#### Explicação
Um teste automático é um programa que confere outro: "some estes três gastos; o resultado tem de ser 60". Rodando a cada PR, ele pega o erro **antes** de chegar ao seu celular.

A receita para um projeto com Node:
```
name: Testes
on:
  pull_request:
permissions:
  contents: read
jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v7
    - uses: actions/setup-node@v7
      with:
        node-version: 22
        cache: npm
    - run: npm ci
    - run: npm test
    - run: npm run build
```
- `npm ci` instala **exatamente** as versões anotadas no `package-lock.json`. O `npm install` pode mudar versões.
- `npm test` roda os testes.
- `npm run build` monta o app. Pega erros que os testes não veem.

O resultado aparece no PR: bolinha amarela rodando, ✓ verde certo, ✗ vermelho falhou.

##### Impedir o merge no vermelho
Por padrão, o GitHub **avisa, mas deixa** mesclar. Para bloquear, crie uma regra em **Settings › Rules** exigindo que o teste passe.

#### Exemplo
O MyKhaos tem mais de mil testes. Eles conferem, por exemplo, que a fatura do cartão soma certo e que um backup antigo ainda abre. Levam cerca de um minuto por PR.

#### Exercício
1. Abra o último PR mesclado do MyKhaos e ache o resultado do teste. Quanto tempo levou?
2. Abra os detalhes: qual step demorou mais?
3. Explique, com as suas palavras, por que o `npm run build` está ali se já existem testes.

> Dica: um teste novo para cada defeito corrigido. Assim, o mesmo erro nunca volta calado.

#### Prompt para praticar
> Sou dono de um app pessoal e não programo. Liste as 8 coisas mais importantes que os testes automáticos deveriam conferir num app de finanças e hábitos, em português simples, da mais grave para a menos grave.

#### Perguntas
- Por que usar npm ci no lugar de npm install? | Ele instala exatamente as versões do package-lock.json
- Quando o workflow de testes do MyKhaos roda? | Em todo PR
- O ✗ vermelho impede o merge sozinho? | Não, só com uma regra em Settings › Rules

#### Questionário
1. O teste passou e o build falhou. O que isso mostra?
- [x] Que o app não consegue ser montado
- [ ] Que os testes estão errados e precisam ser refeitos
- [ ] Que o build não era necessário para publicar
> Cada step pega um tipo de problema.
2. Um PR está com a bolinha amarela. O que fazer?
- [ ] Fechar o PR e abrir outro
- [x] Esperar, os testes ainda estão rodando
- [ ] Mesclar, amarelo é quase verde
> Em um ou dois minutos ela vira verde ou vermelha.
3. Você corrigiu um erro de soma. O que evita que ele volte daqui a três meses?
- [ ] Um comentário no código avisando do problema
- [x] Um teste que confere aquela soma
- [ ] Um ramo separado, guardado com a correção
> O teste roda em todo PR, mesmo quando ninguém lembra do problema.

### Tópico: Ler um erro sem pânico
Fontes: https://docs.github.com/pt/actions/how-tos/monitor-workflows/use-workflow-run-logs, https://docs.github.com/pt/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs, https://github.com/leoemfs/Central-Pessoal/tree/main/.github/workflows

#### Explicação
Execução vermelha assusta pelo tamanho do texto. Mas quase sempre o motivo está em **uma linha**.

O caminho:
1. Abra a execução e clique no **job** vermelho.
2. O **step** que falhou já vem aberto, com um ✗.
3. Procure a **primeira** palavra "error" ou "fail". As linhas de baixo costumam ser consequência.
4. Leia o nome do arquivo e o número da linha.
5. Pergunte: **isso já falhava antes?** Compare com a última execução verde.

Os motivos mais comuns:
- um teste falhou: a mudança quebrou algo, ou o teste precisa acompanhar a mudança;
- `npm ci` reclamou: o `package-lock.json` não combina com o `package.json`;
- "permission denied" ou 403: falta permissão;
- "timeout" ou erro de rede: problema passageiro.

Só no último caso vale **Re-run failed jobs**, que roda de novo só o que falhou, até 30 dias depois. Repetir um teste que falhou de verdade dá o mesmo resultado.

#### Exemplo
```
not ok 12 - soma da fatura
  expected: 60
  actual: 80
  at src/finance.test.ts:41
```
Em português: o teste 12, "soma da fatura", esperava 60 e recebeu 80. Está na linha 41 de `src/finance.test.ts`. A pergunta agora é: por que somou 20 a mais?

#### Exercício
1. No treino-github, faça um step com `run: exit 1` e veja o vermelho.
2. Abra o log e ache a linha que diz o código de saída.
3. Troque por `exit 0`, salve e veja o verde.

> Dica: ao pedir ajuda, mande **a linha do erro, as 10 de cima e o que você mudou por último**. Só a foto do ✗ não ajuda ninguém.

#### Prompt para praticar
> Vou colar o final do log de uma execução que falhou no GitHub Actions. Diga em uma frase o que deu errado, qual é a linha que prova isso, a causa mais provável e o primeiro passo para corrigir. [cole o log]

#### Perguntas
- Que erro do log se lê primeiro? | O primeiro que aparece
- Quando vale rodar de novo sem mudar nada? | Quando o erro foi de rede ou passageiro
- O que quer dizer expected e actual? | O que se esperava e o que veio

#### Questionário
1. O log mostra 15 erros seguidos. Por onde começar?
- [ ] Pelo último, que é o mais recente
- [ ] Pelo mais comprido, que tem mais detalhes
- [x] Pelo primeiro da lista
> Muitas vezes, resolvido o primeiro, os demais somem.
2. O log diz expected 100 e actual 0. O que aconteceu?
- [x] O teste esperava 100 e o app devolveu 0
- [ ] O teste esperava 0 e o app devolveu 100
- [ ] O teste não rodou
> Expected é o esperado. Actual é o que veio.
3. O npm ci falhou por falta de conexão. O que fazer primeiro?
- [ ] Atualizar as bibliotecas
- [x] Rodar de novo só o que falhou
- [ ] Tirar o npm ci do arquivo
> Erro de rede costuma passar na segunda vez.

### Tópico: Segredos e permissões
Fontes: https://docs.github.com/pt/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets, https://docs.github.com/pt/actions/concepts/security/github_token, https://docs.github.com/pt/actions/reference/security/secure-use

#### Explicação
Às vezes a automação precisa de uma **chave**: para enviar um e-mail ou usar outro serviço. Ela nunca vai no arquivo. O lugar é **Settings › Secrets and variables › Actions**.

No workflow, você só diz o nome:
```
- run: node enviar.js
  env:
    CHAVE: ${{ secrets.CHAVE }}
```
Como funciona:
- depois de salvo, **ninguém lê** o valor de volta, nem você. Só dá para trocar;
- se ele aparecer no log, o GitHub mostra `***`;
- PR vindo de um **fork** não recebe os seus segredos.

O que não é secreto, como um endereço, vai em **Variables** e é lido com `vars.`.

##### A chave que já vem pronta
Toda execução recebe o **GITHUB_TOKEN**, uma chave temporária do próprio repositório. O bloco `permissions` diz o que ela pode fazer:
```
permissions:
  contents: read
```
Dê **só o necessário**. Para testar, basta ler. O que não for listado fica bloqueado.

#### Exemplo
Compare os dois workflows do MyKhaos:
- **Testes**: `contents: read`. Só lê.
- **Publicar**: `contents: read`, `pages: write` e `id-token: write`. Lê o código, escreve no Pages e prova quem é.

Nenhum dos dois pode mudar o código do projeto.

#### Cuidados
- Segredo não protege de quem pode mudar o workflow: essa pessoa consegue usá-lo.
- Chave que apareceu num commit precisa ser **trocada**, mesmo que você apague a linha.

#### Exercício
1. No treino-github, crie um segredo chamado `TESTE` com qualquer palavra.
2. Faça um step com `run: echo "${{ secrets.TESTE }}"` e veja o log.
3. O que apareceu no lugar da palavra?

Resultado: três asteriscos.

> Dica: dê ao segredo um nome que diga **de onde ele veio**, como `RESEND_API_KEY`. Quando precisar trocar, você sabe em que site entrar.

#### Prompt para praticar
> Vou colar um workflow. Diga quais permissões ele realmente usa, escreva o bloco permissions mais fechado possível e aponte qualquer lugar em que uma chave poderia vazar. [cole o arquivo]

#### Perguntas
- Onde se guarda uma chave usada pela automação? | Em Settings, na parte de Secrets
- O que aparece no log no lugar de um segredo? | Três asteriscos
- O que o contents: read permite? | Só ler o repositório

#### Questionário
1. Você esqueceu o valor de um segredo salvo no GitHub. Como ver de novo?
- [x] Não dá; gere outro no serviço e troque
- [ ] Abrindo o segredo em Settings
- [ ] Olhando o log da última execução
> O GitHub guarda, mas não mostra. Isso é de propósito.
2. Um workflow que só roda testes pede permissão para escrever em tudo. O que você faz?
- [x] Reduz para contents: read
- [ ] Deixa, pode ser útil depois
- [ ] Apaga o GITHUB_TOKEN
> Se algo der errado, a permissão menor limita o estrago.
3. O endereço público do site muda de um ambiente para outro. Onde guardar?
- [ ] Em Secrets, como tudo o que o workflow usa
- [x] Em Variables, porque não é secreto
- [ ] Escrito em cada arquivo que precisa dele
> Variables é para configuração comum, que pode aparecer no log.

### Tópico: Cache e artefatos
Fontes: https://docs.github.com/pt/actions/concepts/workflows-and-actions/workflow-artifacts, https://docs.github.com/pt/actions/reference/workflows-and-actions/dependency-caching, https://docs.github.com/pt/actions/reference/workflows-and-actions/workflow-syntax

#### Explicação
A máquina some no fim do job. Há dois jeitos de guardar coisas, com motivos diferentes.

**Cache**: guarda o que dá para baixar de novo, para a próxima execução ser **mais rápida**. No Node, uma linha resolve: `cache: npm` no `setup-node`. Se o cache sumir, nada quebra. Só demora mais.

**Artefato**: guarda o **resultado**, para você baixar ou para outro job usar.
```
- uses: actions/upload-artifact@v7
  with:
    name: app-montado
    path: dist
    retention-days: 7
```
Ele aparece no fim da página da execução e pode ser baixado. Por padrão, dura 90 dias. O `retention-days` diminui.

Na dúvida, pergunte: **se isto sumir, eu perco algo?** Se sim, artefato. Se só fica mais lento, cache.

#### Exemplo
A publicação do MyKhaos usa um artefato especial, o `upload-pages-artifact`. O job **build** monta o app e guarda a pasta `dist`. O job **deploy**, em outra máquina, pega esse pacote e põe no ar. É a ponte entre os dois.

#### Cuidados
- O artefato de um repositório **público** pode ser baixado por quem tem conta no GitHub. Nada de dados pessoais.
- O cache que passa 7 dias sem uso é apagado.

#### Exercício
1. Abra uma execução de **Publicar no GitHub Pages** e ache a parte **Artifacts**. Qual é o tamanho do pacote?
2. No treino-github, crie um arquivo num step com `run: date > hora.txt` e guarde como artefato.
3. Baixe e abra.

> Dica: quando um teste de tela falhar, guarde a **foto da tela** como artefato. Ver o que o robô viu vale mais do que dez linhas de log.

#### Prompt para praticar
> Me dê 8 situações de um projeto e pergunte, uma por vez, se eu usaria cache, artefato ou nenhum dos dois. Corrija a minha resposta com uma frase de motivo.

#### Perguntas
- Para que serve o cache? | Deixar a próxima execução mais rápida
- Para que serve um artefato? | Guardar o resultado para baixar ou usar em outro job
- Quanto tempo um artefato dura por padrão? | 90 dias

#### Questionário
1. Um job monta o app e outro publica. Como o pacote passa de um para o outro?
- [x] Por um artefato
- [ ] Pelo cache do npm
- [ ] Sozinho, a máquina é a mesma
> Cada job tem a sua máquina. O artefato faz a ponte.
2. O cache foi apagado. O que acontece na próxima execução?
- [ ] Falha
- [x] Demora mais e dá certo
- [ ] Publica a versão antiga
> Cache só guarda o que pode ser baixado de novo.
3. Você quer ver a foto da tela no momento em que o teste falhou. Onde guardar?
- [x] Num artefato
- [ ] Numa variável do repositório
- [ ] No cache
> Assim ela aparece no fim da página da execução, para baixar.

### Tópico: GitHub Pages: um site no ar
Fontes: https://docs.github.com/pt/pages/getting-started-with-github-pages/what-is-github-pages, https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site, https://docs.github.com/pt/pages/getting-started-with-github-pages/github-pages-limits

#### Explicação
O **GitHub Pages** publica sites direto do repositório, de graça para projetos públicos. Ele entrega **arquivos prontos**: HTML, CSS, JavaScript e imagens. Não roda programa no servidor e não tem banco de dados.

Parece pouco, mas o MyKhaos inteiro funciona assim: os seus dados ficam **no seu aparelho**, não no site.

Para ligar, vá em **Settings › Pages** e escolha a fonte (**Source**):
- **Deploy from a branch**: publica os arquivos de um ramo, como estão. Bom para site simples.
- **GitHub Actions**: publica o que o seu workflow montar. É o caminho de projetos com React e Vite.

O endereço fica assim:
- repositório comum: `https://usuario.github.io/repositorio/`
- repositório chamado `usuario.github.io`: `https://usuario.github.io/`

##### Limites que importam
- O site publicado pode ter até 1 GB.
- O tráfego tem um limite folgado, de 100 GB por mês.
- Não serve para loja nem para receber senha ou cartão.

#### Exemplo
O MyKhaos está em `leoemfs.github.io/Central-Pessoal/`. O começo é o usuário, e o fim é o nome do repositório. O nome visível do app mudou para MyKhaos, mas o endereço continua o mesmo, porque segue o repositório.

#### Cuidados
- Mesmo com o repositório privado, o site do Pages é **público** nas contas comuns.
- A primeira publicação pode levar alguns minutos.

#### Exercício
1. No treino-github, crie um arquivo `index.html` com uma frase.
2. Ligue o Pages com **Deploy from a branch**, no main.
3. Espere, abra o endereço e mande para alguém.
4. Mude a frase, salve e veja quanto tempo leva para aparecer.

> Dica: publicou e continua vendo o antigo? Abra numa **janela anônima**. Se lá está novo, é só a memória do seu navegador.

#### Prompt para praticar
> Quero publicar um site simples de uma página no GitHub Pages, sem instalar nada, só pelo site do GitHub. Me guie passo a passo, crie o index.html comigo e me diga o que conferir se der erro 404.

#### Perguntas
- O que o Pages não faz? | Rodar programa no servidor nem ter banco de dados
- Onde se liga o Pages? | Em Settings › Pages
- Que fonte usar num projeto com React? | GitHub Actions

#### Questionário
1. O repositório se chama receitas e o usuário é ana. Qual é o endereço do site?
- [x] ana.github.io/receitas
- [ ] receitas.github.io/ana
- [ ] github.com/ana/receitas
> O último é a página do código, não o site.
2. Você quer um site com cadastro e senha das pessoas. O Pages sozinho resolve?
- [ ] Sim, basta guardar as senhas em Secrets
- [ ] Sim, mas só no plano pago
- [x] Não, falta um servidor com banco de dados
> Ele só entrega arquivos. Para contas de usuário é preciso outro serviço.
3. Onde ficam os dados que você anota no MyKhaos?
- [ ] No repositório
- [ ] No GitHub Pages
- [x] No seu aparelho
> O site entrega o app. O que você escreve fica no navegador do aparelho.

### Tópico: Publicar com Actions, linha por linha
Fontes: https://docs.github.com/pt/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages, https://github.com/leoemfs/Central-Pessoal/tree/main/.github/workflows, https://github.com/actions/deploy-pages, https://www.youtube.com/watch?v=vh4XtEmOp8k

#### Explicação
Este é o caminho completo, em dois jobs. É o mesmo do MyKhaos, só que com versões mais novas das actions.

##### 1. Montar
```
build:
  runs-on: ubuntu-latest
  steps:
  - uses: actions/checkout@v7
  - uses: actions/setup-node@v7
    with:
      node-version: 22
      cache: npm
  - run: npm ci
  - run: npm test
  - run: npm run build
```
O `npm run build` cria a pasta `dist` com o app pronto. Falta um step, o último: `uses: actions/upload-pages-artifact@v5`, com `path: dist`. Ele guarda essa pasta para o outro job.

##### 2. Pôr no ar
```
deploy:
  needs: build
  runs-on: ubuntu-latest
  environment:
    name: github-pages
  steps:
  - uses: actions/deploy-pages@v5
```
O `needs: build` garante que só publica se tudo passou. O `environment` registra cada publicação, com data e endereço.

No alto do arquivo ficam as permissões, `pages: write` e `id-token: write`. Sem elas, a publicação é recusada.

#### Exemplo
Um merge com um teste quebrado: o **build** para no `npm test`, o **deploy** nem começa e o app no ar continua sendo o **anterior**, funcionando. A ordem dos passos é a sua proteção.

#### Exercício
1. Abra o `deploy.yml` do MyKhaos e marque: quando roda, o que confere, o que guarda e o que publica.
2. O que aconteceria se `npm test` viesse **depois** do `upload-pages-artifact`?
3. Em que página do repositório você vê a lista de todas as publicações?

Resultados: no passo 2, o deploy ainda esperaria o build inteiro, então um teste vermelho continuaria impedindo a publicação. No passo 3, em **Deployments**, na coluna da direita da página inicial.

> Dica: para voltar rápido a uma versão boa, use o **Revert** no PR que quebrou e mescle. A publicação roda sozinha com a versão anterior.

#### Prompt para praticar
> Vou colar o meu workflow de publicação no GitHub Pages. Confira se ele testa antes de publicar, se as permissões estão no mínimo e o que acontece se cada passo falhar. Sugira no máximo 3 melhorias. [cole o arquivo]

#### Perguntas
- Que pasta o build do MyKhaos cria? | dist
- Por que o deploy tem needs: build? | Para só publicar se a montagem deu certo
- Que permissões a publicação no Pages precisa? | pages: write e id-token: write

#### Questionário
1. O teste falhou depois de um merge. O que as pessoas veem no app?
- [x] A versão anterior, funcionando
- [ ] A versão nova, só sem a parte que falhou
- [ ] Uma tela de erro até a correção chegar
> O deploy não começou, então nada mudou no ar.
2. A publicação falhou com um erro de permissão. Onde olhar?
- [ ] No arquivo README do projeto
- [x] No bloco permissions do workflow
- [ ] Na pasta dist
> Faltando pages: write ou id-token: write, o Pages recusa.
3. Uma versão ruim já foi publicada. Qual é o jeito mais seguro de voltar?
- [ ] Apagar do histórico o commit que causou o problema
- [x] Reverter o PR e mesclar
- [ ] Desligar o Pages até a correção ficar pronta
> O caminho de volta passa pelos mesmos testes da ida.

### Tópico: O endereço do site: base, 404 e domínio próprio
Fontes: https://docs.github.com/pt/pages/getting-started-with-github-pages/what-is-github-pages, https://docs.github.com/pt/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages, https://docs.github.com/pt/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites

#### Explicação
O endereço do Pages tem o nome do repositório no meio: `usuario.github.io/projeto/`. É aí que nasce o defeito mais comum: **a página abre em branco**.

O motivo: o app procura os arquivos em `/assets/app.js`, na raiz, mas eles estão em `/projeto/assets/app.js`. No Vite, a opção **base** corrige:
- `base: '/projeto/'`: diz o caminho certo;
- `base: './'`: procura ao lado da própria página. Funciona em qualquer pasta.

##### Erro 404 ao atualizar a página
O Pages só conhece arquivos. Se o app inventa um endereço, como `/projeto/financas`, e você atualiza, ele procura esse arquivo e não acha. Uma saída é pôr as telas depois de um **#**: `/projeto/#/financas`. O que vem depois do # nunca é enviado ao site.

##### Domínio próprio
Em **Settings › Pages › Custom domain** você usa um endereço seu, como `www.meusite.com.br`. É preciso comprar o domínio e criar um registro onde você o comprou. Depois, marque **Enforce HTTPS**, que liga o cadeado.

#### Exemplo
O MyKhaos usa `base: './'` e telas com #, como `#/estudos`. Por isso ele abre em qualquer pasta e nunca dá 404 ao atualizar.

#### Cuidados
- Trocar o **nome do repositório** muda o endereço do site. Quem tem o app na tela inicial fica com o endereço antigo.
- Os dados que um app guarda no navegador ficam presos ao **domínio**. Trocar o nome do repositório não mexe neles. Trocar de domínio, sim: antes, faça um **backup**.

#### Exercício
1. Abra o MyKhaos numa tela qualquer e veja o que vem depois do #.
2. Atualize a página. Deu 404? Por quê?
3. Se o repositório passasse a se chamar `mykhaos`, qual seria o endereço novo?

Resultado do passo 3: `leoemfs.github.io/mykhaos/`.

> Dica: página em branco? No computador, aperte **F12** e abra a aba **Console**. Se houver 404 em arquivos `.js`, o problema é a **base**.

#### Prompt para praticar
> O meu app em React com Vite abre em branco no GitHub Pages, mas funciona no meu computador. Me faça perguntas, uma de cada vez, para descobrir se o problema é a base, o caminho das telas ou outra coisa, e só então dê a solução.

#### Perguntas
- Qual é a causa mais comum da página em branco no Pages? | A opção base errada
- Por que telas com # não dão 404? | O que vem depois do # não é enviado ao site
- O que fazer antes de mudar de domínio um app como o MyKhaos? | Um backup, porque os dados ficam presos ao domínio

#### Questionário
1. O app funciona no seu computador e abre em branco no Pages. O que conferir primeiro?
- [x] A opção base do Vite
- [ ] O número de visitas do mês
- [ ] A versão do navegador do celular
> No computador ele fica na raiz. No Pages, dentro da pasta do repositório.
2. Você renomeou o repositório. O que muda no site?
- [ ] O conteúdo
- [ ] Nada
- [x] O endereço
> O nome do repositório faz parte do endereço do Pages.
3. Para que serve o Enforce HTTPS?
- [x] Fazer o site abrir sempre com o cadeado
- [ ] Pedir senha a quem visita
- [ ] Deixar o site visível só para você
> Ele protege o caminho entre o visitante e o site. O site continua público.

# Prova: Automação e publicação
1. Onde o GitHub procura os workflows?
- [ ] No README.md
- [x] Na pasta .github/workflows
- [ ] Em Settings › Pages
> O arquivo passa a valer assim que está nessa pasta.
2. Qual gatilho testa a mudança antes de ela entrar no main?
- [ ] push no main
- [x] pull_request
- [ ] schedule
> O push no main só acontece depois do merge.
3. Um job depende do resultado de outro. Que palavra põe os dois em ordem?
- [ ] with
- [ ] env
- [x] needs
> Com needs, ele espera o outro dar certo.
4. O log mostra vários erros. Qual ler primeiro?
- [ ] O último, que é o mais recente
- [ ] O mais comprido
- [x] O primeiro
> Os seguintes costumam ser consequência dele.
5. Onde guardar a chave de um serviço usada na automação?
- [x] Em Secrets
- [ ] Dentro do workflow
- [ ] Num comentário do PR
> No arquivo ou no comentário, qualquer pessoa que lê o projeto veria.
6. Que pasta, criada pelo comando npm run build, é publicada no Pages do MyKhaos?
Resposta: dist
> Ela guarda o app montado e pronto para o navegador.
7. O teste falhou no workflow de publicação. O que acontece com o site?
- [ ] Sai do ar até o teste ficar verde
- [ ] Publica mesmo assim, com um aviso
- [x] Continua na versão anterior
> O deploy só começa quando o build termina bem.
8. O site abre em branco e o console mostra 404 nos arquivos .js. O que ajustar?
- [ ] O domínio próprio
- [x] A opção base
- [ ] As etiquetas das issues
> O app está procurando os arquivos na pasta errada.

# Materiais
- [Pro Git, cap. 1: Começando](https://git-scm.com/book/pt-br/v2/Primeiros-Passos-Sobre-Controle-de-Vers%C3%A3o) | livro | Livro oficial e gratuito, em português.
- [Pro Git, cap. 2: Fundamentos de Git](https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Obtendo-um-Reposit%C3%B3rio-Git) | livro
- [Git: download e instalação](https://git-scm.com/downloads) | site
- [GitHub Docs: começar com o Git](https://docs.github.com/pt/get-started/getting-started-with-git) | doc | Documentação oficial, em português.
- [GitHub Docs: ignorar arquivos](https://docs.github.com/pt/get-started/getting-started-with-git/ignoring-files) | doc
- [Modelos de .gitignore](https://github.com/github/gitignore) | site
- [Pro Git: desfazendo coisas](https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Desfazendo-Coisas) | livro
- [Learn Git Branching (jogo interativo)](https://learngitbranching.js.org/?locale=pt_BR) | curso | Aprende jogando, em português.
- [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/) | site | Um padrão para mensagens de commit.
- [O repositório do MyKhaos](https://github.com/leoemfs/Central-Pessoal) | site | O seu próprio projeto, para praticar lendo. No GitHub, ele se chama Central-Pessoal.
- [GitHub Docs: criar uma conta](https://docs.github.com/pt/account-and-profile/how-tos/account-management/creating-an-account-on-github) | doc | O começo, passo a passo.
- [GitHub Docs: verificação em duas etapas](https://docs.github.com/pt/authentication/securing-your-account-with-two-factor-authentication-2fa) | doc | Aplicativo, passkey e códigos de recuperação.
- [GitHub Docs: e-mail dos commits](https://docs.github.com/pt/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) | doc | Como usar o endereço noreply.
- [GitHub Docs: sobre repositórios](https://docs.github.com/pt/repositories/creating-and-managing-repositories/about-repositories) | doc
- [GitHub Docs: atalhos do teclado](https://docs.github.com/pt/get-started/accessibility/keyboard-shortcuts) | doc | T, Y e muitos outros.
- [GitHub Docs: link que não muda](https://docs.github.com/pt/repositories/working-with-files/using-files/getting-permanent-links-to-files) | doc
- [PRs já mesclados do MyKhaos](https://github.com/leoemfs/Central-Pessoal/pulls?q=is%3Apr+is%3Amerged) | site | Para treinar a leitura e a revisão.
- [Os workflows do MyKhaos](https://github.com/leoemfs/Central-Pessoal/tree/main/.github/workflows) | site | Os dois arquivos usados como exemplo na trilha.
- [GitHub Docs: repositórios remotos](https://docs.github.com/pt/get-started/git-basics/about-remote-repositories) | doc | HTTPS ou SSH.
- [GitHub Docs: sobre SSH](https://docs.github.com/pt/authentication/connecting-to-github-with-ssh/about-ssh) | doc
- [GitHub Docs: guardar o login no Git](https://docs.github.com/pt/get-started/git-basics/caching-your-github-credentials-in-git) | doc
- [GitHub Docs: começar com o GitHub CLI](https://docs.github.com/pt/github-cli/github-cli/quickstart) | doc | O gh auth login e os primeiros comandos.
- [GitHub Docs: enviar commits](https://docs.github.com/pt/get-started/using-git/pushing-commits-to-a-remote-repository) | doc
- [GitHub Docs: buscar mudanças](https://docs.github.com/pt/get-started/using-git/getting-changes-from-a-remote-repository) | doc | fetch, merge e pull.
- [Pro Git: trabalhando com remotos](https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Trabalhando-com-Reposit%C3%B3rios-Remotos) | livro | Em português.
- [GitHub Docs: sobre ramos](https://docs.github.com/pt/pull-requests/reference/branches) | doc
- [Pro Git: ramificação e mesclagem](https://git-scm.com/book/pt-br/v2/Ramifica%C3%A7%C3%A3o-Branching-no-Git-Ramifica%C3%A7%C3%A3o-Branching-e-Mesclagem-Merging-B%C3%A1sicas) | livro | Em português.
- [GitHub Docs: sobre pull requests](https://docs.github.com/pt/pull-requests/reference/pull-requests) | doc
- [GitHub Docs: criar um pull request](https://docs.github.com/pt/pull-requests/how-tos/create-pull-requests/creating-a-pull-request) | doc
- [GitHub Docs: sobre revisões de PR](https://docs.github.com/pt/pull-requests/reference/pull-request-reviews) | doc
- [GitHub Docs: comentar num PR](https://docs.github.com/pt/pull-requests/how-tos/review-pull-requests/commenting-on-a-pull-request) | doc
- [GitHub Docs: sobre merge de PR](https://docs.github.com/pt/pull-requests/reference/pull-request-merges) | doc | Os três jeitos.
- [GitHub Docs: reverter um PR](https://docs.github.com/pt/pull-requests/how-tos/merge-and-close-pull-requests/reverting-a-pull-request) | doc
- [GitHub Docs: sobre conflitos](https://docs.github.com/pt/pull-requests/reference/merge-conflicts) | doc
- [GitHub Docs: resolver conflito no site](https://docs.github.com/pt/pull-requests/how-tos/merge-and-close-pull-requests/resolving-a-merge-conflict-on-github) | doc
- [GitHub Docs: resolver conflito no terminal](https://docs.github.com/pt/pull-requests/how-tos/merge-and-close-pull-requests/resolving-a-merge-conflict-using-the-command-line) | doc
- [GitHub Docs: sobre issues](https://docs.github.com/pt/issues/tracking-your-work-with-issues/learning-about-issues/about-issues) | doc
- [GitHub Docs: ligar um PR a uma issue](https://docs.github.com/pt/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue) | doc | Closes, Fixes e Resolves.
- [GitHub Docs: sobre o Projects](https://docs.github.com/pt/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects) | doc | Quadro, tabela e linha do tempo.
- [GitHub Docs: sobre o README](https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes) | doc
- [GitHub Docs: Markdown básico](https://docs.github.com/pt/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax) | doc | Todos os sinais, com exemplos.
- [GitHub Docs: sobre forks](https://docs.github.com/pt/pull-requests/reference/forks) | doc
- [GitHub Docs: fazer um fork](https://docs.github.com/pt/pull-requests/how-tos/work-with-forks/fork-a-repo) | doc
- [GitHub Docs: contribuir com um projeto](https://docs.github.com/pt/get-started/exploring-projects-on-github/contributing-to-a-project) | doc | Do fork ao PR.
- [GitHub Docs: entender o Actions](https://docs.github.com/pt/actions/get-started/understand-github-actions) | doc | As peças e como se encaixam.
- [GitHub Docs: começo rápido do Actions](https://docs.github.com/pt/actions/get-started/quickstart) | doc | O primeiro workflow, pelo site.
- [GitHub Docs: sintaxe do workflow](https://docs.github.com/pt/actions/reference/workflows-and-actions/workflow-syntax) | doc | Consulta de todas as palavras do arquivo.
- [GitHub Docs: eventos que disparam](https://docs.github.com/pt/actions/reference/workflows-and-actions/events-that-trigger-workflows) | doc | Todos os gatilhos.
- [GitHub Docs: máquinas do GitHub](https://docs.github.com/pt/actions/concepts/runners/github-hosted-runners) | doc
- [GitHub Docs: custo do Actions](https://docs.github.com/pt/billing/concepts/product-billing/github-actions) | doc | Cota gratuita e limites.
- [GitHub Marketplace: actions](https://github.com/marketplace?type=actions) | site | Em inglês.
- [GitHub Docs: uso seguro do Actions](https://docs.github.com/pt/actions/reference/security/secure-use) | doc | Travar versões e proteger segredos.
- [A action checkout](https://github.com/actions/checkout) | site | Opções e versões, em inglês.
- [GitHub Docs: testar um projeto Node](https://docs.github.com/pt/actions/tutorials/build-and-test-code/nodejs) | doc
- [GitHub Docs: regras do repositório](https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) | doc | Exigir teste verde antes do merge.
- [GitHub Docs: ver o log da execução](https://docs.github.com/pt/actions/how-tos/monitor-workflows/use-workflow-run-logs) | doc
- [GitHub Docs: rodar de novo](https://docs.github.com/pt/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs) | doc
- [GitHub Docs: usar segredos](https://docs.github.com/pt/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) | doc
- [GitHub Docs: GITHUB_TOKEN](https://docs.github.com/pt/actions/concepts/security/github_token) | doc | A chave que já vem pronta.
- [GitHub Docs: artefatos](https://docs.github.com/pt/actions/concepts/workflows-and-actions/workflow-artifacts) | doc
- [GitHub Docs: cache de dependências](https://docs.github.com/pt/actions/reference/workflows-and-actions/dependency-caching) | doc | Limites e prazos.
- [GitHub Docs: o que é o Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/what-is-github-pages) | doc | Tipos de site e endereço.
- [GitHub Docs: escolher a fonte do Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) | doc
- [GitHub Docs: limites do Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/github-pages-limits) | doc
- [GitHub Docs: Pages com workflow próprio](https://docs.github.com/pt/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) | doc
- [A action deploy-pages](https://github.com/actions/deploy-pages) | site | Em inglês.
- [GitHub Docs: domínio próprio no Pages](https://docs.github.com/pt/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages) | doc
- [GitHub Docs: resolver erro 404 no Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites) | doc
- [Vídeo: como criar um PR (Yuri Marcon)](https://www.youtube.com/watch?v=glUSV7MSDo4) | video | Em português.
- [Vídeo: conflitos de um pull request (Flávio Coutinho)](https://www.youtube.com/watch?v=PsKJbdGtQYc) | video | Em português.
- [Vídeo: fork e pull request (Polimorfismo)](https://www.youtube.com/watch?v=b32O0dJkUHE) | video | Em português.
- [Vídeo: GitHub Actions, primeiros passos (Microsoft Reactor)](https://www.youtube.com/watch?v=ecXzb6az1rg) | video | Em português.
- [Vídeo: testes, build e publicação com Actions (TBX Tech)](https://www.youtube.com/watch?v=vh4XtEmOp8k) | video | Em português.

# Mapa: Git e GitHub
- Git e GitHub
  - Git (no computador)
    - Trabalho → preparação → histórico
    - commit, log, diff
    - restore, revert, stash
    - .gitignore
  - GitHub (na internet)
    - push e pull
    - Branch e PR
    - Revisão e merge
    - Issues
  - Automação
    - GitHub Actions
    - GitHub Pages
  - Segurança
    - Sem senhas no Git
    - Sem reescrever o que já foi enviado

# Mapa: O caminho de um pull request
- Pull request
  - Preparar
    - git pull no main
    - git switch -c nome-do-ramo
    - commits pequenos
    - git push -u origin
  - Propor
    - base recebe, compare traz
    - O que muda e por quê
    - Rascunho se não acabou
    - Closes #número
  - Conferir
    - Testes verdes
    - Files changed
    - Comment, Approve, Request changes
  - Conflito
    - Mesma linha nos dois ramos
    - Trazer o main para o ramo
    - Escolher o texto final
    - Apagar as marcas
  - Mesclar
    - Merge commit: história completa
    - Squash: uma linha por PR
    - Rebase: commits em fila
  - Deu errado
    - Revert abre um PR novo
    - Nunca forçar o envio

# Mapa: GitHub Actions: o que usar quando
- GitHub Actions
  - Quando roda (on)
    - pull_request: testar antes
    - push no main: publicar
    - schedule: hora marcada, com timezone
    - workflow_dispatch: botão
  - Como roda
    - job: uma máquina nova
    - needs: um espera o outro
    - uses: peça pronta
    - run: comando
  - Guardar
    - Cache: só acelera
    - Artefato: o resultado
    - Secrets: chaves
    - Variables: o que não é secreto
  - Falhou?
    - Ler o primeiro erro
    - 403: permissions
    - Rede: rodar de novo
  - Publicar (Pages)
    - build guarda a pasta dist
    - deploy põe no ar
    - Tela em branco: conferir a base

# Ciclo: Ciclo 1: Git do zero | Git do zero

<!-- fim do curso -->
