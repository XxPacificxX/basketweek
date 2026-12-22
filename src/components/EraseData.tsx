import { useState } from 'preact/hooks';
import { eraseAll } from '../lib/store';

export default function EraseData() {
  const [step, setStep] = useState<'start' | 'confirm' | 'done'>('start');
  if (step === 'done') return <p role="status">Everything Basketweek saved in this browser has been erased.</p>;
  if (step === 'start') return <button onClick={() => setStep('confirm')}>Erase my data</button>;
  return (
    <div class="buttons">
      <span>Erase your plan, list, favorites and prices? This cannot be undone.</span>
      <button
        onClick={() => {
          eraseAll();
          setStep('done');
        }}
      >
        Erase everything
      </button>
      <button onClick={() => setStep('start')}>Cancel</button>
    </div>
  );
}
