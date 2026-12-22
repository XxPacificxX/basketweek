import { useState } from 'preact/hooks';
import { INGREDIENTS } from '../data/ingredients';
import { amount } from '../lib/format';
import { DAYS, RECIPE_BY_ID } from '../lib/recipes';
import { update, useStore } from '../lib/store';
import { useToast } from './ui';

export default function RecipeActions({ id }: { id: string }) {
  const state = useStore();
  const recipe = RECIPE_BY_ID[id];
  const [day, setDay] = useState(0);
  const [toast, say] = useToast();
  const saved = !!state.favorites[id];
  return (
    <>
      <div class="buttons">
        <label class="field">
          Add to
          <select id="day" value={day} onChange={(e) => setDay(Number(e.currentTarget.value))}>
            {DAYS.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button
          class="main"
          onClick={() => {
            update((d) => void (d.week[day][recipe.slot] = { id, portion: 1 }));
            say({ text: `Added to ${DAYS[day]}`, canUndo: true });
          }}
        >
          Add to week
        </button>
        <button aria-pressed={saved} onClick={() => update((d) => void (d.favorites[id] = !saved))}>
          {saved ? 'Remove favorite' : 'Save as favorite'}
        </button>
      </div>
      <div class="title-row">
        <h2>Ingredients</h2>
        <label class="field">
          People
          <select
            id="people"
            value={state.people}
            onChange={(e) => {
              const n = Number(e.currentTarget.value);
              update((d) => void (d.people = n));
            }}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ul class="ingredients">
        {Object.entries(recipe.ingredients).map(([key, value]) => (
          <li key={key}>
            <span>{INGREDIENTS[key].name}</span>
            <span>{amount(key, value * state.people)}</span>
          </li>
        ))}
      </ul>
      {toast}
    </>
  );
}
