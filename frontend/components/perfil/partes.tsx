import type { EstadoFormulario } from "@/app/perfil/acoes";

export function Mensagens({ estado }: { estado: EstadoFormulario }) {
    if (estado.erro) {
        return (
            <p role="alert" className="text-sm text-[#f87171]">
                {estado.erro}
            </p>
        )
    }
    if (estado.sucesso) {
        return (
            <p role="status" className="text-sm font-semibold text-[#86efac]">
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
            className="self-start rounded-lg bg-[#eac38b] px-5 py-2.5 text-sm font-semibold text-[#421a2d] transition-colors hover:bg-[#f5d6a9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffcb70] disabled:cursor-not-allowed disabled:opacity-60"
        >
            {pendente ? textoPendente : texto}
        </button>
    )
}