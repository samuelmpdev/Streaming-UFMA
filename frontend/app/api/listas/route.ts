import { NextRequest, NextResponse } from "next/server"
import { encaminharParaBackend, UUID_REGEX } from "@/lib/bff-server"

const TIPOS_VALIDOS = new Set(["MINHA_LISTA", "FAVORITOS"])

export async function GET(request: NextRequest) {
  const tipo = request.nextUrl.searchParams.get("tipo")
  if (tipo && !TIPOS_VALIDOS.has(tipo)) {
    return NextResponse.json({ erro: "Tipo de lista inválido." }, { status: 400 })
  }

  const caminho = tipo ? `/listas?tipo=${encodeURIComponent(tipo)}` : "/listas"
  return encaminharParaBackend(request, caminho, {
    method: "GET",
    mensagemPadrao: "Não foi possível carregar sua lista.",
  })
}

export async function POST(request: NextRequest) {
  let corpo: unknown
  try {
    corpo = await request.json()
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 })
  }

  const dados = corpo as Partial<{ midiaId: string; tipo: string }>
  const midiaId = typeof dados.midiaId === "string" ? dados.midiaId.trim() : ""
  const tipo = typeof dados.tipo === "string" ? dados.tipo.trim() : ""

  if (!UUID_REGEX.test(midiaId)) {
    return NextResponse.json(
      { erro: "Esta produção não possui identificador válido para salvar." },
      { status: 400 },
    )
  }

  if (!TIPOS_VALIDOS.has(tipo)) {
    return NextResponse.json({ erro: "Tipo de lista inválido." }, { status: 400 })
  }

  return encaminharParaBackend(request, "/listas", {
    method: "POST",
    body: { midiaId, tipo },
    mensagemPadrao: "Não foi possível adicionar à lista.",
  })
}
