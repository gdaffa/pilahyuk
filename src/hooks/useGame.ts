import { useEffect, useRef, useState } from "react";
import {
  applyClaim,
  readGame,
  writeGame,
  type ClaimOutcome,
  type GameRecord,
} from "../domain/game";
import { type WasteKind } from "../domain/pilahYuk";

export function useGame() {
  const [game, setGame] = useState<GameRecord>(() => readGame());
  const gameRef = useRef(game);

  useEffect(() => {
    function sync() {
      const next = readGame();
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
    const { record, outcome } = applyClaim(gameRef.current, kind);
    writeGame(record);
    gameRef.current = record;
    setGame(record);
    return outcome;
  }

  return { game, recordClaim };
}
