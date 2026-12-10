import { NextRequest } from "next/server"
import { chamarAdmin } from "@/lib/admin-bff"

export async function GET(request: NextRequest) {
  return chamarAdmin(request, "/admin/contents", "GET", "Não foi possível carregar o catálogo.")
}

export async function POST(request: NextRequest) {
  return chamarAdmin(request, "/admin/contents", "POST", "Não foi possível cadastrar o vídeo.")
}
