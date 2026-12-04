# PlayKids — instruções permanentes

- Público infantil (3 e 8 anos); mantenha a experiência segura, alegre, acessível e sem pressão.
- Não adicione publicidade, analytics, links externos acessíveis a crianças, compras, rankings ou recompensas aleatórias.
- Não faça requisições a serviços externos em tempo de uso. Assets visuais devem ser locais e originais.
- Mantenha React organizado por domínio. O catálogo em `src/core/catalog.ts` define os jogos e `src/games/` mantém suas atividades.
- Persistência de produto deve usar IndexedDB via `src/core/storage.ts`; não grave conteúdo infantil em serviços remotos.
- Use TypeScript strict, controles grandes, alternativas visuais ao áudio e respeite `prefers-reduced-motion`.
- Não armazene PIN parental em texto puro. A proteção local é uma barreira de interface, não segurança de sistema operacional.
- Ao adicionar um jogo, registre metadados, faixa etária, habilidades, funcionamento offline e ciclo de conclusão.
- Mantenha este conjunto de documentos atualizado: PRODUCT, ARCHITECTURE, ROADMAP, GAME_DEVELOPMENT, DESIGN_SYSTEM e CHANGELOG.
