import React from "react";
import { CanvasImage, staticFile } from "remotion";
import { Cursor } from "./Cursor";
import { Video } from "@remotion/media";

const colors: Record<string, string> = {
  blue: "#0b57d0",
  cyan: "#087f8c",
  pink: "#a94077",
  purple: "#7646a4",
  grey: "#60646c",
};
const ChromeBar: React.FC<{
  dark?: boolean;
  side?: boolean;
  organized?: boolean;
}> = ({ dark = false, side = false, organized = true }) => {
  const fg = dark ? "#dce1ea" : "#353944";
  return (
    <div
      style={{
        height: 80,
        background: dark ? "#272930" : "#dee5f1",
        color: fg,
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
        fontSize: 12,
      }}
    >
      <div
        style={{
          height: 39,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "0 12px",
        }}
      >
        <div style={{ display: "flex", gap: 7, width: 66 }}>
          {["#ff6058", "#ffbd2e", "#28c840"].map((c) => (
            <span
              key={c}
              style={{ width: 10, height: 10, borderRadius: 10, background: c }}
            />
          ))}
        </div>
        {organized ? (
          <>
            <span
              style={{
                background: colors.pink,
                color: "#fff",
                padding: "3px 8px",
                borderRadius: 5,
              }}
            >
              developer
            </span>
            <span
              style={{
                background: colors.purple,
                color: "#fff",
                padding: "3px 8px",
                borderRadius: 5,
              }}
            >
              web
            </span>
            <span
              style={{
                background: colors.cyan,
                color: "#fff",
                padding: "3px 8px",
                borderRadius: 5,
              }}
            >
              zh
            </span>
          </>
        ) : (
          <span
            style={{
              width: 115,
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
            }}
          >
            JavaScript 基础指南
          </span>
        )}
        <div
          style={{
            height: 32,
            marginTop: 7,
            background: dark ? "#353841" : "#f7f9fd",
            borderRadius: "9px 9px 0 0",
            display: "flex",
            alignItems: "center",
            gap: 8,
            width: 235,
            padding: "0 12px",
          }}
        >
          <CanvasImage
            src={staticFile("logo.png")}
            style={{ width: 16, height: 16 }}
          />
          <span style={{ flex: 1 }}>
            {side ? "CSS 学习路径 · web.dev" : "PowerfulTab · 标签管理"}
          </span>
          <span style={{ fontSize: 16 }}>×</span>
        </div>
        <span style={{ fontSize: 20, marginLeft: 4 }}>＋</span>
        <div style={{ marginLeft: "auto", fontSize: 16 }}>⌄</div>
      </div>
      <div
        style={{
          height: 41,
          display: "flex",
          alignItems: "center",
          gap: 15,
          padding: "0 14px",
          background: dark ? "#353841" : "#f7f9fd",
          borderBottom: `1px solid ${dark ? "#4b4e57" : "#dce0e8"}`,
        }}
      >
        <span style={{ fontSize: 20 }}>‹</span>
        <span style={{ fontSize: 20, opacity: 0.4 }}>›</span>
        <span style={{ fontSize: 18 }}>↻</span>
        <div
          style={{
            height: 29,
            flex: 1,
            borderRadius: 18,
            background: dark ? "#272930" : "#e9edf5",
            display: "flex",
            alignItems: "center",
            padding: "0 13px",
            fontSize: 12,
            color: dark ? "#d0d4dd" : "#555b69",
          }}
        >
          <span style={{ marginRight: 10 }}>☷</span>
          <span>
            {side ? "web.dev/learn/css" : "扩展程序 / PowerfulTab / 标签管理"}
          </span>
          <span style={{ marginLeft: "auto", fontSize: 17 }}>☆</span>
        </div>
        <CanvasImage
          src={staticFile("logo.png")}
          style={{ width: 17, height: 17 }}
        />
        <span style={{ fontSize: 19 }}>♧</span>
        <span style={{ fontSize: 16 }}>◧</span>
        <span style={{ fontSize: 20 }}>⋮</span>
      </div>
    </div>
  );
};

export type BrowserProps = {
  asset: string;
  video?: boolean;
  dark?: boolean;
  side?: boolean;
  organized?: boolean;
};
export const Browser: React.FC<BrowserProps> = ({
  asset,
  video = false,
  dark = false,
  side = false,
  organized = true,
}) => {
  return (
    <div
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
        width: 1280,
        height: 800,
        background: dark ? "#0b0b0c" : "#fafafa",
        borderRadius: 12,
        overflow: "hidden",
        boxShadow: "0 28px 75px #1e27452b, 0 0 0 1px #61708b25",
      }}
    >
      <ChromeBar dark={dark} side={side} organized={organized} />
      {!side ? (
        <div style={{ width: 1280, height: 720, position: "relative" }}>
          {video ? (
            <Video
              src={staticFile(`captures/${asset}.mp4`)}
              muted
              style={{ width: 1280, height: 720 }}
            />
          ) : (
            <CanvasImage
              src={staticFile(`captures/${asset}.png`)}
              style={{ width: 1280, height: 720 }}
            />
          )}
          {video && <Cursor asset={asset} />}
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            width: 1280,
            height: 720,
            background: "#fff",
            position: "relative",
          }}
        >
          <CanvasImage
            src={staticFile("captures/sample-page.png")}
            style={{ width: 842, height: 720 }}
          />
          <div
            style={{
              width: 438,
              borderLeft: "1px solid #dfe2e8",
              background: "#fafafa",
            }}
          >
            <div
              style={{
                height: 39,
                borderBottom: "1px solid #e5e7eb",
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "0 12px",
                fontSize: 12,
                fontWeight: 600,
                color: "#454854",
              }}
            >
              <CanvasImage
                src={staticFile("logo.png")}
                style={{ width: 16, height: 16 }}
              />
              PowerfulTab
              <span
                style={{ marginLeft: "auto", fontSize: 17, fontWeight: 400 }}
              >
                ×
              </span>
            </div>
            {video ? (
              <Video
                src={staticFile(`captures/${asset}.mp4`)}
                muted
                style={{ width: 420, height: 680, margin: "0 8px" }}
              />
            ) : (
              <CanvasImage
                src={staticFile(`captures/${asset}.png`)}
                style={{ width: 420, height: 680, margin: "0 8px" }}
              />
            )}
          </div>
          {video && <Cursor asset={asset} side />}
        </div>
      )}
    </div>
  );
};
