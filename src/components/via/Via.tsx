import type { CSSProperties } from "react";
import { viaSvg, type ViaPose } from "@/lib/via";

/**
 * Via, the TownTalk AI character. Pure SVG, no state — usable from server and
 * client components alike. Decorative unless given a `title`.
 *
 * Poses: wave (hello), scan (working), celebrate (good result), think
 * (could be better / waiting), lost (404), avatar (face only).
 */
export default function Via({
  pose = "wave",
  size = 120,
  title,
  className = "",
  animate = true,
  style,
}: {
  pose?: ViaPose;
  size?: number;
  title?: string;
  className?: string;
  animate?: boolean;
  style?: CSSProperties;
}) {
  const { viewBox, inner } = viaSvg(pose);
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      className={`via via-${pose}${animate ? " via-anim" : ""}${className ? ` ${className}` : ""}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      style={style}
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}
