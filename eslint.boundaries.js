import { readdirSync } from 'node:fs';

const LAYERS = ['shared', 'entities', 'features', 'pages', 'app'];

const PUBLIC_API = [
  '^@/(features|pages)/[^/]+/',
  '^@/entities/[^/]+/(?!testing$|@x/[^/]+$)',
  '^@/shared/(ui|api|auth|config(?!/api$))/',
  '^@/shared/lib/[^/]+/',
].map(regex => ({ regex, message: 'Импортируйте через index.ts среза или сегмента.' }));

const above = layer =>
  LAYERS.slice(LAYERS.indexOf(layer) + 1).map(upper => ({
    regex: `^@/${upper}(/|$)`,
    message: `Слой ${layer} не импортирует слой ${upper}.`,
  }));

/* Соседний срез того же слоя закрыт; исключение — entities через @x/<свой срез> */
const sameLayer = (layer, slice) => ({
  regex: layer === 'entities' ? `^@/entities/(?![^/]+/@x/${slice}$)` : `^@/${layer}/`,
  message: `Срезы слоя ${layer} не импортируют друг друга; внутри своего среза — относительные пути.`,
});

const noX = {
  regex: '^@/entities/[^/]+/@x/',
  message: '@x предназначен только для сущностей.',
};

const escape = depth => ({
  regex: `^${'\\.\\./'.repeat(depth)}`,
  message: 'Относительный путь выходит за срез: используйте @/.',
});

function rule(files, patterns, ignores = []) {
  return { files, ignores, rules: { 'no-restricted-imports': ['error', { patterns }] } };
}

/* В тестах путь на уровень глубже из-за папки __tests__ */
function sliceRules(dir, patterns) {
  const tests = `${dir}/**/__tests__/**`;
  return [
    rule([`${dir}/**/*.{ts,tsx}`], [...patterns, escape(2)], [tests]),
    rule([`${tests}/*.{ts,tsx}`], [...patterns, escape(3)]),
  ];
}

const slicesOf = layer => readdirSync(new URL(`./src/${layer}`, import.meta.url));

export default [
  rule(['src/shared/**/*.{ts,tsx}'], [...above('shared'), ...PUBLIC_API]),
  rule(['src/app/**/*.{ts,tsx}'], [...PUBLIC_API, noX]),
  ...['entities', 'features', 'pages'].flatMap(layer =>
    slicesOf(layer).flatMap(slice =>
      sliceRules(`src/${layer}/${slice}`, [
        ...above(layer),
        ...PUBLIC_API,
        sameLayer(layer, slice),
        ...(layer === 'entities' ? [] : [noX]),
      ]),
    ),
  ),
];
