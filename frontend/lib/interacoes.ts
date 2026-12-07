import type {
  AvaliacaoResposta,
  AvaliacaoUsuario,
  ItemLista,
  ResumoAvaliacao,
  StatusLista,
  TipoLista,
} from "@/types/interacoes"
import type { Usuario } from "@/types/usuario"

export class ErroNaoAutenticado extends Error {
  constructor(mensagem = "Faça login para continuar.") {
    super(mensagem)
    this.name = "ErroNaoAutenticado"
  }
}

async function requisitar<T>(
  url: string,
  opcoes?: RequestInit,
  erroPadrao = "Não foi possível concluir a operação.",
): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(url, {
      ...opcoes,
      headers: {
        ...(opcoes?.body ? { "Content-Type": "application/json" } : {}),
        ...(opcoes?.headers ?? {}),
      },
    })
  } catch {
    throw new Error("Não foi possível conectar ao servidor.")
  }

  if (resposta.status === 204) {
    return undefined as T
  }

  const dados = (await resposta.json().catch(() => null)) as
    | ({ erro?: string } & T)
    | null

  if (resposta.status === 401) {
    throw new ErroNaoAutenticado(dados?.erro || "Faça login para continuar.")
  }

  if (!resposta.ok) {
    throw new Error(dados?.erro || erroPadrao)
  }

  return dados as T
}

export async function obterUsuarioAtual(): Promise<Usuario | null> {
  try {
    const resposta = await fetch("/api/auth/me", { cache: "no-store" })
    if (!resposta.ok) return null
    const dados = (await resposta.json().catch(() => null)) as Partial<Usuario> | null
    return dados?.userId ? (dados as Usuario) : null
  } catch {
    return null
  }
}

export async function fazerLogout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => null)
}

export async function listarItensLista(tipo?: TipoLista): Promise<ItemLista[]> {
  const query = tipo ? `?tipo=${encodeURIComponent(tipo)}` : ""
  return requisitar<ItemLista[]>(
    `/api/listas${query}`,
    { cache: "no-store" },
    "Não foi possível carregar sua lista.",
  )
}

export async function buscarStatusLista(midiaId: string): Promise<StatusLista | null> {
  try {
    return await requisitar<StatusLista>(
      `/api/listas/status/${encodeURIComponent(midiaId)}`,
      { cache: "no-store" },
    )
  } catch (erro) {
    if (erro instanceof ErroNaoAutenticado) return null
    throw erro
  }
}

export async function adicionarNaLista(
  midiaId: string,
  tipo: TipoLista,
): Promise<ItemLista> {
  return requisitar<ItemLista>(
    "/api/listas",
    {
      method: "POST",
      body: JSON.stringify({ midiaId, tipo }),
    },
    "Não foi possível adicionar à lista.",
  )
}

export async function removerDaLista(
  midiaId: string,
  tipo: TipoLista,
): Promise<void> {
  return requisitar<void>(
    `/api/listas/${encodeURIComponent(tipo)}/${encodeURIComponent(midiaId)}`,
    { method: "DELETE" },
    "Não foi possível remover da lista.",
  )
}

export async function buscarResumoAvaliacao(
  midiaId: string,
): Promise<ResumoAvaliacao> {
  return requisitar<ResumoAvaliacao>(
    `/api/avaliacoes/midia/${encodeURIComponent(midiaId)}`,
    { cache: "no-store" },
    "Não foi possível carregar as avaliações.",
  )
}

export async function avaliarMidia(
  midiaId: string,
  nota: number,
): Promise<AvaliacaoResposta> {
  return requisitar<AvaliacaoResposta>(
    `/api/avaliacoes/midia/${encodeURIComponent(midiaId)}`,
    {
      method: "PUT",
      body: JSON.stringify({ nota }),
    },
    "Não foi possível salvar sua avaliação.",
  )
}

export async function removerAvaliacao(midiaId: string): Promise<void> {
  return requisitar<void>(
    `/api/avaliacoes/midia/${encodeURIComponent(midiaId)}`,
    { method: "DELETE" },
    "Não foi possível remover sua avaliação.",
  )
}

export async function listarMinhasAvaliacoes(): Promise<AvaliacaoUsuario[]> {
  return requisitar<AvaliacaoUsuario[]>(
    "/api/avaliacoes/minhas",
    { cache: "no-store" },
    "Não foi possível carregar suas avaliações.",
  )
}
