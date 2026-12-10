import type { Metadata } from "next";
import FormMidiaAdmin from "@/components/admin/FormMidiaAdmin";

export const metadata: Metadata = {
  title: "Editar vídeo | UFMA Play",
}

export default async function EditarVideoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <FormMidiaAdmin id={id} />
}
