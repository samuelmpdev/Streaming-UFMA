import { MidiaResumo } from "@/types/midia";

export type Trilho = {
    titulo: string
    subtitulo: string
    midias: MidiaResumo[]
    genero?: string
    semVerTodos?: boolean
}

type Vitrines = {
    destaques?: MidiaResumo[]
    emAlta?: MidiaResumo[]
}

const MINIMO_POR_TRILHO = 5
const MAXIMO_POR_TRILHO = 15
const MAXIMO_DE_GENEROS = 8

function chaveGenero(genero: string) {
    return genero.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase()
}

function maisRecentesPrimeiro(a: MidiaResumo, b: MidiaResumo) {
    return (b.dataLancamento ?? "").localeCompare(a.dataLancamento ?? "")
}

export function montarTrilhos(midias: MidiaResumo[], vitrines: Vitrines = {}): Trilho[] {
    const grupos = new Map<string, { midias: MidiaResumo[]; grafias: Map<string, number> }>()

    for (const midia of midias) {
        for (const genero of midia.generos) {
            if (!genero.trim()) continue
            const chave = chaveGenero(genero)
            const grupo = grupos.get(chave) ?? { midias: [] as MidiaResumo[], grafias: new Map<string, number>() }
            grupo.midias.push(midia)
            grupo.grafias.set(genero, (grupo.grafias.get(genero) ?? 0) + 1)
            grupos.set(chave, grupo)
        }
    }

    const trilhosGenero = [...grupos.values()]
        .filter((g) => g.midias.length >= MINIMO_POR_TRILHO)
        .sort((a, b) => b.midias.length - a.midias.length)
        .slice(0, MAXIMO_DE_GENEROS)
        .map((g) => {
            const [genero] = [...g.grafias.entries()].sort((a, b) => b[1] - a[1])[0]
            return {
                titulo: genero,
                subtitulo: `${g.midias.length} ${g.midias.length === 1 ? "título" : "títulos"}`,
                midias: [...g.midias].sort(maisRecentesPrimeiro).slice(0, MAXIMO_POR_TRILHO),
                genero,
            }
        })

    const recentes: Trilho = {
        titulo: "Lançamentos mais recentes",
        subtitulo: "Novidades no catálogo",
        midias: midias.filter((m) => m.dataLancamento).sort(maisRecentesPrimeiro).slice(0, MAXIMO_POR_TRILHO),
    }

    const vitrinesDoTopo: Trilho[] = [
        {
            titulo: "Destaques",
            subtitulo: "Escolhas da curadoria",
            midias: (vitrines.destaques ?? []).slice(0, MAXIMO_POR_TRILHO),
            semVerTodos: true,
        },
        {
            titulo: "Em alta",
            subtitulo: "Os mais assistidos",
            midias: (vitrines.emAlta ?? []).slice(0, MAXIMO_POR_TRILHO),
            semVerTodos: true,
        },
    ].filter((t) => t.midias.length > 0)

    return [
        ...vitrinesDoTopo,
        ...[recentes, ...trilhosGenero].filter((t) => t.midias.length >= MINIMO_POR_TRILHO),
    ]
}