import type { EstadoFormulario } from "@/app/perfil/acoes";

export function Mensagens({ estado }: { estado: EstadoFormulario }) {
    if (estado.erro) {
        return (
            <p role="alert" className="text-sm text-erro">
                {estado.erro}
            </p>
        )
    }
    if (estado.sucesso) {
        return (
            <p role="status" className="text-sm font-semibold text-sucesso">
                {estado.sucesso}
            </p>
        )
    }
    return null
}

export function BotaoEnviar({
    pendente,
    texto,
    textoPendente,
}: {
    pendente: boolean
    texto: string
    textoPendente: string
}) {
    return (
        <button
            type="submit"
            disabled={pendente}
            className="self-start rounded-lg bg-botao px-5 py-2.5 text-sm font-semibold text-botao-texto transition-colors hover:bg-botao-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco disabled:cursor-not-allowed disabled:opacity-60"
        >
            {pendente ? textoPendente : texto}
        </button>
    )
}
