import type { CSSProperties, ReactNode } from "react";

type EyebrowProps = {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * The small label above a page's or a section's heading ("Free tools",
 * "Pricing in US dollars"): a soft lime chip with ink text, in plain sentence
 * case. It used to slide in and pulse a dot forever; in the bright look it is
 * simply there, and the motion is kept for things a visitor does.
 */
export default function Eyebrow({ className, style, children }: EyebrowProps) {
  return (
    <div className={className ? `eyebrow ${className}` : "eyebrow"} style={style}>
      {children}
    </div>
  );
}
