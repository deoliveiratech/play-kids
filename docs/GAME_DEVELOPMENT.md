# Desenvolvimento de jogos

1. Adicione metadados em `src/core/catalog.ts` (id, faixa etária, categoria e habilidades).
2. Implemente a atividade em `src/games/` e carregue a experiência via import dinâmico.
3. Use alvos de toque amplos, instruções visuais, tentativas livres e saída previsível.
4. Chame `onFinish` quando a atividade terminar; a plataforma registra perfil, jogo, data e resumo.
5. Evite áudio obrigatório, dependências externas e cronômetros que penalizem a criança.
6. Atualize documentação e valide TypeScript/build. Para jogos com muitos recursos, garanta que os chunks sejam incluídos no precache PWA.

## Conhecimentos do Mundo

A primeira trilha é Geografia e usa conteúdo local sobre continentes, oceanos e países. Cada questão tem alternativas visuais/toque, tentativas sem punição e uma explicação após o acerto. Ao introduzir novos temas, mantenha perguntas adequadas à faixa Explorer, revise fatos e preserve o funcionamento offline.

## Bandeiras do Mundo e Capitais & Cidades

São jogos separados. Bandeiras do Mundo apresenta bandeiras nacionais em emoji e desenhos SVG locais para bandeiras estaduais e municipais. Capitais & Cidades pergunta por capitais e associa cidades a países. Ambos usam doze perguntas locais, quatro alternativas, tentativas sem punição e explicações no acerto.

## Persistência de desenhos

O jogo de pintura recebe `onSaveDrawing(dataUrl)` e envia PNGs locais para o perfil ativo. A galeria limita-se a 30 imagens por perfil; mantenha os arquivos dentro desse teto para evitar consumo excessivo de armazenamento no dispositivo. Novos modelos devem ser desenhados com Canvas/SVG local, sem URLs externas.

## Áudio

Use `audioManager` de `src/core/audio.ts` para voz em pt-BR e efeitos curtos, sem assets remotos. Os efeitos devem ser opcionais, iniciados por uma interação explícita e respeitar as preferências de som/volume do perfil.
