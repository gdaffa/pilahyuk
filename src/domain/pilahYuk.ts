import * as tf from "@tensorflow/tfjs";

export type Scores = { organik: number; anorganik: number; b3: number };
export type WasteKind = keyof Scores;
export type ClassifierState = "empty" | "loading" | "error" | "ready";
export type ModelState = "loading" | "ready" | "error";

export type WasteCategory = {
  key: WasteKind;
  title: string;
  icon: string;
  color: string;
  caption: string;
  examples: string;
  advice: string;
};

export type PointRecord = { total: number; day: string; claims: string[] };

const MODEL_URL =
  "https://cdn.jsdelivr.net/gh/vanvvvv2555/Web-PilahYuk@main/model.json";
const MODEL_LABELS = ["anorganik", "b3", "organik"] as const;
export const POINTS_KEY = "pilahyuk.points.v1";
let modelPromise: Promise<tf.LayersModel> | null = null;

export const categories: WasteCategory[] = [
  {
    key: "organik",
    title: "Organik",
    icon: "leaf",
    color: "#dce5cc",
    caption: "Dari alam, kembali ke alam.",
    examples: "Sisa sayur, kulit buah, daun kering, dan sisa makanan.",
    advice:
      "Pisahkan dari plastik. Olah menjadi kompos atau masukkan ke tempat sampah organik.",
  },
  {
    key: "anorganik",
    title: "Anorganik",
    icon: "bottle",
    color: "#dce8ed",
    caption: "Masih punya kesempatan kedua.",
    examples: "Botol plastik, kertas, kardus, dan kaleng minuman.",
    advice:
      "Kosongkan, bilas, dan keringkan. Setorkan ke bank sampah atau tempat daur ulang.",
  },
  {
    key: "b3",
    title: "B3",
    icon: "battery",
    color: "#f0d7c9",
    caption: "Kecil-kecil, perlu perhatian lebih.",
    examples: "Baterai, lampu, obat kedaluwarsa, dan kemasan bahan kimia.",
    advice:
      "Simpan terpisah dalam wadah aman. Serahkan ke titik pengumpulan limbah B3; jangan dibakar.",
  },
];

export const faqs = [
  [
    "Seberapa akurat PIPI?",
    "PIPI menganalisis foto menggunakan model klasifikasi gambar. Persentase yang ditampilkan adalah keyakinan model untuk foto itu, bukan jaminan akurasi. Jika keyakinannya di bawah 60%, PIPI akan meminta foto yang lebih jelas. Selalu periksa kembali sebelum membuang, ya!",
  ],
  [
    "Foto yang bagus seperti apa?",
    "Foto satu benda dari dekat, gunakan cahaya yang cukup, dan pilih latar belakang polos. Hindari foto buram atau banyak sampah sekaligus.",
  ],
  [
    "Baterai masuk jenis apa?",
    "Baterai termasuk sampah B3 (Bahan Berbahaya dan Beracun). Jangan dicampur dengan sampah rumah tangga. Bawa ke titik pengumpulan limbah B3.",
  ],
  [
    "Apakah foto saya disimpan?",
    "Tidak. Model diunduh saat halaman dibuka, lalu foto dianalisis langsung di browser kamu. Foto tidak dikirim atau disimpan di server. Muat ulang halaman untuk menghapus sesi ini.",
  ],
  [
    "Bisa dipakai di HP?",
    "Tentu! Unggah dari galeri atau tekan tombol kamera untuk mengambil foto langsung pada perangkat yang mendukung.",
  ],
];

export const levels = [
  { name: "Pemilah Pemula", min: 0 },
  { name: "Sahabat Bumi", min: 100 },
  { name: "Pejuang Hijau", min: 300 },
  { name: "Penjaga Bumi", min: 600 },
];

export const localDay = () => new Date().toLocaleDateString("en-CA");

export function emptyPoints(): PointRecord {
  return { total: 0, day: localDay(), claims: [] };
}

export function readPoints(): PointRecord {
  const raw = localStorage.getItem(POINTS_KEY);
  if (!raw) return emptyPoints();
  const data = JSON.parse(raw);
  if (
    !Number.isSafeInteger(data.total) ||
    data.total < 0 ||
    typeof data.day !== "string" ||
    !Array.isArray(data.claims) ||
    data.claims.length > 10 ||
    !data.claims.every((id: unknown) => typeof id === "string")
  ) {
    throw new Error("Data poin tidak valid");
  }
  return {
    total: data.total,
    day: localDay(),
    claims: data.day === localDay() ? data.claims : [],
  };
}

export function loadModel() {
  if (!modelPromise) {
    modelPromise = tf
      .ready()
      .then(() => tf.loadLayersModel(MODEL_URL))
      .catch((error) => {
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
      const input = tf.image
        .resizeBilinear(pixels, [224, 224])
        .div(127.5)
        .sub(1)
        .expandDims(0);
      const prediction = model.predict(input);
      if (Array.isArray(prediction))
        throw new Error(
          "Keluaran model tidak sesuai: diperlukan satu tensor dengan tiga kelas.",
        );
      const output = prediction.dataSync();
      if (
        output.length !== MODEL_LABELS.length ||
        Array.from(output).some(
          (value) => !Number.isFinite(value) || value < 0 || value > 1,
        )
      ) {
        throw new Error(
          "Nilai prediksi model tidak valid. PIPI belum bisa memberikan hasil.",
        );
      }
      return {
        [MODEL_LABELS[0]]: output[0],
        [MODEL_LABELS[1]]: output[1],
        [MODEL_LABELS[2]]: output[2],
      };
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
