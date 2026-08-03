const b = /* @__PURE__ */ new Map(), D = (s) => String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), R = (s) => {
  const t = b.get(s);
  if (t)
    return t;
  const r = s.replace(/\bthis\b/g, "__item"), e = new Function("scope", `with (scope) { return (${r}); }`);
  return b.set(s, e), e;
}, m = (s, t) => {
  try {
    return R(s)(t);
  } catch {
    return "";
  }
}, g = (s, t = 0, r) => {
  const e = [];
  let i = t;
  for (; i < s.length; ) {
    const n = s.indexOf("{{", i);
    if (n === -1)
      return e.push({ type: "text", value: s.slice(i) }), { nodes: e, index: s.length };
    n > i && e.push({ type: "text", value: s.slice(i, n) });
    const o = s.indexOf("}}", n + 2);
    if (o === -1)
      return e.push({ type: "text", value: s.slice(n) }), { nodes: e, index: s.length };
    const c = s.slice(n + 2, o).trim();
    if (i = o + 2, c === "/if" || c === "/each") {
      if (r === c)
        return { nodes: e, index: i };
      e.push({ type: "text", value: `{{${c}}}` });
      continue;
    }
    if (c.startsWith("#if ")) {
      const a = g(s, i, "/if");
      e.push({
        type: "if",
        condition: c.slice(4).trim(),
        children: a.nodes
      }), i = a.index;
      continue;
    }
    if (c.startsWith("#each ")) {
      const a = g(s, i, "/each");
      e.push({
        type: "each",
        source: c.slice(6).trim(),
        children: a.nodes
      }), i = a.index;
      continue;
    }
    e.push({ type: "expr", value: c });
  }
  return { nodes: e, index: i };
}, y = (s, t) => {
  let r = "";
  for (const e of s) {
    if (e.type === "text") {
      r += e.value;
      continue;
    }
    if (e.type === "expr") {
      r += D(m(e.value, t));
      continue;
    }
    if (e.type === "if") {
      m(e.condition, t) && (r += y(e.children, t));
      continue;
    }
    const i = m(e.source, t);
    if (Array.isArray(i))
      for (const n of i) {
        const o = Object.create(t);
        o.__item = n, r += y(e.children, o);
      }
  }
  return r;
}, k = (s) => {
  const t = g(s).nodes;
  return (r) => y(t, r);
};
function U(s, t = !1) {
  return window.__TAURI_INTERNALS__.transformCallback(s, t);
}
async function l(s, t = {}, r) {
  return window.__TAURI_INTERNALS__.invoke(s, t, r);
}
function I(s, t = "asset") {
  return window.__TAURI_INTERNALS__.convertFileSrc(s, t);
}
var E;
(function(s) {
  s.WINDOW_RESIZED = "tauri://resize", s.WINDOW_MOVED = "tauri://move", s.WINDOW_CLOSE_REQUESTED = "tauri://close-requested", s.WINDOW_DESTROYED = "tauri://destroyed", s.WINDOW_FOCUS = "tauri://focus", s.WINDOW_BLUR = "tauri://blur", s.WINDOW_SCALE_FACTOR_CHANGED = "tauri://scale-change", s.WINDOW_THEME_CHANGED = "tauri://theme-changed", s.WINDOW_CREATED = "tauri://window-created", s.WINDOW_SUSPENDED = "tauri://suspended", s.WINDOW_RESUMED = "tauri://resumed", s.WEBVIEW_CREATED = "tauri://webview-created", s.DRAG_ENTER = "tauri://drag-enter", s.DRAG_OVER = "tauri://drag-over", s.DRAG_DROP = "tauri://drag-drop", s.DRAG_LEAVE = "tauri://drag-leave";
})(E || (E = {}));
async function C(s, t) {
  window.__TAURI_EVENT_PLUGIN_INTERNALS__.unregisterListener(s, t), await l("plugin:event|unlisten", {
    event: s,
    eventId: t
  });
}
async function u(s, t, r) {
  var e;
  const i = (e = void 0) !== null && e !== void 0 ? e : { kind: "Any" };
  return l("plugin:event|listen", {
    event: s,
    target: i,
    handler: U(t)
  }).then((n) => async () => C(s, n));
}
const L = "pack-tcp-socket-open", v = "pack-tcp-socket-data", O = "pack-tcp-socket-close", F = 5e3, x = (s) => {
  let t = "";
  for (let r = 0; r < s.length; r += 1)
    t += String.fromCharCode(s[r]);
  return btoa(t);
}, N = (s) => {
  const t = atob(s), r = new Uint8Array(t.length);
  for (let e = 0; e < t.length; e += 1)
    r[e] = t.charCodeAt(e);
  return r;
}, P = (s) => s instanceof Uint8Array ? s : s instanceof ArrayBuffer ? new Uint8Array(s) : Uint8Array.from(s), $ = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `tcp-${Date.now()}-${Math.random().toString(16).slice(2)}`;
class M {
  constructor(t, r) {
    this.hasEventAccess = r, this.isConnected = !1, this.connecting = null, this.tauriListenersReady = null, this.tauriUnlisteners = [], this.listeners = {
      open: /* @__PURE__ */ new Set(),
      data: /* @__PURE__ */ new Set(),
      close: /* @__PURE__ */ new Set(),
      error: /* @__PURE__ */ new Set()
    }, this.host = String(t.host ?? "").trim(), this.port = Number(t.port), this.sessionId = $();
  }
  get connected() {
    return this.isConnected;
  }
  async connect() {
    if (!this.hasEventAccess)
      throw new Error("TCP socket access requires the Allow event access permission.");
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
      dataBase64: x(P(t))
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
      let e = !1;
      const i = setTimeout(() => {
        e || (e = !0, c(), r(new Error(`TCP socket connection timed out for ${this.host}:${this.port}`)));
      }, F), n = this.on("open", () => {
        e || (e = !0, c(), t());
      }), o = this.on("close", (a) => {
        e || (e = !0, c(), r(new Error(a.error ?? "TCP socket closed before opening.")));
      }), c = () => {
        clearTimeout(i), n(), o();
      };
      try {
        await l("pack_tcp_socket_connect", {
          sessionId: this.sessionId,
          host: this.host,
          port: this.port,
          allowEventAccess: this.hasEventAccess
        });
      } catch (a) {
        if (e) return;
        e = !0, c(), r(a);
      }
    });
  }
  async ensureTauriListeners() {
    return this.tauriListenersReady ? this.tauriListenersReady : (this.tauriListenersReady = (async () => {
      this.tauriUnlisteners = [
        await u(L, (t) => {
          t.payload.sessionId === this.sessionId && (this.isConnected = !0, this.emit("open", {
            host: this.host,
            port: this.port
          }));
        }),
        await u(v, (t) => {
          if (t.payload.sessionId === this.sessionId)
            try {
              this.emit("data", N(t.payload.dataBase64));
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
    for (const e of this.listeners[t])
      e(r);
  }
}
const V = (s) => {
  if (typeof s != "function")
    return !1;
  const t = s;
  return t._isSignal === !0 && typeof t.set == "function" && typeof t.subscribe == "function";
}, d = (s) => {
  let t = s;
  const r = /* @__PURE__ */ new Set(), e = (() => t);
  return e._isSignal = !0, e.set = (i) => {
    if (!Object.is(t, i)) {
      t = i;
      for (const n of r)
        n(t);
    }
  }, e.update = (i) => {
    e.set(i(t));
  }, e.subscribe = (i) => (r.add(i), () => r.delete(i)), e;
}, q = (s, t = "") => l("controller_widget_focus_view", {
  configuredWidgetId: s,
  requestId: t
}), B = async (s, t) => {
  const r = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let e = null, i = null;
  const n = new Promise((o) => {
    i = o;
  });
  try {
    return e = await u(
      "displayduck-widget-focus-state-response",
      (o) => {
        o.payload.requestId !== r || o.payload.configuredWidgetId !== s || i?.(o.payload.focused === !0);
      }
    ), await l("controller_widget_get_focus_state", {
      configuredWidgetId: s,
      focusRequestId: t,
      requestId: r
    }), await Promise.race([
      n,
      new Promise((o) => setTimeout(() => o(!1), 1e3))
    ]);
  } finally {
    e?.();
  }
}, H = (s, t, r) => l("controller_widget_set_focus_requirement", {
  configuredWidgetId: s,
  required: t,
  requestId: r
}), G = (s, t) => {
  const r = [];
  for (const e of Object.keys(s)) {
    const i = s[e];
    V(i) && r.push(i.subscribe(() => t()));
  }
  return () => {
    for (const e of r)
      e();
  };
}, j = (s, t) => new Proxy(
  { payload: t },
  {
    get(r, e) {
      if (typeof e != "string")
        return;
      if (e in r)
        return r[e];
      const i = s[e];
      return typeof i == "function" ? i.bind(s) : i;
    },
    has(r, e) {
      return typeof e != "string" ? !1 : e in r || e in s;
    }
  }
), z = ["src", "href", "poster"], J = "{{pack-install-path}}/", _ = "{{ASSETS}}", K = (s) => {
  const t = s.trim();
  return t.length === 0 || t.startsWith("data:") || t.startsWith("blob:") || t.startsWith("http://") || t.startsWith("https://") || t.startsWith("file:") || t.startsWith("asset:") || t.startsWith("mailto:") || t.startsWith("tel:") || t.startsWith("javascript:") || t.startsWith("//") || t.startsWith("/") || t.startsWith("#");
}, Q = (s) => {
  const t = s.trim();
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
}, X = (s, t) => {
  const r = s.replaceAll("\\", "/").replace(/\/+$/, ""), e = `${r}/${t.trim()}`, i = e.split("/"), n = [];
  for (const o of i) {
    if (!o || o === ".") {
      n.length === 0 && e.startsWith("/") && n.push("");
      continue;
    }
    if (o === "..") {
      (n.length > 1 || n.length === 1 && n[0] !== "") && n.pop();
      continue;
    }
    n.push(o);
  }
  return n.join("/") || r;
}, f = (s, t) => {
  const r = Q(t);
  if (!s || !r)
    return t;
  try {
    return I(X(s, r));
  } catch {
    return t;
  }
}, Y = (s) => {
  const t = s.trim().replaceAll("\\", "/").replace(/\/+$/, "");
  if (!t)
    return "";
  try {
    return I(t);
  } catch {
    return t;
  }
}, Z = (s, t) => s.split(",").map((r) => {
  const e = r.trim();
  if (!e)
    return e;
  const [i, n] = e.split(/\s+/, 2), o = f(t, i);
  return n ? `${o} ${n}` : o;
}).join(", "), tt = (s, t) => s.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (r, e, i) => {
  const n = f(t, i);
  return n === i ? r : `url("${n}")`;
}), w = (s, t) => {
  for (const i of z) {
    const n = s.getAttribute(i);
    if (!n)
      continue;
    const o = f(t, n);
    o !== n && s.setAttribute(i, o);
  }
  const r = s.getAttribute("srcset");
  if (r) {
    const i = Z(r, t);
    i !== r && s.setAttribute("srcset", i);
  }
  const e = s.getAttribute("style");
  if (e) {
    const i = tt(e, t);
    i !== e && s.setAttribute("style", i);
  }
}, S = (s, t) => {
  if (t) {
    s instanceof Element && w(s, t);
    for (const r of Array.from(s.querySelectorAll("*")))
      w(r, t);
  }
}, A = (s, t) => {
  if (!t)
    return s;
  let r = s;
  const e = Y(t);
  return e && r.includes(_) && (r = r.replaceAll(_, e)), r.includes(J) ? r.replace(/\{\{pack-install-path\}\}\/([^"')\s]+)/g, (i, n) => f(t, n)) : r;
}, et = (s) => {
  const t = /@font-face\s*\{[^{}]*\}/gi, r = s.match(t)?.join(`
`) ?? "";
  return {
    scopedStyles: r ? s.replace(t, "") : s,
    fontStyles: r
  };
}, st = (s, t) => class {
  constructor({
    mount: e,
    payload: i,
    setLoading: n
  }) {
    this.cleanups = [], this.hasRendered = !1, this.renderScheduled = !1, this.destroyed = !1, this.globalFontStyle = null, this.focusRequestId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`, this.widgetDirectory = "", this.mount = e, this.payload = i ?? {}, this.setLoading = typeof n == "function" ? n : (() => {
    }), this.assetObserver = new MutationObserver((o) => {
      if (this.widgetDirectory)
        for (const c of o) {
          if (c.type === "attributes" && c.target instanceof Element) {
            w(c.target, this.widgetDirectory);
            continue;
          }
          for (const a of Array.from(c.addedNodes))
            a instanceof Element && S(a, this.widgetDirectory);
        }
    }), this.logic = new s({
      mount: e,
      payload: this.payload,
      setLoading: (o) => this.setLoading(!!o),
      focusWidgetView: () => q(
        String(this.payload?.configuredWidgetId ?? "").trim(),
        this.focusRequestId
      ),
      isWidgetViewFocused: () => B(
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
        this.hasEventAccessPermission()
      ),
      on: (o, c, a) => this.on(o, c, a)
    }), this.cleanupSignalSubscriptions = G(this.logic, () => this.scheduleRender()), this.assetObserver.observe(this.mount, {
      subtree: !0,
      childList: !0,
      attributes: !0,
      attributeFilter: ["src", "href", "poster", "srcset", "style"]
    });
  }
  onInit() {
    this.render(), this.logic.onInit?.();
  }
  onUpdate(e) {
    this.payload = e ?? {}, this.logic.onUpdate?.(this.payload), this.render();
  }
  onDestroy() {
    for (this.destroyed = !0, this.renderScheduled = !1, this.globalFontStyle?.remove(), this.globalFontStyle = null, this.cleanupSignalSubscriptions(); this.cleanups.length > 0; )
      this.cleanups.pop()?.();
    this.assetObserver.disconnect(), this.logic.onDestroy?.(), this.mount.innerHTML = "", this.hasRendered = !1;
  }
  hasEventAccessPermission() {
    const e = this.payload?.config;
    return !!(e && typeof e == "object" && e.allowEventAccess === !0);
  }
  render() {
    this.renderScheduled = !1;
    const e = j(this.logic, this.payload);
    this.widgetDirectory = String(
      this.payload?.widgetDirectory ?? this.payload?.directory ?? ""
    ).trim();
    const i = A(t.template, this.widgetDirectory), n = A(t.styles, this.widgetDirectory), { scopedStyles: o, fontStyles: c } = et(n);
    this.syncGlobalFontStyle(c);
    const p = k(i)(e), h = `<style>${o}</style>${p}`;
    this.hasRendered ? this.reconcileMarkup(h) : (this.mount.innerHTML = h, this.hasRendered = !0), this.mount.setAttribute("data-displayduck-render-empty", p.trim().length === 0 ? "true" : "false"), S(this.mount, this.widgetDirectory), this.logic.afterRender?.();
  }
  syncGlobalFontStyle(e) {
    if (!e) {
      this.globalFontStyle?.remove(), this.globalFontStyle = null;
      return;
    }
    this.globalFontStyle || (this.globalFontStyle = this.mount.ownerDocument.createElement("style"), this.globalFontStyle.dataset.displayduckPackFonts = "true", this.mount.ownerDocument.head.appendChild(this.globalFontStyle)), this.globalFontStyle.textContent !== e && (this.globalFontStyle.textContent = e);
  }
  scheduleRender() {
    this.renderScheduled || this.destroyed || (this.renderScheduled = !0, queueMicrotask(() => {
      !this.destroyed && this.renderScheduled && this.render();
    }));
  }
  reconcileMarkup(e) {
    const i = document.createElement("div");
    i.innerHTML = e, this.reconcileChildren(this.mount, i);
  }
  reconcileChildren(e, i) {
    const n = Array.from(e.childNodes), o = Array.from(i.childNodes), c = Math.min(n.length, o.length);
    for (let a = 0; a < c; a += 1)
      this.reconcileNode(n[a], o[a]);
    for (let a = c; a < o.length; a += 1)
      e.appendChild(o[a].cloneNode(!0));
    for (let a = n.length - 1; a >= o.length; a -= 1)
      n[a].remove();
  }
  reconcileNode(e, i) {
    if (e.nodeType !== i.nodeType) {
      e.replaceWith(i.cloneNode(!0));
      return;
    }
    if (e.nodeType === Node.TEXT_NODE) {
      e.nodeValue !== i.nodeValue && (e.nodeValue = i.nodeValue);
      return;
    }
    if (!(!(e instanceof Element) || !(i instanceof Element))) {
      if (e.tagName !== i.tagName) {
        e.replaceWith(i.cloneNode(!0));
        return;
      }
      for (const n of Array.from(e.attributes))
        i.hasAttribute(n.name) || e.removeAttribute(n.name);
      for (const n of Array.from(i.attributes))
        e.getAttribute(n.name) !== n.value && e.setAttribute(n.name, n.value);
      this.reconcileChildren(e, i);
    }
  }
  on(e, i, n) {
    const o = (a) => {
      const h = a.target?.closest(i);
      !h || !this.mount.contains(h) || n(a, h);
    };
    this.mount.addEventListener(e, o);
    const c = () => this.mount.removeEventListener(e, o);
    return this.cleanups.push(c), c;
  }
}, T = (s) => {
  const t = s.config;
  return t && typeof t == "object" ? t : {};
};
let rt = class {
  constructor(t) {
    this.ctx = t, this.frameUrl = d(null), this.showEmbedError = d(!1), this.embedErrorMessage = d(""), this.refreshTimer = null, this.watchdogTimer = null, this.validationId = 0, this.destroyed = !1, this.config = d(T(t.payload ?? {}));
  }
  onInit() {
    this.ctx.on("load", "iframe[data-displayduck-iframe]", (t, r) => {
      this.onIframeLoad(r);
    }), this.ctx.on("error", "iframe[data-displayduck-iframe]", () => {
      this.showError("This page could not be loaded in the embedded frame.");
    }), this.updateFrame();
  }
  onUpdate(t) {
    this.config.set(T(t ?? {})), this.updateFrame();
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
    const r = ++this.validationId;
    this.frameUrl.set(t), this.showEmbedError.set(!1), this.embedErrorMessage.set(""), this.watchdogTimer = setTimeout(() => {
      r === this.validationId && this.showError("The embedded page did not finish loading.");
    }, 6e3), l("controller_check_iframe_embeddable", { url: t }).then((i) => {
      r !== this.validationId || i?.embeddable !== !1 || this.showError(`${t} doesn't allow to run in an iframe.`);
    }).catch((i) => {
      console.warn("[DisplayDuck iFrame] embed preflight failed", i);
    });
    const e = Number(this.config().refreshInterval ?? 0);
    Number.isFinite(e) && e > 0 && (this.refreshTimer = setInterval(() => {
      const i = t.includes("?") ? "&" : "?";
      this.frameUrl.set(`${t}${i}displayduck_refresh=${Date.now()}`);
    }, Math.max(1, e) * 1e3));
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
const it = `<div class="iframe-wrapper">
  {{#if showEmbedError()}}
    <div class="iframe-error">{{ embedErrorMessage() }}</div>
  {{/if}}
  {{#if !showEmbedError()}}
    {{#if frameUrl()}}
      <iframe data-displayduck-iframe class="iframe" src="{{ frameUrl() }}"></iframe>
    {{/if}}
  {{/if}}
</div>
`, nt = ".iframe-wrapper{position:relative;width:100%;height:100%;overflow:hidden;background:#fff}.iframe{display:block;width:100%;height:100%;border:0;background:#fff}.iframe-error{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:1.5em;color:#555;background:#f4f4f4;text-align:center;overflow-wrap:anywhere}", W = st(rt, { template: it, styles: nt }), ot = W, lt = { DisplayDuckWidget: W, Widget: ot };
export {
  W as DisplayDuckWidget,
  ot as Widget,
  lt as default
};
