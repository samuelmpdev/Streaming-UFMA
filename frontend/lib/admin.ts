import type { DadosFilmeAdmin, MidiaAdmin, MidiaAdminResumo } from "@/types/admin"

async function pedir<T>(url: string, opcoes?: RequestInit, erroPadrao = "Não foi possível concluir a operação."): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(url, {
      ...opcoes,
      cache: "no-store",
      headers: opcoes?.body && !(opcoes.body instanceof FormData) ? { "Content-Type": "application/json" } : undefined,
    })
  } catch {
    throw new Error("Não foi possível conectar ao servidor.")
  }

  const dados = (await resposta.json().catch(() => null)) as ({ erro?: string } & T) | null
  if (!resposta.ok) throw new Error(dados?.erro || erroPadrao)
  return dados as T
}

// Sobe a imagem do pôster e devolve a URL pública dela
export async function enviarPosterAdmin(arquivo: File): Promise<string> {
  const corpo = new FormData()
  corpo.set("arquivo", arquivo)
  const resposta = await pedir<{ url: string }>(
    "/api/admin/posters",
    { method: "POST", body: corpo },
    "Não foi possível enviar a imagem.",
  )
  return resposta.url
}

export function listarMidiasAdmin() {
  return pedir<MidiaAdminResumo[]>("/api/admin/contents", undefined, "Não foi possível carregar o catálogo.")
}

export function buscarMidiaAdmin(id: string) {
  return pedir<MidiaAdmin>(`/api/admin/contents/${id}`, undefined, "Não foi possível carregar o vídeo.")
}

export function criarFilmeAdmin(dados: DadosFilmeAdmin) {
  return pedir<MidiaAdmin>("/api/admin/contents", { method: "POST", body: JSON.stringify(dados) }, "Não foi possível cadastrar o vídeo.")
}

export function salvarFilmeAdmin(id: string, dados: DadosFilmeAdmin) {
  return pedir<MidiaAdmin>(`/api/admin/contents/${id}`, { method: "PUT", body: JSON.stringify(dados) }, "Não foi possível salvar o vídeo.")
}

export function alterarStatusAdmin(id: string, ativa: boolean) {
  return pedir<MidiaAdmin>(`/api/admin/contents/${id}/status`, { method: "PATCH", body: JSON.stringify({ ativa }) })
}

export function alterarDestaqueAdmin(id: string, destaque: boolean) {
  return pedir<MidiaAdmin>(`/api/admin/contents/${id}/destaque`, { method: "PATCH", body: JSON.stringify({ destaque }) })
}
