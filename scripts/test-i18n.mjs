import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import vm from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Load project TypeScript in memory; no generated test files or extra packages.
function loader(overrides = {}, globals = {}) {
  const cache = new Map();
  const load = (file) => {
    const path = resolve(root, file);
    if (cache.has(path)) return cache.get(path);
    const exports = {};
    cache.set(path, exports);
    const context = {
      exports, URL, console, setTimeout, clearTimeout, ...globals,
      require(name) {
        if (name in overrides) return overrides[name];
        if (name.endsWith('.css')) return {};
        if (!name.startsWith('.')) return require(name);
        const base = resolve(dirname(path), name);
        const target = [base, `${base}.ts`, `${base}.tsx`].find(existsSync);
        if (!target) throw new Error(`Missing module: ${name}`);
        return load(target);
      },
    };
    const output = ts.transpileModule(readFileSync(path, 'utf8'), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    vm.runInNewContext(output, context, { filename: path });
    return exports;
  };
  return load;
}

const load = loader();
const { en, zhCN, normalizeLanguage, createTranslator } = load('src/core/i18n.ts');
const defaultSettings = {
  language: 'en', groupMode: 'domain', theme: 'light', sortScope: 'perWindow',
  customThemeColor: '#292a2d',
  pathDomainWhitelist: ['path.example.com'], domainPathWhitelist: ['domain.example.com'],
  minGroupTabs: 3, maxGroupCount: 15, groupTabSort: 'accessed', searchHistoryCount: 1, searchClearTimeoutSeconds: 60,
};

test('both dictionaries cover the same keys and interpolation parameters', () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zhCN).sort());
  for (const key of Object.keys(en)) {
    assert.ok(en[key].trim() && zhCN[key].trim(), key);
    assert.ok(!/\p{Script=Han}/u.test(en[key]), `Non-English default message: ${key}`);
    const placeholders = (value) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    assert.deepEqual(placeholders(en[key]), placeholders(zhCN[key]), key);
  }
  assert.equal(createTranslator()('grouped', { tabs: 4, groups: 2 }), 'Grouped 4 tabs · 2 groups');
  assert.equal(createTranslator('zh-CN')('grouped', { tabs: 4, groups: 2 }), '已分组 4 个标签 · 2 个组');
  assert.equal(createTranslator()('failed', { error: '$& {tabs}' }), 'Failed: $& {tabs}');
  assert.equal(normalizeLanguage('zh-CN'), 'zh-CN');
  for (const value of [undefined, null, '', 'fr', 1, {}]) assert.equal(normalizeLanguage(value), 'en');
});

test('language defaults, normalization, and persistence preserve existing preferences', async () => {
  const stored = { 'powerfultab.settings': { ...defaultSettings } };
  delete stored['powerfultab.settings'].language;
  const storage = loader({ './storage-migration': { migrateStorage: async () => {} } }, {
    chrome: { storage: { local: {
      get: async (key) => ({ [key]: stored[key] }),
      set: async (value) => Object.assign(stored, value),
    } } },
  })('src/core/storage.ts');
  assert.equal((await storage.getSettings()).language, 'en');
  await storage.setSettings({ language: 'zh-CN' });
  assert.equal((await storage.getSettings()).language, 'zh-CN');
  assert.equal(stored['powerfultab.settings'].pathDomainWhitelist[0], 'path.example.com');
  assert.equal(stored['powerfultab.settings'].searchClearTimeoutSeconds, 60);
  await storage.setSettings({ language: 'invalid' });
  assert.equal((await storage.getSettings()).language, 'en');
});

test('custom theme persists while saved light/dark themes and unrelated preferences are preserved', async () => {
  const stored = {};
  const storage = loader({ './storage-migration': { migrateStorage: async () => {} } }, {
    chrome: { storage: { local: {
      get: async (key) => ({ [key]: stored[key] }),
      set: async (value) => Object.assign(stored, value),
    } } },
  })('src/core/storage.ts');
  assert.equal((await storage.getSettings()).theme, 'light');
  assert.equal((await storage.getSettings()).customThemeColor, '#292a2d');
  stored['powerfultab.settings'] = { ...defaultSettings, theme: 'dark' };
  assert.equal((await storage.getSettings()).theme, 'dark');
  await storage.setSettings({ theme: 'custom', customThemeColor: '#AABBCC' });
  assert.equal((await storage.getSettings()).theme, 'custom');
  assert.equal((await storage.getSettings()).customThemeColor, '#aabbcc');
  assert.equal(stored['powerfultab.settings'].language, 'en');
  assert.equal(stored['powerfultab.settings'].domainPathWhitelist[0], 'domain.example.com');
  await storage.setSettings({ theme: 'light' });
  assert.equal((await storage.getSettings()).theme, 'light');
  for (const invalid of ['browser', 'system', '', null, 123]) {
    stored['powerfultab.settings'].theme = invalid;
    assert.equal((await storage.getSettings()).theme, 'light');
    await storage.setSettings({ theme: invalid });
    assert.equal(stored['powerfultab.settings'].theme, 'light');
  }
});

test('custom colors remain readable across light, dark, and saturated backgrounds', () => {
  const { getThemeAppearance, isThemeColor, normalizeThemeColor, themeContrast } = load('src/core/theme.ts');
  assert.equal(themeContrast('#000000', '#ffffff'), 21);
  assert.equal(normalizeThemeColor('#AABBCC'), '#aabbcc');
  for (const value of ['red', '#fff', '#zzzzzz', 'url(example.com)', null, 123]) {
    assert.equal(isThemeColor(value), false);
    assert.equal(normalizeThemeColor(value), '#292a2d');
  }
  for (const r of [0, 64, 128, 192, 255]) {
    for (const g of [0, 64, 128, 192, 255]) {
      for (const b of [0, 64, 128, 192, 255]) {
        const color = '#' + [r, g, b].map((channel) => channel.toString(16).padStart(2, '0')).join('');
        const { style } = getThemeAppearance('custom', color);
        assert.equal(style['--custom-bg'], color);
        for (const bg of ['--custom-bg', '--custom-surface', '--custom-surface-2']) {
          for (const fg of ['--custom-fg', '--custom-muted']) {
            assert.ok(themeContrast(style[bg], style[fg]) >= 4.5, `${color}: ${bg}/${fg}`);
          }
        }
      }
    }
  }
  assert.equal(getThemeAppearance('light', '#000000').className, 'powerful-light');
  assert.equal(getThemeAppearance('dark', '#ffffff').className, 'powerful-dark');
});

test('settings, controls, hints, search, and empty states render in both languages', () => {
  const SettingsDialog = load('src/components/SettingsDialog.tsx').default;
  const TabSearch = load('src/dashboard/components/TabSearch.tsx').default;
  const CardGrid = load('src/dashboard/components/CardGrid.tsx').default;
  const MoveTabDialog = load('src/components/MoveTabDialog.tsx').default;
  const { I18nProvider } = load('src/components/I18nProvider.tsx');
  const render = (language, element) => renderToStaticMarkup(React.createElement(I18nProvider, { language }, element));
  for (const language of ['en', 'zh-CN']) {
    const t = createTranslator(language);
    for (const groupMode of ['domain', 'path']) {
      const html = renderToStaticMarkup(React.createElement(SettingsDialog, {
        settings: { ...defaultSettings, language, groupMode }, onSave: async () => {}, onClose() {},
      }));
      assert.ok(html.includes(t('settings')) && html.includes(t('save')));
      assert.ok(html.includes(`<option value="custom">${t('customTheme')}</option>`));
      assert.ok(html.includes(`>${t(groupMode === 'path' ? 'pathWhitelist' : 'domainWhitelist')}</label>`));
      assert.ok(!html.includes(`>${t(groupMode === 'path' ? 'domainWhitelist' : 'pathWhitelist')}</label>`));
      assert.equal((html.match(/class="powerful-settings__help-icon"/g) ?? []).length, 7);
      assert.ok(!/default|默认/i.test(html), 'Hints do not repeat default values');
      if (language === 'en') assert.ok(!/\p{Script=Han}/u.test(html.replace('简体中文', '')));
    }
    const search = render(language, React.createElement(TabSearch, { query: 'keep me', onQuery() {}, historyCount: 1, clearTimeoutSeconds: 60 }));
    assert.ok(search.includes(t('searchPlaceholder')) && search.includes('keep me'));
    const empty = render(language, React.createElement(CardGrid, {
      tabs: [], searchQuery: '', lastAccessed: {}, createdAt: {}, groupTabSort: 'accessed', orderRevision: 0,
      groupByFirstPath: false, pathDomainWhitelist: new Set(), domainPathWhitelist: new Set(),
      minGroupTabs: 3, maxGroupCount: 15, collapsed: new Set(),
    }));
    assert.ok(empty.includes(t('quiet')) && empty.includes(t('nothingOpen')));
    const move = render(language, React.createElement(MoveTabDialog, { tab: { id: 1, title: 'Original title', url: 'https://example.com' }, onMoved() {}, onClose() {} }));
    assert.ok(move.includes(t('moveTab')) && move.includes(t('loadingWindows')) && move.includes('Original title'));
  }
});

test('language and theme fields have no hint marker or description association', () => {
  const SettingsDialog = load('src/components/SettingsDialog.tsx').default;
  for (const language of ['en', 'zh-CN']) {
    const html = renderToStaticMarkup(React.createElement(SettingsDialog, {
      settings: { ...defaultSettings, language }, onSave: async () => {}, onClose() {},
    }));
    const selects = [...html.matchAll(/<select[^>]*>/g)].map((match) => match[0]);
    assert.equal(selects.length, 4);
    assert.ok(!selects[0].includes('aria-describedby'), 'Language has no description');
    assert.ok(!selects[3].includes('aria-describedby'), 'Theme has no description');
    assert.ok(selects[1].includes('aria-describedby') && selects[2].includes('aria-describedby'));
  }
});

test('deduplication defaults to each window and only combines windows when selected', () => {
  const { dedupe } = load('src/core/dedupe.ts');
  const tabs = [
    { id: 1, windowId: 1, url: 'https://example.com/?a=1&b=2#one' },
    { id: 2, windowId: 1, url: 'https://example.com/?a=1&b=2#one' },
    { id: 3, windowId: 2, url: 'https://example.com/?a=1&b=2#one' },
    { id: 4, windowId: 2, url: 'https://example.com/?a=1&b=2#one' },
    { id: 5, windowId: 1, url: 'https://example.com/?b=2&a=1#one' },
    { id: 6, windowId: 1, url: 'https://example.com/?a=1&b=2#two' },
  ];
  const visits = { 1: 10, 2: 20, 3: 30, 4: 40, 5: 50, 6: 60 };
  assert.deepEqual(Array.from(dedupe(tabs, visits)), [1, 3]);
  assert.deepEqual(Array.from(dedupe(tabs, visits, 'perWindow')), [1, 3]);
  assert.deepEqual(Array.from(dedupe(tabs, visits, 'allWindows')), [3, 2, 1]);
  assert.deepEqual(Array.from(dedupe(tabs, visits, 'invalid')), [1, 3]);
  assert.deepEqual(Array.from(dedupe([tabs[0], tabs[1]], {})), [2]);
  assert.deepEqual(tabs.map(tab => tab.id), [1, 2, 3, 4, 5, 6]);
});

test('deduplication applies the requested scope, protects tabs, and reports removal failures', async () => {
  const tabs = [1, 2, 3, 4, 5, 6, 7].map(id => ({
    id, windowId: id < 3 ? 1 : 2, url: id > 5 ? 'https://protected.example/' : 'https://example.com/',
    pinned: id === 5, active: false, index: id,
  }));
  let removed = [], failure = false;
  const { dedupeOnly, getDedupeTabIds } = loader({
    './storage': { async getLastAccessedMap() { return { 1: 10, 2: 20, 3: 30, 4: 40, 5: 50 }; },
      async getWhitelist() { return { urls: ['https://protected.example/'] }; } },
  }, { chrome: { tabs: { async query() { return tabs; }, async remove(ids) {
    if (failure) throw new Error('Removal failed');
    removed = Array.from(ids);
  } } } })('src/core/tabs.ts');
  assert.deepEqual(Array.from(await getDedupeTabIds()), [1, 3]); assert.deepEqual(removed, []);
  assert.deepEqual(Array.from(await getDedupeTabIds('allWindows')), [3, 2, 1]); assert.deepEqual(removed, []);
  assert.equal(await dedupeOnly(), 2); assert.deepEqual(removed, [1, 3]);
  assert.equal(await dedupeOnly('allWindows'), 3); assert.deepEqual(removed, [3, 2, 1]);
  tabs.push({ id: 8, windowId: 1, url: 'https://example.com/', pinned: false, active: false, index: 8 });
  tabs[0].pinned = true;
  assert.equal(await dedupeOnly('allWindows', [3, 2, 1]), 2); assert.deepEqual(removed, [3, 2]);
  assert.equal(await dedupeOnly('allWindows', []), 0);
  failure = true;
  await assert.rejects(dedupeOnly('perWindow'), /Removal failed/);
});

function find(node, predicate) {
  if (!node || typeof node !== 'object') return;
  if (predicate(node)) return node;
  for (const child of [node.props?.children].flat()) {
    const found = find(child, predicate);
    if (found) return found;
  }
}

function dedupeDialogHarness(language, getDedupeTabIds, onConfirm) {
  let slots = [], index = 0, dirty = false, pending = [], tree, closes = 0;
  const t = createTranslator(language);
  const react = { ...React,
    useState(initial) {
      const i = index++; slots[i] ??= { value: initial };
      return [slots[i].value, value => {
        slots[i].value = typeof value === 'function' ? value(slots[i].value) : value;
        dirty = true;
      }];
    },
    useRef(initial) { const i = index++; return slots[i] ??= { current: initial }; },
    useEffect(fn, deps) {
      const i = index++, old = slots[i];
      if (!old || deps.some((value, j) => !Object.is(value, old.deps[j]))) {
        pending.push(() => { old?.cleanup?.(); slots[i] = { deps, cleanup: fn() }; });
      }
    },
  };
  const Dialog = loader({ react, '../core/tabs': { getDedupeTabIds },
    './I18nProvider': { useI18n: () => t },
  }, { Error })('src/components/DedupeDialog.tsx').default;
  const render = () => {
    do {
      dirty = false; index = 0;
      tree = Dialog({ onConfirm, onClose() { closes++; } });
      const effects = pending; pending = []; effects.forEach(fn => fn());
    } while (dirty);
    return tree;
  };
  return { render, async settle() { await new Promise(resolve => setImmediate(resolve)); return render(); },
    get closes() { return closes; }, dispose() { slots.forEach(slot => slot.cleanup?.()); },
  };
}

const submitDedupe = tree => find(tree, n => n.type === 'form').props.onSubmit({ preventDefault() {} });
const dedupeButton = tree => find(tree, n => n.type === 'button' && n.props.type === 'submit');

test('deduplication dialog previews counts and confirms the selected scope once with cancellation and errors', async () => {
  for (const language of ['en', 'zh-CN']) {
    const t = createTranslator(language), calls = [];
    let resolveConfirm;
    const h = dedupeDialogHarness(language, async scope => scope === 'perWindow' ? [1] : [1, 3],
      (scope, ids) => { calls.push({ scope, ids }); return new Promise(resolve => { resolveConfirm = resolve; }); });
    let tree = h.render();
    assert.equal(dedupeButton(tree).props.disabled, true);
    submitDedupe(tree); assert.deepEqual(calls, []);
    tree = await h.settle();
    assert.equal(find(tree, n => n.props?.value === 'perWindow').props['aria-pressed'], true);
    assert.equal(find(tree, n => n.props?.value === 'allWindows').props['aria-pressed'], false);
    assert.equal(find(tree, n => n.props?.type === 'radio'), undefined);
    assert.equal(find(tree, n => n.props?.role === 'status'), undefined);
    assert.equal(dedupeButton(tree).props.children, t('dedupeCount', { count: 1 }));
    find(tree, n => n.type === 'button' && n.props.children === t('cancel')).props.onClick();
    find(tree, n => n.type === 'dialog').props.onCancel({ preventDefault() {} });
    const surface = { getBoundingClientRect() { return { left: 0, right: 10, top: 0, bottom: 10 }; } };
    find(tree, n => n.type === 'dialog').props.onClick({ target: surface, currentTarget: surface, clientX: 20, clientY: 20 });
    assert.equal(h.closes, 3); assert.deepEqual(calls, []);
    find(tree, n => n.props?.value === 'allWindows').props.onClick(); tree = h.render();
    assert.equal(dedupeButton(tree).props.disabled, true);
    tree = await h.settle();
    assert.equal(find(tree, n => n.props?.role === 'status'), undefined);
    assert.equal(dedupeButton(tree).props.children, t('dedupeCount', { count: 2 }));
    let focused;
    const keyDown = key => find(tree, n => n.props?.value === 'allWindows').props.onKeyDown({ key,
      preventDefault() {}, currentTarget: { parentElement: { querySelector(selector) {
        return { focus() { focused = selector; } };
      } } },
    });
    keyDown('Home'); tree = h.render(); tree = await h.settle();
    assert.equal(find(tree, n => n.props?.value === 'perWindow').props['aria-pressed'], true);
    assert.equal(focused, '[value="perWindow"]');
    keyDown('ArrowDown'); tree = h.render(); tree = await h.settle();
    submitDedupe(tree); submitDedupe(tree); tree = h.render();
    assert.deepEqual(calls, [{ scope: 'allWindows', ids: [1, 3] }]);
    assert.equal(find(tree, n => n.props?.value === 'perWindow').props.disabled, true);
    assert.equal(dedupeButton(tree).props.disabled, true);
    let prevented = false;
    find(tree, n => n.type === 'dialog').props.onCancel({ preventDefault() { prevented = true; } });
    find(tree, n => n.type === 'dialog').props.onClick({ target: surface, currentTarget: surface, clientX: 20, clientY: 20 });
    assert.equal(prevented, true); assert.equal(h.closes, 3);
    resolveConfirm(); tree = await h.settle(); assert.equal(h.closes, 4); h.dispose();
    const failure = dedupeDialogHarness(language, async () => [7], async () => { throw new Error('Removal failed'); });
    failure.render(); tree = await failure.settle();
    assert.equal(find(tree, n => n.props?.value === 'perWindow').props['aria-pressed'], true);
    submitDedupe(tree); tree = await failure.settle();
    assert.equal(failure.closes, 0);
    assert.ok(find(tree, n => n.props?.role === 'alert').props.children.includes('Removal failed'));
    assert.equal(dedupeButton(tree).props.disabled, false); failure.dispose();
  }
});

test('deduplication preview ignores stale scope results and blocks empty or failed previews', async () => {
  const requests = [], calls = [];
  const h = dedupeDialogHarness('zh-CN', scope => new Promise((resolve, reject) => { requests.push({ scope, resolve, reject }); }),
    async (scope, ids) => { calls.push({ scope, ids }); });
  let tree = h.render();
  find(tree, n => n.props?.value === 'allWindows').props.onClick(); tree = h.render();
  requests[1].resolve([]); tree = await h.settle();
  assert.equal(dedupeButton(tree).props.children, '去重 0 个标签');
  requests[0].resolve([1, 2, 3]); tree = await h.settle();
  assert.equal(dedupeButton(tree).props.disabled, true);
  assert.equal(find(tree, n => n.props?.role === 'status'), undefined);
  submitDedupe(tree); assert.deepEqual(calls, []);
  find(tree, n => n.props?.value === 'perWindow').props.onClick(); tree = h.render();
  requests[2].reject(new Error('Preview failed')); tree = await h.settle();
  assert.ok(find(tree, n => n.props?.role === 'alert').props.children.includes('Preview failed'));
  assert.equal(dedupeButton(tree).props.disabled, true);
  submitDedupe(tree); assert.deepEqual(calls, []); h.dispose();
});

test('dashboard and popup open deduplication choices before sending the selected scope', async () => {
  for (const file of ['src/dashboard/Dashboard.tsx', 'src/popup/Popup.tsx']) {
    let slots = [{ ...defaultSettings }], index = 0;
    const messages = [];
    const mockReact = { ...React, useEffect() {}, useLayoutEffect() {}, useMemo: fn => fn(), useRef: () => ({ current: null }),
      useState(initial) {
        const i = index++;
        if (!(i in slots)) slots[i] = typeof initial === 'function' ? initial() : initial;
        return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }];
      },
    };
    const View = loader({ react: mockReact, '../core/storage': { async getSettings() { return defaultSettings; }, async getCreatedAtMap() { return {}; } },
      '../core/tabs': { async queryAllTabs() { return []; } },
    }, { chrome: { runtime: { sendMessage(message, callback) { messages.push(message); callback({ ok: true, data: message.type === 'dedupeOnly' ? { closed: 2 } : {} }); } },
      tabs: { async query() { return []; } }, windows: { async getLastFocused() { return { id: 1 }; }, async getCurrent() { return { id: 1 }; } },
    } })(file).default;
    const render = () => { index = 0; return View(); };
    const open = () => {
      const tree = render();
      if (file.includes('Dashboard')) find(tree, n => typeof n.props?.onDedupe === 'function').props.onDedupe();
      else find(tree, n => n.type === 'button' && n.props['aria-label'] === 'Deduplicate').props.onClick();
      return find(render(), n => n.type?.name === 'DedupeDialog');
    };
    let dialog = open(); assert.ok(dialog); assert.equal(messages.length, 0);
    dialog.props.onClose(); assert.equal(messages.length, 0);
    for (const scope of ['perWindow', 'allWindows']) {
      dialog = open(); await dialog.props.onConfirm(scope, [1, 3]); dialog.props.onClose();
      const sent = messages.filter(message => message.type === 'dedupeOnly');
      assert.equal(sent.at(-1).payload.scope, scope); assert.deepEqual(Array.from(sent.at(-1).payload.previewIds), [1, 3]);
    }
  }
});

test('settings language and theme changes are drafts; Save applies and Cancel never saves', async () => {
  let slots = [], index = 0, saved, closes = 0;
  const mockReact = {
    ...React, useEffect() {}, useRef: () => ({ current: null }), useId: () => 'theme-note',
    useState(initial) {
      const i = index++;
      if (!(i in slots)) slots[i] = initial;
      return [slots[i], (value) => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }];
    },
  };
  const Dialog = loader({ react: mockReact })('src/components/SettingsDialog.tsx').default;
  const render = () => { index = 0; return Dialog({ settings: defaultSettings, onSave: async (value) => { saved = value; }, onClose: () => { closes++; } }); };
  let tree = render();
  find(tree, (n) => n.type === 'select' && n.props.value === 'en').props.onChange({ target: { value: 'zh-CN' } });
  tree = render();
  find(tree, (n) => n.type === 'select' && n.props.value === 'light').props.onChange({ target: { value: 'custom' } });
  tree = render();
  assert.ok(find(tree, (n) => n.props?.label === '语言'));
  find(tree, (n) => n.type === 'button' && n.props.type === 'button').props.onClick();
  assert.equal(saved, undefined); assert.equal(closes, 1); assert.equal(defaultSettings.language, 'en');
  assert.equal(defaultSettings.theme, 'light');
  slots = []; tree = render();
  find(tree, (n) => n.type === 'select' && n.props.value === 'en').props.onChange({ target: { value: 'zh-CN' } });
  tree = render();
  find(tree, (n) => n.type === 'select' && n.props.value === 'light').props.onChange({ target: { value: 'custom' } });
  tree = render(); find(tree, (n) => n.type === 'form').props.onSubmit({ preventDefault() {} });
  await Promise.resolve();
  assert.equal(saved.language, 'zh-CN'); assert.equal(saved.searchHistoryCount, 1);
  assert.equal(saved.theme, 'custom');
  assert.equal(saved.domainPathWhitelist[0], 'domain.example.com');
});

test('color input previews immediately without saving, ignores incomplete hex values, and saves the chosen color', async () => {
  let slots = [], index = 0, preview, saved, closed = 0;
  const mockReact = {
    ...React, useEffect() {}, useRef: () => ({ current: null }), useId: () => 'color-input',
    useState(initial) {
      const i = index++;
      if (!(i in slots)) slots[i] = initial;
      return [slots[i], (value) => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }];
    },
  };
  const Dialog = loader({ react: mockReact })('src/components/SettingsDialog.tsx').default;
  const render = () => {
    index = 0;
    return Dialog({ settings: defaultSettings, onPreview(value) { preview = value; },
      onSave: async (value) => { saved = value; }, onClose() { closed++; } });
  };
  let tree = render();
  find(tree, (node) => node.type === 'select' && node.props.value === 'light').props.onChange({ target: { value: 'custom' } });
  tree = render();
  find(tree, (node) => node.type === 'input' && node.props.type === 'color').props.onInput({ currentTarget: { value: '#fbf1dd' } });
  tree = render();
  assert.equal(preview.theme, 'custom'); assert.equal(preview.customThemeColor, '#fbf1dd');
  assert.equal(saved, undefined);
  assert.equal(defaultSettings.theme, 'light');
  assert.equal(defaultSettings.customThemeColor, '#292a2d');
  find(tree, (node) => node.type === 'input' && node.props.type === 'text').props.onChange({ target: { value: '#ff' } });
  tree = render();
  assert.equal(preview.customThemeColor, '#fbf1dd');
  assert.equal(find(tree, (node) => node.type === 'input' && node.props.type === 'text').props['aria-invalid'], true);
  find(tree, (node) => node.type === 'dialog').props.onCancel({ preventDefault() {} });
  assert.equal(closed, 1); assert.equal(saved, undefined);
  slots = []; tree = render();
  find(tree, (node) => node.type === 'select' && node.props.value === 'light').props.onChange({ target: { value: 'custom' } });
  tree = render();
  find(tree, (node) => node.type === 'input' && node.props.type === 'text').props.onChange({ target: { value: '#123ABC' } });
  tree = render();
  assert.equal(preview.customThemeColor, '#123abc');
  find(tree, (node) => node.type === 'form').props.onSubmit({ preventDefault() {} });
  await Promise.resolve();
  assert.equal(saved.theme, 'custom'); assert.equal(saved.customThemeColor, '#123abc');
});

test('dashboard and popup keep theme previews local, restore on close, and retain saved colors', async () => {
  for (const file of ['src/dashboard/Dashboard.tsx', 'src/popup/Popup.tsx']) {
    let slots = [{ ...defaultSettings }], index = 0;
    let stored = { ...defaultSettings }, writes = 0;
    const mockReact = {
      ...React, useEffect() {}, useLayoutEffect() {}, useMemo: (fn) => fn(), useRef: () => ({ current: null }),
      useState(initial) {
        const i = index++;
        if (!(i in slots)) slots[i] = typeof initial === 'function' ? initial() : initial;
        return [slots[i], (value) => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }];
      },
    };
    const View = loader({ react: mockReact, '../core/storage': {
      async setSettings(patch) { writes++; stored = { ...stored, ...patch }; return stored; },
    } })(file).default;
    const render = () => { index = 0; return View(); };
    const root = (tree) => find(tree, (node) => node.type === 'div' && /powerful-(dash|popup)/.test(node.props.className));
    const dialog = (tree) => find(tree, (node) => typeof node.props?.onPreview === 'function');
    const open = (tree) => {
      if (file.includes('Dashboard')) find(tree, (node) => typeof node.props?.onSettings === 'function').props.onSettings();
      else find(tree, (node) => node.type === 'button' && node.props.title === 'Settings').props.onClick();
      return dialog(render());
    };
    let tree = render();
    let settings = open(tree);
    settings.props.onPreview({ theme: 'custom', customThemeColor: '#fbf1dd' });
    tree = render();
    assert.ok(root(tree).props.className.includes('powerful-custom'));
    assert.equal(root(tree).props.style['--custom-bg'], '#fbf1dd');
    assert.equal(writes, 0); assert.equal(stored.theme, 'light');
    settings.props.onClose(); tree = render();
    assert.ok(!root(tree).props.className.includes('powerful-custom')); assert.equal(writes, 0);
    settings = open(tree);
    settings.props.onPreview({ theme: 'custom', customThemeColor: '#234567' });
    await settings.props.onSave({ ...stored, theme: 'custom', customThemeColor: '#234567' });
    settings.props.onClose(); tree = render();
    assert.equal(root(tree).props.style['--custom-bg'], '#234567');
    assert.equal(stored.customThemeColor, '#234567'); assert.equal(writes, 1);
  }
});

test('toolbar cycles all themes and describes the next choice in both languages', () => {
  let language;
  const Toolbar = loader({ react: { ...React, useEffect() {}, useRef: () => ({ current: null }) },
    '../../components/I18nProvider': { useI18n: () => createTranslator(language) },
  })('src/dashboard/components/Toolbar.tsx').default;
  for (language of ['en', 'zh-CN']) {
    const t = createTranslator(language);
    for (const [theme, target, key] of [['light', 'dark', 'switchDark'], ['dark', 'custom', 'switchCustom'], ['custom', 'light', 'switchLight']]) {
      let chosen;
      const tree = Toolbar({ theme, busy: false, hint: '', onTheme(value) { chosen = value; } });
      const button = find(tree, (node) => node.type === 'button' && node.props.title === t(key));
      assert.ok(button);
      assert.equal(button.props['aria-label'], t(key));
      button.props.onClick();
      assert.equal(chosen, target);
    }
  }
});

test('translated tab lists keep original user titles, URLs, and group labels', () => {
  const CardGrid = load('src/dashboard/components/CardGrid.tsx').default;
  const { I18nProvider } = load('src/components/I18nProvider.tsx');
  const tab = { id: 1, windowId: 2, url: 'https://data.example.com/dorado/instance', title: 'Original 百度 title',
    active: true, groupId: -1, pinned: false, index: 0 };
  for (const language of ['en', 'zh-CN']) {
    const html = renderToStaticMarkup(React.createElement(I18nProvider, { language }, React.createElement(CardGrid, {
      tabs: [tab], searchQuery: '', lastAccessed: { 1: Date.now() }, createdAt: { 1: 1 },
      groupTabSort: 'accessed', orderRevision: 0, groupByFirstPath: false,
      pathDomainWhitelist: new Set(), domainPathWhitelist: new Set(['data.example.com']),
      minGroupTabs: 1, maxGroupCount: 15, collapsed: new Set(), focusedWindowId: 2,
    })));
    const t = createTranslator(language);
    assert.ok(html.includes(tab.title) && html.includes(tab.url) && html.includes('data.dorado'));
    assert.ok(html.includes(t('duplicateTab')) && html.includes(t('closeGroup')) && html.includes(t('recent')));
    assert.ok(html.includes(t('justNow')) && html.includes(t('activeWindow', { id: 2 })));
  }
});

test('deduplicate buttons are icon-only with localized hover and accessible labels', () => {
  const Toolbar = load('src/dashboard/components/Toolbar.tsx').default;
  const { I18nProvider } = load('src/components/I18nProvider.tsx');
  for (const language of ['en', 'zh-CN']) {
    const t = createTranslator(language);
    const html = renderToStaticMarkup(React.createElement(I18nProvider, { language }, React.createElement(Toolbar, {
      busy: false, hint: t('grouped', { tabs: 4, groups: 2 }), theme: 'light', onTheme() {}, onDedupe() {}, onSettings() {}, onOrganize() {},
    })));
    const button = html.match(new RegExp(`<button[^>]*aria-label="${t('dedupe')}"[^>]*>([\\s\\S]*?)</button>`));
    assert.ok(button, 'Accessible deduplicate button exists');
    assert.ok(button[0].includes(t('dedupeTitle')));
    assert.ok(button[1].includes('<svg') && !button[1].includes(t('dedupe')));
    assert.ok(html.includes('class="powerful-dog" width="56" height="34"'), 'Compact puppy decoration is retained');
    assert.ok(html.indexOf('powerful-toolbar__group--right') < html.indexOf('class="powerful-toolbar__hint"'), 'Status occupies its own row after all controls');
    assert.ok(html.includes('role="status"'));
    const css = readFileSync(resolve(root, 'src/dashboard/dashboard.css'), 'utf8');
    assert.match(css, /\.powerful-toolbar__hint\s*\{\s*flex: 0 0 100%;/);
    assert.ok(!html.includes('class="powerful-cat"'));
  }
  const popup = readFileSync(resolve(root, 'src/popup/Popup.tsx'), 'utf8');
  assert.ok(popup.includes("aria-label={t('dedupe')}"));
  assert.ok(!popup.includes("<DedupeIcon />{t('dedupe')}"));
});

test('organize button keeps its label while busy in both languages', () => {
  const Toolbar = load('src/dashboard/components/Toolbar.tsx').default;
  const { I18nProvider } = load('src/components/I18nProvider.tsx');
  for (const language of ['en', 'zh-CN']) {
    const t = createTranslator(language);
    const renderButton = (busy) => {
      const html = renderToStaticMarkup(React.createElement(I18nProvider, { language }, React.createElement(Toolbar, {
        busy, hint: busy ? t('organizing') : '', theme: 'light',
        onTheme() {}, onDedupe() {}, onSettings() {}, onOrganize() {},
      })));
      const button = html.match(/<button[^>]*class="powerful-toolbar__primary"[^>]*>([\s\S]*?)<\/button>/);
      assert.ok(button);
      assert.ok(button[1].includes(`<span>${t('organize')}</span>`));
      assert.equal(button[0].includes('disabled=""'), busy);
      return button[1];
    };
    assert.equal(renderButton(false), renderButton(true));
  }
});

test('move destinations exclude the source and other browsing modes', async () => {
  let windows = [{ id: 1, incognito: false }, { id: 2, incognito: false }];
  const { getMoveDestinations } = loader({}, { chrome: {
    tabs: { get: async () => ({ windowId: 1, incognito: false }) },
    windows: { getAll: async () => windows },
  } })('src/core/move-tab.ts');
  assert.deepEqual(Array.from(await getMoveDestinations(10), (window) => window.id), [2]);
  windows = [...windows, { id: 4, incognito: false }, { id: 3, incognito: false }, { id: 5, incognito: true }];
  assert.deepEqual(Array.from(await getMoveDestinations(10), (window) => window.id), [2, 3, 4]);
  windows = [{ id: 1, incognito: false }, { id: 5, incognito: true }];
  assert.equal((await getMoveDestinations(10)).length, 0);
});

test('moving revalidates the destination and shows the moved tab', async () => {
  const calls = [];
  let destination = { type: 'normal', incognito: false, tabs: [{ id: 20, active: true }] };
  let moved = false;
  const { moveTabToWindow } = loader({}, { chrome: {
    tabs: {
      get: async () => ({ windowId: moved ? 2 : 1, incognito: false, active: moved }),
      move: async (id, options) => { calls.push([id, options.windowId, options.index]); moved = true; },
      update: async (id, options) => calls.push([id, options.active]),
    },
    windows: {
      get: async () => destination,
      update: async (id, options) => calls.push([id, options.focused]),
    },
  } })('src/core/move-tab.ts');
  await moveTabToWindow(10, 2);
  assert.deepEqual(calls, [[10, 2, -1], [10, true], [2, true]]);
  moved = false;
  destination = { ...destination, incognito: true };
  await assert.rejects(moveTabToWindow(10, 2), /same browsing mode/);
  assert.equal(calls.length, 3);
  destination = { ...destination, incognito: false, type: 'popup' };
  await assert.rejects(moveTabToWindow(10, 2), /normal window/);
  assert.equal(calls.length, 3);
});

function fakeClock() {
  let now = 0, nextId = 1;
  const timers = new Map();
  return {
    globals: {
      setTimeout(fn, delay) { const id = nextId++; timers.set(id, { at: now + delay, fn }); return id; },
      clearTimeout(id) { timers.delete(id); },
    },
    advance(ms, after = () => {}) {
      const end = now + ms;
      while (true) {
        const next = [...timers].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        now = next[1].at;
        timers.delete(next[0]); next[1].fn(); after();
      }
      now = end;
    },
    get size() { return timers.size; },
  };
}

test('presentation updates debounce 500ms while structural updates remain immediate', () => {
  const clock = fakeClock();
  let refreshes = 0;
  const { createTabUpdateRefresh } = loader({}, clock.globals)('src/dashboard/tab-update-refresh.ts');
  const handler = createTabUpdateRefresh(() => refreshes++);
  handler.onUpdated(1, { title: 'Title' });
  clock.advance(300);
  handler.onUpdated(2, { favIconUrl: 'icon.png', status: 'loading' });
  clock.advance(499); assert.equal(refreshes, 0);
  clock.advance(1); assert.equal(refreshes, 1);
  for (const change of [{ url: 'https://example.com/' }, { pinned: false }, { groupId: -1 }]) {
    handler.onUpdated(1, { status: 'complete' });
    handler.onUpdated(1, change);
    assert.equal(clock.size, 0, 'Immediate refresh cancels the pending presentation query');
  }
  assert.equal(refreshes, 4);
  handler.onUpdated(1, { title: 'Closed view' });
  handler.dispose(); clock.advance(1000);
  assert.equal(refreshes, 4, 'Unmount cancels outstanding queries');
});

function groupingHarness(initialTabs, initialRules = 'default') {
  const clock = fakeClock();
  let slots = [], index = 0, dirty = false, pending = [], output;
  let tabs = initialTabs, rules = initialRules;
  const react = {
    useState(initial) {
      const i = index++; slots[i] ??= { value: typeof initial === 'function' ? initial() : initial };
      return [slots[i].value, (value) => {
        slots[i].value = typeof value === 'function' ? value(slots[i].value) : value;
        dirty = true;
      }];
    },
    useRef(initial) { const i = index++; slots[i] ??= { current: initial }; return slots[i]; },
    useEffect(fn, deps) {
      const i = index++, old = slots[i];
      if (!old || deps.some((value, j) => !Object.is(value, old.deps[j]))) {
        pending.push(() => { old?.cleanup?.(); slots[i] = { deps, cleanup: fn() }; });
      }
    },
  };
  const { useDeletionDelayedGroups } = loader({ react }, clock.globals)('src/dashboard/components/useDeletionDelayedGroups.ts');
  const { groupByDomain, applyGroupingRules } = load('src/core/grouping.ts');
  const render = () => {
    do {
      dirty = false; index = 0;
      output = useDeletionDelayedGroups(tabs, applyGroupingRules(groupByDomain(tabs), 3, 15), rules);
      const effects = pending; pending = []; effects.forEach((fn) => fn());
    } while (dirty);
  };
  render();
  return {
    update(nextTabs, nextRules = rules) { tabs = nextTabs; rules = nextRules; render(); },
    advance(ms) { clock.advance(ms, () => { if (dirty) render(); }); },
    get groups() { return JSON.parse(JSON.stringify(output)); },
    dispose() { slots.forEach((slot) => slot.cleanup?.()); },
    get timers() { return clock.size; },
  };
}

const groupingTabs = () => [...Array(8)].map((_, i) => ({
  id: i + 1, windowId: 1, url: `https://${i < 4 ? 'a' : 'b'}.example.com/${i}`,
  title: `Tab ${i + 1}`, groupId: -1, index: i, pinned: false, active: false,
}));

test('deletion removes rows and counts immediately but holds grouping for 3s', () => {
  const initial = groupingTabs();
  const h = groupingHarness(initial);
  assert.deepEqual(h.groups.map((group) => group.key), ['a.example.com', 'b.example.com']);
  const remaining = initial.filter((tab) => tab.id !== 1 && tab.id !== 2);
  h.update(remaining);
  assert.deepEqual(h.groups.map((group) => group.key), ['a.example.com', 'b.example.com']);
  assert.equal(h.groups[0].tabs.length, 2);
  assert.ok(!h.groups.flatMap((group) => group.tabs).some((tab) => tab.id === 1 || tab.id === 2));
  h.advance(1000);
  const refreshed = remaining.map((tab) => ({ ...tab, title: 'New title', active: true, favIconUrl: 'new.png' }));
  h.update(refreshed); // Also models timer-driven refresh, activation, and search rerenders.
  assert.equal(h.groups[0].tabs[0].title, 'New title');
  h.advance(1999);
  assert.deepEqual(h.groups.map((group) => group.key), ['a.example.com', 'b.example.com']);
  h.advance(1);
  assert.deepEqual(h.groups.map((group) => group.key), ['b.example.com', '__other__']);
  h.dispose();
});

test('successive deletions restart the grouping delay without retaining closed rows', () => {
  const initial = groupingTabs();
  const h = groupingHarness(initial);
  h.update(initial.filter((tab) => tab.id !== 1));
  h.advance(2000);
  h.update(initial.filter((tab) => tab.id !== 1 && tab.id !== 2));
  h.advance(2999);
  assert.deepEqual(h.groups.map((group) => group.key), ['a.example.com', 'b.example.com']);
  h.advance(1);
  assert.deepEqual(h.groups.map((group) => group.key), ['b.example.com', '__other__']);
  h.dispose(); assert.equal(h.timers, 0);
});

test('additions, navigation, moves, and explicit grouping changes bypass deletion delay', () => {
  const initial = groupingTabs();
  const remaining = initial.filter((tab) => tab.id !== 1 && tab.id !== 2);
  const cases = [
    [remaining.concat({ ...initial[0], id: 9 }), 'default'],
    [remaining.map((tab) => tab.id === 3 ? { ...tab, url: 'https://c.example.com/' } : tab), 'default'],
    [remaining.map((tab) => tab.id === 3 ? { ...tab, windowId: 2 } : tab), 'default'],
    [remaining, 'changed-rules-or-organize'],
  ];
  for (const [next, rules] of cases) {
    const h = groupingHarness(initial);
    h.update(remaining); h.advance(1000);
    h.update(next, rules);
    const { groupByDomain, applyGroupingRules } = load('src/core/grouping.ts');
    const expected = applyGroupingRules(groupByDomain(next), 3, 15);
    assert.deepEqual(h.groups.map((group) => [group.key, group.tabs.map((tab) => tab.id)]),
      Array.from(expected, (group) => [group.key, Array.from(group.tabs, (tab) => tab.id)]));
    assert.equal(h.timers, 0);
    h.dispose();
  }
});

test('deleting every tab leaves no stale groups and cancels timers on unmount', () => {
  const h = groupingHarness(groupingTabs());
  h.update([]); assert.deepEqual(h.groups, []);
  h.dispose(); assert.equal(h.timers, 0);
});

test('changing language preserves the current query and auto-clear deadline', () => {
  let slots = [], index = 0, dirty = false, pending = [], tree, now = 0, nextId = 1, language = 'en';
  const timers = new Map();
  const props = { query: '', historyCount: 1, clearTimeoutSeconds: 60, onQuery(value) { props.query = value; dirty = true; } };
  const react = {
    useState(initial) {
      const i = index++; slots[i] ??= { value: initial };
      return [slots[i].value, (value) => { slots[i].value = typeof value === 'function' ? value(slots[i].value) : value; dirty = true; }];
    },
    useRef(initial) { const i = index++; slots[i] ??= { current: initial }; return slots[i]; },
    useEffect(fn, deps) {
      const i = index++, old = slots[i];
      if (!old || deps.some((value, j) => !Object.is(value, old.deps[j]))) pending.push(() => { old?.cleanup?.(); slots[i] = { deps, cleanup: fn() }; });
    },
  };
  const Search = loader({ react, '../../components/I18nProvider': { useI18n: () => createTranslator(language) },
    '../../core/storage': { getSearchHistory: async () => [], setSearchHistory: async () => {} },
  }, {
    Date: { now: () => now },
    setTimeout(fn, ms) { const id = nextId++; timers.set(id, { at: now + ms, fn }); return id; },
    clearTimeout(id) { timers.delete(id); },
    document: { visibilityState: 'visible', querySelector: () => null, addEventListener() {}, removeEventListener() {} },
    chrome: { runtime: { onMessage: { addListener() {}, removeListener() {} } } },
  })('src/dashboard/components/TabSearch.tsx').default;
  const render = () => { do { dirty = false; index = 0; tree = Search(props); const jobs = pending; pending = []; jobs.forEach((fn) => fn()); } while (dirty); };
  const advance = (ms) => {
    const end = now + ms;
    while (true) {
      const next = [...timers].filter(([, value]) => value.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      now = next[1].at; timers.delete(next[0]); next[1].fn(); if (dirty) render();
    }
    now = end;
  };
  render();
  find(tree, (n) => n.type === 'input').props.onChange({ target: { value: 'Original query' } }); render();
  advance(30000); language = 'zh-CN'; render();
  assert.equal(find(tree, (n) => n.type === 'input').props.placeholder, zhCN.searchPlaceholder);
  assert.equal(props.query, 'Original query');
  advance(29999); assert.equal(props.query, 'Original query'); advance(1); assert.equal(props.query, '');
  slots.forEach((slot) => slot.cleanup?.());
});

test('metadata and store listing respect character limits and use the declared permissions', () => {
  const src = readFileSync(resolve(root, 'manifest.config.ts'), 'utf8');
  const description = src.match(/description:\s*\n\s*'([^']+)'/)[1];
  assert.ok(description.length <= 132 && /\p{Script=Han}/u.test(description));
  const listing = readFileSync(resolve(root, 'release/02-store-listing.md'), 'utf8');
  const short = listing.match(/## 简短描述[^\n]*\n\n```text\n([^\n]+)/)[1];
  assert.ok(short.length <= 132);
  assert.equal(description, short);
  assert.ok(src.includes("permissions: ['tabs', 'tabGroups', 'sessions', 'storage', 'favicon', 'sidePanel', 'alarms']"));
  for (const path of ['index.html', 'sidepanel.html', 'popup.html']) assert.ok(readFileSync(resolve(root, path), 'utf8').includes('lang="en"'));
});
