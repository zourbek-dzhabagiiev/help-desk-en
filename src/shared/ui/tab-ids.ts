export const tabId = (idBase: string, id: string) => `${idBase}-tab-${id}`;

/* Attributes of the tab panel, spread onto its root element */
export function tabPanelProps(idBase: string, value: string) {
  return {
    role: 'tabpanel',
    id: `${idBase}-panel`,
    'aria-labelledby': tabId(idBase, value),
  } as const;
}
