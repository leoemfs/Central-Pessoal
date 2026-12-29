#!/usr/bin/env bash
# N4: instala o APK num Android simulado e confere se a 1ª tela do MyKhaos aparece. Roda no GitHub, em PR que mexe no Android.
# Uso: scripts/android/abrir.sh MyKhaos.apk pasta-da-foto
set -euo pipefail
apk="$1"
fotos="$2"
imagem="system-images;android-35;google_apis;x86_64"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
mkdir -p "$fotos"

sudo chmod 666 /dev/kvm
(yes || true) | sdkmanager --install emulator platform-tools "$imagem" > /dev/null
echo no | avdmanager create avd -n teste -k "$imagem" -d pixel_7 --force > /dev/null
emulator -avd teste -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 > "$fotos/emulador.log" 2>&1 &
trap 'adb emu kill > /dev/null 2>&1 || true' EXIT
timeout 240 adb wait-for-device
timeout 240 bash -c 'until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d "\r")" = 1 ]; do sleep 2; done'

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
  echo "::error::O app não mostrou a 1ª tela no Android simulado."
  tail -n 40 "$fotos/erros.log"
  exit 1
fi
echo "::notice::O app abriu no Android simulado e mostrou a 1ª tela."
