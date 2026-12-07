import MaterialIcon from '../components/MaterialIcon';
import SectionHeading from '../components/SectionHeading';
import { CAPABILITIES } from '../data/content';

// A live API request log: the precision detail inside the full-stack card.
const REQUESTS = [
  ['GET', '/api/bookings', '200', '38ms'],
  ['POST', '/api/bookings', '201', '52ms'],
  ['PATCH', '/api/users/:id', '403', '11ms'],
];

function RequestLog() {
  return (
    <div aria-hidden="true" className="panel mt-6 overflow-hidden rounded-lg text-[12px] leading-6">
      {REQUESTS.map(([method, path, status, time]) => (
        <p key={method + path} className="grid grid-cols-[52px_1fr_36px_40px] gap-2 border-b border-panel-line px-4 py-1 last:border-0">
          <span className="text-[var(--code-fn)]">{method}</span>
          <span className="truncate">{path}</span>
          <span className={status.startsWith('2') ? 'text-[var(--code-ok)]' : 'text-[var(--code-key)]'}>{status}</span>
          <span className="text-right text-panel-muted">{time}</span>
        </p>
      ))}
    </div>
  );
}

export default function Capabilities() {
  return (
    <section id="capabilities" className="section">
      <div className="mx-auto max-w-6xl">
        {/* data-reform: this heading reassembles out of the melted statement above (lib/motion.js). */}
        <div data-reform>
          <SectionHeading label="Capabilities" title="Software first, built to scale">
            Websites, landing pages and full-stack applications, engineered as one system from the database to the
            last interaction.
          </SectionHeading>
        </div>

        <div className="reveal ruled mt-16 md:mt-20 md:grid-cols-2">
          {CAPABILITIES.map((c) => (
            <article key={c.title} className={`flex flex-col p-6 md:p-10 ${c.wide ? 'md:col-span-2' : 'md:min-h-[420px]'}`}>
              <MaterialIcon name={c.icon} size={20} className="text-muted" />
              {c.icon === 'deployed_code' && <RequestLog />}
              <h3 className={`text-[22px] font-medium tracking-[-0.02em] ${c.wide ? 'mt-12' : 'mt-auto pt-16'}`}>{c.title}</h3>
              <p className="mt-3 max-w-xl text-soft">{c.body}</p>
              <ul className="mt-8 flex flex-wrap gap-2 border-t border-line pt-5">
                {c.points.map((p) => (
                  <li key={p} className="tag">
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="reveal mt-10 flex">
          <a href="/services" className="btn btn-secondary">
            Explore all services
            <MaterialIcon name="arrow_forward" size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
