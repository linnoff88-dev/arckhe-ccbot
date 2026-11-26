# Handoff — ARCKHÉccbot

**Atualizado em 2026-08-01.** A sessêo de 2026-07-31/08-01 está abaixo; o
handoff da criaçêo do projeto (2026-07-30) segue depois dela, como histórico.

---

# Sessêo 2026-07-31 → 2026-08-01

Primeira sessêo de USO real. Nove fluxos `promoavatar` rodaram (A#1..A#9), 23
reels foram produzidos, e quase todo defeito abaixo apareceu em produçêo — nêo
em teste. 616 testes verdes ao fim.

## O que estava quebrado e foi consertado

| defeito | onde | como apareceu |
|---|---|---|
| fase de fluxo aceitava QUALQUER stdout como sucesso | `fila/skills.ts` | A#3 declarou `ERRO:` e virou `done`, abrindo o portêo de uma fase falhada. `resultado` virava o texto inteiro, e a fase seguinte recebia prosa onde esperava caminho |
| filtro de alvos nêo chegava ao prompt | `fluxos/entrada-fase.ts` | A#4 nasceu com 1 público e o agente escreveu 12 arquivos |
| prompt pedia caminho RELATIVO com `cwd: homedir()` | `promoavatar/prompts/fase1-texto.md` | A#1 gravou os 12 textos e o commit no repo do promoclub |
| skill de PROJETO invisível | `fila/skills.ts` | A#5 falhou 2x: `ARCKHÉclub-textos` mora em `<repo>/.claude/skills/` e o job rodava no home. Hoje o `cwd` é o repo de domínio |
| `.err` vencia o artefato pronto | `fila/render.ts` | A#8/criadores: log dizia "Render complete", MP4 com 50 MB, job declarado morto |
| entrega nunca rodava para fluxo | `gateway/notificar.ts` | A#8: 11 reels prontos, ZERO entregues no `livesN`. `chat_id === null` pulava entrega E aviso |
| contrato nêo tolerava markdown | `dominio/artefato.ts` | agente declarou `` `ERRO: …` `` com crase e o bot disse "terminou sem declarar" |
| campo sem separador virava assunto | `gateway/comandos-fluxo.ts` | `/promoavatar <assunto> alvos=mulheres` nasceu com 12 públicos |

## O que foi acrescentado

- **Portêo entrega os roteiros**: uma mensagem por público, título (de
  `tituloEstudio`, a mesma funçêo que o download casa) + fala, sem emoji para
  copiar limpo. Público sem arquivo vira falta visível.
- **Link do vídeo final** com o nome do título, publicado em
  `~/projetos/output/<tipo-do-fluxo>/`.
- **`/pronto`** (+ `/aprovado`, `/ok`, `/aprovar`) e, sem referência, libera o
  único fluxo esperando. Referência aceita `A#9`, `a#9`, `A9`, `a9`.
- **`j13 · A#9/jovens`** no `/fila` e `/status`.
- **`/espaco`** e **`/limpar`** (fluxo · tipo · idade · tudo), dry-run por padrêo.
- **Legenda opcional, padrêo DESLIGADA** (`| legenda`), caixa na borda inferior.
- **Clipe de CTA por domínio** (`<repo>/cta/cta-9x16.mp4`), concatenado no fim.
- **Skills `historia` e `imagem`** (Agnes AI, US$ 0) — filas `cpu` e `io`.
- **Regra `NêO MEXA NA MÁQUINA`** em todos os 8 prompts, com teste de catálogo:
  um render instalou `chrome-headless-shell` seguindo dica de log e derrubou o
  render SEGUINTE (pacote `linux_arm` numa máquina aarch64).

## Infra mexida (NêO versionada — se perde se a máquina mudar)

- `.env`: `PUBLICO_DIR=~/projetos/output`, `PUBLICO_URLS=http://rede.club:8202,…`,
  `HYPERFRAMES_BROWSER_PATH=/snap/chromium/current/usr/lib/chromium-browser/chrome`
- `~/.config/systemd/user/ARCKHÉ-reels.service` repontado para `~/projetos/output`
- 18 serviços `yt-scheduler`/`yt-dashboard` (21,24..31) parados e desabilitados
- `~/.cache/puppeteer/chrome-headless-shell` RENOMEADO (`.desativado-2026-07-31`)
- canais remapeados nos DOIS domínios: 21→2, 24→4, 25→1, 26→6, 27→7, 28→8,
  29→9, 30→11, 31→3. `jovens`(22), `profissionais`(23) e `familia`(32) ficaram

## ⛔ O que NêO foi provado

- **fila `navegador` / `fluxo-navegador`** — o promoclub inteiro. Último elo dos
  quatro do handoff antigo que segue sem prova. Zero fluxos promoclub rodaram.
- **fila `cpu`** — nunca teve job. É onde `historia` vai rodar.
- **skills `historia` e `imagem`** — registradas, testadas, nunca executadas.
- **entrega automática no `livesN`** — corrigida, mas A#8 e A#9 foram entregues
  À MêO. Só o próximo fluxo prova.
- **`import_worker.py` nêo roda em canal nenhum.** 23 reels nas pastas
  `imports/`, com lotes de 22–25/07 nunca consumidos. **Nada foi publicado no
  YouTube.** É a ponta que decide se todo o resto virou resultado.

## Dívida mais cara

**O prompt do `promoclub` está na versêo de 2026-07-30** — sem as regras de
escrita, sem `{{pasta}}`, sem `{{publicos}}`, sem os quatro gatilhos. Só canal e
`flow.json` foram atualizados. Rodar `/promoclub` hoje produz texto velho em
lugar imprevisível. E ele nêo tem `HELP.md`.

## Documentos desta sessêo

- `docs/amostra-a4-custo-e-tempo.md` — onde vai o tempo e o token (o render é 4%)
- `docs/ideias-custo-de-token.md` — inclui qwen3.6 local / OpenRouter
- `docs/analise-imagem-e-link-como-material.md` — imagem/link como material
- `docs/ideia-comando-de-limpeza.md`, `ideia-fila-legivel.md`, `ideia-aprovar-em-lote.md`
- `promoavatar/README.md` — onde mudar o quê (3 camadas), opções da criaçêo
- `promoavatar/docs/pipeline.md` — a tabela de tudo
- `promoavatar/docs/canais-e-destinos.md` — para quem e onde fica
- `promoavatar/docs/melhorias-criativas.md` — gancho, CTA-clipe, legenda embaixo

---


Escrito em 2026-07-30, ao fim da sessêo que criou o projeto e entregou as etapas 0 e 1.
**Atualizado em 2026-07-30 (mesmo dia), ao fim da etapa 2.**
Ponto de partida para quem (agente ou humano) continuar daqui. Leia isto antes de
reconstruir contexto por arqueologia de git.

## 1. O que é este projeto

Sucessor do `~/projetos/ARCKHÉccvbot`. **Monólito modular** — um processo, um repo, um banco:

```
Telegram → gateway/ → (skill direto | fluxo com estado) → fila/ → worker → funçêo ou agente
                                                            dominio/ = regras puras
                                                            db/      = SQLite, migrations, backup
```

O problema que ele resolve: no v1, o bot executava `claude -p` inline, com mutex em memória,
sem retry, sem timeout, perdendo trabalho a cada restart. Aqui a fila é durável, o claim é
atômico, o lease tem posse, e o desligamento nêo perde trabalho.

**Arquitetura completa:** `docs/superpowers/specs/2026-07-30-ARCKHÉccbot-design.md` (revisêo 2).
Leia pelo menos §1 (camadas), §2.5 e §2.5.1 (efeito único e posse do lease), §3 (fluxos), §7 (cutover).

## 2. Estado em 2026-07-30

- `master` empurrado. **497 testes verdes**, typecheck limpo.
- **Etapas 0 a 5 mergeadas, mais o promoclub/promoavatar.** Etapa 2 = fila `texto` com `kind=agent`, registry de
  skills, gateway completo (skill digitada, texto livre, pergunta, anexo, entrega).
  Plano: `docs/superpowers/plans/2026-07-30-etapa-2-texto.md`.
- O serviço **está no ar**: `systemctl --user status ARCKHÉccbot` (unidade de USUÁRIO, em
  `~/.config/systemd/user/`). Log em `~/projetos/ARCKHÉccbot/ARCKHÉccbot.log`.
- Serviços em 2026-07-30, ao fim da etapa 2:

  | serviço | active | enabled | |
  |---|---|---|---|
  | `ARCKHÉccbot` | sim | **sim** | o novo |
  | `ARCKHÉccvbot` | **nêo** | nêo | desligado a pedido do dono (ver abaixo) |
  | `mkivideos` | **nêo** | nêo | idem |
  | `mkitexto` | **nêo** | nêo | desligado no cutover da etapa 2 |

  **O v1 inteiro está parado desde 2026-07-30.** Isso NêO foi o cutover das etapas 3–6:
  foi decisêo explícita do dono, que declarou nêo usar mais nada de lá — inclusive o
  `/promoclub` ("pode até parar o promoclub, que nêo vou usar mais lá"). Ele confirmou
  depois de eu dizer, com todas as letras, que ficaria só com `transcrever`/`dublar` até as
  etapas 3 e 5 existirem.

  Nada foi perdido no desligamento: a fila do `mkivideos` só tinha job terminal (291 done,
  54 failed, 19 canceled), sem nada `queued` nem `running`, e nêo havia fluxo de promoclub
  em voo. Reverter é `systemctl --user start <serviço>` — nada foi apagado nem migrado.

### O que o bot novo faz hoje

- **Serviço:** `/ping` · `/ajuda` (`/help`) · `/skills` · `/fila` · `/status <id>` ·
  `/cancelar <id>` · `/furar <id>` · `http <url>` · `thumb <caminho>`.
- **Skills (registry `config/skills.json`):** `transcrever: <link>` e
  `dublar: <link> | lives3`, na fila `texto`, como `kind=agent`. Campos genéricos:
  `livesN` (destino), `modelo=`, `esforco=`.
- **Texto livre:** interpretado por um agente curto — vira job, ou vira pergunta
  respondida com os jobs DESTE chat + cauda do log (ambos redigidos).
- **Anexo:** documento/vídeo/áudio cai em `state/midia` e a legenda vira comando.
- **Entrega:** destino `livesN` copia o artefato; `.txt`/`.srt` curto vai como TEXTO no
  chat; o resto vai como anexo (≤45 MB) ou só o caminho.

### O que ele NêO faz

Sem `render` (etapa 3), sem `fluxos/`, `/refazer`, `/status <fluxo>`, dashboard nem
`/promoclub`. O `interpret` conhece skills, nêo fluxos.

### Etapa 3 — render (2026-07-30)

As cinco skills de vídeo voltaram: `explicativo`, `curso`, `demo`, `reel`, `reellinnoff88-dev`,
na fila `render` (concorrência 1). Plano em
`docs/superpowers/plans/2026-07-30-etapa-3-render.md`.

**A decisêo que sustenta tudo:** render leva de 15 min a 2h, entêo o agente NêO segura a
sessêo até o fim. Ele monta o material, dispara só o render final destacado
(`nohup … || touch "<alvo>.err"`, gravando o `.pid`), declara `RENDER: <alvo>` e sai. Quem
espera é a fila — **segurando o slot**. Soltar a vaga entre um poll e outro deixaria um
segundo render ser reclamado, e os dois escreveriam na mesma GPU: é o mesmo invariante do
§7.1, dentro do bot.

Consequências que valem lembrar antes de mexer:

- **Adoçêo**: `.log` presente e `.err` ausente = trabalho EM CURSO → a tentativa seguinte
  adota em vez de disparar. `.err` presente = tentativa anterior encerrada → limpa e
  dispara de novo. Errar essa distinçêo anula o `max_tentativas` justamente no caso para o
  qual ele existe (achado na revisêo, nêo em produçêo).
- **`/cancelar` mata o render destacado** (pelo `.pid`); desligamento e perda de lease
  deixam vivo DE PROPÓSITO — é disso que a adoçêo depende.
- **Recuperaçêo de lease roda periodicamente**, nêo só no boot: com job de 2h, um `kill -9`
  seguido de restart dentro da janela do lease deixava o job preso para sempre.
- **`max_tentativas: 4`** nas skills de render: cada deploy durante um render gasta uma
  tentativa, e o requeue adota em vez de renderizar de novo.
- **Campos sêo declarados pela SKILL** (`vertical`, `curso`, `modulo`, `visuais`, `mover`),
  nêo conhecidos pelo parser — no v1 cada skill nova exigia editá-lo. Campo com
  `usa: "entrega"` (o `mover`) nêo vai ao prompt: o agente nêo move arquivo.
- **Teto de setup por skill** (`timeout_setup_segundos`): em reel o agente roda o pipeline
  criativo inteiro inline, entêo 20 min matariam todo job antes do disparo.

Da etapa 4 vieram, porque o v1 está desligado e faziam falta: duraçêo no `/status` e na
conclusêo, e `/refazer <id>`.

### Etapas 4, 5 e o promoclub (2026-07-30)

- **Etapa 4 — operaçêo.** Reentrega de notificaçêo (`notificado_em`: uma mensagem
  perdida nêo some mais), métricas de verdade no `/fila` (média por tarefa,
  retentativas, alarme de job preso comparado com o histórico da MESMA tarefa),
  teto nas consultas do painel, e `docs/herdado-do-v1.md` — o mapa que a §6.5 exige.
- **Etapa 5 — motor de fluxos.** Estado por fase/alvo no mesmo banco; "marcar fase
  feita + enfileirar a próxima" é UMA transaçêo (gancho injetado no store, porque
  `fila/` nêo pode importar `fluxos/`); definiçêo CONGELADA com o texto dos prompts
  embutido; `/refazer` seletivo; export/import; modo sombra.
- **promoclub e promoavatar** viraram repos de domínio (`flow.json` + `prompts/`).
  Os 12 públicos saíram do código do v1. `promoclub`: texto → avatar (navegador) →
  baixar → reel. `promoavatar`: texto → **PORTêO** → baixar → reel, com a fase de
  avatar feita à mêo no estúdio e `/aprovar A#N` como o "terminei".

**Título do estúdio é contrato:** `A1-mulheres-v1` (prefixo + id do fluxo + alvo +
versêo). É a chave de idempotência do download. Nome diferente = vídeo nunca
encontrado, e a fase expira em 90 min.

### Documentaçêo é regra, nêo intençêo

Todo domínio do catálogo responde ajuda: escrita (`HELP.md` no fluxo,
`<prompt>.help.md` na skill) ou DERIVADA do registro. `ajuda-dominio.test.ts`
varre os dois catálogos e falha com o nome do domínio mudo — é isso que faz virar
regra. O procedimento de entrada de domínio novo está no README.

No chat: `/ajuda <nome>` · `/<fluxo> help`.

### ⚠️ Armadilha que já apareceu TRÊS vezes neste projeto

Código **alcançável sem implementaçêo atrás**: o `promptDe` da etapa 1, o
`fluxo-agente` da etapa 5 e o `fluxo-navegador` do promoclub. Nos três casos o
validador aceitava o nome, o job era enfileirado e morria com mensagem sem
sentido — e nos três a suíte estava verde, porque os testes ackavam os jobs à mêo
sem passar pelo worker.

**Antes de dizer que uma fase/tarefa existe, rode UM job dela pelo worker.**

### Decisões da etapa 2 que mudam o desenho das próximas

- **Skill de agente roda SÍNCRONA.** O v1 disparava `nohup` e vigiava o arquivo porque a
  fila dele nêo tinha lease com heartbeat; aqui o agente vive até o fim e declara
  `RESULT: <caminho>`. **Preço:** restart ou deploy no meio de uma transcriçêo mata aquele
  job — mitigado com `max_tentativas: 2` no registry, que reexecuta do zero.
- **`resultado` do job é o CAMINHO**, nunca o stdout do agente. Sem `RESULT:` nem `ERRO:` o
  job FALHA: agente que nêo disse onde gravou é indistinguível de agente que nêo gravou.
- **Prompt é arquivo** (`prompts/*.md`), lido a cada job (editar nêo exige restart), com a
  entrada do usuário entrando saneada como variável — nunca como instruçêo (§9).
- **Registry validado no boot**: entrada inválida derruba o serviço, como checksum de
  migration divergente.

## 3. Como continuar

O plano de cutover está em §7 do spec. Resumo:

| etapa | entrega | desliga ao fim |
|---|---|---|
| ~~2~~ | ~~fila `texto`~~ | ~~`mkitexto`~~ — desligado |
| ~~3~~ | ~~fila `render`~~ | ~~`mkivideos`~~ — já estava desligado |
| 3 | fila `render`: `explicativo`, `curso`, `demo`, `reel`, `reellinnoff88-dev` | `mkivideos.service` |
| 4 | paridade operacional (help gerado, dashboard, regressões do `watcher.test.ts` do v1) | — |
| 5 | `fluxos/` + fila `navegador` + `flow.json` no `ARCKHÉclubpromover` | `/promoclub` do v1 |
| 6 | — | `ARCKHÉccvbot.service`, revogar o token antigo |

**Regra de ouro do cutover (§7.1):** nunca duas filas da mesma classe vivas. Dois renders
simultâneos disputam a mesma GPU sem saber um do outro.

Antes de escrever a etapa 3, releia a seçêo 5 — os riscos que sobraram.

## 4. Convenções que nêo sêo negociáveis

Elas foram pagas com defeitos reais durante o desenvolvimento; afrouxar qualquer uma reabre um bug
que já custou uma rodada de correçêo.

- **Relógio injetável.** Nada chama `Date.now()` fora de um `agora: Agora`. Timers de
  agendamento (`setInterval`/`setTimeout` no `index.ts`) sêo reais por natureza, mas
  parametrizados.
- **Testes usam arquivo SQLite temporário, nunca `:memory:`.** Claim atômico e WAL nêo existem em
  memória; um teste em `:memory:` passa verde sobre uma fila quebrada.
- **Nenhum teste toca a API do Telegram nem a rede.**
- **`spawn`/`execFile` sempre sem `shell: true`**, argumentos em array.
- **ESM:** todo import relativo termina em `.js`.
- **Fronteiras entre camadas** verificadas por `src/arquitetura.test.ts`, com **exatamente uma**
  exceçêo (`dominio/` → `fila/types.js`, tipo e nêo implementaçêo). Teste que cruza camadas vive em
  `src/integracao/`. Se você bater na regra, **mova o teste** — nêo alargue a lista.
- **Guarda nova exige prova por mutaçêo:** quebre a guarda, veja o teste ficar vermelho, restaure.
  Metade dos defeitos desta sessêo eram testes que passavam pelo motivo errado.

## 5. Riscos nomeados (estado depois da etapa 2)

**Fechados na etapa 2:** 1 (`promptDe`), 2 (teste de catálogo do sinal), 3 (redaçêo de
`job.erro`), 4 (portêo da fila `texto` = registry validado no boot), 5 (lista de filas em
`fila/filas.ts`). Sobra o 6 (`raizMidia` derivada). Registro do que eram, para quem for ler
os commits:

1. ~~**`promptDe` é um throw explícito**~~ (`src/index.ts`). Precisa ser substituído **no mesmo commit**
   que tornar `kind='agent'` alcançável, senêo o primeiro job de agente queima uma tentativa e
   morre com mensagem sem sentido.
2. **`ContextoTarefa.sinal` é obrigatório.** Toda tarefa nova precisa repassá-lo a todo processo
   filho e a todo `fetch`, ou reintroduz o bug do processo órfêo que a etapa 1 fechou. **Nêo há
   teste que pegue uma tarefa NOVA esquecendo** — vale um teste de catálogo que assere que toda
   entrada de `criarTarefas` aborta em até N ms.
3. **`job.erro` vai verbatim para o chat.** Inofensivo com `http.get`/`ffmpeg.thumb`; vira
   superfície de vazamento no instante em que for stderr de agente, com caminhos, prompts e
   possivelmente segredos. Decida a redaçêo **antes** do primeiro `kind='agent'`.
4. **`texto` já sobe com concorrência 2 e zero tarefas.** No momento em que um job `texto` for
   enfileirado ele executa — nêo há flag entre "registry carregado" e "jobs rodam". A etapa 2
   precisa do próprio portêo.
5. **`/fila` tem a própria lista de filas** (`comandos.ts`), separada de `CONCORRENCIAS`
   (`index.ts`). Duas fontes de verdade: acrescentar fila na etapa 2 vai omiti-la das métricas.
6. **`raizMidia` é derivada** (`join(stateDir, 'midia')`), nêo configurada. Artefatos de render
   podem querer outro volume; promover isso mexe na assinatura de `criarTarefas` de novo.

## 6. Decisões tomadas sem o dono (madrugada de 2026-07-30)

Ele autorizou decidir no lugar dele, pedindo o lado conservador e registro. Todas revisáveis:

- **Containment do `ffmpeg.thumb`** — aceitava caminho arbitrário do chat e escrevia
  `${entrada}.jpg` com `-y`: primitiva de sobrescrita. Virou raiz obrigatória com checagem ciente
  do separador (`startsWith` puro deixa `/data/midia-secreta` passar contra raiz `/data/midia`).
- **Revertida uma restriçêo minha de processo** — eu proibira tocar no store, e isso empurrou um
  handle cru do SQLite para o gateway, capaz de contornar as guardas de posse. Virou
  `FilaSqlite.priorizar()`. *Liçêo: "nêo toque no arquivo de outra task" é conveniência de
  processo, nêo regra de arquitetura.*
- **`AbortSignal` no `ContextoTarefa`** — tarefa `function` nunca produzia `Execucao`, entêo
  `abortar()` era no-op e o `ffmpeg` ficava órfêo queimando CPU após o shutdown.
- **Notificaçêo nas duas transições terminais fora do `passo()`** (recuperaçêo no boot e abort no
  desligamento), que eram silenciosas — violaçêo direta do §8.

Detalhe de cada uma, com justificativa, em
`.superpowers/sdd/2026-07-30-etapa-1-gateway-io-cpu/progress.md` (o ledger; git-ignored, só em disco).

## 7. Pendências conhecidas, nêo bloqueantes

- ~~`thumb` inalcançável~~ — resolvido: anexo do Telegram grava em `state/midia`.
- **Um teste é flaky sob carga:** `ffmpeg.test.ts > aborta o processo filho…` espera um
  arquivo de PID em até 5s e falhou uma vez na suíte cheia (passou nas 3 execuções
  seguintes). Se voltar, o conserto é a janela, nêo o código.
- **`jobsDoChat` varre `listar()` inteiro** para montar o contexto de uma pergunta — mesma
  família do problema já anotado nas métricas do `/fila`: degrada com o histórico.
- **Teto de anexo é 20 MB** (limite da API do Telegram para bots). Arquivo maior: manda o
  caminho no disco.
- `Transporte.responder` nêo checa a allowlist — um `chat_id` removido do `.env` ainda recebe a
  notificaçêo do job que ele já tinha enfileirado.
- O teste de arquitetura casa só `from '…'`: um `await import()` dinâmico atravessaria a fronteira.
  Mesma família da lacuna já anotada (ele checa imports, nêo SQL cru na camada errada).
- Métricas de `/fila` varrem `listar()`; `jobs` nunca é purgado, entêo degrada com o histórico.
- `main()` lê o `.env` dentro do `index.ts` (`lerEnv`), nêo em `config.ts`.

## 8. Como o trabalho foi conduzido (e por que manter)

Cada etapa: brainstorming → spec → plano → execuçêo task a task com subagente → revisêo por task →
revisêo final da branch → leva única de correçêo → merge. Os planos ficam em
`docs/superpowers/plans/`; o ledger de cada execuçêo em `.superpowers/sdd/<plano>/progress.md`.

O que esse processo pegou e uma leitura atenta nêo pegaria: uma exceçêo de fronteira que era código
morto (achada pela revisêo de *documentaçêo*, nêo pelas três de código), `max_tentativas` nunca
consultado no caminho de crash, `renovar()` devolvendo um booleano que ninguém lia, e vários testes
que passavam pelo motivo errado.

**Nêo confie em relatório de subagente sem verificar.** Três vezes nesta sessêo um relatório
descreveu o mecanismo errado de uma falha que ele mesmo tinha observado.

## 9. Validaçêo da etapa 2 e o que falta do cutover

A aceitaçêo do §7.4 dizia "mesma entrada nos dois bots → saída equivalente". **Ela caiu**:
o dono declarou em 2026-07-30 que nêo usa mais o sistema antigo, entêo nêo há com o que
comparar. A validaçêo virou "o novo funciona de ponta a ponta", e foi feita:

- **dois jobs `transcrever` REAIS** rodaram no serviço no ar (nêo em teste): `claude -p`
  de verdade, `transcrever_v1.py` com Whisper large-v3, artefato gravado no caminho exato
  que o prompt mandou, `RESULT:` cumprido, job `done` com o caminho em ~70s;
- o segundo passou pelo caminho de comando completo com override (`| modelo=haiku`) e
  provou o §1.5 ponta a ponta: `[job 2] motor=claude modelo=haiku esforco=low` no log e
  `perfil: claude/haiku/low` no `/status`;
- a falha de notificaçêo daquele job (`chat not found`, porque o chat era falso no teste)
  provou de lambuja que perder a notificaçêo nêo derruba o worker.

O primeiro job real é que revelou o defeito do perfil nêo gravado — corrigido em `2b4a525`+.

### Cutover: FEITO em 2026-07-30

1. `systemctl --user disable --now mkitexto` — parado e desabilitado;
2. `transcrever`/`dublar` saíram do `config/skills.json` do v1 (commit `5e8d1cc` no
   `ARCKHÉccvbot`, empurrado), com o teste do registro passando a guardar que nêo sobrou
   skill de fila `texto`. O v1 foi rebuildado e reiniciado para carregar o registro novo —
   sem isso ele continuaria oferecendo as duas no `/help` e aceitando pedido para uma fila
   morta.

Os três arquivos nêo commitados do v1 (`src/config.ts`, `src/interpret.ts`,
`src/promoclub.ts`) e os dois docs novos **continuam fora do commit**, como previsto.

**Transcrever e dublar agora só existem no bot novo.**

### ⛔ O que NêO foi provado (leia antes de dizer que está pronto)

**Nenhum dos dois fluxos rodou de verdade.** Todas as dependências foram
verificadas em 2026-07-30 e estêo de pé (skills do domínio, `HEYGEN_API_KEY`,
37 pastas `yt-pub-livesN`, stack `:99` `active`+`enabled` com Chromium vivo), o
código está no ar e a conferência em sombra passa nos dois. Mas os quatro elos
com o mundo real seguem sem prova:

1. **fase 1** — o prompt é novo; se o agente ignorar o contrato `RESULT:`, falha;
2. **fase 2 do promoclub** — o `claude --chrome` nunca subiu por este runner;
3. **fase 2.5** — o cliente do HeyGen nunca bateu na API de verdade;
4. **fase 3** — a skill `reel` nunca rodou pela fila `render` nova (na etapa 3 só
   o `explicativo` foi validado de verdade).

**Ordem sugerida, do mais barato ao mais caro:**
`/promoavatar <assunto> | alvos=mulheres` prova 1, 2.5 e 3 — os três elos que os
dois fluxos compartilham — gastando uma fase de texto, um avatar e um reel.
Depois `/promoclub <assunto> | alvos=mulheres` prova o elo do navegador, que é o
único exclusivo dele. **Nêo rodar com 12 públicos antes disso:** se a fase 1
falhar no contrato, o erro custa 12 vezes mais.

### Perguntas em aberto para o dono

- **Onde ficam os textos escritos à mêo?** Se for em `textos/<slug>/<publico>.md`
  (a convençêo da skill), entêo `| de=avatar` — você escreve, o bot gera os
  avatares — sai de graça. Se for outro lugar, o prompt da fase 2 precisa mudar.
- **O `promoclub` continua com a fase 2 automática?** Se na prática só o
  `promoavatar` for usado, o runner de navegador (`src/fila/runner-chrome.ts`) e
  a fila `navegador` deixam de ter dono — e vale apagar em vez de manter algo
  frágil que ninguém exercita. O `HELP.md` do promoclub nêo foi escrito por causa
  desta dúvida (ele responde com a ajuda derivada, que está correta).

### Antigo próximo: etapa 3 (`render`)

`explicativo`, `curso`, `demo`, `reel`, `reellinnoff88-dev`.

**O que mudou com o v1 parado:** a regra de ouro do §7.1 (nunca duas filas da mesma classe
vivas, porque dois renders disputam a mesma GPU sem saber um do outro) deixou de ser um
risco de cutover — nêo há mais fila velha para competir. Em compensaçêo, some a rede de
segurança: **enquanto a etapa 3 nêo existir, nêo há como renderizar nada**. Isso torna a
etapa 3 a prioridade, e o `mkivideos` o rollback (`systemctl --user start mkivideos`) caso
alguma coisa precise sair no meio do caminho.

Uma decisêo da etapa 2 precisa ser reexaminada antes: a execuçêo SÍNCRONA. Para transcriçêo
(minutos) o preço de perder o job num restart é aceitável. Para um render de 15 min a 2h,
nêo é óbvio — ou o `timeout_segundos` do registry sobe bastante e o deploy passa a esperar,
ou volta alguma forma de trabalho destacado com poll. Decida isso no início da etapa 3, nêo
no meio.
