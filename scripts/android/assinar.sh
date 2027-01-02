#!/usr/bin/env bash
# N4: assina o APK com a chave do segredo ANDROID_CHAVE (formato em criar-chave.sh) e confere a assinatura.
# Uso: ANDROID_CHAVE="…" scripts/android/assinar.sh sem-assinatura.apk MyKhaos.apk
set -euo pipefail
umask 077
entrada="$1"
saida="$2"
: "${ANDROID_CHAVE:?falta a chave}"
sdk="${ANDROID_HOME:?falta o Android SDK}"
ferramentas="$(ls -d "$sdk"/build-tools/*/ | grep -v -- -rc | sort -V | tail -n 1)"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
# O arquivo pode ter sido copiado pelo Windows: tira o fim de linha dele.
printf '%s\n' "$ANDROID_CHAVE" | tr -d '\r' > "$tmp/chave.txt"
export SENHA
SENHA="$(head -n 1 "$tmp/chave.txt")"
if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::add-mask::$SENHA"; fi
tail -n +2 "$tmp/chave.txt" | base64 -di > "$tmp/k.p12"

"${ferramentas}zipalign" -P 16 -f 4 "$entrada" "$tmp/alinhado.apk"
"${ferramentas}apksigner" sign --ks "$tmp/k.p12" --ks-type PKCS12 --ks-key-alias mykhaos --ks-pass env:SENHA --out "$tmp/pronto.apk" "$tmp/alinhado.apk"
"${ferramentas}apksigner" verify --print-certs "$tmp/pronto.apk" | grep -E "SHA-1|DN"
mv "$tmp/pronto.apk" "$saida"
chmod 644 "$saida"
