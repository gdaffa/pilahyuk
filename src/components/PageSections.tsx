import { useState } from "react";
import { categories, faqs } from "../domain/pilahYuk";
import { usePilahYukContext } from "../context/PilahYukContext";
import { buttonClass, Count, Icon, PIPI, SectionHeading } from "./PilahYukUi";

const navigation = [
  ["Cara Kerja", "cara-kerja"],
  ["Coba Sekarang", "coba"],
  ["Jenis Sampah", "jenis"],
  ["Fakta", "fakta"],
  ["FAQ", "faq"],
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { points, storageWarning, remaining, level, nextLevel, progress } =
    usePilahYukContext();
  return (
    <header className="relative z-20 border-b border-[#4b5320]/15 bg-[#faf8f0]">
      <div className="mx-auto flex min-h-24 max-w-6xl items-center justify-between gap-6 px-6 lg:px-8">
        <a
          href="#"
          className="flex min-h-11 items-center gap-2 font-serif text-[29px] font-bold tracking-tight"
          aria-label="Pilah Yuk, beranda"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6ead8]">
            <Icon name="leaf" />
          </span>
          Pilah Yuk<span className="-ml-2 text-[#829354]">.</span>
        </a>
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 lg:flex"
        >
          {navigation.map(([label, id]) => (
            <a
              className="flex min-h-11 items-center text-sm font-bold hover:text-[#738346] focus-visible:ring-2"
              key={id}
              href={`#${id}`}
            >
              {label}
            </a>
          ))}
        </nav>
        <a
          href="#coba"
          className={`${buttonClass} hidden bg-[#4b5320] text-white md:inline-flex`}
        >
          Coba Sekarang <Icon name="arrow" className="!h-4 !w-4" />
        </a>
        <button
          aria-label="Buka navigasi"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="min-h-11 px-3 text-2xl lg:hidden"
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </div>
      {menuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="grid border-t border-[#4b5320]/15 px-6 pb-4 lg:hidden"
        >
          {navigation.map(([label, id]) => (
            <a
              key={id}
              className="flex min-h-11 items-center text-sm font-bold"
              href={`#${id}`}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
      )}
      <div className="border-t border-[#4b5320]/10 bg-[#edf0e3] px-6 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 lg:px-8">
          <div aria-live="polite" className="flex items-center gap-2 text-sm">
            <Icon name="leaf" className="!h-5 !w-5" />
            <strong>{points.total.toLocaleString("id-ID")} poin</strong>
            <span>· {level.name}</span>
          </div>
          <div className="w-full max-w-xs">
            <div className="mb-1 flex justify-between gap-2 text-xs">
              <span>
                {nextLevel
                  ? `Menuju ${nextLevel.name}`
                  : "Level tertinggi. Hebat!"}
              </span>
              <span>
                {nextLevel
                  ? `${points.total} / ${nextLevel.min}`
                  : `${points.total} poin`}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progres level pemilah"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              className="h-2 rounded-full bg-[#d7ddc6]"
            >
              <div
                className="h-2 rounded-full bg-[#6b7a3a] transition-[width] motion-reduce:transition-none"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <PIPI small pose="semangat" className="!w-12 shrink-0" />
            <p className="text-xs">
              Sisa kuota: <strong>{remaining}/10</strong> hari ini · Poin di
              perangkat ini
            </p>
          </div>
          {storageWarning && (
            <p role="status" className="w-full text-sm text-[#91432f]">
              {storageWarning}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}

export function HeroSection() {
  return (
    <section className="relative isolate bg-[#f3eedc]">
      <div className="mx-auto grid max-w-6xl items-center gap-5 px-6 pb-14 pt-14 md:grid-cols-[1.15fr_1fr] md:pb-17 md:pt-16 lg:px-8">
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#899462]/40 bg-[#e5e8d1] px-3 py-1.5 text-xs font-extrabold tracking-[.08em]">
            <Icon name="leaf" className="!h-3.5 !w-3.5" /> LANGKAH KECIL, DAMPAK
            BESAR
          </span>
          <h1 className="mt-6 font-serif text-5xl leading-[1.12] font-semibold tracking-[-.045em] sm:text-6xl lg:text-[72px]">
            Pilah Yuk,
            <br />
            sampahmu
            <br />
            <span className="italic text-[#728144]">masuk mana?</span>
          </h1>
          <p className="mt-6 max-w-[440px] text-base leading-7 text-[#5a6049]">
            Bingung buang sampah ke mana? Kenalan sama PIPI!
            <br className="hidden lg:block" /> Cukup foto, kenali jenisnya, lalu
            buang dengan benar.
            <br className="hidden lg:block" /> Bumi senang, kamu pun tenang.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#coba"
              className={`${buttonClass} bg-[#4b5320] text-white`}
            >
              <Icon name="camera" className="!h-4 !w-4" />
              Coba Sekarang <Icon name="arrow" className="!h-4 !w-4" />
            </a>
            <a
              href="#cara-kerja"
              className={`${buttonClass} border border-[#899462] bg-transparent`}
            >
              Pelajari Dulu <span>↗</span>
            </a>
          </div>
          <p className="mt-5 flex items-center gap-2 text-xs font-semibold text-[#5a6049]">
            <Icon name="check" className="!h-4 !w-4" /> Gratis & mudah{" "}
            <span className="mx-1">·</span> Tanpa daftar{" "}
            <span className="mx-1">·</span> Untuk bumi kita
          </p>
        </div>
        <div className="group relative mx-auto flex min-h-[380px] w-full max-w-[480px] items-center justify-center md:min-h-[460px]">
          <div className="absolute h-[320px] w-[320px] rounded-full border border-[#c9cfad] bg-[#e1e5c8]/70 sm:h-[370px] sm:w-[370px]" />
          <div className="absolute right-0 top-7 rotate-6 rounded-[16px_16px_16px_0] border border-[#c8c9a9] bg-[#fffdf5] px-5 py-3 text-center text-sm font-bold shadow-[3px_4px_0_#d8d9bc]">
            Hai, aku PIPI!
            <br />
            <span className="font-normal">Teman pilah sampahmu.</span>
          </div>
          <Icon
            name="leaf"
            className="absolute left-7 top-12 !h-12 !w-12 -rotate-25 text-[#819458] motion-safe:animate-[float_6s_ease-in-out_infinite]"
          />
          <Icon
            name="bottle"
            className="absolute right-1 bottom-25 !h-14 !w-14 rotate-20 text-[#799a9b] motion-safe:animate-[float_7s_ease-in-out_infinite]"
          />
          <Icon
            name="leaf"
            className="absolute bottom-11 left-2 !h-10 !w-10 rotate-65 text-[#9caa68]"
          />
          <Icon
            name="sparkle"
            className="absolute right-9 top-35 !h-6 !w-6 text-[#a79756]"
          />
          <div className="relative mt-10 w-full">
            <PIPI />
          </div>
          <span className="absolute bottom-0 -rotate-5 font-serif text-xl italic text-[#69764b]">
            “Jangan asal buang, sayang!”
          </span>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-x-10 gap-y-3 border-t border-[#a8ad85]/35 bg-[#e8e8d5] px-5 py-4 text-xs font-extrabold tracking-[.12em]">
        <span className="flex items-center gap-2">
          <Icon name="leaf" className="!h-4 !w-4" /> KENALI SAMPAHMU
        </span>
        <span>✦</span>
        <span>PILAH DENGAN HATI</span>
        <span className="hidden sm:inline">✦</span>
        <span className="hidden sm:inline">RAWAT BUMI KITA</span>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const steps = [
    [
      "camera",
      "Foto sampahmu",
      "Jepret atau unggah foto sampah yang ingin kamu buang.",
      "#e7ebdb",
    ],
    [
      "sparkle",
      "Biarkan PIPI menebak",
      "PIPI bantu kenali jenisnya. Kamu tinggal tunggu sebentar.",
      "#f3e8c5",
    ],
    [
      "bin",
      "Buang di tempat yang benar",
      "Ikuti saran PIPI. Sampah terpilah, bumi pun cerah!",
      "#f1dfd1",
    ],
  ];
  return (
    <section
      id="cara-kerja"
      className="mx-auto max-w-6xl scroll-mt-8 px-6 py-16 lg:px-8"
    >
      <SectionHeading
        eyebrow="NGGAK RIBET, KOK!"
        title="Tiga langkah, bumi lebih sumringah."
        subtitle="Mulai dari satu foto. Kebiasaan baik dimulai dari kamu."
      />
      <div className="mt-9 grid gap-5 md:grid-cols-3">
        {steps.map(([icon, title, text, color], index) => (
          <div
            key={title}
            className="group relative rounded-xl border border-[#dcdccf] bg-[#fffdf7] p-6 transition duration-300 hover:-translate-y-1"
          >
            <span className="absolute right-5 top-4 font-serif text-4xl text-[#b2b59d]">
              0{index + 1}
            </span>
            <div
              style={{ background: color }}
              className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl"
            >
              <Icon name={icon} />
            </div>
            <h3 className="font-serif text-xl font-semibold">{title}</h3>
            <p className="mt-2 max-w-[265px] text-sm leading-6 text-[#626651]">
              {text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function WasteTypesSection() {
  const [openCard, setOpenCard] = useState<string | null>(null);
  return (
    <section
      id="jenis"
      className="mx-auto max-w-6xl scroll-mt-6 px-6 py-16 lg:px-8"
    >
      <SectionHeading
        eyebrow="KENALAN DULU, YUK"
        title="Beda sampah, beda rumah."
        subtitle="Tiga jenis sampah yang perlu kamu kenali. Klik kartunya untuk tahu lebih banyak."
      />
      <div className="mt-9 grid gap-5 md:grid-cols-3">
        {categories.map((category) => (
          <button
            key={category.key}
            aria-expanded={openCard === category.key}
            onClick={() =>
              setOpenCard(openCard === category.key ? null : category.key)
            }
            style={{ background: category.color }}
            className="group rounded-xl border border-[#596542]/20 p-6 text-left transition duration-300 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#4b5320]"
          >
            <div className="mb-6 flex items-start justify-between">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#fffdf7]/70">
                <Icon name={category.icon} className="!h-9 !w-9" />
              </span>
              <span className="rounded-full border border-current/30 px-2 py-1 text-xs font-bold">
                {category.key === "b3"
                  ? "PERLU PERHATIAN"
                  : category.key === "organik"
                    ? "BISA DIKOMPOS"
                    : "BISA DIDAUR ULANG"}
              </span>
            </div>
            <h3 className="font-serif text-3xl font-semibold">
              {category.title}
            </h3>
            <p className="mt-2 text-sm">{category.caption}</p>
            <div className="mt-5 border-t border-[#596542]/20 pt-4 text-sm leading-6">
              {openCard === category.key ? (
                <>
                  <strong>Cara membuang:</strong>
                  <p>{category.advice}</p>
                </>
              ) : (
                <>
                  <strong>Contohnya:</strong>
                  <p>{category.examples}</p>
                </>
              )}
            </div>
            <span className="mt-5 flex items-center justify-between text-sm font-extrabold">
              {openCard === category.key
                ? "Kembali ke contoh"
                : "Kenali lebih dekat"}
              <Icon
                name={openCard === category.key ? "close" : "arrow"}
                className="!h-4 !w-4"
              />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function FactsSection() {
  return (
    <section
      id="fakta"
      className="scroll-mt-6 bg-[#4b5320] px-6 py-14 text-[#fff9e8]"
    >
      <div className="mx-auto grid max-w-6xl gap-9 lg:grid-cols-[.95fr_1fr_1fr] lg:items-center lg:px-8">
        <div>
          <p className="text-xs font-bold tracking-[.16em] text-[#e3e9ca]">
            BUKAN CUMA ANGKA
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-tight">
            Bumi butuh kita.
            <br />
            <span className="italic text-[#eddfa5]">Mulai dari sekarang.</span>
          </h2>
        </div>
        <div className="lg:border-l lg:border-[#c4cca3]/30 lg:pl-8">
          <p className="font-serif text-6xl text-[#f2e3aa]">
            <Count value={24.69} decimals={2} />
            <span className="text-4xl">%</span>
          </p>
          <p className="mt-2 text-sm leading-6 text-[#f0f0dc]">
            sampah Indonesia sudah terkelola.
            <br />
            Masih banyak ruang untuk lebih baik.
          </p>
        </div>
        <div className="lg:border-l lg:border-[#c4cca3]/30 lg:pl-8">
          <p className="font-serif text-5xl text-[#f2e3aa]">
            <Count value={108567} />
            <span className="ml-2 font-sans text-sm">ton/hari</span>
          </p>
          <p className="mt-2 text-sm leading-6 text-[#f0f0dc]">
            sekitar sampah yang belum terkelola.
            <br />
            Yuk, jadi bagian dari perubahan.
          </p>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-6xl text-xs leading-5 text-[#e3e9ca] lg:px-8">
        Sumber:{" "}
        <a
          href="https://sipsn.menlhk.go.id/sipsn/"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4"
        >
          SIPSN, Kementerian Lingkungan Hidup
        </a>
        . Angka referensi edukasi; cakupan pelaporan dan tahun data dapat
        berbeda. Lihat sumber untuk data terbaru.
      </p>
    </section>
  );
}

export function TipsSection() {
  const tips = [
    [
      "bin",
      "Siapkan 3 wadah",
      "Beri label organik, anorganik, dan B3. Biar nggak salah alamat.",
    ],
    [
      "bottle",
      "Bilas, lalu keringkan",
      "Kemasan bersih lebih mudah didaur ulang. Nggak bau pula!",
    ],
    [
      "leaf",
      "Sulap jadi kompos",
      "Sisa sayur dan kulit buah bisa jadi makanan buat tanaman.",
    ],
    [
      "heart",
      "Ajak satu rumah",
      "Memilah bareng lebih ringan. PIPI juga ikut bangga!",
    ],
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 lg:px-8">
      <SectionHeading
        eyebrow="KEBIASAAN KECIL, MANFAAT PANJANG"
        title="Mulai pilah dari rumah."
        subtitle="Nggak harus sempurna. Yang penting, mulai dulu."
      />
      <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {tips.map(([icon, title, text], index) => (
          <article
            key={title}
            className="rounded-xl border border-[#dedfd0] bg-[#f4f2e7] p-5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e5e7d4]">
              <Icon name={icon} />
            </span>
            <p className="mb-2 mt-5 text-xs font-bold text-[#69764b]">
              TIPS 0{index + 1}
            </p>
            <h3 className="font-serif text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-[#626651]">{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function FaqSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <section
      id="faq"
      className="scroll-mt-6 border-t border-[#dedfd0] bg-[#f3eedc]/60 px-6 py-16"
    >
      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[.8fr_1.2fr]">
        <div>
          <p className="text-xs font-extrabold tracking-[.15em] text-[#69764b]">
            MASIH PENASARAN?
          </p>
          <h2 className="mt-3 font-serif text-4xl font-semibold">
            Tanya-tanya
            <br />
            dulu, boleh.
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-6 text-[#626651]">
            Dari foto sampai baterai, PIPI bantu jawab. Nggak ada pertanyaan
            yang receh!
          </p>
        </div>
        <div>
          {faqs.map(([question, answer], index) => (
            <div key={question} className="border-b border-[#ced0ba]">
              <h3>
                <button
                  id={`faq-button-${index}`}
                  aria-expanded={openFaq === index}
                  aria-controls={`faq-answer-${index}`}
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left text-sm font-extrabold focus-visible:ring-2"
                >
                  {question}
                  <Icon
                    name={openFaq === index ? "close" : "plus"}
                    className="!h-4 !w-4"
                  />
                </button>
              </h3>
              {openFaq === index && (
                <p
                  id={`faq-answer-${index}`}
                  role="region"
                  aria-labelledby={`faq-button-${index}`}
                  className="pb-5 pr-7 text-sm leading-7 text-[#626651]"
                >
                  {answer}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[#d5d8c3] bg-[#e8ebdc] px-6 py-9">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-5 md:flex-row lg:px-8">
        <div>
          <a
            href="#"
            className="flex min-h-11 items-center gap-2 font-serif text-2xl font-bold"
          >
            <Icon name="leaf" />
            Pilah Yuk.
          </a>
          <p className="mt-1 text-sm text-[#626651]">
            Pilah dengan hati, untuk bumi yang lestari.
          </p>
        </div>
        <div className="text-sm leading-6 text-[#626651] md:text-right">
          <p>Laporan Praktikum Tugas Akhir Kelompok 5</p>
          <p>Program Studi Informatika, Universitas Sultan Ageng Tirtayasa</p>
          <p className="mt-2 text-xs">
            © 2026 Pilah Yuk. Dibuat dengan kepedulian untuk bumi.
          </p>
        </div>
      </div>
    </footer>
  );
}
