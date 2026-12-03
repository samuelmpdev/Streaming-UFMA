import Link from "next/link"
import Logo from "@/components/Logo"
import RedefinirSenhaForm from "@/components/RedefinirSenhaForm"

export const metadata = {
  title: "Criar senha nova | UiRA",
  referrer: "no-referrer",
}

type Props = {
  searchParams: Promise<{ token?: string }>
}

export default async function RedefinirSenhaPage({ searchParams }: Props) {
  const { token } = await searchParams

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-fundo px-4 py-10 text-texto">
      <Logo />
      <div className="w-full max-w-sm rounded-2xl border border-dourado/20 bg-superficie p-6 shadow-sm sm:p-8">
        <h1 className="mb-6 text-xl font-semibold text-texto">Criar senha nova</h1>
        {token ? (
          <RedefinirSenhaForm token={token} />
        ) : (
          <div className="flex flex-col gap-4 text-sm text-texto-suave">
            <p>Este link está incompleto. Abra o link do e-mail de novo ou peça um novo.</p>
            <Link href="/esqueci-senha" className="font-semibold text-dourado hover:underline">
              Pedir um link novo
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
