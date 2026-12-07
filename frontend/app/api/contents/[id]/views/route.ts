import { NextResponse } from "next/server";
import { chamarBackend } from "@/lib/backend-autenticado";

const RE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Contexto = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, { params }: Contexto) {
  const { id } = await params;
  if (!RE_UUID.test(id)) {
    return new NextResponse(null, { status: 204 });
  }

  const resposta = await chamarBackend(`/contents/${encodeURIComponent(id)}/views`, {
    method: "POST",
  });

  if (!resposta.ok) {
    return NextResponse.json(
      { erro: resposta.mensagem ?? "Não foi possível registrar a visualização." },
      { status: resposta.status },
    );
  }

  return new NextResponse(null, { status: 204 });
}
