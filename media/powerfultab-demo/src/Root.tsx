import { Composition, Folder, Still } from "remotion";
import { Demo } from "./Composition";
import { Feature } from "./Scenes";
import { Browser } from "./Browser";

export const RemotionRoot = () => (
  <>
    <Composition
      id="PowerfulTabDemo"
      component={Demo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={1566}
    />
    <Folder name="Core-images">
      <Still
        id="01-Organize"
        component={Feature}
        width={1280}
        height={800}
        defaultProps={{
          title: "标签分组\n一键完成",
          description: "相关网页自动归类\n浏览与查找更清晰",
          detail: "按域名或一级路径分组\n整理过程保留所有标签",
          number: "1",
          asset: "01-organize",
          accent: "#8b60ca",
        }}
      />
      <Still
        id="02-Search"
        component={Feature}
        width={1280}
        height={800}
        defaultProps={{
          title: "想找的页面\n快速定位",
          description: "网址、标题、拼音首字母\n都可以用来搜索",
          detail: "跨窗口检索\n彩色窗口按钮随时筛选",
          number: "2",
          asset: "02-search",
          accent: "#3e75c6",
        }}
      />
      <Still
        id="03-Dedupe"
        component={Feature}
        width={1280}
        height={800}
        defaultProps={{
          title: "重复的标签\n确认后清理",
          description: "选择同窗口或跨窗口\n先看数量，再执行",
          detail: "仅去除完整网址一致的标签\n保留最近访问的一份",
          number: "3",
          asset: "03-dedupe",
          accent: "#ba6683",
        }}
      />
      <Still
        id="04-Cleanup"
        component={Feature}
        width={1280}
        height={800}
        defaultProps={{
          title: "旧标签清理\n范围由你决定",
          description: "按最近访问时间筛选\n清理前查看数量",
          detail: "可选每 10 分钟自动清理\n固定、白名单标签受到保护",
          number: "4",
          asset: "04-cleanup",
          accent: "#4e9582",
        }}
      />
      <Still
        id="05-Theme"
        component={Feature}
        width={1280}
        height={800}
        defaultProps={{
          title: "工作习惯\n自己设定",
          description: "明亮、深色、自定义\n切换适合自己的界面",
          detail: "分组规则、排序、最近访问\n在设置中统一调整",
          number: "5",
          asset: "05-theme",
          accent: "#7766b5",
          dark: true,
        }}
      />
      <Still
        id="06-Sidepanel"
        component={Feature}
        width={1280}
        height={800}
        defaultProps={{
          title: "一边浏览\n一边管理",
          description: "在网页旁边打开侧边栏\n搜索、整理触手可及",
          detail: "无需离开正在阅读的页面\n紧凑视图保留核心操作",
          number: "6",
          asset: "06-sidepanel",
          accent: "#5b8fce",
          side: true,
        }}
      />
    </Folder>
    <Folder name="Browser-images">
      <Still
        id="Browser-Organize"
        component={Browser}
        width={1280}
        height={800}
        defaultProps={{ asset: "01-organize" }}
      />
      <Still
        id="Browser-Search"
        component={Browser}
        width={1280}
        height={800}
        defaultProps={{ asset: "02-search" }}
      />
      <Still
        id="Browser-Dedupe"
        component={Browser}
        width={1280}
        height={800}
        defaultProps={{ asset: "03-dedupe" }}
      />
      <Still
        id="Browser-Cleanup"
        component={Browser}
        width={1280}
        height={800}
        defaultProps={{ asset: "04-cleanup" }}
      />
      <Still
        id="Browser-Theme"
        component={Browser}
        width={1280}
        height={800}
        defaultProps={{ asset: "05-theme", dark: true }}
      />
      <Still
        id="Browser-Sidepanel"
        component={Browser}
        width={1280}
        height={800}
        defaultProps={{ asset: "06-sidepanel", side: true }}
      />
    </Folder>
  </>
);
