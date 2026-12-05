# Roadmap do MVP v0.1.0

## Fundação — implementada

- [x] React, Vite, TypeScript strict, roteamento, estilos responsivos e catálogo modular.
- [x] Manifest, ícone, service worker e atualização controlada via vite-plugin-pwa.
- [x] Documentação inicial.

## Plataforma — parcialmente implementada

- [x] Perfis iniciais, seleção, dashboard e catálogo por faixa.
- [x] Registro de jogos, carregamento sob demanda, persistência IndexedDB e progresso individual.
- [x] Preferências básicas, edição e exclusão de perfil, e habilitação de jogos por perfil.
- [x] Preferência individual de áudio controla a fala de animais.
- [x] Audio Manager compartilhado com sons de interação e volume/silenciamento por perfil; fala de animais usa síntese do navegador.
- [x] Responsáveis podem escolher e pré-escutar uma voz em português disponibilizada pelo navegador para cada perfil.
- [x] Scaffold de autenticação de responsáveis e sincronização manual Supabase com RLS, bucket privado e mesclagem local/cloud.
- [ ] Revisar consentimento, exclusão de conta/dados remotos e política de conflitos antes de produção; aplicar migration de chaves de sincronização em projetos já existentes.

## Kids Junior — parcialmente implementado

- [x] Formas e cores com 12 desafios de identificação e arrastar/soltar, sempre com alternativa de toque.
- [x] Animais e sons com instrução falada e alternativas visuais.
- [x] Oito animais domésticos, da fazenda e selvagens, com alternativas variáveis.
- [x] Desenho livre em Canvas com paleta, borracha, preenchimento e limpeza.
- [x] Desenho livre com paleta e galeria por perfil guardada no IndexedDB e incluída no backup.
- [x] Sete modelos locais para pintura, incluindo casa, sol, flor, carro, gato, borboleta e formas; desfazer e refazer.
- [ ] Gravações locais de sons de animais; as falas curtas usam síntese pt-BR do navegador, com escolha da voz quando suportada.

## Kids Explorer — parcialmente implementado

- [x] Aventura matemática com questões geradas em cinco mundos de dificuldade, quatro operações, comparação, sequências, problemas e dicas.
- [x] Alternativas matemáticas embaralhadas por etapa e celebração animada com explicação e habilidade praticada.
- [x] Labirintos gerados em três tamanhos, com solução garantida e controles por toque e teclado.
- [x] Tabuleiro do robô com obstáculos, três missões progressivas, fila editável, execução passo a passo, destaque de comandos, blocos de repetição e explicação de erros.
- [x] Conhecimentos do Mundo com trilha offline de geografia em três mundos e trinta fases: continentes, oceanos, países, capitais e paisagens naturais, com alternativas e explicações.
- [x] Bandeiras do Mundo com doze desafios offline sobre bandeiras nacionais, estaduais e de cidades.
- [x] Capitais & Cidades com doze desafios offline sobre capitais e cidades, alternativas acessíveis e explicações após o acerto.

## Área parental e homologação — parcialmente implementadas

- [x] PIN com salt/hash, edição de perfil, configurações de limite, histórico, backup e restauração validados.
- [x] Duração máxima por sessão com aviso antecipado e pausa da contagem quando a página fica oculta.
- [x] Limite diário persistido, uma sessão ativa por vez entre abas e aviso antes do limite.
- [x] Responsáveis podem estender o tempo alterando ou desativando limites na área parental.
- [x] Exportação de desenhos via backup, exclusão de perfil e habilitação de jogos individuais.
- [x] Testes de contrato do catálogo e build de produção.
- [ ] Cobertura dos fluxos, revisão de acessibilidade e verificação em Chromium/Safari.

## Pendências conhecidas para fechar aceite integral

Os jogos estão jogáveis, mas ainda não cobrem todas as variações do plano. Os limites contam o uso visível do dashboard e dos jogos, agregado entre perfis. Uma aba oculta pode reter a trava por até 15 segundos antes de outra aba iniciar. A extensão é feita por alteração dos limites no painel parental, sem um botão dedicado de “mais 10 minutos”. O áudio falado depende da disponibilidade de Speech Synthesis. O estado no IndexedDB ainda não tem migrações de dados do perfil entre versões; a abertura do banco agora versiona a loja de controle de tempo. Fazer build de produção antes de publicar e testar a primeira instalação offline em cada navegador-alvo.
