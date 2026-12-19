/* «Пилюля» выбранного пункта. data-flip связывает её старое и новое место: она перетекает между ними */
export function Pill({ name }: { name: string }) {
  return <span className="pill" aria-hidden="true" data-flip={name} />;
}
