import Link from "next/link";
import { Globe, Mail, ShieldCheck } from "lucide-react";
import { NEWS_CATEGORIES, NEWS_SOURCES } from "@/data/mock-news";
import { VeroLogo } from "./VeroLogo";

export function VeroFooter() {
  const navCategories = NEWS_CATEGORIES.filter((c) => c.id !== "semua");

  return (
    <footer
      id="tentang-vero"
      className="mt-16 border-t-4 border-[var(--brand-red)] bg-[#101D32] text-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand identity column */}
          <div className="md:col-span-4">
            <Link href="/" className="inline-block">
              <VeroLogo variant="dark" size="lg" />
            </Link>
            <p className="mt-4 text-sm font-medium text-[#C9A45C]">
              Menyajikan Fakta. Membangun Perspektif.
            </p>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-300">
              Media berita digital nasional yang merangkum informasi aktual, akurat,
              berimbang, dan relevan dari berbagai portal berita terpercaya Indonesia
              dengan atribusi langsung ke sumber asli.
            </p>

            {/* Social / editorial links */}
            <div className="mt-5 flex items-center gap-2.5">
              {[
                { label: "X / Twitter", short: "𝕏", href: "https://x.com" },
                { label: "Instagram", short: "IG", href: "https://instagram.com" },
                { label: "YouTube", short: "YT", href: "https://youtube.com" },
                { label: "LinkedIn", short: "in", href: "https://linkedin.com" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-xs font-semibold text-slate-200 transition hover:border-[#C9A45C] hover:bg-[#C9A45C]/15 hover:text-white"
                >
                  {social.short}
                </a>
              ))}
            </div>
          </div>

          {/* Categories column */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C9A45C]">
              Rubrik Berita
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-slate-300">
              {navCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/?kategori=${cat.id}`}
                    className="transition hover:text-white"
                  >
                    {cat.shortLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Redaksi & Source Attribution */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C9A45C]">
              Redaksi & Etika
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A45C]" />
                <span>Independen, Kredibel, Modern, Editorial.</span>
              </li>
              <li className="flex items-start gap-2">
                <Globe className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A45C]" />
                <span>
                  Hak cipta artikel & foto tetap dimiliki penuh oleh masing-masing penerbit.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A45C]" />
                <span>redaksi@vero.id</span>
              </li>
            </ul>
          </div>

          {/* Connected Media Sources */}
          <div className="md:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C9A45C]">
              Sumber Mitra
            </h3>
            <ul className="mt-4 space-y-2 text-xs text-slate-300">
              {NEWS_SOURCES.map((src) => (
                <li key={src.id} className="truncate">
                  {src.name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom legal bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} <strong className="font-brand text-white">VERO</strong>. TRUTH WITHOUT BORDERS.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Pedoman Media</span>
            <span>•</span>
            <span>Kebijakan Privasi</span>
            <span>•</span>
            <span>RSS Live Agregator</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

