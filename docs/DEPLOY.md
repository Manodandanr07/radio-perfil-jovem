# Colocar no ar (Firebase) — passo a passo

Você vai criar **um projeto Firebase novo**, com dois sites:

| Site | Para quem | Endereço (exemplo) |
|---|---|---|
| **publico** | ouvintes | `radioperfiljovem.web.app` |
| **estudio** | equipe (login e senha) | `rpj-estudio-k7x2q9.web.app` (nome difícil de adivinhar) |

O site público **não contém nenhum código do estúdio**. São dois pacotes separados.

## 0. O que instalar no computador

- **Node.js 22**: baixe em nodejs.org.
- **Firebase CLI**:

  ```powershell
  npm install -g firebase-tools
  ```

- Depois entre na sua conta Google do Firebase:

  ```powershell
  firebase login
  ```

## 1. Criar o projeto

1. Acesse **console.firebase.google.com → Adicionar projeto**, com o nome `radio-perfil-jovem`. O Google Analytics é opcional.
2. Mude para o **plano Blaze** (⚙ → Uso e faturamento).
   - Ele é necessário para as funções do servidor e a tarefa a cada 10 minutos.
   - No volume do Campori, o custo fica praticamente na **cota gratuita**.
   - Configure um **alerta de orçamento** (ex.: R$ 50) para ficar tranquilo.

## 2. Ligar os serviços

No console, em **Criação**:

1. **Firestore Database → Criar banco**:
   - local `southamerica-east1 (São Paulo)`;
   - modo **produção**.
2. **Storage → Começar**: mesma região.
3. **Authentication → Começar → Método de login**:
   - ative **Anônimo** (os ouvintes entram sem cadastro);
   - ative **E-mail/senha** (a equipe).
4. **Authentication → Configurações → Ações do usuário**: **desmarque "Ativar criação (inscrição)"**. Assim, ninguém cria conta sozinho; só você, pelo console.
5. **App Check** (antirrobô, recomendado):
   - registre o app da Web com **reCAPTCHA Enterprise**;
   - copie a chave do site.

## 3. Pegar as chaves do app

1. **⚙ Configurações do projeto → Seus apps → `</>` (Web)**.
2. Registre um app chamado "site" e copie os valores do `firebaseConfig`.
3. Na pasta do projeto, copie `.env.example` para `.env` e preencha.

   O `.env` **não vai para o GitHub** (está no `.gitignore`). Mesmo assim, essas chaves não são secretas: quem protege os dados são as regras do banco.

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_PROJECT_ID=radio-perfil-jovem
...
VITE_RECAPTCHA_ENTERPRISE_KEY=...        (do passo 2.5)
VITE_URL_PUBLICO=https://radio-perfil-jovem.web.app
```

> Com o `.env` vazio, o app roda em **modo demonstração**, com dados de exemplo salvos só no navegador. É bom para mostrar e testar sem internet.

## 4. Criar o site escondido do estúdio

Escolha um nome difícil de adivinhar e crie o segundo site:

```powershell
firebase hosting:sites:create rpj-estudio-k7x2q9
```

Ligue cada pasta ao seu site. Troque os nomes pelos seus:

```powershell
firebase use --add radio-perfil-jovem
```

```powershell
firebase target:apply hosting publico radio-perfil-jovem
```

```powershell
firebase target:apply hosting estudio rpj-estudio-k7x2q9
```

Isso cria o `.firebaserc`. Ele também fica fora do GitHub; veja o modelo em `.firebaserc.example`.

## 5. Primeiro administrador

1. Em **Authentication → Usuários → Adicionar usuário**, crie o seu e-mail e senha.
2. Crie o arquivo `functions/.env` com o mesmo e-mail:

   ```
   ADMIN_INICIAL=seuemail@exemplo.com
   ```

No primeiro login no estúdio, esse e-mail vira **admin** sozinho. Depois, em **Moderação → Equipe**, clique em **Gerar link compartilhável**: escolha o papel, por quanto tempo o link vale e quantas pessoas podem usar. Mande o link (ou o QR code) pelo WhatsApp. A pessoa abre, cria a própria senha e já entra. Nessa mesma tela você muda ou remove o acesso de alguém.

| Papel | Pode |
|---|---|
| **admin** | tudo, inclusive equipe e tokens do Instagram |
| **moderador** | aprovar recados e fotos; concursos; telão; transmissão; marcas |
| **locutor** | só a área "No ar" (ler recados e músicas indicadas, chamar no concurso) |

## 6. Publicar

```powershell
npm install
```

```powershell
npm --prefix functions install
```

```powershell
npm run deploy
```

O comando gera os dois sites e publica tudo: sites, regras do banco e do Storage, índices e funções.

Para publicar só uma parte:

```powershell
firebase deploy --only hosting:publico
```

```powershell
firebase deploy --only firestore:rules,storage
```

## 7. Transmissão

No estúdio, em **Moderação → Transmissão**, escolha o modo. O vídeo aparece no topo da página inicial do app:

### Só áudio (mais leve, recomendado no acampamento)

1. Crie uma rádio grátis no **Zeno.fm** (ou outro servidor Icecast/Shoutcast).
2. No computador da mesa de som, instale o **BUTT** (broadcast using this tool). Configure-o com o servidor, a porta e a senha que o Zeno fornecer, em MP3 128 kbps.
3. Cole no estúdio o **link do stream** (termina em `.mp3`, `/stream` ou similar). Ele precisa ser **https**.

### YouTube (vídeo)

1. Faça a live no YouTube (OBS ou celular).
2. Cole no estúdio o link da live. O site mostra o vídeo embutido.

Use **"Fora do ar"** quando a rádio não estiver transmitindo. O cartão do topo fica pequeno e mostra o texto de "próxima transmissão" (ex.: "Hoje às 14h").

## Quiz relâmpago

1. Em **Moderação → Concursos**, crie um concurso no modelo **Quiz relâmpago**.
2. Escreva as perguntas (até 4 opções, marque a certa). As respostas certas ficam guardadas só no servidor.
3. Defina quantas perguntas cada pessoa recebe, os segundos por pergunta, o mínimo de acertos e quantos vão para a pergunta de ouro.
4. Publique e use **Abrir por N minutos**. Quem sair da aba ou da página durante o quiz é desclassificado e não entra de novo.
5. Na tela **No ar**, chame os primeiros do ranking para a pergunta de ouro.

## Telão

Em **Moderação → Telão** você controla o que aparece na TV: o palco (fotos, recados, mensagem ou rodízio), o tempo de cada slide, quais fotos passam (todas ou só as marcadas com estrela em Fotos) e os blocos laterais. Tudo muda na hora, e a prévia mostra o resultado.

## 8. Instagram

Siga o **docs/INSTAGRAM-META.md**.

## Conferência final

- [ ] Abrir o site público no celular, mandar um recado com uma música indicada e uma foto.
- [ ] Entrar no estúdio, aprovar o recado e ver o recado aparecer em "No ar".
- [ ] Criar um concurso de teste, se inscrever pelo celular e ler o QR no **Scanner**.
- [ ] Abrir o **Telão** numa TV (tela cheia, F11) e mudar algo em Moderação → Telão.
- [ ] Fazer um quiz de teste pelo celular e trocar de aba no meio (deve fechar).
- [ ] Conferir que o link do estúdio **não** aparece em nenhum lugar do site público.
