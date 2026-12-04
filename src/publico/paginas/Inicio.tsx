import { Link } from 'react-router-dom'
import { ArrowUpRight, Camera, Gift, MessageSquareText, Music2 } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar } from '../../shared/hooks'
import type { Sorteio } from '../../shared/tipos'
import { BlocoCampori, BlocoCatau, CartaoMeta, CartaoNoAr, MuralPrevia } from '../comp/blocos'
import { useT } from '../i18n'

export function Inicio() {
  const { t } = useT()
  const sorteios = useAssinar<Sorteio[]>((cb) => api.observarSorteios(cb), [], [])
  const aberto = sorteios.find((s) => s.status === 'aberto')

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8 [&>*]:min-w-0">
      <div className="flex flex-col gap-6">
        <CartaoNoAr />

        {/* Atalhos: coloridos no tema claro, neutros no escuro. */}
        <section className="grid grid-cols-2 gap-3">
          <Link to="/participar?aba=recado" className="atalho col-span-2 bg-radio text-white">
            <span className="flex items-center gap-2">
              <span className="atalho-icone"><MessageSquareText size={20} /></span>
              <span className="atalho-icone"><Music2 size={20} /></span>
              <ArrowUpRight size={22} className="ml-auto opacity-70" />
            </span>
            <span>
              <b className="atalho-titulo text-[1.45rem]">{t('mandarRecado')}</b>
              <span className="atalho-sub">{t('recadoSub')}</span>
            </span>
          </Link>
          <Link to="/participar?aba=foto" className="atalho bg-laranja text-white">
            <span className="atalho-icone"><Camera size={20} /></span>
            <span><b className="atalho-titulo">{t('enviarFoto')}</b><span className="atalho-sub">{t('fotoSub')}</span></span>
          </Link>
          <Link to={aberto ? `/concursos/${aberto.id}` : '/concursos'} className="atalho bg-sol text-[#141414]">
            <span className="atalho-icone"><Gift size={20} /></span>
            <span><b className="atalho-titulo">{aberto ? aberto.premio || t('concursos') : t('concursos')}</b><span className="atalho-sub">{t('concursoSub')}</span></span>
          </Link>
        </section>

        <section>
          <div className="mb-3 flex items-end justify-between">
            <h2 className="text-lg font-black">{t('muralTitulo')}</h2>
          </div>
          <MuralPrevia />
        </section>
      </div>

      <aside className="flex flex-col gap-6">
        <CartaoMeta />
        <BlocoCatau />
        <BlocoCampori />
      </aside>
    </div>
  )
}
