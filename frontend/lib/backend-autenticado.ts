import { cookies } from "next/headers";
import { obterBaseApiUrl } from "@/lib/api";
import { COOKIE_ACCESS } from "@/lib/sessao";

export type RespostaBackend<T> =
  | { ok: true; status: number; dados: T | null }
  | { ok: false; status: number; mensagem?: string }

export async function chamarBackend<T>(
  caminho: string,
  opcoes: { method?: string; corpo?: unknown } = {},
): Promise<RespostaBackend<T>> {
  const token = (await cookies()).get(COOKIE_ACCESS)?.value
  if (!token) return { ok: false, status: 401 }

  let resposta: Response
  try {
    resposta = await fetch(`${obterBaseApiUrl()}${caminho}`, {
      method: opcoes.method ?? "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        ...(opcoes.corpo !== undefined && { "Content-Type": "application/json" }),
      },
      body: opcoes.corpo !== undefined ? JSON.stringify(opcoes.corpo) : undefined,
      cache: "no-store",
    })
  } catch {
    return { ok: false, status: 503, mensagem: "Não foi possível conectar ao servidor." }
  }

  const texto = await resposta.text()
  let corpo: unknown = null
  try {
    corpo = texto ? JSON.parse(texto) : null
  } catch {
    corpo = null
  }

  if (!resposta.ok) {
    return { ok: false, status: resposta.status, mensagem: mensagemDoErro(corpo) }
  }
  return { ok: true, status: resposta.status, dados: corpo as T | null }
}

function mensagemDoErro(corpo: unknown): string | undefined {
  if (!corpo || typeof corpo !== "object") return undefined
  for (const chave of ["erro", "message", "detail"]) {
    const valor = (corpo as Record<string, unknown>)[chave]
    if (typeof valor === "string" && valor.trim() && !/^(Unauthorized|Bad Request|Forbidden|Internal Server Error|No message available)$/.test(valor)) {
      return valor.trim()
    }
  }
  return undefined
}