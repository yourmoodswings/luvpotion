import './IkaWordmark.css';

/** The original document lettering, with its paper background removed. */
export default function IkaWordmark({className = ''}) {
  return <span className={`ika-wordmark ${className}`} role="img" aria-label="IKA" />;
}
