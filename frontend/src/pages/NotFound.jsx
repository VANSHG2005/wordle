import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Button from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <Compass size={48} className="mb-4 text-ink/30" />
      <h1 className="font-display text-4xl font-bold text-ink">404</h1>
      <p className="mt-2 text-ink/60">This page doesn't exist - maybe it was never in the word list.</p>
      <Button as={Link} to="/" className="mt-6">
        Back home
      </Button>
    </div>
  );
}
