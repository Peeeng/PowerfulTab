import React from "react";
import {
  AbsoluteFill,
  CanvasImage,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Browser } from "./Browser";

export type FeatureProps = {
  title: string;
  description: string;
  detail: string;
  number: string;
  asset: string;
  accent: string;
  video?: boolean;
  dark?: boolean;
  side?: boolean;
};
const FeatureInner: React.FC<FeatureProps> = ({
  title,
  description,
  detail,
  number,
  asset,
  accent,
  video = false,
  dark = false,
  side = false,
}) => {
  const { width, height } = useVideoConfig();
  const compact = width === 1280 && height === 800;
  return (
    <AbsoluteFill
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
        color: "#202633",
        width: compact ? 1920 : undefined,
        height: compact ? 1200 : undefined,
        scale: compact ? 2 / 3 : 1,
        transformOrigin: "top left",
      }}
    >
      <AbsoluteFill
        style={{
          background: "#f2f4f9",
          backgroundImage:
            "radial-gradient(ellipse at 85% 13%, #e1def8 0%, transparent 48%), radial-gradient(ellipse at 24% 100%, #e2f2eb 0%, transparent 55%)",
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
          color: "#202633",
        }}
      />
      <Brand />
      <Interactive.Div
        name="功能文案"
        style={{
          position: "absolute",
          left: 82,
          top: compact ? 325 : 265,
          width: 385,
        }}
      >
        <div
          style={{
            fontSize: 19,
            fontWeight: 650,
            letterSpacing: 4,
            color: accent,
            marginBottom: 26,
          }}
        >
          0{number} / 核心功能
        </div>
        <h1
          style={{
            fontSize: 58,
            lineHeight: 1.23,
            letterSpacing: -2,
            fontWeight: 750,
            margin: "0 0 26px",
            whiteSpace: "pre-line",
          }}
        >
          {title}
        </h1>
        <p
          style={{
            fontSize: 25,
            lineHeight: 1.8,
            color: "#626b7c",
            margin: "0 0 38px",
            whiteSpace: "pre-line",
          }}
        >
          {description}
        </p>
        <div
          style={{
            width: 42,
            height: 4,
            borderRadius: 3,
            background: accent,
            marginBottom: 22,
          }}
        />
        <p
          style={{
            fontSize: 19,
            lineHeight: 1.8,
            color: "#6c7585",
            whiteSpace: "pre-line",
          }}
        >
          {detail}
        </p>
      </Interactive.Div>
      <div
        style={{
          position: "absolute",
          left: 510,
          top: compact ? 237 : 177,
          width: 1320,
          height: 825,
        }}
      >
        <div style={{ scale: 1.03125, transformOrigin: "top left" }}>
          <Browser asset={asset} video={video} dark={dark} side={side} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 82,
          bottom: 45,
          fontSize: 16,
          color: "#7a8493",
          letterSpacing: 0.5,
        }}
      >
        当前代码 v0.1.21 · 公开示例数据
      </div>
      <div
        style={{
          position: "absolute",
          right: 90,
          bottom: 45,
          fontSize: 15,
          color: "#8a93a2",
        }}
      >
        浏览器外框为展示合成
      </div>
    </AbsoluteFill>
  );
};
export const Feature = Interactive.create({
  Component: FeatureInner,
  layout: "absolute-fill",
  schema: {
    title: { type: "string", default: "" },
    description: { type: "string", default: "" },
    detail: { type: "string", default: "" },
    number: { type: "string", default: "1" },
    asset: { type: "string", default: "01-organize" },
    accent: { type: "color", default: "#7c5cce" },
    video: { type: "boolean", default: false },
    dark: { type: "boolean", default: false },
    side: { type: "boolean", default: false },
  },
});
const Brand: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 82,
      top: 64,
      display: "flex",
      alignItems: "center",
      gap: 15,
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
    }}
  >
    <CanvasImage
      src={staticFile("logo.png")}
      style={{ width: 46, height: 46 }}
    />
    <span
      style={{
        fontSize: 31,
        fontWeight: 750,
        letterSpacing: -0.7,
        color: "#273047",
      }}
    >
      PowerfulTab
    </span>
    <span
      style={{ height: 22, width: 1, background: "#d2d7e2", margin: "0 6px" }}
    />
    <span style={{ fontSize: 19, color: "#788193" }}>让标签页井然有序</span>
  </div>
);

const IntroInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        background: "#f0f2f9",
        backgroundImage:
          "radial-gradient(ellipse at 60% 40%, #e3dcff 0%, transparent 58%), radial-gradient(ellipse at 15% 95%, #dbeee5 0%, transparent 40%)",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
        alignItems: "center",
        justifyContent: "center",
        color: "#242a3b",
      }}
    >
      <CanvasImage
        src={staticFile("logo.png")}
        style={{
          width: 118,
          height: 118,
          marginBottom: 25,
          opacity: interpolate(frame, [0, 0.6 * fps], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      />
      <Interactive.Div
        name="片头标题"
        style={{
          fontSize: 88,
          fontWeight: 760,
          letterSpacing: -3,
          opacity: interpolate(frame, [0.15 * fps, 0.8 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [0, 0.8 * fps],
            ["0px 24px", "0px 0px"],
            { extrapolateRight: "clamp" },
          ),
        }}
      >
        标签太多，也能井然有序
      </Interactive.Div>
      <Interactive.Div
        name="片头说明"
        style={{
          fontSize: 31,
          color: "#697287",
          marginTop: 24,
          opacity: interpolate(frame, [0.4 * fps, 1.1 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        整理 · 搜索 · 去重 · 侧边栏
      </Interactive.Div>
      <div
        style={{
          marginTop: 43,
          padding: "11px 24px",
          background: "#ffffffa0",
          border: "1px solid #ffffff",
          borderRadius: 30,
          fontSize: 19,
          color: "#757d90",
        }}
      >
        PowerfulTab · 浏览器标签管理演示
      </div>
    </AbsoluteFill>
  );
};
export const Intro = Interactive.create({
  Component: IntroInner,
  layout: "absolute-fill",
});
const OutroInner: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "#eff3f6",
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
      alignItems: "center",
      justifyContent: "center",
      color: "#263147",
    }}
  >
    <CanvasImage
      src={staticFile("logo.png")}
      style={{ width: 112, height: 112, marginBottom: 25 }}
    />
    <Interactive.Div
      name="片尾标题"
      style={{ fontSize: 72, fontWeight: 750, letterSpacing: -2 }}
    >
      把注意力，留给正在做的事
    </Interactive.Div>
    <Interactive.Div
      name="片尾说明"
      style={{ fontSize: 30, color: "#6b7687", marginTop: 25 }}
    >
      数据仅在本地处理，不上传
    </Interactive.Div>
    <div
      style={{ marginTop: 45, fontSize: 22, fontWeight: 600, color: "#7d62bc" }}
    >
      PowerfulTab
    </div>
  </AbsoluteFill>
);
export const Outro = Interactive.create({
  Component: OutroInner,
  layout: "absolute-fill",
});
