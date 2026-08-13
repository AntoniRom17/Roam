import type { BaseRecord, ISODateTime, Id } from '../types/domain';

export function createId(): Id {
  return crypto.randomUUID();
}

export function nowISO(): ISODateTime {
  return new Date().toISOString();
}

export function createRecord<T extends BaseRecord>(
  value: Omit<T, keyof BaseRecord>,
  overrides: Partial<BaseRecord> = {},
): T {
  const timestamp = nowISO();
  return {
    ...value,
    id: overrides.id ?? createId(),
    createdAt: overrides.createdAt ?? timestamp,
    updatedAt: overrides.updatedAt ?? timestamp,
  } as T;
}

export function touchRecord<T extends BaseRecord>(
  record: T,
  patch: Partial<Omit<T, keyof BaseRecord>>,
): T {
  return { ...record, ...patch, updatedAt: nowISO() };
}

export function compareUpdatedAt(a: BaseRecord, b: BaseRecord): number {
  return a.updatedAt.localeCompare(b.updatedAt);
}

export function formValue(data: FormData, key: string): string {
  const value = data.get(key);
  return typeof value === 'string' ? value.trim() : '';
}
