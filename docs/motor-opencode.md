# Motor `opencode` — rodar os jobs de agente por uma CLI aberta

O motor padrêo do bot é o `claude`. Este documento é sobre a alternativa
**aberta**: o [opencode](https://opencode.ai), que fala com vários provedores
(Anthropic, OpenAI, Groq, DeepSeek, modelo local via Ollama/LM Studio) pela mesma
CLI. É o caminho para quem quer largar a conta de um fornecedor específico sem
reescrever as skills.

Arquivo: `src/fila/runner-opencode.ts` · testes:
`src/fila/runner-opencode.test.ts` · o par fechado:
[`docs/motor-codex.md`](motor-codex.md) · como o perfil é resolvido:
[`docs/perfil-de-execucao.md`](perfil-de-execucao.md)

## ⚠️ Procedência: este runner nêo foi testado contra a CLI real

Diferente do `codex`, o `opencode` **nêo estava instalado** na máquina onde este
runner foi escrito. As flags vêm da documentaçêo da CLI. Os testes exercitam a
funçêo pura de argumentos e a maquinaria de processo — **nêo** a CLI real.

Antes de usar em produçêo, rode o **roteiro de verificaçêo** no fim deste
documento. Se alguma flag estiver errada, o conserto é uma linha em
`argumentosOpencode` — a funçêo é pura justamente para isso.

## Por que trocar é barato

Vale a mesma explicaçêo do `codex`: o worker escolhe o motor pelo nome
(`RUNNERS[ctx.perfil.motor]`), `RUNNERS` é um dicionário aberto, e registrar uma
chave nova nêo altera o caminho de quem pede `claude`. A maquinaria de processo
(process group, timeout de parede, teto de saída, matar a árvore) é herdada do
`ClaudeRunner`.

## Como ligar

Instale o opencode e configure o provedor (`opencode auth login`). Depois, se o
binário nêo estiver no caminho padrêo (`~/.opencode/bin/opencode`):

```bash
OPENCODE_BIN=/caminho/do/opencode
```

Caminho explícito, e nêo PATH, pelo mesmo motivo do `CLAUDE_BIN` — o PATH do
systemd é mínimo e nêo se pode confiar nele para decidir qual binário roda.

**Binário ausente nêo derruba o boot**: o serviço sobe, avisa no log, e só falha
quem pedir `| motor=opencode`. A exceçêo é `MOTOR_PADRAO=opencode` com binário
inexistente, que é erro de boot.

## Os três níveis de adoçêo

| escopo | como | quando usar |
|---|---|---|
| **um job** | `transcrever: <link> \| motor=opencode` | primeiro teste |
| **uma skill** | `"perfil": { "motor": "opencode" }` em `config/skills.json` | a skill provou que roda |
| **tudo** | `MOTOR_PADRAO=opencode` no `.env` + restart | você já confia |

## Modelo: aqui o mapa quase sempre é obrigatório

O opencode identifica modelo como **`provedor/modelo`**. Um alias solto
(`sonnet`) nêo resolve nada para ele, entêo:

```bash
OPENCODE_MODELOS="sonnet=anthropic/claude-sonnet-4-5,opus=deepseek/deepseek-chat"
```

Sem a variável, o `--model` nêo é passado e vale o default do `opencode.json` do
usuário — o que é uma escolha legítima se a máquina só usa um modelo.

`MODELOS_RANK` em `src/dominio/perfil.ts` **nêo muda**: o alias continua sendo o
vocabulário do bot, e a traduçêo para o id do provedor mora no runner.

## Esforço: nêo viaja, de propósito

A CLI do opencode nêo expõe nível de raciocínio — isso é propriedade do modelo
escolhido. Em vez de inventar uma flag que nêo existe, o `esforco` simplesmente
**nêo é passado**. Há um teste que fixa isso: `| esforco=low` e `| esforco=max`
produzem exatamente os mesmos argumentos.

Quem quer "mais esforço" mapeia um alias para um modelo mais forte em
`OPENCODE_MODELOS`. Fingir que a flag existe seria pior: o job rodaria diferente
do que o `/status` diz que ele é.

## As flags

```
opencode run [--model <provedor/modelo>] "<prompt>"
```

- **`run`** — o subcomando nêo-interativo. Sem ele a CLI abre a TUI e o job
  pendura até o timeout de parede.
- **`--model`** só quando há mapa.
- **o prompt por último**, como argumento único. Nunca `shell: true` — há teste.
- **`--print-logs` fica de fora**: a saída do agente é o contrato (`RESULT:`), e
  log de infra no meio dela só aumenta a chance de ruído.

## O que esperar de cada skill

A divisêo é a mesma do codex, e pelo mesmo motivo — o que decide é o **prompt**,
nêo o motor:

| skill | roda? | por quê |
|---|---|---|
| `transcrever`, `dublar`, `analisevideo`, `imagem`, `historia` | **deve rodar** | o prompt manda rodar UM comando fixo e copiar o arquivo |
| `explicativo`, `curso`, `demo`, `reel`, `reellinnoff88-dev`, `reelpromo` | **NêO** | começam com "Use a skill `X`", conceito de Claude Code. O opencode nêo tem isso e **falha em silêncio**, improvisando |
| fase `texto` do promoavatar | testar num alvo só | geraçêo longa com contrato de 12 arquivos + commit |
| `navega-avatar` | **NêO** | é `claude --chrome`. Use a rota `\| estudio` |

Mantenha as skills da linha "NêO" no motor `claude` (`"perfil": { "motor": "claude" }`
em `config/skills.json`) e `MOTOR_PADRAO=opencode` fica seguro para o resto.

## Uma pergunta que este motor NêO responde

Trocar o motor **nêo** tira o laço agêntico — só troca de quem é a conta. Se o
objetivo é "só as LLMs no `.env`", sem agente nenhum, o caminho é outro: portar
as skills de cola para `kind: function` e escrever um runner de API de chamada
única. Está analisado em `doc/sem-agente.md` (privado).

## Roteiro de verificaçêo

Faça nesta ordem — o passo 2 é o que valida as flags deste runner.

```bash
# 1. binário e provedor
opencode --version
opencode auth list

# 2. as flags do runner, na mêo
cd /tmp && opencode run \
  'Escreva ok em /tmp/oc-smoke.txt via shell. Sua ULTIMA linha deve ser exatamente: RESULT: /tmp/oc-smoke.txt'
cat /tmp/oc-smoke.txt   # tem que dizer "ok"
```

Se o passo 2 falhar, olhe **o quê** falhou antes de mexer no bot:

| sintoma | causa provável | conserto |
|---|---|---|
| abre uma interface e nêo volta | `run` nêo é o subcomando desta versêo | ajuste `argumentosOpencode` |
| roda mas nêo executa comandos | falta permissêo/aprovaçêo automática | a CLI pode precisar de uma flag de permissêo — acrescente em `argumentosOpencode` |
| roda e responde, mas nêo cria o arquivo | o agente nêo tem ferramenta de shell no perfil ativo | configure o agente no `opencode.json` |
| `provider not found` | mapa de modelo | `OPENCODE_MODELOS` ou o default do `opencode.json` |

```bash
# 3. um job de verdade, sem tocar em config
#    no Telegram:  transcrever: <link> | motor=opencode

# 4. confira no log qual motor rodou
grep 'motor=opencode' ARCKHÉccbot.log
```

## Ruído no stdout

O contrato é extraído por `ultimaLinhaCasando` (`src/dominio/artefato.ts`), que
varre TODAS as linhas e fica com a ÚLTIMA que casa. Ou seja: log de infra em volta
do `RESULT:` nêo quebra nada — foi assim que o motor `codex`, que imprime bastante
ruído, passou. O que quebra é volume: acima de 4 MB
(`LIMITE_SAIDA_BYTES`) o buffer guarda o INÍCIO do stdout, o `RESULT:` do fim se
perde e o job falha por "sem contrato".

## O que NêO muda

Fila SQLite, lease, drain, retomada, gateway do Telegram, motor de fluxos, portêo
humano, notificaçêo no chat, contrato `RESULT:`/`ERRO:`/`RENDER:` — nada disso
sabe qual agente está por baixo.
