import { NextRequest, NextResponse } from "next/server"
import { enviarAuthParaBackend } from "@/lib/auth-server"

export async function POST(request: NextRequest) {
  let corpo: unknown
  try {
    corpo = await request.json()
  } catch {
    return NextResponse.json(
      { erro: "Requisição inválida." },
      { status: 400 },
    )
  }

  const dados = corpo as Partial<{ email: string }>
  const email = typeof dados.email === "string" ? dados.email.trim() : ""

  if (!email) {
    return NextResponse.json(
      { erro: "Digite seu e-mail." },
      { status: 400 },
    )
  }

  const resultado = await enviarAuthParaBackend<null>(
    "/usuario/esqueci-senha",
    { email },
    { 400: "Digite um e-mail válido." },
    "Não foi possível enviar o link. Tente novamente.",
  )

  if (!resultado.ok) {
    return NextResponse.json(
      { erro: resultado.erro },
      { status: resultado.status },
    )
  }

  return NextResponse.json({ ok: true }, { status: 202 })
}
