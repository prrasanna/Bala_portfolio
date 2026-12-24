import './Tag.css';

export function Tag({ children, tone = 'amber', className = '' }) {
  const classes = ['tag', `tag--${tone}`, className].filter(Boolean).join(' ');
  return <span className={classes}>{children}</span>;
}
