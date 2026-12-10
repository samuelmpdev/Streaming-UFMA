import { NextRequest, NextResponse } from "next/server"
import { encaminharParaBackend } from "@/lib/bff-server"

// a Vercel recusa corpo acima de 4,5 MB, entao o limite fica um pouco abaixo disso
const TAMANHO_MAXIMO = 4 * 1024 * 1024

export async function POST(request: NextRequest) {
  let formulario: FormData
  try {
    formulario = await request.formData()
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 })
  }

  const arquivo = formulario.get("arquivo")
  if (!(arquivo instanceof File) || arquivo.size === 0) {
    return NextResponse.json({ erro: "Escolha uma imagem." }, { status: 400 })
  }
  if (arquivo.size > TAMANHO_MAXIMO) {
    return NextResponse.json({ erro: "A imagem deve ter no máximo 4 MB." }, { status: 400 })
  }

  const envio = new FormData()
  envio.set("arquivo", arquivo, arquivo.name)
  return encaminharParaBackend(request, "/admin/posters", {
    method: "POST",
    body: envio,
    mensagemPadrao: "Não foi possível enviar a imagem.",
  })
}
