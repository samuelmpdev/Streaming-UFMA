import { NextRequest, NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { TAG_CATALOGO } from "@/lib/api"
import { encaminharParaBackend, UUID_REGEX } from "@/lib/bff-server"

type Metodo = "GET" | "POST" | "PUT" | "PATCH"

// Encaminha para /admin/contents/... do backend (que exige ROLE_ADMIN).
// Quando muda alguma midia, derruba o cache do catalogo para a mudanca aparecer na hora.
export async function chamarAdmin(
  request: NextRequest,
  caminho: string,
  method: Metodo,
  mensagemPadrao: string,
  id?: string,
): Promise<NextResponse> {
  if (id !== undefined && !UUID_REGEX.test(id)) {
    return NextResponse.json({ erro: "Identificador inválido." }, { status: 400 })
  }

  let body: unknown
  if (method !== "GET") {
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 })
    }
  }

  const resposta = await encaminharParaBackend(request, caminho, { method, body, mensagemPadrao })
  if (method !== "GET" && resposta.ok) {
    revalidateTag(TAG_CATALOGO, { expire: 0 })
  }
  return resposta
}
