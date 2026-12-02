import { NextRequest } from "next/server"
import { encaminharParaBackend } from "@/lib/bff-server"

export async function GET(request: NextRequest) {
  return encaminharParaBackend(request, "/avaliacoes/minhas", {
    method: "GET",
    mensagemPadrao: "Não foi possível carregar suas avaliações.",
  })
}
