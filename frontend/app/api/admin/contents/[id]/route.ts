import { NextRequest } from "next/server"
import { chamarAdmin } from "@/lib/admin-bff"

type Contexto = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, { params }: Contexto) {
  const { id } = await params
  return chamarAdmin(request, `/admin/contents/${id}`, "GET", "Não foi possível carregar o vídeo.", id)
}

export async function PUT(request: NextRequest, { params }: Contexto) {
  const { id } = await params
  return chamarAdmin(request, `/admin/contents/${id}`, "PUT", "Não foi possível salvar o vídeo.", id)
}
