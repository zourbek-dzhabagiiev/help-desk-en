export const tabId = (idBase: string, id: string) => `${idBase}-tab-${id}`;

/* Атрибуты панели содержимого: подставляются в её корневой элемент */
export function tabPanelProps(idBase: string, value: string) {
  return {
    role: 'tabpanel',
    id: `${idBase}-panel`,
    'aria-labelledby': tabId(idBase, value),
  } as const;
}
