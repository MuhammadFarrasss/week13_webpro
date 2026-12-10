export const VALID = ['low', 'medium', 'high'] as const;
export type Priority = (typeof VALID)[number];

export function normalizePriority(value: unknown): Priority {
  if (typeof value !== 'string') {
    return 'medium';
  }
  const teks = value.trim().toLowerCase();
  if ((VALID as readonly string[]).includes(teks)) {
    return teks as Priority;
  }
  return 'medium';
}

export interface SuggestedPriority {
  priority: Priority;
  reason: string;
}

export function parseAiPriority(data: any): SuggestedPriority {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    throw new Error('Respons AI kosong');
  }

  let parsed: any;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Respons AI tidak valid');
  }

  const reason =
    typeof parsed?.reason === 'string' ? parsed.reason.trim().slice(0, 200) : '';

  return {
    priority: normalizePriority(parsed?.priority),
    reason: reason || 'Tidak ada alasan',
  };
}