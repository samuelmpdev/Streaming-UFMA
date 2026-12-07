import { NextRequest, NextResponse } from "next/server"
import { obterBaseApiUrl } from "@/lib/api"
import { COOKIE_ACCESS, COOKIE_REFRESH } from "@/lib/sessao"

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get(COOKIE_ACCESS)?.value

  if (accessToken) {
    await fetch(`${obterBaseApiUrl()}/usuario/logout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    }).catch(() => null)
  }

  const resposta = new NextResponse(null, { status: 204 })

  resposta.cookies.delete(COOKIE_ACCESS)
  resposta.cookies.delete(COOKIE_REFRESH)

  return resposta
}