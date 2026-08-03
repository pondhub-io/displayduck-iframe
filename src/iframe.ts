import { invoke } from '@tauri-apps/api/core';
import {
  signal,
  type WidgetContext,
  type WidgetPayload,
  type WritableSignal,
} from '@displayduck/base';

type IframeConfig = {
  url?: string;
  refreshInterval?: number;
};

const readConfig = (payload: WidgetPayload): IframeConfig => {
  const config = payload.config;
  return config && typeof config === 'object' ? config as IframeConfig : {};
};

const hasLocalhostAccessPermission = (payload: WidgetPayload): boolean => {
  const config = payload.config;
  return Boolean(
    config
      && typeof config === 'object'
      && (config as Record<string, unknown>).allowEventAccess === true,
  );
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

export class DisplayDuckWidget {
  public readonly config: WritableSignal<IframeConfig>;
  public readonly frameUrl: WritableSignal<string | null> = signal(null);
  public readonly showEmbedError: WritableSignal<boolean> = signal(false);
  public readonly embedErrorMessage: WritableSignal<string> = signal('');

  private refreshTimer: ReturnType<typeof setInterval> | null = null;
  private watchdogTimer: ReturnType<typeof setTimeout> | null = null;
  private validationId = 0;
  private destroyed = false;
  private payload: WidgetPayload;

  public constructor(private readonly ctx: WidgetContext) {
    this.payload = ctx.payload ?? {};
    this.config = signal(readConfig(ctx.payload ?? {}));
  }

  public onInit(): void {
    this.ctx.on('load', 'iframe[data-displayduck-iframe]', (_event, target) => {
      this.onIframeLoad(target as HTMLIFrameElement);
    });
    this.ctx.on('error', 'iframe[data-displayduck-iframe]', () => {
      this.showError('This page could not be loaded in the embedded frame.');
    });
    this.updateFrame();
  }

  public onUpdate(payload: WidgetPayload): void {
    this.payload = payload ?? {};
    this.config.set(readConfig(payload ?? {}));
    this.updateFrame();
  }

  public onDestroy(): void {
    this.destroyed = true;
    this.clearTimers();
  }

  private updateFrame(): void {
    this.clearTimers();
    const url = String(this.config().url ?? '').trim();
    if (!url) {
      this.frameUrl.set(null);
      this.showError('Enter a URL in the widget settings.');
      return;
    }

    const allowLocalhostAccess = hasLocalhostAccessPermission(this.payload);
    if (isLocalhostUrl(url) && !allowLocalhostAccess) {
      this.frameUrl.set(null);
      this.showError('Enable localhost access in widget settings.');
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

    void invoke<{ embeddable: boolean; reason?: string | null }>('pack_check_iframe_embeddable', {
      url,
      allowLocalhostAccess,
    })
      .then((result) => {
        if (currentValidation !== this.validationId || result?.embeddable !== false) return;
        this.showError(`${url} doesn't allow to run in an iframe.`);
      })
      .catch((error) => {
        console.warn('[DisplayDuck iFrame] embed preflight failed', error);
      });

    const seconds = Number(this.config().refreshInterval ?? 0);
    if (Number.isFinite(seconds) && seconds > 0) {
      this.refreshTimer = setInterval(() => {
        const separator = url.includes('?') ? '&' : '?';
        this.frameUrl.set(`${url}${separator}displayduck_refresh=${Date.now()}`);
      }, Math.max(1, seconds) * 1000);
    }
  }

  private onIframeLoad(frame: HTMLIFrameElement): void {
    if (this.destroyed) return;
    try {
      const href = frame.contentWindow?.location.href ?? '';
      if (/^(about:blank|about:srcdoc|chrome-error:|edge-error:)/i.test(href)) {
        this.showError('This page could not be loaded in the embedded frame.');
        return;
      }
    } catch {
      // Cross-origin frames throw when inspected; a load event is still a success.
    }
    if (this.watchdogTimer !== null) {
      clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
    this.showEmbedError.set(false);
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
