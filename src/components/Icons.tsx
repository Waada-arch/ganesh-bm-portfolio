import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Stroke({ size = 20, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const ArrowUpRight = (p: IconProps) => (
  <Stroke {...p}><path d="M7 17 17 7" /><path d="M8 7h9v9" /></Stroke>
);
export const ArrowRight = (p: IconProps) => (
  <Stroke {...p}><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></Stroke>
);
export const ArrowDown = (p: IconProps) => (
  <Stroke {...p}><path d="M12 4v15" /><path d="m6 13 6 6 6-6" /></Stroke>
);
export const ArrowUp = (p: IconProps) => (
  <Stroke {...p}><path d="M12 20V5" /><path d="m6 11 6-6 6 6" /></Stroke>
);
export const Mail = (p: IconProps) => (
  <Stroke {...p}><rect x="2.5" y="4.5" width="19" height="15" rx="3" /><path d="m3.5 7 8.5 6 8.5-6" /></Stroke>
);
export const Phone = (p: IconProps) => (
  <Stroke {...p}><path d="M5.5 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 6.5 6.5l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 5.7a2 2 0 0 1 2-2.2Z" /></Stroke>
);
export const Copy = (p: IconProps) => (
  <Stroke {...p}><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" /><path d="M15.5 8.5v-2a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6.5V13A2.5 2.5 0 0 0 6 15.5h2" /></Stroke>
);
export const Check = (p: IconProps) => (
  <Stroke {...p}><path d="m4.5 12.5 5 5 10-11" /></Stroke>
);
export const Plus = (p: IconProps) => (
  <Stroke {...p}><path d="M12 5v14" /><path d="M5 12h14" /></Stroke>
);
export const Close = (p: IconProps) => (
  <Stroke {...p}><path d="m6 6 12 12" /><path d="M18 6 6 18" /></Stroke>
);
export const Refresh = (p: IconProps) => (
  <Stroke {...p}><path d="M20 11a8 8 0 0 0-14.6-4.5L4 8" /><path d="M4 4v4h4" /><path d="M4 13a8 8 0 0 0 14.6 4.5L20 16" /><path d="M20 20v-4h-4" /></Stroke>
);
export const Star = (p: IconProps) => (
  <Stroke {...p}><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.5Z" /></Stroke>
);
export const Fork = (p: IconProps) => (
  <Stroke {...p}><circle cx="6" cy="5" r="2.2" /><circle cx="18" cy="5" r="2.2" /><circle cx="12" cy="19" r="2.2" /><path d="M6 7.2v2.3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7.2" /><path d="M12 12.5v4.3" /></Stroke>
);
export const Download = (p: IconProps) => (
  <Stroke {...p}><path d="M12 4v11" /><path d="m7.5 11 4.5 4.5L16.5 11" /><path d="M5 20h14" /></Stroke>
);
export const MapPin = (p: IconProps) => (
  <Stroke {...p}><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></Stroke>
);
export const Award = (p: IconProps) => (
  <Stroke {...p}><circle cx="12" cy="9" r="5.5" /><path d="m8.5 13.5-1.5 7 5-2.7 5 2.7-1.5-7" /></Stroke>
);
export const Sparkle = (p: IconProps) => (
  <Stroke {...p} strokeWidth={1.4}><path d="M12 3v18" /><path d="M3 12h18" /><path d="m5.6 5.6 12.8 12.8" /><path d="M18.4 5.6 5.6 18.4" /></Stroke>
);
export const ExternalLink = (p: IconProps) => (
  <Stroke {...p}><path d="M14 4h6v6" /><path d="M20 4 10 14" /><path d="M18 14v4.5a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2H10" /></Stroke>
);
export const Menu = (p: IconProps) => (
  <Stroke {...p}><path d="M4 8h16" /><path d="M4 16h16" /></Stroke>
);
export const Code = (p: IconProps) => (
  <Stroke {...p}><path d="m8.5 8-4.5 4 4.5 4" /><path d="m15.5 8 4.5 4-4.5 4" /><path d="m13.5 5-3 14" /></Stroke>
);
export const Layers = (p: IconProps) => (
  <Stroke {...p}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /><path d="m3 17 9 5 9-5" /></Stroke>
);
export const Cpu = (p: IconProps) => (
  <Stroke {...p}><rect x="6" y="6" width="12" height="12" rx="2.5" /><rect x="9.5" y="9.5" width="5" height="5" rx="1" /><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5" /></Stroke>
);
export const Compass = (p: IconProps) => (
  <Stroke {...p}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></Stroke>
);

export const Github = ({ size = 20, ...rest }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...rest}>
    <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

export const Linkedin = ({ size = 20, ...rest }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...rest}>
    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
);
