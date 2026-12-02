import { NextRequest } from "next/server"
import { encaminharParaBackend } from "@/lib/bff-server"

export async function GET(request: NextRequest) {
  return encaminharParaBackend(request, "/usuario/me", {
    method: "GET",
    mensagemPadrao: "Não foi possível obter os dados do usuário.",
  })
}
