"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./TiltSurface.module.css";

interface TiltSurfaceProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  maxTiltDeg?: number;
  perspective?: number;
  liftPx?: number;
  surfaceTone?: "light" | "dark";
  reveal?: boolean;
  style?: CSSProperties;
}

/**
 * Lightweight GPU-composited 3D perspective & cursor highlight wrapper.
 * Automatically disables tilt on touch screens, viewports < 768px, and when
 * prefers-reduced-motion: reduce is active.
 */
export default function TiltSurface({
  children,
  className = "",
  innerClassName = "",
  maxTiltDeg = 4,
  perspective = 1000,
  liftPx = 4,
  surfaceTone = "light",
  reveal = false,
  style,
}: TiltSurfaceProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const [tiltState, setTiltState] = useState<{
    active: boolean;
    rx: number;
    ry: number;
    mx: number;
    my: number;
  }>({ active: false, rx: 0, ry: 0, mx: 50, my: 50 });

  const canTilt = () => {
    if (typeof window === "undefined") return false;
    if (window.innerWidth < 768) return false;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return true;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !canTilt() || !ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

    const ry = Number(((px - 0.5) * (maxTiltDeg * 2)).toFixed(2));
    const rx = Number(((0.5 - py) * (maxTiltDeg * 2)).toFixed(2));

    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
    }

    frameRef.current = requestAnimationFrame(() => {
      setTiltState({
        active: true,
        rx,
        ry,
        mx: Math.round(px * 100),
        my: Math.round(py * 100),
      });
    });
  };

  const handlePointerLeave = () => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    setTiltState((prev) =>
      prev.active || prev.rx !== 0 || prev.ry !== 0
        ? { active: false, rx: 0, ry: 0, mx: 50, my: 50 }
        : prev
    );
  };

  const computedTransform = tiltState.active
    ? `perspective(${perspective}px) rotateX(${tiltState.rx}deg) rotateY(${tiltState.ry}deg) translate3d(0, -${liftPx}px, 0)`
    : undefined;

  const mergedStyle: CSSProperties = {
    ...style,
    transform: computedTransform,
    ["--tilt-mx" as string]: `${tiltState.mx}%`,
    ["--tilt-my" as string]: `${tiltState.my}%`,
  };

  return (
    <div
      ref={ref}
      className={`${styles.tiltRoot} ${surfaceTone === "dark" ? styles.darkTone : ""} ${className}`.trim()}
      data-tilting={tiltState.active ? "true" : "false"}
      data-reveal={reveal ? "true" : undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={mergedStyle}
    >
      <div className={`${styles.tiltInner} ${innerClassName}`.trim()}>{children}</div>
    </div>
  );
}
