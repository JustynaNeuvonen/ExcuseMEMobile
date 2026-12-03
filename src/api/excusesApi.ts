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

export interface SubmitExcuseCommand {
  recipientId: number;
  absurdityLevelId: number;
  part1Content: string;
  part2Content: string;
  part3Content: string;
  part4Content: string;
}

export interface UpdatePendingSubmissionRequest {
  part1Content: string;
  part2Content: string;
  part3Content: string;
  part4Content: string;
}

export interface MySubmissionDto {
  id: number;
  recipientId: number;
  absurdityLevelId: number;
  part1Content: string;
  part2Content: string;
  part3Content: string;
  part4Content: string;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
  reviewedAt: string | null;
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

function normalizeSubmission(raw: any): MySubmissionDto {
  return {
    id: Number(raw?.id ?? raw?.Id ?? 0),
    recipientId: Number(raw?.recipientId ?? raw?.RecipientId ?? 0),
    absurdityLevelId: Number(
      raw?.absurdityLevelId ?? raw?.AbsurdityLevelId ?? 0,
    ),
    part1Content: String(raw?.part1Content ?? raw?.Part1Content ?? ''),
    part2Content: String(raw?.part2Content ?? raw?.Part2Content ?? ''),
    part3Content: String(raw?.part3Content ?? raw?.Part3Content ?? ''),
    part4Content: String(raw?.part4Content ?? raw?.Part4Content ?? ''),
    status: String(raw?.status ?? raw?.Status ?? 'Pending'),
    rejectionReason: raw?.rejectionReason ?? raw?.RejectionReason ?? null,
    createdAt: String(raw?.createdAt ?? raw?.CreatedAt ?? ''),
    reviewedAt: raw?.reviewedAt ?? raw?.ReviewedAt ?? null,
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

export async function submitExcuse(
  command: SubmitExcuseCommand,
): Promise<number> {
  const res = await apiRequest<{ id?: number; Id?: number }>('/api/submit', {
    method: 'POST',
    body: JSON.stringify(command),
  });
  return Number(res?.id ?? res?.Id ?? 0);
}

export async function getMySubmissions(): Promise<MySubmissionDto[]> {
  const raw = await apiRequest<any>('/api/submit');
  const list = Array.isArray(raw) ? raw : raw?.items ?? raw?.Items ?? [];
  return Array.isArray(list) ? list.map(normalizeSubmission) : [];
}

export function updatePendingSubmission(
  id: number,
  body: UpdatePendingSubmissionRequest,
): Promise<void> {
  return apiRequest<void>(`/api/submit/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function deletePendingSubmission(id: number): Promise<void> {
  return apiRequest<void>(`/api/submit/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
export interface StatBreakdownItemDto {
  id: number;
  label: string;
  count: number;
  percentage: number;
}

export interface UserStatsDto {
  totalGenerated: number;
  savedCount: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  favoriteRecipient: string | null;
  favoriteAbsurdityLevel: string | null;
  absurdityScorePercent: number;
  approvedSubmissionsCount: number;
  pendingSubmissionsCount: number;
  approvalRatePercent: number;
  recipientBreakdown: StatBreakdownItemDto[];
  absurdityBreakdown: StatBreakdownItemDto[];
}

function normalizeBreakdownItem(raw: any, index: number): StatBreakdownItemDto {
  return {
    id: Number(raw?.id ?? raw?.Id ?? index + 1),
    label: String(raw?.label ?? raw?.Label ?? ''),
    count: Number(raw?.count ?? raw?.Count ?? 0),
    percentage: Number(raw?.percentage ?? raw?.Percentage ?? 0),
  };
}

export async function getUserStats(): Promise<UserStatsDto> {
  const raw = await apiRequest<any>('/api/stats');
  const rawRecipients =
    raw?.recipientBreakdown ?? raw?.RecipientBreakdown ?? [];
  const rawAbsurdity =
    raw?.absurdityBreakdown ?? raw?.AbsurdityBreakdown ?? [];

  return {
    totalGenerated: Number(raw?.totalGenerated ?? raw?.TotalGenerated ?? 0),
    savedCount: Number(raw?.savedCount ?? raw?.SavedCount ?? 0),
    currentStreak: Number(raw?.currentStreak ?? raw?.CurrentStreak ?? 0),
    longestStreak: Number(raw?.longestStreak ?? raw?.LongestStreak ?? 0),
    lastActiveDate: raw?.lastActiveDate ?? raw?.LastActiveDate ?? null,
    favoriteRecipient:
      raw?.favoriteRecipient ?? raw?.FavoriteRecipient ?? null,
    favoriteAbsurdityLevel:
      raw?.favoriteAbsurdityLevel ?? raw?.FavoriteAbsurdityLevel ?? null,
    absurdityScorePercent: Number(
      raw?.absurdityScorePercent ?? raw?.AbsurdityScorePercent ?? 0,
    ),
    approvedSubmissionsCount: Number(
      raw?.approvedSubmissionsCount ?? raw?.ApprovedSubmissionsCount ?? 0,
    ),
    pendingSubmissionsCount: Number(
      raw?.pendingSubmissionsCount ?? raw?.PendingSubmissionsCount ?? 0,
    ),
    approvalRatePercent: Number(
      raw?.approvalRatePercent ?? raw?.ApprovalRatePercent ?? 0,
    ),
    recipientBreakdown: Array.isArray(rawRecipients)
      ? rawRecipients.map(normalizeBreakdownItem)
      : [],
    absurdityBreakdown: Array.isArray(rawAbsurdity)
      ? rawAbsurdity.map(normalizeBreakdownItem)
      : [],
  };
}