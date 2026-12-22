export const samples = [
  [
    "https://developer.mozilla.org/zh-CN/docs/Web/JavaScript",
    "JavaScript 基础指南 · MDN",
    "M",
    "#171717",
  ],
  [
    "https://developer.mozilla.org/zh-CN/docs/Web/CSS",
    "CSS 布局与样式 · MDN",
    "M",
    "#171717",
  ],
  [
    "https://developer.mozilla.org/zh-CN/docs/Web/HTML",
    "HTML 入门指南 · MDN",
    "M",
    "#171717",
  ],
  [
    "https://developer.mozilla.org/zh-CN/docs/Web/API",
    "Web API 参考 · MDN",
    "M",
    "#171717",
  ],
  ["https://web.dev/learn/css", "CSS 学习路径 · web.dev", "w", "#246bce"],
  [
    "https://web.dev/learn/javascript",
    "JavaScript 学习路径 · web.dev",
    "w",
    "#246bce",
  ],
  [
    "https://web.dev/articles/performance",
    "网页性能优化 · web.dev",
    "w",
    "#246bce",
  ],
  [
    "https://web.dev/articles/accessibility",
    "无障碍设计指南 · web.dev",
    "w",
    "#246bce",
  ],
  ["https://zh.wikipedia.org/wiki/天文学", "天文学 · 维基百科", "W", "#575a63"],
  ["https://zh.wikipedia.org/wiki/太阳系", "太阳系 · 维基百科", "W", "#575a63"],
  ["https://zh.wikipedia.org/wiki/行星", "行星 · 维基百科", "W", "#575a63"],
  ["https://zh.wikipedia.org/wiki/宇宙", "宇宙 · 维基百科", "W", "#575a63"],
  ["https://docs.python.org/3/tutorial/", "Python 入门教程", "P", "#3776ab"],
  ["https://docs.python.org/3/library/", "Python 标准库参考", "P", "#3776ab"],
  ["https://docs.python.org/3/reference/", "Python 语言参考", "P", "#3776ab"],
  ["https://docs.python.org/3/howto/", "Python 实用指南", "P", "#3776ab"],
  [
    "https://example.com/notes/design",
    "界面设计笔记 · 公开示例",
    "E",
    "#7962c9",
  ],
  ["https://example.com/notes/reading", "阅读清单 · 公开示例", "E", "#7962c9"],
  ["https://example.com/notes/ideas", "灵感收集 · 公开示例", "E", "#7962c9"],
];
export const windowSamples = [
  [0, 4, 8, 1, 5, 9, 2, 6, 10, 3, 7, 11, 0],
  [12, 13, 14, 15, 0],
  [16, 17, 18, 4],
];
export const sampleFor = (url) =>
  samples.find((s) => decodeURI(s[0]) === decodeURI(url));
export function sampleHtml(sample) {
  const [url, title] = sample;
  const host = new URL(url).hostname;
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${title}</title><link rel="icon" href="https://${host}/__demo-favicon.png"><style>*{box-sizing:border-box}body{margin:0;color:#20242e;background:#fff;font:16px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}header{border-bottom:1px solid #e9e9ef;padding:24px 32px;display:flex;justify-content:space-between;align-items:center}header b{font-size:24px}header span{font-size:13px;color:#757b87}main{display:grid;grid-template-columns:175px 1fr;max-width:1160px;margin:auto}aside{border-right:1px solid #eee;padding:32px 24px;color:#687080;line-height:2.6;font-size:14px}article{padding:36px 40px;max-width:780px}small{color:#777}h1{font-size:34px;letter-spacing:-1px;margin:16px 0 24px}p{line-height:1.9;color:#5d6470}h2{margin-top:30px}pre{background:#f5f7fa;border:1px solid #e9ecf2;border-radius:8px;padding:20px;color:#305187;font:14px/1.8 monospace}.note{padding:14px 20px;background:#f1f5ff;border-left:3px solid #6f83d4;font-size:13px}</style></head><body><header><b>${host}</b><span>学习 · 文档 · 参考</span></header><main><aside>文档导航<br>入门指南<br>基础概念<br>实践与示例<br>参考资料</aside><article><small>文档 / 学习指南</small><h1>${title.split(" · ")[0]}</h1><p>从基础概念开始，了解常见用法，逐步构建清晰、高效的学习路径。</p><div class="note">公开示例内容 · 此页面仅用于演示标签管理效果。</div><h2>概览</h2><p>把相关资料放在一起，让查找和阅读更轻松。你可以一边浏览页面，一边使用 PowerfulTab 侧边栏整理和搜索标签。</p><pre>const topics = ['学习', '实践', '探索'];\n\ntopics.forEach(topic => {\n  console.log(topic);\n});</pre><h2>继续学习</h2><p>选择适合自己的主题，循序渐进地阅读与实践。</p></article></main></body></html>`;
}
