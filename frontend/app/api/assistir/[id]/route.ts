import { NextRequest, NextResponse } from "next/server"
import { chamarBackend } from "@/lib/backend-autenticado"
import { carregarMidia } from "@/lib/carregar-midias"
import { idVideoEduplay, urlPlayerUfma } from "@/lib/eduplay"

const RE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type Contexto = {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: Contexto) {
  const { id } = await params
  const midia = await carregarMidia(id)
  const idEduplay = idVideoEduplay(midia?.urlVideo)

  if (!midia || !idEduplay) return NextResponse.redirect(new URL(`/assistir/${encodeURIComponent(id)}`, request.url))

  // a pagina de assistir nao abre, entao a view e registrada aqui (so conta logado, o backend exige token)
  if (RE_UUID.test(midia.midiaId)) {
    await chamarBackend(`/contents/${encodeURIComponent(midia.midiaId)}/views`, { method: "POST" })
  }

  return NextResponse.redirect(urlPlayerUfma(idEduplay))
}
