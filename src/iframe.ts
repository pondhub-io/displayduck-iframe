import {
  signal,
  Widget,
  type WidgetConfigValues,
  type WritableSignal,
} from '@displayduck/base';

type IframeConfig = WidgetConfigValues & {
  url?: string;
  refreshInterval?: number;
};

const isLocalhostUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    const hostname = url.hostname.toLowerCase();
    return hostname === 'localhost'
      || hostname === '127.0.0.1'
      || hostname === '[::1]'
      || hostname === '::1';
  } catch {
    return false;
  }
};

export class DisplayDuckWidget extends Widget<IframeConfig> {
  public readonly frameUrl: WritableSignal<string | null> = signal(null);
  public readonly showEmbedError: WritableSignal<boolean> = signal(false);
  public readonly embedErrorMessage: WritableSignal<string> = signal('');

  private refreshTimer: ReturnType<typeof setInterval> | null = null;
  private watchdogTimer: ReturnType<typeof setTimeout> | null = null;
  private validationId = 0;
  private destroyed = false;

  public onInit(): void {
    // A worker can't inspect a mounted <iframe>'s contentWindow (no DOM
    // access at all), so the old about:blank/chrome-error: post-load
    // inspection is gone -- 'load' now just clears the watchdog, and the
    // network.checkIframeEmbeddable() preflight below plus the real
    // 'error' event are what catch embed failures.
    this.on('load', 'iframe[data-displayduck-iframe]', () => {
      if (this.watchdogTimer !== null) {
        clearTimeout(this.watchdogTimer);
        this.watchdogTimer = null;
      }
      this.showEmbedError.set(false);
    });
    this.on('error', 'iframe[data-displayduck-iframe]', () => {
      this.showError('This page could not be loaded in the embedded frame.');
    });
    this.updateFrame();
  }

  public onUpdate(): void {
    this.updateFrame();
  }

  public onDestroy(): void {
    this.destroyed = true;
    this.clearTimers();
  }

  private updateFrame(): void {
    this.clearTimers();
    const url = String(this.config.url ?? '').trim();
    if (!url) {
      this.frameUrl.set(null);
      this.showError('Enter a URL in the widget settings.');
      return;
    }

    const hasNetworkAccess = this.permissions.has('network');
    if (isLocalhostUrl(url) && !hasNetworkAccess) {
      this.frameUrl.set(null);
      this.showError('Enable network access in widget settings.');
      return;
    }

    const currentValidation = ++this.validationId;
    this.frameUrl.set(url);
    this.showEmbedError.set(false);
    this.embedErrorMessage.set('');
    this.watchdogTimer = setTimeout(() => {
      if (currentValidation === this.validationId) {
        this.showError('The embedded page did not finish loading.');
      }
    }, 6000);

    if (hasNetworkAccess) {
      void this.network.checkIframeEmbeddable(url)
        .then((result) => {
          if (currentValidation !== this.validationId || result?.embeddable !== false) return;
          this.showError(`${url} doesn't allow to run in an iframe.`);
        })
        .catch((error) => {
          console.warn('[DisplayDuck iFrame] embed preflight failed', error);
        });
    }

    const seconds = Number(this.config.refreshInterval ?? 0);
    if (Number.isFinite(seconds) && seconds > 0) {
      this.refreshTimer = setInterval(() => {
        const separator = url.includes('?') ? '&' : '?';
        this.frameUrl.set(`${url}${separator}displayduck_refresh=${Date.now()}`);
      }, Math.max(1, seconds) * 1000);
    }
  }

  private showError(message: string): void {
    if (this.destroyed) return;
    if (this.watchdogTimer !== null) {
      clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
    this.embedErrorMessage.set(message);
    this.showEmbedError.set(true);
  }

  private clearTimers(): void {
    if (this.refreshTimer !== null) clearInterval(this.refreshTimer);
    if (this.watchdogTimer !== null) clearTimeout(this.watchdogTimer);
    this.refreshTimer = null;
    this.watchdogTimer = null;
  }
}
