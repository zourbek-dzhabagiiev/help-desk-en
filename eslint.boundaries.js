import { readdirSync } from 'node:fs';

const LAYERS = ['shared', 'entities', 'features', 'pages', 'app'];

const PUBLIC_API = [
  '^@/(features|pages)/[^/]+/',
  '^@/entities/[^/]+/(?!testing$|@x/[^/]+$)',
  '^@/shared/(ui|api|auth|config(?!/api$))/',
  '^@/shared/lib/[^/]+/',
].map(regex => ({ regex, message: 'Import through the index.ts of the slice or segment.' }));

const above = layer =>
  LAYERS.slice(LAYERS.indexOf(layer) + 1).map(upper => ({
    regex: `^@/${upper}(/|$)`,
    message: `The ${layer} layer can’t import from the ${upper} layer.`,
  }));

/* Sibling slices of a layer are off limits; the exception is entities via @x/<own slice> */
const sameLayer = (layer, slice) => ({
  regex: layer === 'entities' ? `^@/entities/(?![^/]+/@x/${slice}$)` : `^@/${layer}/`,
  message: `Slices of the ${layer} layer can’t import each other. Use relative paths inside your own slice.`,
});

const noX = {
  regex: '^@/entities/[^/]+/@x/',
  message: '@x is for entities only.',
};

const escape = depth => ({
  regex: `^${'\\.\\./'.repeat(depth)}`,
  message: 'This relative path leaves the slice: use @/.',
});

function rule(files, patterns, ignores = []) {
  return { files, ignores, rules: { 'no-restricted-imports': ['error', { patterns }] } };
}

/* Paths in tests are one level deeper because of the __tests__ folder */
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
