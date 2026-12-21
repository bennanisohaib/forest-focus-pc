import { describe, expect, it } from 'vitest';
import { aggregateScreenTime, isBrowserProcess, parseBrowserTab } from '../services/screenTimeService';
import type { ScreenTimeEntry } from '../types/forest';

describe('screenTime tracker helpers', () => {
  it('detects common browser processes', () => {
    expect(isBrowserProcess('chrome')).toBe(true);
    expect(isBrowserProcess('msedge')).toBe(true);
    expect(isBrowserProcess('Firefox')).toBe(true);
    expect(isBrowserProcess('Code')).toBe(false);
  });

  it('parses Chrome and Edge tab titles into site names and categories', () => {
    const yt = parseBrowserTab('Lo-fi Beats to Study To - YouTube - Google Chrome');
    expect(yt.siteName).toBe('YouTube');
    expect(yt.tabTitle).toBe('Lo-fi Beats to Study To - YouTube');
    expect(yt.defaultCategory).toBe('distracting');

    const gh = parseBrowserTab('facebook/react - GitHub - Microsoft Edge');
    expect(gh.siteName).toBe('GitHub');
    expect(gh.defaultCategory).toBe('productive');
  });

  it('aggregates app, site, and tab totals and respects category overrides', () => {
    const entries: ScreenTimeEntry[] = [
      {
        date: '2026-12-21',
        processName: 'Code',
        windowTitle: 'App.tsx - Forest',
        isBrowser: false,
        seconds: 1200,
      },
      {
        date: '2026-12-21',
        processName: 'chrome',
        windowTitle: 'React Tutorial - YouTube - Google Chrome',
        siteName: 'YouTube',
        isBrowser: true,
        seconds: 300,
      },
      {
        date: '2026-12-21',
        processName: 'chrome',
        windowTitle: 'openai/codex - GitHub - Google Chrome',
        siteName: 'GitHub',
        isBrowser: true,
        seconds: 600,
      },
    ];

    const agg = aggregateScreenTime(entries, { 'site:YouTube': 'productive' });
    expect(agg.totalSeconds).toBe(2100);
    expect(agg.apps[0].name).toBe('Code');
    expect(agg.sites.find((s) => s.siteName === 'YouTube')?.category).toBe('productive');
    expect(agg.tabs.length).toBe(2);
    expect(agg.byCategory.productive).toBe(2100);
  });

  it('supports ActivityWatch-style custom regex category rules', () => {
    const entries: ScreenTimeEntry[] = [
      {
        date: '2026-12-21',
        processName: 'chrome',
        windowTitle: 'YouTube Shorts - Funny Cats - Google Chrome',
        siteName: 'YouTube',
        isBrowser: true,
        seconds: 120,
      },
      {
        date: '2026-12-21',
        processName: 'chrome',
        windowTitle: 'TypeScript Handbook - Google Chrome',
        siteName: 'Web Browsing',
        isBrowser: true,
        seconds: 600,
      },
    ];
    const agg = aggregateScreenTime(entries, {}, [
      { id: 'r1', label: 'TS Study', pattern: 'typescript|handbook', category: 'productive' },
      { id: 'r2', label: 'Shorts', pattern: 'shorts', category: 'distracting' },
    ]);
    expect(agg.byCategory.productive).toBe(600);
    expect(agg.byCategory.distracting).toBe(120);
  });
});
