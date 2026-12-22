import { useState } from 'preact/hooks';
import { INGREDIENTS } from '../data/ingredients';
import { amount, money } from '../lib/format';
import { packPrice } from '../lib/planner';
import { AISLES, STORES, shoppingList, type ShoppingItem } from '../lib/shopping';
import { update, useStore } from '../lib/store';
import type { State } from '../lib/types';
import { Check, Dialog, useToast } from './ui';

export default function Shopping() {
  const state = useStore();
  const [pricing, setPricing] = useState<string | null>(null);
  const [store, setStore] = useState('');
  const [extra, setExtra] = useState('');
  const [toast, say] = useToast();

  const items = shoppingList(state);
  const toBuy = items.filter((item) => !state.haveIt[item.key]);
  const total = toBuy.reduce((sum, item) => sum + item.cost, 0);
  const done = toBuy.filter((item) => state.inCart[item.key]).length + state.extras.filter((e) => e.done).length;
  const count = toBuy.length + state.extras.length;
  const text = [...toBuy.map((i) => `${i.name}, ${i.toBuy}`), ...state.extras.map((e) => e.text)].join('\n');

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Shopping list', text });
      else {
        await navigator.clipboard.writeText(text);
        say({ text: 'List copied' });
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError')
        say({ text: 'This browser blocked sharing. Try printing the list instead.' });
    }
  };

  const row = (item: ShoppingItem) => {
    const { key } = item;
    const own = state.prices[key];
    const have = !!state.haveIt[key];
    return (
      <li key={key} class={[state.inCart[key] && 'done', have && 'have'].filter(Boolean).join(' ')}>
        <label>
          <input
            type="checkbox"
            checked={!!state.inCart[key]}
            onChange={(e) => {
              const on = e.currentTarget.checked;
              update((d) => void (d.inCart[key] = on));
            }}
          />
          <span>
            {item.name}, {item.toBuy}
            <small>
              Recipes use {amount(key, item.needed)}
              {own && ` · price you saw${own.store ? ` at ${own.store}` : ''}, ${own.date}`}
            </small>
          </span>
        </label>
        <div class="row-actions">
          {store && (
            <a
              class="quiet"
              href={STORES[store](item.name)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Look up ${item.name} at ${store}`}
            >
              Look up
            </a>
          )}
          <button
            class="quiet price"
            aria-label={`Change price of ${item.name}, now ${money(item.cost)}`}
            onClick={() => setPricing(key)}
          >
            {money(item.cost)}
          </button>
          <button
            class="quiet"
            aria-pressed={have}
            aria-label={`Have ${item.name} already`}
            onClick={() => update((d) => void (d.haveIt[key] = !have))}
          >
            {have ? 'Need it' : 'Have it'}
          </button>
        </div>
      </li>
    );
  };

  return (
    <>
      <div class="shop">
        <div>
          <h1>Shopping list</h1>
          <p class="muted">
            For {state.people} {state.people === 1 ? 'person' : 'people'} for the week. Tap a price to enter one you saw
            in a store.
          </p>
          {count > 0 && (
            <div class="progress">
              <div class="bar">
                <i style={{ width: `${(done / count) * 100}%` }} />
              </div>
              <div class="title-row">
                <span>
                  {done} of {count} in your cart
                </span>
                <Check
                  label="Hide items in the cart"
                  checked={state.hideDone}
                  onChange={(on) => update((d) => void (d.hideDone = on))}
                />
              </div>
            </div>
          )}
          {!items.length && (
            <p class="empty-note">
              Add meals to your week and their ingredients appear here. <a href="/plan">Plan your week</a>
            </p>
          )}
          {AISLES.map((aisle) => {
            const rows = items.filter((i) => i.aisle === aisle && !(state.hideDone && state.inCart[i.key]));
            return (
              rows.length > 0 && (
                <section key={aisle}>
                  <h2>{aisle}</h2>
                  <ul class="list">{rows.map(row)}</ul>
                </section>
              )
            );
          })}
          {state.extras.length > 0 && (
            <section>
              <h2>Your extras</h2>
              <ul class="list">
                {state.extras.map((item, i) =>
                  state.hideDone && item.done ? null : (
                    <li key={i} class={item.done ? 'done' : ''}>
                      <label>
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={(e) => {
                            const on = e.currentTarget.checked;
                            update((d) => void (d.extras[i].done = on));
                          }}
                        />
                        <span>{item.text}</span>
                      </label>
                      <div class="row-actions">
                        <button
                          class="quiet"
                          aria-label={`Remove ${item.text}`}
                          onClick={() => {
                            update((d) => void d.extras.splice(i, 1));
                            say({ text: 'Item removed', canUndo: true });
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ),
                )}
              </ul>
            </section>
          )}
          <form
            class="buttons no-print"
            onSubmit={(e) => {
              e.preventDefault();
              if (!extra.trim()) return;
              update((d) => void d.extras.push({ text: extra.trim(), done: false }));
              setExtra('');
            }}
          >
            <label class="field grow">
              Add something else
              <input
                id="extra"
                maxLength={60}
                placeholder="Paper towels"
                value={extra}
                onInput={(e) => setExtra(e.currentTarget.value)}
              />
            </label>
            <button>Add</button>
          </form>
        </div>
        <aside class="estimate">
          <span>Estimated total</span>
          <strong>{money(total)}</strong>
          <p>
            Buying whole packs, using US average prices from November 2026 for some items, our own rough estimates for
            the rest, and any prices you add. Store prices will differ. <a href="/about">Where prices come from</a>.
            {state.extras.length > 0 && ' Your extras are not included.'}
          </p>
          <label class="field no-print">
            See prices at a store
            <select id="store" value={store} onChange={(e) => setStore(e.currentTarget.value)}>
              <option value="">Choose a store</option>
              {Object.keys(STORES).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          {store && (
            <p class="no-print">
              Each item now has a link that searches {store}'s website. Basketweek is not connected to or endorsed by{' '}
              {store}.
            </p>
          )}
          <button class="main no-print" onClick={share} disabled={!count}>
            Share list
          </button>
          <button class="no-print" onClick={() => print()} disabled={!count}>
            Print
          </button>
        </aside>
      </div>
      {pricing && (
        <PriceDialog
          state={state}
          item={pricing}
          onClose={() => setPricing(null)}
          onSaved={() => say({ text: 'Price saved', canUndo: true })}
        />
      )}
      {toast}
    </>
  );
}

function PriceDialog({
  state,
  item,
  onClose,
  onSaved,
}: {
  state: State;
  item: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { name, packLabel, price, priceSource } = INGREDIENTS[item];
  const own = state.prices[item];
  const [value, setValue] = useState(packPrice(item, state).toFixed(2));
  const [store, setStore] = useState(own?.store ?? '');
  const finish = (edit: (d: State) => void) => {
    update(edit);
    onSaved();
    onClose();
  };
  return (
    <Dialog label={`Price of ${name}`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          finish((d) => void (d.prices[item] = { value: Number(value), store: store.trim(), date }));
        }}
      >
        <h2>{name}</h2>
        <p class="muted">
          Price for one{packLabel && ` ${packLabel}`}.{' '}
          {priceSource === 'bls' ? 'The US average was about' : 'Our rough estimate is'} {money(price)}.
        </p>
        <div class="buttons">
          <label class="field">
            Price you saw ($)
            <input
              id="price"
              type="number"
              inputMode="decimal"
              min="0"
              max="500"
              step="0.01"
              required
              value={value}
              onInput={(e) => setValue(e.currentTarget.value)}
            />
          </label>
          <label class="field">
            Store
            <input id="price-store" maxLength={40} value={store} onInput={(e) => setStore(e.currentTarget.value)} />
          </label>
        </div>
        <div class="buttons">
          <button class="main">Save price</button>
          {own && (
            <button type="button" onClick={() => finish((d) => void delete d.prices[item])}>
              Use the starting price
            </button>
          )}
          <button type="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}
