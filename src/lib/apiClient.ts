import { Kategori, Produk, PublicPromo, ServiceDetail } from '@/types';

function apiBase() {
  return '/api/backend';
}

export async function fetchKatalog(params?: {
  kategori?: number;
  cari?: string;
  page?: number;
}): Promise<{ data: Produk[]; pagination: { current_page: number; last_page: number; total: number } }> {
  const url = new URL(`${apiBase()}/katalog`, typeof window === 'undefined' ? undefined : window.location.origin);
  if (params?.kategori) url.searchParams.set('kategori', params.kategori.toString());
  if (params?.cari) url.searchParams.set('cari', params.cari);
  if (params?.page) url.searchParams.set('page', params.page.toString());

  const res = await fetch(url.toString(), { next: { revalidate: 30 } });
  if (!res.ok) {
    throw new Error('Katalog belum tersedia.');
  }
  const json = await res.json();
  const pagination = json.pagination;
  if (json.status !== 'success' || !Array.isArray(json.data) || !pagination ||
      !Number.isInteger(pagination.last_page) || pagination.last_page < 1 ||
      !Number.isInteger(pagination.total) || pagination.total < 0) {
    throw new Error('Respons katalog tidak valid.');
  }
  return { data: json.data, pagination };
}

export async function fetchKategori(): Promise<Kategori[]> {
  const res = await fetch(`${apiBase()}/kategori`, { next: { revalidate: 300 } });
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json.data) ? json.data : [];
}

export async function fetchPromos(): Promise<PublicPromo[]> {
  const res = await fetch(`${apiBase()}/promo`, { next: { revalidate: 60 } });
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json.data) ? json.data : [];
}

export async function lookup<T>(route: 'service' | 'nota', ref: string, access: string): Promise<T> {
  const res = await fetch('/api/backend/' + route + '/cek', {
    method: 'POST', cache: 'no-store', credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ref, access: access.trim() }),
    signal: AbortSignal.timeout(10000),
  });
  if (res.status === 404) throw new Error('denied');
  if (!res.ok) throw new Error('unavailable');
  return (await res.json()).data;
}

export async function fetchCekServis(resi: string, access: string): Promise<{
  success: boolean; data?: ServiceDetail; isConnectionError?: boolean; message?: string;
}> {
  try {
    return { success: true, data: await lookup<ServiceDetail>('service', resi, access) };
  } catch (error) {
    return { success: false, isConnectionError: !(error instanceof Error && error.message === 'denied'),
      message: 'Nomor resi atau kode akses tidak sesuai atau sudah kedaluwarsa.' };
  }
}
