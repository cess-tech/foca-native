# 15/12/2026 — App Android com "Cannot find native module 'ExpoImageManipulator'"

> Diagnóstico feito em 15 e 16/12/2026, durante a Fase 01 (Etapa 3). Nenhuma mudança de código:
> a causa estava no APK instalado e no servidor do ADB. Rodada principal:
> [2026-12-14-fase-01-telas.md](2026-12-14-fase-01-telas.md).

## O sintoma

Depois da Etapa 3 (foto do perfil), o "Foca (Dev)" abria direto num erro:

```text
[Error: Cannot find native module 'ExpoImageManipulator']
  <global> (src\features\perfil\avatar.ts:2)
  <global> (src\features\perfil\queries.ts:23)
  <global> (src\features\perfil\index.ts:13)
  <global> (src\app\(app)\_layout.tsx:4)
```

O app inteiro caía, e não só a tela da foto. O `avatar.ts` importa o `expo-image-manipulator` e entra
pela porta da frente da feature `perfil`, que o layout de `(app)` carrega logo ao abrir.

## A causa, em duas partes

### 1. O celular rodava um APK antigo

- O APK instalado era de 11/12. Os pacotes com código nativo (`expo-image-manipulator`,
  `expo-image-picker` e `expo-file-system`) entraram em 15/12.
- O JavaScript novo vinha do Metro e pedia um módulo nativo que o APK antigo não tinha.
- O `pnpm android` (`expo run:android`) só gera a pasta `android/` quando ela não existe. A pasta
  era de 11/12, então um build novo sairia sem as fontes e sem o plugin do seletor de imagens. Quem
  decide isso é o `ensureNativeProjectAsync` em `node_modules/@expo/cli/build/src/run/ensureNativeProject.js`.

**Correção:** `pnpm exec expo prebuild --clean --platform android` e, em seguida, o build.

### 2. O servidor do ADB travava

- O Miguel sobe o Metro pelo cabo (`pnpm start --localhost` + `adb reverse`), por isso o build foi
  feito com `pnpm android --no-bundler`. Ele compila e instala o app sem subir o Metro.
- As tentativas paravam em
  `CommandError: Expo stopped waiting for the ADB device discovery operation to finish`.
- O Expo roda `adb devices -l` e desiste depois de 10 s (`DEVICE_DISCOVERY_WAIT_LIMIT_MS`, em
  `node_modules/@expo/cli/build/src/start/platforms/android/adb.js`). Em 15/12, três
  `adb devices` seguidos passaram de 20 s sem resposta.
- Existe um único ADB na máquina (`%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe`, versão
  37.0.3) e nenhum outro programa disputava a porta 5037. O servidor trava às vezes e depois volta,
  o que costuma vir da conexão USB: o cabo, a porta ou o modo USB do celular.

## Linha do tempo

| Quando | O que aconteceu |
|---|---|
| 11/12 14:34 | Último build nativo antes da Etapa 3; app instalado às 14:44 |
| 15/12 manhã | Entram os pacotes nativos novos; o app abre com o erro |
| 15/12 13:02 | Servidor do ADB reiniciado no terminal do Miguel |
| 15/12 13:30 | `prebuild --clean` gera a pasta `android/` de novo |
| 15/12 ~13:33 | O log colado com o erro ainda é do APK antigo (às 13:34 não existia `android/app/build`) |
| 15/12 ~13:36 | O build rodado por esta sessão para na descoberta do ADB; `adb devices` passa de 20 s |
| 15/12 13:39–13:48 | Um build feito fora desta sessão compila e instala o APK novo (`lastUpdateTime` 13:48:13) |
| 16/12 08:18 | ADB reiniciado de novo (`kill-server` / `start-server`); passa a responder em ~0,2 s e lista o moto g15 |

## O que foi conferido (somente leitura)

**Código e configuração: nada que quebre o build.**
- `app.config.ts` tem os plugins certos (`expo-image-picker` e `expo-font`), e todos os arquivos de
  fonte existem.
- `assets/app/icon.png`, alterado por outra pessoa, é um PNG 1200×1200 válido.
- No `package.json`, `expo-file-system`, `expo-image-manipulator`, `expo-image-picker` e
  `react-hook-form` estão nas versões do SDK 58.
- Os pacotes nativos que o `src/` importa estão no `package.json` e são achados pelo autolinking
  (`pnpm exec expo-modules-autolinking resolve --platform android --json`).

**Prebuild de 15/12, 13:30: certo.**
- As fontes estão em `android/app/src/main/res/font/` (`uncage_*.ttf`, `mozilla_text_*.ttf` e os
  XML das famílias).
- O `AndroidManifest.xml` remove o `RECORD_AUDIO` (`microphonePermission: false`) e tem os esquemas
  `foca-dev` e `exp+foca-native`.

**Build com o Gradle de 15/12, 13:48: certo.**
- Ele gerou `android/app/build/outputs/apk/debug/app-debug.apk` (94 MB, `br.com.cessetembro.foca.dev`).
- Os `classes*.dex` do APK trazem `expo/modules/imagemanipulator`, `imagepicker`, `filesystem` e
  `font`.
- O `node_modules/expo/android/build/generated/expo/src/main/java/expo/modules/ExpoModulesPackageList.kt`
  registra o `ImageManipulatorModule` e o `ImagePickerModule`.
- O `expo-application` e o `expo-sqlite` não aparecem nessa lista, e isso **é esperado**: no SDK 58,
  eles se registram pela anotação `@ExpoModule("…")` no próprio código Kotlin, e não pela lista do
  `expo-module.config.json`.

**Instalação: feita.**
`adb shell dumpsys package br.com.cessetembro.foca.dev` mostra `lastUpdateTime=2026-12-15 13:48:13`.
É o APK novo.

## Conclusão

O código e o build estão certos. Desde 15/12 às 13:48, o celular tem o APK com os módulos de
imagem. O erro que continuou aparecendo vinha do APK antigo. O que impedia o build e a instalação
era o servidor do ADB travado, e o reinício do `adb reverse` ficou pendente.

## Como resolver quando acontecer de novo

**"Cannot find native module '…'" depois de instalar um pacote nativo.** O APK do celular é mais
antigo que o pacote. Com o Metro parado, rode:

```bash
pnpm exec expo prebuild --clean --platform android
pnpm android --no-bundler        # ou pnpm android, se o Wi-Fi funcionar
```

**"Expo stopped waiting for the ADB device discovery".** O servidor do ADB travou.

```bash
adb kill-server
adb start-server
adb devices                      # deve responder na hora e mostrar o celular como "device"
```

- Se o `adb devices` não listar o celular ou mostrar `unauthorized`: tire e ponha o cabo, escolha
  "Transferência de arquivos" no aviso do celular e aceite a "Depuração USB".
- Se o `adb kill-server` também travar: `Stop-Process -Name adb -Force`, depois `adb start-server`.
- Rode o build logo em seguida, antes que o ADB trave de novo.

**Depois de reiniciar o ADB ou tirar o cabo**, o túnel some. Refaça:

```bash
adb reverse tcp:8081 tcp:8081    # confira com adb reverse --list
pnpm start --localhost
```

**Como confirmar o que está instalado no celular:**

```bash
adb shell "dumpsys package br.com.cessetembro.foca.dev | grep lastUpdateTime"
```

## 16/12: por que o Wi-Fi não funcionava

O Miguel pediu para resolver o erro que obrigava a usar o cabo. Diagnóstico, sem mudança de código:

- **Firewall:** as duas regras "Node.js JavaScript Runtime" (TCP e UDP) permitem a entrada em
  todos os perfis (Domínio, Particular e Público), para `C:\program files\nodejs\node.exe`, o mesmo
  Node que roda o Metro. Não é o firewall.
- **Endereços:** o PC em 192.168.1.34/24 e o celular em 192.168.1.77/24, com cara de mesma rede.
- **Do celular para o PC** (`toybox nc` pelo `adb shell`, na porta de um Metro aberto para a rede):
  `Connection refused`. No próprio PC, o mesmo endereço respondia `packager-status:running`.
- **A causa:** são duas redes. O PC está no Wi-Fi "Anderson" e o celular no "CESSETEMBRO 5G", cada
  um com o seu roteador (o 192.168.1.1 do PC tem o endereço físico `e4:47:b3:…`, e o do celular,
  `84:93:b2:…`). As duas usam a faixa 192.168.1.x, e no 192.168.1.34 da rede do celular há outro
  aparelho (`72:b5:ea:…`, não o PC, que é `70:32:17:…`), que recusa a conexão. Em 11/12, o
  "Host unreachable" em 192.168.1.71 era o mesmo caso, com um endereço que não existia na rede do
  celular.
- **A correção:** os dois no mesmo Wi-Fi e o Metro sem o `--localhost` (`docs/como-rodar.md`, "O
  celular não carrega o app"). Se continuar recusando com os dois na mesma rede, a rede pode isolar
  os aparelhos entre si (isolamento de clientes do roteador).

## Pendências

- Conferir o Wi-Fi com o PC e o celular na mesma rede.
- Abrir o "Foca (Dev)" com o APK de 15/12 às 13:48 e confirmar que ele abre sem o erro. Conferir a
  foto do perfil pela galeria e pela câmera.
- Se o erro aparecer mesmo com esse APK, reabrir com o cache do Metro limpo
  (`pnpm start --localhost --clear`) e ler o `adb logcat` antes de mexer no código.
- Se o ADB voltar a travar com frequência, trocar o cabo ou a porta USB e anotar aqui o que resolveu.
