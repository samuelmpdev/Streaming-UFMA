import Logo from "@/components/Logo"
import LoginForm from "@/components/LoginForm"

export const metadata = {
  title: "Entrar | UiRA",
}

type Props = {
  searchParams: Promise<{ cadastro?: string; senha?: string; destino?: string }>
}

export default async function LoginPage({ searchParams }: Props) {
  const { cadastro, senha, destino } = await searchParams

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-fundo px-4 py-10 text-texto">
      <Logo />
      <div className="w-full max-w-sm rounded-2xl border border-dourado/20 bg-superficie p-6 shadow-sm sm:p-8">
        <h1 className="mb-6 text-xl font-semibold text-texto">Entrar na sua conta</h1>
        <LoginForm contaCriada={cadastro === "sucesso"} senhaRedefinida={senha === "redefinida"} destino={destino} />
      </div>
    </main>
  )
}
