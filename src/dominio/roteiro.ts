// Leitura do roteiro que a fase de texto grava, para o portêo de revisêo.
//
// O formato é contrato da skill `ARCKHÉclub-textos` (seções FALA / SOBREPOSIÇÕES
// / ESTRUTURA), nêo invençêo do bot. Aqui só se extrai a FALA — é o único
// pedaço que vai para o HeyGen, e é por isso que a mensagem do portêo nêo pode
// mandar o arquivo inteiro: quem cola no estúdio precisa do texto falado, nêo
// das sobreposições de tela (que sêo instruçêo para a fase de reel).
//
// Puro de propósito: quem lê disco é o runtime, que injeta o conteúdo. Assim
// esta regra é testável sem tocar em arquivo.

/** Começo da seçêo falada. O `###` é do template da skill; o resto do título
 * varia ("FALA (texto para o HeyGen — falar exatamente isto)"), entêo casa-se
 * pelo prefixo e nêo pela linha inteira. */
const CABECALHO_FALA = /^#{2,4}\s*FALA\b/i;

/** Qualquer cabeçalho markdown encerra a seçêo — `### SOBREPOSIÇÕES`, o
 * `## Versêo 2` de um arquivo antigo, ou o `## ESTRUTURA` do fim. */
const CABECALHO = /^#{1,6}\s/;

/**
 * A PRIMEIRA fala do arquivo.
 *
 * "Primeira" e nêo "a da versêo N" porque o pipeline passou a gerar UMA versêo
 * por público (um vídeo por público, já que `tituloEstudio` nomeia um só). Ler
 * a primeira mantém os arquivos ANTIGOS — os que ainda têm três versões —
 * legíveis pelo portêo em vez de quebrá-los.
 *
 * Devolve `null` quando nêo há seçêo de fala: o chamador precisa distinguir
 * "nêo achei" de "achei vazio", porque um público sem texto tem que aparecer
 * como falta no chat, nêo sumir da lista.
 */
export function primeiraFala(markdown: string): string | null {
  const linhas = markdown.split(/\r?\n/);
  const inicio = linhas.findIndex((l) => CABECALHO_FALA.test(l));
  if (inicio < 0) return null;

  const corpo: string[] = [];
  for (const linha of linhas.slice(inicio + 1)) {
    if (CABECALHO.test(linha)) break;
    corpo.push(linha);
  }
  const texto = corpo.join('\n').trim();
  return texto || null;
}
