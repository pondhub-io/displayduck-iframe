const Y = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
class Z {
  pending = /* @__PURE__ */ new Map();
  subscribers = /* @__PURE__ */ new Map();
  constructor() {
    self.addEventListener("message", this.handleMessage);
  }
  call(e, t) {
    const r = Y(), n = { kind: "request", id: r, method: e, params: t };
    return new Promise((a, l) => {
      this.pending.set(r, { resolve: a, reject: l }), self.postMessage(n);
    });
  }
  emit(e, t) {
    const r = { kind: "event", method: e, params: t };
    self.postMessage(r);
  }
  subscribe(e, t) {
    let r = this.subscribers.get(e);
    return r || (r = /* @__PURE__ */ new Set(), this.subscribers.set(e, r)), r.add(t), () => {
      r?.delete(t);
    };
  }
  handleMessage = (e) => {
    const t = e.data;
    if (!(!t || typeof t != "object")) {
      if (t.kind === "response") {
        this.handleResponse(t);
        return;
      }
      t.kind === "push" && this.handlePush(t);
    }
  };
  handleResponse(e) {
    const t = this.pending.get(e.id);
    t && (this.pending.delete(e.id), e.ok ? t.resolve(e.result) : t.reject(new Error(e.error ?? "RPC call failed.")));
  }
  handlePush(e) {
    const t = this.subscribers.get(e.channel);
    if (t?.size)
      for (const r of [...t])
        r(e.payload);
  }
}
let T = null;
const ee = () => (T || (T = new Z()), T), D = /* @__PURE__ */ new Map(), te = (i) => String(i ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), re = (i) => {
  const e = D.get(i);
  if (e)
    return e;
  const t = i.replace(/\bthis\b/g, "__item"), r = new Function("scope", `with (scope) { return (${t}); }`);
  return D.set(i, r), r;
}, A = (i, e) => {
  try {
    return re(i)(e);
  } catch {
    return "";
  }
}, U = (i, e = 0, t) => {
  const r = [];
  let n = e;
  for (; n < i.length; ) {
    const a = i.indexOf("{{", n);
    if (a === -1)
      return r.push({ type: "text", value: i.slice(n) }), { nodes: r, index: i.length };
    a > n && r.push({ type: "text", value: i.slice(n, a) });
    const l = i.indexOf("}}", a + 2);
    if (l === -1)
      return r.push({ type: "text", value: i.slice(a) }), { nodes: r, index: i.length };
    const d = i.slice(a + 2, l).trim();
    if (n = l + 2, d === "/if" || d === "/each") {
      if (t === d)
        return { nodes: r, index: n };
      r.push({ type: "text", value: `{{${d}}}` });
      continue;
    }
    if (d.startsWith("#if ")) {
      const f = U(i, n, "/if");
      r.push({
        type: "if",
        condition: d.slice(4).trim(),
        children: f.nodes
      }), n = f.index;
      continue;
    }
    if (d.startsWith("#each ")) {
      const f = U(i, n, "/each");
      r.push({
        type: "each",
        source: d.slice(6).trim(),
        children: f.nodes
      }), n = f.index;
      continue;
    }
    r.push({ type: "expr", value: d });
  }
  return { nodes: r, index: n };
}, I = (i, e) => {
  let t = "";
  for (const r of i) {
    if (r.type === "text") {
      t += r.value;
      continue;
    }
    if (r.type === "expr") {
      t += te(A(r.value, e));
      continue;
    }
    if (r.type === "if") {
      A(r.condition, e) && (t += I(r.children, e));
      continue;
    }
    const n = A(r.source, e);
    if (Array.isArray(n))
      for (const a of n) {
        const l = Object.create(e);
        l.__item = a, t += I(r.children, l);
      }
  }
  return t;
}, se = (i) => {
  const e = U(i).nodes;
  return (t) => I(e, t);
}, ie = (i) => {
  if (typeof i != "function")
    return !1;
  const e = i;
  return e._isSignal === !0 && typeof e.set == "function" && typeof e.subscribe == "function";
}, S = (i) => {
  let e = i;
  const t = /* @__PURE__ */ new Set(), r = (() => e);
  return r._isSignal = !0, r.set = (n) => {
    if (!Object.is(e, n)) {
      e = n;
      for (const a of t)
        a(e);
    }
  }, r.update = (n) => {
    r.set(n(e));
  }, r.subscribe = (n) => (t.add(n), () => t.delete(n)), r;
}, ne = /* @__PURE__ */ new Set([
  // Worker/message-channel plumbing the RPC layer itself needs.
  "self",
  "postMessage",
  "addEventListener",
  "removeEventListener",
  "dispatchEvent",
  "onmessage",
  "onmessageerror",
  "onerror",
  "onunhandledrejection",
  "onrejectionhandled",
  "name",
  "close",
  // Timers / scheduling.
  "setTimeout",
  "clearTimeout",
  "setInterval",
  "clearInterval",
  "queueMicrotask",
  // Pure computation / encoding -- no network, no storage, no cross-context reach.
  "crypto",
  "Crypto",
  "CryptoKey",
  "SubtleCrypto",
  "TextEncoder",
  "TextDecoder",
  "structuredClone",
  "atob",
  "btoa",
  "URL",
  "URLSearchParams",
  "AbortController",
  "AbortSignal",
  // Pure string -> detached-tree parsing, no network/storage/rendering side
  // effects (parsed <script> tags are inert) -- safe to keep in a worker.
  "DOMParser",
  "XMLSerializer",
  "console",
  "performance",
  "Performance",
  "PerformanceEntry",
  "PerformanceMark",
  "PerformanceMeasure",
  // Standard ECMAScript built-ins.
  "Object",
  "Array",
  "Function",
  "Boolean",
  "Symbol",
  "Error",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
  "AggregateError",
  "Number",
  "BigInt",
  "Math",
  "Date",
  "String",
  "RegExp",
  "JSON",
  "Promise",
  "Proxy",
  "Reflect",
  "Map",
  "Set",
  "WeakMap",
  "WeakSet",
  "WeakRef",
  "FinalizationRegistry",
  "ArrayBuffer",
  "SharedArrayBuffer",
  "DataView",
  "Int8Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "Int16Array",
  "Uint16Array",
  "Int32Array",
  "Uint32Array",
  "Float32Array",
  "Float64Array",
  "BigInt64Array",
  "BigUint64Array",
  "globalThis",
  "undefined",
  "NaN",
  "Infinity",
  "parseInt",
  "parseFloat",
  "isNaN",
  "isFinite",
  "encodeURIComponent",
  "decodeURIComponent",
  "encodeURI",
  "decodeURI"
]), oe = () => {
  const i = self;
  for (const e of Object.getOwnPropertyNames(i))
    if (!ne.has(e))
      try {
        delete i[e];
      } catch {
      }
};
oe();
const ae = (i, e) => {
  const t = [];
  for (const r of Object.keys(i)) {
    const n = i[r];
    ie(n) && t.push(n.subscribe(() => e()));
  }
  return () => {
    for (const r of t)
      r();
  };
}, ce = (i, e) => new Proxy(
  { payload: e },
  {
    get(t, r) {
      if (typeof r != "string")
        return;
      if (r in t)
        return t[r];
      const n = i[r];
      return typeof n == "function" ? n.bind(i) : n;
    },
    has(t, r) {
      return typeof r != "string" ? !1 : r in t || r in i;
    }
  }
), L = "{{ASSETS}}", le = /\{\{pack-install-path\}\}\/([^"')\s]+)/g, W = (i, e) => {
  const t = e.trim().replace(/^\.\/+/, "").replace(/^\/+/, "");
  return !i || !t ? e : `${i.replace(/\/+$/, "")}/${t}`;
}, F = (i, e) => {
  if (!e)
    return i;
  let t = i;
  return t.includes(L) && (t = t.replaceAll(L, e)), t.replace(le, (r, n) => W(e, n));
};
class de {
  constructor(e, t) {
    this.rpc = e, this.selector = t;
  }
  setText(e) {
    this.rpc.emit("dom.setText", { selector: this.selector, text: e });
  }
  setAttribute(e, t) {
    this.rpc.emit("dom.setAttribute", { selector: this.selector, name: e, value: t });
  }
  removeAttribute(e) {
    this.rpc.emit("dom.removeAttribute", { selector: this.selector, name: e });
  }
  setStyle(e, t) {
    this.rpc.emit("dom.setStyle", { selector: this.selector, property: e, value: t });
  }
  addClass(...e) {
    this.rpc.emit("dom.addClass", { selector: this.selector, names: e });
  }
  removeClass(...e) {
    this.rpc.emit("dom.removeClass", { selector: this.selector, names: e });
  }
  toggleClass(e, t) {
    this.rpc.emit("dom.toggleClass", { selector: this.selector, name: e, on: t });
  }
  async getRect() {
    return this.rpc.call("dom.getRect", { selector: this.selector });
  }
}
let ue = class {
  dom;
  assets;
  network;
  media;
  audio;
  metrics;
  storage;
  permissions;
  app;
  _getConfig;
  _getPayload;
  _onRegister;
  _onResizeRegister;
  get config() {
    return this._getConfig();
  }
  /** The full payload the host mounted this widget with (id, name,
   * directory, configuredWidgetId, config) -- most packs only need
   * `config`, but this is available for cases that need the widget's own
   * identity, e.g. distinguishing which manifest entry a shared bundle is
   * running as. */
  get payload() {
    return this._getPayload();
  }
  on(e, t, r) {
    return this._onRegister(e, t, r);
  }
  /** Pushed by the host's real ResizeObserver on the mount element -- a
   * worker can't do a synchronous getBoundingClientRect() read cheaply
   * (every read would be a round-trip), so this is push, not pull. */
  onResize(e) {
    return this._onResizeRegister(e);
  }
  /** Internal: called once by createWidgetClass() right after construction. */
  _attach(e) {
    this.dom = e.dom, this.assets = e.assets, this.network = e.network, this.media = e.media, this.audio = e.audio, this.metrics = e.metrics, this.storage = e.storage, this.permissions = e.permissions, this.app = e.app, this._getConfig = e.getConfig, this._getPayload = e.getPayload, this._onRegister = e.onRegister, this._onResizeRegister = e.onResizeRegister;
  }
};
const he = (i, e) => {
  const t = ee();
  let r = null, n = {}, a = {}, l = "", d = [], f = [], g = !1, b = !1, M = () => {
  };
  const w = /* @__PURE__ */ new Map();
  let _ = null;
  const N = (s, o, c) => {
    let u = w.get(s);
    u || (u = /* @__PURE__ */ new Map(), w.set(s, u));
    let h = u.get(o);
    return h || (h = /* @__PURE__ */ new Set(), u.set(o, h), t.emit("on.register", { eventName: s, selector: o })), h.add(c), _ ??= t.subscribe("dom-event", (k) => {
      const m = k, y = w.get(m.eventName)?.get(m.selector);
      if (y)
        for (const Q of [...y])
          Q(m);
    }), () => {
      h?.delete(c);
    };
  }, E = /* @__PURE__ */ new Set();
  let P = null;
  const O = (s) => (E.add(s), P ??= t.subscribe("resize", (o) => {
    const c = o;
    for (const u of [...E])
      u(c);
  }), () => {
    E.delete(s);
  }), q = {
    fetch: (s) => t.call("network.fetch", { url: s }),
    fetchAsDataUrl: (s) => t.call("network.fetchAsDataUrl", { url: s }),
    checkIframeEmbeddable: (s) => t.call("app.checkIframeEmbeddable", { url: s }),
    request: (s, o) => t.call("network.request", {
      url: s,
      method: o?.method ?? "GET",
      headers: o?.headers,
      body: o?.body
    })
  }, H = {
    get: (s) => t.call("storage.get", { key: s }),
    set: (s, o) => t.call("storage.set", { key: s, value: o }),
    remove: (s) => t.call("storage.remove", { key: s })
  }, v = /* @__PURE__ */ new Map();
  let x = null;
  const $ = {
    playHls: (s) => t.call("media.playHls", { url: s }),
    stop: () => t.call("media.stop"),
    setVolume: (s) => t.call("media.setVolume", { volume: s }),
    setMuted: (s) => t.call("media.setMuted", { muted: s }),
    on: (s, o) => {
      let c = v.get(s);
      return c || (c = /* @__PURE__ */ new Set(), v.set(s, c)), c.add(o), x ??= t.subscribe("media-event", (u) => {
        const { eventName: h, detail: k } = u, m = v.get(h);
        if (m)
          for (const y of [...m])
            y(k);
      }), () => {
        c?.delete(o);
      };
    }
  }, V = {
    listDevices: (s) => t.call("audio.listDevices", { vendor: s }),
    setVolume: (s, o, c) => t.call("audio.setVolume", { vendor: s, deviceId: o, volumePercent: c }),
    setMuted: (s, o, c) => t.call("audio.setMuted", { vendor: s, deviceId: o, muted: c })
  };
  let C = null, p = null;
  const j = {
    subscribe: (s, o) => (p = o, C ??= t.subscribe("metrics-update", (c) => {
      p?.(c);
    }), t.call("metrics.subscribe", { intervalMs: s }), () => {
      p = null, t.call("metrics.unsubscribe").catch(() => {
      });
    })
  }, B = {
    has: (s) => d.includes(s),
    get requested() {
      return f;
    }
  }, G = {
    setLoading: (s) => t.emit("app.setLoading", { loading: s }),
    focusView: () => t.call("app.focusView"),
    setRequireFocus: (s) => t.call("app.setRequireFocus", { required: s }),
    isViewFocused: () => t.call("app.isViewFocused"),
    switchView: (s) => t.call("app.switchView", { viewNumber: s })
  }, K = {
    query: (s) => new de(t, s)
  }, J = {
    resolve: (s) => W(l, s)
  }, R = () => {
    if (g = !1, !r || b)
      return;
    const s = ce(r, n), o = F(e.template, l), c = F(e.styles, l), h = se(o)(s);
    t.emit("render", { html: h, styles: c }), r.afterRender?.();
  }, X = () => {
    g || b || (g = !0, queueMicrotask(() => {
      !b && g && R();
    }));
  };
  t.subscribe("init", (s) => {
    const o = s;
    n = o.payload ?? {}, a = o.config ?? {}, l = o.assetsBaseUrl ?? "", d = o.grantedPermissions ?? [], f = o.requestedPermissions ?? [], r = new i(), r._attach({
      dom: K,
      assets: J,
      network: q,
      media: $,
      audio: V,
      metrics: j,
      storage: H,
      permissions: B,
      app: G,
      getConfig: () => a,
      getPayload: () => n,
      onRegister: N,
      onResizeRegister: O
    }), M = ae(r, X), r.onInit?.(), R();
  }), t.subscribe("payload-update", (s) => {
    const o = s;
    n = o.payload ?? {}, a = o.config ?? {}, r?.onUpdate?.(n), R();
  }), t.subscribe("destroy", () => {
    b = !0, g = !1, M(), _?.(), P?.(), x?.(), C?.(), p && (p = null, t.call("metrics.unsubscribe").catch(() => {
    })), r?.onDestroy?.();
  }), t.emit("ready");
}, fe = (i) => {
  try {
    const e = new URL(i);
    if (e.protocol !== "http:" && e.protocol !== "https:") return !1;
    const t = e.hostname.toLowerCase();
    return t === "localhost" || t === "127.0.0.1" || t === "[::1]" || t === "::1";
  } catch {
    return !1;
  }
};
let me = class extends ue {
  constructor() {
    super(...arguments), this.frameUrl = S(null), this.showEmbedError = S(!1), this.embedErrorMessage = S(""), this.refreshTimer = null, this.watchdogTimer = null, this.validationId = 0, this.destroyed = !1;
  }
  onInit() {
    this.on("load", "iframe[data-displayduck-iframe]", () => {
      this.watchdogTimer !== null && (clearTimeout(this.watchdogTimer), this.watchdogTimer = null), this.showEmbedError.set(!1);
    }), this.on("error", "iframe[data-displayduck-iframe]", () => {
      this.showError("This page could not be loaded in the embedded frame.");
    }), this.updateFrame();
  }
  onUpdate() {
    this.updateFrame();
  }
  onDestroy() {
    this.destroyed = !0, this.clearTimers();
  }
  updateFrame() {
    this.clearTimers();
    const e = String(this.config.url ?? "").trim();
    if (!e) {
      this.frameUrl.set(null), this.showError("Enter a URL in the widget settings.");
      return;
    }
    const t = this.permissions.has("network");
    if (fe(e) && !t) {
      this.frameUrl.set(null), this.showError("Enable network access in widget settings.");
      return;
    }
    const r = ++this.validationId;
    this.frameUrl.set(e), this.showEmbedError.set(!1), this.embedErrorMessage.set(""), this.watchdogTimer = setTimeout(() => {
      r === this.validationId && this.showError("The embedded page did not finish loading.");
    }, 6e3), t && this.network.checkIframeEmbeddable(e).then((a) => {
      r !== this.validationId || a?.embeddable !== !1 || this.showError(`${e} doesn't allow to run in an iframe.`);
    }).catch((a) => {
      console.warn("[DisplayDuck iFrame] embed preflight failed", a);
    });
    const n = Number(this.config.refreshInterval ?? 0);
    Number.isFinite(n) && n > 0 && (this.refreshTimer = setInterval(() => {
      const a = e.includes("?") ? "&" : "?";
      this.frameUrl.set(`${e}${a}displayduck_refresh=${Date.now()}`);
    }, Math.max(1, n) * 1e3));
  }
  showError(e) {
    this.destroyed || (this.watchdogTimer !== null && (clearTimeout(this.watchdogTimer), this.watchdogTimer = null), this.embedErrorMessage.set(e), this.showEmbedError.set(!0));
  }
  clearTimers() {
    this.refreshTimer !== null && clearInterval(this.refreshTimer), this.watchdogTimer !== null && clearTimeout(this.watchdogTimer), this.refreshTimer = null, this.watchdogTimer = null;
  }
};
const ge = `<div class="iframe-wrapper">
  {{#if showEmbedError()}}
    <div class="iframe-error">{{ embedErrorMessage() }}</div>
  {{/if}}
  {{#if !showEmbedError()}}
    {{#if frameUrl()}}
      <iframe data-displayduck-iframe class="iframe" src="{{ frameUrl() }}"></iframe>
    {{/if}}
  {{/if}}
</div>
`, pe = ".iframe-wrapper{position:relative;width:100%;height:100%;overflow:hidden;background:#fff}.iframe{display:block;width:100%;height:100%;border:0;background:#fff}.iframe-error{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:1.5em;color:#555;background:#f4f4f4;text-align:center;overflow-wrap:anywhere}", z = he(me, { template: ge, styles: pe }), be = z, Ee = { DisplayDuckWidget: z, Widget: be };
export {
  z as DisplayDuckWidget,
  be as Widget,
  Ee as default
};
