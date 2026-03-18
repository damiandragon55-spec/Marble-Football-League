import type { TeamMode } from "@/game/constants";

interface ModeSelectProps {
  onSelect: (mode: TeamMode) => void;
}

const modes: { mode: TeamMode; title: string; desc: string; icon: string }[] = [
  {
    mode: "marbles",
    title: "Coloured Marbles",
    desc: "16 vibrant marble colours battle it out",
    icon: "🔴🔵🟢🟡",
  },
  {
    mode: "countries",
    title: "Country Flags",
    desc: "16 national teams compete for glory",
    icon: "🇧🇷🇩🇪🇫🇷🇪🇸",
  },
  {
    mode: "champions",
    title: "Champions League",
    desc: "16 UEFA club teams fight for the cup",
    icon: "⚽🏆🥅⭐",
  },
];

export default function ModeSelect({ onSelect }: ModeSelectProps) {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center px-4">
      <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent mb-2">
        Marble Football
      </h1>
      <p className="text-gray-400 mb-10 text-lg">Choose your tournament mode</p>

      <div className="grid gap-4 w-full max-w-md">
        {modes.map(({ mode, title, desc, icon }) => (
          <button
            key={mode}
            onClick={() => onSelect(mode)}
            className="group flex items-center gap-4 p-5 rounded-xl bg-gray-800/70 border border-gray-700/60 hover:border-emerald-500/60 hover:bg-gray-800 transition-all text-left"
          >
            <div className="text-2xl flex-shrink-0 w-16 text-center leading-tight">{icon}</div>
            <div>
              <div className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                {title}
              </div>
              <div className="text-sm text-gray-400">{desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
