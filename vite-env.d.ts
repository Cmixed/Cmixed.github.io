/// <reference types="vite/client" />

interface Window {
  toggleTheme(): string;
  /** theme.js 暴露给设置面板（fab.ts，另一个 bundle）的唯一口子。 */
  themeFollow?: { get(): boolean; set(on: boolean): void };
}
