import { useEffect, useRef, useState } from 'react';
import * as tf from '@tensorflow/tfjs';

type Scores = { organik: number; anorganik: number; b3: number };
type Kind = keyof Scores;
const MODEL_URL = 'https://cdn.jsdelivr.net/gh/vanvvvv2555/Web-PilahYuk@main/model.json';
const MODEL_LABELS = ['anorganik', 'b3', 'organik'] as const;
let modelPromise: Promise<tf.LayersModel> | null = null;

// Cache satu model untuk seluruh halaman, termasuk saat React StrictMode aktif.
function loadModel() {
  if (!modelPromise) {
    modelPromise = tf.ready().then(() => tf.loadLayersModel(MODEL_URL)).catch(error => {
      modelPromise = null;
      throw error;
    });
  }
  return modelPromise;
}

export async function classifyImage(image: File): Promise<Scores> {
  const model = await loadModel();
  const url = URL.createObjectURL(image);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return tf.tidy(() => {
      const pixels = tf.browser.fromPixels(img);
      const input = tf.image.resizeBilinear(pixels, [224, 224])
        .div(127.5).sub(1).expandDims(0);
      const prediction = model.predict(input);
      if (Array.isArray(prediction)) throw new Error('Keluaran model tidak sesuai: diperlukan satu tensor dengan tiga kelas.');
      const output = prediction.dataSync();
      if (output.length !== MODEL_LABELS.length || Array.from(output).some(value => !Number.isFinite(value) || value < 0 || value > 1)) {
        throw new Error('Nilai prediksi model tidak valid. PIPI belum bisa memberikan hasil.');
      }
      return { [MODEL_LABELS[0]]: output[0], [MODEL_LABELS[1]]: output[1], [MODEL_LABELS[2]]: output[2] };
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Icon({ name, className = '' }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    leaf: <><path d="M20 3C10 2 3 6 4 13c1 8 15 9 16-10Z"/><path d="m5 20 10-11M10 14l-1-5"/></>,
    arrow: <><path d="M4 12h16m-6-6 6 6-6 6"/></>,
    upload: <><path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/></>,
    camera: <><path d="M3 7h5l2-3h4l2 3h5v13H3Z"/><circle cx="12" cy="13" r="4"/></>,
    sparkle: <><path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/></>,
    bin: <><path d="M5 7h14l-1 15H6ZM3 4h18M9 4V1h6v3m-5 7v6m4-6v6"/></>,
    bottle: <><path d="M9 2h6v5l3 5v9H6v-9l3-5ZM9 5h6M6 14h12"/></>,
    battery: <><path d="M9 3V1h6v2m-8 0h10v19H7Z"/><path d="m13 7-3 5h4l-3 5"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    close: <path d="m6 6 12 12M6 18 18 6"/>,
    plus: <path d="M5 12h14M12 5v14"/>,
    heart: <path d="M12 21 3 12C-3 3 8-1 12 6c4-7 15-3 9 6Z"/>,
  };
  return <svg className={`h-6 w-6 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.leaf}</svg>;
}

type Pose = 'senang' | 'berpikir' | 'menjelaskan' | 'berhasil' | 'semangat' | 'bingung';
const poseDescriptions: Record<Pose, string> = {
  senang: 'tersenyum dan melambai menyambutmu',
  berpikir: 'berpikir sambil memegang dagu, sedang menganalisis foto',
  menjelaskan: 'menunjuk ke samping untuk menjelaskan cara memilah',
  berhasil: 'melompat dan bersorak merayakan poin',
  semangat: 'mengacungkan jempol memberi semangat',
  bingung: 'memiringkan kepala karena belum yakin',
};

function PIPI({ small = false, pose = 'senang', className = '' }: { small?: boolean; pose?: Pose; className?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [pose]);
  const sizing = `${small ? 'w-40 max-w-full' : 'w-full max-w-[430px]'} aspect-square object-contain ${className}`;
  const description = `PIPI, Si Teman Pilah Sampah, ${poseDescriptions[pose]}`;
  if (failed) return <svg viewBox="0 0 180 180" className={sizing} role="img" aria-label={`${description}. Gambar pose tidak dapat dimuat.`}>
    <path d="M87 29Q51 8 63 5q37-5 34 28" fill="#8bd450"/>
    <path d="M47 69q7-40 43-39t43 39l8 53q4 34-51 34t-51-34Z" fill="#5dbb63"/>
    <rect x="56" y="49" width="68" height="55" rx="25" fill="#cdefa8"/>
    <ellipse cx="76" cy="72" rx="5" ry="8" fill="#354023"/><ellipse cx="105" cy="72" rx="5" ry="8" fill="#354023"/>
    <path d="M80 86q10 12 20 0" fill="none" stroke="#354023" strokeWidth="3"/>
    <ellipse cx="64" cy="84" rx="7" ry="4" fill="#efb5b8"/><ellipse cx="116" cy="84" rx="7" ry="4" fill="#efb5b8"/>
    <ellipse cx="90" cy="125" rx="22" ry="17" fill="#cdefa8"/>
    <path d="M42 87 30 116m107-29 13 29" stroke="#4fa856" strokeWidth="12" strokeLinecap="round"/>
    <circle cx="30" cy="119" r="9" fill="#ffd54f"/><circle cx="150" cy="119" r="9" fill="#ffd54f"/>
    <path d="M64 151v14H51m60-14v14h15" fill="none" stroke="#4fb3f6" strokeWidth="15" strokeLinecap="round"/>
  </svg>;
  return <img src={`/mascot/pipi-${pose}.png`} width={1024} height={1024} alt={description} className={`${sizing} mix-blend-multiply`} onError={() => setFailed(true)}/>;
}

const categories: { key: Kind; title: string; icon: string; color: string; caption: string; examples: string; advice: string }[] = [
  { key: 'organik', title: 'Organik', icon: 'leaf', color: '#dce5cc', caption: 'Dari alam, kembali ke alam.', examples: 'Sisa sayur, kulit buah, daun kering, dan sisa makanan.', advice: 'Pisahkan dari plastik. Olah menjadi kompos atau masukkan ke tempat sampah organik.' },
  { key: 'anorganik', title: 'Anorganik', icon: 'bottle', color: '#dce8ed', caption: 'Masih punya kesempatan kedua.', examples: 'Botol plastik, kertas, kardus, dan kaleng minuman.', advice: 'Kosongkan, bilas, dan keringkan. Setorkan ke bank sampah atau tempat daur ulang.' },
  { key: 'b3', title: 'B3', icon: 'battery', color: '#f0d7c9', caption: 'Kecil-kecil, perlu perhatian lebih.', examples: 'Baterai, lampu, obat kedaluwarsa, dan kemasan bahan kimia.', advice: 'Simpan terpisah dalam wadah aman. Serahkan ke titik pengumpulan limbah B3; jangan dibakar.' },
];
const faqs = [
  ['Seberapa akurat PIPI?', 'PIPI menganalisis foto menggunakan model klasifikasi gambar. Persentase yang ditampilkan adalah keyakinan model untuk foto itu, bukan jaminan akurasi. Jika keyakinannya di bawah 60%, PIPI akan meminta foto yang lebih jelas. Selalu periksa kembali sebelum membuang, ya!'],
  ['Foto yang bagus seperti apa?', 'Foto satu benda dari dekat, gunakan cahaya yang cukup, dan pilih latar belakang polos. Hindari foto buram atau banyak sampah sekaligus.'],
  ['Baterai masuk jenis apa?', 'Baterai termasuk sampah B3 (Bahan Berbahaya dan Beracun). Jangan dicampur dengan sampah rumah tangga. Bawa ke titik pengumpulan limbah B3.'],
  ['Apakah foto saya disimpan?', 'Tidak. Model diunduh saat halaman dibuka, lalu foto dianalisis langsung di browser kamu. Foto tidak dikirim atau disimpan di server. Muat ulang halaman untuk menghapus sesi ini.'],
  ['Bisa dipakai di HP?', 'Tentu! Unggah dari galeri atau tekan tombol kamera untuk mengambil foto langsung pada perangkat yang mendukung.'],
];
const button = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-sm font-extrabold transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B7A3A] focus-visible:ring-offset-4 disabled:cursor-not-allowed disabled:opacity-60';

type PointRecord = { total: number; day: string; claims: string[] };
const POINTS_KEY = 'pilahyuk.points.v1';
const localDay = () => new Date().toLocaleDateString('en-CA');
const emptyPoints = (): PointRecord => ({ total: 0, day: localDay(), claims: [] });
// TODO database: ganti baca/tulis localStorage dengan transaksi database per pengguna,
// validasi klaim dan kuota di server. Batas lokal ini bukan perlindungan anti-kecurangan.
function readPoints(): PointRecord {
  const raw = localStorage.getItem(POINTS_KEY);
  if (!raw) return emptyPoints();
  const data = JSON.parse(raw);
  if (!Number.isSafeInteger(data.total) || data.total < 0 || typeof data.day !== 'string' ||
    !Array.isArray(data.claims) || data.claims.length > 10 || !data.claims.every((id: unknown) => typeof id === 'string')) {
    throw new Error('Data poin tidak valid');
  }
  return { total: data.total, day: localDay(), claims: data.day === localDay() ? data.claims : [] };
}
const levels = [
  { name: 'Pemilah Pemula', min: 0 },
  { name: 'Sahabat Bumi', min: 100 },
  { name: 'Pejuang Hijau', min: 300 },
  { name: 'Penjaga Bumi', min: 600 },
];

function Count({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [number, setNumber] = useState(value);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const start = performance.now();
      const tick = (now: number) => { const p = Math.min((now - start) / 1400, 1); setNumber(value * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value]);
  return <span ref={ref}>{number.toLocaleString('id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</span>;
}

export default function App() {
  const [menu, setMenu] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [state, setState] = useState<'empty' | 'loading' | 'error' | 'ready'>('empty');
  const [error, setError] = useState('');
  const [modelState, setModelState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [modelError, setModelError] = useState('');
  const [modelAttempt, setModelAttempt] = useState(0);
  const [scores, setScores] = useState<Scores | null>(null);
  const [modal, setModal] = useState(false);
  const [points, setPoints] = useState<PointRecord>(emptyPoints);
  const pointsRef = useRef<PointRecord>(points);
  const storageUsable = useRef(true);
  const [storageWarning, setStorageWarning] = useState('');
  const [celebrating, setCelebrating] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const claimLock = useRef(false);
  const [claimed, setClaimed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [openCard, setOpenCard] = useState<Kind | null>(null);
  const [faq, setFaq] = useState<number | null>(0);
  const input = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function sync() {
      try {
        const current = pointsRef.current;
        const next = storageUsable.current ? readPoints() : { ...current, day: localDay(), claims: current.day === localDay() ? current.claims : [] };
        pointsRef.current = next;
        setPoints(next);
      } catch {
        storageUsable.current = false;
        setStorageWarning('Penyimpanan lokal tidak tersedia atau datanya rusak. Poin hanya berlaku selama sesi ini.');
        const current = pointsRef.current;
        const next = { ...current, day: localDay(), claims: current.day === localDay() ? current.claims : [] };
        pointsRef.current = next;
        setPoints(next);
      }
    }
    sync();
    const timer = window.setInterval(sync, 60000);
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    return () => { clearInterval(timer); window.removeEventListener('storage', sync); window.removeEventListener('focus', sync); };
  }, []);
  useEffect(() => { if (modal) dialog.current?.focus(); }, [celebrating, modal]);
  useEffect(() => {
    let active = true;
    setModelState('loading');
    setModelError('');
    loadModel().then(() => {
      if (active) setModelState('ready');
    }).catch(() => {
      if (!active) return;
      setModelState('error');
      setModelError('Model gagal dimuat. Periksa koneksi internet atau ketersediaan berkas model, lalu coba lagi.');
    });
    return () => { active = false; };
  }, [modelAttempt]);
  useEffect(() => { if (!file) return; const url = URL.createObjectURL(file); setPreview(url); return () => URL.revokeObjectURL(url); }, [file]);
  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement as HTMLElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModal(false);
      if (e.key === 'Tab') {
        const elements = dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a, [tabindex="0"]');
        if (!elements?.length) return;
        const first = elements[0], last = elements[elements.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || document.activeElement === dialog.current)) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', handler);
    return () => { document.body.style.overflow = old; document.removeEventListener('keydown', handler); previous?.focus(); };
  }, [modal]);
  function choose(next?: File) {
    if (!next) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type) || next.size > 10 * 1024 * 1024) {
      setError('Ups, pilih gambar JPG, PNG, atau WEBP berukuran maksimal 10 MB, ya.'); setState('error'); return;
    }
    setFile(next); setState('empty'); setScores(null); setError('');
    setClaimed(false); setCelebrating(false);
  }
  async function run() {
    if (!file || modelState !== 'ready' || state === 'loading') return;
    setState('loading');
    setScores(null);
    setError('');
    try {
      const result = await classifyImage(file);
      setScores(result); setState('ready'); setCelebrating(false); setModal(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'Ada kendala. Coba lagi, yuk!'); setState('error'); }
  }
  const ranked = scores ? [...categories].sort((a, b) => scores[b.key] - scores[a.key]) : [];
  const winner = ranked[0];
  const confidence = scores && winner ? scores[winner.key] : 0;
  const usedToday = points.day === localDay() ? points.claims.length : 0;
  const remaining = 10 - usedToday;
  const levelIndex = levels.reduce((index, level, i) => points.total >= level.min ? i : index, 0);
  const level = levels[levelIndex], nextLevel = levels[levelIndex + 1];
  const progress = nextLevel ? Math.min(100, (points.total - level.min) / (nextLevel.min - level.min) * 100) : 100;
  async function awardPoints() {
    if (!file || confidence < .6 || claimed || claimLock.current) return;
    claimLock.current = true; setClaiming(true);
    try {
      const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      const id = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
      let current = pointsRef.current;
      try { if (storageUsable.current) current = readPoints(); } catch { storageUsable.current = false; }
      if (current.day !== localDay()) current = { ...current, day: localDay(), claims: [] };
      if (current.claims.includes(id)) {
        setClaimed(true); setPoints(current); pointsRef.current = current; return;
      }
      if (current.claims.length >= 10) { setPoints(current); pointsRef.current = current; return; }
      const next = { total: current.total + 10, day: localDay(), claims: [...current.claims, id] };
      try { localStorage.setItem(POINTS_KEY, JSON.stringify(next)); }
      catch { storageUsable.current = false; setStorageWarning('Poin bertambah untuk sesi ini, tetapi gagal disimpan. Poin bisa hilang saat halaman ditutup.'); }
      pointsRef.current = next; setPoints(next); setClaimed(true); setCelebrating(true);
    } catch {
      setStorageWarning('Konfirmasi belum berhasil diproses. Coba tekan “Sudah kubuang” lagi, ya.');
    } finally { claimLock.current = false; setClaiming(false); }
  }
  const nav = [['Cara Kerja', 'cara-kerja'], ['Coba Sekarang', 'coba'], ['Jenis Sampah', 'jenis'], ['Fakta', 'fakta'], ['FAQ', 'faq']];
  return <div className="overflow-x-hidden bg-[#faf8f0] font-sans text-[#394126] selection:bg-[#d5dfb8]">
    <header className="relative z-20 border-b border-[#4b5320]/15 bg-[#faf8f0]">
      <div className="mx-auto flex min-h-24 max-w-6xl items-center justify-between gap-6 px-6 lg:px-8">
        <a href="#" className="flex min-h-11 items-center gap-2 font-serif text-[29px] font-bold tracking-tight" aria-label="Pilah Yuk, beranda"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6ead8]"><Icon name="leaf"/></span>Pilah Yuk<span className="-ml-2 text-[#829354]">.</span></a>
        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 lg:flex">{nav.map(([label, id]) => <a className="flex min-h-11 items-center text-sm font-bold hover:text-[#738346] focus-visible:ring-2" key={id} href={`#${id}`}>{label}</a>)}</nav>
        <a href="#coba" className={`${button} hidden bg-[#4b5320] text-white md:inline-flex`}>Coba Sekarang <Icon name="arrow" className="!h-4 !w-4"/></a>
        <button aria-label="Buka navigasi" aria-expanded={menu} onClick={() => setMenu(!menu)} className="min-h-11 px-3 text-2xl lg:hidden">{menu ? '×' : '☰'}</button>
      </div>
      {menu && <nav aria-label="Navigasi seluler" className="grid border-t border-[#4b5320]/15 px-6 pb-4 lg:hidden">{nav.map(([label, id]) => <a key={id} className="flex min-h-11 items-center text-sm font-bold" href={`#${id}`} onClick={() => setMenu(false)}>{label}</a>)}</nav>}
      <div className="border-t border-[#4b5320]/10 bg-[#edf0e3] px-6 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 lg:px-8">
          <div aria-live="polite" className="flex items-center gap-2 text-sm"><Icon name="leaf" className="!h-5 !w-5"/><strong>{points.total.toLocaleString('id-ID')} poin</strong><span>· {level.name}</span></div>
          <div className="w-full max-w-xs"><div className="mb-1 flex justify-between gap-2 text-xs"><span>{nextLevel ? `Menuju ${nextLevel.name}` : 'Level tertinggi. Hebat!'}</span><span>{nextLevel ? `${points.total} / ${nextLevel.min}` : `${points.total} poin`}</span></div><div role="progressbar" aria-label="Progres level pemilah" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} className="h-2 rounded-full bg-[#d7ddc6]"><div className="h-2 rounded-full bg-[#6b7a3a] transition-[width] motion-reduce:transition-none" style={{ width: `${progress}%` }}/></div></div>
          <div className="flex min-w-0 items-center gap-2"><PIPI small pose="semangat" className="!w-12 shrink-0"/><p className="text-xs">Sisa kuota: <strong>{remaining}/10</strong> hari ini · Poin di perangkat ini</p></div>
          {storageWarning && <p role="status" className="w-full text-sm text-[#91432f]">{storageWarning}</p>}
        </div>
      </div>
    </header>

    <main>
      <section className="relative isolate bg-[#f3eedc]">
        <div className="mx-auto grid max-w-6xl items-center gap-5 px-6 pb-14 pt-14 md:grid-cols-[1.15fr_1fr] md:pb-17 md:pt-16 lg:px-8">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#899462]/40 bg-[#e5e8d1] px-3 py-1.5 text-xs font-extrabold tracking-[.08em]"><Icon name="leaf" className="!h-3.5 !w-3.5"/> LANGKAH KECIL, DAMPAK BESAR</span>
            <h1 className="mt-6 font-serif text-5xl leading-[1.12] font-semibold tracking-[-.045em] sm:text-6xl lg:text-[72px]">Pilah Yuk,<br/>sampahmu<br/><span className="italic text-[#728144]">masuk mana?</span></h1>
            <p className="mt-6 max-w-[440px] text-base leading-7 text-[#5a6049]">Bingung buang sampah ke mana? Kenalan sama PIPI!<br className="hidden lg:block"/> Cukup foto, kenali jenisnya, lalu buang dengan benar.<br className="hidden lg:block"/> Bumi senang, kamu pun tenang.</p>
            <div className="mt-7 flex flex-wrap gap-3"><a href="#coba" className={`${button} bg-[#4b5320] text-white`}><Icon name="camera" className="!h-4 !w-4"/>Coba Sekarang <Icon name="arrow" className="!h-4 !w-4"/></a><a href="#cara-kerja" className={`${button} border border-[#899462] bg-transparent`}>Pelajari Dulu <span>↗</span></a></div>
            <p className="mt-5 flex items-center gap-2 text-xs font-semibold text-[#5a6049]"><Icon name="check" className="!h-4 !w-4"/> Gratis & mudah <span className="mx-1">·</span> Tanpa daftar <span className="mx-1">·</span> Untuk bumi kita</p>
          </div>
          <div className="group relative mx-auto flex min-h-[380px] w-full max-w-[480px] items-center justify-center md:min-h-[460px]">
            <div className="absolute h-[320px] w-[320px] rounded-full border border-[#c9cfad] bg-[#e1e5c8]/70 sm:h-[370px] sm:w-[370px]"/>
            <div className="absolute right-0 top-7 rotate-6 rounded-[16px_16px_16px_0] border border-[#c8c9a9] bg-[#fffdf5] px-5 py-3 text-center text-sm font-bold shadow-[3px_4px_0_#d8d9bc]">Hai, aku PIPI!<br/><span className="font-normal">Teman pilah sampahmu.</span></div>
            <Icon name="leaf" className="absolute left-7 top-12 !h-12 !w-12 -rotate-25 text-[#819458] motion-safe:animate-[float_6s_ease-in-out_infinite]"/>
            <Icon name="bottle" className="absolute right-1 bottom-25 !h-14 !w-14 rotate-20 text-[#799a9b] motion-safe:animate-[float_7s_ease-in-out_infinite]"/>
            <Icon name="leaf" className="absolute bottom-11 left-2 !h-10 !w-10 rotate-65 text-[#9caa68]"/>
            <Icon name="sparkle" className="absolute right-9 top-35 !h-6 !w-6 text-[#a79756]"/>
            <div className="relative mt-10 w-full"><PIPI/></div>
            <span className="absolute bottom-0 -rotate-5 font-serif text-xl italic text-[#69764b]">“Jangan asal buang, sayang!”</span>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-x-10 gap-y-3 border-t border-[#a8ad85]/35 bg-[#e8e8d5] px-5 py-4 text-xs font-extrabold tracking-[.12em]"><span className="flex items-center gap-2"><Icon name="leaf" className="!h-4 !w-4"/> KENALI SAMPAHMU</span><span>✦</span><span>PILAH DENGAN HATI</span><span className="hidden sm:inline">✦</span><span className="hidden sm:inline">RAWAT BUMI KITA</span></div>
      </section>

      <section id="cara-kerja" className="mx-auto max-w-6xl scroll-mt-8 px-6 py-16 lg:px-8">
        <SectionHeading eyebrow="NGGAK RIBET, KOK!" title="Tiga langkah, bumi lebih sumringah." subtitle="Mulai dari satu foto. Kebiasaan baik dimulai dari kamu."/>
        <div className="mt-9 grid gap-5 md:grid-cols-3">{[
          ['camera', 'Foto sampahmu', 'Jepret atau unggah foto sampah yang ingin kamu buang.', '#e7ebdb'],
          ['sparkle', 'Biarkan PIPI menebak', 'PIPI bantu kenali jenisnya. Kamu tinggal tunggu sebentar.', '#f3e8c5'],
          ['bin', 'Buang di tempat yang benar', 'Ikuti saran PIPI. Sampah terpilah, bumi pun cerah!', '#f1dfd1'],
        ].map(([icon, title, text, color], i) => <div key={title} className="group relative rounded-xl border border-[#dcdccf] bg-[#fffdf7] p-6 transition duration-300 hover:-translate-y-1"><span className="absolute right-5 top-4 font-serif text-4xl text-[#b2b59d]">0{i + 1}</span><div style={{ background: color }} className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl"><Icon name={icon}/></div><h3 className="font-serif text-xl font-semibold">{title}</h3><p className="mt-2 max-w-[265px] text-sm leading-6 text-[#626651]">{text}</p></div>)}</div>
      </section>

      <section id="coba" className="scroll-mt-6 bg-[#edf0e3] px-6 py-16">
        <div className="mx-auto max-w-5xl"><SectionHeading eyebrow="GILIRAN KAMU SEKARANG" title="Satu foto, langkah baik untuk bumi." subtitle="Yuk, tunjukkan sampahmu. PIPI siap bantu memilah!"/>
          <div className="mt-8 grid overflow-hidden rounded-2xl border border-[#cbd2ba] bg-[#fffdf7] md:grid-cols-[1.12fr_1fr]">
            <div className="p-5 sm:p-8">
              <div onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={e => { e.preventDefault(); setDragging(false); if (state !== 'loading') choose(e.dataTransfer.files[0]); }} className={`flex min-h-60 flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center ${dragging ? 'border-[#4b5320] bg-[#e2e8ce]' : 'border-[#bdc7a8] bg-[#f6f7ee]'}`}>
                {file && preview ? <img src={preview} alt="Pratinjau sampah yang dipilih" className="mb-3 h-40 max-w-full rounded-lg object-contain" onError={() => { setPreview(''); setState('error'); setError('Gambar tidak dapat dibaca. Pilih foto lain, ya.'); }}/> : <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#e5ead7]"><Icon name="upload" className="!h-7 !w-7"/></div>}
                <p className="text-sm font-bold">{file ? file.name : 'Tarik & lepas foto sampahmu di sini'}</p><p className="mt-1 text-xs text-[#626651]">{file ? 'Mau ganti? Pilih gambar lainnya.' : 'atau pilih dari galeri kamu'}</p>
                <button disabled={state === 'loading'} className={`${button} mt-4 border border-[#8a9770] bg-white`} onClick={() => input.current?.click()}><Icon name="upload" className="!h-4 !w-4"/>Upload Gambar</button>
                <p className="mt-3 text-xs text-[#626651]">JPG, PNG, WEBP · Maksimal 10 MB</p>
              </div>
              <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Pilih foto sampah" onChange={e => choose(e.target.files?.[0])}/>
              <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" aria-label="Ambil foto sampah" onChange={e => choose(e.target.files?.[0])}/>
              <button disabled={state === 'loading'} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 text-sm font-bold underline underline-offset-4 focus-visible:ring-2" onClick={() => camera.current?.click()}><Icon name="camera" className="!h-4 !w-4"/>Atau, buka kamera</button>
              <div className="my-3 flex min-h-11 items-center gap-2 text-sm" aria-live="polite">
                <Icon name={modelState === 'ready' ? 'check' : 'sparkle'} className="!h-4 !w-4"/>
                {modelState === 'error' ? <div><p role="alert" className="text-[#91432f]">{modelError}</p><button onClick={() => setModelAttempt(n => n + 1)} className="min-h-11 font-bold underline focus-visible:ring-2">Muat Ulang Model</button></div> : <span>{modelState === 'ready' ? 'Model siap dipakai' : 'Sedang memuat model PIPI...'}</span>}
              </div>
              <button disabled={!file || !preview || modelState !== 'ready' || state === 'loading'} onClick={run} className={`${button} w-full bg-[#4b5320] text-white`}><Icon name="sparkle" className="!h-5 !w-5"/>{state === 'loading' ? 'PIPI lagi mikir...' : 'Klasifikasikan'}<Icon name="arrow" className="!h-4 !w-4"/></button>
              <p className="mt-3 text-center text-xs leading-5 text-[#626651]">Analisis langsung di browser. Foto tidak dikirim ke server.</p>
            </div>
            <div className="flex flex-col items-center justify-center border-t border-[#dce1cf] bg-[#f5f3e8] p-8 text-center md:border-l md:border-t-0" aria-live="polite">
              <div className="rounded-2xl rounded-bl-none border border-[#d4d6bf] bg-white px-5 py-3 text-sm font-bold">{state === 'loading' ? 'PIPI lagi mikir...' : state === 'error' ? 'Ups, ada yang nyangkut!' : state === 'ready' ? 'Tebakan PIPI sudah siap!' : 'Kirim foto sampahmu, yuk!'}</div>
              <PIPI small pose={state === 'loading' ? 'berpikir' : state === 'error' || (state === 'ready' && confidence < .6) ? 'bingung' : 'senang'}/>
              {state === 'error' ? <><p role="alert" className="max-w-xs text-sm leading-6 text-[#91432f]">{error}</p><button disabled={modelState !== 'ready'} className={`${button} mt-4 border border-[#8a9770]`} onClick={() => { if (file && preview) run(); else input.current?.click(); }}>Coba Lagi</button></> : state === 'ready' ? <button onClick={() => setModal(true)} className={`${button} border border-[#8a9770]`}>Lihat Hasil</button> : <p className="max-w-[230px] text-sm leading-6 text-[#626651]">{state === 'loading' ? 'Sebentar ya, PIPI sedang menganalisis fotomu. Jangan ke mana-mana!' : 'Sampahmu punya tempat yang tepat. Mari kita cari tahu bersama!'}</p>}
            </div>
          </div>
        </div>
      </section>

      <section id="jenis" className="mx-auto max-w-6xl scroll-mt-6 px-6 py-16 lg:px-8">
        <SectionHeading eyebrow="KENALAN DULU, YUK" title="Beda sampah, beda rumah." subtitle="Tiga jenis sampah yang perlu kamu kenali. Klik kartunya untuk tahu lebih banyak."/>
        <div className="mt-9 grid gap-5 md:grid-cols-3">{categories.map(c => <button key={c.key} aria-expanded={openCard === c.key} onClick={() => setOpenCard(openCard === c.key ? null : c.key)} style={{ background: c.color }} className="group rounded-xl border border-[#596542]/20 p-6 text-left transition duration-300 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#4b5320]"><div className="mb-6 flex items-start justify-between"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#fffdf7]/70"><Icon name={c.icon} className="!h-9 !w-9"/></span><span className="rounded-full border border-current/30 px-2 py-1 text-xs font-bold">{c.key === 'b3' ? 'PERLU PERHATIAN' : c.key === 'organik' ? 'BISA DIKOMPOS' : 'BISA DIDAUR ULANG'}</span></div><h3 className="font-serif text-3xl font-semibold">{c.title}</h3><p className="mt-2 text-sm">{c.caption}</p><div className="mt-5 border-t border-[#596542]/20 pt-4 text-sm leading-6">{openCard === c.key ? <><strong>Cara membuang:</strong><p>{c.advice}</p></> : <><strong>Contohnya:</strong><p>{c.examples}</p></>}</div><span className="mt-5 flex items-center justify-between text-sm font-extrabold">{openCard === c.key ? 'Kembali ke contoh' : 'Kenali lebih dekat'}<Icon name={openCard === c.key ? 'close' : 'arrow'} className="!h-4 !w-4"/></span></button>)}</div>
      </section>

      <section id="fakta" className="scroll-mt-6 bg-[#4b5320] px-6 py-14 text-[#fff9e8]">
        <div className="mx-auto grid max-w-6xl gap-9 lg:grid-cols-[.95fr_1fr_1fr] lg:items-center lg:px-8"><div><p className="text-xs font-bold tracking-[.16em] text-[#e3e9ca]">BUKAN CUMA ANGKA</p><h2 className="mt-3 font-serif text-3xl leading-tight">Bumi butuh kita.<br/><span className="italic text-[#eddfa5]">Mulai dari sekarang.</span></h2></div><div className="lg:border-l lg:border-[#c4cca3]/30 lg:pl-8"><p className="font-serif text-6xl text-[#f2e3aa]"><Count value={24.69} decimals={2}/><span className="text-4xl">%</span></p><p className="mt-2 text-sm leading-6 text-[#f0f0dc]">sampah Indonesia sudah terkelola.<br/>Masih banyak ruang untuk lebih baik.</p></div><div className="lg:border-l lg:border-[#c4cca3]/30 lg:pl-8"><p className="font-serif text-5xl text-[#f2e3aa]"><Count value={108567}/><span className="ml-2 font-sans text-sm">ton/hari</span></p><p className="mt-2 text-sm leading-6 text-[#f0f0dc]">sekitar sampah yang belum terkelola.<br/>Yuk, jadi bagian dari perubahan.</p></div></div>
        <p className="mx-auto mt-8 max-w-6xl text-xs leading-5 text-[#e3e9ca] lg:px-8">Sumber: <a href="https://sipsn.menlhk.go.id/sipsn/" target="_blank" rel="noreferrer" className="underline underline-offset-4">SIPSN, Kementerian Lingkungan Hidup</a>. Angka referensi edukasi; cakupan pelaporan dan tahun data dapat berbeda. Lihat sumber untuk data terbaru.</p>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 lg:px-8"><SectionHeading eyebrow="KEBIASAAN KECIL, MANFAAT PANJANG" title="Mulai pilah dari rumah." subtitle="Nggak harus sempurna. Yang penting, mulai dulu."/><div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[['bin', 'Siapkan 3 wadah', 'Beri label organik, anorganik, dan B3. Biar nggak salah alamat.'], ['bottle', 'Bilas, lalu keringkan', 'Kemasan bersih lebih mudah didaur ulang. Nggak bau pula!'], ['leaf', 'Sulap jadi kompos', 'Sisa sayur dan kulit buah bisa jadi makanan buat tanaman.'], ['heart', 'Ajak satu rumah', 'Memilah bareng lebih ringan. PIPI juga ikut bangga!']].map(([icon, title, text], i) => <article key={title} className="rounded-xl border border-[#dedfd0] bg-[#f4f2e7] p-5"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e5e7d4]"><Icon name={icon}/></span><p className="mb-2 mt-5 text-xs font-bold text-[#69764b]">TIPS 0{i + 1}</p><h3 className="font-serif text-xl font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#626651]">{text}</p></article>)}</div></section>

      <section id="faq" className="scroll-mt-6 border-t border-[#dedfd0] bg-[#f3eedc]/60 px-6 py-16"><div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[.8fr_1.2fr]"><div><p className="text-xs font-extrabold tracking-[.15em] text-[#69764b]">MASIH PENASARAN?</p><h2 className="mt-3 font-serif text-4xl font-semibold">Tanya-tanya<br/>dulu, boleh.</h2><p className="mt-4 max-w-xs text-sm leading-6 text-[#626651]">Dari foto sampai baterai, PIPI bantu jawab. Nggak ada pertanyaan yang receh!</p></div><div>{faqs.map(([question, answer], i) => <div key={question} className="border-b border-[#ced0ba]"><h3><button id={`faq-button-${i}`} aria-expanded={faq === i} aria-controls={`faq-answer-${i}`} onClick={() => setFaq(faq === i ? null : i)} className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left text-sm font-extrabold focus-visible:ring-2">{question}<Icon name={faq === i ? 'close' : 'plus'} className="!h-4 !w-4"/></button></h3>{faq === i && <p id={`faq-answer-${i}`} role="region" aria-labelledby={`faq-button-${i}`} className="pb-5 pr-7 text-sm leading-7 text-[#626651]">{answer}</p>}</div>)}</div></div></section>
    </main>
    <footer className="border-t border-[#d5d8c3] bg-[#e8ebdc] px-6 py-9"><div className="mx-auto flex max-w-6xl flex-col justify-between gap-5 md:flex-row lg:px-8"><div><a href="#" className="flex min-h-11 items-center gap-2 font-serif text-2xl font-bold"><Icon name="leaf"/>Pilah Yuk.</a><p className="mt-1 text-sm text-[#626651]">Pilah dengan hati, untuk bumi yang lestari.</p></div><div className="text-sm leading-6 text-[#626651] md:text-right"><p>Laporan Praktikum Tugas Akhir Kelompok 5</p><p>Program Studi Informatika, Universitas Sultan Ageng Tirtayasa</p><p className="mt-2 text-xs">© 2026 Pilah Yuk. Dibuat dengan kepedulian untuk bumi.</p></div></div></footer>

    {modal && scores && winner && <div onClick={e => { if (e.target === e.currentTarget) setModal(false); }} className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#222b1b]/60 p-4 backdrop-blur-sm">
      <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="result-title" className="relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-[#cbd2ba] bg-[#fffdf5] p-7 shadow-xl focus:outline-none motion-safe:animate-[pop_0.45s_ease-out]">
        <button onClick={() => setModal(false)} aria-label="Tutup hasil" className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#e9ecdc] focus-visible:ring-2"><Icon name="close"/></button>
        {(celebrating || (confidence >= .85 && winner.key !== 'b3')) && <div key={celebrating ? 'poin' : 'hasil'} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex justify-around text-[#728144]">{[0, 1, 2, 3, 4, 5].map(i => <span key={i} style={{ animationDelay: `${i * .13}s` }} className="motion-safe:animate-[confetti_2.8s_ease-out_both]"><Icon name="leaf" className="!h-4 !w-4"/></span>)}</div>}
        {celebrating ? <div className="text-center motion-safe:animate-[pop_0.45s_ease-out]">
          <p className="text-xs font-bold tracking-widest">HORE! BUMI IKUT SENANG!</p>
          <div className="mx-auto my-2 flex justify-center motion-safe:animate-[wiggle_0.7s_ease-in-out_3]"><PIPI small pose="berhasil"/></div>
          <h2 id="result-title" className="font-serif text-5xl font-semibold">+10 poin</h2>
          <p className="mt-4 text-sm leading-6">“Yuhuu! Kamu keren!” PIPI bersorak.<br/>Satu sampah di tempatnya, satu langkah baik untuk bumi.</p>
          <p className="mt-4 rounded-xl bg-[#edf0e3] p-4 text-sm"><strong>{points.total} poin · {level.name}</strong><br/>Sisa kuota hari ini: {remaining} dari 10 pembuangan.</p>
          <p className="mt-3 text-xs leading-5">Kuota diperbarui pukul 00.00 waktu perangkat.<br/>Poin disimpan hanya di browser dan perangkat ini.</p>
          {storageWarning && <p role="status" className="mt-3 text-sm text-[#91432f]">{storageWarning}</p>}
          <button onClick={() => { setCelebrating(false); dialog.current?.focus(); }} className={`${button} mt-5 w-full bg-[#4b5320] text-white`}>Asyik, lanjut pilah!</button>
        </div> : <>
        <p className="text-center text-xs font-bold tracking-widest text-[#69764b]">HASIL ANALISIS PIPI</p><div className="mx-auto -my-2 w-28"><PIPI small pose={confidence < .6 ? 'bingung' : 'menjelaskan'}/></div>
        <h2 id="result-title" className="text-center font-serif text-4xl font-semibold">{confidence < .6 ? 'Belum yakin' : winner.title}</h2>
        <p className="mt-3 text-center text-sm leading-6 text-[#626651]">{confidence < .6 ? 'PIPI kurang yakin nih, coba foto lebih dekat dan terang ya.' : `Keyakinan model: ${(confidence * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%. ${winner.caption}`}</p>
        {confidence >= .6 && <div className="my-5 space-y-3">{categories.map(c => <div key={c.key}><div className="mb-1 flex justify-between text-sm"><span>{c.title}</span><strong>{(scores[c.key] * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%</strong></div><div className="h-2.5 overflow-hidden rounded-full bg-[#ebece1]"><div className="h-full rounded-full" style={{ width: `${scores[c.key] * 100}%`, background: c.key === 'organik' ? '#6b7a3a' : c.key === 'anorganik' ? '#7da3b7' : '#c27e62' }}/></div></div>)}</div>}
        <div className="rounded-xl bg-[#edf0e3] p-4 text-sm leading-6"><strong>{confidence < .6 ? 'Coba lagi, yuk!' : 'Rumah yang tepat untuk sampahmu:'}</strong><p className="mt-1">{confidence < .6 ? 'Foto satu benda saja dengan latar polos. Jangan menentukan tempat pembuangan dari hasil yang belum pasti.' : winner.advice}</p></div>
        <p className="mt-3 text-xs leading-5 text-[#626651]">Prediksi model bisa keliru. Cek kembali jenis sampah sebelum membuang.</p>
        {confidence >= .6 && <div className="mt-4">
          <button disabled={claimed || claiming || remaining === 0} onClick={awardPoints} className={`${button} w-full bg-[#4b5320] text-white`}><Icon name="check" className="!h-4 !w-4"/>{claimed ? 'Sudah dihitung' : claiming ? 'Mencatat poin...' : 'Sudah kubuang'}</button>
          <p aria-live="polite" className="mt-2 text-center text-xs leading-5">{claimed ? 'Foto ini sudah mendapat poin hari ini.' : remaining === 0 ? 'Kuota hari ini habis. Sampai besok, pejuang bumi!' : `+10 poin setelah dibuang dengan benar · Sisa kuota: ${remaining}/10 hari ini`}</p>
          <p className="mt-1 text-center text-xs leading-5">Satu foto dihitung sekali per hari. Reset pukul 00.00 waktu perangkat.</p>
          {storageWarning && <p role="status" className="mt-2 text-sm text-[#91432f]">{storageWarning}</p>}
        </div>}
        <button onClick={() => { setModal(false); setTimeout(() => input.current?.click(), 0); }} className={`${button} mt-5 w-full bg-[#4b5320] text-white`}><Icon name="camera" className="!h-4 !w-4"/>Coba Foto Lain</button>
        </>}
      </div>
    </div>}
  </div>;
}

function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return <div className="text-center">{eyebrow === 'KEBIASAAN KECIL, MANFAAT PANJANG' && <div className="mx-auto mb-3 w-24"><PIPI small pose="menjelaskan"/></div>}<p className="text-xs font-extrabold tracking-[.16em] text-[#69764b]">{eyebrow}</p><h2 className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-[38px]">{title}</h2><p className="mt-3 text-sm leading-6 text-[#626651]">{subtitle}</p></div>;
}
