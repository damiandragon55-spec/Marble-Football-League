import type { TeamMode } from "@/game/constants";

export type GameFormat = "bracket" | "imperialism";

interface ModeSelectProps {
  onSelect: (mode: TeamMode, format: GameFormat) => void;
}

const modes: {
  mode: TeamMode;
  title: string;
  desc: string;
  icon: string;
  formats: GameFormat[];
}[] = [
  {
    mode: "classic",
    title: "Classic",
    desc: "32 uniquely designed marbles with character",
    icon: "🎱♠️⚡🌟",
    formats: ["bracket", "imperialism"],
  },
  {
    mode: "marbles",
    title: "Coloured Marbles",
    desc: "16 vibrant marble colours battle it out",
    icon: "🔴🔵🟢🟡",
    formats: ["bracket", "imperialism"],
  },
  {
    mode: "countries",
    title: "Country Flags",
    desc: "National teams compete for glory",
    icon: "🇧🇷🇩🇪🇫🇷🇪🇸",
    formats: ["bracket", "imperialism"],
  },
  {
    mode: "champions",
    title: "Champions League",
    desc: "16 UEFA club legends fight for the cup",
    icon: "⚽🏆🥅⭐",
    formats: ["bracket", "imperialism"],
  },
];

export default function ModeSelect({ onSelect }: ModeSelectProps) {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center px-4">
      <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent mb-2">
        Marble Football
      </h1>
      <p className="text-gray-400 mb-10 text-lg">Choose your game</p>

      <div className="grid gap-4 w-full max-w-md">
        {modes.map(({ mode, title, desc, icon, formats }) => (
          <div
            key={mode}
            className="rounded-xl bg-gray-800/70 border border-gray-700/60 overflow-hidden"
          >
            <div className="flex items-center gap-4 p-5">
              <div className="text-2xl flex-shrink-0 w-16 text-center leading-tight">
                {icon}
              </div>
              <div>
                <div className="text-lg font-bold text-white">{title}</div>
                <div className="text-sm text-gray-400">{desc}</div>
              </div>
            </div>
            <div className="flex border-t border-gray-700/60">
              {formats.map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => onSelect(mode, fmt)}
                  className="flex-1 py-3 text-sm font-semibold text-gray-300 hover:text-emerald-400 hover:bg-gray-700/50 transition-all border-r border-gray-700/60 last:border-r-0"
                >
                  {fmt === "bracket" ? "🏆 Bracket" : "🗺️ Imperialism"}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
