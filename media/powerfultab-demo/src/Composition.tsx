import React from "react";
import { staticFile, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Audio } from "@remotion/media";
import { Feature, Intro, Outro } from "./Scenes";

export const Demo: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio name="原创轻音乐" src={staticFile("music.wav")} volume={0.65} />
      <TransitionSeries name="核心功能演示">
        <TransitionSeries.Sequence name="片头" durationInFrames={3 * fps}>
          <Intro />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence name="一键整理" durationInFrames={8 * fps}>
          <Feature
            name="整理场景"
            title={"标签分组\n一键完成"}
            description={"相关网页自动归类\n浏览与查找更清晰"}
            detail={"按域名或一级路径分组\n整理过程保留所有标签"}
            number="1"
            asset="01-organize"
            accent="#8b60ca"
            video
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence
          name="搜索与窗口筛选"
          durationInFrames={9 * fps}
        >
          <Feature
            name="搜索场景"
            title={"想找的页面\n快速定位"}
            description={"网址、标题、拼音首字母\n都可以用来搜索"}
            detail={"跨窗口检索\n彩色窗口按钮随时筛选"}
            number="2"
            asset="02-search"
            accent="#3e75c6"
            video
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence
          name="重复标签清理"
          durationInFrames={8 * fps}
        >
          <Feature
            name="去重场景"
            title={"重复的标签\n确认后清理"}
            description={"选择同窗口或跨窗口\n先看数量，再执行"}
            detail={"仅去除完整网址一致的标签\n保留最近访问的一份"}
            number="3"
            asset="03-dedupe"
            accent="#ba6683"
            video
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence name="旧标签清理" durationInFrames={8 * fps}>
          <Feature
            name="清理场景"
            title={"旧标签清理\n范围由你决定"}
            description={"按最近访问时间筛选\n清理前查看数量"}
            detail={"可选每 10 分钟自动清理\n固定、白名单标签受到保护"}
            number="4"
            asset="04-cleanup"
            accent="#4e9582"
            video
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence name="主题与设置" durationInFrames={8 * fps}>
          <Feature
            name="主题场景"
            title={"工作习惯\n自己设定"}
            description={"明亮、深色、自定义\n切换适合自己的界面"}
            detail={"分组规则、排序、最近访问\n在设置中统一调整"}
            number="5"
            asset="05-theme"
            accent="#7766b5"
            video
            dark
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence name="侧边栏管理" durationInFrames={8 * fps}>
          <Feature
            name="侧边栏场景"
            title={"一边浏览\n一边管理"}
            description={"在网页旁边打开侧边栏\n搜索、整理触手可及"}
            detail={"无需离开正在阅读的页面\n紧凑视图保留核心操作"}
            number="6"
            asset="06-sidepanel"
            accent="#5b8fce"
            video
            side
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence name="片尾" durationInFrames={3 * fps}>
          <Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </>
  );
};
