// Menu data, copied from the website. Prices were read from the menu board in the owner's video:
// VERIFY every price with the owner before launch (../CLAUDE.md §8). `price: null` shows "Ask in store".
import type { IllustrationName } from './illustrations';

export type CategoryId = 'signature' | 'brunch' | 'bakery' | 'hot' | 'iced' | 'tea' | 'sides';

export type Category = { id: CategoryId; name: string; short: string; ill: IllustrationName };

export type Item = {
  id: string;
  cat: CategoryId;
  name: string;
  price: number | null;
  ill?: IllustrationName;
  desc?: string;
  /** Only Veggie / Vegan Fifty-Two are marked, because their names say so. Ask the owner before adding more. */
  diet?: 'V' | 'VE';
  tag?: string;
  /** Breakfast dishes that accept the "Add to your plate" sides. */
  extras?: boolean;
};

export const CATEGORIES: Category[] = [
  { id: 'signature', name: 'Signature breakfasts', short: 'Signature', ill: 'plate-full' },
  { id: 'brunch', name: 'Brunch', short: 'Brunch', ill: 'pancakes' },
  { id: 'bakery', name: 'Bakery', short: 'Bakery', ill: 'croissant' },
  { id: 'hot', name: 'Hot coffee', short: 'Coffee', ill: 'flatwhite' },
  { id: 'iced', name: 'Iced coffee', short: 'Iced', ill: 'iced-latte' },
  { id: 'tea', name: 'Tea', short: 'Tea', ill: 'tea' },
  { id: 'sides', name: 'Sides & extras', short: 'Sides', ill: 'egg' },
];

export const ITEMS: Item[] = [
  { id: 'full', cat: 'signature', name: 'Full Fifty-Two', price: 9.95, ill: 'plate-full', tag: 'Signature', extras: true, desc: 'Our signature breakfast: 2 rashers of bacon, sausage, 2 eggs, baked beans, tater tots, mushrooms, grilled tomato and sourdough toast.' },
  { id: 'veggie', cat: 'signature', name: 'Veggie Fifty-Two', price: 9.95, ill: 'plate-veg', diet: 'V', extras: true, desc: 'Grilled halloumi, meat-free sausage, 2 eggs, baked beans, tater tots, mushrooms, grilled tomato and sourdough toast.' },
  { id: 'vegan', cat: 'signature', name: 'Vegan Fifty-Two', price: 8.95, ill: 'plate-vegan', diet: 'VE', extras: true, desc: 'Meat-free sausage, scrambled tofu, baked beans, tater tots, mushrooms, grilled tomato, spinach and sourdough toast.' },
  { id: 'benedict', cat: 'brunch', name: 'Eggs Benedict', price: 7.5, ill: 'benny', extras: true, desc: 'A croissant filled with 2 poached eggs and a generous pour of hollandaise, with spinach and mushroom or bacon.' },
  { id: 'med', cat: 'brunch', name: 'Mediterranean', price: 7.95, ill: 'medi', extras: true, desc: 'Feta, cucumber, tomato, avocado and rocket, topped with a fried egg and a side of bread.' },
  { id: 'avo', cat: 'brunch', name: 'Green Canvas Toast', price: 5.5, ill: 'avo', extras: true, desc: 'Avocado on toast with a kick of chilli flakes and cherry tomatoes.' },
  { id: 'omelette', cat: 'brunch', name: 'Omelette', price: 7.95, ill: 'omelette', extras: true, desc: 'Made to order with your choice of filling. Ask us what we have today.' },
  { id: 'pancakes', cat: 'brunch', name: 'Pancakes', price: 7.5, ill: 'pancakes', desc: 'A stack of fluffy pancakes. Try them with maple syrup and bacon, or Biscoff.' },
  { id: 'frtoast', cat: 'brunch', name: 'French Toast', price: 8.95, ill: 'frtoast', desc: 'With chocolate sauce and a scoop of vanilla ice cream.' },
  { id: 'painchoc', cat: 'bakery', name: 'Pain au chocolat', price: 2.25, ill: 'painchoc', desc: 'A fresh pastry to pair with your coffee.' },
  { id: 'croissant', cat: 'bakery', name: 'Butter croissant', price: 2.0, ill: 'croissant', desc: 'A fresh pastry to pair with your coffee.' },
  { id: 'ciabatta', cat: 'bakery', name: 'Mini ciabatta', price: null, ill: 'ciabatta', desc: 'Build your own with bacon, sausage or egg.' },
  { id: 'espresso', cat: 'hot', name: 'Espresso', price: 2.5, ill: 'espresso', desc: 'Bad Hand Coffee Shaka blend: chocolate, orange and molasses.' },
  { id: 'americano', cat: 'hot', name: 'Americano', price: 2.95, ill: 'americano', desc: 'Espresso topped up with hot water.' },
  { id: 'flatwhite', cat: 'hot', name: 'Flat white', price: 3.25, ill: 'flatwhite', desc: 'Espresso with a thin layer of silky steamed milk.' },
  { id: 'latte', cat: 'hot', name: 'Latte', price: 3.5, ill: 'latte', desc: 'Espresso with plenty of steamed milk and a little foam.' },
  { id: 'cappuccino', cat: 'hot', name: 'Cappuccino', price: 3.5, ill: 'cappuccino', desc: 'Espresso with steamed milk and a deep layer of foam.' },
  { id: 'mocha', cat: 'hot', name: 'Mocha', price: 3.75, ill: 'mocha', desc: 'Espresso, chocolate and steamed milk.' },
  { id: 'iced-americano', cat: 'iced', name: 'Iced americano', price: 2.95, ill: 'iced-americano', desc: 'Espresso and cold water over ice.' },
  { id: 'iced-latte', cat: 'iced', name: 'Iced latte', price: 3.5, ill: 'iced-latte', desc: 'Espresso and cold milk over ice.' },
  { id: 'iced-mocha', cat: 'iced', name: 'Iced mocha', price: 3.75, ill: 'iced-mocha', desc: 'Espresso, chocolate and cold milk over ice.' },
  { id: 'tea-breakfast', cat: 'tea', name: 'Breakfast tea', price: 2.25, ill: 'tea' },
  { id: 'tea-decaf', cat: 'tea', name: 'Decaf tea', price: 2.25, ill: 'tea' },
  { id: 'tea-earlgrey', cat: 'tea', name: 'Earl Grey', price: 2.5, ill: 'tea' },
  { id: 'tea-green', cat: 'tea', name: 'Green tea', price: 2.5, ill: 'tea' },
  { id: 'tea-greenlemon', cat: 'tea', name: 'Green & lemon', price: 2.5, ill: 'tea' },
  { id: 'tea-ginger', cat: 'tea', name: 'Ginger & lemon', price: 2.5, ill: 'tea' },
  { id: 'tea-camomile', cat: 'tea', name: 'Camomile', price: 2.5, ill: 'tea' },
  { id: 'tea-mint', cat: 'tea', name: 'Mint', price: 2.5, ill: 'tea' },
  { id: 'tea-strawberry', cat: 'tea', name: 'Strawberries & cream', price: 2.5, ill: 'tea' },
  { id: 'tea-foraged', cat: 'tea', name: 'Foraged fruits', price: 2.5, ill: 'tea' },
  { id: 'x-bacon', cat: 'sides', name: 'Bacon', price: 2.0 },
  { id: 'x-sausage', cat: 'sides', name: 'Sausage', price: 2.0 },
  { id: 'x-halloumi', cat: 'sides', name: 'Grilled halloumi', price: 2.0 },
  { id: 'x-mfsausage', cat: 'sides', name: 'Meat-free sausage', price: 2.0 },
  { id: 'x-tofu', cat: 'sides', name: 'Scrambled tofu', price: 2.0 },
  { id: 'x-tots', cat: 'sides', name: 'Tater tots', price: 3.0 },
  { id: 'x-mushrooms', cat: 'sides', name: 'Mushrooms', price: 1.5 },
  { id: 'x-beans', cat: 'sides', name: 'Baked beans', price: 1.5 },
  { id: 'x-toast', cat: 'sides', name: 'Sourdough toast', price: 1.5 },
  { id: 'x-eggs', cat: 'sides', name: 'Eggs', price: 1.5 },
];

export const BY_ID: Record<string, Item> = Object.fromEntries(ITEMS.map(i => [i.id, i]));
export const EXTRAS = ITEMS.filter(i => i.cat === 'sides');
export const PICKS = ['flatwhite', 'benedict', 'pancakes', 'iced-latte', 'vegan', 'painchoc'];
export const categoryName = (id: CategoryId) => CATEGORIES.find(c => c.id === id)?.name ?? '';

export const money = (n: number) => '£' + n.toFixed(2);

export const SHOP = {
  name: 'Fifty-Two',
  address: "52 St Swithun's Road, Bournemouth BH1 3RJ",
  /** VERIFY: from a third-party listing. */
  phoneDisplay: '0330 016 0744',
  phoneHref: 'tel:+443300160744',
  mapsHref: 'https://www.google.com/maps/search/?api=1&query=Fifty-Two%2C%2052%20St%20Swithun%27s%20Road%2C%20Bournemouth%20BH1%203RJ',
  coffee: 'Bad Hand Coffee',
  blend: 'Shaka',
};
