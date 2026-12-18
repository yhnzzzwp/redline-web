'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { handoffReceiptAccess } from '@/lib/receiptAccess';
import { fetchCekServis } from '@/lib/apiClient';
import { ServiceDetail } from '@/types';
import ServiceTimeline from '@/components/ui/ServiceTimeline';
import { createGeneralWhatsAppLink } from '@/lib/whatsapp';
import { AlertCircle, CheckCircle, Wrench, RefreshCw, MessageCircle } from 'lucide-react';

export default function CekServisPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'servis' | 'nota'>('servis');
  const [access, setAccess] = useState('');
  const [resi, setResi] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConnectionError, setIsConnectionError] = useState(false);
  const [data, setData] = useState<ServiceDetail | null>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!resi.trim() || !access.trim() || loading) return;
    if (mode === 'nota') {
      if (!/^[A-Za-z0-9._~-]{1,100}$/.test(resi.trim())) { setError('Nomor nota tidak valid.'); return; }
      handoffReceiptAccess(resi.trim(), access.trim());
      setAccess('');
      router.push(`/nota/${encodeURIComponent(resi.trim())}`);
      return;
    }

    setLoading(true);
    setError(null);
    setIsConnectionError(false);
    setData(null);

    const res = await fetchCekServis(resi.trim(), access);
    if (res.success && res.data) {
      setData(res.data);
      setAccess('');
    } else {
      if (res.isConnectionError) {
        setIsConnectionError(true);
      } else {
        setError(res.message || 'Nomor resi tidak ditemukan dalam sistem database kami.');
      }
    }
    setLoading(false);
  };

  const getPillColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('selesai') || s.includes('diambil')) return 'rl-pill-green';
    if (s.includes('dikerjakan') || s.includes('sparepart')) return 'rl-pill-amber';
    return 'rl-pill-blue';
  };

  return (
    <div className="pb-16">
      <div className="rl-public-header" data-reveal>
        <div className="rl-kicker mb-2">
          Pit stop <b>servis</b>
        </div>
        <h1 className="rl-page-title">Lacak Servis &amp; Nota</h1>
        <p className="text-neutral-500 text-sm max-w-md mx-auto leading-relaxed">
          Cek status servis atau buka nota pribadi dari toko. Tidak perlu membuat akun.
        </p>
        <div className="rl-ticks max-w-xs mx-auto mt-4"></div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rl-card p-6 text-center" data-reveal>
          <h3 className="rl-section-title mb-3">Nomor resi atau nota dan kode akses</h3>
          <p className="text-sm text-neutral-500 mb-4">Gunakan nomor dan kode pribadi yang diberikan toko.</p>
          <form onSubmit={handleSubmit} className="grid gap-3 max-w-md mx-auto">
            <label className="text-left text-xs font-semibold">Jenis pencarian
              <select className="rl-select w-full" value={mode} disabled={loading} onChange={e => { setMode(e.target.value === 'nota' ? 'nota' : 'servis'); setResi(''); setAccess(''); setData(null); setError(null); setIsConnectionError(false); }}>
                <option value="servis">Status servis</option>
                <option value="nota">Nota transaksi</option>
              </select>
            </label>
            <input
              disabled={loading}
              type="text"
              name="resi"
              value={resi}
              onChange={(e) => {
                setData(null);
                setResi(mode === 'servis' ? e.target.value.toUpperCase() : e.target.value);
                setError(null);
                setIsConnectionError(false);
              }}
              aria-label={mode === 'servis' ? 'Nomor resi' : 'Nomor nota'} placeholder={mode === 'servis' ? 'Nomor resi, misalnya RLS00001' : 'Nomor nota dari toko'} maxLength={100}
              required
              className="rl-input text-center rl-mono uppercase tracking-wider font-semibold"
            />
            <input type="password" disabled={loading} required maxLength={39} autoComplete="off" aria-label="Kode akses" placeholder="Kode akses dari toko"
              value={access} className="rl-input text-center rl-mono"
              onChange={e => { setAccess(e.target.value); setData(null); setError(null); }} />
            <button
              type="submit"
              disabled={loading || !resi.trim() || !access.trim()}
              className="btn-redline shrink-0"
            >
              {loading ? 'Mencari...' : mode === 'servis' ? 'Lacak' : 'Buka nota'}
            </button>
          </form>
          <p className="mt-3 text-xs text-neutral-500">Jaga kerahasiaan kode akses. <Link href="/privasi" className="underline">Informasi privasi</Link>.</p>

          {error && !isConnectionError && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs font-semibold text-amber-900 flex items-center justify-center gap-2 max-w-md mx-auto">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Maintenance / Service Database Unavailable State */}
        {isConnectionError && (
          <div className="rl-card p-6 md:p-8 text-center space-y-4 border-amber-300/80 bg-gradient-to-b from-amber-50/80 to-amber-50/30" data-reveal>
            <div className="w-14 h-14 rounded-2xl bg-amber-100/90 text-amber-700 flex items-center justify-center mx-auto shadow-inner">
              <Wrench className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="rl-title-md text-amber-950">Layanan Servis &amp; Maintenance</h3>
              <p className="text-xs text-amber-800/90 max-w-md mx-auto leading-relaxed">
                Layanan pelacakan belum dapat diakses. Silakan coba beberapa saat lagi atau hubungi teknisi kami secara langsung.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={loading}
                className="btn-ghost text-xs font-semibold border-amber-300 text-amber-900 hover:bg-amber-100"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Coba Lagi</span>
              </button>
              <a
                href={createGeneralWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-redline text-xs font-bold"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tanya Status via WhatsApp</span>
              </a>
            </div>
          </div>
        )}

        {data && !isConnectionError && (
          <div className="rl-card p-6 md:p-8 space-y-6" data-reveal>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-100">
              <div>
                <h2 className="rl-title-md mb-1">
                  {data.merk_model || 'Perangkat Tanpa Nama'}
                </h2>
                <div className="text-xs text-neutral-500">
                  <b className="rl-mono text-[#b01218] tnum font-bold">
                    {data.nomor_resi}
                  </b>{' '}
                </div>
              </div>
              <span className={`rl-pill ${getPillColor(data.status)}`}>
                {data.status}
              </span>
            </div>

            <div className="py-2">
              <ServiceTimeline currentStatus={data.status} riwayat={data.riwayat} />
            </div>

            {(data.status.toLowerCase().includes('selesai') ||
              data.status.toLowerCase().includes('diambil')) && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3 text-emerald-900">
                <CheckCircle className="w-5 h-5 text-[#178a46] shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-sm text-[#178a46] mb-0.5">
                    {data.status === 'Sudah Diambil' ? 'Servis sudah diambil' : 'Servis selesai & siap diambil'}
                  </p>
                  <p className="mb-0 text-emerald-800">
                    {data.status === 'Sudah Diambil' ? 'Unit telah tercatat diambil.' : 'Hubungi toko melalui WhatsApp sebelum mengambil unit.'}
                  </p>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-neutral-100 text-center space-y-2">
              <p className="text-xs text-neutral-500 mb-0">
                Ada pertanyaan mengenai progres servis ini?
              </p>
              <a
                href={createGeneralWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-xs inline-flex items-center gap-1.5"
              >
                <span>Hubungi Teknisi via WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
