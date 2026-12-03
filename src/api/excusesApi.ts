import { apiRequest } from './client';

export interface RecipientDto {
  id: number;
  name: string;
}

export interface AbsurdityLevelDto {
  id: number;
  name: string;
  sortOrder: number;
}

export interface GeneratorOptionsDto {
  recipients: RecipientDto[];
  absurdityLevels: AbsurdityLevelDto[];
}

export interface ExcusePartDto {
  id: number;
  recipientId: number;
  absurdityLevelId: number;
  partNumber: number;
  content: string;
}

export interface GeneratedExcuseDto {
  recipientId: number;
  absurdityLevelId: number;
  parts: ExcusePartDto[];
}

export interface SaveExcuseCommand {
  recipientId: number;
  absurdityLevelId: number;
  part1Id: number;
  part2Id: number;
  part3Id: number;
  part4Id: number;
}

export interface SaveExcuseResponse {
  id: number;
}

export interface SavedExcuseItemDto {
  id: number;
  recipientId: number;
  recipientName: string;
  absurdityLevelId: number;
  absurdityLevelName: string;
  fullExcuseText: string;
  createdAt: string;
}

export interface SavedExcusesScreenDto {
  recipientId: number;
  absurdityLevelId: number;
  count: number;
  maxLimit: number;
  items: SavedExcuseItemDto[];
}

function normalizeRecipient(raw: any, index: number): RecipientDto {
  return {
    id: Number(raw?.id ?? raw?.Id ?? index + 1),
    name: String(raw?.name ?? raw?.Name ?? `Recipient ${index + 1}`),
  };
}

function normalizeLevel(raw: any, index: number): AbsurdityLevelDto {
  const sortOrder = Number(raw?.sortOrder ?? raw?.SortOrder ?? index + 1);
  return {
    id: Number(raw?.id ?? raw?.Id ?? index + 1),
    name: String(raw?.name ?? raw?.Name ?? `Level ${index + 1}`),
    sortOrder,
  };
}

function normalizePart(raw: any): ExcusePartDto {
  return {
    id: Number(raw?.id ?? raw?.Id ?? 0),
    recipientId: Number(raw?.recipientId ?? raw?.RecipientId ?? 0),
    absurdityLevelId: Number(raw?.absurdityLevelId ?? raw?.AbsurdityLevelId ?? 0),
    partNumber: Number(raw?.partNumber ?? raw?.PartNumber ?? 1),
    content: String(raw?.content ?? raw?.Content ?? ''),
  };
}

function normalizeSavedExcuseItem(raw: any): SavedExcuseItemDto {
  return {
    id: Number(raw?.id ?? raw?.Id ?? 0),
    recipientId: Number(raw?.recipientId ?? raw?.RecipientId ?? 0),
    recipientName: String(raw?.recipientName ?? raw?.RecipientName ?? ''),
    absurdityLevelId: Number(
      raw?.absurdityLevelId ?? raw?.AbsurdityLevelId ?? 0,
    ),
    absurdityLevelName: String(
      raw?.absurdityLevelName ?? raw?.AbsurdityLevelName ?? '',
    ),
    fullExcuseText: String(
      raw?.fullExcuseText ?? raw?.FullExcuseText ?? '',
    ),
    createdAt: String(raw?.createdAt ?? raw?.CreatedAt ?? ''),
  };
}

export async function getGeneratorOptions(): Promise<GeneratorOptionsDto> {
  const raw = await apiRequest<any>('/api/excuses/options');
  const rawRecipients = raw?.recipients ?? raw?.Recipients ?? [];
  const rawLevels = raw?.absurdityLevels ?? raw?.AbsurdityLevels ?? [];

  return {
    recipients: Array.isArray(rawRecipients)
      ? rawRecipients.map(normalizeRecipient)
      : [],
    absurdityLevels: Array.isArray(rawLevels)
      ? rawLevels.map(normalizeLevel)
      : [],
  };
}

export async function generateRandomExcuse(
  recipientId: number,
  absurdityLevelId: number,
): Promise<GeneratedExcuseDto> {
  const query = `?recipientId=${encodeURIComponent(recipientId)}&absurdityLevelId=${encodeURIComponent(absurdityLevelId)}`;
  const raw = await apiRequest<any>(`/api/excuses/generate${query}`);
  const rawParts = raw?.parts ?? raw?.Parts ?? [];

  return {
    recipientId: Number(raw?.recipientId ?? raw?.RecipientId ?? recipientId),
    absurdityLevelId: Number(
      raw?.absurdityLevelId ?? raw?.AbsurdityLevelId ?? absurdityLevelId,
    ),
    parts: Array.isArray(rawParts) ? rawParts.map(normalizePart) : [],
  };
}

export async function rerollExcusePart(
  recipientId: number,
  absurdityLevelId: number,
  partNumber: 1 | 2 | 3 | 4,
  excludePartId?: number,
): Promise<ExcusePartDto> {
  const params = new URLSearchParams({
    recipientId: String(recipientId),
    absurdityLevelId: String(absurdityLevelId),
    partNumber: String(partNumber),
  });

  if (excludePartId !== undefined) {
    params.append('excludePartId', String(excludePartId));
  }

  const raw = await apiRequest<any>(
    `/api/excuses/reroll-part?${params.toString()}`,
  );

  return normalizePart(raw);
}

export function saveExcuse(
  command: SaveExcuseCommand,
): Promise<SaveExcuseResponse> {
  return apiRequest<SaveExcuseResponse>('/api/excuses/save', {
    method: 'POST',
    body: JSON.stringify(command),
  });
}

export async function getSavedExcuses(
  recipientId: number,
  absurdityLevelId: number,
): Promise<SavedExcusesScreenDto> {
  const query = `?recipientId=${encodeURIComponent(recipientId)}&absurdityLevelId=${encodeURIComponent(absurdityLevelId)}`;
  const raw = await apiRequest<any>(`/api/saved${query}`);
  const rawItems = raw?.items ?? raw?.Items ?? [];

  const normalizedItems = Array.isArray(rawItems)
    ? rawItems.map(normalizeSavedExcuseItem).slice(0, 10)
    : [];

  return {
    recipientId: Number(raw?.recipientId ?? raw?.RecipientId ?? recipientId),
    absurdityLevelId: Number(
      raw?.absurdityLevelId ?? raw?.AbsurdityLevelId ?? absurdityLevelId,
    ),
    count: Number(raw?.count ?? raw?.Count ?? normalizedItems.length),
    maxLimit: Number(raw?.maxLimit ?? raw?.MaxLimit ?? 10),
    items: normalizedItems,
  };
}

export function deleteSavedExcuse(id: number): Promise<void> {
  return apiRequest<void>(`/api/saved/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}