import { Lightbulb } from 'lucide-react';
import Button from '../ui/Button.jsx';

export default function HintButton({ onHint, hintsUsed, disabled }) {
  return (
    <Button variant="outline" size="sm" onClick={onHint} disabled={disabled}>
      <Lightbulb size={16} /> Hint {hintsUsed > 0 && `(${hintsUsed} used)`}
    </Button>
  );
}
