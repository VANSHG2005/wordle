import Tile from './Tile.jsx';

/**
 * Renders the full guess grid: completed guesses, the in-progress guess
 * row, and remaining empty rows, sized to the active game's word length.
 */
export default function GameBoard({ guesses, currentGuess, wordLength, maxAttempts, shakeRow }) {
  const rows = [];

  for (let i = 0; i < maxAttempts; i++) {
    if (i < guesses.length) {
      rows.push(
        <div key={i} className="flex justify-center gap-[min(0.8vh,1.2vw)]">
          {guesses[i].result.map((tile, j) => (
            <Tile key={j} letter={tile.letter} status={tile.status} delay={j * 0.12} />
          ))}
        </div>
      );
    } else if (i === guesses.length) {
      const letters = currentGuess.split('');
      rows.push(
        <div key={i} className="flex justify-center gap-[min(0.8vh,1.2vw)]">
          {Array.from({ length: wordLength }).map((_, j) => (
            <Tile key={j} letter={letters[j] || ''} status={letters[j] ? 'filled' : 'empty'} shake={shakeRow} />
          ))}
        </div>
      );
    } else {
      rows.push(
        <div key={i} className="flex justify-center gap-[min(0.8vh,1.2vw)]">
          {Array.from({ length: wordLength }).map((_, j) => (
            <Tile key={j} status="empty" />
          ))}
        </div>
      );
    }
  }

  return <div className="flex flex-col gap-[0.6vh]">{rows}</div>;
}
