# C9: Backup com senha e política de conteúdo (CSP)

> Situação: 📝 especificado em 23/12, **aguardando o OK do Leonardo**. Tamanho M, um PR. Fecha o pacote 1F Segurança.

## 1. Backup com senha (opcional)
- **Configurações › Backup:** chave **Proteger com senha**, desligada por padrão, só neste aparelho. Desligada, tudo segue como hoje.
- **Exportar com a chave ligada:** pede a senha duas vezes (mínimo de 8 caracteres, com botão de mostrar) e uma **dica opcional**. O app não guarda a senha: pede a cada exportação.
- **Importar:** o app reconhece sozinho se o arquivo tem senha. Com senha, mostra a dica e pede a senha; errou, avisa e deixa tentar de novo, sem mexer nos dados. Depois segue igual a hoje (confirmação e desfazer).
- **Backups antigos, sem senha:** continuam abrindo.

### Decisões (recomendação; falta aprovar)
| Pergunta | Recomendação |
|---|---|
| Onde a senha vale | No arquivo baixado e no botão **Exportar para o Drive** (é o mesmo arquivo). **Não** na cópia automática da conta Google: ela sincroniza os aparelhos, e uma senha esquecida travaria todos |
| Esqueceu a senha | Não há como recuperar aquele arquivo. Os dados do app e da conta Google não são afetados: basta exportar outro. A tela avisa antes, e a dica ajuda |
| Prévia | Simples |

### Técnica
- Regras puras em `src/backupSenha.ts`, com testes: AES-GCM 256, chave por PBKDF2-SHA-256 (600 mil voltas), sal e IV novos a cada arquivo, tudo pelo `crypto.subtle` (sem biblioteca).
- O arquivo protegido começa com uma marca que não é JSON: uma versão antiga do app responde "Arquivo inválido" em vez de importar vazio.
- A dica fica legível no arquivo: recusar dica que contenha a senha.
- O "Exportar backup" da tela de erro continua **sem senha** (é a saída de emergência); a tela avisa.

## 2. Política de conteúdo (CSP)
Lista, dentro do `index.html`, do que o app pode carregar. Não muda nada na tela. Só no app publicado (o `vite dev` precisa de exceções).

| O quê | Liberado |
|---|---|
| Código | Do próprio app, o script de tema do `index.html` (por hash, calculado no build) e `accounts.google.com/gsi/client` |
| Janelas embutidas | Google (login) e a prévia do currículo |
| Imagens | Do app, `data:`, `blob:` e `https:` (capas do YouTube e imagens de textos) |
| Estilos | Do app, inline e o do login do Google |
| Conexões | Do app e `https:` |
| Resto | `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` |

- **Limite:** as conexões ficam abertas para qualquer `https:` porque Estudos importa curso por link de qualquer site. O ganho principal, impedir código de fora de rodar, continua.

## Ligações
- **Jornada, widgets, avisos, barra e abas:** nada novo.
- **Outros módulos:** Backup (Configurações) e Segurança e privacidade (o PIN em módulos já protege a tela de Backup). A CSP vale para o app todo.
- **Design:** só o cartão Backup e uma janela de senha.

## Testes
- Regras: ida e volta, senha errada, arquivo alterado, backup antigo sem senha.
- Navegador (Pixel 7), no build publicado: exportar e importar com e sem senha; Tempo, card de vídeo, currículo, PDF, livro EPUB, importar curso por link e abertura sem internet, sem bloqueio da CSP no console.
- **Só o Leonardo confere:** entrar com o Google, sincronizar e Exportar para o Drive com a conta de verdade.
