# Simulado ADS — app Android (Capacitor)

É a mesma página do artefato **Simulado ADS** empacotada como app Android nativo com Capacitor 8.
Funciona sem internet: as fontes vêm dentro do app e o progresso fica salvo no próprio celular.

## Como compilar (primeira vez)

Você precisa de: **Node.js 20+** e **Android Studio** (ele já instala o Android SDK e o Java).

```bash
npm install          # baixa o Capacitor (precisa vir antes de abrir o Android Studio)
npm run sync         # gera www/ e copia para o projeto Android
npm run open         # abre o projeto no Android Studio
```

No Android Studio: espere o Gradle terminar de sincronizar e use **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
O APK sai em `android/app/build/outputs/apk/debug/app-debug.apk`. Copie para o celular e instale (ou ligue o celular por cabo e
aperte ▶ Run).

Sem abrir o Android Studio (com o SDK já instalado): `cd android` e `./gradlew assembleDebug` (no Windows: `gradlew.bat assembleDebug`).

## Atualizar o app com questões novas

1. Substitua `src/simulado.html` pela versão nova da página do artefato.
2. `npm run sync` e gere o APK de novo.
3. Instale **por cima** do app que já está no celular. **Não desinstale**: desinstalar apaga o progresso.

## Decisões (17/11/2026)

- **appId `br.eric.simuladoads`**: nunca mudar. O Android trataria como outro app e o progresso não apareceria.
- **Chave de assinatura do projeto** em `android/keystore/simulado-ads.keystore` (senha `simuladoads`), usada no debug e no release.
  Assim qualquer computador gera um APK que instala por cima do anterior. Não apague nem troque essa chave. É um app pessoal; se
  um dia for para a Google Play, crie uma chave nova e guarde a senha fora do projeto.
- **`versionCode` automático** (minutos desde 01/01/2026, em `android/app/build.gradle`): cada build é maior que o anterior.
- **Botão Voltar**: se "Matérias já concluídas" estiver aberta (e a matéria escolhida não for uma concluída), ele fecha a seção; na
  tela principal mostra "Toque de novo para sair" e só sai no segundo toque em até 2 s.
- **Fontes locais**: `scripts/build-www.mjs` troca o Google Fonts pelos arquivos do `@fontsource`.
- **Ícone e abertura**: `node scripts/gerar-icone.mjs` desenha `assets/` e `npm run icons` gera os recursos do Android.

### Alterações feitas à mão em `android/`

- `app/build.gradle`: `signingConfigs.projeto`, usada em `debug` e `release`; `versionCode` automático.
- `keystore/simulado-ads.keystore`: chave criada com `keytool` (RSA 2048, validade 10.000 dias).

## Regras para não regredir

- Não remover a chave nem mudar `appId`, `applicationId` ou o nome da chave `simulado-ads-v1` do progresso.
- A página não pode carregar nada da internet (o build falha se ainda houver link do Google Fonts).

## O que não foi verificado

- **Não compilei o APK**: o ambiente onde o projeto foi montado não tem acesso ao Android SDK nem ao repositório do Google.
  O projeto foi gerado pelo próprio `cap add android` e o `build.gradle` só ganhou a assinatura e o `versionCode`.
- Não testado em celular real: barras do sistema, área sob a câmera/entalhe, teclado e o ícone em launchers diferentes.
- Testado no navegador (Chromium, 360 px): fontes locais carregando sem rede, quiz respondendo e o botão Voltar com a ponte nativa
  simulada (fecha a seção, mostra o aviso e sai no 2º toque).
