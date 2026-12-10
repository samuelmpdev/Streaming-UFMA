export type MidiaAdminResumo = {
  midiaId: string
  tipo: string
  titulo: string
  dataLancamento: string | null
  urlPoster: string | null
  status: "ATIVA" | "INATIVA"
  destaque: boolean
  origem: string | null
  visualizacoes: number
}

export type MidiaAdmin = MidiaAdminResumo & {
  sinopse: string | null
  generos: string[]
  desativadaPeloAdmin: boolean
  duracaoSegundos: number | null
  urlVideo: string | null
  classificacaoIndicativa: string | null
  uf: string | null
  fichaTecnica: Record<string, string>
}

export type DadosFilmeAdmin = {
  titulo: string
  urlVideo: string
  urlPoster: string | null
  sinopse: string | null
  dataLancamento: string | null
  duracaoSegundos: number | null
  generos: string[]
  classificacaoIndicativa: string | null
  uf: string | null
  fichaTecnica: Record<string, string>
  destaque: boolean
}
