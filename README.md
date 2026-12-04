# Rádio Perfil Jovem — VI Campori Sul-Americano (Barretos 2027)

App da rádio interna do Campori. Apresentado por **Catau Camping**.

O projeto tem dois sites:

- **Público** (`src/publico`), para os ouvintes:
  - ao vivo (áudio ou YouTube) e programação;
  - pedido de música com "também quero";
  - recados, orações, aniversários e achados e perdidos;
  - envio de fotos;
  - **concursos culturais** com QR code;
  - meta coletiva de seguidores.

  É um app instalável (PWA), em português e espanhol, com tema escuro e claro.
- **Estúdio** (`src/estudio`), com endereço separado e login. É usado pela equipe e tem duas áreas:
  - **No ar**: para o tablet de quem está falando. Pouca coisa na tela, letra grande, as mesmas ações.
  - **Moderação**: o controle completo de recados, músicas, fotos, concursos, ao vivo, Instagram e meta, avisos, marcas do Campori e equipe.
  - Também tem o **Scanner** de QR e o **Telão**.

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
functions/       servidor: sorteio, papéis da equipe, Instagram, votos, filtro de palavrões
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
