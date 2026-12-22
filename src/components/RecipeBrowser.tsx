import { useState } from 'preact/hooks';
import { DIETS, RECIPES, SLOTS, fits, matches } from '../lib/recipes';
import { useStore } from '../lib/store';
import { Check, Plate } from './ui';

export default function RecipeBrowser() {
  const { favorites, avoid } = useStore();
  const [query, setQuery] = useState('');
  const [slot, setSlot] = useState('');
  const [diet, setDiet] = useState(0);
  const [quick, setQuick] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hideAvoided, setHideAvoided] = useState(true);
  const list = RECIPES.filter(
    (r) =>
      matches(r, query) &&
      (slot === '' || r.slot === Number(slot)) &&
      fits(r, { diet, avoid: hideAvoided ? avoid : [] }) &&
      (!quick || r.minutes <= 20) &&
      (!saved || favorites[r.id]),
  );
  return (
    <>
      <div class="filters">
        <input
          type="search"
          aria-label="Search recipes"
          placeholder="Search meals or ingredients"
          value={query}
          onInput={(e) => setQuery(e.currentTarget.value)}
        />
        <select aria-label="Meal type" value={slot} onChange={(e) => setSlot(e.currentTarget.value)}>
          <option value="">All meals</option>
          {SLOTS.map((name, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
        <select aria-label="Diet" value={diet} onChange={(e) => setDiet(Number(e.currentTarget.value))}>
          {DIETS.map((name, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
        <Check label="20 minutes or less" checked={quick} onChange={setQuick} />
        <Check label="Favorites" checked={saved} onChange={setSaved} />
        {avoid.length > 0 && (
          <Check label={`Leave out ${avoid.join(', ')}`} checked={hideAvoided} onChange={setHideAvoided} />
        )}
      </div>
      <p class="muted" role="status">
        {list.length} {list.length === 1 ? 'recipe' : 'recipes'}
      </p>
      <div class="cards">
        {list.map((r) => (
          <a class="card" key={r.id} href={`/recipes/${r.id}`}>
            <Plate recipe={r} />
            <b>{r.name}</b>
            <small>
              {SLOTS[r.slot]} · {r.kcal} cal · {r.minutes} min{favorites[r.id] && ' · Favorite'}
            </small>
          </a>
        ))}
      </div>
      {!list.length && <p>No recipes match. Try another word or meal type.</p>}
    </>
  );
}
