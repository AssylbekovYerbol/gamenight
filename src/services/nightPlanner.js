/**
 * Business logic of the custom feature "Plan the night".
 * Takes a night and its ordered games and simulates how the evening would go.
 * Pure function – no React, no network – so it is easy to test and explain.
 */
const BREAK_MIN = 10;
const MARATHON_MIN = 300;

export const isUpcoming = (night) => new Date(night.date).getTime() >= Date.now();

/** @returns {import('./models').SimulationResult} */
export function simulateNight(night, games) {
  const players = Number(night.players);
  const warnings = [];
  const agenda = [];
  let score = 100;
  let cursor = new Date(night.date).getTime();
  let elapsed = 0;

  games.forEach((game, index) => {
    const fits = players >= game.minPlayers && players <= game.maxPlayers;
    const minutes = game.playTime + 5 + game.complexity * 3; // play time + setup/rules explanation
    if (!fits) {
      score -= 20;
      warnings.push(`${game.title} needs ${game.minPlayers}–${game.maxPlayers} players, but ${players} are coming.`);
    }
    if (game.complexity >= 4 && elapsed >= 180) {
      score -= 10;
      warnings.push(`${game.title} is a heavy game scheduled after ${Math.round(elapsed / 60)}h of play. Move it earlier.`);
    }
    agenda.push({ gameId: game.id, title: game.title, start: cursor, end: cursor + minutes * 60000, minutes, fits });
    const gap = index < games.length - 1 ? BREAK_MIN : 0;
    cursor += (minutes + gap) * 60000;
    elapsed += minutes + gap;
  });

  if (elapsed > MARATHON_MIN) {
    score -= 15;
    warnings.push(`The night lasts ${Math.round(elapsed / 60)} hours. Consider dropping a game.`);
  }
  if (games.length >= 3 && new Set(games.map((g) => g.category)).size === 1) {
    score -= 5;
    warnings.push('All games are from the same category. Add some variety.');
  }

  score = Math.max(0, Math.min(100, score));
  const verdict = score >= 85 ? 'Legendary night' : score >= 65 ? 'Solid night' : score >= 40 ? 'Needs tweaks' : 'Risky night';
  return { score, verdict, totalMinutes: elapsed, endsAt: cursor, agenda, warnings, simulatedAt: Date.now() };
}
