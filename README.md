# PlayKids

Plataforma local-first de jogos educativos. Consulte `docs/PRODUCT.md` para a visão, `docs/ROADMAP.md` para a cobertura do plano e `AGENTS.md` para diretrizes permanentes.

## Requisitos

Node.js 20.19+ e npm.

## Executar localmente

```sh
npm install
npm run dev
```

## Validação e build

```sh
npm test
npm run build
npm run preview
```

## Instalar como PWA

Faça uma build e sirva por HTTPS ou localhost. Abra o endereço no navegador e use a opção de instalação do próprio navegador. Em navegadores compatíveis, o PlayKids também apresenta um botão de instalação. Após carregar a primeira vez com conexão, o service worker mantém os recursos compilados disponíveis offline. Atualizações aguardam a política de atualização do navegador e não são forçadas no meio do jogo.

## Deploy

Execute `npm run build` e publique o diretório `dist/` em hospedagem estática com HTTPS e fallback de navegação para `index.html`. Nenhuma variável de ambiente ou serviço remoto é necessário.

## Dados e privacidade

Perfis, progresso, desenhos e tempo diário ficam no IndexedDB deste navegador. Limpar os dados do site, desinstalar o navegador ou falhas de armazenamento podem apagar informações; exporte backups na área dos responsáveis. PIN parental é hash local com salt e serve somente como barreira de interface. Não existe sincronização em nuvem.

## Limitações da versão

Este incremento implementa um MVP funcional inicial, mas alguns itens do plano ainda estão pendentes: veja `docs/ROADMAP.md`. A síntese de voz depende do navegador e não é garantida offline em todos os dispositivos. Os desenhos são armazenados no IndexedDB local e devem ser incluídos em backups periódicos.

Made with love S2
