import type { CategoryRule, ScreenTimeCategory, ScreenTimeEntry } from '../types/forest';

const BROWSER_PROCESSES = new Set([
  'chrome',
  'msedge',
  'firefox',
  'brave',
  'opera',
  'opera_gx',
  'vivaldi',
  'arc',
]);

const KNOWN_SITES: Array<{ match: RegExp; site: string; category: ScreenTimeCategory }> = [
  { match: /github/i, site: 'GitHub', category: 'productive' },
  { match: /gitlab/i, site: 'GitLab', category: 'productive' },
  { match: /stack overflow/i, site: 'Stack Overflow', category: 'productive' },
  { match: /chatgpt|openai/i, site: 'ChatGPT', category: 'productive' },
  { match: /claude/i, site: 'Claude', category: 'productive' },
  { match: /gemini/i, site: 'Gemini', category: 'productive' },
  { match: /google docs|docs\.google/i, site: 'Google Docs', category: 'productive' },
  { match: /google sheets|sheets\.google/i, site: 'Google Sheets', category: 'productive' },
  { match: /google drive/i, site: 'Google Drive', category: 'productive' },
  { match: /notion/i, site: 'Notion', category: 'productive' },
  { match: /figma/i, site: 'Figma', category: 'productive' },
  { match: /linear/i, site: 'Linear', category: 'productive' },
  { match: /jira/i, site: 'Jira', category: 'productive' },
  { match: /coursera|udemy|edx|khan academy/i, site: 'Online Learning', category: 'productive' },
  { match: /mdn web docs|documentation|docs/i, site: 'Documentation', category: 'productive' },
  { match: /youtube/i, site: 'YouTube', category: 'distracting' },
  { match: /netflix/i, site: 'Netflix', category: 'distracting' },
  { match: /twitch/i, site: 'Twitch', category: 'distracting' },
  { match: /reddit/i, site: 'Reddit', category: 'distracting' },
  { match: /\b(twitter|x\.com|\/ x$|\bx\b)/i, site: 'X / Twitter', category: 'distracting' },
  { match: /instagram/i, site: 'Instagram', category: 'distracting' },
  { match: /tiktok/i, site: 'TikTok', category: 'distracting' },
  { match: /facebook/i, site: 'Facebook', category: 'distracting' },
  { match: /discord/i, site: 'Discord', category: 'distracting' },
  { match: /gmail|outlook|mail/i, site: 'Email', category: 'neutral' },
  { match: /whatsapp/i, site: 'WhatsApp', category: 'distracting' },
  { match: /spotify/i, site: 'Spotify', category: 'neutral' },
  { match: /google search| - google$/i, site: 'Google Search', category: 'neutral' },
  { match: /new tab/i, site: 'New Tab', category: 'neutral' },
];

const SITE_CATEGORY_MAP = new Map<string, ScreenTimeCategory>(
  KNOWN_SITES.map((s) => [s.site, s.category]),
);

const PRODUCTIVE_APPS = new Set([
  'code',
  'devenv',
  'webstorm64',
  'idea64',
  'pycharm64',
  'cursor',
  'antigravity',
  'winword',
  'excel',
  'powerpnt',
  'onenote',
  'notion',
  'obsidian',
  'acrobat',
  'windowsterminal',
  'powershell',
  'cmd',
  'wt',
  'figma',
  'forest',
  'forest-pc-portable-3.0.0',
]);

const DISTRACTING_APPS = new Set([
  'steam',
  'steamwebhelper',
  'epicgameslauncher',
  'discord',
  'spotify',
  'vlc',
  'netflix',
  'whatsapp',
  'telegram',
]);

// Reject nested quantifiers to guard against catastrophic backtracking (ReDoS).
const UNSAFE_REGEX = /(\([^)]*[+*][^)]*\)[+*])|(\.\*){3,}/;

export function isSafeRegexPattern(pattern: string): boolean {
  if (!pattern || pattern.length > 120) return false;
  if (UNSAFE_REGEX.test(pattern)) return false;
  try {
    new RegExp(pattern, 'i');
    return true;
  } catch {
    return false;
  }
}

export function isBrowserProcess(processName: string): boolean {
  return BROWSER_PROCESSES.has(processName.toLowerCase());
}

export function stripBrowserSuffix(windowTitle: string): string {
  return windowTitle
    .replace(
      /\s*[-—]\s*(Google Chrome|Microsoft Edge|Mozilla Firefox|Brave|Opera GX|Opera|Vivaldi|Arc)(\s*[-—].*)?$/i,
      '',
    )
    .trim();
}

export function parseBrowserTab(windowTitle: string): {
  tabTitle: string;
  siteName: string;
  defaultCategory: ScreenTimeCategory;
} {
  const tabTitle = stripBrowserSuffix(windowTitle) || 'Untitled Tab';
  for (const rule of KNOWN_SITES) {
    if (rule.match.test(tabTitle)) {
      return { tabTitle, siteName: rule.site, defaultCategory: rule.category };
    }
  }
  const parts = tabTitle.split(/\s+[-|—·]\s+/);
  const tail = parts.length > 1 ? parts[parts.length - 1].trim() : tabTitle.slice(0, 32);
  return { tabTitle, siteName: tail || 'Web Browsing', defaultCategory: 'neutral' };
}

export function classifyByRules(text: string, rules: CategoryRule[]): ScreenTimeCategory | null {
  const lower = text.toLowerCase();
  for (const r of rules) {
    const pattern = r.pattern.trim();
    if (!pattern) continue;
    if (isSafeRegexPattern(pattern)) {
      const re = new RegExp(pattern, 'i');
      if (re.test(text)) return r.category;
    } else if (pattern.length <= 120 && lower.includes(pattern.toLowerCase())) {
      return r.category;
    }
  }
  return null;
}

export function classifyEntry(
  key: string,
  processName: string,
  isBrowser: boolean,
  siteName: string | undefined,
  overrides: Record<string, ScreenTimeCategory>,
  rules: CategoryRule[] = [],
  windowTitle = '',
): ScreenTimeCategory {
  if (overrides[key]) return overrides[key];
  const proc = processName.toLowerCase();
  if (overrides[proc]) return overrides[proc];
  if (rules.length > 0) {
    const matched = classifyByRules(`${processName} ${siteName ?? ''} ${windowTitle}`, rules);
    if (matched) return matched;
  }
  if (isBrowser && siteName) {
    const siteCat = SITE_CATEGORY_MAP.get(siteName);
    if (siteCat) return siteCat;
  }
  if (PRODUCTIVE_APPS.has(proc)) return 'productive';
  if (DISTRACTING_APPS.has(proc)) return 'distracting';
  return 'neutral';
}

export function aggregateScreenTime(
  entries: ScreenTimeEntry[],
  overrides: Record<string, ScreenTimeCategory>,
  rules: CategoryRule[] = [],
): {
  totalSeconds: number;
  byCategory: Record<ScreenTimeCategory, number>;
  apps: Array<{ key: string; name: string; seconds: number; category: ScreenTimeCategory; isBrowser: boolean }>;
  tabs: Array<{ key: string; tabTitle: string; siteName: string; browser: string; seconds: number; category: ScreenTimeCategory }>;
  sites: Array<{ key: string; siteName: string; seconds: number; category: ScreenTimeCategory }>;
} {
  let totalSeconds = 0;
  const byCategory: Record<ScreenTimeCategory, number> = { productive: 0, neutral: 0, distracting: 0 };
  const appMap = new Map<string, { name: string; seconds: number; isBrowser: boolean }>();
  const tabMap = new Map<string, { tabTitle: string; siteName: string; browser: string; seconds: number }>();
  const siteMap = new Map<string, { siteName: string; seconds: number; browser: string }>();

  for (const e of entries) {
    totalSeconds += e.seconds;
    const procKey = e.processName.toLowerCase();
    const existingApp = appMap.get(procKey);
    if (existingApp) existingApp.seconds += e.seconds;
    else appMap.set(procKey, { name: e.processName, seconds: e.seconds, isBrowser: e.isBrowser });

    const cat = classifyEntry(
      e.siteName ? `site:${e.siteName}` : procKey,
      e.processName,
      e.isBrowser,
      e.siteName,
      overrides,
      rules,
      e.windowTitle,
    );
    byCategory[cat] += e.seconds;

    if (e.isBrowser) {
      const tabTitle = stripBrowserSuffix(e.windowTitle) || 'Untitled Tab';
      const siteName = e.siteName ?? parseBrowserTab(e.windowTitle).siteName;
      const tabKey = `tab:${tabTitle}`;
      const existingTab = tabMap.get(tabKey);
      if (existingTab) existingTab.seconds += e.seconds;
      else tabMap.set(tabKey, { tabTitle, siteName, browser: e.processName, seconds: e.seconds });

      const siteKey = `site:${siteName}`;
      const existingSite = siteMap.get(siteKey);
      if (existingSite) existingSite.seconds += e.seconds;
      else siteMap.set(siteKey, { siteName, seconds: e.seconds, browser: e.processName });
    }
  }

  return {
    totalSeconds,
    byCategory,
    apps: Array.from(appMap.entries())
      .map(([key, v]) => ({
        key,
        name: v.name,
        seconds: v.seconds,
        isBrowser: v.isBrowser,
        category: classifyEntry(key, v.name, false, undefined, overrides, rules),
      }))
      .sort((a, b) => b.seconds - a.seconds),
    tabs: Array.from(tabMap.entries())
      .map(([key, v]) => ({
        key,
        tabTitle: v.tabTitle,
        siteName: v.siteName,
        browser: v.browser,
        seconds: v.seconds,
        category: classifyEntry(`site:${v.siteName}`, v.browser, true, v.siteName, overrides, rules, v.tabTitle),
      }))
      .sort((a, b) => b.seconds - a.seconds),
    sites: Array.from(siteMap.entries())
      .map(([key, v]) => ({
        key,
        siteName: v.siteName,
        seconds: v.seconds,
        category: classifyEntry(key, v.browser, true, v.siteName, overrides, rules),
      }))
      .sort((a, b) => b.seconds - a.seconds),
  };
}
