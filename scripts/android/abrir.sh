#!/usr/bin/env bash
# N4: instala o APK num Android simulado e confere se a 1ª tela do MyKhaos aparece. Roda no GitHub, em PR que mexe no Android.
# Uso: scripts/android/abrir.sh MyKhaos.apk pasta-da-foto
set -euo pipefail
apk="$1"
fotos="$2"
imagem="system-images;android-35;google_apis;x86_64"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
export ANDROID_AVD_HOME="$HOME/.android/avd"
mkdir -p "$fotos" "$ANDROID_AVD_HOME"

# Mostra o fim de um registro na própria página do PR (sem precisar baixar arquivo).
falhou() {
  echo "::error title=$1::$(tail -c 3000 "$2" 2> /dev/null | sed 's/%/%25/g' | awk '{printf "%s%%0A", $0}')"
  exit 1
}

sudo chmod 666 /dev/kvm
(yes || true) | sdkmanager --install emulator platform-tools "$imagem" > /dev/null
echo no | avdmanager create avd -n teste -k "$imagem" -d pixel_7 --force > /dev/null
emulator -avd teste -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 > "$fotos/emulador.log" 2>&1 &
emulador=$!
trap 'adb emu kill > /dev/null 2>&1 || true' EXIT
ligou=
for _ in $(seq 1 180); do
  kill -0 "$emulador" 2> /dev/null || falhou "O Android simulado fechou sozinho" "$fotos/emulador.log"
  if [ "$(adb shell getprop sys.boot_completed 2> /dev/null | tr -d '\r')" = 1 ]; then ligou=1; break; fi
  sleep 2
done
[ -n "$ligou" ] || falhou "O Android simulado não terminou de ligar" "$fotos/emulador.log"

adb install "$apk"
adb logcat -c
adb shell am start -W -n io.github.leoemfs.mykhaos/.MainActivity
achou=
for _ in $(seq 1 30); do
  if adb exec-out uiautomator dump /dev/tty 2>/dev/null | grep -q "Vamos montar o app"; then achou=1; break; fi
  sleep 2
done
adb exec-out screencap -p > "$fotos/primeira-tela.png"
adb logcat -d -b crash > "$fotos/erros.log" || true
if [ -z "$achou" ]; then
  falhou "O app não mostrou a 1ª tela no Android simulado" "$fotos/erros.log"
fi
echo "::notice::O app abriu no Android simulado e mostrou a 1ª tela."
