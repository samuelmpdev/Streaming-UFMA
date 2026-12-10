import { NextRequest, NextResponse } from "next/server"
import { obterBaseApiUrl } from "@/lib/api"
import type { RespostaLogin } from "@/types/usuario"

const DURACAO_ACCESS_TOKEN_SEGUNDOS = 15 * 60
export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

interface OpcoesProxy {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  permitirAnonimo?: boolean
  mensagemPadrao?: string
}

function cookieEhHttps(request: NextRequest): boolean {
  return (
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https"
  )
}

async function lerJsonSeguro(resposta: Response): Promise<unknown> {
  const texto = await resposta.text()
  if (!texto) return null

  try {
    return JSON.parse(texto)
  } catch {
    return null
  }
}

function extrairMensagemErro(corpo: unknown, padrao: string): string {
  if (corpo && typeof corpo === "object") {
    const reg = corpo as Record<string, unknown>
    for (const chave of ["erro", "message", "detail"]) {
      const val = reg[chave]
      if (typeof val === "string" && val.trim().length > 0) {
        return val.trim()
      }
    }
  }
  return padrao
}

async function tentarRenovarToken(refreshToken: string): Promise<string | null> {
  try {
    const resposta = await fetch(`${obterBaseApiUrl()}/usuario/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    })

    if (!resposta.ok) return null
    const dados = (await resposta.json().catch(() => null)) as Partial<RespostaLogin> | null
    return typeof dados?.accessToken === "string" && dados.accessToken.length > 0
      ? dados.accessToken
      : null
  } catch {
    return null
  }
}

async function chamarBackend(
  caminho: string,
  method: string,
  body: unknown,
  accessToken?: string,
): Promise<Response> {
  const headers: Record<string, string> = {}
  const ehArquivo = body instanceof FormData
  // com FormData o fetch monta o Content-Type sozinho (precisa do boundary)
  if (body !== undefined && !ehArquivo) {
    headers["Content-Type"] = "application/json"
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  return fetch(`${obterBaseApiUrl()}${caminho}`, {
    method,
    headers,
    body: body === undefined ? undefined : ehArquivo ? body : JSON.stringify(body),
    cache: "no-store",
  })
}

export async function encaminharParaBackend(
  request: NextRequest,
  caminho: string,
  opcoes: OpcoesProxy = {},
): Promise<NextResponse> {
  const {
    method = "GET",
    body,
    permitirAnonimo = false,
    mensagemPadrao = "Não foi possível processar sua solicitação.",
  } = opcoes

  let accessToken = request.cookies.get("accessToken")?.value
  const refreshToken = request.cookies.get("refreshToken")?.value
  let tokenRenovado: string | null = null
  let limparCookies = false

  if (!accessToken && refreshToken) {
    tokenRenovado = await tentarRenovarToken(refreshToken)
    if (tokenRenovado) {
      accessToken = tokenRenovado
    } else {
      limparCookies = true
    }
  }

  if (!accessToken && !permitirAnonimo) {
    const res = NextResponse.json(
      { erro: "Faça login para continuar." },
      { status: 401 },
    )
    if (limparCookies) {
      res.cookies.delete("accessToken")
      res.cookies.delete("refreshToken")
    }
    return res
  }

  let respostaBackend: Response
  try {
    respostaBackend = await chamarBackend(caminho, method, body, accessToken)

    if (respostaBackend.status === 401 && refreshToken && !tokenRenovado) {
      tokenRenovado = await tentarRenovarToken(refreshToken)
      if (tokenRenovado) {
        accessToken = tokenRenovado
        respostaBackend = await chamarBackend(caminho, method, body, accessToken)
      } else {
        limparCookies = true
        if (permitirAnonimo) {
          respostaBackend = await chamarBackend(caminho, method, body, undefined)
        }
      }
    } else if (respostaBackend.status === 401 && permitirAnonimo && accessToken) {
      limparCookies = true
      respostaBackend = await chamarBackend(caminho, method, body, undefined)
    }
  } catch {
    return NextResponse.json(
      { erro: "Não foi possível conectar ao servidor." },
      { status: 503 },
    )
  }

  let respostaNext: NextResponse
  if (respostaBackend.status === 204) {
    respostaNext = new NextResponse(null, { status: 204 })
  } else {
    const corpo = await lerJsonSeguro(respostaBackend)
    if (!respostaBackend.ok) {
      const mensagem =
        respostaBackend.status === 401 || respostaBackend.status === 403
          ? "Sua sessão expirou. Faça login novamente."
          : extrairMensagemErro(corpo, mensagemPadrao)

      const status = respostaBackend.status === 403 ? 401 : respostaBackend.status
      respostaNext = NextResponse.json({ erro: mensagem }, { status })
    } else {
      respostaNext = NextResponse.json(corpo ?? {}, { status: respostaBackend.status })
    }
  }

  if (tokenRenovado) {
    respostaNext.cookies.set("accessToken", tokenRenovado, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: cookieEhHttps(request),
      maxAge: DURACAO_ACCESS_TOKEN_SEGUNDOS,
    })
  }

  if (limparCookies) {
    respostaNext.cookies.delete("accessToken")
    respostaNext.cookies.delete("refreshToken")
  }

  return respostaNext
}
