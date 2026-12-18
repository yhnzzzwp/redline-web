import { headers } from 'next/headers';
import type { Produk } from '@/types';
import { backendBaseUrl, upstreamHeaders } from './Backend';

export async function fetchProdukDetail(
  id: number | string
): Promise<{ produk: Produk | null; terkait: Produk[] }> {
  if (!/^\d+$/.test(String(id))) return { produk: null, terkait: [] };
  const res = await fetch(`${backendBaseUrl()}/katalog/${id}`, {
    headers: upstreamHeaders(await headers()), redirect: 'error', cache: 'no-store',
  });
  if (!res.ok) {
    return { produk: null, terkait: [] };
  }
  const json = await res.json();
  if (!json.data) {
    return { produk: null, terkait: [] };
  }
  return {
    produk: json.data.produk || json.data,
    terkait: json.data.terkait || [],
  };
}
