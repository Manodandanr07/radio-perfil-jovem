import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { CalendarClock, Camera, Gift, Image, MessageSquareText, Music2, RadioTower, Users } from 'lucide-react'
import { IconeInstagram as Instagram } from '../../shared/ui/base'
import { api } from '../../shared/backend'
import { useAssinar } from '../../shared/hooks'
import type { Equipe, Foto, Pedido, Recado } from '../../shared/tipos'
import { Contador } from '../ui'
import { ModRecados } from '../mod/Recados'
import { ModMusicas } from '../mod/Musicas'
import { ModFotos } from '../mod/Fotos'
import { ModSorteios } from '../mod/Sorteios'
import { ModAoVivo } from '../mod/AoVivo'
import { ModInstagram } from '../mod/Instagram'
import { ModAvisos } from '../mod/Avisos'
import { ModMarcas } from '../mod/Marcas'
import { ModEquipe } from '../mod/Equipe'

/** Área completa da equipe de moderação: tudo que existe no app pode ser ajustado aqui. */
export function Moderacao({ equipe }: { equipe: Equipe }) {
  const recados = useAssinar<Recado[]>((cb) => api.observarRecadosEquipe(cb), [], [])
  const pedidos = useAssinar<Pedido[]>((cb) => api.observarPedidosEquipe(cb), [], [])
  const fotos = useAssinar<Foto[]>((cb) => api.observarFotosEquipe(cb), [], [])
  const pend = {
    recados: recados.filter((r) => r.status === 'pendente' || r.status === 'suspeito').length,
    musicas: pedidos.filter((p) => p.status === 'pendente').length,
    fotos: fotos.filter((f) => f.status === 'pendente').length,
  }
  const itens = [
    { to: 'recados', rotulo: 'Recados', icone: MessageSquareText, n: pend.recados },
    { to: 'musicas', rotulo: 'Músicas', icone: Music2, n: pend.musicas },
    { to: 'fotos', rotulo: 'Fotos', icone: Camera, n: pend.fotos },
    { to: 'sorteios', rotulo: 'Concursos', icone: Gift, n: 0 },
    { to: 'ao-vivo', rotulo: 'Ao vivo', icone: RadioTower, n: 0 },
    { to: 'instagram', rotulo: 'Instagram e meta', icone: Instagram, n: 0 },
    { to: 'avisos', rotulo: 'Avisos e programação', icone: CalendarClock, n: 0 },
    { to: 'marcas', rotulo: 'Marcas', icone: Image, n: 0 },
    ...(equipe.papel === 'admin' ? [{ to: 'equipe', rotulo: 'Equipe', icone: Users, n: 0 }] : []),
  ]
  return (
    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0" aria-label="Seções da moderação">
        <ul className="flex gap-1 lg:sticky lg:top-24 lg:flex-col">
          {itens.map(({ to, rotulo, icone: Icone, n }) => (
            <li key={to} className="flex-none">
              <NavLink to={to} className={({ isActive }) => `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-superficie text-tinta ring-1 ring-linha' : 'text-suave hover:text-tinta'}`}>
                <Icone size={17} /> <span className="whitespace-nowrap">{rotulo}</span> <span className="ml-auto pl-1"><Contador n={n} /></span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">
        <Routes>
          <Route index element={<Navigate to="recados" replace />} />
          <Route path="recados" element={<ModRecados recados={recados} />} />
          <Route path="musicas" element={<ModMusicas pedidos={pedidos} />} />
          <Route path="fotos" element={<ModFotos fotos={fotos} />} />
          <Route path="sorteios" element={<ModSorteios />} />
          <Route path="ao-vivo" element={<ModAoVivo />} />
          <Route path="instagram" element={<ModInstagram equipe={equipe} />} />
          <Route path="avisos" element={<ModAvisos />} />
          <Route path="marcas" element={<ModMarcas />} />
          {equipe.papel === 'admin' && <Route path="equipe" element={<ModEquipe />} />}
        </Routes>
      </div>
    </div>
  )
}
