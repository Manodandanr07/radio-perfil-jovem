import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, MapPin } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar } from '../../shared/hooks'
import { origem, type Foto } from '../../shared/tipos'
import { Vazio } from '../../shared/ui/base'
import { Ampliada } from '../comp/blocos'
import { useT, type Chave } from '../i18n'

/** Mural do Campori em tela cheia: todas as fotos aprovadas, e as minhas (com o status). */
export function MuralPagina() {
  const { t } = useT()
  const [aba, setAba] = useState<'todas' | 'minhas'>('todas')
  const todas = useAssinar<Foto[] | null>((cb) => api.observarFotosAprovadas(cb), [], null)
  const minhas = useAssinar<Foto[]>((cb) => api.observarMinhasFotos(cb), [], [])
  const [aberta, setAberta] = useState<Foto | null>(null)
  const lista = aba === 'todas' ? todas ?? [] : minhas

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titulo-xl">{t('muralTitulo')}</h1>
          <p className="mt-2 text-suave">{t('muralSub')}</p>
        </div>
        <Link to="/participar?aba=foto" className="btn-primario"><Camera size={18} /> {t('enviarMinha')}</Link>
      </div>

      <div className="mt-5 inline-grid grid-cols-2 gap-1 rounded-full bg-elevado p-1" role="tablist">
        {(['todas', 'minhas'] as const).map((a) => (
          <button key={a} role="tab" aria-selected={aba === a} onClick={() => setAba(a)}
            className={`rounded-full px-5 py-2 text-sm font-bold transition ${aba === a ? 'bg-superficie text-tinta shadow-sm' : 'text-suave'}`}>
            {t(a)}{a === 'minhas' && minhas.length > 0 && <span className="ml-1.5 text-suave">{minhas.length}</span>}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {todas === null ? <p className="text-suave">{t('carregando')}</p>
          : !lista.length ? <Vazio icone={<Camera size={28} />} titulo={aba === 'todas' ? t('muralVazio') : t('semMinhas')} />
          : (
            <div className="columns-2 gap-2.5 sm:columns-3 lg:columns-4 [&>*]:mb-2.5">
              {lista.map((f) => (
                <figure key={f.id} className="group relative break-inside-avoid overflow-hidden rounded-2xl bg-elevado">
                  <button onClick={() => setAberta(f)} className="block w-full" aria-label={`Ampliar foto de ${f.nome}`}>
                    <img src={f.url} alt={f.legenda || `Foto de ${f.nome}`} loading="lazy" className="w-full transition duration-500 group-hover:scale-[1.03]" />
                  </button>
                  <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 pt-10 text-white">
                    <b className="block truncate text-sm">{f.nome}</b>
                    {origem(f) && <span className="flex items-center gap-1 truncate text-[11px] text-white/75"><MapPin size={11} className="flex-none" /> {origem(f)}</span>}
                  </figcaption>
                  {aba === 'minhas' && (
                    <span className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${f.status === 'aprovada' ? 'bg-emerald-600 text-white' : f.status === 'pendente' ? 'bg-sol text-[#141414]' : 'bg-black/70 text-white'}`}>
                      {t(`fs_${f.status}` as Chave)}
                    </span>
                  )}
                </figure>
              ))}
            </div>
          )}
      </div>
      {aberta && <Ampliada foto={aberta} onFechar={() => setAberta(null)} />}
    </div>
  )
}
