import type { Metadata } from "next";
import FormMidiaAdmin from "@/components/admin/FormMidiaAdmin";

export const metadata: Metadata = {
  title: "Adicionar vídeo | UFMA Play",
}

export default function NovoVideoPage() {
  return <FormMidiaAdmin />
}
