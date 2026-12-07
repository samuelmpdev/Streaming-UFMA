import { NextRequest, NextResponse } from "next/server"
import { encaminharParaBackend, UUID_REGEX } from "@/lib/bff-server"

type Contexto = {
  params: Promise<{ midiaId: string }>
}

export async function GET(request: NextRequest, contexto: Contexto) {
  const { midiaId } = await contexto.params

  if (!UUID_REGEX.test(midiaId)) {
    return NextResponse.json({
      midiaId,
      media: 0,
      total: 0,
      minhaNota: null,
    })
  }

  return encaminharParaBackend(
    request,
    `/avaliacoes/midia/${encodeURIComponent(midiaId)}`,
    {
      method: "GET",
      permitirAnonimo: true,
      mensagemPadrao: "Não foi possível carregar as avaliações.",
    },
  )
}

export async function PUT(request: NextRequest, contexto: Contexto) {
  const { midiaId } = await contexto.params

  if (!UUID_REGEX.test(midiaId)) {
    return NextResponse.json(
      { erro: "Esta produção não possui identificador válido para avaliação." },
      { status: 400 },
    )
  }

  let corpo: unknown
  try {
    corpo = await request.json()
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 })
  }

  const nota = (corpo as Partial<{ nota: number }>)?.nota
  if (typeof nota !== "number" || !Number.isInteger(nota) || nota < 1 || nota > 5) {
    return NextResponse.json(
      { erro: "Escolha uma nota entre 1 e 5 estrelas." },
      { status: 400 },
    )
  }

  return encaminharParaBackend(
    request,
    `/avaliacoes/midia/${encodeURIComponent(midiaId)}`,
    {
      method: "PUT",
      body: { nota },
      mensagemPadrao: "Não foi possível salvar sua avaliação.",
    },
  )
}

export async function DELETE(request: NextRequest, contexto: Contexto) {
  const { midiaId } = await contexto.params

  if (!UUID_REGEX.test(midiaId)) {
    return NextResponse.json({ erro: "Identificador inválido." }, { status: 400 })
  }

  return encaminharParaBackend(
    request,
    `/avaliacoes/midia/${encodeURIComponent(midiaId)}`,
    {
      method: "DELETE",
      mensagemPadrao: "Não foi possível remover sua avaliação.",
    },
  )
}
