import type { ReactNode } from 'react'

export function Interruptor({ ligado, onChange, rotulo }: { ligado: boolean; onChange: (v: boolean) => void; rotulo: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-1.5">
      <span className="text-sm font-semibold">{rotulo}</span>
      <button type="button" role="switch" aria-checked={ligado} onClick={() => onChange(!ligado)}
        className={`relative h-7 w-12 flex-none rounded-full transition ${ligado ? 'bg-emerald-600' : 'bg-elevado ring-1 ring-linha'}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${ligado ? 'left-6' : 'left-1'}`} />
      </button>
    </label>
  )
}

export function Bloco({ titulo, acao, children, className = '' }: { titulo: ReactNode; acao?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`cartao p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-black">{titulo}</h2>
        {acao}
      </div>
      {children}
    </section>
  )
}

export function Abas<T extends string>({ valor, opcoes, onChange }: { valor: T; opcoes: [T, ReactNode][]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-xl bg-elevado p-1 [scrollbar-width:none]">
      {opcoes.map(([v, r]) => (
        <button key={v} onClick={() => onChange(v)} aria-pressed={valor === v}
          className={`flex flex-none items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition ${valor === v ? 'bg-superficie text-tinta shadow-sm' : 'text-suave hover:text-tinta'}`}>
          {r}
        </button>
      ))}
    </div>
  )
}

/** Confirmação simples antes de ações que não dá para desfazer. */
export const confirmar = (texto: string) => window.confirm(texto)

export function Contador({ n }: { n: number }) {
  if (!n) return null
  return <span className="rounded-full bg-radio px-1.5 py-px text-[11px] font-black text-white tabular-nums">{n}</span>
}
