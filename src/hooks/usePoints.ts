import { useEffect, useRef, useState } from "react";
import { emptyOutcome, type ClaimOutcome } from "../domain/game";
import {
  emptyPoints,
  levels,
  localDay,
  POINTS_KEY,
  readPoints,
  type PointRecord,
  type WasteKind,
} from "../domain/pilahYuk";

export function usePoints(
  file: File | null,
  confidence: number,
  kind?: WasteKind,
  onClaimed?: (kind: WasteKind) => ClaimOutcome,
) {
  const [reward, setReward] = useState<ClaimOutcome>(emptyOutcome);
  const [points, setPoints] = useState<PointRecord>(emptyPoints);
  const pointsRef = useRef(points);
  const storageUsable = useRef(true);
  const [storageWarning, setStorageWarning] = useState("");
  const [celebrating, setCelebrating] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const claimLock = useRef(false);
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    function syncPoints() {
      try {
        const current = pointsRef.current;
        const next = storageUsable.current
          ? readPoints()
          : {
              ...current,
              day: localDay(),
              claims: current.day === localDay() ? current.claims : [],
            };
        pointsRef.current = next;
        setPoints(next);
      } catch {
        storageUsable.current = false;
        setStorageWarning(
          "Penyimpanan lokal tidak tersedia atau datanya rusak. Poin hanya berlaku selama sesi ini.",
        );
        const current = pointsRef.current;
        const next = {
          ...current,
          day: localDay(),
          claims: current.day === localDay() ? current.claims : [],
        };
        pointsRef.current = next;
        setPoints(next);
      }
    }
    syncPoints();
    const timer = window.setInterval(syncPoints, 60000);
    window.addEventListener("storage", syncPoints);
    window.addEventListener("focus", syncPoints);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", syncPoints);
      window.removeEventListener("focus", syncPoints);
    };
  }, []);

  const usedToday = points.day === localDay() ? points.claims.length : 0;
  const remaining = 10 - usedToday;
  const levelIndex = levels.reduce(
    (index, item, i) => (points.total >= item.min ? i : index),
    0,
  );
  const level = levels[levelIndex];
  const nextLevel = levels[levelIndex + 1];
  const progress = nextLevel
    ? Math.min(
        100,
        ((points.total - level.min) / (nextLevel.min - level.min)) * 100,
      )
    : 100;

  function resetClaim() {
    setClaimed(false);
    setCelebrating(false);
    setReward(emptyOutcome);
  }

  async function awardPoints() {
    if (!file || confidence < 0.6 || claimed || claimLock.current) return;
    claimLock.current = true;
    setClaiming(true);
    try {
      const hash = await crypto.subtle.digest(
        "SHA-256",
        await file.arrayBuffer(),
      );
      const id = Array.from(new Uint8Array(hash), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("");
      let current = pointsRef.current;
      try {
        if (storageUsable.current) current = readPoints();
      } catch {
        storageUsable.current = false;
      }
      if (current.day !== localDay())
        current = { ...current, day: localDay(), claims: [] };
      if (current.claims.includes(id)) {
        setClaimed(true);
        setPoints(current);
        pointsRef.current = current;
        return;
      }
      if (current.claims.length >= 10) {
        setPoints(current);
        pointsRef.current = current;
        return;
      }
      // Misi harian, streak, dan badge dihitung di useGame; hasilnya bonus poin.
      const outcome = kind && onClaimed ? onClaimed(kind) : emptyOutcome;
      setReward(outcome);
      const next = {
        total: current.total + 10 + outcome.bonus,
        day: localDay(),
        claims: [...current.claims, id],
      };
      try {
        localStorage.setItem(POINTS_KEY, JSON.stringify(next));
      } catch {
        storageUsable.current = false;
        setStorageWarning(
          "Poin bertambah untuk sesi ini, tetapi gagal disimpan. Poin bisa hilang saat halaman ditutup.",
        );
      }
      pointsRef.current = next;
      setPoints(next);
      setClaimed(true);
      setCelebrating(true);
    } catch {
      setStorageWarning(
        "Konfirmasi belum berhasil diproses. Coba tekan “Sudah kubuang” lagi, ya.",
      );
    } finally {
      claimLock.current = false;
      setClaiming(false);
    }
  }

  return {
    points,
    storageWarning,
    celebrating,
    setCelebrating,
    claiming,
    claimed,
    reward,
    awardPoints,
    resetClaim,
    remaining,
    level,
    nextLevel,
    progress,
  };
}
