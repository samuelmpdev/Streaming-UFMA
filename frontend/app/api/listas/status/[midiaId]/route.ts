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
      naMinhaLista: false,
      nosFavoritos: false,
    })
  }

  return encaminharParaBackend(
    request,
    `/listas/status/${encodeURIComponent(midiaId)}`,
    {
      method: "GET",
      mensagemPadrao: "Não foi possível verificar o status da lista.",
    },
  )
}
