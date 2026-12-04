import { useEffect, useRef, useState } from "react";
import {
  categories,
  classifyImage,
  loadModel,
  type ClassifierState,
  type ModelState,
  type Scores,
} from "../domain/pilahYuk";
import { useGame } from "./useGame";
import { usePoints } from "./usePoints";

export function usePilahYuk() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [state, setState] = useState<ClassifierState>("empty");
  const [error, setError] = useState("");
  const [modelState, setModelState] = useState<ModelState>("loading");
  const [modelError, setModelError] = useState("");
  const [modelAttempt, setModelAttempt] = useState(0);
  const [scores, setScores] = useState<Scores | null>(null);
  const [modal, setModal] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    setModelState("loading");
    setModelError("");
    loadModel()
      .then(() => {
        if (active) setModelState("ready");
      })
      .catch(() => {
        if (!active) return;
        setModelState("error");
        setModelError(
          "Model gagal dimuat. Periksa koneksi internet atau ketersediaan berkas model, lalu coba lagi.",
        );
      });
    return () => {
      active = false;
    };
  }, [modelAttempt]);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function chooseFile(next?: File) {
    if (!next) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(next.type) ||
      next.size > 10 * 1024 * 1024
    ) {
      setError(
        "Ups, pilih gambar JPG, PNG, atau WEBP berukuran maksimal 10 MB, ya.",
      );
      setState("error");
      return;
    }
    setFile(next);
    setState("empty");
    setScores(null);
    setError("");
    pointsState.resetClaim();
  }

  async function classify() {
    if (!file || modelState !== "ready" || state === "loading") return;
    setState("loading");
    setScores(null);
    setError("");
    try {
      const result = await classifyImage(file);
      setScores(result);
      setState("ready");
      pointsState.setCelebrating(false);
      setModal(true);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Ada kendala. Coba lagi, yuk!",
      );
      setState("error");
    }
  }

  const ranked = scores
    ? [...categories].sort((a, b) => scores[b.key] - scores[a.key])
    : [];
  const winner = ranked[0];
  const confidence = scores && winner ? scores[winner.key] : 0;
  const { game, recordClaim } = useGame();
  const pointsState = usePoints(file, confidence, winner?.key, recordClaim);

  return {
    file,
    preview,
    setPreview,
    state,
    setState,
    error,
    setError,
    modelState,
    modelError,
    retryModel: () => setModelAttempt((attempt) => attempt + 1),
    scores,
    modal,
    setModal,
    ...pointsState,
    game,
    chooseFile,
    classify,
    inputRef,
    cameraRef,
    winner,
    confidence,
  };
}
