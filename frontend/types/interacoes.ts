import type { Midia } from "@/types/midia"

export type TipoLista = "MINHA_LISTA" | "FAVORITOS"

export interface ItemLista {
  midiaId: string
  tipo: TipoLista
  adicionadoEm: string
  midia: Midia
}

export interface StatusLista {
  midiaId: string
  naMinhaLista: boolean
  nosFavoritos: boolean
}

export interface ResumoAvaliacao {
  midiaId: string
  media: number
  total: number
  minhaNota: number | null
}

export interface AvaliacaoResposta {
  midiaId: string
  nota: number
  avaliadoEm: string
  mediaGeral: number
  totalAvaliacoes: number
}

export interface AvaliacaoUsuario {
  midiaId: string
  nota: number
  avaliadoEm: string
  midia: Midia
}
