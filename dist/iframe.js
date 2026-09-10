const B = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
class V {
  constructor() {
    this.pending = /* @__PURE__ */ new Map(), this.subscribers = /* @__PURE__ */ new Map(), this.handleMessage = (e) => {
      const t = e.data;
      if (!(!t || typeof t != "object")) {
        if (t.kind === "response") {
          this.handleResponse(t);
          return;
        }
        t.kind === "push" && this.handlePush(t);
      }
    }, self.addEventListener("message", this.handleMessage);
  }
  call(e, t) {
    const r = B(), n = { kind: "request", id: r, method: e, params: t };
    return new Promise((o, c) => {
      this.pending.set(r, { resolve: o, reject: c }), self.postMessage(n);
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
const K = () => (T || (T = new V()), T), M = /* @__PURE__ */ new Map(), z = (s) => String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), G = (s) => {
  const e = M.get(s);
  if (e)
    return e;
  const t = s.replace(/\bthis\b/g, "__item"), r = new Function("scope", `with (scope) { return (${t}); }`);
  return M.set(s, r), r;
}, k = (s, e) => {
  try {
    return G(s)(e);
  } catch {
    return "";
  }
}, S = (s, e = 0, t) => {
  const r = [];
  let n = e;
  for (; n < s.length; ) {
    const o = s.indexOf("{{", n);
    if (o === -1)
      return r.push({ type: "text", value: s.slice(n) }), { nodes: r, index: s.length };
    o > n && r.push({ type: "text", value: s.slice(n, o) });
    const c = s.indexOf("}}", o + 2);
    if (c === -1)
      return r.push({ type: "text", value: s.slice(o) }), { nodes: r, index: s.length };
    const l = s.slice(o + 2, c).trim();
    if (n = c + 2, l === "/if" || l === "/each") {
      if (t === l)
        return { nodes: r, index: n };
      r.push({ type: "text", value: `{{${l}}}` });
      continue;
    }
    if (l.startsWith("#if ")) {
      const f = S(s, n, "/if");
      r.push({
        type: "if",
        condition: l.slice(4).trim(),
        children: f.nodes
      }), n = f.index;
      continue;
    }
    if (l.startsWith("#each ")) {
      const f = S(s, n, "/each");
      r.push({
        type: "each",
        source: l.slice(6).trim(),
        children: f.nodes
      }), n = f.index;
      continue;
    }
    r.push({ type: "expr", value: l });
  }
  return { nodes: r, index: n };
}, R = (s, e) => {
  let t = "";
  for (const r of s) {
    if (r.type === "text") {
      t += r.value;
      continue;
    }
    if (r.type === "expr") {
      t += z(k(r.value, e));
      continue;
    }
    if (r.type === "if") {
      k(r.condition, e) && (t += R(r.children, e));
      continue;
    }
    const n = k(r.source, e);
    if (Array.isArray(n))
      for (const o of n) {
        const c = Object.create(e);
        c.__item = o, t += R(r.children, c);
      }
  }
  return t;
}, J = (s) => {
  const e = S(s).nodes;
  return (t) => R(e, t);
}, Q = (s) => {
  if (typeof s != "function")
    return !1;
  const e = s;
  return e._isSignal === !0 && typeof e.set == "function" && typeof e.subscribe == "function";
}, A = (s) => {
  let e = s;
  const t = /* @__PURE__ */ new Set(), r = (() => e);
  return r._isSignal = !0, r.set = (n) => {
    if (!Object.is(e, n)) {
      e = n;
      for (const o of t)
        o(e);
    }
  }, r.update = (n) => {
    r.set(n(e));
  }, r.subscribe = (n) => (t.add(n), () => t.delete(n)), r;
}, X = /* @__PURE__ */ new Set([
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
]), Y = () => {
  const s = self;
  for (const e of Object.getOwnPropertyNames(s))
    if (!X.has(e))
      try {
        delete s[e];
      } catch {
      }
};
Y();
const Z = (s, e) => {
  const t = [];
  for (const r of Object.keys(s)) {
    const n = s[r];
    Q(n) && t.push(n.subscribe(() => e()));
  }
  return () => {
    for (const r of t)
      r();
  };
}, ee = (s, e) => new Proxy(
  { payload: e },
  {
    get(t, r) {
      if (typeof r != "string")
        return;
      if (r in t)
        return t[r];
      const n = s[r];
      return typeof n == "function" ? n.bind(s) : n;
    },
    has(t, r) {
      return typeof r != "string" ? !1 : r in t || r in s;
    }
  }
), C = "{{ASSETS}}", te = /\{\{pack-install-path\}\}\/([^"')\s]+)/g, P = (s, e) => {
  const t = e.trim().replace(/^\.\/+/, "").replace(/^\/+/, "");
  return !s || !t ? e : `${s.replace(/\/+$/, "")}/${t}`;
}, _ = (s, e) => {
  if (!e)
    return s;
  let t = s;
  return t.includes(C) && (t = t.replaceAll(C, e)), t.replace(te, (r, n) => P(e, n));
};
class re {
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
let se = class {
  get config() {
    return this._getConfig();
  }
  on(e, t, r) {
    return this._onRegister(e, t, r);
  }
  /** Internal: called once by createWidgetClass() right after construction. */
  _attach(e) {
    this.dom = e.dom, this.assets = e.assets, this.network = e.network, this.media = e.media, this.permissions = e.permissions, this.app = e.app, this._getConfig = e.getConfig, this._onRegister = e.onRegister;
  }
};
const ne = (s, e) => {
  const t = K();
  let r = null, n = {}, o = {}, c = "", l = [], f = [], p = !1, g = !1, U = () => {
  };
  const y = /* @__PURE__ */ new Map();
  let I = null;
  const L = (i, a, d) => {
    let u = y.get(i);
    u || (u = /* @__PURE__ */ new Map(), y.set(i, u));
    let h = u.get(a);
    return h || (h = /* @__PURE__ */ new Set(), u.set(a, h), t.emit("on.register", { eventName: i, selector: a })), h.add(d), I ??= t.subscribe("dom-event", (v) => {
      const m = v, b = y.get(m.eventName)?.get(m.selector);
      if (b)
        for (const q of [...b])
          q(m);
    }), () => {
      h?.delete(d);
    };
  }, W = {
    fetch: (i) => t.call("network.fetch", { url: i }),
    fetchAsDataUrl: (i) => t.call("network.fetchAsDataUrl", { url: i }),
    checkIframeEmbeddable: (i) => t.call("app.checkIframeEmbeddable", { url: i })
  }, w = /* @__PURE__ */ new Map();
  let x = null;
  const N = {
    playHls: (i) => t.call("media.playHls", { url: i }),
    stop: () => t.call("media.stop"),
    setVolume: (i) => t.call("media.setVolume", { volume: i }),
    setMuted: (i) => t.call("media.setMuted", { muted: i }),
    on: (i, a) => {
      let d = w.get(i);
      return d || (d = /* @__PURE__ */ new Set(), w.set(i, d)), d.add(a), x ??= t.subscribe("media-event", (u) => {
        const { eventName: h, detail: v } = u, m = w.get(h);
        if (m)
          for (const b of [...m])
            b(v);
      }), () => {
        d?.delete(a);
      };
    }
  }, F = {
    has: (i) => l.includes(i),
    get requested() {
      return f;
    }
  }, O = {
    setLoading: (i) => t.emit("app.setLoading", { loading: i }),
    focusView: () => t.call("app.focusView")
  }, $ = {
    query: (i) => new re(t, i)
  }, H = {
    resolve: (i) => P(c, i)
  }, E = () => {
    if (p = !1, !r || g)
      return;
    const i = ee(r, n), a = _(e.template, c), d = _(e.styles, c), h = J(a)(i);
    t.emit("render", { html: h, styles: d }), r.afterRender?.();
  }, j = () => {
    p || g || (p = !0, queueMicrotask(() => {
      !g && p && E();
    }));
  };
  t.subscribe("init", (i) => {
    const a = i;
    n = a.payload ?? {}, o = a.config ?? {}, c = a.assetsBaseUrl ?? "", l = a.grantedPermissions ?? [], f = a.requestedPermissions ?? [], r = new s(), r._attach({
      dom: $,
      assets: H,
      network: W,
      media: N,
      permissions: F,
      app: O,
      getConfig: () => o,
      onRegister: L
    }), U = Z(r, j), r.onInit?.(), E();
  }), t.subscribe("payload-update", (i) => {
    const a = i;
    n = a.payload ?? {}, o = a.config ?? {}, r?.onUpdate?.(n), E();
  }), t.subscribe("destroy", () => {
    g = !0, p = !1, U(), I?.(), x?.(), r?.onDestroy?.();
  }), t.emit("ready");
}, ie = (s) => {
  try {
    const e = new URL(s);
    if (e.protocol !== "http:" && e.protocol !== "https:") return !1;
    const t = e.hostname.toLowerCase();
    return t === "localhost" || t === "127.0.0.1" || t === "[::1]" || t === "::1";
  } catch {
    return !1;
  }
};
let oe = class extends se {
  constructor() {
    super(...arguments), this.frameUrl = A(null), this.showEmbedError = A(!1), this.embedErrorMessage = A(""), this.refreshTimer = null, this.watchdogTimer = null, this.validationId = 0, this.destroyed = !1;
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
    if (ie(e) && !t) {
      this.frameUrl.set(null), this.showError("Enable network access in widget settings.");
      return;
    }
    const r = ++this.validationId;
    this.frameUrl.set(e), this.showEmbedError.set(!1), this.embedErrorMessage.set(""), this.watchdogTimer = setTimeout(() => {
      r === this.validationId && this.showError("The embedded page did not finish loading.");
    }, 6e3), t && this.network.checkIframeEmbeddable(e).then((o) => {
      r !== this.validationId || o?.embeddable !== !1 || this.showError(`${e} doesn't allow to run in an iframe.`);
    }).catch((o) => {
      console.warn("[DisplayDuck iFrame] embed preflight failed", o);
    });
    const n = Number(this.config.refreshInterval ?? 0);
    Number.isFinite(n) && n > 0 && (this.refreshTimer = setInterval(() => {
      const o = e.includes("?") ? "&" : "?";
      this.frameUrl.set(`${e}${o}displayduck_refresh=${Date.now()}`);
    }, Math.max(1, n) * 1e3));
  }
  showError(e) {
    this.destroyed || (this.watchdogTimer !== null && (clearTimeout(this.watchdogTimer), this.watchdogTimer = null), this.embedErrorMessage.set(e), this.showEmbedError.set(!0));
  }
  clearTimers() {
    this.refreshTimer !== null && clearInterval(this.refreshTimer), this.watchdogTimer !== null && clearTimeout(this.watchdogTimer), this.refreshTimer = null, this.watchdogTimer = null;
  }
};
const ae = `<div class="iframe-wrapper">
  {{#if showEmbedError()}}
    <div class="iframe-error">{{ embedErrorMessage() }}</div>
  {{/if}}
  {{#if !showEmbedError()}}
    {{#if frameUrl()}}
      <iframe data-displayduck-iframe class="iframe" src="{{ frameUrl() }}"></iframe>
    {{/if}}
  {{/if}}
</div>
`, ce = ".iframe-wrapper{position:relative;width:100%;height:100%;overflow:hidden;background:#fff}.iframe{display:block;width:100%;height:100%;border:0;background:#fff}.iframe-error{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:1.5em;color:#555;background:#f4f4f4;text-align:center;overflow-wrap:anywhere}", D = ne(oe, { template: ae, styles: ce }), le = D, fe = { DisplayDuckWidget: D, Widget: le };
export {
  D as DisplayDuckWidget,
  le as Widget,
  fe as default
};
