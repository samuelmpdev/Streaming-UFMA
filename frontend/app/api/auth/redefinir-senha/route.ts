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

  const dados = corpo as Partial<{ token: string; novaSenha: string }>
  const token = typeof dados.token === "string" ? dados.token.trim() : ""
  const novaSenha = typeof dados.novaSenha === "string" ? dados.novaSenha : ""

  if (!token || !novaSenha) {
    return NextResponse.json(
      { erro: "Link inválido ou senha não informada." },
      { status: 400 },
    )
  }

  const resultado = await enviarAuthParaBackend<null>(
    "/usuario/redefinir-senha",
    { token, novaSenha },
    { 400: "Link inválido ou expirado. Peça um novo." },
    "Não foi possível redefinir a senha. Tente novamente.",
  )

  if (!resultado.ok) {
    return NextResponse.json(
      { erro: resultado.erro },
      { status: resultado.status },
    )
  }

  return NextResponse.json({ ok: true })
}
