import type { InputHTMLAttributes } from "react"

interface CampoFormularioProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  rotulo: string
  erro?: string
}

export default function CampoFormulario({
  id,
  rotulo,
  erro,
  ...props
}: CampoFormularioProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-texto">
        {rotulo}
      </label>
      <input
        id={id}
        name={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${id}-erro` : undefined}
        className={`rounded-lg border bg-fundo px-3 py-2.5 text-texto outline-none transition-colors placeholder:text-texto-discreto focus:ring-2 focus:ring-foco/30 ${
          erro
            ? "border-erro"
            : "border-borda-campo focus:border-dourado"
        }`}
        {...props}
      />
      {erro && (
        <p id={`${id}-erro`} className="text-sm text-erro">
          {erro}
        </p>
      )}
    </div>
  )
}
