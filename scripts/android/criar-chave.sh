#!/usr/bin/env bash
# N4: cria a chave de assinatura do app Android. Roda UMA vez, no Cloud Shell do painel do Google (docs/futuro/app-android.md).
#
# Sai um arquivo só, "mykhaos-chave.txt": a senha na 1ª linha e a chave (em texto) nas outras. O arquivo inteiro vai
# para o segredo ANDROID_CHAVE do GitHub e a cópia fica com o dono. NUNCA colocar no repositório: ele é público.
# Rodar de novo não troca a chave: só mostra a impressão da que já existe.
set -euo pipefail
umask 077
arquivo="${1:-$HOME/mykhaos-chave.txt}"

if [ -e "$arquivo" ]; then
  echo "A chave já existe em $arquivo (não criei outra)."
else
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  export SENHA
  SENHA="$(openssl rand -hex 20)"
  openssl req -x509 -newkey rsa:2048 -sha256 -nodes -days 36500 -subj "/CN=MyKhaos" -keyout "$tmp/k.pem" -out "$tmp/c.pem" 2>/dev/null
  openssl pkcs12 -export -name mykhaos -inkey "$tmp/k.pem" -in "$tmp/c.pem" -out "$tmp/k.p12" -passout env:SENHA
  { echo "$SENHA"; openssl base64 -in "$tmp/k.p12"; } > "$tmp/pronto.txt"
  mv "$tmp/pronto.txt" "$arquivo"
  echo "Chave criada em $arquivo"
fi

export SENHA_LIDA
SENHA_LIDA="$(head -n 1 "$arquivo")"
impressao="$(tail -n +2 "$arquivo" | openssl base64 -d | openssl pkcs12 -passin env:SENHA_LIDA -nokeys -clcerts 2>/dev/null | openssl x509 -noout -fingerprint -sha1 | cut -d= -f2)"
echo
echo "Nome do pacote:   io.github.leoemfs.mykhaos"
echo "Impressão SHA-1:  $impressao"
echo

# No Cloud Shell, baixa o arquivo para o computador.
if command -v cloudshell >/dev/null 2>&1; then cloudshell download "$arquivo"; fi
