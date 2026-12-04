# Rádio Perfil Jovem — VI Campori Sul-Americano (Barretos 2027)

App da rádio interna do Campori. Apresentado por **Catau Camping**.

O projeto tem dois sites:

- **Público** (`src/publico`), para os ouvintes:
  - transmissão do YouTube no topo da página inicial (cartão menor quando a rádio está fora do ar);
  - recados, orações, aniversários e achados e perdidos, com a opção de **indicar uma música** (título e artista livres, com link para conferir no YouTube);
  - envio de fotos com nome, clube, cidade e país;
  - **Mural do Campori**: todas as fotos aprovadas e as suas;
  - **concursos** em quatro modelos: pergunta de ouro, **quiz relâmpago** (tempo por pergunta, ranking por acertos e velocidade, fecha se a pessoa sair da página), melhor foto e melhor frase;
  - meta coletiva de seguidores.

  É um app instalável (PWA), em português e espanhol. O tema é automático: claro de dia, escuro a partir das 18h. A pessoa pode fixar claro ou escuro.
- **Estúdio** (`src/estudio`), com endereço separado e login. É usado pela equipe e tem duas áreas:
  - **No ar**: para o tablet de quem está falando. Pouca coisa na tela, letra grande, as mesmas ações.
  - **Moderação**: recados e músicas indicadas, fotos, concursos (com editor de perguntas do quiz), **controle do telão**, transmissão, Instagram e meta, aviso no app, marcas do Campori e equipe (com **link de convite e QR code**).
  - Também tem o **Scanner** de QR e o **Telão** (modular: fotos, recados, mensagem, concurso, meta, QR, patrocinador).

## Rodar no computador

```powershell
npm install
```

```powershell
npm run dev
```

- Público: http://localhost:5173/publico/
- Estúdio: http://localhost:5173/estudio/

Sem `.env`, tudo roda em **modo demonstração**: dados de exemplo salvos no navegador e sincronizados entre abas. No estúdio, qualquer e-mail e senha entram como admin. Para zerar os dados de exemplo, apague o item `rpj-demo-v1` do armazenamento local do navegador.

## Publicar

- **docs/DEPLOY.md**: criar o Firebase e publicar os dois sites.
- **docs/INSTAGRAM-META.md**: conectar o Instagram (app da Meta).

## Estrutura

```
src/shared/      tema, tipos, backend (Firebase ou demo), marcas e componentes comuns
src/publico/     app do ouvinte
src/estudio/     app da equipe (não entra no pacote público)
functions/       servidor: sorteio, quiz, convites, papéis da equipe, Instagram, filtro de palavrões
firestore.rules  quem pode ler e escrever o quê (a segurança de verdade mora aqui)
```

## Trocar marcas

- **Logos do Campori** (selo e "trunfo", em PT e ES): pelo **Estúdio → Moderação → Marcas**, sem mexer no código.
- **Logos fixos** (rádio e Catau): ficam em `src/shared/assets/marcas/`.
- **Cores**: estão em `src/shared/tema.css` e `tailwind.config.js`.

## Segurança, resumido

- **Ouvintes** entram anonimamente e só conseguem **criar** os próprios envios.
  - Há limite de 1 envio a cada 30 s (fotos: 4 s).
  - Ninguém se marca como ganhador.
- **O sorteio do concurso é feito no servidor**, com registro de quem chamou e entre quantos inscritos.
- **Tokens do Instagram** ficam numa área do banco que nenhum app consegue ler.
- **O estúdio:**
  - fica num endereço à parte, com `noindex`, sem poder ser embutido em outros sites;
  - só aceita contas criadas pelo admin (cadastro público desligado).
