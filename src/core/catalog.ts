import type { GameDefinition } from '../types';
export const catalog: GameDefinition[] = [
  { id: 'shapes', name: 'Formas & Cores', description: 'Encontre cores e formas pelo caminho.', category: 'junior', minAge: 3, recommendedMaxAge: 6, emoji: '🔷', skills: ['Reconhecimento visual', 'Coordenação motora'], enabled: true },
  { id: 'animals', name: 'Animais & Sons', description: 'Descubra quem faz cada som.', category: 'junior', minAge: 3, recommendedMaxAge: 6, emoji: '🐮', skills: ['Memória', 'Vocabulário'], enabled: true },
  { id: 'coloring', name: 'Pintura Digital', description: 'Crie uma obra colorida do seu jeito.', category: 'junior', minAge: 3, recommendedMaxAge: 8, emoji: '🎨', skills: ['Criatividade', 'Coordenação motora'], enabled: true },
  { id: 'math', name: 'Aventura Matemática', description: 'Resolva desafios para explorar a ilha.', category: 'explorer', minAge: 7, recommendedMaxAge: 12, emoji: '🧭', skills: ['Matemática', 'Resolução de problemas'], enabled: true },
  { id: 'maze', name: 'Labirinto do Tesouro', description: 'Encontre a saída e descubra o tesouro.', category: 'explorer', minAge: 7, recommendedMaxAge: 12, emoji: '🗺️', skills: ['Planejamento', 'Raciocínio lógico'], enabled: true },
  { id: 'robot', name: 'Programe o Robô', description: 'Organize comandos e guie o robô.', category: 'explorer', minAge: 7, recommendedMaxAge: 12, emoji: '🤖', skills: ['Algoritmos', 'Planejamento'], enabled: true },
  { id: 'knowledge', name: 'Conhecimentos do Mundo', description: 'Explore continentes, oceanos e países.', category: 'explorer', minAge: 7, recommendedMaxAge: 12, emoji: '🌍', skills: ['Geografia', 'Conhecimentos gerais', 'Leitura'], enabled: true },
  { id: 'flags', name: 'Bandeiras do Mundo', description: 'Descubra bandeiras de países, estados e cidades.', category: 'explorer', minAge: 7, recommendedMaxAge: 12, emoji: '🚩', skills: ['Geografia', 'Memória visual', 'Conhecimentos gerais'], enabled: true },
  { id: 'cities', name: 'Capitais & Cidades', description: 'Explore capitais e cidades de vários países.', category: 'explorer', minAge: 7, recommendedMaxAge: 12, emoji: '🏙️', skills: ['Geografia', 'Memória', 'Conhecimentos gerais'], enabled: true },
];
