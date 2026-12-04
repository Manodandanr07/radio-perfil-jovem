import { useState } from 'react'
import { Check, EyeOff, Trash2, X } from 'lucide-react'
import { api } from '../../shared/backend'
import type { Foto } from '../../shared/tipos'
import { haQuanto } from '../../shared/util'
import { Abas, confirmar } from '../ui'

export function ModFotos({ fotos }: { fotos: Foto[] }) {
  const [aba, setAba] = useState<'pendente' | 'aprovada'>('pendente')
  const lista = fotos.filter((f) => f.status === aba)
  return (
    <div className="flex flex-col gap-4">
      <Abas valor={aba} onChange={setAba} opcoes={[['pendente', `Para revisar (${fotos.filter((f) => f.status === 'pendente').length})`], ['aprovada', `No mural (${fotos.filter((f) => f.status === 'aprovada').length})`]]} />
      {!lista.length && <p className="py-10 text-center text-suave">Nenhuma foto aqui.</p>}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {lista.map((f) => (
          <li key={f.id} className="cartao overflow-hidden">
            <a href={f.url} target="_blank" rel="noreferrer"><img src={f.url} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" /></a>
            <div className="p-3">
              <p className="truncate text-sm font-bold">{f.nome}{f.instagram && <span className="font-normal text-suave"> · @{f.instagram}</span>}</p>
              {f.legenda && <p className="truncate text-xs text-suave">{f.legenda}</p>}
              <p className="text-xs text-suave">{haQuanto(f.criadoEm)}</p>
              <div className="mt-2 flex gap-1.5">
                {aba === 'pendente' ? <>
                  <button onClick={() => api.atualizarFoto(f.id, { status: 'aprovada' })} className="btn flex-1 bg-emerald-600 px-2 py-2 text-sm text-white"><Check size={16} /></button>
                  <button onClick={() => api.atualizarFoto(f.id, { status: 'recusada' })} className="btn-fantasma flex-1 px-2 py-2 text-sm" aria-label="Recusar"><X size={16} /></button>
                </> : <button onClick={() => api.atualizarFoto(f.id, { status: 'pendente' })} className="btn-fantasma flex-1 px-2 py-2 text-sm"><EyeOff size={15} /> Tirar</button>}
                <button onClick={() => confirmar('Excluir esta foto para sempre? Não dá para desfazer.') && api.removerFoto(f)} className="btn-fantasma px-2 py-2 text-sm" aria-label="Excluir"><Trash2 size={15} /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
