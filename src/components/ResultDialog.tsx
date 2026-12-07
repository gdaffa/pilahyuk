import { useEffect, useRef, type RefObject } from "react";
import { type ClaimOutcome } from "../domain/game";
import { categories } from "../domain/pilahYuk";
import { usePilahYukContext } from "../context/PilahYukContext";
import { buttonClass, Icon, PIPI } from "./PilahYukUi";

export function ResultDialog() {
  const {
    file,
    inputRef,
    scores,
    modal,
    setModal,
    points,
    storageWarning,
    celebrating,
    setCelebrating,
    reward,
    claiming,
    claimed,
    awardPoints,
    confidence,
    remaining,
    level,
    winner,
  } = usePilahYukContext();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement as HTMLElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModal(false);
      if (event.key !== "Tab") return;
      const elements = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a, [tabindex="0"]',
      );
      if (!elements?.length) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === dialogRef.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          document.activeElement === dialogRef.current)
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previous?.focus();
    };
  }, [modal, setModal]);

  useEffect(() => {
    if (modal) dialogRef.current?.focus();
  }, [celebrating, modal]);

  if (!modal || !scores || !winner) return null;

  return (
    <div
      onClick={(event) => {
        if (event.target === event.currentTarget) setModal(false);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#222b1b]/60 p-4 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
        className="relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-[#cbd2ba] bg-[#fffdf5] p-7 shadow-xl focus:outline-none motion-safe:animate-[pop_0.45s_ease-out]"
      >
        <button
          onClick={() => setModal(false)}
          aria-label="Tutup hasil"
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#e9ecdc] focus-visible:ring-2"
        >
          <Icon name="close" />
        </button>
        {(celebrating || (confidence >= 0.85 && winner.key !== "b3")) && (
          <div
            key={celebrating ? "poin" : "hasil"}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 flex justify-around text-[#728144]"
          >
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <span
                key={index}
                style={{ animationDelay: `${index * 0.13}s` }}
                className="motion-safe:animate-[confetti_2.8s_ease-out_both]"
              >
                <Icon name="leaf" className="!h-4 !w-4" />
              </span>
            ))}
          </div>
        )}
        {celebrating ? (
          <Celebration
            points={points.total}
            reward={reward}
            levelName={level.name}
            remaining={remaining}
            storageWarning={storageWarning}
            onContinue={() => {
              setCelebrating(false);
              dialogRef.current?.focus();
            }}
          />
        ) : (
          <AnalysisResult
            file={file}
            inputRef={inputRef}
            scores={scores}
            confidence={confidence}
            winner={winner}
            remaining={remaining}
            claimed={claimed}
            claiming={claiming}
            storageWarning={storageWarning}
            onAward={awardPoints}
            onClose={() => setModal(false)}
          />
        )}
      </div>
    </div>
  );
}

function Celebration({
  points,
  reward,
  levelName,
  remaining,
  storageWarning,
  onContinue,
}: {
  points: number;
  reward: ClaimOutcome;
  levelName: string;
  remaining: number;
  storageWarning: string;
  onContinue: () => void;
}) {
  return (
    <div className="text-center motion-safe:animate-[pop_0.45s_ease-out]">
      <p className="text-xs font-bold tracking-widest">
        HORE! BUMI IKUT SENANG!
      </p>
      <div className="mx-auto my-2 flex justify-center motion-safe:animate-[wiggle_0.7s_ease-in-out_3]">
        <PIPI small pose="berhasil" />
      </div>
      <h2 id="result-title" className="font-serif text-5xl font-semibold">
        +{10 + reward.bonus} poin
      </h2>
      {(reward.completed.length > 0 || reward.newBadges.length > 0) && (
        <ul className="mt-3 space-y-1 text-sm font-bold text-[#4b5320]">
          {reward.completed.map((mission) => (
            <li key={mission.id}>
              Misi selesai: {mission.title} (+{mission.reward})
            </li>
          ))}
          {reward.newBadges.map((badge) => (
            <li key={badge.id}>Badge baru: {badge.title}</li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm leading-6">
        “Yuhuu! Kamu keren!” PIPI bersorak.
        <br />
        Satu sampah di tempatnya, satu langkah baik untuk bumi.
      </p>
      <p className="mt-4 rounded-xl bg-[#edf0e3] p-4 text-sm">
        <strong>
          {points} poin · {levelName}
        </strong>
        <br />
        Sisa kuota hari ini: {remaining} dari 10 pembuangan.
      </p>
      <p className="mt-3 text-xs leading-5">
        Kuota diperbarui pukul 00.00 waktu perangkat.
        <br />
        Poin disimpan hanya di browser dan perangkat ini.
      </p>
      {storageWarning && (
        <p role="status" className="mt-3 text-sm text-[#91432f]">
          {storageWarning}
        </p>
      )}
      <button
        onClick={onContinue}
        className={`${buttonClass} mt-5 w-full bg-[#4b5320] text-white`}
      >
        Asyik, lanjut pilah!
      </button>
    </div>
  );
}

function AnalysisResult({
  file,
  inputRef,
  scores,
  confidence,
  winner,
  remaining,
  claimed,
  claiming,
  storageWarning,
  onAward,
  onClose,
}: {
  file: File | null;
  inputRef: RefObject<HTMLInputElement | null>;
  scores: NonNullable<ReturnType<typeof usePilahYukContext>["scores"]>;
  confidence: number;
  winner: NonNullable<ReturnType<typeof usePilahYukContext>["winner"]>;
  remaining: number;
  claimed: boolean;
  claiming: boolean;
  storageWarning: string;
  onAward: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <p className="text-center text-xs font-bold tracking-widest text-[#69764b]">
        HASIL ANALISIS PIPI
      </p>
      <div className="mx-auto -my-2 w-28">
        <PIPI small pose={confidence < 0.6 ? "bingung" : "menjelaskan"} />
      </div>
      <h2
        id="result-title"
        className="text-center font-serif text-4xl font-semibold"
      >
        {confidence < 0.6 ? "Belum yakin" : winner.title}
      </h2>
      <p className="mt-3 text-center text-sm leading-6 text-[#626651]">
        {confidence < 0.6
          ? "PIPI kurang yakin nih, coba foto lebih dekat dan terang ya."
          : `Keyakinan model: ${(confidence * 100).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%. ${winner.caption}`}
      </p>
      {confidence >= 0.6 && (
        <div className="my-5 space-y-3">
          {categories.map((category) => (
            <div key={category.key}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{category.title}</span>
                <strong>
                  {(scores[category.key] * 100).toLocaleString("id-ID", {
                    maximumFractionDigits: 1,
                  })}
                  %
                </strong>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#ebece1]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${scores[category.key] * 100}%`,
                    background:
                      category.key === "organik"
                        ? "#6b7a3a"
                        : category.key === "anorganik"
                          ? "#7da3b7"
                          : "#c27e62",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="rounded-xl bg-[#edf0e3] p-4 text-sm leading-6">
        <strong>
          {confidence < 0.6
            ? "Coba lagi, yuk!"
            : "Rumah yang tepat untuk sampahmu:"}
        </strong>
        <p className="mt-1">
          {confidence < 0.6
            ? "Foto satu benda saja dengan latar polos. Jangan menentukan tempat pembuangan dari hasil yang belum pasti."
            : winner.advice}
        </p>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#626651]">
        Prediksi model bisa keliru. Cek kembali jenis sampah sebelum membuang.
      </p>
      {confidence >= 0.6 && (
        <div className="mt-4">
          <button
            disabled={claimed || claiming || remaining === 0}
            onClick={onAward}
            className={`${buttonClass} w-full bg-[#4b5320] text-white`}
          >
            <Icon name="check" className="!h-4 !w-4" />
            {claimed
              ? "Sudah dihitung"
              : claiming
                ? "Mencatat poin..."
                : "Sudah kubuang"}
          </button>
          <p aria-live="polite" className="mt-2 text-center text-xs leading-5">
            {claimed
              ? "Foto ini sudah mendapat poin hari ini."
              : remaining === 0
                ? "Kuota hari ini habis. Sampai besok, pejuang bumi!"
                : `+10 poin setelah dibuang dengan benar · Sisa kuota: ${remaining}/10 hari ini`}
          </p>
          <p className="mt-1 text-center text-xs leading-5">
            Satu foto dihitung sekali per hari. Reset pukul 00.00 waktu
            perangkat.
          </p>
          {storageWarning && (
            <p role="status" className="mt-2 text-sm text-[#91432f]">
              {storageWarning}
            </p>
          )}
        </div>
      )}
      <button
        onClick={() => {
          onClose();
          setTimeout(() => inputRef.current?.click(), 0);
        }}
        className={`${buttonClass} mt-5 w-full bg-[#4b5320] text-white`}
      >
        <Icon name="camera" className="!h-4 !w-4" />
        Coba Foto Lain
      </button>
    </>
  );
}
