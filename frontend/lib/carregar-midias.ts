import { getDestaques, getEmAlta, getMidia, getMidias, getRecomendacoes } from "@/lib/api";
import { midiasExemplo } from "@/lib/mock-midias";
import { recomendarPorGeneroEDirecao } from "@/lib/recomendacoes";
import { Midia } from "@/types/midia";

const RE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function carregarMidias(): Promise<{ midias: Midia[]; usandoExemplo: boolean }> {
  try {
    const midias = await getMidias()
    if (midias.length > 0) {
      return { midias, usandoExemplo: false }
    }
  } catch (erro) {
    console.error(erro)
  }

  return { midias: midiasExemplo, usandoExemplo: true }
}

// As duas vitrines do topo do catálogo. Se o backend falhar, a barra simplesmente não aparece.
export async function carregarVitrines(): Promise<{ destaques: Midia[]; emAlta: Midia[] }> {
  const [destaques, emAlta] = await Promise.all([
    getDestaques().catch((erro) => {
      console.error(erro)
      return []
    }),
    getEmAlta(15).catch((erro) => {
      console.error(erro)
      return []
    }),
  ])

  return {
    destaques,
    // O /trending devolve os mais vistos mesmo que ninguém tenha visto nada: sem views, não é "em alta"
    emAlta: emAlta.filter((m) => (m.visualizacoes ?? 0) > 0),
  }
}

// Busca só a mídia pedida; se o backend estiver fora, procura nos dados de exemplo
export async function carregarMidia(id: string): Promise<Midia | undefined> {
  try {
    const midia = await getMidia(id)
    if (midia) return midia
  } catch (erro) {
    console.error(erro)
  }
  return midiasExemplo.find((m) => m.midiaId === id)
}

export async function carregarRecomendacoes(midia: Midia, limite = 6): Promise<Midia[]> {
  if (RE_UUID.test(midia.midiaId)) {
    try {
      return await getRecomendacoes(midia.midiaId, limite)
    } catch (erro) {
      console.error(erro)
    }
  }
  return recomendarPorGeneroEDirecao(midia, midiasExemplo, limite)
}

export async function carregarDetalhesERecomendacoes(
  id: string,
  limite = 6,
): Promise<{ midia: Midia | undefined; relacionadas: Midia[] }> {
  if (!RE_UUID.test(id)) {
    const midia = await carregarMidia(id)
    if (!midia) return { midia: undefined, relacionadas: [] }
    return { midia, relacionadas: recomendarPorGeneroEDirecao(midia, midiasExemplo, limite) }
  }

  const [midia, recomendadas] = await Promise.all([
    carregarMidia(id),
    getRecomendacoes(id, limite).catch((erro) => {
      console.error(erro)
      return null
    }),
  ])

  if (!midia) return { midia: undefined, relacionadas: [] }
  return {
    midia,
    relacionadas: recomendadas ?? recomendarPorGeneroEDirecao(midia, midiasExemplo, limite),
  }
}
