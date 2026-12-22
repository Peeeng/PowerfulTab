import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import tracks from "../public/captures/cursors.json";

export const Cursor: React.FC<{ asset: string; side?: boolean }> = ({
  asset,
  side = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const events =
    (
      tracks as Record<
        string,
        { ms: number; x: number; y: number; click: boolean }[]
      >
    )[asset] ?? [];
  if (!events.length || ms < events[0].ms) return null;
  const positions = events.filter((e, i) => i === 0 || e.ms > events[i - 1].ms);
  const times = positions.map((e) => e.ms);
  const x =
    positions.length === 1
      ? positions[0].x
      : interpolate(
          ms,
          times,
          positions.map((e) => e.x),
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
  const y =
    positions.length === 1
      ? positions[0].y
      : interpolate(
          ms,
          times,
          positions.map((e) => e.y),
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
  const click = events.findLast((e) => e.click && e.ms <= ms);
  const elapsed = click ? ms - click.ms : Infinity;
  return (
    <div
      style={{
        position: "absolute",
        left: x + (side ? 850 : 0),
        top: y + (side ? 39 : 0),
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      {elapsed < 450 && (
        <div
          style={{
            position: "absolute",
            left: -18,
            top: -18,
            width: 36,
            height: 36,
            border: "2px solid #9670e2",
            borderRadius: 50,
            opacity: 1 - elapsed / 450,
            scale: 1 + elapsed / 450,
          }}
        />
      )}
      <svg
        width="22"
        height="27"
        viewBox="0 0 22 27"
        style={{ filter: "drop-shadow(0 1px 2px #0004)" }}
      >
        <path
          d="M2 1 L2 21 L7.5 16.5 L12 25 L16 23 L11.5 15 L19 15Z"
          fill="#252730"
          stroke="#fff"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
