export default function Section({ id, title, subtitle, children, className = "" }) {
  return (
    <section id={id} className={`serasa-section mx-auto max-w-6xl px-6 py-16 ${className}`}>
      {title && <div className="serasa-section-heading">
        <span className="serasa-section-kicker"><i /> SERASA WELLBEING SPACE</span>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>}
      <div className={title ? "mt-10" : ""}>{children}</div>
    </section>
  );
}
