import { useState } from 'react'
import { Check, EyeOff, Star, Trash2, X } from 'lucide-react'
import { api } from '../../shared/backend'
import { origem, type Foto } from '../../shared/tipos'
import { haQuanto } from '../../shared/util'
import { Abas, confirmar } from '../ui'

export function ModFotos({ fotos }: { fotos: Foto[] }) {
  const [aba, setAba] = useState<'pendente' | 'aprovada'>('pendente')
  const lista = fotos.filter((f) => f.status === aba)
  const marcadas = fotos.filter((f) => f.status === 'aprovada' && f.naTela).length
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Abas valor={aba} onChange={setAba} opcoes={[['pendente', `Para revisar (${fotos.filter((f) => f.status === 'pendente').length})`], ['aprovada', `No mural (${fotos.filter((f) => f.status === 'aprovada').length})`]]} />
        {aba === 'aprovada' && <p className="text-sm text-suave"><Star size={14} className="inline fill-sol text-sol" /> {marcadas} marcadas para o telão</p>}
      </div>
      {!lista.length && <p className="py-10 text-center text-suave">Nenhuma foto aqui.</p>}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {lista.map((f) => (
          <li key={f.id} className="cartao overflow-hidden">
            <div className="relative">
              <a href={f.url} target="_blank" rel="noreferrer"><img src={f.url} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" /></a>
              {aba === 'aprovada' && (
                <button onClick={() => api.atualizarFoto(f.id, { naTela: !f.naTela })} aria-pressed={f.naTela} title={f.naTela ? 'Tirar do telão' : 'Marcar para o telão'}
                  className={`absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full ${f.naTela ? 'bg-sol text-[#141414]' : 'bg-black/55 text-white'}`}>
                  <Star size={17} className={f.naTela ? 'fill-current' : ''} />
                </button>
              )}
            </div>
            <div className="p-3">
              <p className="truncate text-sm font-bold">{f.nome}{f.instagram && <span className="font-normal text-suave"> · @{f.instagram}</span>}</p>
              {origem(f) && <p className="truncate text-xs text-suave">{origem(f)}</p>}
              {f.legenda && <p className="truncate text-xs italic text-suave">{f.legenda}</p>}
              <p className="text-xs text-suave">{haQuanto(f.criadoEm)}</p>
              <div className="mt-2 flex gap-1.5">
                {aba === 'pendente' ? <>
                  <button onClick={() => api.atualizarFoto(f.id, { status: 'aprovada' })} className="btn flex-1 bg-emerald-600 px-2 py-2 text-sm text-white" aria-label="Aprovar"><Check size={16} /></button>
                  <button onClick={() => api.atualizarFoto(f.id, { status: 'recusada' })} className="btn-fantasma flex-1 px-2 py-2 text-sm" aria-label="Recusar"><X size={16} /></button>
                </> : <button onClick={() => api.atualizarFoto(f.id, { status: 'pendente', naTela: false })} className="btn-fantasma flex-1 px-2 py-2 text-sm"><EyeOff size={15} /> Tirar</button>}
                <button onClick={() => confirmar('Excluir esta foto para sempre? Não dá para desfazer.') && api.removerFoto(f)} className="btn-fantasma px-2 py-2 text-sm" aria-label="Excluir"><Trash2 size={15} /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
