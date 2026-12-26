import { useMemo } from "react";
import { ML_FOCUS } from "../data/profile";
import { Cpu } from "./Icons";
import SectionHead from "./SectionHead";

/**
 * AI & Machine Learning — a night-toned "model lab".
 * The chart is an original, purely illustrative regression study (no invented accuracy numbers).
 */

const CHART = { w: 660, h: 380, l: 56, r: 26, t: 26, b: 52 };

function useRegressionChart() {
  return useMemo(() => {
    const { w, h, l, r, t, b } = CHART;
    const pw = w - l - r;
    const ph = h - t - b;
    const baseY = t + ph;
    const cx = (u: number) => l + 26 + u * (pw - 52);
    const cy = (u: number) => baseY - (0.07 + 0.84 * (1 - Math.pow(1 - u, 1.78))) * ph;

    let seed = 41;
    const rnd = () => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };

    const dots: { x: number; y: number; r: number; tone: "paper" | "coral" | "violet" | "teal"; o: number }[] = [];
    const tones: Array<"paper" | "coral" | "violet" | "teal"> = ["paper", "paper", "paper", "paper", "paper", "paper", "violet", "teal", "coral"];
    for (let i = 0; i < 40; i++) {
      const u = 0.03 + rnd() * 0.94;
      const spread = 26 + 34 * u;
      const rawY = cy(u) + (rnd() + rnd() + rnd() - 1.5) * spread;
      const y = Math.max(t + 10, Math.min(baseY - 8, rawY));
      const tone = tones[Math.floor(rnd() * tones.length)];
      dots.push({
        x: cx(u) + (rnd() - 0.5) * 26,
        y,
        r: 2.8 + rnd() * 2.6,
        tone,
        o: 0.5 + rnd() * 0.45
      });
    }

    const steps = 54;
    const curve = Array.from({ length: steps + 1 }, (_, i) => {
      const u = i / steps;
      return `${i === 0 ? "M" : "L"}${cx(u).toFixed(1)} ${cy(u).toFixed(1)}`;
    }).join(" ");
    const area = `${curve} L${cx(1).toFixed(1)} ${baseY} L${cx(0).toFixed(1)} ${baseY} Z`;

    return {
      pw,
      ph,
      baseY,
      dots,
      curve,
      area,
      highlight: { x: cx(0.7), y: cy(0.7) },
      gridX: [0, 0.25, 0.5, 0.75, 1].map((u) => l + 26 + u * (pw - 52)),
      gridY: [0, 0.25, 0.5, 0.75, 1].map((v) => t + v * ph)
    };
  }, []);
}

function ModelLab() {
  const chart = useRegressionChart();
  const { l, r, t, b, w, h } = CHART;

  return (
    <figure className="lab" data-reveal>
      <div className="lab__bar">
        <div className="lab__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <figcaption className="mono lab__file">model_lab / regression_study.py</figcaption>
        <span className="lab__badge mono">
          <span className="lab__badge-dot" aria-hidden="true" />
          Illustrative
        </span>
      </div>

      <div className="lab__chart">
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-labelledby="lab-chart-title lab-chart-desc" preserveAspectRatio="xMidYMid meet">
          <title id="lab-chart-title">Illustrative regression model</title>
          <desc id="lab-chart-desc">
            A conceptual scatter plot: data points rise from lower left to upper right around a fitted coral curve. An annotation
            marks a predicted price for a new feature combination. The plot is illustrative and shows no measured accuracy.
          </desc>

          <defs>
            <linearGradient id="lab-line" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff5a2c" />
              <stop offset="55%" stopColor="#ff8b61" />
              <stop offset="100%" stopColor="#b8a9ff" />
            </linearGradient>
            <linearGradient id="lab-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff5a2c" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ff5a2c" stopOpacity="0" />
            </linearGradient>
            <filter id="lab-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>

          {/* grid */}
          <g className="lab__grid">
            {chart.gridX.map((x) => (
              <line key={`gx-${x}`} x1={x} y1={t} x2={x} y2={t + chart.ph} />
            ))}
            {chart.gridY.map((y) => (
              <line key={`gy-${y}`} x1={l} y1={y} x2={w - r} y2={y} />
            ))}
          </g>

          {/* axes */}
          <g className="lab__axis">
            <line x1={l} y1={t - 4} x2={l} y2={chart.baseY} />
            <line x1={l} y1={chart.baseY} x2={w - r + 4} y2={chart.baseY} />
          </g>
          <g className="lab__ticks mono">
            {chart.gridX.map((x, i) => (
              <line key={`tx-${x}`} x1={x} y1={chart.baseY} x2={x} y2={chart.baseY + 6} />
            ))}
            {chart.gridY.map((y) => (
              <line key={`ty-${y}`} x1={l - 6} y1={y} x2={l} y2={y} />
            ))}
          </g>
          <text className="lab__axis-label mono" x={w - r} y={h - 14} textAnchor="end">
            FEATURES IN — AREA · LOCATION · AMENITIES
          </text>
          <text
            className="lab__axis-label mono"
            x={16}
            y={t + chart.ph / 2}
            textAnchor="middle"
            transform={`rotate(-90 16 ${t + chart.ph / 2})`}
          >
            ESTIMATED PRICE
          </text>

          {/* area + curve */}
          <path d={chart.area} fill="url(#lab-area)" className="lab__area" />
          <path d={chart.curve} fill="none" stroke="#ff5a2c" strokeWidth="8" strokeLinecap="round" opacity="0.35" filter="url(#lab-glow)" />
          <path
            d={chart.curve}
            fill="none"
            stroke="url(#lab-line)"
            strokeWidth="3.4"
            strokeLinecap="round"
            pathLength={1}
            className="lab__curve"
          />

          {/* scatter */}
          <g className="lab__dots-layer">
            {chart.dots.map((d, i) => (
              <circle
                key={i}
                cx={d.x}
                cy={d.y}
                r={d.r}
                className={`lab__pt lab__pt--${d.tone}`}
                opacity={d.o}
                style={{ animationDelay: `${(i % 9) * 0.35}s` }}
              />
            ))}
          </g>

          {/* highlighted prediction */}
          <g className="lab__callout">
            <line
              x1={chart.highlight.x}
              y1={chart.highlight.y}
              x2={chart.highlight.x}
              y2={chart.baseY}
              className="lab__guide"
            />
            <line x1={l} y1={chart.highlight.y} x2={chart.highlight.x} y2={chart.highlight.y} className="lab__guide" />
            <circle cx={chart.highlight.x} cy={chart.highlight.y} r="21" fill="#ff5a2c" opacity="0.2" className="lab__pulse" />
            <circle cx={chart.highlight.x} cy={chart.highlight.y} r="8.5" fill="#ff5a2c" />
            <circle cx={chart.highlight.x} cy={chart.highlight.y} r="3.4" fill="#fff6ec" />
            <g transform={`translate(${chart.highlight.x - 176} ${chart.highlight.y - 66})`}>
              <rect width="160" height="46" rx="8" className="lab__tag" />
              <text x="14" y="19" className="lab__tag-kicker mono">
                PREDICTION
              </text>
              <text x="14" y="35" className="lab__tag-value">
                estimated price →
              </text>
            </g>
          </g>

          {/* little legend */}
          <g transform={`translate(${l + 14} ${t + 8})`} className="lab__legend">
            <circle cx="4" cy="4" r="3.2" className="lab__pt lab__pt--paper" />
            <text x="14" y="7.5" className="mono">
              observed
            </text>
            <line x1="84" y1="4" x2="108" y2="4" stroke="#ff5a2c" strokeWidth="2.6" strokeLinecap="round" />
            <text x="116" y="7.5" className="mono">
              fitted curve
            </text>
          </g>
        </svg>
      </div>

      <div className="lab__foot">
        <p>
          <strong>Fig. 03</strong> — Regression, conceptually: a model learns the relationship between property features and price,
          then estimates an outcome for a combination it hasn&apos;t seen.
        </p>
      </div>
    </figure>
  );
}

const PIPELINE = [
  { step: "01", title: "Collect & label", text: "Gather, annotate and validate raw data." },
  { step: "02", title: "Clean & explore", text: "Handle missing values, outliers and feature signals." },
  { step: "03", title: "Train & tune", text: "Fit models, compare algorithms, tune parameters." },
  { step: "04", title: "Evaluate & explain", text: "Check behaviour and tell the story clearly." }
];

export default function AIML() {
  return (
    <section id="ai-ml" className="section section--night aiml" aria-labelledby="aiml-title">
      <div className="container">
        <SectionHead
          id="aiml-title"
          index="03"
          label="AI & Machine Learning"
          title={
            <>
              From messy data to models that <em className="serif">earn their place</em> in the real world.
            </>
          }
          lede="My machine-learning work covers the whole path — dataset engineering, predictive modelling, evaluation and visual analytics that turn outputs into decisions."
        />

        <div className="aiml__grid">
          <ModelLab />

          <div className="aiml__focus" data-reveal-group>
            {ML_FOCUS.map((item, i) => (
              <article key={item.title} className="focus-item">
                <span className="focus-item__idx mono">({String(i + 1).padStart(2, "0")})</span>
                <div>
                  <h3 className="focus-item__title">{item.title}</h3>
                  <p className="focus-item__text">{item.description}</p>
                  <ul className="chip-list chip-list--night" aria-label={`${item.title} tools`}>
                    {item.tools.map((tool) => (
                      <li key={tool} className="chip chip--night mono">
                        {tool}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}

            <div className="aiml__note">
              <Cpu size={18} />
              <p>
                Tools of the trade: <strong>TensorFlow</strong>, <strong>PyTorch</strong>, <strong>Scikit-learn</strong>,{" "}
                <strong>Pandas</strong>, <strong>NumPy</strong> and <strong>Power BI</strong>.
              </p>
            </div>
          </div>
        </div>

        <ol className="pipeline" aria-label="Machine learning workflow" data-reveal-group>
          {PIPELINE.map((item) => (
            <li key={item.step} className="pipeline__step">
              <span className="pipeline__num mono">{item.step}</span>
              <h3 className="pipeline__title">{item.title}</h3>
              <p className="pipeline__text">{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
