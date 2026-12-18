import type { Metadata } from 'next';
import { createGeneralWhatsAppLink } from '@/lib/whatsapp';

export const metadata: Metadata = { title: 'Informasi Privasi | Redline Komputer' };

export default function PrivasiPage() {
  return (
    <div className="pb-16">
      <div className="rl-public-header">
        <h1 className="rl-page-title">Informasi Privasi</h1>
        <p className="text-sm text-neutral-500">Cara layanan katalog, pelacakan servis, dan nota digital menangani informasi Anda.</p>
      </div>
      <article className="rl-card max-w-2xl mx-4 sm:mx-auto p-6 md:p-8 space-y-5 text-sm leading-relaxed text-neutral-700">
        <section><h2 className="rl-section-title mb-2">Katalog dan komunikasi</h2><p>Katalog dapat dibuka tanpa akun pelanggan. Jika Anda memilih menghubungi toko, percakapan berlangsung melalui WhatsApp dan tunduk pada ketentuan layanan tersebut.</p></section>
        <section><h2 className="rl-section-title mb-2">Lacak servis dan nota</h2><p>Nomor resi atau nota dan kode akses digunakan untuk mencocokkan dokumen yang Anda minta. Simpan kode secara pribadi dan jangan membagikannya kepada pihak yang tidak berwenang. Status servis terbatas pada informasi perangkat dan progres; nota menampilkan rincian transaksi yang telah diverifikasi.</p></section>
        <section><h2 className="rl-section-title mb-2">Informasi yang dikelola toko</h2><p>Toko dapat mencatat nama, kontak, informasi perangkat, riwayat servis, dan transaksi untuk pelayanan, administrasi, serta pendukung garansi. Akses pengelolaan dibatasi sesuai peran petugas.</p></section>
        <section><h2 className="rl-section-title mb-2">Keamanan dan permintaan data</h2><p>Sistem membatasi permintaan akses dokumen dan mencatat peristiwa akses untuk membantu menjaga keamanan. Hubungi toko apabila Anda memiliki pertanyaan, ingin memperbarui informasi, atau menduga kode akses disalahgunakan. Toko dapat meminta verifikasi sebelum memproses permintaan.</p></section>
        <a href={createGeneralWhatsAppLink()} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex">Hubungi Redline Komputer</a>
      </article>
    </div>
  );
}
