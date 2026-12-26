import { Sparkle } from "./Icons";

type Props = {
  items: string[];
  variant?: "ink" | "paper";
};

/** CSS-only infinite marquee. Duplicate row is hidden from assistive tech. */
export default function Marquee({ items, variant = "ink" }: Props) {
  const row = (hidden: boolean) => (
    <ul className="marquee__row" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="marquee__item">
          <span>{item}</span>
          <Sparkle size={20} className="marquee__star" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className={`marquee marquee--${variant}`} role="presentation">
      <div className="marquee__track">
        {row(false)}
        {row(true)}
        {row(true)}
      </div>
    </div>
  );
}
