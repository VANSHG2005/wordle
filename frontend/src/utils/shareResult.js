const EMOJI = { correct: '\u{1F7E9}', present: '\u{1F7E8}', absent: '\u{2B1B}' };

/**
 * Builds a shareable emoji grid (the classic Wordle-style share block)
 * from a completed game's guesses.
 */
export function buildEmojiGrid({ guesses, mode, wordLength, maxAttempts, status }) {
  const title = mode === 'daily' ? 'Wordly Daily' : `Wordly ${mode}`;
  const scoreLine = status === 'won' ? `${guesses.length}/${maxAttempts}` : `X/${maxAttempts}`;
  const rows = guesses
    .map((g) => g.result.map((tile) => EMOJI[tile.status]).join(''))
    .join('\n');
  return `${title} ${scoreLine}\n\n${rows}`;
}

export async function copyResultToClipboard(gameSummary) {
  const text = buildEmojiGrid(gameSummary);
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
