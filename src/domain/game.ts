import { localDay, type WasteKind } from "./pilahYuk";

export const GAME_KEY = "pilahyuk.game.v1";

export type Counts = Record<WasteKind, number>;

export type Mission = {
  id: string;
  title: string;
  kind: WasteKind | "any";
  target: number;
  reward: number;
};

export type Badge = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

export type GameRecord = {
  day: string;
  /** Jumlah klaim per jenis sampah pada hari ini. */
  counts: Counts;
  /** ID misi yang sudah selesai pada hari ini. */
  done: string[];
  /** Total klaim per jenis sampah sepanjang waktu. */
  totals: Counts;
  streak: number;
  lastDay: string;
  badges: string[];
};

export type ClaimOutcome = {
  bonus: number;
  completed: Mission[];
  newBadges: Badge[];
  streak: number;
};

export const emptyOutcome: ClaimOutcome = {
  bonus: 0,
  completed: [],
  newBadges: [],
  streak: 0,
};

const kinds: WasteKind[] = ["organik", "anorganik", "b3"];
const kindLabel: Record<WasteKind, string> = {
  organik: "organik",
  anorganik: "anorganik",
  b3: "B3",
};
const kindReward: Record<WasteKind, number> = {
  organik: 15,
  anorganik: 15,
  b3: 25,
};

const zeroCounts = (): Counts => ({ organik: 0, anorganik: 0, b3: 0 });

export const badges: Badge[] = [
  {
    id: "pertama",
    title: "Langkah Pertama",
    description: "Buang sampah pertamamu dengan benar.",
    icon: "sparkle",
  },
  {
    id: "streak3",
    title: "Konsisten 3 Hari",
    description: "Memilah sampah 3 hari berturut-turut.",
    icon: "heart",
  },
  {
    id: "organik5",
    title: "Sahabat Kompos",
    description: "Pilah 5 sampah organik.",
    icon: "leaf",
  },
  {
    id: "anorganik5",
    title: "Pejuang Daur Ulang",
    description: "Pilah 5 sampah anorganik.",
    icon: "bottle",
  },
  {
    id: "b3",
    title: "Penjaga B3",
    description: "Pilah 1 sampah B3 dengan aman.",
    icon: "battery",
  },
  {
    id: "misi3",
    title: "Misi Sempurna",
    description: "Selesaikan ketiga misi dalam satu hari.",
    icon: "check",
  },
];

function seed(day: string) {
  return Array.from(day).reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

/** Tiga misi harian. Isinya berganti tiap hari, tapi sama untuk satu hari. */
export function missionsForDay(day: string): Mission[] {
  const s = seed(day);
  const first = kinds[s % 3];
  const second = kinds[(s + 1) % 3];
  const target = (kind: WasteKind) => (kind === "b3" ? 1 : 2);
  return [
    {
      id: `${day}:${first}`,
      title: `Pilah ${target(first)} sampah ${kindLabel[first]}`,
      kind: first,
      target: target(first),
      reward: kindReward[first],
    },
    {
      id: `${day}:${second}`,
      title: `Pilah ${target(second)} sampah ${kindLabel[second]}`,
      kind: second,
      target: target(second),
      reward: kindReward[second],
    },
    {
      id: `${day}:any`,
      title: "Pilah 4 sampah jenis apa saja",
      kind: "any",
      target: 4,
      reward: 30,
    },
  ];
}

export function missionProgress(mission: Mission, record: GameRecord) {
  const value =
    mission.kind === "any"
      ? record.counts.organik + record.counts.anorganik + record.counts.b3
      : record.counts[mission.kind];
  return Math.min(value, mission.target);
}

export function emptyGame(day = localDay()): GameRecord {
  return {
    day,
    counts: zeroCounts(),
    done: [],
    totals: zeroCounts(),
    streak: 0,
    lastDay: "",
    badges: [],
  };
}

function previousDay(day: string) {
  const date = new Date(`${day}T00:00:00`);
  date.setDate(date.getDate() - 1);
  return date.toLocaleDateString("en-CA");
}

/** Streak yang ditampilkan: jadi 0 jika kemarin dan hari ini belum ada aktivitas. */
export function visibleStreak(record: GameRecord, today = localDay()) {
  if (record.lastDay === today || record.lastDay === previousDay(today))
    return record.streak;
  return 0;
}

function isCounts(value: unknown): value is Counts {
  if (!value || typeof value !== "object") return false;
  const counts = value as Record<string, unknown>;
  return kinds.every(
    (kind) => Number.isSafeInteger(counts[kind]) && (counts[kind] as number) >= 0,
  );
}

/** Membaca data game. Data rusak tidak melempar error: game mulai dari nol. */
export function readGame(today = localDay()): GameRecord {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    if (!raw) return emptyGame(today);
    const data = JSON.parse(raw);
    if (
      !isCounts(data.counts) ||
      !isCounts(data.totals) ||
      !Array.isArray(data.done) ||
      !Array.isArray(data.badges) ||
      !data.done.every((id: unknown) => typeof id === "string") ||
      !data.badges.every((id: unknown) => typeof id === "string") ||
      !Number.isSafeInteger(data.streak) ||
      typeof data.lastDay !== "string" ||
      typeof data.day !== "string"
    ) {
      return emptyGame(today);
    }
    const sameDay = data.day === today;
    return {
      day: today,
      counts: sameDay ? data.counts : zeroCounts(),
      done: sameDay ? data.done : [],
      totals: data.totals,
      streak: data.streak,
      lastDay: data.lastDay,
      badges: data.badges,
    };
  } catch {
    return emptyGame(today);
  }
}

export function writeGame(record: GameRecord) {
  try {
    localStorage.setItem(GAME_KEY, JSON.stringify(record));
  } catch {
    // Prototype: kegagalan menyimpan diabaikan, game tetap jalan di sesi ini.
  }
}

function earnedBadgeIds(record: GameRecord) {
  const ids: string[] = [];
  const total = record.totals.organik + record.totals.anorganik + record.totals.b3;
  if (total >= 1) ids.push("pertama");
  if (record.streak >= 3) ids.push("streak3");
  if (record.totals.organik >= 5) ids.push("organik5");
  if (record.totals.anorganik >= 5) ids.push("anorganik5");
  if (record.totals.b3 >= 1) ids.push("b3");
  if (missionsForDay(record.day).every((m) => record.done.includes(m.id)))
    ids.push("misi3");
  return ids;
}

/**
 * Mencatat satu klaim "Sudah kubuang". Fungsi murni: tidak menyentuh storage.
 * Poin dasar (10) dihitung di tempat lain; di sini hanya bonus misi.
 */
export function applyClaim(
  record: GameRecord,
  kind: WasteKind,
  today = localDay(),
): { record: GameRecord; outcome: ClaimOutcome } {
  const base: GameRecord =
    record.day === today
      ? record
      : {
          ...emptyGame(today),
          totals: record.totals,
          streak: record.streak,
          lastDay: record.lastDay,
          badges: record.badges,
        };

  let streak = base.streak;
  if (base.lastDay !== today)
    streak = base.lastDay === previousDay(today) ? base.streak + 1 : 1;

  const next: GameRecord = {
    ...base,
    day: today,
    counts: { ...base.counts, [kind]: base.counts[kind] + 1 },
    totals: { ...base.totals, [kind]: base.totals[kind] + 1 },
    done: [...base.done],
    streak,
    lastDay: today,
    badges: [...base.badges],
  };

  const completed = missionsForDay(today).filter(
    (mission) =>
      !next.done.includes(mission.id) &&
      missionProgress(mission, next) >= mission.target,
  );
  next.done.push(...completed.map((mission) => mission.id));

  const newBadges = earnedBadgeIds(next)
    .filter((id) => !next.badges.includes(id))
    .map((id) => badges.find((badge) => badge.id === id))
    .filter((badge): badge is Badge => Boolean(badge));
  next.badges.push(...newBadges.map((badge) => badge.id));

  return {
    record: next,
    outcome: {
      bonus: completed.reduce((sum, mission) => sum + mission.reward, 0),
      completed,
      newBadges,
      streak,
    },
  };
}

/** Data dummy untuk demo leaderboard. */
export const dummyLeaderboard = [
  { name: "Raka", points: 540 },
  { name: "Salsa", points: 410 },
  { name: "Dimas", points: 275 },
  { name: "Nadia", points: 160 },
  { name: "Bagas", points: 60 },
];
