const b = /* @__PURE__ */ new Map(), k = (e) => String(e ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), L = (e) => {
  const t = b.get(e);
  if (t)
    return t;
  const r = e.replace(/\bthis\b/g, "__item"), s = new Function("scope", `with (scope) { return (${r}); }`);
  return b.set(e, s), s;
}, m = (e, t) => {
  try {
    return L(e)(t);
  } catch {
    return "";
  }
}, g = (e, t = 0, r) => {
  const s = [];
  let i = t;
  for (; i < e.length; ) {
    const n = e.indexOf("{{", i);
    if (n === -1)
      return s.push({ type: "text", value: e.slice(i) }), { nodes: s, index: e.length };
    n > i && s.push({ type: "text", value: e.slice(i, n) });
    const o = e.indexOf("}}", n + 2);
    if (o === -1)
      return s.push({ type: "text", value: e.slice(n) }), { nodes: s, index: e.length };
    const c = e.slice(n + 2, o).trim();
    if (i = o + 2, c === "/if" || c === "/each") {
      if (r === c)
        return { nodes: s, index: i };
      s.push({ type: "text", value: `{{${c}}}` });
      continue;
    }
    if (c.startsWith("#if ")) {
      const a = g(e, i, "/if");
      s.push({
        type: "if",
        condition: c.slice(4).trim(),
        children: a.nodes
      }), i = a.index;
      continue;
    }
    if (c.startsWith("#each ")) {
      const a = g(e, i, "/each");
      s.push({
        type: "each",
        source: c.slice(6).trim(),
        children: a.nodes
      }), i = a.index;
      continue;
    }
    s.push({ type: "expr", value: c });
  }
  return { nodes: s, index: i };
}, y = (e, t) => {
  let r = "";
  for (const s of e) {
    if (s.type === "text") {
      r += s.value;
      continue;
    }
    if (s.type === "expr") {
      r += k(m(s.value, t));
      continue;
    }
    if (s.type === "if") {
      m(s.condition, t) && (r += y(s.children, t));
      continue;
    }
    const i = m(s.source, t);
    if (Array.isArray(i))
      for (const n of i) {
        const o = Object.create(t);
        o.__item = n, r += y(s.children, o);
      }
  }
  return r;
}, W = (e) => {
  const t = g(e).nodes;
  return (r) => y(t, r);
};
function D(e, t = !1) {
  return window.__TAURI_INTERNALS__.transformCallback(e, t);
}
async function l(e, t = {}, r) {
  return window.__TAURI_INTERNALS__.invoke(e, t, r);
}
function I(e, t = "asset") {
  return window.__TAURI_INTERNALS__.convertFileSrc(e, t);
}
var E;
(function(e) {
  e.WINDOW_RESIZED = "tauri://resize", e.WINDOW_MOVED = "tauri://move", e.WINDOW_CLOSE_REQUESTED = "tauri://close-requested", e.WINDOW_DESTROYED = "tauri://destroyed", e.WINDOW_FOCUS = "tauri://focus", e.WINDOW_BLUR = "tauri://blur", e.WINDOW_SCALE_FACTOR_CHANGED = "tauri://scale-change", e.WINDOW_THEME_CHANGED = "tauri://theme-changed", e.WINDOW_CREATED = "tauri://window-created", e.WEBVIEW_CREATED = "tauri://webview-created", e.DRAG_ENTER = "tauri://drag-enter", e.DRAG_OVER = "tauri://drag-over", e.DRAG_DROP = "tauri://drag-drop", e.DRAG_LEAVE = "tauri://drag-leave";
})(E || (E = {}));
async function U(e, t) {
  window.__TAURI_EVENT_PLUGIN_INTERNALS__.unregisterListener(e, t), await l("plugin:event|unlisten", {
    event: e,
    eventId: t
  });
}
async function u(e, t, r) {
  var s;
  const i = (s = void 0) !== null && s !== void 0 ? s : { kind: "Any" };
  return l("plugin:event|listen", {
    event: e,
    target: i,
    handler: D(t)
  }).then((n) => async () => U(e, n));
}
const C = "pack-tcp-socket-open", v = "pack-tcp-socket-data", O = "pack-tcp-socket-close", F = 5e3, x = (e) => {
  let t = "";
  for (let r = 0; r < e.length; r += 1)
    t += String.fromCharCode(e[r]);
  return btoa(t);
}, $ = (e) => {
  const t = atob(e), r = new Uint8Array(t.length);
  for (let s = 0; s < t.length; s += 1)
    r[s] = t.charCodeAt(s);
  return r;
}, P = (e) => e instanceof Uint8Array ? e : e instanceof ArrayBuffer ? new Uint8Array(e) : Uint8Array.from(e), N = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `tcp-${Date.now()}-${Math.random().toString(16).slice(2)}`;
class M {
  constructor(t, r) {
    this.hasLocalhostAccess = r, this.isConnected = !1, this.connecting = null, this.tauriListenersReady = null, this.tauriUnlisteners = [], this.listeners = {
      open: /* @__PURE__ */ new Set(),
      data: /* @__PURE__ */ new Set(),
      close: /* @__PURE__ */ new Set(),
      error: /* @__PURE__ */ new Set()
    }, this.host = String(t.host ?? "").trim(), this.port = Number(t.port), this.sessionId = N();
  }
  get connected() {
    return this.isConnected;
  }
  async connect() {
    if (!this.hasLocalhostAccess)
      throw new Error("TCP socket access requires the Allow localhost access permission.");
    if (!this.isConnected) {
      if (this.connecting)
        return this.connecting;
      if (!this.host || !Number.isInteger(this.port) || this.port < 1 || this.port > 65535)
        throw new Error("A valid TCP socket host and port are required.");
      this.connecting = this.connectInternal();
      try {
        await this.connecting;
      } finally {
        this.connecting = null;
      }
    }
  }
  async send(t) {
    if (!this.isConnected)
      throw new Error("TCP socket is not connected.");
    await l("pack_tcp_socket_write", {
      sessionId: this.sessionId,
      dataBase64: x(P(t)),
      allowLocalhostAccess: this.hasLocalhostAccess
    });
  }
  async write(t) {
    await this.send(t);
  }
  async close() {
    try {
      await l("pack_tcp_socket_disconnect", { sessionId: this.sessionId });
    } finally {
      this.isConnected = !1, this.teardownTauriListeners();
    }
  }
  on(t, r) {
    return this.listeners[t].add(r), () => this.listeners[t].delete(r);
  }
  async connectInternal() {
    await this.ensureTauriListeners(), await new Promise(async (t, r) => {
      let s = !1;
      const i = setTimeout(() => {
        s || (s = !0, c(), r(new Error(`TCP socket connection timed out for ${this.host}:${this.port}`)));
      }, F), n = this.on("open", () => {
        s || (s = !0, c(), t());
      }), o = this.on("close", (a) => {
        s || (s = !0, c(), r(new Error(a.error ?? "TCP socket closed before opening.")));
      }), c = () => {
        clearTimeout(i), n(), o();
      };
      try {
        await l("pack_tcp_socket_connect", {
          sessionId: this.sessionId,
          host: this.host,
          port: this.port,
          allowLocalhostAccess: this.hasLocalhostAccess
        });
      } catch (a) {
        if (s) return;
        s = !0, c(), r(a);
      }
    });
  }
  async ensureTauriListeners() {
    return this.tauriListenersReady ? this.tauriListenersReady : (this.tauriListenersReady = (async () => {
      this.tauriUnlisteners = [
        await u(C, (t) => {
          t.payload.sessionId === this.sessionId && (this.isConnected = !0, this.emit("open", {
            host: this.host,
            port: this.port
          }));
        }),
        await u(v, (t) => {
          if (t.payload.sessionId === this.sessionId)
            try {
              this.emit("data", $(t.payload.dataBase64));
            } catch (r) {
              this.emit("error", {
                host: this.host,
                port: this.port,
                error: r instanceof Error ? r.message : "Invalid TCP socket data."
              });
            }
        }),
        await u(O, (t) => {
          t.payload.sessionId === this.sessionId && (this.isConnected = !1, t.payload.error && this.emit("error", {
            host: this.host,
            port: this.port,
            error: t.payload.error
          }), this.emit("close", {
            host: this.host,
            port: this.port,
            error: t.payload.error
          }));
        })
      ];
    })(), this.tauriListenersReady);
  }
  teardownTauriListeners() {
    for (const t of this.tauriUnlisteners)
      try {
        t();
      } catch {
      }
    this.tauriUnlisteners = [], this.tauriListenersReady = null;
  }
  emit(t, r) {
    for (const s of this.listeners[t])
      s(r);
  }
}
const V = (e) => {
  if (typeof e != "function")
    return !1;
  const t = e;
  return t._isSignal === !0 && typeof t.set == "function" && typeof t.subscribe == "function";
}, d = (e) => {
  let t = e;
  const r = /* @__PURE__ */ new Set(), s = (() => t);
  return s._isSignal = !0, s.set = (i) => {
    if (!Object.is(t, i)) {
      t = i;
      for (const n of r)
        n(t);
    }
  }, s.update = (i) => {
    s.set(i(t));
  }, s.subscribe = (i) => (r.add(i), () => r.delete(i)), s;
}, B = (e, t = "") => l("controller_widget_focus_view", {
  configuredWidgetId: e,
  requestId: t
}), q = async (e, t) => {
  const r = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let s = null, i = null;
  const n = new Promise((o) => {
    i = o;
  });
  try {
    return s = await u(
      "displayduck-widget-focus-state-response",
      (o) => {
        o.payload.requestId !== r || o.payload.configuredWidgetId !== e || i?.(o.payload.focused === !0);
      }
    ), await l("controller_widget_get_focus_state", {
      configuredWidgetId: e,
      focusRequestId: t,
      requestId: r
    }), await Promise.race([
      n,
      new Promise((o) => setTimeout(() => o(!1), 1e3))
    ]);
  } finally {
    s?.();
  }
}, H = (e, t, r) => l("controller_widget_set_focus_requirement", {
  configuredWidgetId: e,
  required: t,
  requestId: r
}), j = (e, t) => {
  const r = [];
  for (const s of Object.keys(e)) {
    const i = e[s];
    V(i) && r.push(i.subscribe(() => t()));
  }
  return () => {
    for (const s of r)
      s();
  };
}, G = (e, t) => new Proxy(
  { payload: t },
  {
    get(r, s) {
      if (typeof s != "string")
        return;
      if (s in r)
        return r[s];
      const i = e[s];
      return typeof i == "function" ? i.bind(e) : i;
    },
    has(r, s) {
      return typeof s != "string" ? !1 : s in r || s in e;
    }
  }
), z = ["src", "href", "poster"], J = "{{pack-install-path}}/", _ = "{{ASSETS}}", K = (e) => {
  const t = e.trim();
  return t.length === 0 || t.startsWith("data:") || t.startsWith("blob:") || t.startsWith("http://") || t.startsWith("https://") || t.startsWith("file:") || t.startsWith("asset:") || t.startsWith("mailto:") || t.startsWith("tel:") || t.startsWith("javascript:") || t.startsWith("//") || t.startsWith("/") || t.startsWith("#");
}, Q = (e) => {
  const t = e.trim();
  if (!t)
    return null;
  if (!K(t))
    return t.replace(/^\.\/+/, "").replace(/^\/+/, "");
  if (t.startsWith("http://") || t.startsWith("https://"))
    try {
      const r = new URL(t);
      if (r.origin === window.location.origin)
        return `${r.pathname}${r.search}${r.hash}`.replace(/^\/+/, "");
    } catch {
      return null;
    }
  return null;
}, X = (e, t) => {
  const r = e.replaceAll("\\", "/").replace(/\/+$/, ""), s = `${r}/${t.trim()}`, i = s.split("/"), n = [];
  for (const o of i) {
    if (!o || o === ".") {
      n.length === 0 && s.startsWith("/") && n.push("");
      continue;
    }
    if (o === "..") {
      (n.length > 1 || n.length === 1 && n[0] !== "") && n.pop();
      continue;
    }
    n.push(o);
  }
  return n.join("/") || r;
}, f = (e, t) => {
  const r = Q(t);
  if (!e || !r)
    return t;
  try {
    return I(X(e, r));
  } catch {
    return t;
  }
}, Y = (e) => {
  const t = e.trim().replaceAll("\\", "/").replace(/\/+$/, "");
  if (!t)
    return "";
  try {
    return I(t);
  } catch {
    return t;
  }
}, Z = (e, t) => e.split(",").map((r) => {
  const s = r.trim();
  if (!s)
    return s;
  const [i, n] = s.split(/\s+/, 2), o = f(t, i);
  return n ? `${o} ${n}` : o;
}).join(", "), tt = (e, t) => e.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (r, s, i) => {
  const n = f(t, i);
  return n === i ? r : `url("${n}")`;
}), w = (e, t) => {
  for (const i of z) {
    const n = e.getAttribute(i);
    if (!n)
      continue;
    const o = f(t, n);
    o !== n && e.setAttribute(i, o);
  }
  const r = e.getAttribute("srcset");
  if (r) {
    const i = Z(r, t);
    i !== r && e.setAttribute("srcset", i);
  }
  const s = e.getAttribute("style");
  if (s) {
    const i = tt(s, t);
    i !== s && e.setAttribute("style", i);
  }
}, A = (e, t) => {
  if (t) {
    e instanceof Element && w(e, t);
    for (const r of Array.from(e.querySelectorAll("*")))
      w(r, t);
  }
}, S = (e, t) => {
  if (!t)
    return e;
  let r = e;
  const s = Y(t);
  return s && r.includes(_) && (r = r.replaceAll(_, s)), r.includes(J) ? r.replace(/\{\{pack-install-path\}\}\/([^"')\s]+)/g, (i, n) => f(t, n)) : r;
}, et = (e) => {
  const t = /@font-face\s*\{[^{}]*\}/gi, r = e.match(t)?.join(`
`) ?? "";
  return {
    scopedStyles: r ? e.replace(t, "") : e,
    fontStyles: r
  };
}, st = (e, t) => class {
  constructor({
    mount: s,
    payload: i,
    setLoading: n
  }) {
    this.cleanups = [], this.hasRendered = !1, this.renderScheduled = !1, this.destroyed = !1, this.globalFontStyle = null, this.focusRequestId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`, this.widgetDirectory = "", this.mount = s, this.payload = i ?? {}, this.setLoading = typeof n == "function" ? n : (() => {
    }), this.assetObserver = new MutationObserver((o) => {
      if (this.widgetDirectory)
        for (const c of o) {
          if (c.type === "attributes" && c.target instanceof Element) {
            w(c.target, this.widgetDirectory);
            continue;
          }
          for (const a of Array.from(c.addedNodes))
            a instanceof Element && A(a, this.widgetDirectory);
        }
    }), this.logic = new e({
      mount: s,
      payload: this.payload,
      setLoading: (o) => this.setLoading(!!o),
      focusWidgetView: () => B(
        String(this.payload?.configuredWidgetId ?? "").trim(),
        this.focusRequestId
      ),
      isWidgetViewFocused: () => q(
        String(this.payload?.configuredWidgetId ?? "").trim(),
        this.focusRequestId
      ),
      setRequireFocus: (o) => H(
        String(this.payload?.configuredWidgetId ?? "").trim(),
        !!o,
        this.focusRequestId
      ),
      createTcpSocket: (o) => new M(
        o,
        this.hasLocalhostAccessPermission()
      ),
      on: (o, c, a) => this.on(o, c, a)
    }), this.cleanupSignalSubscriptions = j(this.logic, () => this.scheduleRender()), this.assetObserver.observe(this.mount, {
      subtree: !0,
      childList: !0,
      attributes: !0,
      attributeFilter: ["src", "href", "poster", "srcset", "style"]
    });
  }
  onInit() {
    this.render(), this.logic.onInit?.();
  }
  onUpdate(s) {
    this.payload = s ?? {}, this.logic.onUpdate?.(this.payload), this.render();
  }
  onDestroy() {
    for (this.destroyed = !0, this.renderScheduled = !1, this.globalFontStyle?.remove(), this.globalFontStyle = null, this.cleanupSignalSubscriptions(); this.cleanups.length > 0; )
      this.cleanups.pop()?.();
    this.assetObserver.disconnect(), this.logic.onDestroy?.(), this.mount.innerHTML = "", this.hasRendered = !1;
  }
  hasLocalhostAccessPermission() {
    const s = this.payload?.config;
    return !!(s && typeof s == "object" && s.allowEventAccess === !0);
  }
  render() {
    this.renderScheduled = !1;
    const s = G(this.logic, this.payload);
    this.widgetDirectory = String(
      this.payload?.widgetDirectory ?? this.payload?.directory ?? ""
    ).trim();
    const i = S(t.template, this.widgetDirectory), n = S(t.styles, this.widgetDirectory), { scopedStyles: o, fontStyles: c } = et(n);
    this.syncGlobalFontStyle(c);
    const p = W(i)(s), h = `<style>${o}</style>${p}`;
    this.hasRendered ? this.reconcileMarkup(h) : (this.mount.innerHTML = h, this.hasRendered = !0), this.mount.setAttribute("data-displayduck-render-empty", p.trim().length === 0 ? "true" : "false"), A(this.mount, this.widgetDirectory), this.logic.afterRender?.();
  }
  syncGlobalFontStyle(s) {
    if (!s) {
      this.globalFontStyle?.remove(), this.globalFontStyle = null;
      return;
    }
    this.globalFontStyle || (this.globalFontStyle = this.mount.ownerDocument.createElement("style"), this.globalFontStyle.dataset.displayduckPackFonts = "true", this.mount.ownerDocument.head.appendChild(this.globalFontStyle)), this.globalFontStyle.textContent !== s && (this.globalFontStyle.textContent = s);
  }
  scheduleRender() {
    this.renderScheduled || this.destroyed || (this.renderScheduled = !0, queueMicrotask(() => {
      !this.destroyed && this.renderScheduled && this.render();
    }));
  }
  reconcileMarkup(s) {
    const i = document.createElement("div");
    i.innerHTML = s, this.reconcileChildren(this.mount, i);
  }
  reconcileChildren(s, i) {
    const n = Array.from(s.childNodes), o = Array.from(i.childNodes), c = Math.min(n.length, o.length);
    for (let a = 0; a < c; a += 1)
      this.reconcileNode(n[a], o[a]);
    for (let a = c; a < o.length; a += 1)
      s.appendChild(o[a].cloneNode(!0));
    for (let a = n.length - 1; a >= o.length; a -= 1)
      n[a].remove();
  }
  reconcileNode(s, i) {
    if (s.nodeType !== i.nodeType) {
      s.replaceWith(i.cloneNode(!0));
      return;
    }
    if (s.nodeType === Node.TEXT_NODE) {
      s.nodeValue !== i.nodeValue && (s.nodeValue = i.nodeValue);
      return;
    }
    if (!(!(s instanceof Element) || !(i instanceof Element))) {
      if (s.tagName !== i.tagName) {
        s.replaceWith(i.cloneNode(!0));
        return;
      }
      for (const n of Array.from(s.attributes))
        i.hasAttribute(n.name) || s.removeAttribute(n.name);
      for (const n of Array.from(i.attributes))
        s.getAttribute(n.name) !== n.value && s.setAttribute(n.name, n.value);
      this.reconcileChildren(s, i);
    }
  }
  on(s, i, n) {
    const o = (a) => {
      const h = a.target?.closest(i);
      !h || !this.mount.contains(h) || n(a, h);
    };
    this.mount.addEventListener(s, o);
    const c = () => this.mount.removeEventListener(s, o);
    return this.cleanups.push(c), c;
  }
};
async function rt(e, t = {}, r) {
  return window.__TAURI_INTERNALS__.invoke(e, t, r);
}
const T = (e) => {
  const t = e.config;
  return t && typeof t == "object" ? t : {};
}, it = (e) => {
  const t = e.config;
  return !!(t && typeof t == "object" && t.allowEventAccess === !0);
}, nt = (e) => {
  try {
    const t = new URL(e);
    if (t.protocol !== "http:" && t.protocol !== "https:") return !1;
    const r = t.hostname.toLowerCase();
    return r === "localhost" || r === "127.0.0.1" || r === "[::1]" || r === "::1";
  } catch {
    return !1;
  }
};
let ot = class {
  constructor(t) {
    this.ctx = t, this.frameUrl = d(null), this.showEmbedError = d(!1), this.embedErrorMessage = d(""), this.refreshTimer = null, this.watchdogTimer = null, this.validationId = 0, this.destroyed = !1, this.payload = t.payload ?? {}, this.config = d(T(t.payload ?? {}));
  }
  onInit() {
    this.ctx.on("load", "iframe[data-displayduck-iframe]", (t, r) => {
      this.onIframeLoad(r);
    }), this.ctx.on("error", "iframe[data-displayduck-iframe]", () => {
      this.showError("This page could not be loaded in the embedded frame.");
    }), this.updateFrame();
  }
  onUpdate(t) {
    this.payload = t ?? {}, this.config.set(T(t ?? {})), this.updateFrame();
  }
  onDestroy() {
    this.destroyed = !0, this.clearTimers();
  }
  updateFrame() {
    this.clearTimers();
    const t = String(this.config().url ?? "").trim();
    if (!t) {
      this.frameUrl.set(null), this.showError("Enter a URL in the widget settings.");
      return;
    }
    const r = it(this.payload);
    if (nt(t) && !r) {
      this.frameUrl.set(null), this.showError("Enable localhost access in widget settings.");
      return;
    }
    const s = ++this.validationId;
    this.frameUrl.set(t), this.showEmbedError.set(!1), this.embedErrorMessage.set(""), this.watchdogTimer = setTimeout(() => {
      s === this.validationId && this.showError("The embedded page did not finish loading.");
    }, 6e3), rt("pack_check_iframe_embeddable", {
      url: t,
      allowLocalhostAccess: r
    }).then((n) => {
      s !== this.validationId || n?.embeddable !== !1 || this.showError(`${t} doesn't allow to run in an iframe.`);
    }).catch((n) => {
      console.warn("[DisplayDuck iFrame] embed preflight failed", n);
    });
    const i = Number(this.config().refreshInterval ?? 0);
    Number.isFinite(i) && i > 0 && (this.refreshTimer = setInterval(() => {
      const n = t.includes("?") ? "&" : "?";
      this.frameUrl.set(`${t}${n}displayduck_refresh=${Date.now()}`);
    }, Math.max(1, i) * 1e3));
  }
  onIframeLoad(t) {
    if (!this.destroyed) {
      try {
        const r = t.contentWindow?.location.href ?? "";
        if (/^(about:blank|about:srcdoc|chrome-error:|edge-error:)/i.test(r)) {
          this.showError("This page could not be loaded in the embedded frame.");
          return;
        }
      } catch {
      }
      this.watchdogTimer !== null && (clearTimeout(this.watchdogTimer), this.watchdogTimer = null), this.showEmbedError.set(!1);
    }
  }
  showError(t) {
    this.destroyed || (this.watchdogTimer !== null && (clearTimeout(this.watchdogTimer), this.watchdogTimer = null), this.embedErrorMessage.set(t), this.showEmbedError.set(!0));
  }
  clearTimers() {
    this.refreshTimer !== null && clearInterval(this.refreshTimer), this.watchdogTimer !== null && clearTimeout(this.watchdogTimer), this.refreshTimer = null, this.watchdogTimer = null;
  }
};
const at = `<div class="iframe-wrapper">
  {{#if showEmbedError()}}
    <div class="iframe-error">{{ embedErrorMessage() }}</div>
  {{/if}}
  {{#if !showEmbedError()}}
    {{#if frameUrl()}}
      <iframe data-displayduck-iframe class="iframe" src="{{ frameUrl() }}"></iframe>
    {{/if}}
  {{/if}}
</div>
`, ct = ".iframe-wrapper{position:relative;width:100%;height:100%;overflow:hidden;background:#fff}.iframe{display:block;width:100%;height:100%;border:0;background:#fff}.iframe-error{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:1.5em;color:#555;background:#f4f4f4;text-align:center;overflow-wrap:anywhere}", R = st(ot, { template: at, styles: ct }), lt = R, ut = { DisplayDuckWidget: R, Widget: lt };
export {
  R as DisplayDuckWidget,
  lt as Widget,
  ut as default
};
