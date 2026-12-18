'use client';

import { useState, useEffect } from 'react';
import { fetchKatalog, fetchKategori, fetchPromos } from '@/lib/apiClient';
import { Kategori, Produk, PublicPromo } from '@/types';
import ProductCard from '@/components/ui/ProductCard';
import PromoCarousel from '@/components/ui/PromoCarousel';
import { useConnection } from '@/lib/connection';
import { Filter, ChevronDown } from 'lucide-react';

export default function HomePage() {
  const { isOnline } = useConnection();
  const [products, setProducts] = useState<Produk[]>([]);
  const [categories, setCategories] = useState<Kategori[]>([]);
  const [promos, setPromos] = useState<PublicPromo[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [catalogError, setCatalogError] = useState(false);

  useEffect(() => {
    async function initData() {
      const [categoriesData, promosData] = await Promise.all([
        fetchKategori(),
        fetchPromos(),
      ]);
      if (categoriesData.length > 0) setCategories(categoriesData);
      if (promosData.length > 0) setPromos(promosData);
    }
    initData();
  }, []);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setCatalogError(false);
      try {
        const res = await fetchKatalog({ kategori: selectedCategory, cari: searchTerm || undefined, page });
        if (active) {
          setProducts(res.data);
          setLastPage(res.pagination.last_page);
        }
      } catch { if (active) { setProducts([]); setCatalogError(true); } }
      finally { if (active) setLoading(false); }
    }

    const timer = setTimeout(() => {
      loadProducts();
    }, searchTerm ? 200 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedCategory, searchTerm, page, isOnline]);

  const handleResetFilter = () => {
    setSelectedCategory(undefined);
    setSearchTerm('');
    setPage(1);
  };

  const displayedPromos = isOnline ? promos : [];

  return (
    <div>
      <section className="rl-hero text-center">
        <div className="rl-kicker mb-3">
          Redline Komputer <b>&middot;</b> Salatiga
        </div>
        <h1 className="rl-hero-title">
          Tembus Batas<br />
          <i>Performa.</i>
        </h1>
        <p className="rl-hero-desc">
          Hardware pilihan yang diuji satu per satu, rakitan presisi, dan servis dengan estimasi biaya di muka. Dari workstation harian sampai mesin gaming yang digeber sampai garis merah.
        </p>

        <div className="rl-hero-stats">
          <div className="rl-hero-stat">
            <div className="rl-hero-stat-val">
              SEJAK <i>2016</i>
            </div>
            <div className="rl-hero-stat-label">Melayani Salatiga</div>
          </div>
          <div className="rl-hero-stat">
            <div className="rl-hero-stat-val">
              &plusmn;<i>24 JAM</i>
            </div>
            <div className="rl-hero-stat-label">Diagnosa Servis</div>
          </div>
          <div className="rl-hero-stat">
            <div className="rl-hero-stat-val">
              GARANSI <i>RESMI</i>
            </div>
            <div className="rl-hero-stat-label">Semua Produk</div>
          </div>
        </div>
      </section>

      <section id="katalog" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        {displayedPromos.length > 0 && (
          <div data-reveal>
            <PromoCarousel promos={displayedPromos} />
          </div>
        )}

        <div className="text-center mb-6" data-reveal>
          <div className="rl-kicker mb-1">
            Spec-sheet <b>lengkap</b>
          </div>
          <h2 className="rl-title-lg mb-1">Katalog Produk</h2>
          <p className="text-neutral-500 text-sm mb-0">
            Temukan komponen dan periferal terbaik untuk kebutuhan PC Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-3" data-reveal>
            <div className="rl-card p-4 lg:sticky lg:top-24">
              <button
                type="button"
                onClick={() => setFilterOpen(!filterOpen)}
                className="w-full flex items-center justify-between font-semibold text-sm lg:hidden pb-1"
                aria-expanded={filterOpen}
              >
                <span className="inline-flex items-center gap-2">
                  <Filter className="w-4 h-4 text-neutral-600" />
                  Filter Produk
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    filterOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <h3 className="rl-section-title hidden lg:block mb-3">Filter Produk</h3>

              <div className={`space-y-4 ${filterOpen ? 'block mt-4' : 'hidden lg:block'}`}>
                <div>
                  <label htmlFor="filter-cari" className="rl-label">
                    Cari Nama
                  </label>
                  <input
                    id="filter-cari"
                    type="text"
                    placeholder="Cari produk..."
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                    className="rl-input text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="filter-kategori" className="rl-label">
                    Kategori
                  </label>
                  <select
                    id="filter-kategori"
                    value={selectedCategory || ''}
                    onChange={(e) => { setSelectedCategory(e.target.value ? Number(e.target.value) : undefined); setPage(1); }}
                    className="rl-select text-sm"
                  >
                    <option value="">Semua Kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nama_kategori}
                      </option>
                    ))}
                  </select>
                </div>

                {(selectedCategory || searchTerm) && (
                  <button
                    type="button"
                    onClick={handleResetFilter}
                    className="btn-ghost w-full text-xs text-neutral-500 hover:text-[#b01218]"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-9" data-reveal>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="rl-card h-80 animate-pulse bg-neutral-100/80"
                  />
                ))}
              </div>
            ) : catalogError ? (
              <div className="rl-card p-8 text-center text-sm text-neutral-600">Katalog belum dapat dimuat. Silakan konfirmasi produk melalui WhatsApp.</div>
            ) : products.length === 0 ? (
              <div className="rl-card p-12 text-center text-neutral-400">
                <p className="text-sm mb-2">Tidak ada produk yang cocok dengan filter.</p>
                <button
                  type="button"
                  onClick={handleResetFilter}
                  className="text-xs text-[#b01218] font-bold hover:underline bg-transparent border-0 cursor-pointer"
                >
                  Tampilkan semua produk
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {products.map((p) => (
                  <ProductCard key={p.id} produk={p} />
                ))}
              </div>
            )}
            {!loading && !catalogError && lastPage > 1 && <div className="flex items-center justify-center gap-3 mt-5 text-xs">
              <button type="button" className="btn-ghost px-3 py-2" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Sebelumnya</button>
              <span>Halaman {page} dari {lastPage}</span>
              <button type="button" className="btn-ghost px-3 py-2" disabled={page >= lastPage} onClick={() => setPage(p => p + 1)}>Berikutnya</button>
            </div>}
          </div>
        </div>
      </section>
    </div>
  );
}
