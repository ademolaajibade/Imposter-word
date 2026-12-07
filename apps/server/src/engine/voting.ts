export type VoteResolution =
  | { kind: 'eliminated'; playerId: string }
  | { kind: 'tied'; candidates: string[] }
  | { kind: 'skipped' };

export function tallyVotes(
  votes: Record<string, string | 'SKIP'>,
  livingPlayerIds: string[],
): Record<string, number> {
  const tally: Record<string, number> = { SKIP: 0 };
  for (const id of livingPlayerIds) tally[id] = 0;

  for (const vote of Object.values(votes)) {
    if (vote in tally) {
      tally[vote]++;
    } else {
      tally['SKIP']++;
    }
  }

  return tally;
}

export function resolveVotes(
  tally: Record<string, number>,
  livingPlayerIds: string[],
): VoteResolution {
  if (livingPlayerIds.length === 0) return { kind: 'skipped' };

  const skipVotes = tally['SKIP'] ?? 0;
  const playerEntries = livingPlayerIds.map((id) => [id, tally[id] ?? 0] as const);
  const maxPlayerVotes = Math.max(...playerEntries.map(([, v]) => v), 0);

  // Skip wins (or no votes cast)
  if (maxPlayerVotes === 0 || skipVotes > maxPlayerVotes) return { kind: 'skipped' };

  // Skip ties with players — skip takes precedence
  if (skipVotes === maxPlayerVotes) return { kind: 'skipped' };

  const topPlayers = playerEntries
    .filter(([, v]) => v === maxPlayerVotes)
    .map(([id]) => id);

  if (topPlayers.length > 1) return { kind: 'tied', candidates: topPlayers };

  return { kind: 'eliminated', playerId: topPlayers[0] };
}
