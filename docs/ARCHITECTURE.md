# Arquitetura

## Decisões

- React + TypeScript strict + Vite; React Router mantém URL de jogo e retorno navegáveis.
- `src/core/catalog.ts` é o registro de metadados. O módulo de jogos é importado sob demanda.
- Conhecimentos do Mundo mantém perguntas e explicações de geografia em dados locais no módulo de jogos; não consulta serviços externos.
- `src/core/storage.ts` concentra o acesso IndexedDB via `idb`, com um estado versionado e cópia de dados padrão.
- O scaffold Supabase contém cliente opcional via `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` e migrations com RLS, mas nenhuma tela ou rotina da aplicação sincroniza dados ainda; IndexedDB segue como armazenamento ativo.
- A leitura local migra uma vez os jogos de geografia para perfis existentes a partir de 7 anos, sem alterar outras preferências; `gameCatalogVersion` evita reativar jogos que responsáveis desabilitarem depois.
- `src/core/audio.ts` gerencia síntese em português e feedback sonoro Web Audio, controlados pelo perfil ativo; a preferência de voz guarda o `voiceURI` do navegador e retorna à voz padrão quando indisponível.
- `src/types.ts` define os contratos de perfil, progresso e catálogo.
- Fora da área dos responsáveis, a camada de apresentação não chama serviços externos. A autenticação Supabase e a sincronização familiar só começam por ação explícita do responsável.
- O schema remoto contém o catálogo seedado e separa famílias, perfis, preferências, atividades, conquistas, uso diário e metadados de desenhos. PNGs usam bucket privado. O PIN parental não é incluído. A sincronização mescla atividades/conquistas/desenhos e usa os valores locais para conflitos de perfil/configurações.
- O plugin PWA gera manifest e service worker com precache dos assets de build; atualização é solicitada, não forçada durante uma partida.

## Fluxo principal

Na inicialização, a aplicação carrega estado local; ao selecionar jogador, o dashboard usa jogos habilitados e progresso daquele perfil. O jogo é lazy-loaded e comunica seu encerramento com a página central, que registra uma atividade no perfil ativo. A área parental usa PIN com salt e PBKDF2-SHA-256 via Web Crypto e oferece edição/exportação/importação. Os limites de sessão e uso diário param quando a aba fica oculta; a loja de controle usa uma concessão transacional compartilhada entre abas.

## Persistência e limites

IndexedDB mantém o estado em um objeto `app` com `version: 1`, incluindo desenhos PNG codificados em Data URL por perfil. A loja `control` (banco IndexedDB versão 2) guarda uso diário e uma concessão de sessão com validade de 15 segundos; transações atômicas impedem que duas abas contem o mesmo tempo ao mesmo tempo. O uso visível do dashboard e dos jogos é agregado entre perfis e reinicia pela data local do dispositivo. A leitura normaliza perfis criados antes dos campos de galeria/volume; migrações de dados de perfil ainda não foram implementadas. Backups JSON declaram versão e passam verificações estruturais, incluindo limite e tipo dos desenhos, antes de substituir o estado. Excluir os dados locais limpa também o uso e as concessões de tempo. A área parental é uma barreira de navegação local, não proteção contra quem controla o navegador ou o dispositivo.

## Offline

O service worker de produção usa precache dos assets do build, incluindo os chunks lazy gerados. A primeira visita/instalação requer conexão para baixar os arquivos. O comportamento de instalação varia entre navegadores; o manifesto também pode ser instalado pelo menu do navegador.
