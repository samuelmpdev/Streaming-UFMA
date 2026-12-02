import Logo from "@/components/Logo"
import CadastroForm from "@/components/CadastroForm"

export const metadata = {
  title: "Criar conta | UiRA",
}

export default function CadastroPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-fundo px-4 py-10 text-texto">
      <Logo />
      <div className="w-full max-w-sm rounded-2xl border border-dourado/20 bg-superficie p-6 shadow-sm sm:p-8">
        <h1 className="mb-6 text-xl font-semibold text-texto">Criar sua conta</h1>
        <CadastroForm />
      </div>
    </main>
  )
}
