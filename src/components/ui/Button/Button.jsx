import { ArrowRight } from 'lucide-react';
import './Button.css';

export function Button({
  variant = 'split',
  href,
  download,
  type = 'button',
  onClick,
  disabled = false,
  icon = <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />,
  className = '',
  children,
  ...rest
}) {
  const variantClass =
    variant === 'outline'
      ? 'btn-outline'
      : variant === 'white'
        ? 'btn-white'
        : variant === 'split-dark'
          ? 'btn-split btn-split--on-dark'
          : 'btn-split';

  const classes = [variantClass, className].filter(Boolean).join(' ');

  const content =
    variant === 'split' || variant === 'split-dark' ? (
      <>
        <span className="btn-split__label">{children}</span>
        <span className="btn-split__icon">{icon}</span>
      </>
    ) : (
      children
    );

  if (href) {
    return (
      <a href={href} download={download} className={classes} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
      {...rest}
    >
      {content}
    </button>
  );
}
