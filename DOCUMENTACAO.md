# Documentação do Cruzeiro do Sul 4.0

Este guia descreve como o aplicativo está organizado, como os fluxos funcionam e para que serve cada declaração e etapa de lógica do código. Os componentes de interface têm muitas linhas de estilo; as propriedades de estilo seguem nomes diretos (por exemplo, `paddingHorizontal` define espaço interno horizontal e `backgroundColor` define a cor de fundo) e são explicadas por grupo ao final de cada tela.

## 1. Estrutura das pastas

```text
src/
  app/                 Rotas Expo Router e navegação
    (private)/         Rotas acessíveis somente com sessão
  components/          Componentes reutilizados e específicos por plataforma
  providers/           Estado global de autenticação
  screens/             Conteúdo visual das telas
  utils/               Conexão com Supabase e operações de dados
assets/                Ícones e imagens locais
supabase/schema.sql    Estrutura SQL, gatilho de perfil e políticas RLS
DOCUMENTACAO.md        Este guia
```

`package.json` usa `expo-router/entry` para iniciar o roteador. O `app.json` declara o esquema de deep link `cruzeirodosul4`, o plugin do Router e rotas tipadas. O `.env.local` guarda a URL do projeto e a chave pública do Supabase; não deve ser enviado ao Git. A chave `EXPO_PUBLIC_*` fica disponível no app cliente e não pode ser uma chave `service_role`.

## 2. Fluxo completo de navegação e autenticação

1. `src/app/_layout.tsx` envolve todas as rotas em `AuthProvider` e cria o navegador principal.
2. `src/app/index.tsx` mostra o login quando não há sessão. A sessão ativa redireciona para `/(private)/inicio`.
3. `src/app/cadastro.tsx` chama `supabase.auth.signUp`, enviando nome e interesses como metadados do usuário.
4. O Supabase grava a conta de autenticação; o gatilho SQL cria o perfil correspondente em `profiles`.
5. A tela privada consulta a sessão. Sem usuário autenticado, o layout redireciona ao login.
6. A tela inicial consulta `events`; mapa e lista exibem os eventos. A tela “Meus eventos” permite criar, editar e excluir eventos próprios.
7. O perfil consulta `profiles` e salva nome/interesses no banco e nos metadados do usuário.
8. O botão de sair chama `supabase.auth.signOut()`. `AuthProvider` recebe a mudança da sessão e a área privada volta ao login.

O envio de confirmação de e-mail está desligado nas configurações de Authentication do projeto Supabase (alteração feita anteriormente no painel). Uma conta que já existia sem confirmação pode continuar marcada como não confirmada; desligar a confirmação não altera retroativamente esse usuário. O app apresenta a mensagem retornada pelo Supabase nesse caso.

## 3. Supabase, tabelas e proteção

### `src/utils/supabase.ts`

- Importa o polyfill de URL exigido no ambiente React Native, `AppState`/`Platform`, o armazenamento local e `createClient`.
- Lê `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_KEY` do ambiente carregado pelo Expo.
- Interrompe a inicialização com uma mensagem clara se qualquer variável estiver ausente.
- Cria um único cliente Supabase. No celular, `AsyncStorage` persiste a sessão; no navegador, o armazenamento padrão do Supabase é usado.
- `autoRefreshToken` renova tokens; `persistSession` conserva o login entre aberturas; `detectSessionInUrl: false` impede que o cliente interprete automaticamente a URL do navegador como retorno de autenticação.
- Em iOS/Android, um listener de `AppState` inicia a renovação de token quando o app volta ao primeiro plano e a pausa em segundo plano.

### `supabase/schema.sql`

- `profiles`: perfil ligado ao ID da conta em `auth.users`; guarda nome, interesses e datas.
- RLS (`row level security`) é ativado. As regras permitem que a pessoa autenticada consulte, crie e atualize apenas seu próprio perfil (`auth.uid() = id`).
- `create_profile_for_new_user()`: função SQL executada depois da inserção de uma conta. Lê `nome` e `interesses` dos metadados e cria o perfil sem duplicá-lo.
- `on_auth_user_created_profile`: gatilho que chama a função acima para cada nova conta.
- `events`: armazena dono, nome, categoria, rua, número, bairro, cidade, data do evento, horário, coordenadas opcionais, restrição etária e data de criação. A coluna `event_date` pode ser nula para manter compatibilidade com eventos antigos. A coluna antiga `address` continua guardando uma forma legada/formatada do endereço.
- A role `authenticated` recebe privilégios SQL de leitura, inserção, edição e exclusão na tabela. As políticas RLS continuam restringindo as operações: eventos podem ser lidos por usuários autenticados; inserir, editar e excluir só é permitido para o dono (`auth.uid() = owner_id`).
- O script pode ser executado novamente: cria tabelas se ausentes, remove somente políticas com os nomes deste app e as recria. Não apaga linhas das tabelas.

### `src/utils/data.ts`: contrato e função por função

- `Evento`: modelo usado na interface, com data anulável, campos de endereço separados em português e coordenadas anuláveis.
- `EventoDb`: formato retornado pelo PostgreSQL, com colunas em inglês e `snake_case`.
- `montarEndereco(endereco)`: remove espaços extras, junta rua/número/bairro/cidade e omite o número se estiver vazio.
- `normalizarDataEvento(data)`: valida dia/mês/ano no formato `DD/MM/AAAA` e converte para `AAAA-MM-DD`, formato da coluna SQL `date`.
- `formatarDataEvento(data)`: converte a data SQL para `DD/MM/AAAA` para exibição; retorna texto vazio se não houver data.
- `fromDb(event)`: converte um registro `events` para o modelo `Evento`, incluindo `event_date` em `dataEvento`. Monta `local` com os campos separados; para linhas antigas sem campos novos, usa o texto de `address`.
- `listarEventos()`: faz `select(*)`, ordena os mais recentes primeiro, lança qualquer erro Supabase e converte cada linha com `fromDb`.
- `listarMeusEventos()`: pede o usuário autenticado, devolve lista vazia se não há usuário, filtra por `owner_id`, ordena e converte o resultado.
- `criarEvento(input)`: verifica sessão, converte os campos incluindo `dataEvento` para colunas SQL, grava endereço estruturado e o texto compatível em `address`, define o dono com o ID da sessão, insere e devolve o registro convertido.
- `atualizarEvento(id, input)`: exige sessão, atualiza endereço estruturado e os demais campos, limita a operação por `id` e `owner_id`. `single()` exige exatamente um registro retornado.
- `Perfil`: forma dos dados de perfil entregues à interface.
- `obterMeuPerfil()`: identifica o usuário e procura a linha por ID. `maybeSingle()` aceita que não exista linha. Nesse caso, cria um perfil inicial a partir dos metadados da conta; assim usuários anteriores ao gatilho também conseguem abrir o perfil.
- `atualizarMeuPerfil(input)`: grava nome/interesses/data de atualização com `upsert`; também sincroniza nome/interesses nos metadados de autenticação; por fim converte o registro ao tipo `Perfil`.
- `excluirEvento(id)`: exige sessão e envia `delete` filtrando ID e dono. A política RLS do servidor valida a permissão novamente.

## 4. Autenticação compartilhada

### `src/providers/AuthProvider.tsx`

- `AuthContextValue` tipa o contexto: `session` é uma sessão Supabase ou `null`; `carregando` indica se a sessão inicial ainda está sendo resolvida.
- `AuthContext` começa sem provedor (`undefined`) para detectar uso incorreto.
- `AuthProvider({ children })` cria estados de sessão e carregamento.
- O `useEffect` marca o efeito como ativo, consulta `getSession()` para restaurar o login salvo e atualiza a interface. O `catch` trata falha inesperada e `finally` lógico libera a tela de carregamento.
- `onAuthStateChange` observa login, cadastro e logout e mantém o estado global sincronizado.
- A função de limpeza marca o efeito como inativo e remove a inscrição do listener, evitando atualizações depois que o provedor desmonta.
- `useAuth()` devolve o contexto. Se chamado fora do provedor, lança erro de programação com uma explicação.

## 5. Rotas Expo Router

### `src/app/_layout.tsx`

- Importa React, `Stack` e o provedor.
- `RootLayout()` cria o provedor global e a pilha sem cabeçalhos nativos, registrando `index`, `cadastro` e o grupo privado.

### `src/app/index.tsx`

- `LoginRoute()` lê sessão e carregamento com `useAuth`.
- Durante a restauração mostra um indicador; com sessão envia para a página inicial privada.
- Sem sessão monta `TelaLogin` e passa funções de navegação e chamadas de autenticação.
- `aoEntrar` chama `signInWithPassword` com e-mail e senha e propaga erro para a tela traduzir.
- `aoEsquecerSenha` chama `resetPasswordForEmail` com URL de retorno criada por `expo-linking` e propaga erros.
- `styles.carregando` centraliza o indicador sobre o fundo claro.

### `src/app/cadastro.tsx`

- `CadastroRoute()` espera a sessão inicial; usuário já autenticado vai à área privada.
- `aoVoltarParaLogin` substitui a rota pelo início.
- `aoConcluirCadastro` envia e-mail, senha, nome e interesses para `signUp`; lança erros e informa se a resposta já trouxe sessão (`!data.session` indica confirmação pendente no servidor).

### `src/app/redefinir-senha.tsx`

- `RedefinirSenhaRoute()` lê a URL de entrada com `Linking.useLinkingURL()` e mantém estados de validação, nova senha, mensagem e carregamento.
- O efeito `validarLink()` interpreta parâmetros da URL. `exchangeCodeForSession(code)` conclui o fluxo PKCE; `setSession()` aceita o formato que já traz access/refresh tokens. Sem código/tokens, erro de URL ou código expirado, a tela não permite enviar senha.
- `salvarNovaSenha()` exige senha com oito caracteres e confirmação igual. Só chama `supabase.auth.updateUser({ password })` quando a sessão de recuperação foi validada; erros e sucesso são apresentados no formulário.
- Uma sessão validada e senha atualizada redireciona para a área privada. O estado de atividade impede alteração de tela depois que a rota desmonta.
- O JSX apresenta a mensagem de uso do link, carregamento ou formulário seguro. `styles` adapta cartão, campos e botão a telas pequenas.
- No Supabase, a URL de retorno do app precisa estar cadastrada em **Authentication > URL Configuration > Redirect URLs**. A URL nativa deste projeto é `cruzeirodosul4://redefinir-senha`; também cadastre a URL do servidor web local e a URL final de produção, quando existir.

### `src/app/(private)/_layout.tsx`

- `PrivateLayout()` exibe carregamento enquanto a sessão é restaurada e redireciona para `/` se a pessoa não estiver autenticada.
- O navegador `Tabs` declara as abas Início, Mapa e Meus eventos, seus títulos, ícones e cores. O perfil existe como rota, mas fica oculto da barra com `href: null`.
- `styles.carregando` centraliza o estado de carregamento.

### Rotas privadas restantes

- `inicio.tsx` obtém o nome dos metadados, renderiza a tela principal, liga a imagem do avatar ao perfil e o botão de saída ao `signOut`.
- `mapa.tsx` apenas monta `MapaTela`; `eventos.tsx` monta `TerceiraTela`. Essas rotas mantêm o roteamento fora do componente visual.
- `perfil.tsx` obtém o nome da sessão e monta `PerfilTela`; o botão voltar substitui a rota pela tela inicial.

## 6. Telas e funções de interface

### `src/screens/TelaLogin.tsx`

- `Props` descreve os três comandos injetados pela rota: entrar, recuperar senha e abrir cadastro.
- `TelaLogin(...)` cria estado para e-mail, senha, carregamento e mensagem/sucesso.
- `entrar()`: valida os campos; limpa mensagem anterior; ativa o estado ocupado; chama `aoEntrar`; em erro converte credenciais inválidas, confirmação pendente e falha de rede em texto amigável; `finally` sempre reativa o botão.
- O toque em “Esqueci minha senha” exige e-mail; chama `aoEsquecerSenha`, mostra êxito ou erro e controla a cor da mensagem.
- O JSX cria fundo, teclado adaptável, formulário e rodapé. `TextInput` configura teclado de e-mail, texto sem capitalização e senha escondida; os botões chamam handlers passados pela rota.
- O objeto `styles` define cores, dimensões, espaçamentos, cantos arredondados, tipografia, sombra e alinhamento da tela inspirada na imagem fornecida.

### `src/screens/TelaCadastro.tsx`

- `Props` define a submissão assíncrona e retorno ao login.
- `opcoes` é o catálogo de interesses exibido como chips.
- `TelaCadastro(...)` cria estado para os campos, interesses selecionados, carregamento e mensagem.
- `alternarInteresse(item)` inclui ou remove um item usando o estado anterior, sem alterar o array anterior.
- `concluir()`: valida nome/e-mail/senha, exige pelo menos oito caracteres, ativa carregamento e chama `aoConcluirCadastro`. Se a resposta pede confirmação, mostra o aviso. No `catch`, distingue limite de e-mails, conta existente, senha fraca, e-mail inválido e falha de rede. O `finally` encerra carregamento.
- O JSX conecta campos e chips aos estados, marca erros para leitores de tela e desativa o botão durante a chamada. O rodapé volta ao login.
- `styles` organiza cabeçalho, formulário, chips, mensagens, botão e rodapé para telas móveis com rolagem e teclado.

### `src/screens/PrimeiraTela.tsx`

- `TelaPrincipalProps`: callbacks de abrir perfil/sair e nome para a saudação.
- `categorias`: opções de filtro que correspondem às categorias gravadas no Supabase.
- `TelaPrincipal(...)` mantém eventos, filtro, busca, item expandido, mensagem e carregamento.
- Seu `useEffect` chama `listarEventos()` quando a tela abre. A variável `ativo` impede atualização depois de desmontar; `catch` mostra erro e `finally` tira o indicador.
- `eventosFiltrados` usa `useMemo`: normaliza o termo, filtra por nome/local/categoria e pelo chip ativo; só refaz a lista quando os dados ou os filtros mudam.
- `alternarEvento(id)` abre ou fecha detalhes do evento selecionado.
- O JSX mostra avatar clicável, logout, busca, categorias, carregamento/erro/estado vazio e cards provenientes do banco. O cartão expandido destaca restrição +18.
- `styles` usa `flex`, dimensões adaptáveis e rolagem; não há mais margem vertical fixa nem eventos de demonstração codificados na tela.

### `src/screens/MapaTela.tsx`

- `categorias` declara os filtros apresentados sobre o mapa.
- `MapaTela()` possui estado para pesquisa, categoria, seleção, eventos, mensagem e carregamento.
- `useEffect` carrega os eventos reais de `listarEventos()` e cancela atualizações depois de sair da tela.
- `eventosFiltrados` aplica busca sem diferença entre maiúsculas/minúsculas e comparação de categoria; `useMemo` evita refazer o filtro sem mudança nas dependências.
- `MapaEventos` recebe a lista e callbacks para escolher/limpar seleção.
- O campo de busca e chips mudam o estado; o cartão sobreposto apresenta categoria, nome, dia, horário e local do evento escolhido.
- `styles` posiciona controles flutuantes e painel de detalhe sobre o mapa.

### `src/screens/TerceiraTela.tsx` (Meus eventos)

- Estados mantêm a lista privada, progresso, mensagem, ID sendo editado e dados do formulário.
- O `useEffect` chama `listarMeusEventos()` ao abrir a tela e protege contra atualizações após desmontagem.
- `categoriasDisponiveis` enumera as categorias que o formulário salva.
- `salvarEvento()`: exige nome e data válida `DD/MM/AAAA` para novos eventos; ao editar um evento antigo, a data pode ficar vazia. Valida rua, bairro e cidade (número é opcional); normaliza vírgula decimal nas coordenadas; exige latitude e longitude juntas e valida seus intervalos geográficos; formata o endereço e monta o objeto da interface. Se há ID, chama `atualizarEvento`; senão chama `criarEvento`. Erros são mostrados sem apagar o formulário. Após sucesso, limpa os campos e o modo edição.
- `excluirEvento(id)`: chama a operação protegida pelo dono/RLS e remove o item local após sucesso; mostra erro se falhar.
- `editarEvento(evento)`: copia os campos selecionados para o formulário, ativa modo edição e limpa mensagens.
- O JSX lista eventos do usuário, exibe botões editar/excluir, categorias, data, campos de endereço separados, horário, coordenadas opcionais, restrição etária e botão para salvar/cancelar. Ao editar, data, endereço e coordenadas existentes são preenchidos; ao salvar, as coordenadas ficam disponíveis para os marcadores no mapa nativo. O `KeyboardAvoidingView` ajusta a tela ao teclado; `ScrollView` preserva toques nos campos.
- `styles` descreve cartões, formulário, estado etário, botões, chips e espaçamento.

### `src/screens/PerfilTela.tsx`

- `interessesDisponiveis` enumera as preferências do perfil.
- `PerfilTela(...)` cria estados para nome, interesses, carregamento, salvamento e resultado da operação.
- `useEffect` chama `obterMeuPerfil()`, preenche os campos e cancela atualização quando a tela fecha.
- `alternarInteresse(interesse)` inclui/remove a preferência selecionada.
- `salvar()`: valida o nome, marca salvamento, chama `atualizarMeuPerfil`, mostra sucesso/erro e sempre limpa o indicador em `finally`.
- O JSX exibe voltar, imagem local do perfil, campos, chips e botão de salvar. `accessibilityState` expõe se cada checkbox está marcado.
- `styles` controla hierarquia visual e estados de sucesso/erro.

## 7. Componentes do mapa por plataforma

- `src/components/MapaEventos.tsx` é o fallback de resolução de módulo: exporta a versão web para plataformas sem uma variante dedicada.
- `MapaEventos.native.tsx`: `MapaEventos({ eventos, aoSelecionar, aoLimparSelecao })` exibe `MapView` centrado em Cruzeiro do Sul. Filtra eventos que possuem latitude e longitude e desenha um `Marker` para cada um. O toque no mapa limpa a seleção; toque no marcador seleciona evento. As coordenadas são anuláveis e o filtro garante valores presentes antes de construir o marcador.
- `MapaEventos.web.tsx`: a mesma assinatura recebe lista e callbacks. No navegador apresenta um mapa ilustrativo, aviso de que o mapa interativo fica no celular e lista selecionável. Lista vazia mostra mensagem; cada cartão mostra os campos básicos e chama seleção.

## 8. Observações operacionais e pendências externas

- O schema `profiles`/`events` foi aplicado ao projeto Supabase configurado no `.env.local`; o editor SQL retornou `Success. No rows returned`.
- O código está conectado à chave pública do projeto. Nunca inserir chave secreta/service-role no app.
- O mapa nativo desenha marcadores quando o evento tem coordenadas. No formulário, latitude e longitude são opcionais; informe ambas para gerar um marcador. A versão web mostra um mapa ilustrativo e uma lista selecionável.
- Contas que já existiam antes de desligar a confirmação podem exigir confirmação do endereço ou tratamento manual no painel. Essa verificação altera acesso à conta e deve ser feita pelo proprietário da conta.
- A recuperação envia e-mail pelo Supabase. O app já tem a rota de nova senha; falta permitir as URLs corretas na lista **Redirect URLs** do Supabase antes do link ser usado.
- A execução de lint e TypeScript está descrita no resultado da tarefa; use `npx expo lint` e `npx tsc --noEmit` após alterações.
