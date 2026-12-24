import './SectionHeading.css';

export function SectionHeading({
  eyebrow,
  title,
  theme = 'light',
  align = 'left',
  action = null,
  headingId,
  className = '',
}) {
  const isDark = theme === 'dark';
  const classes = [
    'section-heading',
    align === 'center' ? 'section-heading--center' : '',
    action ? 'section-heading--split' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <div className="section-heading__text">
        {eyebrow && (
          <span
            className={`eyebrow ${isDark ? 'eyebrow--light' : ''}`}
            data-reveal
          >
            {eyebrow}
          </span>
        )}
        <h2
          id={headingId}
          className={`heading-section ${isDark ? 'heading-section--light' : ''}`}
          data-reveal
        >
          {title}
        </h2>
      </div>
      {action && (
        <div className="section-heading__action" data-reveal>
          {action}
        </div>
      )}
    </div>
  );
}
