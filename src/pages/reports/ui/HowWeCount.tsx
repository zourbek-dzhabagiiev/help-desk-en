export function HowWeCount() {
  return (
    <section className="panel pad grid-8" aria-labelledby="report-how">
      <h2 id="report-how" className="fs-15">
        How we count
      </h2>
      <p className="small">
        The server calculates this from tickets created in the selected period.{' '}
        <b>On-time response</b>: a technician was assigned before the response deadline.{' '}
        <b>On-time resolution</b>: the work was completed before the resolution deadline.
      </p>
    </section>
  );
}
