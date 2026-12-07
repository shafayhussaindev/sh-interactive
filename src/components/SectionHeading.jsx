// Section header: mono label, a title from the type scale (t-h2 for sections, t-h1 for page titles)
// and an optional lead paragraph held to a readable measure.
export default function SectionHeading({ label, title, children, as: Heading = 'h2', size = 't-h2', className = '' }) {
  return (
    <div className={className}>
      <p className="reveal-head eyebrow">{label}</p>
      <Heading className={`reveal-head mt-6 text-balance ${size}`}>{title}</Heading>
      {children && <p className="reveal-head t-lead mt-6 max-w-[60ch]">{children}</p>}
    </div>
  );
}
