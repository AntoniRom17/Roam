import { db } from '../db/database';
import { createRecord, nowISO } from '../lib/records';
import type { Id, PackingItem, PackingList, PackingTemplate, PackingTemplateItem } from '../types/domain';

export const packingRepository = {
  async ensureList(tripId: Id): Promise<PackingList> {
    const existing = await db.packingLists.where('tripId').equals(tripId).first();
    if (existing) return existing;
    const list = createRecord<PackingList>({ tripId, name: 'Packing list' });
    await db.packingLists.add(list);
    return list;
  },
  async addItem(
    tripId: Id,
    input: Pick<PackingItem, 'name' | 'category'> & Partial<Pick<PackingItem, 'quantity' | 'notes'>>,
  ): Promise<PackingItem> {
    const list = await this.ensureList(tripId);
    const siblings = await db.packingItems.where('listId').equals(list.id).sortBy('rank');
    const item = createRecord<PackingItem>({
      tripId,
      listId: list.id,
      name: input.name.trim(),
      category: input.category,
      quantity: input.quantity ?? 1,
      notes: input.notes,
      packed: false,
      rank: (siblings.at(-1)?.rank ?? 0) + 1024,
    });
    if (!item.name) throw new Error('Add an item to pack.');
    await db.packingItems.add(item);
    return item;
  },
  async toggleItem(id: Id): Promise<void> {
    const item = await db.packingItems.get(id);
    if (item) await db.packingItems.update(id, { packed: !item.packed, updatedAt: nowISO() });
  },
  async removeItem(id: Id): Promise<void> {
    await db.packingItems.delete(id);
  },
  async saveTemplate(name: string, items: PackingItem[]): Promise<PackingTemplate> {
    const template = createRecord<PackingTemplate>({ name: name.trim() || 'My packing template' });
    const templateItems = items.map((item) =>
      createRecord<PackingTemplateItem>({
        templateId: template.id,
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        rank: item.rank,
      }),
    );
    await db.transaction('rw', db.packingTemplates, db.packingTemplateItems, async () => {
      await db.packingTemplates.add(template);
      await db.packingTemplateItems.bulkAdd(templateItems);
    });
    return template;
  },
  async applyTemplate(tripId: Id, templateId: Id): Promise<number> {
    const list = await this.ensureList(tripId);
    const items = await db.packingTemplateItems.where('templateId').equals(templateId).sortBy('rank');
    const offset = ((await db.packingItems.where('listId').equals(list.id).sortBy('rank')).at(-1)?.rank ?? 0) + 1024;
    const records = items.map((item, index) =>
      createRecord<PackingItem>({
        tripId,
        listId: list.id,
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        packed: false,
        rank: offset + index * 1024,
        templateItemId: item.id,
      }),
    );
    await db.packingItems.bulkAdd(records);
    return records.length;
  },
};

export function packingProgress(items: PackingItem[]): { packed: number; total: number; percent: number } {
  const total = items.length;
  const packed = items.filter((item) => item.packed).length;
  return { packed, total, percent: total ? Math.round((packed / total) * 100) : 0 };
}
