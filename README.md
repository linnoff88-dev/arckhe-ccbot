ï»¿# ARCKHÉccbot

<div align="center">
  <img src="capa/logo.svg" alt="ARCKHÉ AI" height="48" />
  <p><strong>ARCKHÉ AI</strong></p>
</div>


**ê°Å¸â¡Â§ê°Å¸â¡Â· [PortuguêÂªs](README.md) êÂ· ê°Å¸â¡Âºê°Å¸â¡Â¸ [English](README.en.md) êÂ· ê°Å¸â¡Âªê°Å¸â¡Â¸ [EspaêÂ±ol](README.es.md)**

Gateway Telegram + fila durêÂ¡vel. Sucessor do `ARCKHÉccvbot`.

## ê°Å¸ââ Guia de uso

Guia completo (landing + passo a passo): **https://linnoff88-dev.github.io/arckhe-/guia/**

Mapa da arquitetura (diagramas do bot, do `promoavatar` e do `promoavatar3`, os arquivos de
configuraêÂ§êÂ£o e onde alterar cada coisa): **https://linnoff88-dev.github.io/arckhe-/guia/arquitetura.html**

**Estado: etapas 0 a 5 concluêÂ­das, mais os fluxos de domêÂ­nio.** A fila êÂ© durêÂ¡vel (SQLite em
WAL, lease com heartbeat, drain, claim atêÂ´mico), o gateway fala com o Telegram, as skills
rodam como agente (`transcrever`, `dublar`, `explicativo`, `curso`, `demo`, `reel`,
`reellinnoff88-dev`), e o motor de fluxos executa pipelines com estado por fase e alvo,
definiêÂ§êÂ£o congelada, portêÂ£o humano e retomada. O v1 (`ARCKHÉccvbot`, `mkivideos`,
`mkitexto`) estêÂ¡ desligado.

O que **nêÂ£o** existe de propêÂ³sito: barreira entre fases, preempêÂ§êÂ£o de job, teto global de
agentes, multiusuêÂ¡rio. Ver êÂ§11 do spec ê¢â¬â cada item com o gatilho para reconsiderar.

**Vai plugar um domêÂ­nio/skill novo no bot?** Comece pelo **porquêÂª** ê¢â¬â
[`docs/integrar-um-repo.md`](docs/integrar-um-repo.md): por que o bot conhece a
FICHA do repo e nêÂ£o o cêÂ³digo dele, por que os scripts sêÂ£o um par (um caro com
modelo, um barato determinêÂ­stico), como entrada, saêÂ­da e portêÂµes funcionam, e a
tabela de modos de falha que jêÂ¡ morderam. Depois, cada rota tem o seu par de
scripts, e ambas têÂªm o passo a passo manual como leitura de fundo:

- **Skill** (um comando, um artefato) ê¢â â [`docs/plugar-por-manifesto.md`](docs/plugar-por-manifesto.md)
  ê¢â¬â `gerar-manifesto` uma vez, `plugar-repo` em cada mêÂ¡quina.
- **Fluxo** (fases com estado e portêÂ£o) ê¢â â [`docs/plugar-fluxo.md`](docs/plugar-fluxo.md)
  ê¢â¬â `gerar-manifesto-fluxo` uma vez, `plugar-fluxo` em cada mêÂ¡quina. O manifesto
  carrega a definiêÂ§êÂ£o e a materializa no repo de domêÂ­nio, **sem sobrescrever** o
  que jêÂ¡ estiver lêÂ¡. Traz o roteiro do teste na VPS, os limites conhecidos e o
  estado da verificaêÂ§êÂ£o. **Novo em 0.6.x, ainda sem uso em produêÂ§êÂ£o.**
- **êâ¬ mêÂ£o, com um exemplo real** ê¢â â [`docs/instalar-analisevideo.md`](docs/instalar-analisevideo.md)
  ê¢â¬â as duas rotas, passo a passo. êâ° o que explica o que os scripts automatizam.

## InstalaêÂ§êÂ£o (passo a passo)

Do zero atêÂ© `/ping` respondendo no Telegram. Testado no Ubuntu com Node v24.

**Atalho:** `./scripts/instalar.sh` faz os passos 1 a 7 e para no que exige vocêÂª
(token, login do Claude, CTA, login do HeyGen), listando cada pendêÂªncia com o que
quebra sem ela. `--checar` nêÂ£o muda nada, sêÂ³ diz o que falta; `--sem-chromium` pula o
download de ~400 MB. Rodar de novo êÂ© seguro. Os passos abaixo sêÂ£o o que ele faz ê¢â¬â leia
se quiser entender ou fazer na mêÂ£o.

### 0. PrêÂ©-requisitos

| o quêÂª | para quêÂª | sem isso |
|---|---|---|
| **Node 22+** (`node -v`) | o processo | nêÂ£o sobe. O Ubuntu 24.04 traz o 18 ê¢â¬â use o repositêÂ³rio NodeSource 22.x |
| **`claude` no PATH, e LOGADO** | motor padrêÂ£o dos jobs de agente (`src/fila/runner-claude.ts`) | o bot sobe, mas todo job de agente falha. Instalado ê¢â°Â  autenticado: confira com `claude auth status` (espere `"loggedIn":true`) |
| **`ffmpeg`** | tarefa `ffmpeg.thumb` e o êÂ¡udio/vêÂ­deo das skills | thumbnail e render falham |
| **`python3` + `bash`** | a fase de reel dispara o `montar-reel.py` destacado | a fase `reel.montar` falha |
| **Chromium do Playwright** | `scripts/heygen-estudio.mjs` (`chromium.launchPersistentContext`) | a rota `\| estudio` falha. `npx playwright install chromium` ê¢â¬â a versêÂ£o do Playwright estêÂ¡ travada no `package.json` |
| **`sqlite3` (CLI)** | opcional ê¢â¬â inspecionar a fila na mêÂ£o (`select ... from jobs`) | sêÂ³ perde o diagnêÂ³stico manual |

O banco em si êÂ© o `better-sqlite3` (compila no `npm install`), nêÂ£o a CLI.

O `claude` êÂ© o motor **padrêÂ£o**, nêÂ£o o êÂºnico: `codex` e `opencode` jêÂ¡ vêÂªm
registrados como alternativas e se ligam por job (`| motor=codex`), por skill ou
pelo `.env` ê¢â¬â ver [`docs/motor-codex.md`](docs/motor-codex.md) e
[`docs/motor-opencode.md`](docs/motor-opencode.md). BinêÂ¡rio de motor alternativo
ausente **nêÂ£o** derruba o boot; sêÂ³ falha quem pedir por ele.

**Playwright em SO recêÂ©m-lanêÂ§ado (ex.: Ubuntu 26.04):** nêÂ£o use `--with-deps`. A lista
de pacotes dele êÂ© por versêÂ£o de SO, e num SO novo demais ele falha na largada ê¢â¬â foi o
que travou a instalaêÂ§êÂ£o numa VPS 26.04. Baixe sêÂ³ o browser (`npx playwright install
chromium`); se o Chromium nêÂ£o subir por falta de biblioteca, tente `npx playwright
install-deps`, sabendo que ele tambêÂ©m pode nêÂ£o ter receita para o seu SO. Nesse caso o
pin `playwright@1.57.0` êÂ© velho demais para a mêÂ¡quina e o caminho êÂ© subir a versêÂ£o ê¢â¬â
com teste da rota `| estudio`, porque ela automatiza uma UI e depende de timing.
Nada disso afeta o resto do bot: sem Chromium, sêÂ³ a rota `| estudio` fica fora.

### 1. Clonar e instalar

```bash
git clone git@github.com:linnoff88-dev/ARCKHÉccbot.git ~/projetos/ARCKHÉccbot
cd ~/projetos/ARCKHÉccbot
npm ci            # `ci`, nêÂ£o `install`: instalaêÂ§êÂ£o reproduzêÂ­vel pelo lockfile
```

**Ainda nêÂ£o rode `npm test`.** A suêÂ­te sêÂ³ fecha depois do passo 2 ê¢â¬â sem os repos de
domêÂ­nio, dezenas de testes falham por `flow.json` ausente.

Se `npm run build` disser `tsc: not found`, o `npm ci` pulou as devDependencies (êÂ© o que
`NODE_ENV=production` faz sozinho, comum em servidor). RefaêÂ§a com
`NODE_ENV=development npm ci --include=dev`. O aviso do `npm audit` êÂ© ruêÂ­do de
transitivas: **nêÂ£o** rode `audit fix --force`, ele desfaz o pin do Playwright.

### 2. Repos de domêÂ­nio (irmêÂ£os, nêÂ£o submêÂ³dulos)

`config/fluxos.json` declara os repos que os fluxos carregam de `PROJETOS_DIR`
(default: **a pasta que contêÂ©m este clone** ê¢â¬â os repos de domêÂ­nio sêÂ£o irmêÂ£os do
ARCKHÉccbot, entêÂ£o quem clonou tudo lado a lado nêÂ£o precisa declarar a variêÂ¡vel,
esteja isso em `~/projetos`, `/root/projetos` ou `/opt`). Eles NêÆO vêÂªm no clone
e nêÂ£o sêÂ£o submêÂ³dulos ê¢â¬â clone os dois como irmêÂ£os deste diretêÂ³rio:

```bash
cd ..   # a pasta que contêÂ©m o ARCKHÉccbot
git clone https://github.com/linnoff88-dev/promoavatar.git
git clone https://github.com/linnoff88-dev/promoavatar3.git
# os outros fluxos do catêÂ¡logo (sêÂ³ se for usar o comando deles)
git clone https://github.com/linnoff88-dev/musicavideo.git
git clone https://github.com/linnoff88-dev/r7ex.git
git clone https://github.com/linnoff88-dev/rtex.git
git clone https://github.com/linnoff88-dev/rtexjp.git
git clone https://github.com/linnoff88-dev/explicavideos.git
```

Sem eles o boot sobe, mas dezenas de testes falham e `/promoavatar` e `/promoavatar3`
quebram na primeira fase.

### 3. O CTA (jêÂ¡ vem no clone desde 2026-08-08)

`promoavatar` e `promoavatar3` exigem `cta/cta-9x16.mp4`. Ele era ativo externo ê¢â¬â os
dois repos ignoram `*.mp4` e o arquivo nêÂ£o vinha no clone, o que fazia **2 testes
falharem** numa mêÂ¡quina nova. Agora estêÂ¡ versionado nos dois, por uma exceêÂ§êÂ£o explêÂ­cita
no `.gitignore` deles (`!cta/*.mp4`): sêÂ£o 60 KB e o arquivo nêÂ£o êÂ© regenerêÂ¡vel.

```text
~/projetos/promoavatar/cta/cta-9x16.mp4
~/projetos/promoavatar3/cta/cta-9x16.mp4
```

**Nada a fazer neste passo** ê¢â¬â sêÂ³ confira que os dois caminhos existem depois do passo 2.
Se estiverem faltando, seu clone êÂ© anterior êÂ  mudanêÂ§a: `git pull` em cada repo.

Formato esperado: 1080x1920, H.264/`yuv420p`/30 fps, AAC 48 kHz estêÂ©reo ê¢â¬â o pipeline
concatena sem reencodar quando os parêÂ¢metros batem.

### 4. Testar e compilar

```bash
cd ~/projetos/ARCKHÉccbot
npm test           # agora sim: 788/788
npm run build      # gera dist/index.js ê¢â¬â o unit systemd roda daêÂ­, nêÂ£o do src/
```

### 5. Criar o bot no Telegram

Fale com o [@BotFather](https://t.me/BotFather) ê¢â â `/newbot` ê¢â â ele devolve o token.
Esse valor êÂ© o `BOT_TOKEN` do passo 6 ê¢â¬â **nunca commite o arquivo que o contêÂ©m** (ver êÂ§`.env`).

### 6. Escrever o `.env`

```bash
cp .env.example .env
chmod 600 .env
```

Preencha as cinco obrigatêÂ³rias (tabela completa em [`.env`](#env)) e troque `/CAMINHO/PARA`
pelos caminhos reais. As opcionais têÂªm default derivado do `$HOME` ê¢â¬â a linha pode sair fora.

#### Como descobrir o chat id do Telegram (vocêÂª nêÂ£o precisa saber de antemêÂ£o)

Deixe `ALLOWED_CHAT_IDS=0` no `.env`. Isso êÂ© o **modo pareamento**: o bot ainda nêÂ£o
tem dono. Suba (passo 7), abra o seu bot no Telegram e mande `/ping`.

O primeiro `/ping` que chegar cadastra aquele chat como dono: o bot responde
confirmando com o id, grava esse id em `ALLOWED_CHAT_IDS` no `.env` (sêÂ³ essa linha
muda ê¢â¬â comentêÂ¡rios e o resto do arquivo ficam intactos) e **fecha a porta**. O
segundo chat que tentar jêÂ¡ êÂ© rejeitado em silêÂªncio.

O cadastro vale na hora, sem reiniciar: a prêÂ³xima mensagem desse chat jêÂ¡ roda
comando normalmente.

**O que isso significa, dito claramente:** enquanto a allowlist for `0`, quem mandar
`/ping` primeiro leva o bot. Se o token vazou, ou se alguêÂ©m sabe o @nome do bot,
pareie antes de deixar rodando. SêÂ³ `/ping` em texto pareia ê¢â¬â anexo, foto e qualquer
outra mensagem, nêÂ£o.

**Trocar de dono:** ponha `ALLOWED_CHAT_IDS=0` de volta no `.env`, reinicie
(`systemctl --user restart ARCKHÉccbot`) e mande `/ping` do chat novo. Para autorizar
mais de um chat, edite a lista êÂ  mêÂ£o: `ALLOWED_CHAT_IDS=111,222`.

Deixar `ALLOWED_CHAT_IDS` **vazio** nêÂ£o êÂ© pareamento ê¢â¬â êÂ© erro de boot, de propêÂ³sito:
a allowlist êÂ© a êÂºnica barreira entre o bot e o Telegram inteiro, e configuraêÂ§êÂ£o
invêÂ¡lida tem que derrubar o serviêÂ§o na largada, nêÂ£o virar porta aberta.

### 7. Subir ê¢â¬â primeiro na mêÂ£o, depois como serviêÂ§o

Na mêÂ£o, pra ver o boot falhar alto se algo estiver errado:

```bash
./start.sh       # log na tela; Ctrl-C encerra pelo caminho normal (SIGINT ê¢â â drenar)
```

O `start.sh` recompila se o `dist/` estiver mais velho que o `src/`, e **recusa subir
se o serviêÂ§o systemd jêÂ¡ estiver rodando**: dois processos no mesmo `BOT_TOKEN`
disputam o `getUpdates` e o bot passa a perder mensagens alternadamente ê¢â¬â sintoma
caro de diagnosticar. Para ignorar a recusa: `./start.sh --forcar`.

Boot saudêÂ¡vel imprime a linha de recuperaêÂ§êÂ£o de leases
(`boot: recuperaêÂ§êÂ£o de leases ê¢â¬â requeued=N failed=M`). Erro de config ou migration
derruba o processo ali mesmo, de propêÂ³sito ê¢â¬â leia a mensagem antes de mexer em outra coisa.

Como serviêÂ§o de **usuêÂ¡rio** (nêÂ£o de sistema ê¢â¬â a unidade nêÂ£o tem `User=` e o alvo êÂ©
`default.target`):

```bash
mkdir -p ~/.config/systemd/user
cp deploy/ARCKHÉccbot.service ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now ARCKHÉccbot
loginctl enable-linger "$USER"   # o serviêÂ§o sobrevive ao logout / sobe no boot
```

Os caminhos do unit usam `%h/projetos/ARCKHÉccbot` ê¢â¬â se clonou em outro lugar, edite
`WorkingDirectory`, `EnvironmentFile` e o `WantedBy` **nêÂ£o**.

### 8. Verificar

```bash
systemctl --user status ARCKHÉccbot   # active (running)
tail -f "$(grep ^LOG_FILE .env | cut -d= -f2)"
```

No chat: `/ping` responde, `/ajuda` lista os comandos, `/fila` mostra as filas vazias.
Se `/ping` nêÂ£o responde mas o serviêÂ§o estêÂ¡ `active`, êÂ© allowlist ê¢â¬â volte ao passo 6.

### 9. Atualizar depois

```bash
./atualizar.sh                 # bot + domêÂ­nios, compila e reinicia
./atualizar.sh --sem-restart   # atualiza e compila, sem tocar no serviêÂ§o
./atualizar.sh --agora         # reinicia mesmo com job rodando (vocêÂª assume)
./atualizar.sh --sem-dominios  # sêÂ³ o bot
```

**Ele atualiza os repos de domêÂ­nio tambêÂ©m** ê¢â¬â e isso nêÂ£o êÂ© conveniêÂªncia: o domêÂ­nio
carrega `flow.json`, prompts, templates e o motor do reel. Bot novo com domêÂ­nio
velho roda prompt antigo e produz vêÂ­deo errado, **sem erro nenhum no boot**. A lista
sai de `config/fluxos.json`, a mesma fonte que o bot lêÂª. DomêÂ­nio com mudanêÂ§a local êÂ©
**pulado**, nunca stashado: ali dentro moram os textos gerados pelos fluxos.

Ele faz o que a atualizaêÂ§êÂ£o na mêÂ£o exigia lembrar, e nesta ordem: guarda ediêÂ§êÂµes
locais **deste repo** com `stash` (inclusive ediêÂ§êÂµes no prêÂ³prio `atualizar.sh` ê¢â¬â se
sumirem, estêÂ£o em `git stash list`), `git pull --ff-only`, `npm ci` **forêÂ§ando `NODE_ENV=development`**
(senêÂ£o as devDeps somem e o build morre em `tsc: not found`), `npm run build`, e sêÂ³
entêÂ£o reinicia ê¢â¬â **detectando** se a unidade êÂ© de usuêÂ¡rio ou de sistema, em vez de
assumir.

**A consulta de job em voo nêÂ£o êÂ© opcional, e por isso ela virou uma recusa.**
Reiniciar com render rodando mata o processo com SIGTERM e gasta uma tentativa do
job ê¢â¬â êÂ© a seêÂ§êÂ£o [`cêÂ³digo 143`](#cêÂ³digo-143-nêÂ£o-êÂ©-erro-do-agente--êÂ©-restart). Quando
isso acontece, o cêÂ³digo novo **jêÂ¡ estêÂ¡ compilado**: sêÂ³ o restart fica pendente.

**Clone anterior a 2026-08-08:** o script detecta e explica. Naquela data o repo foi
partido e o pêÂºblico renasceu de um commit êÂ³rfêÂ£o ê¢â¬â quem clonou antes nêÂ£o tem ancestral
comum com o `origin`, e nenhum `git pull` traz o cêÂ³digo novo (o sintoma êÂ© "puxei e nêÂ£o
veio nada", com `start.sh` simplesmente ausente). O script imprime a receita de
migraêÂ§êÂ£o com os caminhos jêÂ¡ preenchidos, preservando `.env`, banco e arquivos nêÂ£o
rastreados. O histêÂ³rico velho continua em `linnoff88-dev/ARCKHÉccbotx` (privado).

### 10. Numa VPS: onde cada arquivo mora

O `.env` do bot vai na **raiz do clone**, e isso nêÂ£o êÂ© preferêÂªncia: `main()` lêÂª
`resolve(process.cwd(), '.env')` e a unidade systemd usa `WorkingDirectory` +
`EnvironmentFile` apontando para a mesma pasta. Clonou em outro lugar? Edite **as
duas** linhas do unit, para o mesmo diretêÂ³rio ê¢â¬â se divergirem, o systemd injeta um
`.env` e o `main()` lêÂª outro, e o sintoma êÂ© confuso.

Numa VPS rodando como `root`:

| arquivo | quem lêÂª | caminho |
|---|---|---|
| `.env` do bot (**config**) | `main()` + systemd | `/root/projetos/ARCKHÉccbot/.env` (`chmod 600`) |
| **cofre** (segredos de terceiros) | `HEYGEN_ENV_PATH`, `GROQ_ENV_PATH`, `IMG_ENV_PATH` | `/root/projetos/wifi/.env` (`chmod 600`) ê¢â¬â êÂ© o **default**, criado pelo `scripts/instalar.sh` |
| login do Claude | CLI `claude` | `/root/.claude/.credentials.json` (`chmod 600`) |
| perfil do HeyGen (rota `\| estudio`) | `HEYGEN_PERFIL_CHROME` | `/root/.cache/ARCKHÉccbot/perfil-heygen` |

Os repos de domêÂ­nio (`promoavatar`, `promoavatar3`) **nêÂ£o têÂªm `.env` nenhum**: eles
leem tudo do ambiente que o bot repassa aos scripts filhos.

**Fontes de material (`config/fontes.json`) ê¢â¬â registrado, ainda nêÂ£o ligado.** O
espelho do registry de destinos: destino responde "para onde vai o artefato",
fonte responde "de onde vem o material" (explicativo, trilha, b-roll). O domêÂ­nio
pede por NOME (`trilhas`), e quem sabe o caminho êÂ© o bot ê¢â¬â hoje o CTA do reel êÂ©
um caminho dentro do domêÂ­nio, que êÂ© o tipo de coisa que envelhece ao trocar de
mêÂ¡quina. Duas regras: **fonte êÂ© PASTA** e **a escolha do arquivo êÂ© EXPLêÂCITA**
(`lofi` ê¢â â `trilhas/lofi.mp3`); nome ambêÂ­guo êÂ© recusado, nunca sorteado ê¢â¬â sorteio
quebraria "mesmo pedido, mesmo resultado". O arquivo êÂ© **opcional**: ausente, o
registry fica vazio. `src/dominio/fontes.ts` estêÂ¡ pronto e testado, mas **nada o
consome ainda** ê¢â¬â ligar ao chat e ao `flow.json` êÂ© passo seguinte, e esse sim
muda comportamento.

**Dois arquivos, dois papêÂ©is** ê¢â¬â confundi-los custa tempo: o `.env` do clone êÂ©
CONFIG do bot (`BOT_TOKEN`, `ALLOWED_CHAT_IDS`, caminhos) e nêÂ£o pode sair de lêÂ¡;
o `wifi/.env` êÂ© o COFRE de segredo de terceiro (`HEYGEN_API_KEY`,
`GROQ_API_KEY`, `GOOGLE_API_KEY`, `AGNES_API_KEY`), um arquivo por mêÂ¡quina,
nunca versionado e nunca copiado por git. O `scripts/instalar.sh` cria o
esqueleto do cofre com `chmod 600` e avisa quais chaves estêÂ£o vazias ê¢â¬â preencher
êÂ© seu.

#### O `root` nêÂ£o êÂ© obrigatêÂ³rio ê¢â¬â e um usuêÂ¡rio de sistema êÂ© mais correto

Rodar como `root` êÂ© o caminho curto de VPS, e êÂ© o que o
`deploy/ARCKHÉccbot-sistema.service` traz hoje. NêÂ£o êÂ© o certo: o bot executa
agentes que rodam comandos, e nada nele precisa de privilêÂ©gio administrativo.
Num servidor que faêÂ§a mais coisa que este bot, crie um usuêÂ¡rio de sistema
dedicado:

```bash
sudo useradd --system --create-home --home-dir /srv/ARCKHÉccbot --shell /usr/sbin/nologin ARCKHÉbot
```

**O que muda quando o usuêÂ¡rio muda** ê¢â¬â tudo que êÂ© derivado do `$HOME`, e êÂ© aqui
que a migraêÂ§êÂ£o falha pela metade:

| item | valor com `root` | com um usuêÂ¡rio dedicado |
|---|---|---|
| cofre (`HEYGEN_ENV_PATH` default) | `/root/projetos/wifi/.env` | `<home>/projetos/wifi/.env` |
| login do Claude | `/root/.claude/` | `<home>/.claude/` ê¢â¬â **êÂ© por usuêÂ¡rio**, tem que ser refeito ou copiado com `chown` |
| binêÂ¡rio do Claude (`CLAUDE_BIN`) | `/root/.local/bin/claude` | o do novo `$HOME`, ou um caminho de sistema (`/usr/bin/claude`) |
| perfil do Chrome (`\| estudio`) | `/root/.cache/ARCKHÉccbot/perfil-heygen` | `<home>/.cache/ê¢â¬Â¦` ê¢â¬â a sessêÂ£o do HeyGen tambêÂ©m êÂ© por usuêÂ¡rio |
| clone, banco, `state/`, log | `/root/projetos/ARCKHÉccbot/` | onde vocêÂª clonar ê¢â¬â e o dono dos arquivos precisa ser o novo usuêÂ¡rio (`chown -R`) |
| `PROJETOS_DIR` | ê¢â¬â | **nêÂ£o muda**: o default êÂ© a pasta que contêÂ©m o clone, nêÂ£o o `$HOME` |

E no unit: ajuste `User=`, `Group=`, `WorkingDirectory` e `EnvironmentFile`
juntos. A pegadinha clêÂ¡ssica êÂ© o `%h`, que no escopo de sistema resolve para
`/root` **mesmo quando o serviêÂ§o roda como outro usuêÂ¡rio** ê¢â¬â por isso a unidade
de sistema usa caminho absoluto, nêÂ£o `%h`. Se o `$HOME` do serviêÂ§o nêÂ£o for o que
vocêÂª imagina, o sintoma êÂ© sempre o mesmo: o cofre "nêÂ£o existe" e a chave "sumiu".

Fazer essa migraêÂ§êÂ£o no meio de fluxo em voo perde trabalho: o `state/` e o banco
mudam de dono. Pare o serviêÂ§o, confira `/status`, migre, e sêÂ³ entêÂ£o religue.

**ServiêÂ§o na VPS: use o unit de SISTEMA.** A unidade de usuêÂ¡rio
(`deploy/ARCKHÉccbot.service`) pressupêÂµe sessêÂ£o e linger ê¢â¬â em servidor, o certo êÂ©
`deploy/ARCKHÉccbot-sistema.service`, que tem `User=`, caminhos absolutos e alvo
`multi-user.target`:

```bash
sudo cp deploy/ARCKHÉccbot-sistema.service /etc/systemd/system/ARCKHÉccbot.service
sudo systemctl daemon-reload && sudo systemctl enable --now ARCKHÉccbot
sudo systemctl stop|restart|status ARCKHÉccbot     # êÂ© isto que substitui um "stop.sh"
sudo journalctl -u ARCKHÉccbot -f
```

Ajuste `User=`, `WorkingDirectory` e `EnvironmentFile` antes ê¢â¬â no escopo de sistema,
`%h` resolve para `/root` mesmo quando o serviêÂ§o roda como outro usuêÂ¡rio, e essa êÂ© a
pegadinha clêÂ¡ssica de quem migra do unit de usuêÂ¡rio. Os dois units **nêÂ£o** podem
rodar juntos com o mesmo `BOT_TOKEN`.

HêÂ¡ um atalho, e ele êÂ© o que a convenêÂ§êÂ£o do cofre desaconselha: como o `.env` êÂ©
publicado no ambiente do processo (`exportarParaAmbiente`), dêÂ¡ para pêÂ´r
`GROQ_API_KEY` direto nele e pular o cofre. Funciona, ao custo de misturar
segredo com config num arquivo que o modo pareamento reescreve ê¢â¬â prefira o
cofre, e deixe o `.env` para configuraêÂ§êÂ£o.

**O que muda de mêÂ¡quina** (o resto do `.env` êÂ© igual): `BOT_TOKEN` ê¢â¬â use um bot
prêÂ³prio, senêÂ£o as duas instêÂ¢ncias disputam o `getUpdates` e cada uma pega metade das
mensagens; `ALLOWED_CHAT_IDS=0` para parear no primeiro `/ping`; `PUBLICO_URLS`, que
aqui sêÂ£o nomes da rede local e lêÂ¡ precisam do IP/domêÂ­nio da VPS; e
`HYPERFRAMES_BROWSER_PATH`, que aponta para um snap que a VPS provavelmente nêÂ£o tem
(apague a linha e o default volta a valer).

O login do Claude e o do HeyGen **nêÂ£o** exigem navegador na VPS ê¢â¬â os dois sêÂ£o
arquivo, e viajam por `scp`. O caso difêÂ­cil êÂ© sêÂ³ a rota `| estudio`, cuja sessêÂ£o
esbarra no Cloudflare por causa do IP; estêÂ¡ levantado em `doc/` (fora do git).

## ConfiguraêÂ§êÂ£o: o que sêÂ³ VOCêÅ  pode providenciar

Nada disto o bot resolve sozinho ê¢â¬â sêÂ£o segredos, contas e ativos que moram fora do
repo. A coluna da direita diz o que quebra se faltar, para vocêÂª nêÂ£o descobrir no meio
de um render.

| o quêÂª | onde | se faltar |
|---|---|---|
| **Token do Telegram** | `BOT_TOKEN` no `.env` (BotFather) | o boot falha na hora: `config: falta BOT_TOKEN` |
| **Allowlist de chat** | `ALLOWED_CHAT_IDS` no `.env` ê¢â¬â ou `0` para parear no primeiro `/ping` (passo 6) | vazio derruba o boot. Com o id errado o bot fica mudo: toda mensagem vira `rejeitada ê¢â¬â fora da allowlist` no log |
| **Login do Claude** | `claude auth status` ê¢â â `loggedIn: true` | o bot sobe e aceita comandos, mas **todo job de agente falha** ê¢â¬â êÂ© a falha mais confusa de diagnosticar, porque tudo *parece* certo |
| **BinêÂ¡rio do Claude** | `CLAUDE_BIN` (default `~/.local/bin/claude`) ê¢â¬â **caminho, nunca o PATH**: o systemd roda com o PATH mêÂ­nimo e `claude` cairia no `/usr/bin/claude` do sistema, que pode ser bem mais velho | o boot recusa subir se o caminho nêÂ£o existe. Com uma CLI antiga o sintoma êÂ© pior e mudo: o agente pede permissêÂ£o a cada `Write`, ninguêÂ©m responde, e a fase termina sem escrever arquivo nenhum (C#77 e C#78) |
| **CTA `cta-9x16.mp4`** | versionado nos dois repos de domêÂ­nio, em `cta/` (passo 3) | 2 testes falham, e nenhum reel fecha: a êÂºltima fase concatena o CTA no fim |
| **Perfil Chromium logado no HeyGen** | `HEYGEN_PERFIL_CHROME` (default `~/.cache/ARCKHÉccbot/perfil-heygen`) ê¢â¬â vocêÂª loga **uma vez, na mêÂ£o**, naquele perfil | a rota `\| estudio` falha. êâ° caminho, nêÂ£o segredo: os cookies moram dentro da pasta, fora do repo |
| **Tela para a rota `\| estudio`** | `DISPLAY` no serviêÂ§o (aqui `:99`, o Xvfb do `stack99.service`) | o HeyGen **barra navegador headless**: carrega a app logada e joga o modal de login por cima, e a fase acusa "a sessêÂ£o nêÂ£o estêÂ¡ logada neste perfil" com a credencial certa. Sem `DISPLAY` o script cai em headless ê¢â¬â que êÂ© o certo numa VPS sem Xvfb, e o errado aqui |
| **API key do HeyGen** | no arquivo apontado por `HEYGEN_ENV_PATH` (default `~/projetos/wifi/.env`, o cofre êÂºnico do ecossistema) ê¢â¬â qualquer arquivo com uma linha `HEYGEN_API_KEY=` serve; ver `.env.example` | as rotas `\| api` e `\| creditos` falham |
| **CLI do HeyGen** | binêÂ¡rio `heygen` no PATH, ou o caminho em `HEYGEN_CLI` | idem |
| **Servidor do link final** | `PUBLICO_DIR` (a pasta servida) + `PUBLICO_URLS` (as bases de URL) | o vêÂ­deo êÂ© produzido, mas a mensagem chega sem link para baixar. SêÂ£o **duas** URLs porque a mêÂ¡quina fica em duas redes ao mesmo tempo |
| **Repos de domêÂ­nio** | `promoavatar` e `promoavatar3` como irmêÂ£os (passo 2), mais `musicavideo`, `r7ex`, `rtex`, `rtexjp` e `explicavideos` para os comandos deles | os fluxos quebram na primeira fase |

Regra geral: **`.env` guarda caminho e id; segredo de terceiro mora no arquivo do
dono dele.** êâ° por isso que a key do HeyGen nêÂ£o foi copiada para cêÂ¡.

Numa mêÂ¡quina onde esse "arquivo do dono" nêÂ£o existe ê¢â¬â uma VPS, por exemplo ê¢â¬â o
recomendado continua sendo um arquivo sêÂ³ dela
(`~/.config/ARCKHÉccbot/heygen.env`, `chmod 600`) apontado pelo `HEYGEN_ENV_PATH`.
Se preferir juntar tudo, o `HEYGEN_ENV_PATH` pode apontar para o **prêÂ³prio `.env`**
do bot e a chave mora aqui: funciona sem mudar cêÂ³digo, ao custo de misturar segredo
com config. O `.env.example` traz as duas receitas.

## Uso no chat

### Comandos de serviêÂ§o

| comando | o que faz |
|---|---|
| `/ping` | verifica se o bot estêÂ¡ vivo |
| `/ajuda` (`/help`) | **o resumo** ê¢â¬â o bêÂ¡sico e como chegar no resto |
| `/ajuda tudo` | a lista COMPLETA de comandos (sinêÂ´nimos: `comandos`, `completa`, `all`) |
| `/ajuda <nome>` | a ajuda de UMA skill ou fluxo (`/ajuda promoavatar`) |
| `/skills` êÂ· `/fluxos` | os dois catêÂ¡logos |
| `/fila` | por fila: rodando, pendentes, idade, erro em 24h, retentados |
| `/espaco` | quanto disco cada êÂ¡rea ocupa (bot êâ skills), separadas |
| `/status` | os fluxos ABERTOS: a lista de uma linha (nêÂºmero êÂ· situaêÂ§êÂ£o êÂ· assunto) e depois o detalhe fase êâ alvo de cada um |
| `/completos` | os fluxos que terminaram, do mais novo para o mais velho |
| `/jobs` | a fila de jobs: o que estêÂ¡ rodando e o que terminou |
| `/status j13` êÂ· `/status A#9` | detalhe de um JOB ou de um FLUXO |
| `/cancelar j13` êÂ· `/cancelar A#9 [pêÂºblico]` | idem |
| `/refazer j13` êÂ· `/refazer A#9 [pêÂºblico]` | idem ê¢â¬â no fluxo, retoma da fase que falhou |
| `/furar j13` | pêÂµe um job pendente na frente |
| `/pronto [ref]` | "terminei minha parte" ê¢â¬â libera o portêÂ£o. SinêÂ´nimos: `/aprovar`, `/aprovado`, `/ok` |
| `/limpar <escopo>` | ver abaixo |

**A ajuda tem dois nêÂ­veis, e o curto êÂ© o padrêÂ£o.** A lista completa passa de 30
linhas com o catêÂ¡logo de skills junto ê¢â¬â uma tela inteira no celular para quem sêÂ³
queria liberar um portêÂ£o. `/ajuda` responde o bêÂ¡sico e ensina os dois caminhos para
o detalhe; `/ajuda tudo` continua entregando tudo.

**ReferêÂªncia de fluxo:** `A#9`, `a#9`, `A9` e `a9` sêÂ£o a mesma coisa. SêÂ³ nêÂºmero
(`13`) êÂ© sempre JOB. Na lista, job aparece como `j13 êÂ· A#9/jovens` ê¢â¬â o `j`
separa de id de fluxo, e o sufixo diz de quem o job êÂ©.

**`/pronto` sem referêÂªncia** libera o fluxo quando sêÂ³ um estêÂ¡ esperando. Com
vêÂ¡rios, ele lista quais. Com nenhum, diz isso.

**PontuaêÂ§êÂ£o no fim dos campos êÂ© aparada.** `| sombra.` e `| alvos=a,b;` valem ê¢â¬â
ponto no fim êÂ© hêÂ¡bito de quem escreve frase, nêÂ£o erro de uso. O ASSUNTO nêÂ£o êÂ©
aparado: a pontuaêÂ§êÂ£o dele êÂ© conteêÂºdo, e assunto que êÂ© pergunta ("isso êÂ© bom ou
ruim?") depende dela.

### Tirar um fluxo do `/status`

O painel mostra `rodando` e `falhou` ê¢â¬â os dois estados que ainda pedem algo de
vocêÂª. Um fluxo falhado que vocêÂª nêÂ£o vai retomar sai assim:

| quero | comando | o que acontece |
|---|---|---|
| sêÂ³ sumir da lista | `/cancelar A#9` | vira `cancelado`, que nêÂ£o aparece nem no `/status` nem no `/completos`. O fluxo continua existindo: `/status A#9` mostra tudo |
| apagar de vez | `/limpar A#9` | remove o fluxo e os artefatos do disco. Mostra o que vai apagar e sêÂ³ executa com `confirmar` |

`/cancelar` interrompe jobs pendentes e rodando ê¢â¬â num fluxo jêÂ¡ falhado nêÂ£o hêÂ¡
nenhum, entêÂ£o "0 job(s) interrompido(s)" êÂ© o certo, nêÂ£o um erro. E o que jêÂ¡ foi
criado FORA (render no estêÂºdio, arquivo entregue no canal) continua lêÂ¡: cancelar
êÂ© sobre o pipeline, nêÂ£o sobre o mundo.

### `cêÂ³digo 143` nêÂ£o êÂ© erro do agente ê¢â¬â êÂ© restart

`claude saiu com cêÂ³digo 143` significa `128 + 15` = **SIGTERM**: o processo foi
morto pelo desligamento do serviêÂ§o, no meio do trabalho. Quase sempre a causa êÂ©
um `systemctl --user restart ARCKHÉccbot` com job rodando.

O que acontece com o job depende de quantas tentativas sobraram: com tentativa
disponêÂ­vel ele êÂ© **requeued** e o boot seguinte o retoma sozinho; sem tentativa,
vira `failed`. Um render de reel leva 10ê¢â¬â15 min, entêÂ£o dois restarts seguidos
esgotam as duas tentativas do mesmo job ê¢â¬â foi assim que o `C#13/jovens-aut/reel`
morreu, com os dois restarts do dia 2026-08-01.

**Antes de reiniciar, confira a fila:**

```bash
sqlite3 ARCKHÉccbot.db \
  "select id,fila,tarefa,status,flow_ref from jobs where status in ('queued','running');"
```

Vazio ê¢â â reinicie êÂ  vontade. Com um render em voo ê¢â â espere, ou aceite gastar uma
tentativa dele. Depois êÂ© sêÂ³ `/refazer A#9 <alvo>`: SIGTERM nêÂ£o corrompe nada, o
trabalho sêÂ³ nêÂ£o terminou.

### Skills (uma etapa, sem estado)

```
<skill>: <entrada> [| campo]*
```

| exemplo | |
|---|---|
| `transcrever: https://ê¢â¬Â¦` | êÂ¡udio ê¢â â texto |
| `dublar: https://ê¢â¬Â¦ \| lives3` | e entrega no canal |
| `explicativo: <assunto> \| vertical` | vêÂ­deo explicativo 9:16 |
| `reel: /caminho/avatar.mp4 \| lives3` | reel empilhado |
| `historia: Era uma vezê¢â¬Â¦ \| nome=baloes` | conto ê¢â â filme narrado (Agnes, US$ 0) |
| `imagem: uma raposa ruiva na neve \| ratio=16:9` | imagem avulsa (Agnes, US$ 0) |

Campos genêÂ©ricos: `livesN` (destino) êÂ· `modelo=haiku` êÂ· `esforco=high`. Os
campos prêÂ³prios de cada skill saem em `/ajuda <skill>`.

### Fluxos (vêÂ¡rias fases, com estado)

**`/r7ex <tema>`** (0.24.11): reel viral r7ex de 7 etapas sem portêÂ£o humano. Ficha +
portêÂµes automêÂ¡ticos ê¢â â produêÂ§êÂ£o do r7ex (avatar, montagem, revisor) ê¢â â fila do canal.
Canal e "agora" saem do texto; o comando vale como OK do avatar. `/r7ex help` explica.

**`/rtex <tema>`** (0.26.12; antes era apelido do `/r7ex`): reel rtex (N peêÂ§as + pergunta de
opiniêÂ£o, avatar real do Nei) pelo repo `rtex`. Roteiro + checar + crêÂ­tico ê¢â â produêÂ§êÂ£o do rtex
(avatar no HeyGen, montagem, QA, revisor) ê¢â â fila do canal. O comando vale como OK do avatar.

**`/rtexjp <tema>`** (0.26.12): reel ilustrado azul-marinho pelo repo `rtexjp`, tudo local
(voz do Nei no chatterbox, avatar desenhado, sem HeyGen). Roteiro + print da prova + checar ê¢â â
produêÂ§êÂ£o do rtexjp (voz, render, QA de beleza, revisor) ê¢â â fila do canal.

**`/explicavideo <assunto>`** (0.25.11): explicavideo com o avatar do Nei, 16:9, 9:16
ou os dois, sem portêÂ£o humano. Ficha ê¢â â avatar no HeyGen ê¢â â visual v2 ê¢â â render e
publicaêÂ§êÂ£o no canal (link no ARCKHÉytbot, arquivo no v3). Formato e canal saem do
texto. `| portao` (vale tambêÂ©m no `/r7ex`) para para aprovar. `/explicavideo help` explica.

Todos os fluxos do catêÂ¡logo, com prefixo, fases e portêÂ£o: [`docs/fluxos.md`](docs/fluxos.md).

```
/promoavatar <assunto> [--alvo=jovens] [| legenda=nao] [| versao=N] [| de=<fase>] [| sombra]
```

| opêÂ§êÂ£o | padrêÂ£o | |
|---|---|---|
| `--alvo=x` (repetêÂ­vel) ou `\| alvos=a,b` | todos | sêÂ³ esses pêÂºblicos |
| `\| legenda=nao` | **ligada** | desliga a legenda do reel (uma palavra por vez, caixa alta, acento na palavra-chave) ê¢â¬â ver `promoavatar/docs/legenda.md` |
| `\| api` êÂ· `\| creditos` êÂ· `\| estudio` êÂ· `\| navega` | nenhuma | quem gera o avatar, e de que bolso sai. **SêÂ³ uma por fluxo.** Sem nenhuma, quem grava no estêÂºdio êÂ© vocêÂª. Ver [`docs/rotas-de-avatar.md`](docs/rotas-de-avatar.md) |
| `\| versao=N` | 1 | muda o `-vN` do têÂ­tulo do estêÂºdio |
| `\| de=<fase>` | ê¢â¬â | comeêÂ§a no meio (vocêÂª jêÂ¡ fez texto e/ou avatar) |
| `\| sombra` | ê¢â¬â | mostra o plano, nêÂ£o enfileira nada |
| `\| sem-portao` | ê¢â¬â | vai atêÂ© o fim sem parar para `/aprovar` ê¢â¬â **mas continua mandando no chat** o que cada fase declarou em `portao.mostrar` |

O `|` e o `--` convivem. **Campo escrito sem um dos dois êÂ© RECUSADO** ê¢â¬â nêÂ£o vira
assunto em silêÂªncio, que êÂ© como um fluxo jêÂ¡ nasceu com 12 pêÂºblicos por engano.

A ajuda completa de cada fluxo mora no repo de domêÂ­nio: `/promoavatar help`.

### Limpeza

```
/limpar A#8            artefato + avatares + publicados daquele fluxo
/limpar promoavatar    todos os fluxos daquele tipo
/limpar artefatos 14   êÂ¡rea do bot, por idade
/limpar tudo           artefatos + publicados dos fluxos conhecidos
```

**Dry-run por padrêÂ£o**: sem a palavra `confirmar` no fim, sêÂ³ mostra o que sairia
e quanto libera. O recorte por fluxo vem do `flow_ref` no banco, entêÂ£o limpar um
fluxo com outro rodando êÂ© seguro. E o bot sêÂ³ toca no que ELE publicou dentro de
`~/projetos/output` ê¢â¬â o resto êÂ© de outros projetos.

## Como entra um domêÂ­nio novo

Este êÂ© o teste do desenho: **domêÂ­nio novo nêÂ£o deve exigir linha de cêÂ³digo no bot.**

**Com script (rota A), em dois tempos.** `./scripts/gerar-manifesto.sh <url>` roda
onde hêÂ¡ um modelo: ele lêÂª o repo (inclusive o cêÂ³digo do script, que êÂ© onde estêÂ£o as
armadilhas), propêÂµe os parêÂ¢metros marcando o que foi **chute**, deixa vocêÂª editar, e
grava `config/integracoes/<nome>.json` + `prompts/<nome>.md` ê¢â¬â versionados, para a
instalaêÂ§êÂ£o ser igual em toda mêÂ¡quina. Roda **uma vez por repo**.

`./scripts/plugar-repo.sh <nome>` aplica um manifesto jêÂ¡
revisado de `config/integracoes/` ê¢â¬â clona o repo irmêÂ£o, confere binêÂ¡rios e chaves do
cofre, valida a entrada com o validador do BOOT antes de escrever, mostra o diff e
para; sêÂ³ grava com `--sim`, e `--desfazer` restaura. **Nenhum modelo no caminho**:
quem lêÂª o repo e decide fila, timeout e prompt êÂ© o `gerar-manifesto`, uma vez por
repo. Sem manifesto, ele recusa em vez de adivinhar.

E `./scripts/preparar-repo.sh ~/projetos/<repo>` faz o mesmo para um repo **seu**,
gravando o manifesto **dentro dele** (`integracao.json`): aêÂ­ qualquer instalaêÂ§êÂ£o do
bot o pluga sêÂ³ com o nome, sem adaptador local.

ê¢â â **Como os trêÂªs funcionam, campo a campo:**
[`docs/plugar-por-manifesto.md`](docs/plugar-por-manifesto.md).

> ê°Å¸âË **Exemplo completo, do clone ao primeiro job:**
> [**`docs/instalar-analisevideo.md`**](docs/instalar-analisevideo.md) ê¢â¬â plugar um repo
> externo ([`analisevideo`](https://github.com/linnoff88-dev/analisevideo)) pelas DUAS rotas,
> com os campos que cada validador cobra, a chave no cofre, e a tabela de sintoma ê¢â â causa
> quando o boot recusa subir. As duas seêÂ§êÂµes abaixo sêÂ£o o resumo; o documento êÂ© o passo a
> passo que alguêÂ©m segue na mêÂ£o numa VPS.

### Uma SKILL (uma etapa, sem estado)

**Sem agente, quando a skill sêÂ³ roda um comando.** Declare `comando` (e
`kind: "function"`) em vez de `prompt`, e quem executa êÂ© o bot ê¢â¬â mesma rêÂ©gua da
rota de fluxo: agente onde ele pensa, funêÂ§êÂ£o onde ele sêÂ³ digita. Foi o
`analisevideo`: pagava um modelo para montar uma linha de bash, e em 2026-08-21
o modelo mandou o script para segundo plano (o prompt proibia, em negrito),
encerrou o turno e o job morreu sem contrato, matando a anêÂ¡lise junto.

```json
{ "command": "analisevideo", "kind": "function", "repo": "analisevideo",
  "comando": "bash {{repo}}/analisevideo.sh analisa {{input}}",
  "artefato_exts": ["md", "json"], "aguarda_artefato": true }
```

Marcadores: `{{repo}}` e `{{input}}` (os dois obrigatêÂ³rios), `{{saida}}` e os
`campos` declarados ê¢â¬â todos aspados. Com `aguarda_artefato`, o bot dispara
destacado e vigia, entêÂ£o o trabalho sobrevive a restart. O que volta para o chat
êÂ© o ARTEFATO que o domêÂ­nio imprimiu na êÂºltima linha (conferido contra
`artefato_exts` e contra o disco); sem linha reconhecêÂ­vel, volta o recibo com a
saêÂ­da inteira ê¢â¬â trabalho feito nêÂ£o vira falha.

No manifesto, isso êÂ© uma linha: `"sem_agente": true`, e a `invocacao` que jêÂ¡
existia vira o comando.


Vale quando "rodar de novo do zero" êÂ© aceitêÂ¡vel. NêÂ£o guarda progresso, nêÂ£o tem `/status`
prêÂ³prio.

1. Escreva o prompt em `prompts/<nome>.md`. Use `{{input}}` (o que a pessoa pediu) e
   `{{saida}}` (onde gravar). A êÂºltima linha do agente tem que ser `RESULT: <caminho>`.
2. Acrescente a entrada em `config/skills.json`:

   ```jsonc
   { "command": "minhaskill", "fila": "texto", "kind": "agent",
     "prompt": "prompts/minhaskill.md", "artefato_exts": ["txt"],
     "max_tentativas": 2, "timeout_segundos": 3600,
     "aceita_destino": false,
     "campos": { "vertical": { "tipo": "bandeira", "padrao": "nêÂ£o" } },
     "descricao": "o que ela faz", "exemplo": "minhaskill: assunto" }
   ```

3. **Ajuda (opcional):** `prompts/minhaskill.help.md`. Sem ele, o bot deriva a ajuda do
   registro ê¢â¬â ver "Regra da documentaêÂ§êÂ£o" abaixo.
4. `npm test`. O registry êÂ© validado no boot: entrada invêÂ¡lida **derruba o serviêÂ§o**, e êÂ©
   assim de propêÂ³sito ê¢â¬â subir com um catêÂ¡logo que nêÂ£o entendemos êÂ© pior que nêÂ£o subir.

Campo declarado tem que ser usado no prompt, e variêÂ¡vel do prompt tem que ser declarada ê¢â¬â
hêÂ¡ teste para os dois lados.

### Um FLUXO (vêÂ¡rias fases, com estado)

Vale quando hêÂ¡ trabalho parcial que seria absurdo jogar fora. Ganha `/status`, `/refazer`
seletivo, retomada e definiêÂ§êÂ£o congelada.

1. Crie o repo de domêÂ­nio (`~/projetos/<nome>`) com `flow.json` (e `prompts/`, se alguma fase for de agente).
2. `flow.json`: `nome`, `prefixo` (o `P` de `P#16` ê¢â¬â êÂºnico por fluxo), `versao_def`,
   `alvos` (cada um com o que o domêÂ­nio precisar: `canal`, `gatilho`ê¢â¬Â¦) e `fases`.
   Cada fase: `id`, `escopo` (`fluxo` = um job para todos, `alvo` = um por alvo), `fila`,
   `kind`, `tarefa`, `max_tentativas`, e opcionalmente `prompt`, `comando`, `espera`
   (poll: `{intervalo, timeout}`), `entrega`, `portao` e `pausa_apos` (portêÂ£o humano
   ê¢â â `/aprovar`).
3. `tarefa` sêÂ³ pode ser: `cli.rodar`, `fluxo-agente`, `fluxo-navegador`,
   `heygen.baixar`, `heygen.gerar`, `heygen.gerar-creditos`, `heygen.estudio`,
   `reel.montar`, ou o `command` de uma skill do catêÂ¡logo. Nome fora disso êÂ©
   recusado na carga.

   **A rêÂ©gua: agente onde ele PENSA, funêÂ§êÂ£o onde ele sêÂ³ digita.** Fase que existe
   para montar uma linha de comando êÂ© `cli.rodar` (`kind: function`), com o
   comando declarado em `comando` ê¢â¬â e aêÂ­ o plug confere na instalaêÂ§êÂ£o que o
   script existe. Fase que escreve texto, decide ou navega continua sendo agente.
   O musicavideo nasceu com quatro fases de agente para rodar o prêÂ³prio CLI, e as
   quatro falharam na primeira execuêÂ§êÂ£o real: binêÂ¡rio inventado no prompt,
   contrato de saêÂ­da redefinido, render destacado morto pelo job.

   ```json
   { "id": "plano", "kind": "function", "tarefa": "cli.rodar",
     "comando": "bash {{repo}}/musicavideo.sh plano {{input}} --bruto",
     "pausa_apos": true, "portao": { "mostrar": ["{{artefato:plano}}"] } }
   ```

   Marcadores do `comando`: `{{repo}}` (obrigatêÂ³rio), `{{input}}`, `{{alvo}}`,
   `{{ref}}`, `{{saida}}` e `{{anterior:<campo>}}` ê¢â¬â este êÂºltimo lêÂª `campo: valor`
   do recibo da fase anterior, que êÂ© como um dado que sêÂ³ o domêÂ­nio sabe montar (um
   slug, por exemplo) viaja entre fases. Marcador fora dessa lista êÂ© recusado na
   carga; texto do usuêÂ¡rio entra sempre ASPADO.

4. **O portêÂ£o êÂ© do DOMêÂNIO** (opcional). `portao: { mostrar: [...] }` na fase com
   `pausa_apos` diz o que vai para o chat quando ela termina: texto vai inline,
   êÂ¡udio e imagem vêÂ£o como arquivo, vêÂ­deo vai como link publicado (mp4 de minutos
   passa dos 50 MB que o Telegram aceita). Sem declarar, vale o comportamento
   antigo ê¢â¬â os roteiros em `textos/<REF>/<alvo>.md`, e o artefato da fase como
   rede quando nêÂ£o hêÂ¡ roteiro nenhum.

   Molde terminado em `?` êÂ© OPCIONAL: nêÂ£o resolveu, segue calado. êâ° para material
   que êÂ s vezes existe ê¢â¬â o Suno entrega DUAS faixas, mas `--faixa-pronta` entrega
   uma, e a segunda nêÂ£o pode virar aviso de erro no fluxo em que ela legitimamente
   nêÂ£o existe.

   **Mostrar sem parar (0.24.11):** `portao.mostrar` numa fase SEM `pausa_apos`
   manda o material no chat e o fluxo segue ê¢â¬â êÂ© o `/r7ex`, que mostra o que
   entendeu do pedido e vai atêÂ© a fila sem `/aprovar`. `respostas` exige a pausa.
   Quem quiser aprovar mesmo assim manda `| portao` (0.25.11): a pausa volta em
   toda fase que declara `portao`, menos a êÂºltima.

4b. **RESPONDER ao portêÂ£o** (opcional). `portao.respostas` declara o que se pode
   dizer alêÂ©m de "sim": palavra ê¢â â comando do domêÂ­nio.

   ```json
   "portao": {
     "mostrar": ["{{artefato:clipe}}"],
     "respostas": {
       "reprova": "bash {{repo}}/x.sh reprova {{anterior:slug}} clipe {{resposta}}",
       "ritmo": { "comando": "bash {{repo}}/x.sh recorta {{anterior:slug}} --ritmo {{resposta}}",
                  "reabre": false }
     }
   }
   ```

   `clipe: MVD#97 reprova 4,17,23` roda o comando e a fase REABRE com o material
   novo ê¢â¬â o "refaz e me apresenta atêÂ© eu aprovar". `{{resposta}}` êÂ© o resto da
   linha, num argumento sêÂ³ e ASPADO: quem interpreta êÂ© o domêÂ­nio, como no
   `--bruto`. O bot nêÂ£o sabe o que "reprovar um clipe" significa, e nêÂ£o deve.

   `reabre: false` para o que NêÆO refaz nada ê¢â¬â escolher entre duas faixas jêÂ¡
   geradas êÂ© reapontar um arquivo, e reabrir ali regeraria material pago; aêÂ­ o
   portêÂ£o sêÂ³ reentrega o que mudou.

   Existe porque o portêÂ£o era de mêÂ£o êÂºnica: `/aprovar` liberava e nêÂ£o havia o
   contrêÂ¡rio. Corrigir uma capa custava `/cancelar` ê¢â¬â o fluxo inteiro. E
   `/refazer` nêÂ£o serve, porque sêÂ³ pega fase em `falhou`.
5. Acrescente em `config/fluxos.json`: `{ "command", "repo", "descricao", "exemplo" }`.
6. **Ajuda (opcional):** `HELP.md` na raiz do repo de domêÂ­nio.
7. Confira em SOMBRA antes de gastar qualquer coisa:
   `/<fluxo> <assunto> | sombra` imprime fase êâ alvo êâ fila êâ tarefa e **nêÂ£o enfileira nada**.

O domêÂ­nio diz para QUEM (canal por nome, `lives21`); o bot sabe ONDE (o caminho no disco).
Nunca ponha caminho no `flow.json`.

#### As seis rotas de avatar ê¢â â [`docs/rotas-de-avatar.md`](docs/rotas-de-avatar.md)

Quem gera o vêÂ­deo do avatar, e de que bolso sai, êÂ© escolha por fluxo: `| api`,
`| creditos`, `| estudio`, `| navega` ê¢â¬â ou nenhuma, e aêÂ­ quem grava no estêÂºdio êÂ©
vocêÂª. **SêÂ³ uma por fluxo**; pedir duas êÂ© recusado na criaêÂ§êÂ£o.

A decisêÂ£o nêÂ£o êÂ© trivial: o custo muda por **autenticaêÂ§êÂ£o**, nêÂ£o por parêÂ¢metro ê¢â¬â
chave de API debita da carteira em dêÂ³lar, OAuth debita crêÂ©ditos da assinatura. O
detalhe de cada rota, com custo medido e estado real de cada uma, estêÂ¡ no documento.

Resumo do estado (verificado em 2026-08-09): a rota **normal** estêÂ¡ em produêÂ§êÂ£o;
`| api`, `| creditos` e `| estudio` estêÂ£o implementadas mas **nunca rodaram dentro
de um fluxo**; `| navega` sêÂ³ existe no `promoavatar`, congelado.

### Regra da documentaêÂ§êÂ£o (verificada por teste)

**Todo domêÂ­nio que entra no catêÂ¡logo responde ajuda.** NêÂ£o por disciplina ê¢â¬â por construêÂ§êÂ£o:

1. quem entende do assunto escreve (`HELP.md` no fluxo, `<prompt>.help.md` na skill);
2. se nêÂ£o escreveu, a ajuda êÂ© **derivada do registro** ê¢â¬â fases, alvos, campos, prazos,
   prefixo. O derivado nêÂ£o pode divergir, porque sai da mesma fonte que o bot usa para
   executar;
3. `src/gateway/ajuda-dominio.test.ts` varre os dois catêÂ¡logos e **falha** se algum domêÂ­nio
   nêÂ£o responder ajuda utilizêÂ¡vel.

No chat: `/ajuda <nome>` para qualquer um, ou `/<fluxo> help`.

## Documentos

Este README responde a uma pergunta sêÂ³: **o que êÂ© o bot, como instalar, configurar e
usar.** Todo o resto mora em documento prêÂ³prio, linkado daqui. Se vocêÂª veio parar num
detalhe longo dentro deste arquivo, êÂ© bug de organizaêÂ§êÂ£o ê¢â¬â abra um issue ou mova.

**Os trêÂªs que continuam o README:**

- [`docs/rotas-de-avatar.md`](docs/rotas-de-avatar.md) ê¢â¬â as seis rotas, custo medido e
  o estado real de cada uma. Leia antes de escolher `| api`, `| creditos` ou `| estudio`.
- [`docs/pipeline-e-custo.md`](docs/pipeline-e-custo.md) ê¢â¬â por que a fase de reel deixou
  de ser agente, onde o custo de um fluxo realmente estêÂ¡, e por que a legenda êÂ© decidida
  no estêÂºdio.
- [`docs/arquitetura.md`](docs/arquitetura.md) ê¢â¬â boot, desligamento, filas, tarefas
  `function`, convenêÂ§êÂµes. Leitura de quem mexe no cêÂ³digo.
- [`docs/instalar-analisevideo.md`](docs/instalar-analisevideo.md) ê¢â¬â plugar um repo
  externo (o [`analisevideo`](https://github.com/linnoff88-dev/analisevideo)) no bot, êÂ  mêÂ£o,
  pelas duas rotas: skill de catêÂ¡logo e repo de domêÂ­nio. Serve de molde para qualquer
  outra integraêÂ§êÂ£o.
- [`docs/integrar-um-repo.md`](docs/integrar-um-repo.md) ê¢â¬â **por que o manifesto e o
  plugar existem**: o bot conhece a ficha do repo, nêÂ£o o cêÂ³digo; a metade cara (modelo,
  uma vez) e a barata (determinêÂ­stica, toda mêÂ¡quina); entrada, contrato de saêÂ­da,
  skill vs. fluxo, portêÂµes, e os modos de falha jêÂ¡ vividos
- [`docs/plugar-por-manifesto.md`](docs/plugar-por-manifesto.md) ê¢â¬â a versêÂ£o automêÂ¡tica
  do de cima (rota A): o par `gerar-manifesto` (uma vez, com modelo) + `plugar-repo`
  (determinêÂ­stico, em qualquer mêÂ¡quina), o esquema do manifesto e o que cada validaêÂ§êÂ£o
  evita.
- [`docs/plugar-fluxo.md`](docs/plugar-fluxo.md) ê¢â¬â o mesmo para a rota B (fluxo): o par
  `gerar-manifesto-fluxo` + `plugar-fluxo`, por que o manifesto de fluxo CARREGA a
  definiêÂ§êÂ£o (um fluxo nêÂ£o cabe do lado do bot), a regra de conflito que impede
  sobrescrever o repo de domêÂ­nio, e por que a ordem materializar ê¢â â registrar nêÂ£o êÂ©
  negociêÂ¡vel. Mais: **roteiro do teste na VPS**, tabela sintoma ê¢â â conserto, o que
  jêÂ¡ foi verificado e o que nêÂ£o, e os limites do desenho automêÂ¡tico (o modelo
  colapsa portêÂµes; `alvos` êÂ© sempre chute).

**Trocar o motor de agente** (o `claude` êÂ© o padrêÂ£o, nêÂ£o o êÂºnico):

- [`docs/motor-codex.md`](docs/motor-codex.md) ê¢â¬â rodar os jobs pela CLI da OpenAI
  (`codex exec`). Ligar nêÂ£o mexe em nada do que jêÂ¡ roda: `| motor=codex` num job,
  depois na skill, e sêÂ³ entêÂ£o no `.env`. Traz o que funciona e o que **nêÂ£o**
  funciona (as skills que dizem "Use a skill X" sêÂ£o de Claude Code e falham em
  silêÂªncio em qualquer outro motor).
- [`docs/motor-opencode.md`](docs/motor-opencode.md) ê¢â¬â o mesmo pela CLI aberta
  `opencode`, que fala com Anthropic, OpenAI, Groq, DeepSeek ou modelo local.
  **Runner ainda nêÂ£o verificado contra a CLI real** ê¢â¬â o documento traz o roteiro
  de verificaêÂ§êÂ£o e a tabela de sintoma ê¢â â conserto.

**DomêÂ­nios** (pêÂºblico, gatilho, canal, prompt, template ê¢â¬â nada disso êÂ© do bot):

- [`promoavatar3`](https://github.com/linnoff88-dev/promoavatar3) ê¢â¬â o domêÂ­nio **ativo**.
- [`promoavatar`](https://github.com/linnoff88-dev/promoavatar) ê¢â¬â **congelado** desde
  2026-08-06; mantido de pêÂ©, sem receber mudanêÂ§a de comportamento.
- [`musicavideo`](https://github.com/linnoff88-dev/musicavideo) ê¢â¬â `/musicavideo`: frase ê¢â â mêÂºsica, capa e clipe, com portêÂ£o em cada fase.
- [`r7ex`](https://github.com/linnoff88-dev/r7ex) ê¢â¬â `/r7ex`: reel viral 9:16 de 7 etapas, sem portêÂ£o humano.
- [`rtex`](https://github.com/linnoff88-dev/rtex) ê¢â¬â `/rtex`: reel 9:16 de N peêÂ§as com pergunta de opiniêÂ£o e avatar real, sem portêÂ£o humano.
- [`rtexjp`](https://github.com/linnoff88-dev/rtexjp) ê¢â¬â `/rtexjp`: reel ilustrado 9:16 azul-marinho, tudo local, sem portêÂ£o humano.
- [`explicavideos`](https://github.com/linnoff88-dev/explicavideos) ê¢â¬â `/explicavideo`: explicavideo com avatar em 16:9, 9:16 ou os dois, publicado no canal, sem portêÂ£o humano.
- Todos os fluxos, com prefixo, fases e portêÂ£o: [`docs/fluxos.md`](docs/fluxos.md).

**HistêÂ³rico e anêÂ¡lises:**

- **Comece por aqui se estêÂ¡ retomando o projeto:** `docs/HANDOFF.md`
- Avatar pela API (`| api`) e portêÂ£o opcional (`| sem-portao`): `docs/fase-avatar-via-api.md`
- **Custo, tempo e token por FASE (A#19ê¢â¬âA#29):** [`docs/custo-por-fase-a19-a29.md`](docs/custo-por-fase-a19-a29.md) ê¢â¬â êÂ© a mediêÂ§êÂ£o que motivou a fase de reel virar funêÂ§êÂ£o e a rota `| estudio`
- Rota `| navega` (o agente no estêÂºdio), que a `| estudio` substitui sem apagar: [`docs/rota-navega-avatar.md`](docs/rota-navega-avatar.md)
- **Conversas abertas (retomar):** `docs/conversas-abertas.md` ê¢â¬â layout/templates do reel, imagens, e o custo em tokens da fase de navegaêÂ§êÂ£o
- Arquitetura: `docs/superpowers/specs/2026-07-30-ARCKHÉccbot-design.md`
- Perfil de execuêÂ§êÂ£o (motor/modelo/esforêÂ§o): `docs/perfil-de-execucao.md`
- Planos: `docs/superpowers/plans/` (uma etapa por arquivo, 0 a 5 + promoclub, aposentado)
- Testes herdados do v1 e onde cada um foi parar: `docs/herdado-do-v1.md`
- CrêÂ­tica externa ao design (respondida na êÂ§13 do spec): `docs/analise_critica_ARCKHÉccbot_design.md`

AnêÂ¡lises abertas (o que ainda nêÂ£o foi decidido):

- **Sair do Telegram ê¢â¬â WhatsApp, e-mail ou chatbot:**
  [`docs/analise-canais-alem-do-telegram.md`](docs/analise-canais-alem-do-telegram.md).
  A costura do gateway jêÂ¡ existe; o que trava êÂ© `chat_id` ser `INTEGER`.
  RecomendaêÂ§êÂ£o: nêÂ£o trocar, acrescentar.
- **Imagem e link como material de um fluxo:**
  [`docs/analise-imagem-e-link-como-material.md`](docs/analise-imagem-e-link-como-material.md)

## Estrutura do cêÂ³digo

```
src/
  db/           abrir.ts (SQLite + WAL), migrations.ts, backup.ts
  fila/         types.ts (Job/Perfil/Fila/ContextoTarefa), store.ts (FilaSqlite),
                runner.ts (contrato Runner/Execucao), runner-claude.ts (motor claude),
                worker.ts (stepper: passo/bater/drenar/abortar)
    tarefas/    catêÂ¡logo FECHADO de tarefas `function`: http.ts (http.get), ffmpeg.ts
                (ffmpeg.thumb), index.ts (criarTarefas)
  dominio/      perfil.ts (resolverPerfil ê¢â¬â motor/modelo/esforêÂ§o; sem chamador em
                produêÂ§êÂ£o nesta etapa, entra na etapa 2 com kind=agent)
  gateway/      telegram.ts (adaptador grammy + allowlist + corte de mensagem),
                comandos.ts (parse/executa comandos, puro, sem grammy),
                notificar.ts (job terminado -> mensagem no chat)
  config.ts     carregarConfig ê¢â¬â lêÂª e valida o ambiente
  integracao/   testes que legitimamente cruzam camadas
  arquitetura.test.ts   verifica as fronteiras entre camadas (agora com gateway/)
  index.ts      boot, laêÂ§o, agendamento e desligamento ê¢â¬â o miolo do processo
```

## Desenvolvimento

```bash
npm install
npm test           # vitest run
npm run typecheck  # tsc --noEmit
npm run build      # tsc -> dist/index.js (dist/ êÂ© o outDir do tsconfig, rootDir=src)
```

Em produêÂ§êÂ£o: `node dist/index.js` com o `.env` no `WorkingDirectory` (ver `deploy/ARCKHÉccbot.service`).

### `.env`

VariêÂ¡veis lidas por `carregarConfig` (`src/config.ts`) ê¢â¬â as quatro primeiras sêÂ£o **obrigatêÂ³rias**;
sem uma delas o boot falha alto e cedo, antes de subir qualquer worker:

| variêÂ¡vel | obrigatêÂ³ria | default | para quêÂª |
|---|---|---|---|
| `BOT_TOKEN` | sim | ê¢â¬â | token do bot no Telegram (nunca commitar o valor real) |
| `QUEUE_DB` | sim | ê¢â¬â | caminho do arquivo SQLite da fila |
| `STATE_DIR` | sim | ê¢â¬â | raiz de estado do processo; `STATE_DIR/midia` vira a raiz de mêÂ­dia (ver `ffmpeg.thumb` abaixo) |
| `LOG_FILE` | sim | ê¢â¬â | arquivo onde `main()` tambêÂ©m grava cada linha de log (alêÂ©m de stderr) |
| `ALLOWED_CHAT_IDS` | sim | ê¢â¬â | lista de chat ids separados por vêÂ­rgula; a allowlist do gateway |
| `MOTOR_PADRAO` | nêÂ£o | `claude` | fallback de motor pro perfil de execuêÂ§êÂ£o (etapa 2) |
| `MODELO_PADRAO` | nêÂ£o | `sonnet` | idem, modelo |
| `ESFORCO_PADRAO` | nêÂ£o | `low` | idem, esforêÂ§o |
| `HEYGEN_PERFIL_CHROME` | nêÂ£o | `~/.cache/ARCKHÉccbot/perfil-heygen` | perfil de Chromium **jêÂ¡ logado no HeyGen**, usado pela rota `\| estudio`. Caminho, nêÂ£o segredo ê¢â¬â os cookies moram lêÂ¡ dentro, fora do repo |

`.env` fica fora do git, modo 600. O parser (`lerEnv` em `src/index.ts`) êÂ© minimalista de
propêÂ³sito (`CHAVE=valor`, `#` comenta, aspas opcionais) ê¢â¬â nêÂ£o êÂ© `dotenv`, êÂ© o suficiente pro boot.
O ambiente real do processo (systemd `EnvironmentFile`, ou override manual) sempre vence o que estêÂ¡
escrito no arquivo quando os dois definem a mesma chave.

**O `.env` tambêÂ©m êÂ© publicado no ambiente do processo** (`exportarParaAmbiente`, chamado
por `main()`), e nêÂ£o sêÂ³ lido para o `Config`. Isso existe porque os scripts das fases
herdam o ambiente do bot (o `spawn` de `reel.ts` nêÂ£o passa `env:`), e sem essa publicaêÂ§êÂ£o
o bot ficava assimêÂ©trico: sob systemd o `EnvironmentFile` jêÂ¡ resolvia, mas pelo `./start.sh`
os filhos nêÂ£o viam nada. Estas **nêÂ£o** sêÂ£o lidas por `carregarConfig` ê¢â¬â sêÂ³ repassadas:

| variêÂ¡vel | default | quem usa |
|---|---|---|
| `ARCKHÉIMG_HOST` | `http://localhost:8000` | `gen-imagem.py` (imagens do reel). Numa VPS, têÂºnel para a GPU de casa: `ssh -R 8000:localhost:8000 <vps>` |
| `ARCKHÉIMG_MODEL` | `flux2-klein` | idem |
| `IMG_PROVEDOR` | `ARCKHÉimg` | quem gera a imagem: `ARCKHÉimg` (GPU local, **seed respeitado**) ou `agnes` (API, US$ 0, **sem seed** ê¢â¬â o determinismo do reel cai). `kie`/`fal` recusam: nêÂ£o implementados |
| `IMG_ENV_PATH` | ê¢â¬â | arquivo com a chave do provedor (ex.: `AGNES_API_KEY=`). Alternativa: a variêÂ¡vel direto no ambiente |
| `GROQ_ENV_PATH` | `~/projetos/wifi/.env` | `transcribe-groq.sh`. Alternativa: `GROQ_API_KEY` direto no ambiente, que tem precedêÂªncia |
| `HEYGEN_API_KEY` | ê¢â¬â | sêÂ³ se `HEYGEN_ENV_PATH` apontar para o prêÂ³prio `.env` (ver `.env.example`) |

## Arquitetura em operaêÂ§êÂ£o ê¢â â [`docs/arquitetura.md`](docs/arquitetura.md)

Boot (a ordem importa e nêÂ£o êÂ© arbitrêÂ¡ria), o que `drenar()` garante no desligamento
e o que nêÂ£o garante, filas e concorrêÂªncia, as tarefas `function`, convenêÂ§êÂµes do
cêÂ³digo e por que o `Worker` êÂ© um stepper e nêÂ£o um serviêÂ§o.

êâ° leitura de quem vai mexer no cêÂ³digo. Para instalar, configurar e usar, o que estêÂ¡
acima basta.

---

<div align="center">
  <img src="capa/logo.svg" alt="ARCKHÉ AI" height="32" />
  <p><strong>ARCKHÉ AI</strong></p>
</div>