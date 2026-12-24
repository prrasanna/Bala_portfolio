import './Card.css';

export function Card({
  as: Component = 'div',
  surface = 'white',
  className = '',
  children,
  ...rest
}) {
  const classes = ['card', `card--${surface}`, className]
    .filter(Boolean)
    .join(' ');
  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}
