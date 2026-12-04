import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Idioma } from '../shared/tipos'

const pt = {
  inicio: 'Início', aoVivo: 'Ao vivo', participar: 'Participar', sorteios: 'Sorteios', eu: 'Eu',
  noArAgora: 'No ar agora', foraDoAr: 'Fora do ar', ouvir: 'Ouvir a rádio', tocando: 'Tocando agora', com: 'com',
  pedirMusica: 'Pedir música', mandarRecado: 'Mandar recado', enviarFoto: 'Enviar foto', concorrer: 'Concorrer',
  pedirMusicaSub: 'Escolha no catálogo da rádio', recadoSub: 'Recado, oração, aniversário', fotoSub: 'Vai para o mural', sorteioSub: 'Prêmios da Catau Camping',
  proximas: 'Próximas músicas', tocouRecente: 'Tocou agora há pouco', tambemQuero: 'Também quero', votado: 'Você apoiou', votos: 'pedidos',
  mural: 'Mural do Campori', muralVazio: 'Seja o primeiro a aparecer no mural', apresentado: 'Apresentado por', seguir: 'Seguir',
  metaFaltam: 'Faltam', seguidores: 'seguidores', programacao: 'Programação de hoje', semProgramacao: 'A programação aparece aqui.',
  radioForaDoAr: 'A rádio está fora do ar agora', radioForaDoArSub: 'Volte no próximo programa — veja a programação abaixo.',
  play: 'Tocar', pause: 'Pausar', carregando: 'Carregando...', filaVazia: 'Nenhum pedido na fila. Peça o seu!',
  musica: 'Música', recado: 'Recado', foto: 'Foto',
  buscarMusica: 'Buscar música ou artista', naoAchei: 'Não achei minha música', nome: 'Seu nome', clube: 'Clube', cidade: 'Cidade', pais: 'País',
  dedicatoria: 'Dedicatória', opcional: 'opcional', dedicatoriaDica: 'Para quem é? O locutor pode ler no ar.', titulo: 'Nome da música', artista: 'Cantor ou grupo',
  enviarPedido: 'Enviar pedido', jaNaFila: 'Essa música já está na fila', jaNaFilaSub: 'Apoie o pedido para ela subir na fila.',
  tipo: 'Tipo', mensagem: 'Mensagem', enviarRecado: 'Enviar recado', enviando: 'Enviando...',
  t_recado: 'Recado', t_oracao: 'Pedido de oração', t_aniversario: 'Aniversário', t_dedicatoria: 'Dedicatória', t_achados: 'Achados e perdidos',
  escolherFotos: 'Toque para escolher fotos', ate5: 'Até 5 fotos de cada vez', seuInsta: 'Seu @ no Instagram', legenda: 'Legenda', enviarFotos: 'Enviar fotos',
  sucessoPedido: 'Pedido enviado!', sucessoRecado: 'Recado enviado!', sucessoFoto: 'Fotos enviadas!',
  sucessoSub: 'A equipe da rádio confere e coloca no ar. Acompanhe o status na aba Eu.', enviarOutro: 'Enviar outro',
  erroLimite: 'Calma! Espere 30 segundos entre um envio e outro.', erroEnvio: 'Não conseguimos enviar. Confira sua internet e tente de novo.',
  obrigatorio: 'Preencha este campo',
  sorteiosAbertos: 'Concursos abertos', encerrados: 'Encerrados', semSorteio: 'Nenhum concurso aberto agora', semSorteioSub: 'Fique ligado na rádio: os concursos são anunciados no ar.',
  premio: 'Prêmio', ganhador: 'Ganhador', comoFunciona: 'Como funciona',
  passo1: 'Siga a Rádio Perfil Jovem', passo2: 'Siga a Catau Camping', passo3: 'Curta e comente o último post da rádio', passo4: 'Seus dados', passo5: 'Regulamento',
  abrirInstagram: 'Abrir no Instagram', jaSigo: 'Já sigo', jaFiz: 'Já curti e comentei', semInsta: 'Não tenho Instagram',
  semInstaDica: 'Tudo bem! Você participa pela rádio, sem os passos do Instagram.',
  aceito: 'Li e aceito o regulamento', verRegulamento: 'Ver regulamento', gerarQr: 'Gerar meu QR code',
  meuQr: 'Seu QR code', meuQrSub: 'Guarde esta tela. Se for chamado, mostre o QR para a equipe retirar o prêmio.',
  st_inscrito: 'Inscrito — fique ligado na rádio!', st_chamado: 'Você foi chamado! Procure a equipe da rádio.', st_ganhador: 'Você ganhou! Retire seu prêmio com o QR.',
  'st_nao-acertou': 'Não foi dessa vez. Obrigado por participar!', st_desclassificado: 'Participação não confirmada.',
  comentarioOk: 'Comentário confirmado automaticamente', conferencia: 'Na hora do concurso, o locutor chama um participante, confere se ele segue os perfis e faz uma pergunta no ar. Acertou, levou!',
  meusPedidos: 'Meus pedidos', meusRecados: 'Meus recados', minhasParticipacoes: 'Meus concursos', nada: 'Nada por aqui ainda.',
  ps_pendente: 'Recebido', ps_aprovado: 'Na fila', ps_tocou: 'Tocou!', ps_recusado: 'Não aprovado',
  rs_pendente: 'Recebido', rs_suspeito: 'Em análise', rs_aprovado: 'Na fila do locutor', rs_lido: 'Lido no ar!', rs_depois: 'Na fila do locutor', rs_recusado: 'Não aprovado',
  preferencias: 'Preferências', idioma: 'Idioma', tema: 'Aparência', escuro: 'Escuro', claro: 'Claro', demo: 'Modo demonstração: os dados ficam só neste aparelho.',
  verQr: 'Ver meu QR',
}
type Chave = keyof typeof pt

const es: Partial<Record<Chave, string>> = {
  inicio: 'Inicio', aoVivo: 'En vivo', participar: 'Participar', sorteios: 'Sorteos', eu: 'Yo',
  noArAgora: 'Al aire ahora', foraDoAr: 'Fuera del aire', ouvir: 'Escuchar la radio', tocando: 'Sonando ahora', com: 'con',
  pedirMusica: 'Pedir canción', mandarRecado: 'Enviar mensaje', enviarFoto: 'Enviar foto', concorrer: 'Participar',
  pedirMusicaSub: 'Elige del catálogo de la radio', recadoSub: 'Mensaje, oración, cumpleaños', fotoSub: 'Va al mural', sorteioSub: 'Premios de Catau Camping',
  proximas: 'Próximas canciones', tocouRecente: 'Sonó hace poco', tambemQuero: 'Yo también', votado: 'Apoyaste', votos: 'pedidos',
  mural: 'Mural del Campori', muralVazio: 'Sé el primero en aparecer en el mural', apresentado: 'Presentado por', seguir: 'Seguir',
  metaFaltam: 'Faltan', seguidores: 'seguidores', programacao: 'Programación de hoy', semProgramacao: 'La programación aparece aquí.',
  radioForaDoAr: 'La radio está fuera del aire', radioForaDoArSub: 'Vuelve en el próximo programa — mira la programación abajo.',
  play: 'Reproducir', pause: 'Pausar', carregando: 'Cargando...', filaVazia: 'No hay pedidos en la fila. ¡Pide el tuyo!',
  musica: 'Canción', recado: 'Mensaje', foto: 'Foto',
  buscarMusica: 'Buscar canción o artista', naoAchei: 'No encontré mi canción', nome: 'Tu nombre', clube: 'Club', cidade: 'Ciudad', pais: 'País',
  dedicatoria: 'Dedicatoria', opcional: 'opcional', dedicatoriaDica: '¿Para quién es? El locutor puede leerla al aire.', titulo: 'Nombre de la canción', artista: 'Cantante o grupo',
  enviarPedido: 'Enviar pedido', jaNaFila: 'Esa canción ya está en la fila', jaNaFilaSub: 'Apoya el pedido para que suba en la fila.',
  tipo: 'Tipo', mensagem: 'Mensaje', enviarRecado: 'Enviar mensaje', enviando: 'Enviando...',
  t_recado: 'Mensaje', t_oracao: 'Pedido de oración', t_aniversario: 'Cumpleaños', t_dedicatoria: 'Dedicatoria', t_achados: 'Objetos perdidos',
  escolherFotos: 'Toca para elegir fotos', ate5: 'Hasta 5 fotos por vez', seuInsta: 'Tu @ de Instagram', legenda: 'Descripción', enviarFotos: 'Enviar fotos',
  sucessoPedido: '¡Pedido enviado!', sucessoRecado: '¡Mensaje enviado!', sucessoFoto: '¡Fotos enviadas!',
  sucessoSub: 'El equipo de la radio lo revisa y lo pone al aire. Sigue el estado en la pestaña Yo.', enviarOutro: 'Enviar otro',
  erroLimite: '¡Calma! Espera 30 segundos entre un envío y otro.', erroEnvio: 'No pudimos enviar. Revisa tu internet e inténtalo de nuevo.',
  obrigatorio: 'Completa este campo',
  sorteiosAbertos: 'Concursos abiertos', encerrados: 'Finalizados', semSorteio: 'No hay concursos abiertos ahora', semSorteioSub: 'Atento a la radio: los concursos se anuncian al aire.',
  premio: 'Premio', ganhador: 'Ganador', comoFunciona: 'Cómo funciona',
  passo1: 'Sigue a Radio Perfil Jovem', passo2: 'Sigue a Catau Camping', passo3: 'Dale me gusta y comenta la última publicación de la radio', passo4: 'Tus datos', passo5: 'Reglamento',
  abrirInstagram: 'Abrir en Instagram', jaSigo: 'Ya sigo', jaFiz: 'Ya di me gusta y comenté', semInsta: 'No tengo Instagram',
  semInstaDica: '¡Está bien! Participas por la radio, sin los pasos de Instagram.',
  aceito: 'Leí y acepto el reglamento', verRegulamento: 'Ver reglamento', gerarQr: 'Generar mi código QR',
  meuQr: 'Tu código QR', meuQrSub: 'Guarda esta pantalla. Si te llaman, muestra el QR al equipo para retirar el premio.',
  st_inscrito: 'Inscrito — ¡atento a la radio!', st_chamado: '¡Te llamaron! Busca al equipo de la radio.', st_ganhador: '¡Ganaste! Retira tu premio con el QR.',
  'st_nao-acertou': 'No fue esta vez. ¡Gracias por participar!', st_desclassificado: 'Participación no confirmada.',
  comentarioOk: 'Comentario confirmado automáticamente', conferencia: 'En el concurso, el locutor llama a un participante, verifica si sigue los perfiles y hace una pregunta al aire. ¡Si acierta, gana!',
  meusPedidos: 'Mis pedidos', meusRecados: 'Mis mensajes', minhasParticipacoes: 'Mis concursos', nada: 'Nada por aquí todavía.',
  ps_pendente: 'Recibido', ps_aprovado: 'En la fila', ps_tocou: '¡Sonó!', ps_recusado: 'No aprobado',
  rs_pendente: 'Recibido', rs_suspeito: 'En revisión', rs_aprovado: 'En la fila del locutor', rs_lido: '¡Leído al aire!', rs_depois: 'En la fila del locutor', rs_recusado: 'No aprobado',
  preferencias: 'Preferencias', idioma: 'Idioma', tema: 'Apariencia', escuro: 'Oscuro', claro: 'Claro', demo: 'Modo demostración: los datos quedan solo en este dispositivo.',
  verQr: 'Ver mi QR',
}

const Ctx = createContext<{ idioma: Idioma; setIdioma: (i: Idioma) => void; t: (k: Chave) => string }>(null!)

export function IdiomaProvider({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>(() =>
    (localStorage.getItem('rpj-idioma') as Idioma) || (navigator.language.toLowerCase().startsWith('es') ? 'es' : 'pt'))
  useEffect(() => { localStorage.setItem('rpj-idioma', idioma); document.documentElement.lang = idioma === 'es' ? 'es' : 'pt-BR' }, [idioma])
  const t = (k: Chave) => (idioma === 'es' ? es[k] ?? pt[k] : pt[k])
  return <Ctx.Provider value={{ idioma, setIdioma, t }}>{children}</Ctx.Provider>
}
export const useT = () => useContext(Ctx)
export type { Chave }
