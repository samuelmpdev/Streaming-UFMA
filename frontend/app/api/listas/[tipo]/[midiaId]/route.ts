import { NextRequest, NextResponse } from "next/server"
import { encaminharParaBackend, UUID_REGEX } from "@/lib/bff-server"

const TIPOS_VALIDOS = new Set(["MINHA_LISTA", "FAVORITOS"])

type Contexto = {
  params: Promise<{ tipo: string; midiaId: string }>
}

export async function DELETE(request: NextRequest, contexto: Contexto) {
  const { tipo, midiaId } = await contexto.params

  if (!TIPOS_VALIDOS.has(tipo) || !UUID_REGEX.test(midiaId)) {
    return NextResponse.json({ erro: "Parâmetros inválidos." }, { status: 400 })
  }

  return encaminharParaBackend(
    request,
    `/listas/${encodeURIComponent(tipo)}/${encodeURIComponent(midiaId)}`,
    {
      method: "DELETE",
      mensagemPadrao: "Não foi possível remover da lista.",
    },
  )
}
