import { describe, expect, it } from 'vitest';
import { normalize, rankSearch, type SearchResult } from './search';

const results: SearchResult[] = [
  { id: '1', kind: 'Flight', title: 'United UA 881', subtitle: 'ORD → HND', route: '/flight', keywords: 'united ua 881 ord hnd abc123', updatedAt: '2026-01-01' },
  { id: '2', kind: 'Place', title: 'Sushi Kondo', subtitle: 'Ginza', route: '/place', keywords: 'sushi kondo ginza dinner', favorite: true, updatedAt: '2026-01-02' },
  { id: '3', kind: 'Packing', title: 'Passport', subtitle: 'Essentials', route: '/packing', keywords: 'passport essentials', updatedAt: '2026-01-03' },
];

describe('local search', () => {
  it('normalizes case and accents', () => expect(normalize('  Café  TOKYO ')).toBe('cafe tokyo'));
  it('finds confirmation numbers', () => expect(rankSearch(results, 'ABC123')[0]?.id).toBe('1'));
  it('prioritizes exact title matches', () => expect(rankSearch(results, 'passport')[0]?.id).toBe('3'));
  it('requires every query token to appear', () => expect(rankSearch(results, 'sushi ginza')[0]?.id).toBe('2'));
});
