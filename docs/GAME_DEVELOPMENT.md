# Desenvolvimento de jogos

1. Adicione metadados em `src/core/catalog.ts` (id, faixa etária, categoria e habilidades).
2. Implemente a atividade em `src/games/` e carregue a experiência via import dinâmico.
3. Use alvos de toque amplos, instruções visuais, tentativas livres e saída previsível.
4. Chame `onFinish` quando a atividade terminar; a plataforma registra perfil, jogo, data e resumo.
5. Evite áudio obrigatório, dependências externas e cronômetros que penalizem a criança.
6. Atualize documentação e valide TypeScript/build. Para jogos com muitos recursos, garanta que os chunks sejam incluídos no precache PWA.

## Persistência de desenhos

O jogo de pintura recebe `onSaveDrawing(dataUrl)` e envia PNGs locais para o perfil ativo. A galeria limita-se a 30 imagens por perfil; mantenha os arquivos dentro desse teto para evitar consumo excessivo de armazenamento no dispositivo. Novos modelos devem ser desenhados com Canvas/SVG local, sem URLs externas.

## Áudio

Use `audioManager` de `src/core/audio.ts` para voz em pt-BR e efeitos curtos, sem assets remotos. Os efeitos devem ser opcionais, iniciados por uma interação explícita e respeitar as preferências de som/volume do perfil.
