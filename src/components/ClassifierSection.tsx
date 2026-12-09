import { useState } from "react";
import { usePilahYukContext } from "../context/PilahYukContext";
import { buttonClass, Icon, PIPI, SectionHeading } from "./PilahYukUi";

export function ClassifierSection() {
  const {
    file,
    preview,
    setPreview,
    state,
    setState,
    error,
    setError,
    modelState,
    modelError,
    retryModel,
    chooseFile,
    classify,
    inputRef,
    cameraRef,
    confidence,
    setModal,
  } = usePilahYukContext();
  const [dragging, setDragging] = useState(false);

  return (
    <section id="coba" className="scroll-mt-0 bg-[#edf0e3] px-4 py-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="GILIRAN KAMU SEKARANG"
          title="Satu foto, langkah baik untuk bumi."
          subtitle="Yuk, tunjukkan sampahmu. PIPI siap bantu memilah!"
        />
        <div className="mt-8 grid overflow-hidden rounded-2xl border border-[#cbd2ba] bg-[#fffdf7] md:grid-cols-[1.12fr_1fr]">
          <div className="p-5 sm:p-8 overflow-hidden">
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                if (state !== "loading")
                  chooseFile(event.dataTransfer.files[0]);
              }}
              className={`flex min-h-60 flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center ${dragging ? "border-[#4b5320] bg-[#e2e8ce]" : "border-[#bdc7a8] bg-[#f6f7ee]"}`}
            >
              {file && preview ? (
                <img
                  src={preview}
                  alt="Pratinjau sampah yang dipilih"
                  className="mb-3 h-40 max-w-full rounded-lg object-contain"
                  onError={() => {
                    setPreview("");
                    setState("error");
                    setError("Gambar tidak dapat dibaca. Pilih foto lain, ya.");
                  }}
                />
              ) : (
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#e5ead7]">
                  <Icon name="upload" className="h-7! w-7!" />
                </div>
              )}
              <p className="text-sm font-bold overflow-hidden text-ellipsis w-full">
                {file ? file.name : "Tarik & lepas foto sampahmu di sini"}
              </p>
              <p className="mt-1 text-xs text-[#626651]">
                {file
                  ? "Mau ganti? Pilih gambar lainnya."
                  : "atau pilih dari galeri kamu"}
              </p>
              <button
                disabled={state === "loading"}
                className={`${buttonClass} mt-4 border border-[#8a9770] bg-white`}
                onClick={() => inputRef.current?.click()}
              >
                <Icon name="upload" className="h-4! w-4!" />
                Upload Gambar
              </button>
              <p className="mt-3 text-xs text-[#626651]">
                JPG, PNG, WEBP · Maksimal 10 MB
              </p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              aria-label="Pilih foto sampah"
              onChange={(event) => chooseFile(event.target.files?.[0])}
            />
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              aria-label="Ambil foto sampah"
              onChange={(event) => chooseFile(event.target.files?.[0])}
            />
            <button
              disabled={state === "loading"}
              className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 text-sm font-bold underline underline-offset-4 focus-visible:ring-2"
              onClick={() => cameraRef.current?.click()}
            >
              <Icon name="camera" className="h-4! w-4!" />
              Atau, buka kamera
            </button>
            <div
              className="my-3 flex min-h-11 items-center gap-2 text-sm"
              aria-live="polite"
            >
              <Icon
                name={modelState === "ready" ? "check" : "sparkle"}
                className="h-4! w-4!"
              />
              {modelState === "error" ? (
                <div>
                  <p role="alert" className="text-[#91432f]">
                    {modelError}
                  </p>
                  <button
                    onClick={retryModel}
                    className="min-h-11 font-bold underline focus-visible:ring-2"
                  >
                    Muat Ulang Model
                  </button>
                </div>
              ) : (
                <span>
                  {modelState === "ready"
                    ? "Model siap dipakai"
                    : "Sedang memuat model PIPI..."}
                </span>
              )}
            </div>
            <button
              disabled={
                !file ||
                !preview ||
                modelState !== "ready" ||
                state === "loading"
              }
              onClick={classify}
              className={`${buttonClass} w-full bg-[#4b5320] text-white`}
            >
              <Icon name="sparkle" className="h-5! w-5!" />
              {state === "loading" ? "PIPI lagi mikir..." : "Klasifikasikan"}
              <Icon name="arrow" className="h-4! w-4!" />
            </button>
            <p className="mt-3 text-center text-xs leading-5 text-[#626651]">
              Analisis langsung di browser. Foto tidak dikirim ke server.
            </p>
          </div>
          <div
            className="flex flex-col items-center justify-center border-t border-[#dce1cf] bg-[#f5f3e8] p-8 text-center md:border-l md:border-t-0"
            aria-live="polite"
          >
            <div className="rounded-2xl rounded-bl-none border border-[#d4d6bf] bg-white px-5 py-3 text-sm font-bold">
              {state === "loading"
                ? "PIPI lagi mikir..."
                : state === "error"
                  ? "Ups, ada yang nyangkut!"
                  : state === "ready"
                    ? "Tebakan PIPI sudah siap!"
                    : "Kirim foto sampahmu, yuk!"}
            </div>
            <PIPI
              small
              pose={
                state === "loading"
                  ? "berpikir"
                  : state === "error" || (state === "ready" && confidence < 0.6)
                    ? "bingung"
                    : "senang"
              }
            />
            {state === "error" ? (
              <>
                <p
                  role="alert"
                  className="max-w-xs text-sm leading-6 text-[#91432f]"
                >
                  {error}
                </p>
                <button
                  disabled={modelState !== "ready"}
                  className={`${buttonClass} mt-4 border border-[#8a9770]`}
                  onClick={() => {
                    if (file && preview) classify();
                    else inputRef.current?.click();
                  }}
                >
                  Coba Lagi
                </button>
              </>
            ) : state === "ready" ? (
              <button
                onClick={() => setModal(true)}
                className={`${buttonClass} border border-[#8a9770]`}
              >
                Lihat Hasil
              </button>
            ) : (
              <p className="max-w-57.5 text-sm leading-6 text-[#626651]">
                {state === "loading"
                  ? "Sebentar ya, PIPI sedang menganalisis fotomu. Jangan ke mana-mana!"
                  : "Sampahmu punya tempat yang tepat. Mari kita cari tahu bersama!"}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
