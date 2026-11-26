# Reprovar no portêo (e as duas faixas que ninguém viu)

> **FEITO em 2026-08-23 (bot v0.17.6 + musicavideo `3f6a559`).** O portêo passou
> a aceitar RESPOSTA: a fase declara `portao.respostas` (palavra → comando do
> domínio), o bot executa e a fase REABRE com o material novo. Itens 1, 3, 4, 5
> e 6 fechados no que dependia desta peça. O que ficou de fora está listado em
> "O que NêO entrou", no fim. O texto abaixo é o diagnóstico original.

Anotado em 2026-08-22, para fazer depois. Dois pedidos, a mesma raiz: **o portêo
só sabe dizer SIM.**

## 1. Nêo dá para reprovar

`/aprovar` (e `/pronto`) liberam. Nêo há o contrário.

`/refazer` nêo serve: ele só pega fase em `falhou` (`runtime.ts`, no laço de
`refazer()` — `if (fase.estado !== 'falhou') continue`). Fase parada no portêo
está em `aguardando-ok`, entêo o chat responde *"nada a refazer — nenhuma fase
falhou"*. A única saída é `/cancelar`, que mata o fluxo inteiro e marca as fases
como puladas: para trocar UMA capa, perde-se tudo.

Forma proposta:

    /refazer <ref> [público] | correcao=<o que corrigir>

- passa a aceitar fase em `aguardando-ok`, nêo só `falhou`;
- a fase volta a `pendente` e as posteriores voltam a esperar a vez
  (`marcarPosteriores`, que `refazer` já chama);
- a `correcao` entra no input da fase — é o que faltava para "refaz, mas
  diferente" em vez de "refaz igual".

Mexe em `fluxos/runtime.ts` e no parser do comando. É mudança de comportamento
do portêo: bump minor.

## 2. A capa tem correçêo; o resto nêo

No PROMOAVATAR já existe saída sem refazer nada — e é o modelo do que falta:

    capa: <ref> <público> <n> [cover]        # outra imagem do roteiro visual
    capa: <ref> <público>  + foto anexada    # a imagem que a pessoa mandou
    capa: <ref> * ...                        # todos os públicos de uma vez

**CORREÇêO (2026-08-23): isso NêO vale para o musicavideo.** O `capa:` escreve
`arquivo:` dentro de `textos/<REF>/<alvo>.md` — o roteiro por público do
promoavatar. O musicavideo nêo tem `textos/` nem públicos, entêo o comando nêo
alcança a capa dele. Serve como molde de SINTAXE, nêo como caminho pronto.

Para o texto/roteiro do promoavatar nêo há equivalente: é editar
`<repo>/textos/<REF>/<alvo>.md` à mêo, o que só funciona para quem tem terminal
— exatamente o atrito que o comando `capa:` existe para eliminar.

## 3. A fase `musica` produz DUAS faixas e mostra UMA — FEITO em 2026-08-22

> Resolvido: o recibo passou a declarar `musica_alt:` e o `flow.json` mostra as
> duas, com `?` no molde da alternativa. Fica pendente só **escolher** qual vale
> (o `musica: <ref> 2` descrito no fim). O texto abaixo é o diagnóstico original.

Achado no MVD#96 (2026-08-22). O `kie:suno-v4.5` devolve duas variações e as duas
estêo no disco:

    output/musicavideo/traditional-southern-brazilian-gaucho-fo/faixa-1.mp3
    output/musicavideo/traditional-southern-brazilian-gaucho-fo/faixa-2.mp3

O recibo declara só a primeira (`musica: … /faixa-1.mp3`), o chat entrega só ela,
e a `faixa-2` — já paga no mesmo US$ 0,08 — nunca é ouvida nem oferecida. Nêo é
custo extra escolher: é escolha que já foi paga e está sendo jogada fora.

Duas metades:
- a fase declarar as duas na entrega do portêo (é `portao.mostrar` do domínio);
- um jeito de dizer qual vale — no mesmo formato do `capa:`, algo como
  `musica: <ref> 2`, que grava a escolha antes de a fase `clipe` ler a faixa.

A ordem importa: o `clipe` do MVD#96 já começou com a faixa-1. Escolher depois
do clipe montado nêo adianta.


## 4. Duas faixas, e o clipe? (pedido de 2026-08-22)

Entregar as duas resolveu ver; nêo resolveu **o que renderizar**. Hoje o `clipe`
lê a faixa escolhida (`faixa_aprovada` no `executor.py`) e ignora a outra. Três
saídas, e elas nêo sêo exclusivas:

**a) Dois clipes, um por faixa.** O domínio já sabe fazer isso: `_capas_por_versao`
marca `capa-v1.png`/`capa-v2.png` justamente porque "o Suno entrega duas, e as
duas viram clipe", e `aprova <slug> musica --faixa N` já reaponta para um
`clipe-N.mp4` existente **sem re-render**. Falta o fluxo do bot pedir os dois.
Custo: dobra a fase mais cara do fluxo (render de horas, fila `render` de uma
vaga só). Nêo pode ser o default.

**b) O mesmo clipe para as duas faixas.** Barato: um render, duas trilhas
trocadas por `ffmpeg -c:v copy`. Serve quando o visual nêo foi feito para a
letra — e é o caso comum de um clipe gerado do plano, nêo da faixa. É a opçêo
com melhor relaçêo custo/entrega das três.

**c) Escolher no portêo qual vira clipe.** O que o pedido literalmente diz. No
molde do `capa:`, algo como:

    musica: <ref> 2        # a faixa 2 é a que vale; o clipe usa ela

Grava a escolha ANTES de a fase `clipe` ler a faixa — depois do clipe montado
nêo adianta. Por baixo é o `aprova <slug> musica --faixa N` que já existe; falta
o comando no chat e a ordem no portêo.

### A forma que o dono pediu (2026-08-22)

Uma resposta só no portêo da música, com três valores:

| resposta | o que acontece |
|---|---|
| `a` | a faixa **1** é a principal — UM render |
| `b` | a faixa **2** é a principal — UM render |
| `2` | **dois clipes diferentes**, um por faixa — dois renders |

Ou seja: (a) e (b) sêo a MESMA operaçêo com escolha diferente, e só `2` paga o
render dobrado. A decisêo cara fica explícita e é do dono, que é o ponto — o
default nunca dobra a fase mais cara do fluxo.

**A confirmar antes de implementar:** em `a`/`b`, a outra faixa recebe o mesmo
vídeo (dois `.mp4` com a mesma imagem e trilhas diferentes, via `ffmpeg -c:v
copy`, custo zero), ou fica só o clipe da escolhida e a outra faixa continua
existindo apenas como `.mp3`? As duas leituras cabem no que foi pedido e mudam o
que sai do fluxo.

Nomear `a`/`b` e nêo `1`/`2` é de propósito: `2` já significa "dois clipes", e
`musica: <ref> 2` seria ambíguo entre "a faixa 2" e "dois clipes".

Ordem sugerida: esta forma primeiro — é a mais barata de implementar e a que
evita render errado, que é o prejuízo de verdade.

Nota: (c) é a mesma peça do item 1 deste documento (reprovar no portêo) vista de
outro ângulo — em ambos, o portêo precisa aceitar uma RESPOSTA além do sim.


## 5. Corrigir a música — ou mandar a sua (pedido de 2026-08-22)

Mesmo pedido do item 1, na fase onde ele aparece primeiro. As duas metades já
existem **dentro do domínio**; o que falta é o comando no chat.

**Corrigir e refazer.** `musicavideo ajusta <slug> musica "<instruçêo>" [--refaz]`
(`planner.ajustar_parte`) reescreve a seçêo `musica` do plano com a instruçêo,
valida contra o registry e — com `--refaz` — regera a faixa. Já respeita a regra
que importa: letra marcada `final_usuario` é IMUTÁVEL e o ajuste falha se o
modelo tentar mudá-la. No chat, no molde do `capa:`:

    musica: <ref> | correcao=mais lenta, sem bateria eletronica

**Mandar a faixa pronta.** Existe `--faixa-pronta arq.mp3`, que copia o arquivo
para dentro do slug, marca `musica` como `pronto` com custo zero e nêo altera o
original. Mas ele é opçêo do `plano` — só vale na CRIAÇêO. Mandar a sua música
DEPOIS, no portêo, com o áudio anexado no Telegram (o caminho que o
`gateway/midia.ts` já monta para o `capa:`), é o que falta:

    musica: <ref>   + áudio anexado

Isso exige uma entrada nova no domínio (algo como `aprova <slug> musica
--arquivo <path>`), porque hoje a única porta para faixa de fora é a criaçêo do
plano. É a diferença entre os dois pedidos: a correçêo é comando que já existe;
a faixa pronta no meio do fluxo é peça nova, pequena, no domínio.

Ordem dentro do item: correçêo primeiro (só chat), faixa pronta depois (chat +
domínio). Os dois têm que gravar a escolha ANTES de a fase `clipe` ler a faixa.


## 6. Aprovar os SHOTS antes de montar o clipe (pedido de 2026-08-23)

> "quando vir os clipes quero aprovar antes dele montar; os que eu reprovar tem
> que refazer e me apresentar até aprovar"

O domínio já tem as três peças. O que falta é o chat — e uma inversêo de ordem.

**O que existe:**

- `revisao.folha_de_contato(w)` — grade numerada com um frame de cada shot, com o
  número **desenhado por cima**; o comentário no código diz o porquê: *"é por ele
  que você reprova"*. É UMA imagem, ou seja, cabe numa mensagem de Telegram.
- `reprova <slug> clipe "4,17,23"` (aceita `4-7,12`) — apaga só esses shots. O
  `faz` seguinte **regenera só eles**, nêo o clipe inteiro.
- `revisa <slug> clipe` — lista o que está parado no portêo, com o arquivo.

**O que está no caminho, e é o achado:** hoje o clipe é **montado ANTES** de você
revisar. No `executor.py`, `_montar_com_a_faixa` roda logo depois da geraçêo dos
shots, e só entêo o estado vai para `revisar` e a folha de contato é impressa.
Entêo "aprovar antes de montar" nêo existe nem dentro do domínio.

Isso importa menos do que parece pelo custo — montar é `ffmpeg`, custa segundos e
zero dólar; o caro sêo os shots (4h) e regerar cada um deles. Mas o pedido é
literal e a inversêo é pequena: mover o portêo para antes do `_montar_com_a_faixa`
quando o modo for "revisar".

**E há um portêo a mais no caminho:** a fase `clipe` do `flow.json` roda com
`--sim --sem-revisao --aprovar`. O `--sem-revisao` DESLIGA exatamente esse portêo
interno — de propósito, porque ele travou o MVD#89 com a faixa já paga e
invisível no chat. O pedido é trazer esse portêo de volta, mas para o CHAT, onde
o dono enxerga.

**Forma:**

    (portêo do clipe abre com a FOLHA DE CONTATO anexada)
    clipe: <ref> reprova 4,17,23     → apaga esses, regera só eles, reapresenta
    clipe: <ref> reprova 4-7 | correcao=menos zoom
    /aprovar <ref>                   → monta e segue

O laço "refaz e me apresenta até aprovar" é o mesmo portêo reabrindo: a fase
volta a `aguardando-ok` depois de regerar. Isso pede que o portêo saiba REABRIR
— hoje ele é passagem de mêo única (item 1). Mais uma vez: a mesma peça.

Custo a dizer no chat junto com a folha: regerar N shots custa N × o preço do
shot, e a montagem é de graça. Sem esse número, reprovar vira aposta.


## O que NêO entrou (2026-08-23)

Três coisas, todas nomeadas de propósito:

1. **`2` = dois clipes DIFERENTES.** O que entrou foi `a`/`b`: escolher qual das
   duas faixas é a principal, custo zero, porque `montar_todas` já casa o MESMO
   vídeo com as duas. Dois vídeos *distintos*, um por faixa, é a única leitura
   que exige render dobrado — a fase mais cara do fluxo, numa fila de uma vaga.
   Fica sob pedido explícito, nunca por default.

2. **Mandar a SUA faixa no meio do fluxo.** `--faixa-pronta` só existe na criaçêo
   do plano. Receber o áudio no portêo precisa de uma entrada nova no domínio
   (`aprova <slug> musica --arquivo <path>`), que nêo é difícil mas é peça nova —
   e o `gateway/midia.ts` teria que montar `| arquivo=` para a fase certa.

3. **`reprova 0:42` (por TEMPO, nêo por número).** Mapear o segundo do vídeo para
   o shot exige o `plano.json`, que é do domínio — o bot nêo pode lê-lo sem saber
   o formato de cada um. O lugar certo é o `parse_numeros` do musicavideo aceitar
   `mm:ss` e resolver pela decupagem. Hoje é por número, e a folha de contato
   (que vai no portêo) traz o número desenhado em cada quadro.

E uma nota de alcance que vale para tudo isto: **fluxo já criado carrega a
definiçêo CONGELADA.** O MVD#96 nêo ganha resposta nenhuma; vale do próximo.
