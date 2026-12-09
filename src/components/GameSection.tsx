import { usePilahYukContext } from "../context/PilahYukContext";
import {
  badges,
  dummyLeaderboard,
  missionProgress,
  missionsForDay,
  visibleStreak,
} from "../domain/game";
import { Icon, SectionHeading } from "./PilahYukUi";

export function GameSection() {
  const { game, points, level } = usePilahYukContext();
  const missions = missionsForDay(game.day);
  const streak = visibleStreak(game);
  const doneCount = missions.filter((mission) =>
    game.done.includes(mission.id),
  ).length;

  const board = [...dummyLeaderboard, { name: "Kamu", points: points.total }]
    .sort((a, b) => b.points - a.points)
    .slice(0, 6);

  return (
    <section id="misi" className="bg-[#faf8f0] px-4 py-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="MISI HARIAN PIPI"
          title="Selesaikan misi, kumpulkan bonus poin."
          subtitle="Setiap hari ada tiga misi baru. Foto, klasifikasikan, lalu tekan “Sudah kubuang”."
        />

        <div className="mt-8 grid gap-5 md:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl border border-[#cbd2ba] bg-[#fffdf7] p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-serif text-xl font-semibold">
                Misi hari ini
              </h3>
              <span className="rounded-full bg-[#edf0e3] px-3 py-1 text-xs font-bold">
                {doneCount}/{missions.length} selesai
              </span>
            </div>
            <ul className="mt-4 space-y-3">
              {missions.map((mission) => {
                const value = missionProgress(mission, game);
                const done = game.done.includes(mission.id);
                return (
                  <li
                    key={mission.id}
                    className={`rounded-xl border p-4 ${done ? "border-[#8a9770] bg-[#e5ead7]" : "border-[#dce1cf] bg-white"}`}
                  >
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 font-bold">
                        {done && <Icon name="check" className="!h-4 !w-4" />}
                        {mission.title}
                      </span>
                      <span className="shrink-0 text-xs font-bold text-[#69764b]">
                        +{mission.reward} poin
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div
                        role="progressbar"
                        aria-label={mission.title}
                        aria-valuemin={0}
                        aria-valuemax={mission.target}
                        aria-valuenow={value}
                        className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#ebece1]"
                      >
                        <div
                          className="h-full rounded-full bg-[#6b7a3a] transition-all"
                          style={{
                            width: `${(value / mission.target) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs tabular-nums">
                        {value}/{mission.target}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs leading-5 text-[#626651]">
              Misi dihitung saat kamu menekan “Sudah kubuang”. Bonus poin
              ditambahkan otomatis. Misi berganti pukul 00.00 waktu perangkat.
            </p>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border border-[#cbd2ba] bg-[#fffdf7] p-5 sm:p-7">
              <h3 className="font-serif text-xl font-semibold">
                Streak harian
              </h3>
              <p className="mt-2 flex items-baseline gap-2">
                <span className="font-serif text-5xl font-semibold">
                  {streak}
                </span>
                <span className="text-sm">hari berturut-turut</span>
              </p>
              <p className="mt-1 text-xs text-[#626651]">
                {streak > 0
                  ? `Level kamu: ${level.name}. Jaga terus, ya!`
                  : "Pilah satu sampah hari ini untuk memulai streak."}
              </p>
            </div>

            <div className="rounded-2xl border border-[#cbd2ba] bg-[#fffdf7] p-5 sm:p-7">
              <h3 className="font-serif text-xl font-semibold">
                Papan peringkat
              </h3>
              <ol className="mt-3 space-y-2 text-sm">
                {board.map((row, index) => (
                  <li
                    key={row.name}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 ${row.name === "Kamu" ? "bg-[#e5ead7] font-bold" : "bg-white"}`}
                  >
                    <span>
                      {index + 1}. {row.name}
                    </span>
                    <span className="tabular-nums">
                      {row.points.toLocaleString("id-ID")} poin
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs text-[#626651]">
                Data pemain lain adalah contoh (dummy) untuk prototype.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-[#cbd2ba] bg-[#fffdf7] p-5 sm:p-7">
          <h3 className="font-serif text-xl font-semibold">Koleksi badge</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((badge) => {
              const owned = game.badges.includes(badge.id);
              return (
                <li
                  key={badge.id}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${owned ? "border-[#8a9770] bg-[#e5ead7]" : "border-[#dce1cf] bg-white opacity-60"}`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white">
                    <Icon
                      name={owned ? badge.icon : "bin"}
                      className="!h-5 !w-5"
                    />
                  </span>
                  <span>
                    <strong className="block">{badge.title}</strong>
                    <span className="text-xs leading-5 text-[#626651]">
                      {owned
                        ? badge.description
                        : `Terkunci: ${badge.description}`}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
