import type { ReactNode } from 'react'

/** Faixa de cores da rádio: vermelho → laranja → âmbar → amarelo, em blocos. */
export function Espectro({ className = '' }: { className?: string }) {
  return (
    <div className={`flex h-1.5 w-full ${className}`} aria-hidden="true">
      <span className="flex-[3] bg-radio" />
      <span className="flex-[2] bg-laranja" />
      <span className="flex-[1.4] bg-ambar" />
      <span className="flex-1 bg-sol" />
    </div>
  )
}

/** Formas diagonais em degradê usadas como acento (nunca atrás de texto longo). */
export function Formas({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="rpj-g" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#E20000" />
          <stop offset=".45" stopColor="#F26419" />
          <stop offset=".75" stopColor="#FF9F1C" />
          <stop offset="1" stopColor="#FFD400" />
        </linearGradient>
      </defs>
      <path d="M120 0h80v80z" fill="url(#rpj-g)" />
      <path d="M60 0h44l96 96v44z" fill="url(#rpj-g)" opacity=".55" />
      <path d="M0 0h28l172 172v28z" fill="url(#rpj-g)" opacity=".22" />
    </svg>
  )
}

export function Selo({ children, cor = 'neutro' }: { children: ReactNode; cor?: 'neutro' | 'vermelho' | 'sol' | 'verde' | 'laranja' }) {
  const c = {
    neutro: 'bg-elevado text-tinta',
    vermelho: 'bg-radio text-white',
    sol: 'bg-sol text-[#141414]',
    verde: 'bg-emerald-600 text-white',
    laranja: 'bg-laranja text-white',
  }[cor]
  return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${c}`}>{children}</span>
}

export function AoVivoPonto({ texto = 'Ao vivo' }: { texto?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-radio px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-white">
      <span className="pulso h-1.5 w-1.5 rounded-full bg-white" /> {texto}
    </span>
  )
}

export function Vazio({ icone, titulo, texto }: { icone?: ReactNode; titulo: string; texto?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-linha px-6 py-10 text-center">
      {icone && <div className="text-suave">{icone}</div>}
      <p className="font-display font-bold">{titulo}</p>
      {texto && <p className="max-w-[34ch] text-sm text-suave">{texto}</p>}
    </div>
  )
}

export function Campo({ rotulo, opcional, erro, children, dica }: { rotulo: string; opcional?: string; erro?: string; dica?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">
        {rotulo} {opcional && <span className="font-normal text-suave">({opcional})</span>}
      </span>
      {children}
      {dica && !erro && <span className="text-xs text-suave">{dica}</span>}
      {erro && <span className="text-xs font-semibold text-radio">{erro}</span>}
    </label>
  )
}

/** Barra de progresso (meta de seguidores). */
export function Progresso({ valor, alvo }: { valor: number; alvo: number }) {
  const p = Math.min(100, alvo > 0 ? (valor / alvo) * 100 : 0)
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-elevado" role="progressbar" aria-valuenow={Math.round(p)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-espectro transition-[width] duration-700" style={{ width: `${p}%` }} />
    </div>
  )
}

/** Ícone do Instagram (desenhado aqui; a biblioteca de ícones não traz marcas). */
export function IconeInstagram({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  )
}
