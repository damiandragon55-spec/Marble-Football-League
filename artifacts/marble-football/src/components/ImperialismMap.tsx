import type { ImperialismState } from "@/game/imperialism";
import type { TeamDef } from "@/game/constants";

interface ImperialismMapProps {
  state: ImperialismState;
  teams: TeamDef[];
  onNextTurn: () => void;
  onStartMatch: () => void;
  onNewGame: () => void;
  onBackToMenu: () => void;
}

const DIR_ARROWS: Record<string, string> = {
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
};

export default function ImperialismMap({
  state,
  teams,
  onNextTurn,
  onStartMatch,
  onNewGame,
  onBackToMenu,
}: ImperialismMapProps) {
  const { grid, gridWidth, gridHeight } = state;

  const cellSize = Math.min(56, Math.floor(500 / gridWidth));

  const attackerCells = state.currentAttacker !== null
    ? getCellsForTeam(grid, state.currentAttacker)
    : new Set<string>();

  const defenderCells = state.currentDefender !== null
    ? getCellsForTeam(grid, state.currentDefender)
    : new Set<string>();

  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      {state.isComplete && state.champion !== null ? (
        <div className="text-center mb-6">
          <div className="text-3xl font-bold mb-2">
            {teams[state.champion].flag && (
              <span className="mr-2">{teams[state.champion].flag}</span>
            )}
            <span style={{ color: teams[state.champion].fill }}>
              {teams[state.champion].name}
            </span>{" "}
            <span className="text-white">conquers all!</span>
          </div>
          <p className="text-gray-400 text-sm mb-4">
            Total conquests: {state.turnLog.length} battles
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={onNewGame}
              className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors"
            >
              New Game
            </button>
            <button
              onClick={onBackToMenu}
              className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-colors"
            >
              Main Menu
            </button>
          </div>
        </div>
      ) : (
        <>
          {state.currentAttacker !== null && state.currentDefender !== null ? (
            <div className="text-center mb-4">
              <div className="text-lg text-gray-300 mb-1">
                <span className="font-bold" style={{ color: teams[state.currentAttacker].fill }}>
                  {teams[state.currentAttacker].name}
                </span>
                <span className="mx-2 text-2xl">{DIR_ARROWS[state.attackDirection!]}</span>
                <span className="text-gray-400">attacks</span>
                <span className="mx-2 font-bold" style={{ color: teams[state.currentDefender].fill }}>
                  {teams[state.currentDefender].name}
                </span>
                <span className="text-xs text-yellow-400 ml-1">(H)</span>
              </div>
              <button
                onClick={onStartMatch}
                className="mt-2 px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-lg transition-colors shadow-lg"
              >
                Play Match
              </button>
            </div>
          ) : (
            <div className="text-center mb-4">
              <p className="text-gray-400 text-sm mb-2">
                {state.aliveTeams.length} teams remaining
              </p>
              <button
                onClick={onNextTurn}
                className="px-8 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl text-lg transition-colors shadow-lg"
              >
                Next Turn
              </button>
            </div>
          )}
        </>
      )}

      <div
        className="mx-auto border border-gray-700 rounded-lg overflow-hidden"
        style={{ width: cellSize * gridWidth + 2 }}
      >
        {Array.from({ length: gridHeight }, (_, y) => (
          <div key={y} className="flex">
            {Array.from({ length: gridWidth }, (_, x) => {
              const teamIdx = grid[y][x];
              const team = teams[teamIdx];
              const key = `${x},${y}`;
              const isAttacker = attackerCells.has(key);
              const isDefender = defenderCells.has(key);

              const borderTop = y > 0 && grid[y - 1][x] !== teamIdx;
              const borderBottom = y < gridHeight - 1 && grid[y + 1][x] !== teamIdx;
              const borderLeft = x > 0 && grid[y][x - 1] !== teamIdx;
              const borderRight = x < gridWidth - 1 && grid[y][x + 1] !== teamIdx;

              return (
                <div
                  key={x}
                  className="relative flex items-center justify-center"
                  style={{
                    width: cellSize,
                    height: cellSize,
                    backgroundColor: team.fill,
                    opacity: isAttacker || isDefender ? 1 : 0.75,
                    borderTop: borderTop ? `2px solid ${team.stroke}` : "none",
                    borderBottom: borderBottom ? `2px solid ${team.stroke}` : "none",
                    borderLeft: borderLeft ? `2px solid ${team.stroke}` : "none",
                    borderRight: borderRight ? `2px solid ${team.stroke}` : "none",
                    boxShadow: isAttacker
                      ? "inset 0 0 12px rgba(255,255,255,0.5)"
                      : isDefender
                      ? "inset 0 0 12px rgba(255,0,0,0.5)"
                      : "none",
                  }}
                >
                  {team.flag ? (
                    <span style={{ fontSize: cellSize * 0.4 }}>{team.flag}</span>
                  ) : team.label ? (
                    <span
                      className="font-bold"
                      style={{
                        fontSize: Math.max(8, cellSize * 0.22),
                        color: team.stroke,
                        textShadow: "0 0 2px rgba(0,0,0,0.5)",
                      }}
                    >
                      {team.label}
                    </span>
                  ) : (
                    <span
                      className="font-bold"
                      style={{
                        fontSize: Math.max(7, cellSize * 0.18),
                        color: team.stroke,
                        textShadow: "0 0 2px rgba(0,0,0,0.5)",
                      }}
                    >
                      {team.name.slice(0, 3).toUpperCase()}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {state.turnLog.length > 0 && (
        <div className="mt-4 max-h-40 overflow-y-auto">
          <h3 className="text-xs font-bold text-gray-500 uppercase mb-1">Battle Log</h3>
          <div className="space-y-0.5">
            {[...state.turnLog].reverse().map((entry, i) => (
              <div key={i} className="text-xs text-gray-400">
                <span className="font-semibold" style={{ color: teams[entry.attacker].fill }}>
                  {teams[entry.attacker].name}
                </span>
                {" "}{DIR_ARROWS[entry.direction]}{" "}
                <span className="font-semibold" style={{ color: teams[entry.defender].fill }}>
                  {teams[entry.defender].name}
                </span>
                {" → "}
                <span className="font-bold" style={{ color: teams[entry.winner].fill }}>
                  {teams[entry.winner].name}
                </span>
                {" wins"}
              </div>
            ))}
          </div>
        </div>
      )}

      {!state.isComplete && (
        <div className="text-center mt-3">
          <button
            onClick={onBackToMenu}
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors underline"
          >
            Back to Menu
          </button>
        </div>
      )}
    </div>
  );
}

function getCellsForTeam(grid: number[][], team: number): Set<string> {
  const set = new Set<string>();
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === team) set.add(`${x},${y}`);
    }
  }
  return set;
}
