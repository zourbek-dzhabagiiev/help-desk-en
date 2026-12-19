export function HowWeCount() {
  return (
    <section className="panel pad" aria-labelledby="report-how" style={{ display: 'grid', gap: 8 }}>
      <h2 id="report-how" style={{ fontSize: 15 }}>
        Как считаем
      </h2>
      <p className="small">
        Данные считает сервер по заявкам, созданным за выбранный период. <b>Реакция вовремя</b> —
        исполнителя назначили до срока реакции. <b>Выполнение вовремя</b> — работы завершили до
        срока выполнения.
      </p>
    </section>
  );
}
