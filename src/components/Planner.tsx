import { useEffect, useState } from 'preact/hooks';
import { amount, money, number } from '../lib/format';
import {
  LOW_CALORIES,
  MAX_CALORIES,
  MIN_CALORIES,
  PORTIONS,
  averageCalories,
  dayCalories,
  emptyWeek,
  mealCalories,
  suggestAnother,
  suggestWeek,
} from '../lib/planner';
import { ALLERGENS, DAYS, DIETS, RECIPES, RECIPE_BY_ID, SLOTS, allergenText, fits, matches } from '../lib/recipes';
import { estimatedTotal } from '../lib/shopping';
import { update, useStore } from '../lib/store';
import { INGREDIENTS } from '../data/ingredients';
import type { State } from '../lib/types';
import { Check, Dialog, Plate, useToast } from './ui';

type Open = { kind: 'meal' | 'pick'; day: number; slot: number } | null;

export default function Planner() {
  const state = useStore();
  const [open, setOpen] = useState<Open>(null);
  const [calories, setCalories] = useState(String(state.calories));
  const [toast, say] = useToast();
  useEffect(() => setCalories(String(state.calories)), [state.calories]);

  const average = averageCalories(state.week);
  const total = estimatedTotal(state);
  const today = (new Date().getDay() + 6) % 7;
  const misfits = state.week.flat().filter((meal) => meal && !fits(RECIPE_BY_ID[meal.id], state)).length;
  const change = (text: string, edit: (draft: State) => void) => {
    update(edit);
    say({ text, canUndo: true });
  };

  const suggest = (event: Event) => {
    event.preventDefault();
    change('New week suggested', (draft) => {
      draft.calories = Number(calories);
      draft.week = suggestWeek(draft);
      draft.inCart = {};
    });
  };

  return (
    <>
      <section class="band settings">
        <form class="wrap" onSubmit={suggest}>
          <h1>Plan your week</h1>
          <div class="fields">
            <label>
              Calories a day, each
              <input
                id="calories"
                type="number"
                inputMode="numeric"
                required
                min={MIN_CALORIES}
                max={MAX_CALORIES}
                step={50}
                value={calories}
                onInput={(e) => setCalories(e.currentTarget.value)}
              />
            </label>
            <label>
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
            <label>
              Food
              <select
                id="diet"
                value={state.diet}
                onChange={(e) => {
                  const n = Number(e.currentTarget.value);
                  update((d) => void (d.diet = n));
                }}
              >
                {DIETS.map((name, i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <button class="main">Suggest my week</button>
            <Check
              label="Keep grocery cost down"
              checked={state.lowCost}
              onChange={(on) => update((d) => void (d.lowCost = on))}
            />
          </div>
          <details>
            <summary>Foods to avoid{state.avoid.length > 0 && `: ${state.avoid.join(', ')}`}</summary>
            <div class="checks">
              {ALLERGENS.map((name) => (
                <Check
                  key={name}
                  label={name[0].toUpperCase() + name.slice(1)}
                  checked={state.avoid.includes(name)}
                  onChange={(on) =>
                    update((d) => void (d.avoid = ALLERGENS.filter((a) => (a === name ? on : d.avoid.includes(a)))))
                  }
                />
              ))}
            </div>
            <p>This leaves out recipes that list these ingredients. It cannot rule out traces, so check every label.</p>
          </details>
          {Number(calories) < LOW_CALORIES && Number(calories) >= MIN_CALORIES && (
            <p class="strong">
              Targets below 1,500 are low for many adults. Talk to a doctor or dietitian before following one.
            </p>
          )}
          <p>
            Calorie plans are for adults 18 and over. They are not suitable in pregnancy or for anyone with an eating
            disorder. <a href="/about">How the numbers work</a>
          </p>
        </form>
      </section>

      <section class="wrap page">
        <div class="title-row">
          <div>
            <h2>{average ? `Your week averages ${number(average)} calories a day` : 'Your week is empty'}</h2>
            <p>
              {average
                ? `Estimated groceries: ${money(total)} for the week, or ${money(total / state.people / 7)} a person a day.`
                : 'Suggest a week above, or add meals one at a time.'}
            </p>
            {misfits > 0 && (
              <p class="strong">
                {misfits === 1 ? '1 planned meal does' : `${misfits} planned meals do`} not fit your food settings.
                Suggest a new week to replace {misfits === 1 ? 'it' : 'them'}.
              </p>
            )}
          </div>
          {average > 0 && (
            <div class="buttons">
              <a class="button" href="/shopping">
                See shopping list
              </a>
              <button onClick={() => change('Week cleared', (d) => void (d.week = emptyWeek()))}>Clear week</button>
            </div>
          )}
        </div>

        {state.week.map((day, d) => {
          const eaten = dayCalories(day);
          return (
            <div class="day" key={DAYS[d]}>
              <div>
                <h3>
                  {DAYS[d]} {d === today && <span class="today">Today</span>}
                </h3>
                <div class="bar">
                  <i style={{ width: `${Math.min(100, (eaten / state.calories) * 100)}%` }} />
                </div>
                <p class="muted">
                  {number(eaten)} of {number(state.calories)} calories
                </p>
              </div>
              <div class="meals">
                {day.map((meal, s) =>
                  meal ? (
                    <button class="tile" key={s} onClick={() => setOpen({ kind: 'meal', day: d, slot: s })}>
                      <Plate recipe={RECIPE_BY_ID[meal.id]} />
                      <span>
                        {RECIPE_BY_ID[meal.id].name}
                        <small>
                          {[
                            `${number(mealCalories(meal))} cal`,
                            meal.portion !== 1 && `${meal.portion}× portion`,
                            meal.kept && 'Kept',
                            !fits(RECIPE_BY_ID[meal.id], state) && 'Does not fit',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </small>
                      </span>
                    </button>
                  ) : (
                    <button class="tile empty" key={s} onClick={() => setOpen({ kind: 'pick', day: d, slot: s })}>
                      Add {SLOTS[s].toLowerCase()}
                    </button>
                  ),
                )}
              </div>
            </div>
          );
        })}
      </section>

      {open?.kind === 'meal' && state.week[open.day][open.slot] && (
        <MealDialog
          key="meal"
          state={state}
          {...open}
          onClose={() => setOpen(null)}
          onPick={() => setOpen({ ...open, kind: 'pick' })}
          onAnother={() => {
            const next = suggestAnother(state, open.day, open.slot);
            setOpen(null);
            if (!next) return say({ text: 'No other recipe fits your settings' });
            change(`Swapped for ${RECIPE_BY_ID[next.id].name}`, (d) => void (d.week[open.day][open.slot] = next));
          }}
          onRemove={() => {
            setOpen(null);
            change('Meal removed', (d) => void (d.week[open.day][open.slot] = null));
          }}
        />
      )}
      {open?.kind === 'pick' && (
        <PickDialog
          key="pick"
          state={state}
          {...open}
          onClose={() => setOpen(null)}
          onChoose={(id) => {
            const portion = state.week[open.day].find(Boolean)?.portion ?? 1;
            setOpen(null);
            change(`${RECIPE_BY_ID[id].name} added`, (d) => void (d.week[open.day][open.slot] = { id, portion }));
          }}
        />
      )}
      {toast}
    </>
  );
}

interface MealProps {
  state: State;
  day: number;
  slot: number;
  onClose: () => void;
  onPick: () => void;
  onAnother: () => void;
  onRemove: () => void;
}

function MealDialog({ state, day, slot, onClose, onPick, onAnother, onRemove }: MealProps) {
  const meal = state.week[day][slot]!;
  const recipe = RECIPE_BY_ID[meal.id];
  return (
    <Dialog label={recipe.name} onClose={onClose}>
      <div class="dialog-head">
        <Plate recipe={recipe} />
        <div>
          <h2>{recipe.name}</h2>
          <p class="muted">
            {DAYS[day]} {SLOTS[slot].toLowerCase()} · {number(mealCalories(meal))} calories a person · {recipe.minutes}{' '}
            min
          </p>
        </div>
      </div>
      <div class="buttons">
        <label class="field">
          Portion
          <select
            id="portion"
            value={meal.portion}
            onChange={(e) => {
              const p = Number(e.currentTarget.value);
              update((d) => void (d.week[day][slot]!.portion = p));
            }}
          >
            {PORTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <button onClick={onAnother}>Suggest another</button>
        <button onClick={onPick}>Choose another</button>
        <button aria-pressed={!!meal.kept} onClick={() => update((d) => void (d.week[day][slot]!.kept = !meal.kept))}>
          {meal.kept ? 'Stop keeping' : 'Keep when I re-plan'}
        </button>
        <button onClick={onRemove}>Remove</button>
      </div>
      <h3>Ingredients for {state.people}</h3>
      <ul class="ingredients">
        {Object.entries(recipe.ingredients).map(([key, value]) => (
          <li key={key}>
            <span>{INGREDIENTS[key].name}</span>
            <span>{amount(key, value * meal.portion * state.people)}</span>
          </li>
        ))}
      </ul>
      <h3>Method</h3>
      <ol>
        {recipe.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p>{allergenText(recipe)} Brands vary, so always check the labels.</p>
      <div class="buttons">
        <a class="button" href={`/recipes/${recipe.id}`}>
          Open recipe page
        </a>
        <form method="dialog">
          <button>Close</button>
        </form>
      </div>
    </Dialog>
  );
}

function PickDialog({
  state,
  day,
  slot,
  onClose,
  onChoose,
}: {
  state: State;
  day: number;
  slot: number;
  onClose: () => void;
  onChoose: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const options = RECIPES.filter((r) => r.slot === slot && fits(r, state) && matches(r, query)).sort(
    (a, b) => Number(!!state.favorites[b.id]) - Number(!!state.favorites[a.id]),
  );
  return (
    <Dialog label={`Choose ${SLOTS[slot].toLowerCase()}`} onClose={onClose}>
      <div class="dialog-head">
        <h2>
          {SLOTS[slot]} for {DAYS[day]}
        </h2>
        <form method="dialog">
          <button>Close</button>
        </form>
      </div>
      <input
        type="search"
        aria-label="Search meals"
        placeholder="Search"
        value={query}
        onInput={(e) => setQuery(e.currentTarget.value)}
      />
      <div class="picks">
        {options.map((r) => (
          <button class="tile" key={r.id} onClick={() => onChoose(r.id)}>
            <Plate recipe={r} />
            <span>
              {r.name}
              <small>
                {r.kcal} cal · {r.minutes} min{state.favorites[r.id] && ' · Favorite'}
              </small>
            </span>
          </button>
        ))}
        {!options.length && <p>No meals match. Try another word, or change your food settings.</p>}
      </div>
    </Dialog>
  );
}
