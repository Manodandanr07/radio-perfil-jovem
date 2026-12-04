# Conectar o Instagram (app da Meta) — passo a passo

O site usa a **Instagram API com login do Instagram** (a API oficial). Com ela, o servidor consegue, a cada 10 minutos:

- ler o **número de seguidores** (para a barra da meta coletiva);
- ler o **último post** (para o botão "curtir e comentar");
- ler **quem comentou** nesse post (para marcar "comentário confirmado" nas inscrições).

O que a API **não** faz (nenhuma API oficial faz): dizer se uma pessoa específica segue a conta, ou quem curtiu. Por isso, "segue a rádio / segue a Catau" é conferido **só no ganhador**, na hora, abrindo o perfil dele (o botão "Ver perfil" do estúdio já abre o Instagram da pessoa).

Você vai fazer isto **uma vez para cada conta** (rádio e Catau). Leva uns 20 minutos.

---

## 1. Deixar a conta como profissional

No celular, no Instagram da conta:

1. **Perfil → ☰ → Configurações e privacidade → Tipo de conta e ferramentas → Mudar para conta profissional.**
2. Escolha **Criador de conteúdo** ou **Empresa** (os dois funcionam).
3. A conta precisa ser **pública**.

A Catau já é profissional. Confira a da rádio.

## 2. Criar a conta de desenvolvedor da Meta

1. Acesse **developers.facebook.com** e entre com um Facebook da equipe. Se possível, use o mesmo Facebook que administra as páginas.
2. Clique em **Começar** e conclua o cadastro: confirmar o e-mail e aceitar os termos de desenvolvedor.

## 3. Criar o app

1. **Meus apps → Criar app.**
2. Nome: `Rádio Perfil Jovem – Site`, com o e-mail de contato da equipe.
3. Em **Casos de uso**, escolha **"Gerenciar mensagens e conteúdo no Instagram"**. Esse caso de uso é a *Instagram API with Instagram Login*.
4. Tipo de app/empresa: se perguntar, escolha **Empresa** e "Não estou pronto para vincular um portfólio empresarial" (pode vincular depois).
5. Conclua a criação.

## 4. Ligar as permissões

No painel do app: **Casos de uso → Instagram → Personalizar → Permissões**. Garanta que estão adicionadas:

- `instagram_business_basic`: perfil, seguidores e posts;
- `instagram_business_manage_comments`: ler os comentários.

## 5. Adicionar as contas do Instagram como testadoras

Enquanto o app está em **modo de desenvolvimento**, ele só funciona com contas que você adicionar. Isso basta para nós: só usamos as nossas duas contas.

1. **Funções do app → Funções → Adicionar pessoas → Testador do Instagram.**
2. Digite o @ da rádio e envie. Repita com o @ da Catau.
3. Em cada conta, aceite o convite:
   - **pelo navegador:** instagram.com → Configurações → **Apps e sites → Convites de testador → Aceitar**;
   - **pelo app:** Configurações → Permissões do site → Apps e sites.

> Não é preciso passar pela "Análise do app" nem colocar o app em modo ativo (Live). A análise só é necessária se contas de **outras pessoas** fossem fazer login.

## 6. Gerar o token

1. **Casos de uso → Instagram → Personalizar → Configuração da API com login do Instagram.**
2. Na seção **"Gerar tokens de acesso"**, clique em **Adicionar conta** e entre com a conta da **rádio**.
3. Clique em **Gerar token** e copie o texto longo que aparece (começa com `IG...`).

   Esse token é de **longa duração** (60 dias). O servidor **renova sozinho** a cada 20 dias. Ele só morre se ficar mais de 60 dias sem renovar, ou se você trocar a senha do Instagram ou remover o app.

4. Repita para a conta da **Catau**.

## 7. Colar no estúdio

1. Abra o **Estúdio → Moderação → Instagram e meta** (só o admin vê essa parte).
2. No bloco **"Conexão com a API do Instagram"**, escolha **Rádio**, cole o token e clique em **Salvar token**.
3. O servidor testa o token na hora. Se der certo, aparece o @ da conta.
4. Repita com a **Catau**.

O token vai para uma área do banco que **nenhum celular consegue ler**; só as funções do servidor usam. Ele não fica no código nem no GitHub.

Em até 10 minutos, os seguidores e o último post aparecem no site.

---

## Problemas comuns

| Mensagem | O que fazer |
|---|---|
| "Invalid OAuth access token" | O token foi copiado incompleto ou expirou. Gere de novo (passo 6). |
| "Insufficient developer role" | A conta não aceitou o convite de testador (passo 5). |
| Seguidores não atualizam | O projeto precisa estar no plano **Blaze**, que permite tarefas agendadas. Veja o DEPLOY.md. |
| Trocou a senha do Instagram | O token cai. Gere e cole de novo. |

## Sobre a promoção

O Instagram exige que promoções digam que a plataforma não tem relação com elas. O regulamento padrão do estúdio já traz essa frase.

Também é proibido pedir para marcar pessoas em fotos que não são delas. Por isso, o site pede só **seguir, curtir e comentar**.
