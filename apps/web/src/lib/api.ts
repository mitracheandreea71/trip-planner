export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(data.message || data.error || 'Cererea nu a putut fi procesată.', response.status);
  return data as T;
}

export type City = {
  id: string; name: string; slug: string; country: { nameRo: string; code: string };
  latitude: number; longitude: number; recommendedDays: number; budgetLevel: string;
  estimatedDailyEur: number; shortDescription: string;
};
