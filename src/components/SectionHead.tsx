import type { ReactNode } from "react";

type Props = {
  id: string;
  index: string;
  label: string;
  title: ReactNode;
  lede?: ReactNode;
  align?: "left" | "split";
};

export default function SectionHead({ id, index, label, title, lede, align = "split" }: Props) {
  return (
    <header className={`section-head section-head--${align}`} data-reveal>
      <div className="section-head__meta">
        <span className="section-head__index mono">({index})</span>
        <span className="section-head__rule" aria-hidden="true" />
        <span className="section-head__label mono">{label}</span>
      </div>
      <div className="section-head__main">
        <h2 id={id} className="section-head__title">
          {title}
        </h2>
        {lede ? <p className="section-head__lede">{lede}</p> : null}
      </div>
    </header>
  );
}
