import { useEffect, useRef, useState } from "react";
import {
  applyClaim,
  readGame,
  resetDailyGame,
  writeGame,
  type ClaimOutcome,
  type GameRecord,
} from "../domain/game";
import { type WasteKind } from "../domain/pilahYuk";

export function useGame() {
  const [game, setGame] = useState<GameRecord>(() => readGame());
  const gameRef = useRef(game);
  const hasUnsavedGame = useRef(false);

  useEffect(() => {
    function sync() {
      const next = hasUnsavedGame.current
        ? resetDailyGame(gameRef.current)
        : readGame();
      gameRef.current = next;
      setGame(next);
    }
    sync();
    const timer = window.setInterval(sync, 60000);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  /** Dipanggil saat poin berhasil diberikan. Mengembalikan bonus dan hadiah. */
  function recordClaim(kind: WasteKind): ClaimOutcome {
    const current = hasUnsavedGame.current ? gameRef.current : readGame();
    const { record, outcome } = applyClaim(current, kind);
    hasUnsavedGame.current = !writeGame(record);
    gameRef.current = record;
    setGame(record);
    return outcome;
  }

  return { game, recordClaim };
}
