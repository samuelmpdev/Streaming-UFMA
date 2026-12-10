import { NextRequest } from "next/server"
import { chamarAdmin } from "@/lib/admin-bff"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return chamarAdmin(request, `/admin/contents/${id}/destaque`, "PATCH", "Não foi possível alterar o destaque.", id)
}
