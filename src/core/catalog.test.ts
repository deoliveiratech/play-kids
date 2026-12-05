import { describe, expect, it } from 'vitest';
import { catalog } from './catalog';

describe('catalog', () => {
  it('registers nine enabled games with unique identifiers and useful age ranges', () => {
    expect(catalog).toHaveLength(9);
    expect(new Set(catalog.map(game => game.id)).size).toBe(catalog.length);
    for (const game of catalog) {
      expect(game.enabled).toBe(true);
      expect(game.minAge).toBeGreaterThan(0);
      expect(game.recommendedMaxAge).toBeGreaterThanOrEqual(game.minAge);
      expect(game.skills.length).toBeGreaterThan(0);
    }
  });
  it('covers the junior and explorer age groups', () => {
    expect(catalog.filter(game => game.category === 'junior').map(game => game.id)).toEqual(['shapes', 'animals', 'coloring']);
    expect(catalog.filter(game => game.category === 'explorer').map(game => game.id)).toEqual(['math', 'maze', 'robot', 'knowledge', 'flags', 'cities']);
  });
});
