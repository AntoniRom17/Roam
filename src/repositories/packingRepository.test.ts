import { describe, expect, it } from 'vitest';
import { packingProgress } from './packingRepository';
import type { PackingItem } from '../types/domain';

const base: PackingItem = { id: 'one', createdAt: '', updatedAt: '', tripId: 'trip', listId: 'list', name: 'Passport', category: 'Essentials', quantity: 1, packed: false, rank: 1 };

describe('packing progress', () => {
  it('returns zero for an empty list', () => expect(packingProgress([])).toEqual({ packed: 0, total: 0, percent: 0 }));
  it('calculates rounded completion', () => {
    const items = [base, { ...base, id: 'two', packed: true }, { ...base, id: 'three', packed: true }];
    expect(packingProgress(items)).toEqual({ packed: 2, total: 3, percent: 67 });
  });
});
