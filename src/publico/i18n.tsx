import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Idioma } from '../shared/tipos'

const pt = {
  inicio: 'Início', mural: 'Mural', participar: 'Participar', concursos: 'Concursos', eu: 'Eu',
  noArAgora: 'No ar agora', foraDoAr: 'Fora do ar', proxima: 'Próxima transmissão', assistir: 'Assistir ao vivo', ouvir: 'Ouvir a rádio',
  play: 'Tocar', pause: 'Pausar', com: 'com', apresentado: 'Apresentado por', carregando: 'Carregando...',
  voltamJa: 'A transmissão volta em breve. Enquanto isso, mande seu recado!',

  mandarRecado: 'Recado e música', recadoSub: 'Mande um recado e indique uma música', enviarFoto: 'Enviar foto', fotoSub: 'Vai para o Mural do Campori',
  concursoSub: 'Prêmios da Catau Camping', verMural: 'Ver o mural', muralTitulo: 'Mural do Campori', muralSub: 'As fotos do Campori, enviadas por vocês.',
  muralVazio: 'Seja o primeiro a aparecer no mural', todas: 'Todas', minhas: 'Minhas', semMinhas: 'Você ainda não enviou fotos.',
  fs_pendente: 'Aguardando aprovação', fs_aprovada: 'No mural', fs_recusada: 'Não aprovada', enviarMinha: 'Enviar minha foto', fechar: 'Fechar',
  seguir: 'Seguir', metaFaltam: 'Faltam', seguidores: 'seguidores',

  recado: 'Recado', foto: 'Foto', nome: 'Seu nome', clube: 'Clube', cidade: 'Cidade', pais: 'País', opcional: 'opcional',
  tipo: 'Tipo', mensagem: 'Mensagem', enviarRecado: 'Enviar', enviando: 'Enviando...',
  t_recado: 'Recado', t_dedicatoria: 'Dedicatória', t_aniversario: 'Aniversário', t_oracao: 'Pedido de oração', t_achados: 'Achados e perdidos',
  querMusica: 'Quero indicar uma música', querMusicaSub: 'A rádio pode tocar ou não, mas toda indicação é bem-vinda.',
  titulo: 'Nome da música', artista: 'Cantor ou grupo', ouvirYoutube: 'Conferir no YouTube', textoOuMusica: 'Escreva uma mensagem ou indique uma música',
  escolherFotos: 'Toque para escolher fotos', ate5: 'Até 5 fotos de cada vez', seuInsta: 'Seu @ no Instagram', legenda: 'Legenda', enviarFotos: 'Enviar fotos',
  sucessoRecado: 'Recado enviado!', sucessoFoto: 'Fotos enviadas!',
  sucessoSub: 'A equipe da rádio confere e coloca no ar. Acompanhe o status na aba Eu.', enviarOutro: 'Enviar outro',
  erroLimite: 'Calma! Espere 30 segundos entre um envio e outro.', erroEnvio: 'Não conseguimos enviar. Confira sua internet e tente de novo.',
  obrigatorio: 'Preencha este campo',

  concursosAbertos: 'Concursos abertos', encerrados: 'Encerrados', semSorteio: 'Nenhum concurso aberto agora', semSorteioSub: 'Fique ligado na rádio: os concursos são anunciados no ar.',
  premio: 'Prêmio', ganhador: 'Ganhador', comoFunciona: 'Como participar', concorrer: 'Participar',
  'm_pergunta-ouro': 'Pergunta de ouro', m_quiz: 'Quiz relâmpago', m_foto: 'Concurso de foto', m_frase: 'Concurso de frase',
  'd_pergunta-ouro': 'O locutor chama um inscrito e faz a pergunta no ar.', d_quiz: 'Perguntas rápidas. Os melhores vão para a pergunta de ouro.',
  d_foto: 'Mande sua foto. A equipe escolhe a melhor.', d_frase: 'Mande sua frase. A equipe escolhe a melhor.',
  passo1: 'Siga a Rádio Perfil Jovem', passo2: 'Siga a Catau Camping', passo3: 'Curta e comente o último post da rádio', passo4: 'Seus dados', passo5: 'Regulamento',
  passoFoto: 'Sua foto', passoFrase: 'Sua frase', tema: 'Tema',
  abrirInstagram: 'Abrir no Instagram', jaSigo: 'Já sigo', jaFiz: 'Já curti e comentei', semInsta: 'Não tenho Instagram',
  semInstaDica: 'Tudo bem! Você participa pela rádio, sem os passos do Instagram.',
  aceito: 'Li e aceito o regulamento', verRegulamento: 'Ver regulamento', gerarQr: 'Gerar meu QR code', irQuiz: 'Inscrever e ir para o quiz', enviarParticipacao: 'Enviar participação',
  meuQr: 'Seu QR code', meuQrSub: 'Guarde esta tela. Se você ganhar, mostre o QR para a equipe retirar o prêmio.',
  st_inscrito: 'Inscrito — fique ligado na rádio!', st_chamado: 'Você foi chamado! Procure a equipe da rádio.', st_ganhador: 'Você ganhou! Retire seu prêmio com o QR.',
  'st_nao-acertou': 'Não foi dessa vez. Obrigado por participar!', st_desclassificado: 'Participação não confirmada.',
  comentarioOk: 'Comentário confirmado automaticamente', conferencia: 'Escolha um concurso, cumpra os passos e fique ligado na rádio. Os ganhadores são conferidos na hora.',
  verQr: 'Ver meu QR',

  quizComo: 'Como funciona o quiz', quizRegra1: 'perguntas de múltipla escolha', quizRegra2: 'segundos para cada pergunta',
  quizRegra3: 'Ganha posição quem acerta mais e responde mais rápido.', quizRegra4: 'melhores vão para a pergunta de ouro no ar.',
  quizAviso: 'Atenção: se você sair desta página ou trocar de aplicativo, o quiz é encerrado e não dá para voltar.',
  quizComecar: 'Começar o quiz', quizPergunta: 'Pergunta', quizDe: 'de', quizFim: 'Quiz finalizado!', quizAcertos: 'acertos', quizTempo: 'Tempo',
  quizSaiu: 'Você saiu da página e o quiz foi encerrado.', quizTempoEsgotado: 'O tempo acabou e o quiz foi encerrado.', quizJaRespondeu: 'Você já respondeu este quiz.',
  quizFechado: 'O quiz não está aberto agora.', quizFecha: 'Fecha às', ranking: 'Ranking', classificados: 'Classificados para a pergunta de ouro',
  quizSuaPosicao: 'Sua posição', quizMinimo: 'Mínimo para classificar', quizResultado: 'Seu resultado',

  meusRecados: 'Meus recados', minhasFotos: 'Minhas fotos', minhasParticipacoes: 'Meus concursos', nada: 'Nada por aqui ainda.',
  rs_pendente: 'Recebido', rs_suspeito: 'Em análise', rs_aprovado: 'Na fila do locutor', rs_lido: 'Lido no ar!', rs_depois: 'Na fila do locutor', rs_recusado: 'Não aprovado',
  preferencias: 'Preferências', idioma: 'Idioma', aparencia: 'Aparência', auto: 'Automático', escuro: 'Escuro', claro: 'Claro',
  autoDica: 'Automático: claro de dia e escuro a partir das 18h.', demo: 'Modo demonstração: os dados ficam só neste aparelho.',
}
type Chave = keyof typeof pt

const es: Partial<Record<Chave, string>> = {
  inicio: 'Inicio', mural: 'Mural', participar: 'Participar', concursos: 'Concursos', eu: 'Yo',
  noArAgora: 'Al aire ahora', foraDoAr: 'Fuera del aire', proxima: 'Próxima transmisión', assistir: 'Ver en vivo', ouvir: 'Escuchar la radio',
  play: 'Reproducir', pause: 'Pausar', com: 'con', apresentado: 'Presentado por', carregando: 'Cargando...',
  voltamJa: 'La transmisión vuelve pronto. Mientras tanto, ¡envía tu mensaje!',
  mandarRecado: 'Mensaje y canción', recadoSub: 'Envía un mensaje y sugiere una canción', enviarFoto: 'Enviar foto', fotoSub: 'Va al Mural del Campori',
  concursoSub: 'Premios de Catau Camping', verMural: 'Ver el mural', muralTitulo: 'Mural del Campori', muralSub: 'Las fotos del Campori, enviadas por ustedes.',
  muralVazio: 'Sé el primero en aparecer en el mural', todas: 'Todas', minhas: 'Mías', semMinhas: 'Todavía no enviaste fotos.',
  fs_pendente: 'Esperando aprobación', fs_aprovada: 'En el mural', fs_recusada: 'No aprobada', enviarMinha: 'Enviar mi foto', fechar: 'Cerrar',
  seguir: 'Seguir', metaFaltam: 'Faltan', seguidores: 'seguidores',
  recado: 'Mensaje', foto: 'Foto', nome: 'Tu nombre', clube: 'Club', cidade: 'Ciudad', pais: 'País', opcional: 'opcional',
  tipo: 'Tipo', mensagem: 'Mensaje', enviarRecado: 'Enviar', enviando: 'Enviando...',
  t_recado: 'Mensaje', t_dedicatoria: 'Dedicatoria', t_aniversario: 'Cumpleaños', t_oracao: 'Pedido de oración', t_achados: 'Objetos perdidos',
  querMusica: 'Quiero sugerir una canción', querMusicaSub: 'La radio puede pasarla o no, pero toda sugerencia es bienvenida.',
  titulo: 'Nombre de la canción', artista: 'Cantante o grupo', ouvirYoutube: 'Ver en YouTube', textoOuMusica: 'Escribe un mensaje o sugiere una canción',
  escolherFotos: 'Toca para elegir fotos', ate5: 'Hasta 5 fotos por vez', seuInsta: 'Tu @ de Instagram', legenda: 'Descripción', enviarFotos: 'Enviar fotos',
  sucessoRecado: '¡Mensaje enviado!', sucessoFoto: '¡Fotos enviadas!',
  sucessoSub: 'El equipo de la radio lo revisa y lo pone al aire. Sigue el estado en la pestaña Yo.', enviarOutro: 'Enviar otro',
  erroLimite: '¡Calma! Espera 30 segundos entre un envío y otro.', erroEnvio: 'No pudimos enviar. Revisa tu internet e inténtalo de nuevo.',
  obrigatorio: 'Completa este campo',
  concursosAbertos: 'Concursos abiertos', encerrados: 'Finalizados', semSorteio: 'No hay concursos abiertos ahora', semSorteioSub: 'Atento a la radio: los concursos se anuncian al aire.',
  premio: 'Premio', ganhador: 'Ganador', comoFunciona: 'Cómo participar', concorrer: 'Participar',
  'm_pergunta-ouro': 'Pregunta de oro', m_quiz: 'Quiz relámpago', m_foto: 'Concurso de foto', m_frase: 'Concurso de frase',
  'd_pergunta-ouro': 'El locutor llama a un inscrito y hace la pregunta al aire.', d_quiz: 'Preguntas rápidas. Los mejores van a la pregunta de oro.',
  d_foto: 'Envía tu foto. El equipo elige la mejor.', d_frase: 'Envía tu frase. El equipo elige la mejor.',
  passo1: 'Sigue a Radio Perfil Jovem', passo2: 'Sigue a Catau Camping', passo3: 'Dale me gusta y comenta la última publicación de la radio', passo4: 'Tus datos', passo5: 'Reglamento',
  passoFoto: 'Tu foto', passoFrase: 'Tu frase', tema: 'Tema',
  abrirInstagram: 'Abrir en Instagram', jaSigo: 'Ya sigo', jaFiz: 'Ya di me gusta y comenté', semInsta: 'No tengo Instagram',
  semInstaDica: '¡Está bien! Participas por la radio, sin los pasos de Instagram.',
  aceito: 'Leí y acepto el reglamento', verRegulamento: 'Ver reglamento', gerarQr: 'Generar mi código QR', irQuiz: 'Inscribirme e ir al quiz', enviarParticipacao: 'Enviar participación',
  meuQr: 'Tu código QR', meuQrSub: 'Guarda esta pantalla. Si ganas, muestra el QR al equipo para retirar el premio.',
  st_inscrito: 'Inscrito — ¡atento a la radio!', st_chamado: '¡Te llamaron! Busca al equipo de la radio.', st_ganhador: '¡Ganaste! Retira tu premio con el QR.',
  'st_nao-acertou': 'No fue esta vez. ¡Gracias por participar!', st_desclassificado: 'Participación no confirmada.',
  comentarioOk: 'Comentario confirmado automáticamente', conferencia: 'Elige un concurso, cumple los pasos y atento a la radio. Los ganadores se verifican en el momento.',
  verQr: 'Ver mi QR',
  quizComo: 'Cómo funciona el quiz', quizRegra1: 'preguntas de opción múltiple', quizRegra2: 'segundos para cada pregunta',
  quizRegra3: 'Sube en el ranking quien acierta más y responde más rápido.', quizRegra4: 'mejores van a la pregunta de oro al aire.',
  quizAviso: 'Atención: si sales de esta página o cambias de aplicación, el quiz se cierra y no se puede volver.',
  quizComecar: 'Empezar el quiz', quizPergunta: 'Pregunta', quizDe: 'de', quizFim: '¡Quiz terminado!', quizAcertos: 'aciertos', quizTempo: 'Tiempo',
  quizSaiu: 'Saliste de la página y el quiz se cerró.', quizTempoEsgotado: 'Se acabó el tiempo y el quiz se cerró.', quizJaRespondeu: 'Ya respondiste este quiz.',
  quizFechado: 'El quiz no está abierto ahora.', quizFecha: 'Cierra a las', ranking: 'Ranking', classificados: 'Clasificados para la pregunta de oro',
  quizSuaPosicao: 'Tu posición', quizMinimo: 'Mínimo para clasificar', quizResultado: 'Tu resultado',
  meusRecados: 'Mis mensajes', minhasFotos: 'Mis fotos', minhasParticipacoes: 'Mis concursos', nada: 'Nada por aquí todavía.',
  rs_pendente: 'Recibido', rs_suspeito: 'En revisión', rs_aprovado: 'En la fila del locutor', rs_lido: '¡Leído al aire!', rs_depois: 'En la fila del locutor', rs_recusado: 'No aprobado',
  preferencias: 'Preferencias', idioma: 'Idioma', aparencia: 'Apariencia', auto: 'Automático', escuro: 'Oscuro', claro: 'Claro',
  autoDica: 'Automático: claro de día y oscuro desde las 18 h.', demo: 'Modo demostración: los datos quedan solo en este dispositivo.',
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
