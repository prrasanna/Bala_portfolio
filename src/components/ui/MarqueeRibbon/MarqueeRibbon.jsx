import './MarqueeRibbon.css';

function Starburst() {
  return (
    <svg
      className="marquee-star"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function MarqueeRibbon({ items = [], layered = false }) {
  if (!items.length) return null;

  const normalized = items.map((item, index) =>
    typeof item === 'string'
      ? { id: `mq-${index}`, label: item }
      : { id: item.id || `mq-${index}`, label: item.label }
  );

  return (
    <div
      className={`marquee-wrapper ${layered ? 'marquee-wrapper--layered' : ''}`.trim()}
      aria-hidden="true"
    >
      <div className="marquee-band">
        <div className="marquee-track">
          {normalized.map((item) => (
            <span key={`a-${item.id}`} className="marquee-item">
              <span>{item.label}</span>
              <Starburst />
            </span>
          ))}
          {normalized.map((item) => (
            <span
              key={`b-${item.id}`}
              className="marquee-item marquee-item--clone"
            >
              <span>{item.label}</span>
              <Starburst />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
