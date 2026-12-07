import type { Midia } from "@/types/midia";

const PESO_DIRECAO = 3;
const PESO_GENERO = 1;
const VALORES_VAZIOS = new Set(["", "-", "--", "na", "n/a", "nao informado"]);

function normalizarTexto(texto: string | null | undefined): string {
  if (!texto) return "";
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function extrairGeneros(midia: Midia): Set<string> {
  const generos = new Set<string>();
  for (const genero of midia.generos ?? []) {
    const normalizado = normalizarTexto(genero);
    if (!VALORES_VAZIOS.has(normalizado)) {
      generos.add(normalizado);
    }
  }
  return generos;
}

function extrairDiretores(midia: Midia): Set<string> {
  const direcao = midia.fichaTecnica?.direcao;
  if (!direcao || VALORES_VAZIOS.has(normalizarTexto(direcao))) {
    return new Set();
  }
  const diretores = new Set<string>();
  for (const parte of direcao.split(/[,;/|&]|\s+e\s+/i)) {
    const normalizado = normalizarTexto(parte);
    if (!VALORES_VAZIOS.has(normalizado)) {
      diretores.add(normalizado);
    }
  }
  return diretores;
}

function contarIntersecao(referencia: Set<string>, candidata: Set<string>): number {
  let total = 0;
  for (const item of candidata) {
    if (referencia.has(item)) total++;
  }
  return total;
}

export function recomendarPorGeneroEDirecao(
  referencia: Midia,
  candidatas: Midia[],
  limite = 6,
): Midia[] {
  const generosRef = extrairGeneros(referencia);
  const diretoresRef = extrairDiretores(referencia);
  if (generosRef.size === 0 && diretoresRef.size === 0) return [];

  return candidatas
    .filter((m) => m.midiaId !== referencia.midiaId)
    .map((midia) => {
      const generosEmComum = contarIntersecao(generosRef, extrairGeneros(midia));
      const diretoresEmComum = contarIntersecao(diretoresRef, extrairDiretores(midia));
      const pontuacao = diretoresEmComum * PESO_DIRECAO + generosEmComum * PESO_GENERO;
      return { midia, pontuacao };
    })
    .filter((item) => item.pontuacao > 0)
    .sort((a, b) => {
      if (b.pontuacao !== a.pontuacao) return b.pontuacao - a.pontuacao;
      const viewsDiff = (b.midia.visualizacoes ?? 0) - (a.midia.visualizacoes ?? 0);
      if (viewsDiff !== 0) return viewsDiff;
      const dataDiff = (b.midia.dataLancamento ?? "").localeCompare(a.midia.dataLancamento ?? "");
      if (dataDiff !== 0) return dataDiff;
      return a.midia.titulo.localeCompare(b.midia.titulo, "pt-BR");
    })
    .slice(0, limite)
    .map((item) => item.midia);
}
