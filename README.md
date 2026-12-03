[![arckhe-inemaccbot — ARCKHÉ AI](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-inemaccbot/)

# inemaccbot

**ðŸ‡§ðŸ‡· [PortuguÃªs](README.md) Â· ðŸ‡ºðŸ‡¸ [English](README.en.md) Â· ðŸ‡ªðŸ‡¸ [EspaÃ±ol](README.es.md)**

Gateway Telegram + fila durÃ¡vel. Sucessor do `inemaccvbot`.

## ðŸ“– Guia de uso

Guia completo (landing + passo a passo): **https://linnoff88-dev.github.io/arckhe-inemaccbot/guia/**

Mapa da arquitetura (diagramas do bot, do `promoavatar` e do `promoavatar3`, os arquivos de
configuraÃ§Ã£o e onde alterar cada coisa): **https://linnoff88-dev.github.io/arckhe-inemaccbot/guia/arquitetura.html**

**Estado: etapas 0 a 5 concluÃ­das, mais os fluxos de domÃ­nio.** A fila Ã© durÃ¡vel (SQLite em
WAL, lease com heartbeat, drain, claim atÃ´mico), o gateway fala com o Telegram, as skills
rodam como agente (`transcrever`, `dublar`, `explicativo`, `curso`, `demo`, `reel`,
`reellinnoff88-dev`), e o motor de fluxos executa pipelines com estado por fase e alvo,
definiÃ§Ã£o congelada, portÃ£o humano e retomada. O v1 (`inemaccvbot`, `mkivideos`,
`mkitexto`) estÃ¡ desligado.

O que **nÃ£o** existe de propÃ³sito: barreira entre fases, preempÃ§Ã£o de job, teto global de
agentes, multiusuÃ¡rio. Ver Â§11 do spec â€” cada item com o gatilho para reconsiderar.

**Vai plugar um domÃ­nio/skill novo no bot?** Comece pelo **porquÃª** â€”
[`docs/integrar-um-repo.md`](docs/integrar-um-repo.md): por que o bot conhece a
FICHA do repo e nÃ£o o cÃ³digo dele, por que os scripts sÃ£o um par (um caro com
modelo, um barato determinÃ­stico), como entrada, saÃ­da e portÃµes funcionam, e a
tabela de modos de falha que jÃ¡ morderam. Depois, cada rota tem o seu par de
scripts, e ambas tÃªm o passo a passo manual como leitura de fundo:

- **Skill** (um comando, um artefato) â†’ [`docs/plugar-por-manifesto.md`](docs/plugar-por-manifesto.md)
  â€” `gerar-manifesto` uma vez, `plugar-repo` em cada mÃ¡quina.
- **Fluxo** (fases com estado e portÃ£o) â†’ [`docs/plugar-fluxo.md`](docs/plugar-fluxo.md)
  â€” `gerar-manifesto-fluxo` uma vez, `plugar-fluxo` em cada mÃ¡quina. O manifesto
  carrega a definiÃ§Ã£o e a materializa no repo de domÃ­nio, **sem sobrescrever** o
  que jÃ¡ estiver lÃ¡. Traz o roteiro do teste na VPS, os limites conhecidos e o
  estado da verificaÃ§Ã£o. **Novo em 0.6.x, ainda sem uso em produÃ§Ã£o.**
- **Ã€ mÃ£o, com um exemplo real** â†’ [`docs/instalar-analisevideo.md`](docs/instalar-analisevideo.md)
  â€” as duas rotas, passo a passo. Ã‰ o que explica o que os scripts automatizam.

## InstalaÃ§Ã£o (passo a passo)

Do zero atÃ© `/ping` respondendo no Telegram. Testado no Ubuntu com Node v24.

**Atalho:** `./scripts/instalar.sh` faz os passos 1 a 7 e para no que exige vocÃª
(token, login do Claude, CTA, login do HeyGen), listando cada pendÃªncia com o que
quebra sem ela. `--checar` nÃ£o muda nada, sÃ³ diz o que falta; `--sem-chromium` pula o
download de ~400 MB. Rodar de novo Ã© seguro. Os passos abaixo sÃ£o o que ele faz â€” leia
se quiser entender ou fazer na mÃ£o.

### 0. PrÃ©-requisitos

| o quÃª | para quÃª | sem isso |
|---|---|---|
| **Node 22+** (`node -v`) | o processo | nÃ£o sobe. O Ubuntu 24.04 traz o 18 â€” use o repositÃ³rio NodeSource 22.x |
| **`claude` no PATH, e LOGADO** | motor padrÃ£o dos jobs de agente (`src/fila/runner-claude.ts`) | o bot sobe, mas todo job de agente falha. Instalado â‰  autenticado: confira com `claude auth status` (espere `"loggedIn":true`) |
| **`ffmpeg`** | tarefa `ffmpeg.thumb` e o Ã¡udio/vÃ­deo das skills | thumbnail e render falham |
| **`python3` + `bash`** | a fase de reel dispara o `montar-reel.py` destacado | a fase `reel.montar` falha |
| **Chromium do Playwright** | `scripts/heygen-estudio.mjs` (`chromium.launchPersistentContext`) | a rota `\| estudio` falha. `npx playwright install chromium` â€” a versÃ£o do Playwright estÃ¡ travada no `package.json` |
| **`sqlite3` (CLI)** | opcional â€” inspecionar a fila na mÃ£o (`select ... from jobs`) | sÃ³ perde o diagnÃ³stico manual |

O banco em si Ã© o `better-sqlite3` (compila no `npm install`), nÃ£o a CLI.

O `claude` Ã© o motor **padrÃ£o**, nÃ£o o Ãºnico: `codex` e `opencode` jÃ¡ vÃªm
registrados como alternativas e se ligam por job (`| motor=codex`), por skill ou
pelo `.env` â€” ver [`docs/motor-codex.md`](docs/motor-codex.md) e
[`docs/motor-opencode.md`](docs/motor-opencode.md). BinÃ¡rio de motor alternativo
ausente **nÃ£o** derruba o boot; sÃ³ falha quem pedir por ele.

**Playwright em SO recÃ©m-lanÃ§ado (ex.: Ubuntu 26.04):** nÃ£o use `--with-deps`. A lista
de pacotes dele Ã© por versÃ£o de SO, e num SO novo demais ele falha na largada â€” foi o
que travou a instalaÃ§Ã£o numa VPS 26.04. Baixe sÃ³ o browser (`npx playwright install
chromium`); se o Chromium nÃ£o subir por falta de biblioteca, tente `npx playwright
install-deps`, sabendo que ele tambÃ©m pode nÃ£o ter receita para o seu SO. Nesse caso o
pin `playwright@1.57.0` Ã© velho demais para a mÃ¡quina e o caminho Ã© subir a versÃ£o â€”
com teste da rota `| estudio`, porque ela automatiza uma UI e depende de timing.
Nada disso afeta o resto do bot: sem Chromium, sÃ³ a rota `| estudio` fica fora.

### 1. Clonar e instalar

```bash
git clone git@github.com:linnoff88-dev/inemaccbot.git ~/projetos/inemaccbot
cd ~/projetos/inemaccbot
npm ci            # `ci`, nÃ£o `install`: instalaÃ§Ã£o reproduzÃ­vel pelo lockfile
```

**Ainda nÃ£o rode `npm test`.** A suÃ­te sÃ³ fecha depois do passo 2 â€” sem os repos de
domÃ­nio, dezenas de testes falham por `flow.json` ausente.

Se `npm run build` disser `tsc: not found`, o `npm ci` pulou as devDependencies (Ã© o que
`NODE_ENV=production` faz sozinho, comum em servidor). RefaÃ§a com
`NODE_ENV=development npm ci --include=dev`. O aviso do `npm audit` Ã© ruÃ­do de
transitivas: **nÃ£o** rode `audit fix --force`, ele desfaz o pin do Playwright.

### 2. Repos de domÃ­nio (irmÃ£os, nÃ£o submÃ³dulos)

`config/fluxos.json` declara os repos que os fluxos carregam de `PROJETOS_DIR`
(default: **a pasta que contÃ©m este clone** â€” os repos de domÃ­nio sÃ£o irmÃ£os do
inemaccbot, entÃ£o quem clonou tudo lado a lado nÃ£o precisa declarar a variÃ¡vel,
esteja isso em `~/projetos`, `/root/projetos` ou `/opt`). Eles NÃƒO vÃªm no clone
e nÃ£o sÃ£o submÃ³dulos â€” clone os dois como irmÃ£os deste diretÃ³rio:

```bash
cd ..   # a pasta que contÃ©m o inemaccbot
git clone https://github.com/linnoff88-dev/arckhe-promoavatar.git
git clone https://github.com/linnoff88-dev/arckhe-promoavatar3.git
# os outros fluxos do catÃ¡logo (sÃ³ se for usar o comando deles)
git clone https://github.com/linnoff88-dev/arckhe-musicavideo.git
git clone https://github.com/linnoff88-dev/arckhe-r7ex.git
git clone https://github.com/linnoff88-dev/arckhe-rtex.git
git clone https://github.com/linnoff88-dev/arckhe-rtexjp.git
git clone https://github.com/linnoff88-dev/arckhe-explicavideos.git
```

Sem eles o boot sobe, mas dezenas de testes falham e `/promoavatar` e `/promoavatar3`
quebram na primeira fase.

### 3. O CTA (jÃ¡ vem no clone desde 2026-08-08)

`promoavatar` e `promoavatar3` exigem `cta/cta-9x16.mp4`. Ele era ativo externo â€” os
dois repos ignoram `*.mp4` e o arquivo nÃ£o vinha no clone, o que fazia **2 testes
falharem** numa mÃ¡quina nova. Agora estÃ¡ versionado nos dois, por uma exceÃ§Ã£o explÃ­cita
no `.gitignore` deles (`!cta/*.mp4`): sÃ£o 60 KB e o arquivo nÃ£o Ã© regenerÃ¡vel.

```text
~/projetos/promoavatar/cta/cta-9x16.mp4
~/projetos/promoavatar3/cta/cta-9x16.mp4
```

**Nada a fazer neste passo** â€” sÃ³ confira que os dois caminhos existem depois do passo 2.
Se estiverem faltando, seu clone Ã© anterior Ã  mudanÃ§a: `git pull` em cada repo.

Formato esperado: 1080x1920, H.264/`yuv420p`/30 fps, AAC 48 kHz estÃ©reo â€” o pipeline
concatena sem reencodar quando os parÃ¢metros batem.

### 4. Testar e compilar

```bash
cd ~/projetos/inemaccbot
npm test           # agora sim: 788/788
npm run build      # gera dist/index.js â€” o unit systemd roda daÃ­, nÃ£o do src/
```

### 5. Criar o bot no Telegram

Fale com o [@BotFather](https://t.me/BotFather) â†’ `/newbot` â†’ ele devolve o token.
Esse valor Ã© o `BOT_TOKEN` do passo 6 â€” **nunca commite o arquivo que o contÃ©m** (ver Â§`.env`).

### 6. Escrever o `.env`

```bash
cp .env.example .env
chmod 600 .env
```

Preencha as cinco obrigatÃ³rias (tabela completa em [`.env`](#env)) e troque `/CAMINHO/PARA`
pelos caminhos reais. As opcionais tÃªm default derivado do `$HOME` â€” a linha pode sair fora.

#### Como descobrir o chat id do Telegram (vocÃª nÃ£o precisa saber de antemÃ£o)

Deixe `ALLOWED_CHAT_IDS=0` no `.env`. Isso Ã© o **modo pareamento**: o bot ainda nÃ£o
tem dono. Suba (passo 7), abra o seu bot no Telegram e mande `/ping`.

O primeiro `/ping` que chegar cadastra aquele chat como dono: o bot responde
confirmando com o id, grava esse id em `ALLOWED_CHAT_IDS` no `.env` (sÃ³ essa linha
muda â€” comentÃ¡rios e o resto do arquivo ficam intactos) e **fecha a porta**. O
segundo chat que tentar jÃ¡ Ã© rejeitado em silÃªncio.

O cadastro vale na hora, sem reiniciar: a prÃ³xima mensagem desse chat jÃ¡ roda
comando normalmente.

**O que isso significa, dito claramente:** enquanto a allowlist for `0`, quem mandar
`/ping` primeiro leva o bot. Se o token vazou, ou se alguÃ©m sabe o @nome do bot,
pareie antes de deixar rodando. SÃ³ `/ping` em texto pareia â€” anexo, foto e qualquer
outra mensagem, nÃ£o.

**Trocar de dono:** ponha `ALLOWED_CHAT_IDS=0` de volta no `.env`, reinicie
(`systemctl --user restart inemaccbot`) e mande `/ping` do chat novo. Para autorizar
mais de um chat, edite a lista Ã  mÃ£o: `ALLOWED_CHAT_IDS=111,222`.

Deixar `ALLOWED_CHAT_IDS` **vazio** nÃ£o Ã© pareamento â€” Ã© erro de boot, de propÃ³sito:
a allowlist Ã© a Ãºnica barreira entre o bot e o Telegram inteiro, e configuraÃ§Ã£o
invÃ¡lida tem que derrubar o serviÃ§o na largada, nÃ£o virar porta aberta.

### 7. Subir â€” primeiro na mÃ£o, depois como serviÃ§o

Na mÃ£o, pra ver o boot falhar alto se algo estiver errado:

```bash
./start.sh       # log na tela; Ctrl-C encerra pelo caminho normal (SIGINT â†’ drenar)
```

O `start.sh` recompila se o `dist/` estiver mais velho que o `src/`, e **recusa subir
se o serviÃ§o systemd jÃ¡ estiver rodando**: dois processos no mesmo `BOT_TOKEN`
disputam o `getUpdates` e o bot passa a perder mensagens alternadamente â€” sintoma
caro de diagnosticar. Para ignorar a recusa: `./start.sh --forcar`.

Boot saudÃ¡vel imprime a linha de recuperaÃ§Ã£o de leases
(`boot: recuperaÃ§Ã£o de leases â€” requeued=N failed=M`). Erro de config ou migration
derruba o processo ali mesmo, de propÃ³sito â€” leia a mensagem antes de mexer em outra coisa.

Como serviÃ§o de **usuÃ¡rio** (nÃ£o de sistema â€” a unidade nÃ£o tem `User=` e o alvo Ã©
`default.target`):

```bash
mkdir -p ~/.config/systemd/user
cp deploy/inemaccbot.service ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now inemaccbot
loginctl enable-linger "$USER"   # o serviÃ§o sobrevive ao logout / sobe no boot
```

Os caminhos do unit usam `%h/projetos/inemaccbot` â€” se clonou em outro lugar, edite
`WorkingDirectory`, `EnvironmentFile` e o `WantedBy` **nÃ£o**.

### 8. Verificar

```bash
systemctl --user status inemaccbot   # active (running)
tail -f "$(grep ^LOG_FILE .env | cut -d= -f2)"
```

No chat: `/ping` responde, `/ajuda` lista os comandos, `/fila` mostra as filas vazias.
Se `/ping` nÃ£o responde mas o serviÃ§o estÃ¡ `active`, Ã© allowlist â€” volte ao passo 6.

### 9. Atualizar depois

```bash
./atualizar.sh                 # bot + domÃ­nios, compila e reinicia
./atualizar.sh --sem-restart   # atualiza e compila, sem tocar no serviÃ§o
./atualizar.sh --agora         # reinicia mesmo com job rodando (vocÃª assume)
./atualizar.sh --sem-dominios  # sÃ³ o bot
```

**Ele atualiza os repos de domÃ­nio tambÃ©m** â€” e isso nÃ£o Ã© conveniÃªncia: o domÃ­nio
carrega `flow.json`, prompts, templates e o motor do reel. Bot novo com domÃ­nio
velho roda prompt antigo e produz vÃ­deo errado, **sem erro nenhum no boot**. A lista
sai de `config/fluxos.json`, a mesma fonte que o bot lÃª. DomÃ­nio com mudanÃ§a local Ã©
**pulado**, nunca stashado: ali dentro moram os textos gerados pelos fluxos.

Ele faz o que a atualizaÃ§Ã£o na mÃ£o exigia lembrar, e nesta ordem: guarda ediÃ§Ãµes
locais **deste repo** com `stash` (inclusive ediÃ§Ãµes no prÃ³prio `atualizar.sh` â€” se
sumirem, estÃ£o em `git stash list`), `git pull --ff-only`, `npm ci` **forÃ§ando `NODE_ENV=development`**
(senÃ£o as devDeps somem e o build morre em `tsc: not found`), `npm run build`, e sÃ³
entÃ£o reinicia â€” **detectando** se a unidade Ã© de usuÃ¡rio ou de sistema, em vez de
assumir.

**A consulta de job em voo nÃ£o Ã© opcional, e por isso ela virou uma recusa.**
Reiniciar com render rodando mata o processo com SIGTERM e gasta uma tentativa do
job â€” Ã© a seÃ§Ã£o [`cÃ³digo 143`](#cÃ³digo-143-nÃ£o-Ã©-erro-do-agente--Ã©-restart). Quando
isso acontece, o cÃ³digo novo **jÃ¡ estÃ¡ compilado**: sÃ³ o restart fica pendente.

**Clone anterior a 2026-08-08:** o script detecta e explica. Naquela data o repo foi
partido e o pÃºblico renasceu de um commit Ã³rfÃ£o â€” quem clonou antes nÃ£o tem ancestral
comum com o `origin`, e nenhum `git pull` traz o cÃ³digo novo (o sintoma Ã© "puxei e nÃ£o
veio nada", com `start.sh` simplesmente ausente). O script imprime a receita de
migraÃ§Ã£o com os caminhos jÃ¡ preenchidos, preservando `.env`, banco e arquivos nÃ£o
rastreados. O histÃ³rico velho continua em `linnoff88-dev/inemaccbotx` (privado).

### 10. Numa VPS: onde cada arquivo mora

O `.env` do bot vai na **raiz do clone**, e isso nÃ£o Ã© preferÃªncia: `main()` lÃª
`resolve(process.cwd(), '.env')` e a unidade systemd usa `WorkingDirectory` +
`EnvironmentFile` apontando para a mesma pasta. Clonou em outro lugar? Edite **as
duas** linhas do unit, para o mesmo diretÃ³rio â€” se divergirem, o systemd injeta um
`.env` e o `main()` lÃª outro, e o sintoma Ã© confuso.

Numa VPS rodando como `root`:

| arquivo | quem lÃª | caminho |
|---|---|---|
| `.env` do bot (**config**) | `main()` + systemd | `/root/projetos/inemaccbot/.env` (`chmod 600`) |
| **cofre** (segredos de terceiros) | `HEYGEN_ENV_PATH`, `GROQ_ENV_PATH`, `IMG_ENV_PATH` | `/root/projetos/wifi/.env` (`chmod 600`) â€” Ã© o **default**, criado pelo `scripts/instalar.sh` |
| login do Claude | CLI `claude` | `/root/.claude/.credentials.json` (`chmod 600`) |
| perfil do HeyGen (rota `\| estudio`) | `HEYGEN_PERFIL_CHROME` | `/root/.cache/inemaccbot/perfil-heygen` |

Os repos de domÃ­nio (`promoavatar`, `promoavatar3`) **nÃ£o tÃªm `.env` nenhum**: eles
leem tudo do ambiente que o bot repassa aos scripts filhos.

**Fontes de material (`config/fontes.json`) â€” registrado, ainda nÃ£o ligado.** O
espelho do registry de destinos: destino responde "para onde vai o artefato",
fonte responde "de onde vem o material" (explicativo, trilha, b-roll). O domÃ­nio
pede por NOME (`trilhas`), e quem sabe o caminho Ã© o bot â€” hoje o CTA do reel Ã©
um caminho dentro do domÃ­nio, que Ã© o tipo de coisa que envelhece ao trocar de
mÃ¡quina. Duas regras: **fonte Ã© PASTA** e **a escolha do arquivo Ã© EXPLÃCITA**
(`lofi` â†’ `trilhas/lofi.mp3`); nome ambÃ­guo Ã© recusado, nunca sorteado â€” sorteio
quebraria "mesmo pedido, mesmo resultado". O arquivo Ã© **opcional**: ausente, o
registry fica vazio. `src/dominio/fontes.ts` estÃ¡ pronto e testado, mas **nada o
consome ainda** â€” ligar ao chat e ao `flow.json` Ã© passo seguinte, e esse sim
muda comportamento.

**Dois arquivos, dois papÃ©is** â€” confundi-los custa tempo: o `.env` do clone Ã©
CONFIG do bot (`BOT_TOKEN`, `ALLOWED_CHAT_IDS`, caminhos) e nÃ£o pode sair de lÃ¡;
o `wifi/.env` Ã© o COFRE de segredo de terceiro (`HEYGEN_API_KEY`,
`GROQ_API_KEY`, `GOOGLE_API_KEY`, `AGNES_API_KEY`), um arquivo por mÃ¡quina,
nunca versionado e nunca copiado por git. O `scripts/instalar.sh` cria o
esqueleto do cofre com `chmod 600` e avisa quais chaves estÃ£o vazias â€” preencher
Ã© seu.

#### O `root` nÃ£o Ã© obrigatÃ³rio â€” e um usuÃ¡rio de sistema Ã© mais correto

Rodar como `root` Ã© o caminho curto de VPS, e Ã© o que o
`deploy/inemaccbot-sistema.service` traz hoje. NÃ£o Ã© o certo: o bot executa
agentes que rodam comandos, e nada nele precisa de privilÃ©gio administrativo.
Num servidor que faÃ§a mais coisa que este bot, crie um usuÃ¡rio de sistema
dedicado:

```bash
sudo useradd --system --create-home --home-dir /srv/inemaccbot --shell /usr/sbin/nologin inemabot
```

**O que muda quando o usuÃ¡rio muda** â€” tudo que Ã© derivado do `$HOME`, e Ã© aqui
que a migraÃ§Ã£o falha pela metade:

| item | valor com `root` | com um usuÃ¡rio dedicado |
|---|---|---|
| cofre (`HEYGEN_ENV_PATH` default) | `/root/projetos/wifi/.env` | `<home>/projetos/wifi/.env` |
| login do Claude | `/root/.claude/` | `<home>/.claude/` â€” **Ã© por usuÃ¡rio**, tem que ser refeito ou copiado com `chown` |
| binÃ¡rio do Claude (`CLAUDE_BIN`) | `/root/.local/bin/claude` | o do novo `$HOME`, ou um caminho de sistema (`/usr/bin/claude`) |
| perfil do Chrome (`\| estudio`) | `/root/.cache/inemaccbot/perfil-heygen` | `<home>/.cache/â€¦` â€” a sessÃ£o do HeyGen tambÃ©m Ã© por usuÃ¡rio |
| clone, banco, `state/`, log | `/root/projetos/inemaccbot/` | onde vocÃª clonar â€” e o dono dos arquivos precisa ser o novo usuÃ¡rio (`chown -R`) |
| `PROJETOS_DIR` | â€” | **nÃ£o muda**: o default Ã© a pasta que contÃ©m o clone, nÃ£o o `$HOME` |

E no unit: ajuste `User=`, `Group=`, `WorkingDirectory` e `EnvironmentFile`
juntos. A pegadinha clÃ¡ssica Ã© o `%h`, que no escopo de sistema resolve para
`/root` **mesmo quando o serviÃ§o roda como outro usuÃ¡rio** â€” por isso a unidade
de sistema usa caminho absoluto, nÃ£o `%h`. Se o `$HOME` do serviÃ§o nÃ£o for o que
vocÃª imagina, o sintoma Ã© sempre o mesmo: o cofre "nÃ£o existe" e a chave "sumiu".

Fazer essa migraÃ§Ã£o no meio de fluxo em voo perde trabalho: o `state/` e o banco
mudam de dono. Pare o serviÃ§o, confira `/status`, migre, e sÃ³ entÃ£o religue.

**ServiÃ§o na VPS: use o unit de SISTEMA.** A unidade de usuÃ¡rio
(`deploy/inemaccbot.service`) pressupÃµe sessÃ£o e linger â€” em servidor, o certo Ã©
`deploy/inemaccbot-sistema.service`, que tem `User=`, caminhos absolutos e alvo
`multi-user.target`:

```bash
sudo cp deploy/inemaccbot-sistema.service /etc/systemd/system/inemaccbot.service
sudo systemctl daemon-reload && sudo systemctl enable --now inemaccbot
sudo systemctl stop|restart|status inemaccbot     # Ã© isto que substitui um "stop.sh"
sudo journalctl -u inemaccbot -f
```

Ajuste `User=`, `WorkingDirectory` e `EnvironmentFile` antes â€” no escopo de sistema,
`%h` resolve para `/root` mesmo quando o serviÃ§o roda como outro usuÃ¡rio, e essa Ã© a
pegadinha clÃ¡ssica de quem migra do unit de usuÃ¡rio. Os dois units **nÃ£o** podem
rodar juntos com o mesmo `BOT_TOKEN`.

HÃ¡ um atalho, e ele Ã© o que a convenÃ§Ã£o do cofre desaconselha: como o `.env` Ã©
publicado no ambiente do processo (`exportarParaAmbiente`), dÃ¡ para pÃ´r
`GROQ_API_KEY` direto nele e pular o cofre. Funciona, ao custo de misturar
segredo com config num arquivo que o modo pareamento reescreve â€” prefira o
cofre, e deixe o `.env` para configuraÃ§Ã£o.

**O que muda de mÃ¡quina** (o resto do `.env` Ã© igual): `BOT_TOKEN` â€” use um bot
prÃ³prio, senÃ£o as duas instÃ¢ncias disputam o `getUpdates` e cada uma pega metade das
mensagens; `ALLOWED_CHAT_IDS=0` para parear no primeiro `/ping`; `PUBLICO_URLS`, que
aqui sÃ£o nomes da rede local e lÃ¡ precisam do IP/domÃ­nio da VPS; e
`HYPERFRAMES_BROWSER_PATH`, que aponta para um snap que a VPS provavelmente nÃ£o tem
(apague a linha e o default volta a valer).

O login do Claude e o do HeyGen **nÃ£o** exigem navegador na VPS â€” os dois sÃ£o
arquivo, e viajam por `scp`. O caso difÃ­cil Ã© sÃ³ a rota `| estudio`, cuja sessÃ£o
esbarra no Cloudflare por causa do IP; estÃ¡ levantado em `doc/` (fora do git).

## ConfiguraÃ§Ã£o: o que sÃ³ VOCÃŠ pode providenciar

Nada disto o bot resolve sozinho â€” sÃ£o segredos, contas e ativos que moram fora do
repo. A coluna da direita diz o que quebra se faltar, para vocÃª nÃ£o descobrir no meio
de um render.

| o quÃª | onde | se faltar |
|---|---|---|
| **Token do Telegram** | `BOT_TOKEN` no `.env` (BotFather) | o boot falha na hora: `config: falta BOT_TOKEN` |
| **Allowlist de chat** | `ALLOWED_CHAT_IDS` no `.env` â€” ou `0` para parear no primeiro `/ping` (passo 6) | vazio derruba o boot. Com o id errado o bot fica mudo: toda mensagem vira `rejeitada â€” fora da allowlist` no log |
| **Login do Claude** | `claude auth status` â†’ `loggedIn: true` | o bot sobe e aceita comandos, mas **todo job de agente falha** â€” Ã© a falha mais confusa de diagnosticar, porque tudo *parece* certo |
| **BinÃ¡rio do Claude** | `CLAUDE_BIN` (default `~/.local/bin/claude`) â€” **caminho, nunca o PATH**: o systemd roda com o PATH mÃ­nimo e `claude` cairia no `/usr/bin/claude` do sistema, que pode ser bem mais velho | o boot recusa subir se o caminho nÃ£o existe. Com uma CLI antiga o sintoma Ã© pior e mudo: o agente pede permissÃ£o a cada `Write`, ninguÃ©m responde, e a fase termina sem escrever arquivo nenhum (C#77 e C#78) |
| **CTA `cta-9x16.mp4`** | versionado nos dois repos de domÃ­nio, em `cta/` (passo 3) | 2 testes falham, e nenhum reel fecha: a Ãºltima fase concatena o CTA no fim |
| **Perfil Chromium logado no HeyGen** | `HEYGEN_PERFIL_CHROME` (default `~/.cache/inemaccbot/perfil-heygen`) â€” vocÃª loga **uma vez, na mÃ£o**, naquele perfil | a rota `\| estudio` falha. Ã‰ caminho, nÃ£o segredo: os cookies moram dentro da pasta, fora do repo |
| **Tela para a rota `\| estudio`** | `DISPLAY` no serviÃ§o (aqui `:99`, o Xvfb do `stack99.service`) | o HeyGen **barra navegador headless**: carrega a app logada e joga o modal de login por cima, e a fase acusa "a sessÃ£o nÃ£o estÃ¡ logada neste perfil" com a credencial certa. Sem `DISPLAY` o script cai em headless â€” que Ã© o certo numa VPS sem Xvfb, e o errado aqui |
| **API key do HeyGen** | no arquivo apontado por `HEYGEN_ENV_PATH` (default `~/projetos/wifi/.env`, o cofre Ãºnico do ecossistema) â€” qualquer arquivo com uma linha `HEYGEN_API_KEY=` serve; ver `.env.example` | as rotas `\| api` e `\| creditos` falham |
| **CLI do HeyGen** | binÃ¡rio `heygen` no PATH, ou o caminho em `HEYGEN_CLI` | idem |
| **Servidor do link final** | `PUBLICO_DIR` (a pasta servida) + `PUBLICO_URLS` (as bases de URL) | o vÃ­deo Ã© produzido, mas a mensagem chega sem link para baixar. SÃ£o **duas** URLs porque a mÃ¡quina fica em duas redes ao mesmo tempo |
| **Repos de domÃ­nio** | `promoavatar` e `promoavatar3` como irmÃ£os (passo 2), mais `musicavideo`, `r7ex`, `rtex`, `rtexjp` e `explicavideos` para os comandos deles | os fluxos quebram na primeira fase |

Regra geral: **`.env` guarda caminho e id; segredo de terceiro mora no arquivo do
dono dele.** Ã‰ por isso que a key do HeyGen nÃ£o foi copiada para cÃ¡.

Numa mÃ¡quina onde esse "arquivo do dono" nÃ£o existe â€” uma VPS, por exemplo â€” o
recomendado continua sendo um arquivo sÃ³ dela
(`~/.config/inemaccbot/heygen.env`, `chmod 600`) apontado pelo `HEYGEN_ENV_PATH`.
Se preferir juntar tudo, o `HEYGEN_ENV_PATH` pode apontar para o **prÃ³prio `.env`**
do bot e a chave mora aqui: funciona sem mudar cÃ³digo, ao custo de misturar segredo
com config. O `.env.example` traz as duas receitas.

## Uso no chat

### Comandos de serviÃ§o

| comando | o que faz |
|---|---|
| `/ping` | verifica se o bot estÃ¡ vivo |
| `/ajuda` (`/help`) | **o resumo** â€” o bÃ¡sico e como chegar no resto |
| `/ajuda tudo` | a lista COMPLETA de comandos (sinÃ´nimos: `comandos`, `completa`, `all`) |
| `/ajuda <nome>` | a ajuda de UMA skill ou fluxo (`/ajuda promoavatar`) |
| `/skills` Â· `/fluxos` | os dois catÃ¡logos |
| `/fila` | por fila: rodando, pendentes, idade, erro em 24h, retentados |
| `/espaco` | quanto disco cada Ã¡rea ocupa (bot Ã— skills), separadas |
| `/status` | os fluxos ABERTOS: a lista de uma linha (nÃºmero Â· situaÃ§Ã£o Â· assunto) e depois o detalhe fase Ã— alvo de cada um |
| `/completos` | os fluxos que terminaram, do mais novo para o mais velho |
| `/jobs` | a fila de jobs: o que estÃ¡ rodando e o que terminou |
| `/status j13` Â· `/status A#9` | detalhe de um JOB ou de um FLUXO |
| `/cancelar j13` Â· `/cancelar A#9 [pÃºblico]` | idem |
| `/refazer j13` Â· `/refazer A#9 [pÃºblico]` | idem â€” no fluxo, retoma da fase que falhou |
| `/furar j13` | pÃµe um job pendente na frente |
| `/pronto [ref]` | "terminei minha parte" â€” libera o portÃ£o. SinÃ´nimos: `/aprovar`, `/aprovado`, `/ok` |
| `/limpar <escopo>` | ver abaixo |

**A ajuda tem dois nÃ­veis, e o curto Ã© o padrÃ£o.** A lista completa passa de 30
linhas com o catÃ¡logo de skills junto â€” uma tela inteira no celular para quem sÃ³
queria liberar um portÃ£o. `/ajuda` responde o bÃ¡sico e ensina os dois caminhos para
o detalhe; `/ajuda tudo` continua entregando tudo.

**ReferÃªncia de fluxo:** `A#9`, `a#9`, `A9` e `a9` sÃ£o a mesma coisa. SÃ³ nÃºmero
(`13`) Ã© sempre JOB. Na lista, job aparece como `j13 Â· A#9/jovens` â€” o `j`
separa de id de fluxo, e o sufixo diz de quem o job Ã©.

**`/pronto` sem referÃªncia** libera o fluxo quando sÃ³ um estÃ¡ esperando. Com
vÃ¡rios, ele lista quais. Com nenhum, diz isso.

**PontuaÃ§Ã£o no fim dos campos Ã© aparada.** `| sombra.` e `| alvos=a,b;` valem â€”
ponto no fim Ã© hÃ¡bito de quem escreve frase, nÃ£o erro de uso. O ASSUNTO nÃ£o Ã©
aparado: a pontuaÃ§Ã£o dele Ã© conteÃºdo, e assunto que Ã© pergunta ("isso Ã© bom ou
ruim?") depende dela.

### Tirar um fluxo do `/status`

O painel mostra `rodando` e `falhou` â€” os dois estados que ainda pedem algo de
vocÃª. Um fluxo falhado que vocÃª nÃ£o vai retomar sai assim:

| quero | comando | o que acontece |
|---|---|---|
| sÃ³ sumir da lista | `/cancelar A#9` | vira `cancelado`, que nÃ£o aparece nem no `/status` nem no `/completos`. O fluxo continua existindo: `/status A#9` mostra tudo |
| apagar de vez | `/limpar A#9` | remove o fluxo e os artefatos do disco. Mostra o que vai apagar e sÃ³ executa com `confirmar` |

`/cancelar` interrompe jobs pendentes e rodando â€” num fluxo jÃ¡ falhado nÃ£o hÃ¡
nenhum, entÃ£o "0 job(s) interrompido(s)" Ã© o certo, nÃ£o um erro. E o que jÃ¡ foi
criado FORA (render no estÃºdio, arquivo entregue no canal) continua lÃ¡: cancelar
Ã© sobre o pipeline, nÃ£o sobre o mundo.

### `cÃ³digo 143` nÃ£o Ã© erro do agente â€” Ã© restart

`claude saiu com cÃ³digo 143` significa `128 + 15` = **SIGTERM**: o processo foi
morto pelo desligamento do serviÃ§o, no meio do trabalho. Quase sempre a causa Ã©
um `systemctl --user restart inemaccbot` com job rodando.

O que acontece com o job depende de quantas tentativas sobraram: com tentativa
disponÃ­vel ele Ã© **requeued** e o boot seguinte o retoma sozinho; sem tentativa,
vira `failed`. Um render de reel leva 10â€“15 min, entÃ£o dois restarts seguidos
esgotam as duas tentativas do mesmo job â€” foi assim que o `C#13/jovens-aut/reel`
morreu, com os dois restarts do dia 2026-08-01.

**Antes de reiniciar, confira a fila:**

```bash
sqlite3 inemaccbot.db \
  "select id,fila,tarefa,status,flow_ref from jobs where status in ('queued','running');"
```

Vazio â†’ reinicie Ã  vontade. Com um render em voo â†’ espere, ou aceite gastar uma
tentativa dele. Depois Ã© sÃ³ `/refazer A#9 <alvo>`: SIGTERM nÃ£o corrompe nada, o
trabalho sÃ³ nÃ£o terminou.

### Skills (uma etapa, sem estado)

```
<skill>: <entrada> [| campo]*
```

| exemplo | |
|---|---|
| `transcrever: https://â€¦` | Ã¡udio â†’ texto |
| `dublar: https://â€¦ \| lives3` | e entrega no canal |
| `explicativo: <assunto> \| vertical` | vÃ­deo explicativo 9:16 |
| `reel: /caminho/avatar.mp4 \| lives3` | reel empilhado |
| `historia: Era uma vezâ€¦ \| nome=baloes` | conto â†’ filme narrado (Agnes, US$ 0) |
| `imagem: uma raposa ruiva na neve \| ratio=16:9` | imagem avulsa (Agnes, US$ 0) |

Campos genÃ©ricos: `livesN` (destino) Â· `modelo=haiku` Â· `esforco=high`. Os
campos prÃ³prios de cada skill saem em `/ajuda <skill>`.

### Fluxos (vÃ¡rias fases, com estado)

**`/r7ex <tema>`** (0.24.11): reel viral r7ex de 7 etapas sem portÃ£o humano. Ficha +
portÃµes automÃ¡ticos â†’ produÃ§Ã£o do r7ex (avatar, montagem, revisor) â†’ fila do canal.
Canal e "agora" saem do texto; o comando vale como OK do avatar. `/r7ex help` explica.

**`/rtex <tema>`** (0.26.12; antes era apelido do `/r7ex`): reel rtex (N peÃ§as + pergunta de
opiniÃ£o, avatar real do Nei) pelo repo `rtex`. Roteiro + checar + crÃ­tico â†’ produÃ§Ã£o do rtex
(avatar no HeyGen, montagem, QA, revisor) â†’ fila do canal. O comando vale como OK do avatar.

**`/rtexjp <tema>`** (0.26.12): reel ilustrado azul-marinho pelo repo `rtexjp`, tudo local
(voz do Nei no chatterbox, avatar desenhado, sem HeyGen). Roteiro + print da prova + checar â†’
produÃ§Ã£o do rtexjp (voz, render, QA de beleza, revisor) â†’ fila do canal.

**`/explicavideo <assunto>`** (0.25.11): explicavideo com o avatar do Nei, 16:9, 9:16
ou os dois, sem portÃ£o humano. Ficha â†’ avatar no HeyGen â†’ visual v2 â†’ render e
publicaÃ§Ã£o no canal (link no inemaytbot, arquivo no v3). Formato e canal saem do
texto. `| portao` (vale tambÃ©m no `/r7ex`) para para aprovar. `/explicavideo help` explica.

Todos os fluxos do catÃ¡logo, com prefixo, fases e portÃ£o: [`docs/fluxos.md`](docs/fluxos.md).

```
/promoavatar <assunto> [--alvo=jovens] [| legenda=nao] [| versao=N] [| de=<fase>] [| sombra]
```

| opÃ§Ã£o | padrÃ£o | |
|---|---|---|
| `--alvo=x` (repetÃ­vel) ou `\| alvos=a,b` | todos | sÃ³ esses pÃºblicos |
| `\| legenda=nao` | **ligada** | desliga a legenda do reel (uma palavra por vez, caixa alta, acento na palavra-chave) â€” ver `promoavatar/docs/legenda.md` |
| `\| api` Â· `\| creditos` Â· `\| estudio` Â· `\| navega` | nenhuma | quem gera o avatar, e de que bolso sai. **SÃ³ uma por fluxo.** Sem nenhuma, quem grava no estÃºdio Ã© vocÃª. Ver [`docs/rotas-de-avatar.md`](docs/rotas-de-avatar.md) |
| `\| versao=N` | 1 | muda o `-vN` do tÃ­tulo do estÃºdio |
| `\| de=<fase>` | â€” | comeÃ§a no meio (vocÃª jÃ¡ fez texto e/ou avatar) |
| `\| sombra` | â€” | mostra o plano, nÃ£o enfileira nada |
| `\| sem-portao` | â€” | vai atÃ© o fim sem parar para `/aprovar` â€” **mas continua mandando no chat** o que cada fase declarou em `portao.mostrar` |

O `|` e o `--` convivem. **Campo escrito sem um dos dois Ã© RECUSADO** â€” nÃ£o vira
assunto em silÃªncio, que Ã© como um fluxo jÃ¡ nasceu com 12 pÃºblicos por engano.

A ajuda completa de cada fluxo mora no repo de domÃ­nio: `/promoavatar help`.

### Limpeza

```
/limpar A#8            artefato + avatares + publicados daquele fluxo
/limpar promoavatar    todos os fluxos daquele tipo
/limpar artefatos 14   Ã¡rea do bot, por idade
/limpar tudo           artefatos + publicados dos fluxos conhecidos
```

**Dry-run por padrÃ£o**: sem a palavra `confirmar` no fim, sÃ³ mostra o que sairia
e quanto libera. O recorte por fluxo vem do `flow_ref` no banco, entÃ£o limpar um
fluxo com outro rodando Ã© seguro. E o bot sÃ³ toca no que ELE publicou dentro de
`~/projetos/output` â€” o resto Ã© de outros projetos.

## Como entra um domÃ­nio novo

Este Ã© o teste do desenho: **domÃ­nio novo nÃ£o deve exigir linha de cÃ³digo no bot.**

**Com script (rota A), em dois tempos.** `./scripts/gerar-manifesto.sh <url>` roda
onde hÃ¡ um modelo: ele lÃª o repo (inclusive o cÃ³digo do script, que Ã© onde estÃ£o as
armadilhas), propÃµe os parÃ¢metros marcando o que foi **chute**, deixa vocÃª editar, e
grava `config/integracoes/<nome>.json` + `prompts/<nome>.md` â€” versionados, para a
instalaÃ§Ã£o ser igual em toda mÃ¡quina. Roda **uma vez por repo**.

`./scripts/plugar-repo.sh <nome>` aplica um manifesto jÃ¡
revisado de `config/integracoes/` â€” clona o repo irmÃ£o, confere binÃ¡rios e chaves do
cofre, valida a entrada com o validador do BOOT antes de escrever, mostra o diff e
para; sÃ³ grava com `--sim`, e `--desfazer` restaura. **Nenhum modelo no caminho**:
quem lÃª o repo e decide fila, timeout e prompt Ã© o `gerar-manifesto`, uma vez por
repo. Sem manifesto, ele recusa em vez de adivinhar.

E `./scripts/preparar-repo.sh ~/projetos/<repo>` faz o mesmo para um repo **seu**,
gravando o manifesto **dentro dele** (`integracao.json`): aÃ­ qualquer instalaÃ§Ã£o do
bot o pluga sÃ³ com o nome, sem adaptador local.

â†’ **Como os trÃªs funcionam, campo a campo:**
[`docs/plugar-por-manifesto.md`](docs/plugar-por-manifesto.md).

> ðŸ“˜ **Exemplo completo, do clone ao primeiro job:**
> [**`docs/instalar-analisevideo.md`**](docs/instalar-analisevideo.md) â€” plugar um repo
> externo ([`analisevideo`](https://github.com/linnoff88-dev/arckhe-analisevideo)) pelas DUAS rotas,
> com os campos que cada validador cobra, a chave no cofre, e a tabela de sintoma â†’ causa
> quando o boot recusa subir. As duas seÃ§Ãµes abaixo sÃ£o o resumo; o documento Ã© o passo a
> passo que alguÃ©m segue na mÃ£o numa VPS.

### Uma SKILL (uma etapa, sem estado)

**Sem agente, quando a skill sÃ³ roda um comando.** Declare `comando` (e
`kind: "function"`) em vez de `prompt`, e quem executa Ã© o bot â€” mesma rÃ©gua da
rota de fluxo: agente onde ele pensa, funÃ§Ã£o onde ele sÃ³ digita. Foi o
`analisevideo`: pagava um modelo para montar uma linha de bash, e em 2026-08-21
o modelo mandou o script para segundo plano (o prompt proibia, em negrito),
encerrou o turno e o job morreu sem contrato, matando a anÃ¡lise junto.

```json
{ "command": "analisevideo", "kind": "function", "repo": "analisevideo",
  "comando": "bash {{repo}}/analisevideo.sh analisa {{input}}",
  "artefato_exts": ["md", "json"], "aguarda_artefato": true }
```

Marcadores: `{{repo}}` e `{{input}}` (os dois obrigatÃ³rios), `{{saida}}` e os
`campos` declarados â€” todos aspados. Com `aguarda_artefato`, o bot dispara
destacado e vigia, entÃ£o o trabalho sobrevive a restart. O que volta para o chat
Ã© o ARTEFATO que o domÃ­nio imprimiu na Ãºltima linha (conferido contra
`artefato_exts` e contra o disco); sem linha reconhecÃ­vel, volta o recibo com a
saÃ­da inteira â€” trabalho feito nÃ£o vira falha.

No manifesto, isso Ã© uma linha: `"sem_agente": true`, e a `invocacao` que jÃ¡
existia vira o comando.


Vale quando "rodar de novo do zero" Ã© aceitÃ¡vel. NÃ£o guarda progresso, nÃ£o tem `/status`
prÃ³prio.

1. Escreva o prompt em `prompts/<nome>.md`. Use `{{input}}` (o que a pessoa pediu) e
   `{{saida}}` (onde gravar). A Ãºltima linha do agente tem que ser `RESULT: <caminho>`.
2. Acrescente a entrada em `config/skills.json`:

   ```jsonc
   { "command": "minhaskill", "fila": "texto", "kind": "agent",
     "prompt": "prompts/minhaskill.md", "artefato_exts": ["txt"],
     "max_tentativas": 2, "timeout_segundos": 3600,
     "aceita_destino": false,
     "campos": { "vertical": { "tipo": "bandeira", "padrao": "nÃ£o" } },
     "descricao": "o que ela faz", "exemplo": "minhaskill: assunto" }
   ```

3. **Ajuda (opcional):** `prompts/minhaskill.help.md`. Sem ele, o bot deriva a ajuda do
   registro â€” ver "Regra da documentaÃ§Ã£o" abaixo.
4. `npm test`. O registry Ã© validado no boot: entrada invÃ¡lida **derruba o serviÃ§o**, e Ã©
   assim de propÃ³sito â€” subir com um catÃ¡logo que nÃ£o entendemos Ã© pior que nÃ£o subir.

Campo declarado tem que ser usado no prompt, e variÃ¡vel do prompt tem que ser declarada â€”
hÃ¡ teste para os dois lados.

### Um FLUXO (vÃ¡rias fases, com estado)

Vale quando hÃ¡ trabalho parcial que seria absurdo jogar fora. Ganha `/status`, `/refazer`
seletivo, retomada e definiÃ§Ã£o congelada.

1. Crie o repo de domÃ­nio (`~/projetos/<nome>`) com `flow.json` (e `prompts/`, se alguma fase for de agente).
2. `flow.json`: `nome`, `prefixo` (o `P` de `P#16` â€” Ãºnico por fluxo), `versao_def`,
   `alvos` (cada um com o que o domÃ­nio precisar: `canal`, `gatilho`â€¦) e `fases`.
   Cada fase: `id`, `escopo` (`fluxo` = um job para todos, `alvo` = um por alvo), `fila`,
   `kind`, `tarefa`, `max_tentativas`, e opcionalmente `prompt`, `comando`, `espera`
   (poll: `{intervalo, timeout}`), `entrega`, `portao` e `pausa_apos` (portÃ£o humano
   â†’ `/aprovar`).
3. `tarefa` sÃ³ pode ser: `cli.rodar`, `fluxo-agente`, `fluxo-navegador`,
   `heygen.baixar`, `heygen.gerar`, `heygen.gerar-creditos`, `heygen.estudio`,
   `reel.montar`, ou o `command` de uma skill do catÃ¡logo. Nome fora disso Ã©
   recusado na carga.

   **A rÃ©gua: agente onde ele PENSA, funÃ§Ã£o onde ele sÃ³ digita.** Fase que existe
   para montar uma linha de comando Ã© `cli.rodar` (`kind: function`), com o
   comando declarado em `comando` â€” e aÃ­ o plug confere na instalaÃ§Ã£o que o
   script existe. Fase que escreve texto, decide ou navega continua sendo agente.
   O musicavideo nasceu com quatro fases de agente para rodar o prÃ³prio CLI, e as
   quatro falharam na primeira execuÃ§Ã£o real: binÃ¡rio inventado no prompt,
   contrato de saÃ­da redefinido, render destacado morto pelo job.

   ```json
   { "id": "plano", "kind": "function", "tarefa": "cli.rodar",
     "comando": "bash {{repo}}/musicavideo.sh plano {{input}} --bruto",
     "pausa_apos": true, "portao": { "mostrar": ["{{artefato:plano}}"] } }
   ```

   Marcadores do `comando`: `{{repo}}` (obrigatÃ³rio), `{{input}}`, `{{alvo}}`,
   `{{ref}}`, `{{saida}}` e `{{anterior:<campo>}}` â€” este Ãºltimo lÃª `campo: valor`
   do recibo da fase anterior, que Ã© como um dado que sÃ³ o domÃ­nio sabe montar (um
   slug, por exemplo) viaja entre fases. Marcador fora dessa lista Ã© recusado na
   carga; texto do usuÃ¡rio entra sempre ASPADO.

4. **O portÃ£o Ã© do DOMÃNIO** (opcional). `portao: { mostrar: [...] }` na fase com
   `pausa_apos` diz o que vai para o chat quando ela termina: texto vai inline,
   Ã¡udio e imagem vÃ£o como arquivo, vÃ­deo vai como link publicado (mp4 de minutos
   passa dos 50 MB que o Telegram aceita). Sem declarar, vale o comportamento
   antigo â€” os roteiros em `textos/<REF>/<alvo>.md`, e o artefato da fase como
   rede quando nÃ£o hÃ¡ roteiro nenhum.

   Molde terminado em `?` Ã© OPCIONAL: nÃ£o resolveu, segue calado. Ã‰ para material
   que Ã s vezes existe â€” o Suno entrega DUAS faixas, mas `--faixa-pronta` entrega
   uma, e a segunda nÃ£o pode virar aviso de erro no fluxo em que ela legitimamente
   nÃ£o existe.

   **Mostrar sem parar (0.24.11):** `portao.mostrar` numa fase SEM `pausa_apos`
   manda o material no chat e o fluxo segue â€” Ã© o `/r7ex`, que mostra o que
   entendeu do pedido e vai atÃ© a fila sem `/aprovar`. `respostas` exige a pausa.
   Quem quiser aprovar mesmo assim manda `| portao` (0.25.11): a pausa volta em
   toda fase que declara `portao`, menos a Ãºltima.

4b. **RESPONDER ao portÃ£o** (opcional). `portao.respostas` declara o que se pode
   dizer alÃ©m de "sim": palavra â†’ comando do domÃ­nio.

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
   novo â€” o "refaz e me apresenta atÃ© eu aprovar". `{{resposta}}` Ã© o resto da
   linha, num argumento sÃ³ e ASPADO: quem interpreta Ã© o domÃ­nio, como no
   `--bruto`. O bot nÃ£o sabe o que "reprovar um clipe" significa, e nÃ£o deve.

   `reabre: false` para o que NÃƒO refaz nada â€” escolher entre duas faixas jÃ¡
   geradas Ã© reapontar um arquivo, e reabrir ali regeraria material pago; aÃ­ o
   portÃ£o sÃ³ reentrega o que mudou.

   Existe porque o portÃ£o era de mÃ£o Ãºnica: `/aprovar` liberava e nÃ£o havia o
   contrÃ¡rio. Corrigir uma capa custava `/cancelar` â€” o fluxo inteiro. E
   `/refazer` nÃ£o serve, porque sÃ³ pega fase em `falhou`.
5. Acrescente em `config/fluxos.json`: `{ "command", "repo", "descricao", "exemplo" }`.
6. **Ajuda (opcional):** `HELP.md` na raiz do repo de domÃ­nio.
7. Confira em SOMBRA antes de gastar qualquer coisa:
   `/<fluxo> <assunto> | sombra` imprime fase Ã— alvo Ã— fila Ã— tarefa e **nÃ£o enfileira nada**.

O domÃ­nio diz para QUEM (canal por nome, `lives21`); o bot sabe ONDE (o caminho no disco).
Nunca ponha caminho no `flow.json`.

#### As seis rotas de avatar â†’ [`docs/rotas-de-avatar.md`](docs/rotas-de-avatar.md)

Quem gera o vÃ­deo do avatar, e de que bolso sai, Ã© escolha por fluxo: `| api`,
`| creditos`, `| estudio`, `| navega` â€” ou nenhuma, e aÃ­ quem grava no estÃºdio Ã©
vocÃª. **SÃ³ uma por fluxo**; pedir duas Ã© recusado na criaÃ§Ã£o.

A decisÃ£o nÃ£o Ã© trivial: o custo muda por **autenticaÃ§Ã£o**, nÃ£o por parÃ¢metro â€”
chave de API debita da carteira em dÃ³lar, OAuth debita crÃ©ditos da assinatura. O
detalhe de cada rota, com custo medido e estado real de cada uma, estÃ¡ no documento.

Resumo do estado (verificado em 2026-08-09): a rota **normal** estÃ¡ em produÃ§Ã£o;
`| api`, `| creditos` e `| estudio` estÃ£o implementadas mas **nunca rodaram dentro
de um fluxo**; `| navega` sÃ³ existe no `promoavatar`, congelado.

### Regra da documentaÃ§Ã£o (verificada por teste)

**Todo domÃ­nio que entra no catÃ¡logo responde ajuda.** NÃ£o por disciplina â€” por construÃ§Ã£o:

1. quem entende do assunto escreve (`HELP.md` no fluxo, `<prompt>.help.md` na skill);
2. se nÃ£o escreveu, a ajuda Ã© **derivada do registro** â€” fases, alvos, campos, prazos,
   prefixo. O derivado nÃ£o pode divergir, porque sai da mesma fonte que o bot usa para
   executar;
3. `src/gateway/ajuda-dominio.test.ts` varre os dois catÃ¡logos e **falha** se algum domÃ­nio
   nÃ£o responder ajuda utilizÃ¡vel.

No chat: `/ajuda <nome>` para qualquer um, ou `/<fluxo> help`.

## Documentos

Este README responde a uma pergunta sÃ³: **o que Ã© o bot, como instalar, configurar e
usar.** Todo o resto mora em documento prÃ³prio, linkado daqui. Se vocÃª veio parar num
detalhe longo dentro deste arquivo, Ã© bug de organizaÃ§Ã£o â€” abra um issue ou mova.

**Os trÃªs que continuam o README:**

- [`docs/rotas-de-avatar.md`](docs/rotas-de-avatar.md) â€” as seis rotas, custo medido e
  o estado real de cada uma. Leia antes de escolher `| api`, `| creditos` ou `| estudio`.
- [`docs/pipeline-e-custo.md`](docs/pipeline-e-custo.md) â€” por que a fase de reel deixou
  de ser agente, onde o custo de um fluxo realmente estÃ¡, e por que a legenda Ã© decidida
  no estÃºdio.
- [`docs/arquitetura.md`](docs/arquitetura.md) â€” boot, desligamento, filas, tarefas
  `function`, convenÃ§Ãµes. Leitura de quem mexe no cÃ³digo.
- [`docs/instalar-analisevideo.md`](docs/instalar-analisevideo.md) â€” plugar um repo
  externo (o [`analisevideo`](https://github.com/linnoff88-dev/arckhe-analisevideo)) no bot, Ã  mÃ£o,
  pelas duas rotas: skill de catÃ¡logo e repo de domÃ­nio. Serve de molde para qualquer
  outra integraÃ§Ã£o.
- [`docs/integrar-um-repo.md`](docs/integrar-um-repo.md) â€” **por que o manifesto e o
  plugar existem**: o bot conhece a ficha do repo, nÃ£o o cÃ³digo; a metade cara (modelo,
  uma vez) e a barata (determinÃ­stica, toda mÃ¡quina); entrada, contrato de saÃ­da,
  skill vs. fluxo, portÃµes, e os modos de falha jÃ¡ vividos
- [`docs/plugar-por-manifesto.md`](docs/plugar-por-manifesto.md) â€” a versÃ£o automÃ¡tica
  do de cima (rota A): o par `gerar-manifesto` (uma vez, com modelo) + `plugar-repo`
  (determinÃ­stico, em qualquer mÃ¡quina), o esquema do manifesto e o que cada validaÃ§Ã£o
  evita.
- [`docs/plugar-fluxo.md`](docs/plugar-fluxo.md) â€” o mesmo para a rota B (fluxo): o par
  `gerar-manifesto-fluxo` + `plugar-fluxo`, por que o manifesto de fluxo CARREGA a
  definiÃ§Ã£o (um fluxo nÃ£o cabe do lado do bot), a regra de conflito que impede
  sobrescrever o repo de domÃ­nio, e por que a ordem materializar â†’ registrar nÃ£o Ã©
  negociÃ¡vel. Mais: **roteiro do teste na VPS**, tabela sintoma â†’ conserto, o que
  jÃ¡ foi verificado e o que nÃ£o, e os limites do desenho automÃ¡tico (o modelo
  colapsa portÃµes; `alvos` Ã© sempre chute).

**Trocar o motor de agente** (o `claude` Ã© o padrÃ£o, nÃ£o o Ãºnico):

- [`docs/motor-codex.md`](docs/motor-codex.md) â€” rodar os jobs pela CLI da OpenAI
  (`codex exec`). Ligar nÃ£o mexe em nada do que jÃ¡ roda: `| motor=codex` num job,
  depois na skill, e sÃ³ entÃ£o no `.env`. Traz o que funciona e o que **nÃ£o**
  funciona (as skills que dizem "Use a skill X" sÃ£o de Claude Code e falham em
  silÃªncio em qualquer outro motor).
- [`docs/motor-opencode.md`](docs/motor-opencode.md) â€” o mesmo pela CLI aberta
  `opencode`, que fala com Anthropic, OpenAI, Groq, DeepSeek ou modelo local.
  **Runner ainda nÃ£o verificado contra a CLI real** â€” o documento traz o roteiro
  de verificaÃ§Ã£o e a tabela de sintoma â†’ conserto.

**DomÃ­nios** (pÃºblico, gatilho, canal, prompt, template â€” nada disso Ã© do bot):

- [`promoavatar3`](https://github.com/linnoff88-dev/arckhe-promoavatar3) â€” o domÃ­nio **ativo**.
- [`promoavatar`](https://github.com/linnoff88-dev/arckhe-promoavatar) â€” **congelado** desde
  2026-08-06; mantido de pÃ©, sem receber mudanÃ§a de comportamento.
- [`musicavideo`](https://github.com/linnoff88-dev/arckhe-musicavideo) â€” `/musicavideo`: frase â†’ mÃºsica, capa e clipe, com portÃ£o em cada fase.
- [`r7ex`](https://github.com/linnoff88-dev/arckhe-r7ex) â€” `/r7ex`: reel viral 9:16 de 7 etapas, sem portÃ£o humano.
- [`rtex`](https://github.com/linnoff88-dev/arckhe-rtex) â€” `/rtex`: reel 9:16 de N peÃ§as com pergunta de opiniÃ£o e avatar real, sem portÃ£o humano.
- [`rtexjp`](https://github.com/linnoff88-dev/arckhe-rtexjp) â€” `/rtexjp`: reel ilustrado 9:16 azul-marinho, tudo local, sem portÃ£o humano.
- [`explicavideos`](https://github.com/linnoff88-dev/arckhe-explicavideos) â€” `/explicavideo`: explicavideo com avatar em 16:9, 9:16 ou os dois, publicado no canal, sem portÃ£o humano.
- Todos os fluxos, com prefixo, fases e portÃ£o: [`docs/fluxos.md`](docs/fluxos.md).

**HistÃ³rico e anÃ¡lises:**

- **Comece por aqui se estÃ¡ retomando o projeto:** `docs/HANDOFF.md`
- Avatar pela API (`| api`) e portÃ£o opcional (`| sem-portao`): `docs/fase-avatar-via-api.md`
- **Custo, tempo e token por FASE (A#19â€“A#29):** [`docs/custo-por-fase-a19-a29.md`](docs/custo-por-fase-a19-a29.md) â€” Ã© a mediÃ§Ã£o que motivou a fase de reel virar funÃ§Ã£o e a rota `| estudio`
- Rota `| navega` (o agente no estÃºdio), que a `| estudio` substitui sem apagar: [`docs/rota-navega-avatar.md`](docs/rota-navega-avatar.md)
- **Conversas abertas (retomar):** `docs/conversas-abertas.md` â€” layout/templates do reel, imagens, e o custo em tokens da fase de navegaÃ§Ã£o
- Arquitetura: `docs/superpowers/specs/2026-07-30-inemaccbot-design.md`
- Perfil de execuÃ§Ã£o (motor/modelo/esforÃ§o): `docs/perfil-de-execucao.md`
- Planos: `docs/superpowers/plans/` (uma etapa por arquivo, 0 a 5 + promoclub, aposentado)
- Testes herdados do v1 e onde cada um foi parar: `docs/herdado-do-v1.md`
- CrÃ­tica externa ao design (respondida na Â§13 do spec): `docs/analise_critica_inemaccbot_design.md`

AnÃ¡lises abertas (o que ainda nÃ£o foi decidido):

- **Sair do Telegram â€” WhatsApp, e-mail ou chatbot:**
  [`docs/analise-canais-alem-do-telegram.md`](docs/analise-canais-alem-do-telegram.md).
  A costura do gateway jÃ¡ existe; o que trava Ã© `chat_id` ser `INTEGER`.
  RecomendaÃ§Ã£o: nÃ£o trocar, acrescentar.
- **Imagem e link como material de um fluxo:**
  [`docs/analise-imagem-e-link-como-material.md`](docs/analise-imagem-e-link-como-material.md)

## Estrutura do cÃ³digo

```
src/
  db/           abrir.ts (SQLite + WAL), migrations.ts, backup.ts
  fila/         types.ts (Job/Perfil/Fila/ContextoTarefa), store.ts (FilaSqlite),
                runner.ts (contrato Runner/Execucao), runner-claude.ts (motor claude),
                worker.ts (stepper: passo/bater/drenar/abortar)
    tarefas/    catÃ¡logo FECHADO de tarefas `function`: http.ts (http.get), ffmpeg.ts
                (ffmpeg.thumb), index.ts (criarTarefas)
  dominio/      perfil.ts (resolverPerfil â€” motor/modelo/esforÃ§o; sem chamador em
                produÃ§Ã£o nesta etapa, entra na etapa 2 com kind=agent)
  gateway/      telegram.ts (adaptador grammy + allowlist + corte de mensagem),
                comandos.ts (parse/executa comandos, puro, sem grammy),
                notificar.ts (job terminado -> mensagem no chat)
  config.ts     carregarConfig â€” lÃª e valida o ambiente
  integracao/   testes que legitimamente cruzam camadas
  arquitetura.test.ts   verifica as fronteiras entre camadas (agora com gateway/)
  index.ts      boot, laÃ§o, agendamento e desligamento â€” o miolo do processo
```

## Desenvolvimento

```bash
npm install
npm test           # vitest run
npm run typecheck  # tsc --noEmit
npm run build      # tsc -> dist/index.js (dist/ Ã© o outDir do tsconfig, rootDir=src)
```

Em produÃ§Ã£o: `node dist/index.js` com o `.env` no `WorkingDirectory` (ver `deploy/inemaccbot.service`).

### `.env`

VariÃ¡veis lidas por `carregarConfig` (`src/config.ts`) â€” as quatro primeiras sÃ£o **obrigatÃ³rias**;
sem uma delas o boot falha alto e cedo, antes de subir qualquer worker:

| variÃ¡vel | obrigatÃ³ria | default | para quÃª |
|---|---|---|---|
| `BOT_TOKEN` | sim | â€” | token do bot no Telegram (nunca commitar o valor real) |
| `QUEUE_DB` | sim | â€” | caminho do arquivo SQLite da fila |
| `STATE_DIR` | sim | â€” | raiz de estado do processo; `STATE_DIR/midia` vira a raiz de mÃ­dia (ver `ffmpeg.thumb` abaixo) |
| `LOG_FILE` | sim | â€” | arquivo onde `main()` tambÃ©m grava cada linha de log (alÃ©m de stderr) |
| `ALLOWED_CHAT_IDS` | sim | â€” | lista de chat ids separados por vÃ­rgula; a allowlist do gateway |
| `MOTOR_PADRAO` | nÃ£o | `claude` | fallback de motor pro perfil de execuÃ§Ã£o (etapa 2) |
| `MODELO_PADRAO` | nÃ£o | `sonnet` | idem, modelo |
| `ESFORCO_PADRAO` | nÃ£o | `low` | idem, esforÃ§o |
| `HEYGEN_PERFIL_CHROME` | nÃ£o | `~/.cache/inemaccbot/perfil-heygen` | perfil de Chromium **jÃ¡ logado no HeyGen**, usado pela rota `\| estudio`. Caminho, nÃ£o segredo â€” os cookies moram lÃ¡ dentro, fora do repo |

`.env` fica fora do git, modo 600. O parser (`lerEnv` em `src/index.ts`) Ã© minimalista de
propÃ³sito (`CHAVE=valor`, `#` comenta, aspas opcionais) â€” nÃ£o Ã© `dotenv`, Ã© o suficiente pro boot.
O ambiente real do processo (systemd `EnvironmentFile`, ou override manual) sempre vence o que estÃ¡
escrito no arquivo quando os dois definem a mesma chave.

**O `.env` tambÃ©m Ã© publicado no ambiente do processo** (`exportarParaAmbiente`, chamado
por `main()`), e nÃ£o sÃ³ lido para o `Config`. Isso existe porque os scripts das fases
herdam o ambiente do bot (o `spawn` de `reel.ts` nÃ£o passa `env:`), e sem essa publicaÃ§Ã£o
o bot ficava assimÃ©trico: sob systemd o `EnvironmentFile` jÃ¡ resolvia, mas pelo `./start.sh`
os filhos nÃ£o viam nada. Estas **nÃ£o** sÃ£o lidas por `carregarConfig` â€” sÃ³ repassadas:

| variÃ¡vel | default | quem usa |
|---|---|---|
| `INEMAIMG_HOST` | `http://localhost:8000` | `gen-imagem.py` (imagens do reel). Numa VPS, tÃºnel para a GPU de casa: `ssh -R 8000:localhost:8000 <vps>` |
| `INEMAIMG_MODEL` | `flux2-klein` | idem |
| `IMG_PROVEDOR` | `inemaimg` | quem gera a imagem: `inemaimg` (GPU local, **seed respeitado**) ou `agnes` (API, US$ 0, **sem seed** â€” o determinismo do reel cai). `kie`/`fal` recusam: nÃ£o implementados |
| `IMG_ENV_PATH` | â€” | arquivo com a chave do provedor (ex.: `AGNES_API_KEY=`). Alternativa: a variÃ¡vel direto no ambiente |
| `GROQ_ENV_PATH` | `~/projetos/wifi/.env` | `transcribe-groq.sh`. Alternativa: `GROQ_API_KEY` direto no ambiente, que tem precedÃªncia |
| `HEYGEN_API_KEY` | â€” | sÃ³ se `HEYGEN_ENV_PATH` apontar para o prÃ³prio `.env` (ver `.env.example`) |

## Arquitetura em operaÃ§Ã£o â†’ [`docs/arquitetura.md`](docs/arquitetura.md)

Boot (a ordem importa e nÃ£o Ã© arbitrÃ¡ria), o que `drenar()` garante no desligamento
e o que nÃ£o garante, filas e concorrÃªncia, as tarefas `function`, convenÃ§Ãµes do
cÃ³digo e por que o `Worker` Ã© um stepper e nÃ£o um serviÃ§o.

Ã‰ leitura de quem vai mexer no cÃ³digo. Para instalar, configurar e usar, o que estÃ¡
acima basta.

---

Projeto adaptado da ARCKHÉ · Marca **ARCKHÉ**

Feito pelo **[ARCKHÉ.AI](https://linnoff88-dev.github.io/arckhe-ai)**.