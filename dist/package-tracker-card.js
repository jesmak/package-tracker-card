/*! package-tracker-card 3.0.0 | MIT License | includes QR Code Generator, Copyright (c) 2009 Kazuhiko Arase, MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i7 = decorators.length - 1, decorator; i7 >= 0; i7--)
    if (decorator = decorators[i7])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t6, e6, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t6, this.t = e6;
  }
  get styleSheet() {
    let t6 = this.o;
    const s5 = this.t;
    if (e && void 0 === t6) {
      const e6 = void 0 !== s5 && 1 === s5.length;
      e6 && (t6 = o.get(s5)), void 0 === t6 && ((this.o = t6 = new CSSStyleSheet()).replaceSync(this.cssText), e6 && o.set(s5, t6));
    }
    return t6;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t6) => new n("string" == typeof t6 ? t6 : t6 + "", void 0, s);
var i = (t6, ...e6) => {
  const o6 = 1 === t6.length ? t6[0] : e6.reduce((e7, s5, o7) => e7 + ((t7) => {
    if (true === t7._$cssResult$) return t7.cssText;
    if ("number" == typeof t7) return t7;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t7 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s5) + t6[o7 + 1], t6[0]);
  return new n(o6, t6, s);
};
var S = (s5, o6) => {
  if (e) s5.adoptedStyleSheets = o6.map((t6) => t6 instanceof CSSStyleSheet ? t6 : t6.styleSheet);
  else for (const e6 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e6.cssText, s5.appendChild(o7);
  }
};
var c = e ? (t6) => t6 : (t6) => t6 instanceof CSSStyleSheet ? ((t7) => {
  let e6 = "";
  for (const s5 of t7.cssRules) e6 += s5.cssText;
  return r(e6);
})(t6) : t6;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t6, s5) => t6;
var u = { toAttribute(t6, s5) {
  switch (s5) {
    case Boolean:
      t6 = t6 ? l : null;
      break;
    case Object:
    case Array:
      t6 = null == t6 ? t6 : JSON.stringify(t6);
  }
  return t6;
}, fromAttribute(t6, s5) {
  let i7 = t6;
  switch (s5) {
    case Boolean:
      i7 = null !== t6;
      break;
    case Number:
      i7 = null === t6 ? null : Number(t6);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t6);
      } catch (t7) {
        i7 = null;
      }
  }
  return i7;
} };
var f = (t6, s5) => !i2(t6, s5);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t6) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t6);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t6, s5 = b) {
    if (s5.state && (s5.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t6) && ((s5 = Object.create(s5)).wrapped = true), this.elementProperties.set(t6, s5), !s5.noAccessor) {
      const i7 = /* @__PURE__ */ Symbol(), h4 = this.getPropertyDescriptor(t6, i7, s5);
      void 0 !== h4 && e2(this.prototype, t6, h4);
    }
  }
  static getPropertyDescriptor(t6, s5, i7) {
    const { get: e6, set: r6 } = h(this.prototype, t6) ?? { get() {
      return this[s5];
    }, set(t7) {
      this[s5] = t7;
    } };
    return { get: e6, set(s6) {
      const h4 = e6?.call(this);
      r6?.call(this, s6), this.requestUpdate(t6, h4, i7);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t6) {
    return this.elementProperties.get(t6) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t6 = n2(this);
    t6.finalize(), void 0 !== t6.l && (this.l = [...t6.l]), this.elementProperties = new Map(t6.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t7 = this.properties, s5 = [...r2(t7), ...o2(t7)];
      for (const i7 of s5) this.createProperty(i7, t7[i7]);
    }
    const t6 = this[Symbol.metadata];
    if (null !== t6) {
      const s5 = litPropertyMetadata.get(t6);
      if (void 0 !== s5) for (const [t7, i7] of s5) this.elementProperties.set(t7, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t7, s5] of this.elementProperties) {
      const i7 = this._$Eu(t7, s5);
      void 0 !== i7 && this._$Eh.set(i7, t7);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s5) {
    const i7 = [];
    if (Array.isArray(s5)) {
      const e6 = new Set(s5.flat(1 / 0).reverse());
      for (const s6 of e6) i7.unshift(c(s6));
    } else void 0 !== s5 && i7.push(c(s5));
    return i7;
  }
  static _$Eu(t6, s5) {
    const i7 = s5.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t6 ? t6.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t6) => this.enableUpdating = t6), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t6) => t6(this));
  }
  addController(t6) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t6), void 0 !== this.renderRoot && this.isConnected && t6.hostConnected?.();
  }
  removeController(t6) {
    this._$EO?.delete(t6);
  }
  _$E_() {
    const t6 = /* @__PURE__ */ new Map(), s5 = this.constructor.elementProperties;
    for (const i7 of s5.keys()) this.hasOwnProperty(i7) && (t6.set(i7, this[i7]), delete this[i7]);
    t6.size > 0 && (this._$Ep = t6);
  }
  createRenderRoot() {
    const t6 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t6, this.constructor.elementStyles), t6;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t6) => t6.hostConnected?.());
  }
  enableUpdating(t6) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t6) => t6.hostDisconnected?.());
  }
  attributeChangedCallback(t6, s5, i7) {
    this._$AK(t6, i7);
  }
  _$ET(t6, s5) {
    const i7 = this.constructor.elementProperties.get(t6), e6 = this.constructor._$Eu(t6, i7);
    if (void 0 !== e6 && true === i7.reflect) {
      const h4 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s5, i7.type);
      this._$Em = t6, null == h4 ? this.removeAttribute(e6) : this.setAttribute(e6, h4), this._$Em = null;
    }
  }
  _$AK(t6, s5) {
    const i7 = this.constructor, e6 = i7._$Eh.get(t6);
    if (void 0 !== e6 && this._$Em !== e6) {
      const t7 = i7.getPropertyOptions(e6), h4 = "function" == typeof t7.converter ? { fromAttribute: t7.converter } : void 0 !== t7.converter?.fromAttribute ? t7.converter : u;
      this._$Em = e6;
      const r6 = h4.fromAttribute(s5, t7.type);
      this[e6] = r6 ?? this._$Ej?.get(e6) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t6, s5, i7, e6 = false, h4) {
    if (void 0 !== t6) {
      const r6 = this.constructor;
      if (false === e6 && (h4 = this[t6]), i7 ?? (i7 = r6.getPropertyOptions(t6)), !((i7.hasChanged ?? f)(h4, s5) || i7.useDefault && i7.reflect && h4 === this._$Ej?.get(t6) && !this.hasAttribute(r6._$Eu(t6, i7)))) return;
      this.C(t6, s5, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t6, s5, { useDefault: i7, reflect: e6, wrapped: h4 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t6) && (this._$Ej.set(t6, r6 ?? s5 ?? this[t6]), true !== h4 || void 0 !== r6) || (this._$AL.has(t6) || (this.hasUpdated || i7 || (s5 = void 0), this._$AL.set(t6, s5)), true === e6 && this._$Em !== t6 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t6));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t7) {
      Promise.reject(t7);
    }
    const t6 = this.scheduleUpdate();
    return null != t6 && await t6, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t8, s6] of this._$Ep) this[t8] = s6;
        this._$Ep = void 0;
      }
      const t7 = this.constructor.elementProperties;
      if (t7.size > 0) for (const [s6, i7] of t7) {
        const { wrapped: t8 } = i7, e6 = this[s6];
        true !== t8 || this._$AL.has(s6) || void 0 === e6 || this.C(s6, void 0, i7, e6);
      }
    }
    let t6 = false;
    const s5 = this._$AL;
    try {
      t6 = this.shouldUpdate(s5), t6 ? (this.willUpdate(s5), this._$EO?.forEach((t7) => t7.hostUpdate?.()), this.update(s5)) : this._$EM();
    } catch (s6) {
      throw t6 = false, this._$EM(), s6;
    }
    t6 && this._$AE(s5);
  }
  willUpdate(t6) {
  }
  _$AE(t6) {
    this._$EO?.forEach((t7) => t7.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t6)), this.updated(t6);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t6) {
    return true;
  }
  update(t6) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t7) => this._$ET(t7, this[t7]))), this._$EM();
  }
  updated(t6) {
  }
  firstUpdated(t6) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t6) => t6;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t6) => t6 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t6) => null === t6 || "object" != typeof t6 && "function" != typeof t6;
var u2 = Array.isArray;
var d2 = (t6) => u2(t6) || "function" == typeof t6?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t6) => (i7, ...s5) => ({ _$litType$: t6, strings: i7, values: s5 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t6, i7) {
  if (!u2(t6) || !t6.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t6, i7) => {
  const s5 = t6.length - 1, e6 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c5 = v;
  for (let i8 = 0; i8 < s5; i8++) {
    const s6 = t6[i8];
    let a3, u5, d3 = -1, f3 = 0;
    for (; f3 < s6.length && (c5.lastIndex = f3, u5 = c5.exec(s6), null !== u5); ) f3 = c5.lastIndex, c5 === v ? "!--" === u5[1] ? c5 = _ : void 0 !== u5[1] ? c5 = m : void 0 !== u5[2] ? (y2.test(u5[2]) && (n5 = RegExp("</" + u5[2], "g")), c5 = p2) : void 0 !== u5[3] && (c5 = p2) : c5 === p2 ? ">" === u5[0] ? (c5 = n5 ?? v, d3 = -1) : void 0 === u5[1] ? d3 = -2 : (d3 = c5.lastIndex - u5[2].length, a3 = u5[1], c5 = void 0 === u5[3] ? p2 : '"' === u5[3] ? $ : g) : c5 === $ || c5 === g ? c5 = p2 : c5 === _ || c5 === m ? c5 = v : (c5 = p2, n5 = void 0);
    const x2 = c5 === p2 && t6[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c5 === v ? s6 + r3 : d3 >= 0 ? (e6.push(a3), s6.slice(0, d3) + h2 + s6.slice(d3) + o3 + x2) : s6 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t6, l3 + (t6[s5] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e6];
};
var S2 = class _S {
  constructor({ strings: t6, _$litType$: i7 }, e6) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u5 = t6.length - 1, d3 = this.parts, [f3, v3] = N(t6, i7);
    if (this.el = _S.createElement(f3, e6), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t7 = this.el.content.firstChild;
      t7.replaceWith(...t7.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u5; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t7 of r6.getAttributeNames()) if (t7.endsWith(h2)) {
          const i8 = v3[a3++], s5 = r6.getAttribute(t7).split(o3), e7 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e7[2], strings: s5, ctor: "." === e7[1] ? I : "?" === e7[1] ? L : "@" === e7[1] ? z : H }), r6.removeAttribute(t7);
        } else t7.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t7));
        if (y2.test(r6.tagName)) {
          const t7 = r6.textContent.split(o3), i8 = t7.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s5 = 0; s5 < i8; s5++) r6.append(t7[s5], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t7[i8], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t7 = -1;
        for (; -1 !== (t7 = r6.data.indexOf(o3, t7 + 1)); ) d3.push({ type: 7, index: l3 }), t7 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t6, i7) {
    const s5 = l2.createElement("template");
    return s5.innerHTML = t6, s5;
  }
};
function M(t6, i7, s5 = t6, e6) {
  if (i7 === E) return i7;
  let h4 = void 0 !== e6 ? s5._$Co?.[e6] : s5._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h4?.constructor !== o6 && (h4?._$AO?.(false), void 0 === o6 ? h4 = void 0 : (h4 = new o6(t6), h4._$AT(t6, s5, e6)), void 0 !== e6 ? (s5._$Co ?? (s5._$Co = []))[e6] = h4 : s5._$Cl = h4), void 0 !== h4 && (i7 = M(t6, h4._$AS(t6, i7.values), h4, e6)), i7;
}
var R = class {
  constructor(t6, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t6, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t6) {
    const { el: { content: i7 }, parts: s5 } = this._$AD, e6 = (t6?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e6;
    let h4 = P.nextNode(), o6 = 0, n5 = 0, r6 = s5[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h4, h4.nextSibling, this, t6) : 1 === r6.type ? i8 = new r6.ctor(h4, r6.name, r6.strings, this, t6) : 6 === r6.type && (i8 = new Z(h4, this, t6)), this._$AV.push(i8), r6 = s5[++n5];
      }
      o6 !== r6?.index && (h4 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e6;
  }
  p(t6) {
    let i7 = 0;
    for (const s5 of this._$AV) void 0 !== s5 && (void 0 !== s5.strings ? (s5._$AI(t6, s5, i7), i7 += s5.strings.length - 2) : s5._$AI(t6[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t6, i7, s5, e6) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t6, this._$AB = i7, this._$AM = s5, this.options = e6, this._$Cv = e6?.isConnected ?? true;
  }
  get parentNode() {
    let t6 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t6?.nodeType && (t6 = i7.parentNode), t6;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t6, i7 = this) {
    t6 = M(this, t6, i7), a2(t6) ? t6 === A || null == t6 || "" === t6 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t6 !== this._$AH && t6 !== E && this._(t6) : void 0 !== t6._$litType$ ? this.$(t6) : void 0 !== t6.nodeType ? this.T(t6) : d2(t6) ? this.k(t6) : this._(t6);
  }
  O(t6) {
    return this._$AA.parentNode.insertBefore(t6, this._$AB);
  }
  T(t6) {
    this._$AH !== t6 && (this._$AR(), this._$AH = this.O(t6));
  }
  _(t6) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t6 : this.T(l2.createTextNode(t6)), this._$AH = t6;
  }
  $(t6) {
    const { values: i7, _$litType$: s5 } = t6, e6 = "number" == typeof s5 ? this._$AC(t6) : (void 0 === s5.el && (s5.el = S2.createElement(V(s5.h, s5.h[0]), this.options)), s5);
    if (this._$AH?._$AD === e6) this._$AH.p(i7);
    else {
      const t7 = new R(e6, this), s6 = t7.u(this.options);
      t7.p(i7), this.T(s6), this._$AH = t7;
    }
  }
  _$AC(t6) {
    let i7 = C.get(t6.strings);
    return void 0 === i7 && C.set(t6.strings, i7 = new S2(t6)), i7;
  }
  k(t6) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s5, e6 = 0;
    for (const h4 of t6) e6 === i7.length ? i7.push(s5 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s5 = i7[e6], s5._$AI(h4), e6++;
    e6 < i7.length && (this._$AR(s5 && s5._$AB.nextSibling, e6), i7.length = e6);
  }
  _$AR(t6 = this._$AA.nextSibling, s5) {
    for (this._$AP?.(false, true, s5); t6 !== this._$AB; ) {
      const s6 = i3(t6).nextSibling;
      i3(t6).remove(), t6 = s6;
    }
  }
  setConnected(t6) {
    void 0 === this._$AM && (this._$Cv = t6, this._$AP?.(t6));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t6, i7, s5, e6, h4) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t6, this.name = i7, this._$AM = e6, this.options = h4, s5.length > 2 || "" !== s5[0] || "" !== s5[1] ? (this._$AH = Array(s5.length - 1).fill(new String()), this.strings = s5) : this._$AH = A;
  }
  _$AI(t6, i7 = this, s5, e6) {
    const h4 = this.strings;
    let o6 = false;
    if (void 0 === h4) t6 = M(this, t6, i7, 0), o6 = !a2(t6) || t6 !== this._$AH && t6 !== E, o6 && (this._$AH = t6);
    else {
      const e7 = t6;
      let n5, r6;
      for (t6 = h4[0], n5 = 0; n5 < h4.length - 1; n5++) r6 = M(this, e7[s5 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t6 = A : t6 !== A && (t6 += (r6 ?? "") + h4[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e6 && this.j(t6);
  }
  j(t6) {
    t6 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t6 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t6) {
    this.element[this.name] = t6 === A ? void 0 : t6;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t6) {
    this.element.toggleAttribute(this.name, !!t6 && t6 !== A);
  }
};
var z = class extends H {
  constructor(t6, i7, s5, e6, h4) {
    super(t6, i7, s5, e6, h4), this.type = 5;
  }
  _$AI(t6, i7 = this) {
    if ((t6 = M(this, t6, i7, 0) ?? A) === E) return;
    const s5 = this._$AH, e6 = t6 === A && s5 !== A || t6.capture !== s5.capture || t6.once !== s5.once || t6.passive !== s5.passive, h4 = t6 !== A && (s5 === A || e6);
    e6 && this.element.removeEventListener(this.name, this, s5), h4 && this.element.addEventListener(this.name, this, t6), this._$AH = t6;
  }
  handleEvent(t6) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t6) : this._$AH.handleEvent(t6);
  }
};
var Z = class {
  constructor(t6, i7, s5) {
    this.element = t6, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s5;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t6) {
    M(this, t6);
  }
};
var j = { M: h2, P: o3, A: n3, C: 1, L: N, R, D: d2, V: M, I: k, H, N: L, U: z, B: I, F: Z };
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t6, i7, s5) => {
  const e6 = s5?.renderBefore ?? i7;
  let h4 = e6._$litPart$;
  if (void 0 === h4) {
    const t7 = s5?.renderBefore ?? null;
    e6._$litPart$ = h4 = new k(i7.insertBefore(c3(), t7), t7, void 0, s5 ?? {});
  }
  return h4._$AI(t6), h4;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t6 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t6.firstChild), t6;
  }
  update(t6) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t6), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t6) => (e6, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t6, e6);
  }) : customElements.define(t6, e6);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t6 = o5, e6, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s5 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s5 && globalThis.litPropertyMetadata.set(i7, s5 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t6 = Object.create(t6)).wrapped = true), s5.set(r6.name, t6), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e6.get.call(this);
      e6.set.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    }, init(e7) {
      return void 0 !== e7 && this.C(o6, void 0, t6, e7), e7;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e6.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t6) {
  return (e6, o6) => "object" == typeof o6 ? r4(t6, e6, o6) : ((t7, e7, o7) => {
    const r6 = e7.hasOwnProperty(o7);
    return e7.constructor.createProperty(o7, t7), r6 ? Object.getOwnPropertyDescriptor(e7, o7) : void 0;
  })(t6, e6, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// node_modules/lit-html/directive.js
var t4 = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4, EVENT: 5, ELEMENT: 6 };
var e5 = (t6) => (...e6) => ({ _$litDirective$: t6, values: e6 });
var i5 = class {
  constructor(t6) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t6, e6, i7) {
    this._$Ct = t6, this._$AM = e6, this._$Ci = i7;
  }
  _$AS(t6, e6) {
    return this.update(t6, e6);
  }
  update(t6, e6) {
    return this.render(...e6);
  }
};

// node_modules/lit-html/directive-helpers.js
var { I: t5 } = j;
var i6 = (o6) => o6;
var s4 = () => document.createComment("");
var v2 = (o6, n5, e6) => {
  const l3 = o6._$AA.parentNode, d3 = void 0 === n5 ? o6._$AB : n5._$AA;
  if (void 0 === e6) {
    const i7 = l3.insertBefore(s4(), d3), n6 = l3.insertBefore(s4(), d3);
    e6 = new t5(i7, n6, o6, o6.options);
  } else {
    const t6 = e6._$AB.nextSibling, n6 = e6._$AM, c5 = n6 !== o6;
    if (c5) {
      let t7;
      e6._$AQ?.(o6), e6._$AM = o6, void 0 !== e6._$AP && (t7 = o6._$AU) !== n6._$AU && e6._$AP(t7);
    }
    if (t6 !== d3 || c5) {
      let o7 = e6._$AA;
      for (; o7 !== t6; ) {
        const t7 = i6(o7).nextSibling;
        i6(l3).insertBefore(o7, d3), o7 = t7;
      }
    }
  }
  return e6;
};
var u3 = (o6, t6, i7 = o6) => (o6._$AI(t6, i7), o6);
var m2 = {};
var p3 = (o6, t6 = m2) => o6._$AH = t6;
var M2 = (o6) => o6._$AH;
var h3 = (o6) => {
  o6._$AR(), o6._$AA.remove();
};

// node_modules/lit-html/directives/repeat.js
var u4 = (e6, s5, t6) => {
  const r6 = /* @__PURE__ */ new Map();
  for (let l3 = s5; l3 <= t6; l3++) r6.set(e6[l3], l3);
  return r6;
};
var c4 = e5(class extends i5 {
  constructor(e6) {
    if (super(e6), e6.type !== t4.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(e6, s5, t6) {
    let r6;
    void 0 === t6 ? t6 = s5 : void 0 !== s5 && (r6 = s5);
    const l3 = [], o6 = [];
    let i7 = 0;
    for (const s6 of e6) l3[i7] = r6 ? r6(s6, i7) : i7, o6[i7] = t6(s6, i7), i7++;
    return { values: o6, keys: l3 };
  }
  render(e6, s5, t6) {
    return this.dt(e6, s5, t6).values;
  }
  update(s5, [t6, r6, c5]) {
    const d3 = M2(s5), { values: p4, keys: a3 } = this.dt(t6, r6, c5);
    if (!Array.isArray(d3)) return this.ut = a3, p4;
    const h4 = this.ut ?? (this.ut = []), v3 = [];
    let m3, y3, x2 = 0, j2 = d3.length - 1, k2 = 0, w2 = p4.length - 1;
    for (; x2 <= j2 && k2 <= w2; ) if (null === d3[x2]) x2++;
    else if (null === d3[j2]) j2--;
    else if (h4[x2] === a3[k2]) v3[k2] = u3(d3[x2], p4[k2]), x2++, k2++;
    else if (h4[j2] === a3[w2]) v3[w2] = u3(d3[j2], p4[w2]), j2--, w2--;
    else if (h4[x2] === a3[w2]) v3[w2] = u3(d3[x2], p4[w2]), v2(s5, v3[w2 + 1], d3[x2]), x2++, w2--;
    else if (h4[j2] === a3[k2]) v3[k2] = u3(d3[j2], p4[k2]), v2(s5, d3[x2], d3[j2]), j2--, k2++;
    else if (void 0 === m3 && (m3 = u4(a3, k2, w2), y3 = u4(h4, x2, j2)), m3.has(h4[x2])) if (m3.has(h4[j2])) {
      const e6 = y3.get(a3[k2]), t7 = void 0 !== e6 ? d3[e6] : null;
      if (null === t7) {
        const e7 = v2(s5, d3[x2]);
        u3(e7, p4[k2]), v3[k2] = e7;
      } else v3[k2] = u3(t7, p4[k2]), v2(s5, d3[x2], t7), d3[e6] = null;
      k2++;
    } else h3(d3[j2]), j2--;
    else h3(d3[x2]), x2++;
    for (; k2 <= w2; ) {
      const e6 = v2(s5, v3[w2 + 1]);
      u3(e6, p4[k2]), v3[k2++] = e6;
    }
    for (; x2 <= j2; ) {
      const e6 = d3[x2++];
      null !== e6 && h3(e6);
    }
    return this.ut = a3, p3(s5, v3), E;
  }
});

// src/const.ts
var CARD_VERSION = "3.0.0";
var DEFAULT_LIST_ROWS = 6;
var DELIVERED = 0;
var WAITING = 1;
var RECEIVED = 2;
var IN_TRANSPORT = 3;
var IN_DELIVERY = 4;
var READY_FOR_PICKUP = 5;
var RETURNED = 6;
var UNKNOWN = 7;
var STATUSES = [WAITING, RECEIVED, IN_TRANSPORT, IN_DELIVERY, READY_FOR_PICKUP, DELIVERED, RETURNED, UNKNOWN];
var AT_PICKUP_POINT = [READY_FOR_PICKUP, DELIVERED, RETURNED];
var FINISHED = [DELIVERED, RETURNED];
var STEPS = {
  [WAITING]: 1,
  [RECEIVED]: 2,
  [IN_TRANSPORT]: 3,
  [IN_DELIVERY]: 4,
  [READY_FOR_PICKUP]: 5,
  [DELIVERED]: 6,
  [RETURNED]: 6,
  [UNKNOWN]: 0
};
var STEP_COUNT = 6;

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function listRowsField(held) {
  return held ? [] : [{ name: "list_rows", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } }];
}
function shownField(offered, label) {
  return {
    name: "shown",
    selector: { select: { multiple: true, mode: "list", options: offered.map((value) => ({ value, label: label(value) })) } }
  };
}

// src/layouts.ts
var LAYOUTS = ["full", "overview", "compact", "line"];
var OVERVIEW_MIN_ROWS = 3;
var PICKUP_ROW_PX = 24;
function overviewSize(heldRows, pickups, extraPx = 0) {
  const listable = pickups > 1 ? pickups : 0;
  const saved = 32 - PICKUP_ROW_PX;
  const rows = heldRows === void 0 ? OVERVIEW_MIN_ROWS + Math.max(0, Math.ceil((PICKUP_ROW_PX * listable - saved) / 64)) : Math.max(heldRows, OVERVIEW_MIN_ROWS);
  const spare = 64 * (rows - OVERVIEW_MIN_ROWS) + (heldRows !== void 0 && heldRows >= OVERVIEW_MIN_ROWS ? extraPx : 0);
  const pickupRows = Math.min(listable, Math.floor((spare + saved) / PICKUP_ROW_PX));
  const room = spare + (pickupRows ? saved : 0) - PICKUP_ROW_PX * pickupRows;
  const barRows = 2 + Math.floor(room / 32);
  return { rows, pickupRows, barRows, spread: room % 32 / (barRows + 1) };
}
var COMPACT_ROW_PX = 32;
var layoutStyles = /* @__PURE__ */ (() => i`
    /* The status's colour, for the layouts' icons and steps. */
    .status-1,
    .status-2 {
        --pt-tone: var(--info-color, #039be5);
    }

    .status-3,
    .status-4 {
        --pt-tone: var(--state-icon-color, #44739e);
    }

    .status-5 {
        --pt-tone: var(--success-color, #43a047);
    }

    .status-0 {
        --pt-tone: var(--secondary-text-color);
    }

    .status-6,
    .status-7 {
        --pt-tone: var(--error-color, #db4437);
    }

    .tone-ready {
        --pt-tone: var(--success-color, #43a047);
    }

    .tone-exception {
        --pt-tone: var(--error-color, #db4437);
    }

    .tone-today,
    .tone-moving {
        --pt-tone: var(--state-icon-color, #44739e);
    }

    .tone-none {
        --pt-tone: var(--secondary-text-color);
    }

    /* The six steps of a package, as the full layout's: segments 4 px high, 2 px apart, done in the status's colour. */
    .mini-steps {
        display: flex;
        gap: 2px;
        align-items: center;
        color: var(--pt-tone);
    }

    .mini-steps span {
        flex: 1 1 0;
        height: 4px;
        border-radius: 2px;
        background: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
        transition: background-color 0.6s ease-out;
    }

    .mini-steps .done {
        background: currentColor;
    }

    .when {
        text-align: end;
        white-space: nowrap;
        color: var(--secondary-text-color);
    }

    .more {
        font-size: 12px;
        color: var(--secondary-text-color);
    }

    .name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A part that opens the carrier's page lights on hover, a 12 % tint drawn 4 px past its text. */
    .opens {
        position: relative;
        cursor: pointer;
        isolation: isolate;
    }

    .opens::after {
        content: "";
        position: absolute;
        z-index: -1;
        border-radius: 8px;
    }

    @media (hover: hover) {
        .opens:hover::after {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
    }

    .opens:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: -2px;
        border-radius: 8px;
    }

    /*
     * overview. 16 + 32 + 12 + 32 + 20 + 24 + 8 + 24 + 16 = 184 with the borders out of the 20, three rows exactly, and
     * overviewSize shares out every row more. The narrow card's 12 px padding leaves 8 px more, which goes to the gaps.
     */
    .headline {
        flex: none;
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        grid-auto-rows: 32px;
        gap: 0 10px;
        align-items: center;
        margin-top: calc(12px + var(--pt-spread, 0px));
    }

    .narrow .headline {
        margin-top: calc(16px + var(--pt-spread, 0px));
    }

    /* Listing packages to collect, its row is theirs, and its count reaches past it into the room around. */
    .headline.listed {
        grid-auto-rows: 24px;
    }

    .headline-count {
        font-size: 30px;
        line-height: 32px;
        font-weight: 500;
        color: var(--pt-tone);
    }

    .headline-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
    }

    /* With nothing on its way, a disc stands in the count's place, and the text is the card's own colour beside it. */
    .nothing-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .nothing-icon ha-icon {
        display: flex;
    }

    .tone-none .headline-what,
    .nothing .headline-what {
        color: var(--primary-text-color);
    }

    /* It stands in a faint box with a dashed edge, so it reads as the place of the packages rather than a stray line. The
       box is 48 px, which leaves full at 400 px and wider three rows with two lines of pills under it. */
    .nothing,
    .overview .headline.tone-none {
        padding: 7px 12px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--primary-text-color) 4%, transparent);
        border: 1px dashed color-mix(in srgb, var(--secondary-text-color) 35%, transparent);
    }

    /* full and compact say it under the title, where their list would start. */
    .nothing {
        flex: none;
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 16px;
    }

    /* overview's rows are counted, so the pills under its box keep 12 px, as in full, rather than the bars' gap. Its fewest
       rows still have room for the box, 16 px under the title. */
    .overview .headline.tone-none {
        margin-top: calc(16px + var(--pt-spread, 0px));
        margin-bottom: -6px;
    }

    .narrow.overview .headline.tone-none {
        margin-bottom: -10px;
    }

    /* The headline's texts are written to follow a count, so where one starts a line its first letter is a capital. */
    .headline-what::first-letter,
    .line-main::first-letter {
        text-transform: uppercase;
    }

    .headline-what {
        font-size: 14px;
        line-height: 16px;
        color: var(--pt-tone);
    }

    .headline-sub,
    .pickup-row {
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    .headline-sub.down {
        color: var(--warning-color, #ffa600);
    }

    /* A package to collect, from the card's edge to its code, each on a row of the headline's height. */
    .pickup-row {
        grid-column: 1 / 3;
        font-size: 13px;
        color: var(--primary-text-color);
    }

    .pickup-row .by {
        color: var(--secondary-text-color);
    }

    .collect {
        justify-self: end;
        display: flex;
        align-items: center;
        gap: 4px;
    }

    /* A QR button's place is kept on a row without one, so the codes end in one column. */
    .collect .no-qr {
        width: 32px;
    }

    .bars {
        flex: none;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: calc(8px + var(--pt-spread, 0px)) 16px;
        /* The card's borders are inside its height, so they come out of this gap, as the card measures them. */
        margin-top: calc(20px - var(--pt-borders, 2px) + var(--pt-spread, 0px));
    }

    .narrow .bars {
        margin-top: calc(24px - var(--pt-borders, 2px) + var(--pt-spread, 0px));
    }

    /* The sensors where the bars would be, from where they would start. */
    .overview .sensors {
        margin-top: calc(20px - var(--pt-borders, 2px));
    }

    /* Two lines of pills always fit under the headline, so a narrow card drops their times, which stay in the tooltips. */
    .narrow.overview .sensors {
        margin-top: calc(24px - var(--pt-borders, 2px));
        max-height: 42px;
        overflow: hidden;
    }

    .narrow.overview .sensor-time {
        display: none;
    }

    .bar {
        height: 24px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
    }

    .bar.opens::after {
        inset: -2px -4px;
    }

    .bar-label {
        height: 16px;
        display: grid;
        grid-template-columns: var(--pt-columns);
        align-items: center;
        gap: 0 4px;
        font-size: 12px;
        line-height: 16px;
    }

    .bar-label > ha-icon {
        --mdc-icon-size: 14px;
        display: flex;
        color: var(--pt-tone);
    }

    /* The day in words stays laid out out of sight while the short one is shown, so it can still be measured. */
    .when-short,
    .short .when-long {
        position: absolute;
        right: 0;
        visibility: hidden;
    }

    .short .when-short {
        position: static;
        visibility: visible;
    }

    .bar .when {
        position: relative;
    }

    /* compact. 32 px rows under a 24 px gap, so an odd number of them ends on the card's rows. */
    .rows {
        margin-top: 24px;
    }

    .row {
        height: var(--pt-row, 32px);
        display: grid;
        grid-template-columns: var(--pt-columns);
        align-items: center;
        gap: 0 8px;
        font-size: 14px;
        line-height: 20px;
        color: var(--primary-text-color);
    }

    .narrow .row {
        gap: 0 6px;
    }

    .row + .row {
        box-shadow: inset 0 1px var(--divider-color);
    }

    .row.opens::after {
        inset: 2px -4px;
    }

    .row > ha-icon {
        --mdc-icon-size: 18px;
        display: flex;
        color: var(--pt-tone);
    }

    .row .when {
        font-size: 12px;
    }

    .row.more-row {
        display: flex;
    }

    /*
     * The button on a row that lights itself. The lit area is 28 px high in a 32 px row, so the hover disc is 22 px, 3 px
     * off its top and bottom, and ends where the row's content does, 4 px from its end.
     */
    .row .icon-button {
        width: 28px;
        height: 28px;
        padding: 3px;
        background-clip: content-box;
        /* A grid item at its cell's start ignores a negative end margin. */
        justify-self: end;
        margin-inline-end: -3px;
        --mdc-icon-size: 16px;
    }

    @media (hover: hover) {
        .row .icon-button:hover {
            color: var(--primary-text-color);
            background-color: color-mix(in srgb, var(--primary-text-color) 24%, transparent);
        }

        .headline .icon-button:hover {
            color: var(--primary-text-color);
            background-color: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
        }
    }

    /* The header's icon, and line's, in the headline's tone unless its colour is off. */
    .look-disc[class*="tone-"] {
        --look-state: var(--pt-tone);
    }

    /* line. The shared look-line, in the headline's tone. Not named line, which is a package's event line. */

    .line-main {
        color: var(--pt-tone);
    }

    .look-line-rest .exception {
        color: var(--error-color, #db4437);
    }

    .look-line-rest .down {
        color: var(--warning-color, #ffa600);
    }

    @media (prefers-reduced-motion: reduce) {
        .mini-steps span {
            transition: none;
        }
    }
`)();

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var DEFAULT_LIST_ROWS2 = 4;
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsOf(height) {
  return Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function validRows(config, minRows) {
  const rows = config.rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= minRows;
}
function validHeight(config, minRows) {
  const height = config.height;
  return height === void 0 || height === null || typeof height === "number" && height >= rowsHeight(minRows);
}
function validListRows(config) {
  const rows = config.list_rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= 1;
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}
function wholeRows(height) {
  return rowsHeight(rowsOf(height));
}
function listHeight(config) {
  return (config.list_rows ?? DEFAULT_LIST_ROWS2) * (ROW_PX + ROW_GAP_PX);
}
function ownHeight(config) {
  if (typeof config.rows === "number") {
    return rowsHeight(config.rows);
  }
  return typeof config.height === "number" ? config.height : void 0;
}
function gridRows(config) {
  const height = ownHeight(config);
  return height === void 0 ? void 0 : rowsOf(height);
}
function heightStyle(config, layout) {
  if (layout === "grid" && typeof layoutRows(config) === "number") {
    return "height: 100%";
  }
  const height = ownHeight(config);
  return height === void 0 ? "" : `height: ${height}px`;
}
function cardSize(config, rest = 2) {
  const set = layoutRows(config);
  const held = typeof set === "number" ? rowsHeight(set) : ownHeight(config);
  return Math.ceil((held ?? wholeRows(listHeight(config) + rest * (ROW_PX + ROW_GAP_PX))) / 50);
}
function filledHeights(rest, list, most) {
  const content = rest + Math.min(list, most);
  const card = wholeRows(content - 0.01);
  return list > most ? { card, list: most + card - content } : { card };
}

// src/localize/languages/en.json
var en_default = {
  common: {
    invalid_configuration: "Invalid configuration",
    removed_options: "These options are no longer in use, {options}. Remove them. The README's section on upgrading tells more.",
    invalid_rows: "Invalid rows. It must be a whole number of at least {min}.",
    invalid_height: "Invalid height. It must be a number of pixels, at least {min}.",
    invalid_list_rows: "Invalid list_rows. It must be a whole number of at least 1.",
    description: "Package tracker card for tracking parcels",
    name: "Package tracker card",
    title: "Packages",
    incoming_moving: "Incoming packages on their way",
    outgoing_moving: "Sent packages on their way",
    checked: "checked",
    just_now: "just now",
    unavailable: "not available",
    no_entities: "Add the package sensors in the card's settings",
    missing_one: "Package sensor not found",
    missing_other: "{count} package sensors not found",
    wrong_one: "The selected sensor is not a package sensor",
    wrong_other: "{count} selected sensors are not package sensors",
    away: "The packages are not available right now",
    pickup_by: "Pick up by",
    estimated: "Estimated",
    show_code: "Show the pickup code",
    compartment: "Compartment",
    shelf: "Shelf",
    show_qr: "Show the QR code",
    qr_code: "QR code",
    close: "Close",
    parcels: "parcels"
  },
  statuses: {
    "0": "Delivered",
    "1": "Waiting",
    "2": "Received by the carrier",
    "3": "In transit",
    "4": "Being delivered",
    "5": "Ready for pickup",
    "6": "Returned to sender",
    "7": "Exception"
  },
  editor: {
    entity: "Tracked accounts",
    entity_helper: "The accounts whose packages are shown. Packages from several are listed together.",
    layout: "Layout",
    layout_helper: "Full lists every package with its details. Overview tells at a glance what needs doing. Compact lists the essentials, a row for each package. Line is a single row.",
    layout_full: "Full",
    layout_overview: "Overview",
    layout_compact: "Compact",
    layout_line: "Line",
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    statuses: "Statuses to show",
    statuses_helper: "Only packages with one of these statuses are listed. With none chosen, all of them are.",
    direction: "Direction",
    direction_helper: "Incoming packages, sent ones, or both. A package whose direction the integration doesn't give is taken as incoming.",
    direction_all: "All",
    direction_incoming: "Incoming",
    direction_outgoing: "Sent",
    max_events: "Most incoming packages to show",
    max_sent_events: "Most sent packages to show",
    list_rows: "Greatest height of the list, in rows",
    list_rows_helper: "Rows mean the rows of a sections view. A list longer than this scrolls.",
    shown: "Details shown",
    show_progress: "Progress bar",
    show_latest_event: "Status and time",
    show_latest_event_message: "Latest event",
    show_latest_event_location: "Latest location",
    show_origin: "Sender",
    show_destination: "Destination",
    show_pickup: "Pickup time",
    show_details: "Weight and parcels",
    show_sensors: "Show the package sensors' status when there's nothing to list",
    show_sensors_helper: "Each package sensor, and when it last checked for packages. A sensor that doesn't answer is always shown as a warning, whether there are packages or not.",
    wrap_text: "Wrap long texts",
    wrap_text_helper: "When this is off, overlong texts are cut short instead of wrapping",
    pickup_code: "Pickup code",
    pickup_code_helper: "The code the package can be picked up with. It must be turned on in the integration's settings too.",
    pickup_code_hidden: "Never shown",
    pickup_code_always: "Always shown",
    pickup_code_toggle: "Revealed when clicked",
    tracking_link: "Package tracking",
    tracking_link_helper: "A click on what opens the official package tracking page",
    tracking_link_row: "The whole row",
    tracking_link_number: "The shipment number",
    tracking_link_none: "Nothing"
  },
  layout: {
    by: "by",
    more_one: "+{count} more",
    more_other: "+{count} more",
    ready_one: "ready for pickup",
    ready_other: "ready for pickup",
    exception_one: "exception",
    exception_other: "exceptions",
    today_one: "arriving today",
    today_other: "arriving today",
    moving_one: "on the way",
    moving_other: "on the way",
    none: "no packages on the way",
    next: "Next due {day}",
    checked: "Checked {ago} ago",
    checked_now: "Checked just now",
    line_exceptions_one: "{count} exception",
    line_exceptions_other: "{count} exceptions",
    line_moving_one: "{count} on the way",
    line_moving_other: "{count} on the way",
    line_sent_one: "{count} sent",
    line_sent_other: "{count} sent",
    down: "Not answering: {names}"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    invalid_configuration: "Virheellinen konfiguraatio",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne. Lis\xE4tietoja README:n p\xE4ivitysosiosta.",
    invalid_rows: "Virheellinen rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n {min}.",
    invalid_height: "Virheellinen height. Sen on oltava luku pikselein\xE4, v\xE4hint\xE4\xE4n {min}.",
    invalid_list_rows: "Virheellinen list_rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n 1.",
    description: "Kortti pakettil\xE4hetysten seuraamiseen",
    name: "L\xE4hetysten seuranta",
    title: "Paketit",
    incoming_moving: "Saapuvia paketteja matkalla",
    outgoing_moving: "L\xE4hetettyj\xE4 paketteja matkalla",
    checked: "tarkistettu",
    just_now: "juuri nyt",
    unavailable: "ei k\xE4ytett\xE4viss\xE4",
    no_entities: "Lis\xE4\xE4 pakettianturit kortin asetuksista",
    missing_one: "Pakettianturia ei l\xF6ydy",
    missing_other: "{count} pakettianturia ei l\xF6ydy",
    wrong_one: "Valittu anturi ei ole pakettianturi",
    wrong_other: "{count} valituista antureista ei ole pakettiantureita",
    away: "Pakettien tiedot eiv\xE4t ole juuri nyt saatavilla",
    pickup_by: "Nouda viimeist\xE4\xE4n",
    estimated: "Arvio",
    show_code: "N\xE4yt\xE4 noutokoodi",
    compartment: "Lokero",
    shelf: "Hylly",
    show_qr: "N\xE4yt\xE4 QR-koodi",
    qr_code: "QR-koodi",
    close: "Sulje",
    parcels: "kollia"
  },
  statuses: {
    "0": "Toimitettu",
    "1": "Odottaa",
    "2": "Vastaanotettu",
    "3": "Kuljetuksessa",
    "4": "Toimituksessa",
    "5": "Noudettavissa",
    "6": "Palautettu l\xE4hett\xE4j\xE4lle",
    "7": "Poikkeama"
  },
  editor: {
    entity: "Seurattavat tilit",
    entity_helper: "Tilit, joiden paketit n\xE4ytet\xE4\xE4n. Useamman tilin paketit listataan yhdess\xE4.",
    layout: "Asettelu",
    layout_helper: "T\xE4ysi listaa jokaisen paketin tietoineen. Yleiskuva kertoo yhdell\xE4 silm\xE4yksell\xE4, mit\xE4 pit\xE4\xE4 tehd\xE4. Tiivis listaa olennaisen, rivi pakettia kohden. Rivi on yksi ainoa rivi.",
    layout_full: "T\xE4ysi",
    layout_overview: "Yleiskuva",
    layout_compact: "Tiivis",
    layout_line: "Rivi",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    statuses: "N\xE4ytett\xE4v\xE4t tilat",
    statuses_helper: "Listalla n\xE4ytet\xE4\xE4n vain paketit, joilla on jokin n\xE4ist\xE4 tiloista. Jos mit\xE4\xE4n ei ole valittu, n\xE4ytet\xE4\xE4n kaikki.",
    direction: "Suunta",
    direction_helper: "Saapuvat paketit, l\xE4hetetyt tai molemmat. Paketti, jonka suuntaa integraatio ei kerro, tulkitaan saapuvaksi.",
    direction_all: "Kaikki",
    direction_incoming: "Saapuvat",
    direction_outgoing: "L\xE4hetetyt",
    max_events: "Saapuvia paketteja enint\xE4\xE4n",
    max_sent_events: "L\xE4hetettyj\xE4 paketteja enint\xE4\xE4n",
    list_rows: "Listan suurin korkeus rivein\xE4",
    list_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4. T\xE4t\xE4 pidempi lista vierii.",
    shown: "N\xE4ytett\xE4v\xE4t tiedot",
    show_progress: "Edistymispalkki",
    show_latest_event: "Tila ja aika",
    show_latest_event_message: "Viimeisin tapahtuma",
    show_latest_event_location: "Viimeisin sijainti",
    show_origin: "L\xE4hett\xE4j\xE4",
    show_destination: "M\xE4\xE4r\xE4np\xE4\xE4",
    show_pickup: "Noutoaika",
    show_details: "Paino ja kollit",
    show_sensors: "N\xE4yt\xE4 pakettianturien tila, kun paketteja ei ole",
    show_sensors_helper: "Jokainen pakettianturi, ja milloin se viimeksi tarkisti paketit. Anturi, joka ei vastaa, n\xE4ytet\xE4\xE4n varoituksena aina, oli paketteja tai ei.",
    wrap_text: "Rivit\xE4 pitk\xE4t tekstit",
    wrap_text_helper: "Kun asetus on pois p\xE4\xE4lt\xE4, ylipitk\xE4t tekstit lyhennet\xE4\xE4n rivitt\xE4misen sijaan",
    pickup_code: "Noutokoodi",
    pickup_code_helper: "Koodi, jolla paketin voi noutaa. Oltava p\xE4\xE4ll\xE4 my\xF6s integraation asetuksissa.",
    pickup_code_hidden: "Ei n\xE4ytet\xE4",
    pickup_code_always: "N\xE4ytet\xE4\xE4n aina",
    pickup_code_toggle: "Paljastuu napsauttamalla",
    tracking_link: "L\xE4hetyksen seuranta",
    tracking_link_helper: "Mist\xE4 napsauttamalla virallinen l\xE4hetyksen seuranta avautuu",
    tracking_link_row: "Koko rivilt\xE4",
    tracking_link_number: "L\xE4hetystunnuksesta",
    tracking_link_none: "Ei mist\xE4\xE4n"
  },
  layout: {
    by: "viimeist\xE4\xE4n",
    more_one: "+{count} muu",
    more_other: "+{count} muuta",
    ready_one: "noudettavissa",
    ready_other: "noudettavissa",
    exception_one: "poikkeama",
    exception_other: "poikkeamaa",
    today_one: "toimitetaan t\xE4n\xE4\xE4n",
    today_other: "toimitetaan t\xE4n\xE4\xE4n",
    moving_one: "matkalla",
    moving_other: "matkalla",
    none: "ei paketteja matkalla",
    next: "Seuraava arviolta {day}",
    checked: "Tarkistettu {ago} sitten",
    checked_now: "Tarkistettu juuri nyt",
    line_exceptions_one: "{count} poikkeama",
    line_exceptions_other: "{count} poikkeamaa",
    line_moving_one: "{count} matkalla",
    line_moving_other: "{count} matkalla",
    line_sent_one: "{count} l\xE4hetetty",
    line_sent_other: "{count} l\xE4hetetty\xE4",
    down: "Ei vastaa: {names}"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var ICON_MODES = ["auto", "custom"];
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

// src/editor.ts
var DEFAULTS = {
  layout: "full",
  icon_mode: ICON_MODES[0],
  icon_color: true,
  show_progress: true,
  show_pickup: true,
  show_details: false,
  show_sensors: true,
  wrap_text: false,
  pickup_code: "hidden",
  tracking_link: "row",
  direction: "all",
  show_latest_event: true,
  show_latest_event_message: true,
  show_latest_event_location: true,
  show_origin: true,
  show_destination: true
};
function withTitle(config) {
  const { name, ...rest } = config;
  return name === void 0 || rest.title !== void 0 ? { ...rest } : { ...rest, title: name };
}
function trackingEntities(hass) {
  return Object.keys(hass.states).filter((id) => Array.isArray(hass.states[id]?.attributes?.packages)).sort();
}
var PARTS = [
  "show_progress",
  "show_latest_event",
  "show_details",
  "show_latest_event_message",
  "show_latest_event_location",
  "show_origin",
  "show_destination",
  "show_pickup"
];
function shownParts(config) {
  return PARTS.filter((part) => DEFAULTS[part] ? config[part] !== false : config[part] === true);
}
function partSwitches(shown) {
  return Object.fromEntries(PARTS.map((part) => [part, shown.includes(part)]));
}
var toggle = (name) => ({ name, selector: { boolean: {} } });
function schema(hass, config, text) {
  const layout = config.layout ?? "full";
  const full = layout === "full";
  const headed = layout !== "line";
  const listed = full || layout === "compact";
  const custom = iconModeOf(config) === "custom";
  const direction = config.direction ?? "all";
  const held = heightStyle(config, "grid") !== "";
  const number = (name) => ({ name, selector: { number: { min: 1, max: 50, step: 1, mode: "box" } } });
  return [
    layoutField(LAYOUTS, text),
    ...headed ? [{ name: "title", selector: { text: {} } }] : [],
    dropdown("icon_mode", ICON_MODES, text),
    ...custom ? [{ name: "icon", selector: { icon: {} } }] : [],
    // Without an icon there is nothing to colour.
    ...custom && !config.icon ? [] : [toggle("icon_color")],
    {
      name: "entity",
      required: true,
      selector: { entity: { multiple: true, include_entities: trackingEntities(hass) } }
    },
    dropdown("direction", ["all", "incoming", "outgoing"], text),
    ...listed && direction !== "outgoing" ? [number("max_events")] : [],
    ...listed && direction !== "incoming" ? [number("max_sent_events")] : [],
    {
      name: "statuses",
      selector: {
        select: {
          multiple: true,
          mode: "list",
          options: STATUSES.map((status) => ({ value: String(status), label: text(`statuses.${status}`) }))
        }
      }
    },
    ...full ? [shownField(PARTS, (part) => text(`editor.${part}`))] : [],
    ...headed ? [dropdown("pickup_code", ["hidden", "always", "toggle"], text)] : [],
    ...full && !held ? [toggle("wrap_text")] : [],
    ...headed ? [toggle("show_sensors")] : [],
    ...listed ? listRowsField(held) : [],
    // Only `full` has a number to open the page from, and `line` opens nothing.
    ...headed ? [dropdown("tracking_link", full ? ["row", "number", "none"] : ["row", "none"], text)] : []
  ];
}
var PackageTrackerCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:package-tracker-card", entity: [] };
  }
  setConfig(config) {
    this.config = withTitle(config);
  }
  render() {
    if (!this.hass) {
      return A;
    }
    const entity = typeof this.config.entity === "string" ? [this.config.entity] : this.config.entity;
    const statuses = (this.config.statuses?.length ? this.config.statuses : STATUSES).map(String);
    const link = this.config.tracking_link === "number" && (this.config.layout ?? "full") !== "full" ? { tracking_link: "row" } : {};
    return b2`
            <ha-form
                .hass=${this.hass}
                .data=${{ ...DEFAULTS, list_rows: DEFAULT_LIST_ROWS, ...this.config, icon_mode: iconModeOf(this.config), entity, statuses, shown: shownParts(this.config), ...link }}
                .schema=${schema(this.hass, this.config, (key) => this.text(key))}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
  }
  valueChanged(event) {
    const { shown, ...value } = event.detail.value;
    const config = { ...value, ...shown ? partSwitches(shown) : {} };
    if (this.config.tracking_link === "number" && config.tracking_link === "row" && (this.config.layout ?? "full") !== "full") {
      config.tracking_link = "number";
    }
    const chosen = (config.statuses ?? []).map(Number);
    const statuses = STATUSES.filter((status) => chosen.includes(status));
    if (statuses.length === 0 || statuses.length === STATUSES.length) {
      delete config.statuses;
    } else {
      config.statuses = statuses;
    }
    if (config.icon_mode === ICON_MODES[0]) {
      delete config.icon;
    }
    if (config.list_rows === DEFAULT_LIST_ROWS) {
      delete config.list_rows;
    }
    for (const key of ["max_events", "max_sent_events", "list_rows", "title", "icon"]) {
      const value2 = config[key];
      if (value2 === void 0 || value2 === null || String(value2) === "") {
        delete config[key];
      }
    }
    for (const [key, value2] of Object.entries(DEFAULTS)) {
      if (config[key] === value2) {
        delete config[key];
      }
    }
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    return helperOf((key) => this.text(key), name, this.text("common.title"));
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
__decorateClass([
  n4({ attribute: false })
], PackageTrackerCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], PackageTrackerCardEditor.prototype, "config", 2);
PackageTrackerCardEditor = __decorateClass([
  t3("package-tracker-card-editor")
], PackageTrackerCardEditor);

// src/fade.ts
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
            ),
            linear-gradient(#000, #000);
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px)), linear-gradient(#000, #000);
    }

    .fade-top.fade-bottom {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
                #000 calc(100% - var(--fade-length, 24px)),
                transparent
            ),
            linear-gradient(#000, #000);
    }

    /*
     * The fade stops short of the part's own scrollbar, which a second layer keeps whole. --look-bar is what the bar
     * takes, from look.ts, and nothing in a card without it.
     */
    .fade-top,
    .fade-bottom {
        mask-size:
            calc(100% - var(--look-bar, 0px)) 100%,
            var(--look-bar, 0px) 100%;
        mask-position:
            0 0,
            100% 0;
        mask-repeat: no-repeat;
    }

    /* Over the card's own scrollbar style, whatever its selector. */
    .scroll-hidden {
        scrollbar-width: none !important;
    }

    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
`;
function markFade(part) {
  const hidden = part.scrollHeight - part.clientHeight;
  part.classList.toggle("fade-top", hidden > 1 && part.scrollTop > 1);
  part.classList.toggle("fade-bottom", hidden > 1 && hidden - part.scrollTop > 1);
}
var onScroll = (event) => markFade(event.currentTarget);
var ScrollFade = class {
  constructor(host, parts, hidesBar = () => false) {
    this.host = host;
    this.parts = parts;
    this.hidesBar = hidesBar;
    /** Each followed part with the children whose size it watches. */
    this.followed = /* @__PURE__ */ new Map();
    this.resized = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const part = this.followed.has(target) ? target : target.parentElement;
        if (part && this.followed.has(part)) {
          markFade(part);
        }
      }
    });
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated) {
      this.follow();
    }
  }
  hostUpdated() {
    if (this.host.isConnected) {
      this.follow();
    }
  }
  hostDisconnected() {
    for (const part of [...this.followed.keys()]) {
      this.forget(part);
    }
  }
  follow() {
    const hidesBar = this.hidesBar();
    const now = new Set(this.parts());
    for (const part of [...this.followed.keys()]) {
      if (!now.has(part)) {
        this.forget(part);
      }
    }
    for (const part of now) {
      if (!this.followed.has(part)) {
        part.addEventListener("scroll", onScroll, { passive: true });
        this.resized?.observe(part);
      }
      part.classList.add("fades");
      part.classList.toggle("scroll-hidden", hidesBar);
      const before = this.followed.get(part) ?? [];
      const children = [...part.children];
      before.filter((child) => !children.includes(child)).forEach((child) => this.resized?.unobserve(child));
      children.filter((child) => !before.includes(child)).forEach((child) => this.resized?.observe(child));
      this.followed.set(part, children);
      markFade(part);
    }
  }
  forget(part) {
    this.followed.get(part)?.forEach((child) => this.resized?.unobserve(child));
    this.followed.delete(part);
    part.removeEventListener("scroll", onScroll);
    this.resized?.unobserve(part);
    part.classList.remove("fades", "fade-top", "fade-bottom", "scroll-hidden");
  }
};

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty(long) || !cut(long) ? "words" : !empty(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
var DIALOG_MIN_PX = 320;
var DIALOG_EDGE_PX = 8;
var lookDialog = /* @__PURE__ */ (() => i`
    .look-dialog {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        flex-direction: column;
        /* The browser's own limit leaves a dialog narrower than its card in a narrow window. */
        max-width: none;
        max-height: min(70vh, 480px);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        border-radius: var(--ha-card-border-radius, 12px);
        background:
            linear-gradient(
                var(--ha-card-background, var(--card-background-color, #fff)),
                var(--ha-card-background, var(--card-background-color, #fff))
            ),
            var(--primary-background-color, #fff);
        color: var(--primary-text-color);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    .look-dialog[open] {
        display: flex;
    }

    .look-dialog::backdrop {
        background: rgba(0, 0, 0, 0.2);
    }

    /* A dialog over a whole card dims that card alone. The backdrop stays, clear, as it takes the clicks beside it. */
    .look-dims {
        position: relative;
    }

    .look-dims dialog::backdrop {
        background: none;
    }

    .look-dims:has(dialog:modal)::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 10;
        border-radius: inherit;
        background: rgba(0, 0, 0, 0.6);
        animation: look-dim-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    @keyframes look-dim-in {
        from {
            opacity: 0;
        }
    }

    @keyframes look-dialog-in {
        from {
            opacity: 0;
            transform: scale(0.97);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-dialog,
        .look-dims:has(dialog:modal)::after {
            animation: none;
        }
    }
`)();
function placeDialog(dialog, line) {
  const box = line.getBoundingClientRect();
  const width = Math.min(Math.max(box.width, DIALOG_MIN_PX), window.innerWidth - 2 * DIALOG_EDGE_PX);
  dialog.style.width = `${width}px`;
  dialog.style.left = `${Math.min(Math.max(box.left, DIALOG_EDGE_PX), window.innerWidth - width - DIALOG_EDGE_PX)}px`;
  const height = dialog.offsetHeight;
  const top = box.top + height <= window.innerHeight - DIALOG_EDGE_PX ? box.top : box.bottom - height;
  dialog.style.top = `${Math.max(top, DIALOG_EDGE_PX)}px`;
}

// src/packages.ts
var ICONS = [
  "mdi:checkbox-marked",
  "mdi:file-document",
  "mdi:clock",
  "mdi:truck-delivery",
  "mdi:human-dolly",
  "mdi:check-decagram",
  "mdi:arrow-u-left-top-bold",
  "mdi:help-circle"
];
var UNKNOWN_ICON = "mdi:help-circle";
function entities(entity) {
  return typeof entity === "string" ? [entity] : entity;
}
function packagesOf(hass, entity) {
  const found = /* @__PURE__ */ new Map();
  let dropped = 0;
  for (const id of entities(entity)) {
    const packages = hass.states[id]?.attributes?.packages;
    if (!Array.isArray(packages)) {
      continue;
    }
    for (const raw of packages) {
      const item = shipmentOf(raw);
      if (!item) {
        dropped++;
        continue;
      }
      const seen = found.get(item.shipment_number);
      if (!seen || moment(item.latest_event_date) > moment(seen.latest_event_date)) {
        found.set(item.shipment_number, item);
      }
    }
  }
  if (dropped > 0 && dropped !== lastDropped) {
    console.warn(`package-tracker-card: left out ${dropped} entries that are not packages in the format README.md describes`);
  }
  lastDropped = dropped;
  return [...found.values()];
}
var lastDropped = 0;
function reasonOf(state) {
  if (!state) {
    return "missing";
  }
  if (state.state === "unavailable") {
    return "unavailable";
  }
  if (Array.isArray(state.attributes.packages)) {
    return void 0;
  }
  return state.state === "unknown" ? "unavailable" : "wrong";
}
function troublesOf(hass, entity) {
  const ids = [...new Set(entities(entity))];
  return ["missing", "wrong", "unavailable"].map((reason) => ({ reason, ids: ids.filter((id) => reasonOf(hass.states[id]) === reason) })).filter((trouble) => trouble.ids.length > 0);
}
var formatters = /* @__PURE__ */ new Map();
function formatter(Kind, language, options) {
  const key = `${Kind.name} ${language} ${JSON.stringify(options)}`;
  const kept = formatters.get(key) ?? new Kind(language, options);
  formatters.set(key, kept);
  return kept;
}
function sensorsOf(hass, entity) {
  const shown = entities(entity).filter((id) => [void 0, "unavailable"].includes(reasonOf(hass.states[id])));
  const sensors = shown.map((id) => {
    const state = hass.states[id];
    const name = state && hass.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]) || state?.attributes?.friendly_name;
    const checked = state?.attributes?.last_checked;
    const deviceId = hass.entities?.[id]?.device_id;
    const device = deviceId ? hass.devices?.[deviceId] : void 0;
    const carrier = device && !device.name_by_user ? device.manufacturer : void 0;
    const full = typeof name === "string" && name !== "" ? name : id.slice(id.indexOf(".") + 1).replaceAll("_", " ");
    return {
      name: full,
      short: carrier || full,
      available: !reasonOf(state),
      checked: typeof checked === "string" && !Number.isNaN(Date.parse(checked)) ? checked : void 0
    };
  });
  return sensors.map(
    (sensor) => sensors.some((other) => other !== sensor && other.short === sensor.short) ? { ...sensor, short: sensor.name } : sensor
  );
}
function since(iso, language, now = Date.now()) {
  const minutes = Math.floor((now - Date.parse(iso)) / 6e4);
  if (!(minutes >= 1)) {
    return void 0;
  }
  const format = (value, unit) => formatter(Intl.NumberFormat, language, { style: "unit", unit, unitDisplay: "short" }).format(value);
  if (minutes < 60) {
    return format(minutes, "minute");
  }
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? format(hours, "hour") : format(Math.floor(hours / 24), "day");
}
function ago(iso, language, now = Date.now()) {
  const minutes = Math.floor((now - Date.parse(iso)) / 6e4);
  if (!(minutes >= 1)) {
    return void 0;
  }
  const format = formatter(Intl.RelativeTimeFormat, language, { numeric: "always", style: "short" });
  if (minutes < 60) {
    return format.format(-minutes, "minute");
  }
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? format.format(-hours, "hour") : format.format(-Math.floor(hours / 24), "day");
}
var TEXTS = [
  "shipment_date",
  "raw_status",
  "direction",
  "origin",
  "recipient",
  "origin_city",
  "destination",
  "destination_city",
  "latest_event",
  "latest_event_city",
  "latest_event_country",
  "latest_event_date",
  "source",
  "tracking_url",
  "estimated_delivery",
  "pickup_deadline"
];
var NUMBERS = ["weight", "package_count"];
var POINT_TEXTS = ["name", "street", "postal_code", "city", "type", "available"];
function shipmentOf(raw) {
  if (!isRecord(raw) || typeof raw.shipment_number !== "string" || raw.shipment_number === "" || raw.status == null || raw.status === "") {
    return void 0;
  }
  const item = { shipment_number: raw.shipment_number, status: statusOf(raw.status) };
  for (const key of TEXTS) {
    if (typeof raw[key] === "string") {
      item[key] = raw[key];
    }
  }
  for (const key of NUMBERS) {
    if (typeof raw[key] === "number" && Number.isFinite(raw[key])) {
      item[key] = raw[key];
    }
  }
  item.pickup_code = textOf(raw.pickup_code);
  item.pickup_qr = textOf(raw.pickup_qr);
  if (isRecord(raw.pickup_point)) {
    const point = { compartment: textOf(raw.pickup_point.compartment) };
    for (const key of POINT_TEXTS) {
      if (typeof raw.pickup_point[key] === "string") {
        point[key] = raw.pickup_point[key];
      }
    }
    item.pickup_point = point;
  }
  return item;
}
function statusOf(status) {
  const value = typeof status === "string" && status.trim() !== "" ? Number(status) : status;
  return typeof value === "number" && Number.isInteger(value) && value >= DELIVERED && value <= UNKNOWN ? value : UNKNOWN;
}
function textOf(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  return typeof value === "string" && value !== "" ? value : void 0;
}
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function withStatuses(packages, statuses) {
  return statuses && statuses.length > 0 ? packages.filter((item) => statuses.includes(item.status)) : packages;
}
function isOutgoing(item) {
  return item.direction?.toLowerCase() === "outgoing";
}
function withDirection(packages, direction) {
  if (!direction || direction === "all") {
    return packages;
  }
  return packages.filter((item) => isOutgoing(item) === (direction === "outgoing"));
}
function withinLimits(packages, maxIncoming, maxSent) {
  let incoming = 0;
  let sent = 0;
  return packages.filter((item) => {
    if (isOutgoing(item)) {
      sent++;
      return maxSent == null || sent <= maxSent;
    }
    incoming++;
    return maxIncoming == null || incoming <= maxIncoming;
  });
}
function sortPackages(packages) {
  return [...packages].sort((one, other) => {
    const oneDone = FINISHED.includes(one.status);
    const otherDone = FINISHED.includes(other.status);
    if (oneDone !== otherDone) {
      return oneDone ? 1 : -1;
    }
    return moment(other.latest_event_date) - moment(one.latest_event_date);
  });
}
function moment(date) {
  const parsed = date ? Date.parse(date) : NaN;
  return Number.isNaN(parsed) ? 0 : parsed;
}
function iconFor(status) {
  return ICONS[status] ?? UNKNOWN_ICON;
}
function momentOf(date) {
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [year, month, day] = date.split("-").map(Number);
    const at2 = new Date(Date.UTC(year, month - 1, day));
    return at2.getUTCMonth() === month - 1 && at2.getUTCDate() === day ? { at: at2, timed: false } : void 0;
  }
  const at = date ? new Date(date) : null;
  return at && !Number.isNaN(at.getTime()) ? { at, timed: true } : void 0;
}
var zoneOf = (moment2, style) => moment2.timed ? style.timeZone : "UTC";
function zoneDay(time, timeZone) {
  const options = { timeZone, year: "numeric", month: "2-digit", day: "2-digit" };
  const parts = formatter(Intl.DateTimeFormat, "en-CA", options).formatToParts(time);
  const part = (type) => Number(parts.find((p4) => p4.type === type)?.value);
  return Date.UTC(part("year"), part("month") - 1, part("day")) / 864e5;
}
var dayOf = (moment2, style) => zoneDay(moment2.at.getTime(), zoneOf(moment2, style));
function clock(at, style) {
  const options = { hour: "numeric", minute: "2-digit", hour12: style.hour12, timeZone: style.timeZone };
  return formatter(Intl.DateTimeFormat, style.language, options).format(at);
}
function formatDateTime(date, style) {
  const moment2 = momentOf(date);
  if (!moment2) {
    return "";
  }
  const options = { day: "numeric", month: "numeric", year: "numeric", timeZone: zoneOf(moment2, style) };
  const day = formatter(Intl.DateTimeFormat, style.language, options).format(moment2.at);
  return moment2.timed ? `${day} ${clock(moment2.at, style)}` : day;
}
function stepsOf(status) {
  return STEPS[status] ?? STEPS[UNKNOWN];
}
function formatShort(date, style, now = Date.now()) {
  const moment2 = momentOf(date);
  if (!moment2) {
    return "";
  }
  if (moment2.timed && dayOf(moment2, style) === zoneDay(now, style.timeZone)) {
    return clock(moment2.at, style);
  }
  const options = { day: "numeric", month: "numeric", timeZone: zoneOf(moment2, style) };
  return formatter(Intl.DateTimeFormat, style.language, options).format(moment2.at);
}
function formatShortDay(date, style, now = Date.now()) {
  const moment2 = momentOf(date);
  if (moment2 && !moment2.timed && dayOf(moment2, style) === zoneDay(now, style.timeZone)) {
    return formatter(Intl.RelativeTimeFormat, style.language, { numeric: "auto" }).format(0, "day");
  }
  return formatShort(date, style, now);
}
function trackingUrl(item) {
  if (typeof item.tracking_url !== "string") {
    return void 0;
  }
  try {
    const url = new URL(item.tracking_url);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : void 0;
  } catch {
    return void 0;
  }
}
function whenOf(item) {
  if (item.status === READY_FOR_PICKUP) {
    return item.pickup_deadline;
  }
  if (item.status === DELIVERED) {
    return item.latest_event_date;
  }
  return item.status === RETURNED || item.status === UNKNOWN ? void 0 : item.estimated_delivery;
}
function formatDay(date, style, now = Date.now()) {
  const moment2 = momentOf(date);
  if (!moment2) {
    return "";
  }
  const days = dayOf(moment2, style) - zoneDay(now, style.timeZone);
  if (Math.abs(days) <= 1) {
    return formatter(Intl.RelativeTimeFormat, style.language, { numeric: "auto" }).format(days, "day");
  }
  const options = { weekday: "short", day: "numeric", month: "numeric", timeZone: zoneOf(moment2, style) };
  return formatter(Intl.DateTimeFormat, style.language, options).format(moment2.at);
}
function nameOf(item) {
  return (isOutgoing(item) ? item.recipient : item.origin) || item.origin_city || item.source || item.shipment_number;
}
function headlineOf(packages) {
  const live = packages.filter((item) => !FINISHED.includes(item.status));
  const deadline = (item) => Date.parse(item.pickup_deadline ?? "") || Infinity;
  const ready = live.filter((item) => item.status === READY_FOR_PICKUP && !isOutgoing(item)).sort((one, other) => deadline(one) - deadline(other));
  const exceptions = live.filter((item) => item.status === UNKNOWN);
  const today = live.filter((item) => item.status === IN_DELIVERY && !isOutgoing(item));
  const moving = live.filter((item) => !ready.includes(item) && !exceptions.includes(item));
  const expected = (item) => momentOf(whenOf(item))?.at.getTime() ?? Infinity;
  const next = [...moving].sort((one, other) => expected(one) - expected(other)).find((item) => expected(item) !== Infinity);
  const [kind, count] = ready.length ? ["ready", ready.length] : exceptions.length ? ["exception", exceptions.length] : today.length ? ["today", today.length] : moving.length ? ["moving", moving.length] : ["none", 0];
  return { kind, count, ready, exceptions, today, moving, next };
}

// node_modules/qrcode-generator/dist/qrcode.mjs
var qrcode = function(typeNumber, errorCorrectionLevel) {
  const PAD0 = 236;
  const PAD1 = 17;
  let _typeNumber = typeNumber;
  const _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
  let _modules = null;
  let _moduleCount = 0;
  let _dataCache = null;
  const _dataList = [];
  const _this = {};
  const makeImpl = function(test, maskPattern) {
    _moduleCount = _typeNumber * 4 + 17;
    _modules = (function(moduleCount) {
      const modules = new Array(moduleCount);
      for (let row = 0; row < moduleCount; row += 1) {
        modules[row] = new Array(moduleCount);
        for (let col = 0; col < moduleCount; col += 1) {
          modules[row][col] = null;
        }
      }
      return modules;
    })(_moduleCount);
    setupPositionProbePattern(0, 0);
    setupPositionProbePattern(_moduleCount - 7, 0);
    setupPositionProbePattern(0, _moduleCount - 7);
    setupPositionAdjustPattern();
    setupTimingPattern();
    setupTypeInfo(test, maskPattern);
    if (_typeNumber >= 7) {
      setupTypeNumber(test);
    }
    if (_dataCache == null) {
      _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
    }
    mapData(_dataCache, maskPattern);
  };
  const setupPositionProbePattern = function(row, col) {
    for (let r6 = -1; r6 <= 7; r6 += 1) {
      if (row + r6 <= -1 || _moduleCount <= row + r6) continue;
      for (let c5 = -1; c5 <= 7; c5 += 1) {
        if (col + c5 <= -1 || _moduleCount <= col + c5) continue;
        if (0 <= r6 && r6 <= 6 && (c5 == 0 || c5 == 6) || 0 <= c5 && c5 <= 6 && (r6 == 0 || r6 == 6) || 2 <= r6 && r6 <= 4 && 2 <= c5 && c5 <= 4) {
          _modules[row + r6][col + c5] = true;
        } else {
          _modules[row + r6][col + c5] = false;
        }
      }
    }
  };
  const getBestMaskPattern = function() {
    let minLostPoint = 0;
    let pattern = 0;
    for (let i7 = 0; i7 < 8; i7 += 1) {
      makeImpl(true, i7);
      const lostPoint = QRUtil.getLostPoint(_this);
      if (i7 == 0 || minLostPoint > lostPoint) {
        minLostPoint = lostPoint;
        pattern = i7;
      }
    }
    return pattern;
  };
  const setupTimingPattern = function() {
    for (let r6 = 8; r6 < _moduleCount - 8; r6 += 1) {
      if (_modules[r6][6] != null) {
        continue;
      }
      _modules[r6][6] = r6 % 2 == 0;
    }
    for (let c5 = 8; c5 < _moduleCount - 8; c5 += 1) {
      if (_modules[6][c5] != null) {
        continue;
      }
      _modules[6][c5] = c5 % 2 == 0;
    }
  };
  const setupPositionAdjustPattern = function() {
    const pos = QRUtil.getPatternPosition(_typeNumber);
    for (let i7 = 0; i7 < pos.length; i7 += 1) {
      for (let j2 = 0; j2 < pos.length; j2 += 1) {
        const row = pos[i7];
        const col = pos[j2];
        if (_modules[row][col] != null) {
          continue;
        }
        for (let r6 = -2; r6 <= 2; r6 += 1) {
          for (let c5 = -2; c5 <= 2; c5 += 1) {
            if (r6 == -2 || r6 == 2 || c5 == -2 || c5 == 2 || r6 == 0 && c5 == 0) {
              _modules[row + r6][col + c5] = true;
            } else {
              _modules[row + r6][col + c5] = false;
            }
          }
        }
      }
    }
  };
  const setupTypeNumber = function(test) {
    const bits = QRUtil.getBCHTypeNumber(_typeNumber);
    for (let i7 = 0; i7 < 18; i7 += 1) {
      const mod = !test && (bits >> i7 & 1) == 1;
      _modules[Math.floor(i7 / 3)][i7 % 3 + _moduleCount - 8 - 3] = mod;
    }
    for (let i7 = 0; i7 < 18; i7 += 1) {
      const mod = !test && (bits >> i7 & 1) == 1;
      _modules[i7 % 3 + _moduleCount - 8 - 3][Math.floor(i7 / 3)] = mod;
    }
  };
  const setupTypeInfo = function(test, maskPattern) {
    const data = _errorCorrectionLevel << 3 | maskPattern;
    const bits = QRUtil.getBCHTypeInfo(data);
    for (let i7 = 0; i7 < 15; i7 += 1) {
      const mod = !test && (bits >> i7 & 1) == 1;
      if (i7 < 6) {
        _modules[i7][8] = mod;
      } else if (i7 < 8) {
        _modules[i7 + 1][8] = mod;
      } else {
        _modules[_moduleCount - 15 + i7][8] = mod;
      }
    }
    for (let i7 = 0; i7 < 15; i7 += 1) {
      const mod = !test && (bits >> i7 & 1) == 1;
      if (i7 < 8) {
        _modules[8][_moduleCount - i7 - 1] = mod;
      } else if (i7 < 9) {
        _modules[8][15 - i7 - 1 + 1] = mod;
      } else {
        _modules[8][15 - i7 - 1] = mod;
      }
    }
    _modules[_moduleCount - 8][8] = !test;
  };
  const mapData = function(data, maskPattern) {
    let inc = -1;
    let row = _moduleCount - 1;
    let bitIndex = 7;
    let byteIndex = 0;
    const maskFunc = QRUtil.getMaskFunction(maskPattern);
    for (let col = _moduleCount - 1; col > 0; col -= 2) {
      if (col == 6) col -= 1;
      while (true) {
        for (let c5 = 0; c5 < 2; c5 += 1) {
          if (_modules[row][col - c5] == null) {
            let dark = false;
            if (byteIndex < data.length) {
              dark = (data[byteIndex] >>> bitIndex & 1) == 1;
            }
            const mask = maskFunc(row, col - c5);
            if (mask) {
              dark = !dark;
            }
            _modules[row][col - c5] = dark;
            bitIndex -= 1;
            if (bitIndex == -1) {
              byteIndex += 1;
              bitIndex = 7;
            }
          }
        }
        row += inc;
        if (row < 0 || _moduleCount <= row) {
          row -= inc;
          inc = -inc;
          break;
        }
      }
    }
  };
  const createBytes = function(buffer, rsBlocks) {
    let offset = 0;
    let maxDcCount = 0;
    let maxEcCount = 0;
    const dcdata = new Array(rsBlocks.length);
    const ecdata = new Array(rsBlocks.length);
    for (let r6 = 0; r6 < rsBlocks.length; r6 += 1) {
      const dcCount = rsBlocks[r6].dataCount;
      const ecCount = rsBlocks[r6].totalCount - dcCount;
      maxDcCount = Math.max(maxDcCount, dcCount);
      maxEcCount = Math.max(maxEcCount, ecCount);
      dcdata[r6] = new Array(dcCount);
      for (let i7 = 0; i7 < dcdata[r6].length; i7 += 1) {
        dcdata[r6][i7] = 255 & buffer.getBuffer()[i7 + offset];
      }
      offset += dcCount;
      const rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
      const rawPoly = qrPolynomial(dcdata[r6], rsPoly.getLength() - 1);
      const modPoly = rawPoly.mod(rsPoly);
      ecdata[r6] = new Array(rsPoly.getLength() - 1);
      for (let i7 = 0; i7 < ecdata[r6].length; i7 += 1) {
        const modIndex = i7 + modPoly.getLength() - ecdata[r6].length;
        ecdata[r6][i7] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
      }
    }
    let totalCodeCount = 0;
    for (let i7 = 0; i7 < rsBlocks.length; i7 += 1) {
      totalCodeCount += rsBlocks[i7].totalCount;
    }
    const data = new Array(totalCodeCount);
    let index = 0;
    for (let i7 = 0; i7 < maxDcCount; i7 += 1) {
      for (let r6 = 0; r6 < rsBlocks.length; r6 += 1) {
        if (i7 < dcdata[r6].length) {
          data[index] = dcdata[r6][i7];
          index += 1;
        }
      }
    }
    for (let i7 = 0; i7 < maxEcCount; i7 += 1) {
      for (let r6 = 0; r6 < rsBlocks.length; r6 += 1) {
        if (i7 < ecdata[r6].length) {
          data[index] = ecdata[r6][i7];
          index += 1;
        }
      }
    }
    return data;
  };
  const createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
    const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
    const buffer = qrBitBuffer();
    for (let i7 = 0; i7 < dataList.length; i7 += 1) {
      const data = dataList[i7];
      buffer.put(data.getMode(), 4);
      buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
      data.write(buffer);
    }
    let totalDataCount = 0;
    for (let i7 = 0; i7 < rsBlocks.length; i7 += 1) {
      totalDataCount += rsBlocks[i7].dataCount;
    }
    if (buffer.getLengthInBits() > totalDataCount * 8) {
      throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
    }
    if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
      buffer.put(0, 4);
    }
    while (buffer.getLengthInBits() % 8 != 0) {
      buffer.putBit(false);
    }
    while (true) {
      if (buffer.getLengthInBits() >= totalDataCount * 8) {
        break;
      }
      buffer.put(PAD0, 8);
      if (buffer.getLengthInBits() >= totalDataCount * 8) {
        break;
      }
      buffer.put(PAD1, 8);
    }
    return createBytes(buffer, rsBlocks);
  };
  _this.addData = function(data, mode) {
    mode = mode || "Byte";
    let newData = null;
    switch (mode) {
      case "Numeric":
        newData = qrNumber(data);
        break;
      case "Alphanumeric":
        newData = qrAlphaNum(data);
        break;
      case "Byte":
        newData = qr8BitByte(data);
        break;
      case "Kanji":
        newData = qrKanji(data);
        break;
      default:
        throw "mode:" + mode;
    }
    _dataList.push(newData);
    _dataCache = null;
  };
  _this.isDark = function(row, col) {
    if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
      throw row + "," + col;
    }
    return _modules[row][col];
  };
  _this.getModuleCount = function() {
    return _moduleCount;
  };
  _this.make = function() {
    if (_typeNumber < 1) {
      let typeNumber2 = 1;
      for (; typeNumber2 < 40; typeNumber2++) {
        const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
        const buffer = qrBitBuffer();
        for (let i7 = 0; i7 < _dataList.length; i7++) {
          const data = _dataList[i7];
          buffer.put(data.getMode(), 4);
          buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
          data.write(buffer);
        }
        let totalDataCount = 0;
        for (let i7 = 0; i7 < rsBlocks.length; i7++) {
          totalDataCount += rsBlocks[i7].dataCount;
        }
        if (buffer.getLengthInBits() <= totalDataCount * 8) {
          break;
        }
      }
      _typeNumber = typeNumber2;
    }
    makeImpl(false, getBestMaskPattern());
  };
  _this.createTableTag = function(cellSize, margin) {
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    let qrHtml = "";
    qrHtml += '<table style="';
    qrHtml += " border-width: 0px; border-style: none;";
    qrHtml += " border-collapse: collapse;";
    qrHtml += " padding: 0px; margin: " + margin + "px;";
    qrHtml += '">';
    qrHtml += "<tbody>";
    for (let r6 = 0; r6 < _this.getModuleCount(); r6 += 1) {
      qrHtml += "<tr>";
      for (let c5 = 0; c5 < _this.getModuleCount(); c5 += 1) {
        qrHtml += '<td style="';
        qrHtml += " border-width: 0px; border-style: none;";
        qrHtml += " border-collapse: collapse;";
        qrHtml += " padding: 0px; margin: 0px;";
        qrHtml += " width: " + cellSize + "px;";
        qrHtml += " height: " + cellSize + "px;";
        qrHtml += " background-color: ";
        qrHtml += _this.isDark(r6, c5) ? "#000000" : "#ffffff";
        qrHtml += ";";
        qrHtml += '"/>';
      }
      qrHtml += "</tr>";
    }
    qrHtml += "</tbody>";
    qrHtml += "</table>";
    return qrHtml;
  };
  _this.createSvgTag = function(cellSize, margin, alt, title) {
    let opts = {};
    if (typeof arguments[0] == "object") {
      opts = arguments[0];
      cellSize = opts.cellSize;
      margin = opts.margin;
      alt = opts.alt;
      title = opts.title;
    }
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    alt = typeof alt === "string" ? { text: alt } : alt || {};
    alt.text = alt.text || null;
    alt.id = alt.text ? alt.id || "qrcode-description" : null;
    title = typeof title === "string" ? { text: title } : title || {};
    title.text = title.text || null;
    title.id = title.text ? title.id || "qrcode-title" : null;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    let c5, mc, r6, mr, qrSvg = "", rect;
    rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
    qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
    qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
    qrSvg += ' viewBox="0 0 ' + size + " " + size + '" ';
    qrSvg += ' preserveAspectRatio="xMinYMin meet"';
    qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
    qrSvg += ">";
    qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
    qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
    qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
    qrSvg += '<path d="';
    for (r6 = 0; r6 < _this.getModuleCount(); r6 += 1) {
      mr = r6 * cellSize + margin;
      for (c5 = 0; c5 < _this.getModuleCount(); c5 += 1) {
        if (_this.isDark(r6, c5)) {
          mc = c5 * cellSize + margin;
          qrSvg += "M" + mc + "," + mr + rect;
        }
      }
    }
    qrSvg += '" stroke="transparent" fill="black"/>';
    qrSvg += "</svg>";
    return qrSvg;
  };
  _this.createDataURL = function(cellSize, margin) {
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    const min = margin;
    const max = size - margin;
    return createDataURL(size, size, function(x2, y3) {
      if (min <= x2 && x2 < max && min <= y3 && y3 < max) {
        const c5 = Math.floor((x2 - min) / cellSize);
        const r6 = Math.floor((y3 - min) / cellSize);
        return _this.isDark(r6, c5) ? 0 : 1;
      } else {
        return 1;
      }
    });
  };
  _this.createImgTag = function(cellSize, margin, alt) {
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    let img = "";
    img += "<img";
    img += ' src="';
    img += _this.createDataURL(cellSize, margin);
    img += '"';
    img += ' width="';
    img += size;
    img += '"';
    img += ' height="';
    img += size;
    img += '"';
    if (alt) {
      img += ' alt="';
      img += escapeXml(alt);
      img += '"';
    }
    img += "/>";
    return img;
  };
  const escapeXml = function(s5) {
    let escaped = "";
    for (let i7 = 0; i7 < s5.length; i7 += 1) {
      const c5 = s5.charAt(i7);
      switch (c5) {
        case "<":
          escaped += "&lt;";
          break;
        case ">":
          escaped += "&gt;";
          break;
        case "&":
          escaped += "&amp;";
          break;
        case '"':
          escaped += "&quot;";
          break;
        default:
          escaped += c5;
          break;
      }
    }
    return escaped;
  };
  const _createHalfASCII = function(margin) {
    const cellSize = 1;
    margin = typeof margin == "undefined" ? cellSize * 2 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    const min = margin;
    const max = size - margin;
    let y3, x2, r1, r22, p4;
    const blocks = {
      "\u2588\u2588": "\u2588",
      "\u2588 ": "\u2580",
      " \u2588": "\u2584",
      "  ": " "
    };
    const blocksLastLineNoMargin = {
      "\u2588\u2588": "\u2580",
      "\u2588 ": "\u2580",
      " \u2588": " ",
      "  ": " "
    };
    let ascii = "";
    for (y3 = 0; y3 < size; y3 += 2) {
      r1 = Math.floor((y3 - min) / cellSize);
      r22 = Math.floor((y3 + 1 - min) / cellSize);
      for (x2 = 0; x2 < size; x2 += 1) {
        p4 = "\u2588";
        if (min <= x2 && x2 < max && min <= y3 && y3 < max && _this.isDark(r1, Math.floor((x2 - min) / cellSize))) {
          p4 = " ";
        }
        if (min <= x2 && x2 < max && min <= y3 + 1 && y3 + 1 < max && _this.isDark(r22, Math.floor((x2 - min) / cellSize))) {
          p4 += " ";
        } else {
          p4 += "\u2588";
        }
        ascii += margin < 1 && y3 + 1 >= max ? blocksLastLineNoMargin[p4] : blocks[p4];
      }
      ascii += "\n";
    }
    if (size % 2 && margin > 0) {
      return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("\u2580");
    }
    return ascii.substring(0, ascii.length - 1);
  };
  _this.createASCII = function(cellSize, margin) {
    cellSize = cellSize || 1;
    if (cellSize < 2) {
      return _createHalfASCII(margin);
    }
    cellSize -= 1;
    margin = typeof margin == "undefined" ? cellSize * 2 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    const min = margin;
    const max = size - margin;
    let y3, x2, r6, p4;
    const white = Array(cellSize + 1).join("\u2588\u2588");
    const black = Array(cellSize + 1).join("  ");
    let ascii = "";
    let line = "";
    for (y3 = 0; y3 < size; y3 += 1) {
      r6 = Math.floor((y3 - min) / cellSize);
      line = "";
      for (x2 = 0; x2 < size; x2 += 1) {
        p4 = 1;
        if (min <= x2 && x2 < max && min <= y3 && y3 < max && _this.isDark(r6, Math.floor((x2 - min) / cellSize))) {
          p4 = 0;
        }
        line += p4 ? white : black;
      }
      for (r6 = 0; r6 < cellSize; r6 += 1) {
        ascii += line + "\n";
      }
    }
    return ascii.substring(0, ascii.length - 1);
  };
  _this.renderTo2dContext = function(context, cellSize) {
    cellSize = cellSize || 2;
    const length = _this.getModuleCount();
    for (let row = 0; row < length; row++) {
      for (let col = 0; col < length; col++) {
        context.fillStyle = _this.isDark(row, col) ? "black" : "white";
        context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
      }
    }
  };
  return _this;
};
qrcode.stringToBytes = function(s5) {
  const bytes = [];
  for (let i7 = 0; i7 < s5.length; i7 += 1) {
    const c5 = s5.charCodeAt(i7);
    bytes.push(c5 & 255);
  }
  return bytes;
};
qrcode.createStringToBytes = function(unicodeData, numChars) {
  const unicodeMap = (function() {
    const bin = base64DecodeInputStream(unicodeData);
    const read2 = function() {
      const b3 = bin.read();
      if (b3 == -1) throw "eof";
      return b3;
    };
    let count = 0;
    const unicodeMap2 = {};
    while (true) {
      const b0 = bin.read();
      if (b0 == -1) break;
      const b1 = read2();
      const b22 = read2();
      const b3 = read2();
      const k2 = String.fromCharCode(b0 << 8 | b1);
      const v3 = b22 << 8 | b3;
      unicodeMap2[k2] = v3;
      count += 1;
    }
    if (count != numChars) {
      throw count + " != " + numChars;
    }
    return unicodeMap2;
  })();
  const unknownChar = "?".charCodeAt(0);
  return function(s5) {
    const bytes = [];
    for (let i7 = 0; i7 < s5.length; i7 += 1) {
      const c5 = s5.charCodeAt(i7);
      if (c5 < 128) {
        bytes.push(c5);
      } else {
        const b3 = unicodeMap[s5.charAt(i7)];
        if (typeof b3 == "number") {
          if ((b3 & 255) == b3) {
            bytes.push(b3);
          } else {
            bytes.push(b3 >>> 8);
            bytes.push(b3 & 255);
          }
        } else {
          bytes.push(unknownChar);
        }
      }
    }
    return bytes;
  };
};
var QRMode = {
  MODE_NUMBER: 1 << 0,
  MODE_ALPHA_NUM: 1 << 1,
  MODE_8BIT_BYTE: 1 << 2,
  MODE_KANJI: 1 << 3
};
var QRErrorCorrectionLevel = {
  L: 1,
  M: 0,
  Q: 3,
  H: 2
};
var QRMaskPattern = {
  PATTERN000: 0,
  PATTERN001: 1,
  PATTERN010: 2,
  PATTERN011: 3,
  PATTERN100: 4,
  PATTERN101: 5,
  PATTERN110: 6,
  PATTERN111: 7
};
var QRUtil = (function() {
  const PATTERN_POSITION_TABLE = [
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
    [6, 34, 62],
    [6, 26, 46, 66],
    [6, 26, 48, 70],
    [6, 26, 50, 74],
    [6, 30, 54, 78],
    [6, 30, 56, 82],
    [6, 30, 58, 86],
    [6, 34, 62, 90],
    [6, 28, 50, 72, 94],
    [6, 26, 50, 74, 98],
    [6, 30, 54, 78, 102],
    [6, 28, 54, 80, 106],
    [6, 32, 58, 84, 110],
    [6, 30, 58, 86, 114],
    [6, 34, 62, 90, 118],
    [6, 26, 50, 74, 98, 122],
    [6, 30, 54, 78, 102, 126],
    [6, 26, 52, 78, 104, 130],
    [6, 30, 56, 82, 108, 134],
    [6, 34, 60, 86, 112, 138],
    [6, 30, 58, 86, 114, 142],
    [6, 34, 62, 90, 118, 146],
    [6, 30, 54, 78, 102, 126, 150],
    [6, 24, 50, 76, 102, 128, 154],
    [6, 28, 54, 80, 106, 132, 158],
    [6, 32, 58, 84, 110, 136, 162],
    [6, 26, 54, 82, 110, 138, 166],
    [6, 30, 58, 86, 114, 142, 170]
  ];
  const G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
  const G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
  const G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
  const _this = {};
  const getBCHDigit = function(data) {
    let digit = 0;
    while (data != 0) {
      digit += 1;
      data >>>= 1;
    }
    return digit;
  };
  _this.getBCHTypeInfo = function(data) {
    let d3 = data << 10;
    while (getBCHDigit(d3) - getBCHDigit(G15) >= 0) {
      d3 ^= G15 << getBCHDigit(d3) - getBCHDigit(G15);
    }
    return (data << 10 | d3) ^ G15_MASK;
  };
  _this.getBCHTypeNumber = function(data) {
    let d3 = data << 12;
    while (getBCHDigit(d3) - getBCHDigit(G18) >= 0) {
      d3 ^= G18 << getBCHDigit(d3) - getBCHDigit(G18);
    }
    return data << 12 | d3;
  };
  _this.getPatternPosition = function(typeNumber) {
    return PATTERN_POSITION_TABLE[typeNumber - 1];
  };
  _this.getMaskFunction = function(maskPattern) {
    switch (maskPattern) {
      case QRMaskPattern.PATTERN000:
        return function(i7, j2) {
          return (i7 + j2) % 2 == 0;
        };
      case QRMaskPattern.PATTERN001:
        return function(i7, j2) {
          return i7 % 2 == 0;
        };
      case QRMaskPattern.PATTERN010:
        return function(i7, j2) {
          return j2 % 3 == 0;
        };
      case QRMaskPattern.PATTERN011:
        return function(i7, j2) {
          return (i7 + j2) % 3 == 0;
        };
      case QRMaskPattern.PATTERN100:
        return function(i7, j2) {
          return (Math.floor(i7 / 2) + Math.floor(j2 / 3)) % 2 == 0;
        };
      case QRMaskPattern.PATTERN101:
        return function(i7, j2) {
          return i7 * j2 % 2 + i7 * j2 % 3 == 0;
        };
      case QRMaskPattern.PATTERN110:
        return function(i7, j2) {
          return (i7 * j2 % 2 + i7 * j2 % 3) % 2 == 0;
        };
      case QRMaskPattern.PATTERN111:
        return function(i7, j2) {
          return (i7 * j2 % 3 + (i7 + j2) % 2) % 2 == 0;
        };
      default:
        throw "bad maskPattern:" + maskPattern;
    }
  };
  _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
    let a3 = qrPolynomial([1], 0);
    for (let i7 = 0; i7 < errorCorrectLength; i7 += 1) {
      a3 = a3.multiply(qrPolynomial([1, QRMath.gexp(i7)], 0));
    }
    return a3;
  };
  _this.getLengthInBits = function(mode, type) {
    if (1 <= type && type < 10) {
      switch (mode) {
        case QRMode.MODE_NUMBER:
          return 10;
        case QRMode.MODE_ALPHA_NUM:
          return 9;
        case QRMode.MODE_8BIT_BYTE:
          return 8;
        case QRMode.MODE_KANJI:
          return 8;
        default:
          throw "mode:" + mode;
      }
    } else if (type < 27) {
      switch (mode) {
        case QRMode.MODE_NUMBER:
          return 12;
        case QRMode.MODE_ALPHA_NUM:
          return 11;
        case QRMode.MODE_8BIT_BYTE:
          return 16;
        case QRMode.MODE_KANJI:
          return 10;
        default:
          throw "mode:" + mode;
      }
    } else if (type < 41) {
      switch (mode) {
        case QRMode.MODE_NUMBER:
          return 14;
        case QRMode.MODE_ALPHA_NUM:
          return 13;
        case QRMode.MODE_8BIT_BYTE:
          return 16;
        case QRMode.MODE_KANJI:
          return 12;
        default:
          throw "mode:" + mode;
      }
    } else {
      throw "type:" + type;
    }
  };
  _this.getLostPoint = function(qrcode2) {
    const moduleCount = qrcode2.getModuleCount();
    let lostPoint = 0;
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount; col += 1) {
        let sameCount = 0;
        const dark = qrcode2.isDark(row, col);
        for (let r6 = -1; r6 <= 1; r6 += 1) {
          if (row + r6 < 0 || moduleCount <= row + r6) {
            continue;
          }
          for (let c5 = -1; c5 <= 1; c5 += 1) {
            if (col + c5 < 0 || moduleCount <= col + c5) {
              continue;
            }
            if (r6 == 0 && c5 == 0) {
              continue;
            }
            if (dark == qrcode2.isDark(row + r6, col + c5)) {
              sameCount += 1;
            }
          }
        }
        if (sameCount > 5) {
          lostPoint += 3 + sameCount - 5;
        }
      }
    }
    ;
    for (let row = 0; row < moduleCount - 1; row += 1) {
      for (let col = 0; col < moduleCount - 1; col += 1) {
        let count = 0;
        if (qrcode2.isDark(row, col)) count += 1;
        if (qrcode2.isDark(row + 1, col)) count += 1;
        if (qrcode2.isDark(row, col + 1)) count += 1;
        if (qrcode2.isDark(row + 1, col + 1)) count += 1;
        if (count == 0 || count == 4) {
          lostPoint += 3;
        }
      }
    }
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount - 6; col += 1) {
        if (qrcode2.isDark(row, col) && !qrcode2.isDark(row, col + 1) && qrcode2.isDark(row, col + 2) && qrcode2.isDark(row, col + 3) && qrcode2.isDark(row, col + 4) && !qrcode2.isDark(row, col + 5) && qrcode2.isDark(row, col + 6)) {
          lostPoint += 40;
        }
      }
    }
    for (let col = 0; col < moduleCount; col += 1) {
      for (let row = 0; row < moduleCount - 6; row += 1) {
        if (qrcode2.isDark(row, col) && !qrcode2.isDark(row + 1, col) && qrcode2.isDark(row + 2, col) && qrcode2.isDark(row + 3, col) && qrcode2.isDark(row + 4, col) && !qrcode2.isDark(row + 5, col) && qrcode2.isDark(row + 6, col)) {
          lostPoint += 40;
        }
      }
    }
    let darkCount = 0;
    for (let col = 0; col < moduleCount; col += 1) {
      for (let row = 0; row < moduleCount; row += 1) {
        if (qrcode2.isDark(row, col)) {
          darkCount += 1;
        }
      }
    }
    const ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
    lostPoint += ratio * 10;
    return lostPoint;
  };
  return _this;
})();
var QRMath = (function() {
  const EXP_TABLE = new Array(256);
  const LOG_TABLE = new Array(256);
  for (let i7 = 0; i7 < 8; i7 += 1) {
    EXP_TABLE[i7] = 1 << i7;
  }
  for (let i7 = 8; i7 < 256; i7 += 1) {
    EXP_TABLE[i7] = EXP_TABLE[i7 - 4] ^ EXP_TABLE[i7 - 5] ^ EXP_TABLE[i7 - 6] ^ EXP_TABLE[i7 - 8];
  }
  for (let i7 = 0; i7 < 255; i7 += 1) {
    LOG_TABLE[EXP_TABLE[i7]] = i7;
  }
  const _this = {};
  _this.glog = function(n5) {
    if (n5 < 1) {
      throw "glog(" + n5 + ")";
    }
    return LOG_TABLE[n5];
  };
  _this.gexp = function(n5) {
    while (n5 < 0) {
      n5 += 255;
    }
    while (n5 >= 256) {
      n5 -= 255;
    }
    return EXP_TABLE[n5];
  };
  return _this;
})();
var qrPolynomial = function(num, shift) {
  if (typeof num.length == "undefined") {
    throw num.length + "/" + shift;
  }
  const _num = (function() {
    let offset = 0;
    while (offset < num.length && num[offset] == 0) {
      offset += 1;
    }
    const _num2 = new Array(num.length - offset + shift);
    for (let i7 = 0; i7 < num.length - offset; i7 += 1) {
      _num2[i7] = num[i7 + offset];
    }
    return _num2;
  })();
  const _this = {};
  _this.getAt = function(index) {
    return _num[index];
  };
  _this.getLength = function() {
    return _num.length;
  };
  _this.multiply = function(e6) {
    const num2 = new Array(_this.getLength() + e6.getLength() - 1);
    for (let i7 = 0; i7 < _this.getLength(); i7 += 1) {
      for (let j2 = 0; j2 < e6.getLength(); j2 += 1) {
        num2[i7 + j2] ^= QRMath.gexp(QRMath.glog(_this.getAt(i7)) + QRMath.glog(e6.getAt(j2)));
      }
    }
    return qrPolynomial(num2, 0);
  };
  _this.mod = function(e6) {
    if (_this.getLength() - e6.getLength() < 0) {
      return _this;
    }
    const ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e6.getAt(0));
    const num2 = new Array(_this.getLength());
    for (let i7 = 0; i7 < _this.getLength(); i7 += 1) {
      num2[i7] = _this.getAt(i7);
    }
    for (let i7 = 0; i7 < e6.getLength(); i7 += 1) {
      num2[i7] ^= QRMath.gexp(QRMath.glog(e6.getAt(i7)) + ratio);
    }
    return qrPolynomial(num2, 0).mod(e6);
  };
  return _this;
};
var QRRSBlock = (function() {
  const RS_BLOCK_TABLE = [
    // L
    // M
    // Q
    // H
    // 1
    [1, 26, 19],
    [1, 26, 16],
    [1, 26, 13],
    [1, 26, 9],
    // 2
    [1, 44, 34],
    [1, 44, 28],
    [1, 44, 22],
    [1, 44, 16],
    // 3
    [1, 70, 55],
    [1, 70, 44],
    [2, 35, 17],
    [2, 35, 13],
    // 4
    [1, 100, 80],
    [2, 50, 32],
    [2, 50, 24],
    [4, 25, 9],
    // 5
    [1, 134, 108],
    [2, 67, 43],
    [2, 33, 15, 2, 34, 16],
    [2, 33, 11, 2, 34, 12],
    // 6
    [2, 86, 68],
    [4, 43, 27],
    [4, 43, 19],
    [4, 43, 15],
    // 7
    [2, 98, 78],
    [4, 49, 31],
    [2, 32, 14, 4, 33, 15],
    [4, 39, 13, 1, 40, 14],
    // 8
    [2, 121, 97],
    [2, 60, 38, 2, 61, 39],
    [4, 40, 18, 2, 41, 19],
    [4, 40, 14, 2, 41, 15],
    // 9
    [2, 146, 116],
    [3, 58, 36, 2, 59, 37],
    [4, 36, 16, 4, 37, 17],
    [4, 36, 12, 4, 37, 13],
    // 10
    [2, 86, 68, 2, 87, 69],
    [4, 69, 43, 1, 70, 44],
    [6, 43, 19, 2, 44, 20],
    [6, 43, 15, 2, 44, 16],
    // 11
    [4, 101, 81],
    [1, 80, 50, 4, 81, 51],
    [4, 50, 22, 4, 51, 23],
    [3, 36, 12, 8, 37, 13],
    // 12
    [2, 116, 92, 2, 117, 93],
    [6, 58, 36, 2, 59, 37],
    [4, 46, 20, 6, 47, 21],
    [7, 42, 14, 4, 43, 15],
    // 13
    [4, 133, 107],
    [8, 59, 37, 1, 60, 38],
    [8, 44, 20, 4, 45, 21],
    [12, 33, 11, 4, 34, 12],
    // 14
    [3, 145, 115, 1, 146, 116],
    [4, 64, 40, 5, 65, 41],
    [11, 36, 16, 5, 37, 17],
    [11, 36, 12, 5, 37, 13],
    // 15
    [5, 109, 87, 1, 110, 88],
    [5, 65, 41, 5, 66, 42],
    [5, 54, 24, 7, 55, 25],
    [11, 36, 12, 7, 37, 13],
    // 16
    [5, 122, 98, 1, 123, 99],
    [7, 73, 45, 3, 74, 46],
    [15, 43, 19, 2, 44, 20],
    [3, 45, 15, 13, 46, 16],
    // 17
    [1, 135, 107, 5, 136, 108],
    [10, 74, 46, 1, 75, 47],
    [1, 50, 22, 15, 51, 23],
    [2, 42, 14, 17, 43, 15],
    // 18
    [5, 150, 120, 1, 151, 121],
    [9, 69, 43, 4, 70, 44],
    [17, 50, 22, 1, 51, 23],
    [2, 42, 14, 19, 43, 15],
    // 19
    [3, 141, 113, 4, 142, 114],
    [3, 70, 44, 11, 71, 45],
    [17, 47, 21, 4, 48, 22],
    [9, 39, 13, 16, 40, 14],
    // 20
    [3, 135, 107, 5, 136, 108],
    [3, 67, 41, 13, 68, 42],
    [15, 54, 24, 5, 55, 25],
    [15, 43, 15, 10, 44, 16],
    // 21
    [4, 144, 116, 4, 145, 117],
    [17, 68, 42],
    [17, 50, 22, 6, 51, 23],
    [19, 46, 16, 6, 47, 17],
    // 22
    [2, 139, 111, 7, 140, 112],
    [17, 74, 46],
    [7, 54, 24, 16, 55, 25],
    [34, 37, 13],
    // 23
    [4, 151, 121, 5, 152, 122],
    [4, 75, 47, 14, 76, 48],
    [11, 54, 24, 14, 55, 25],
    [16, 45, 15, 14, 46, 16],
    // 24
    [6, 147, 117, 4, 148, 118],
    [6, 73, 45, 14, 74, 46],
    [11, 54, 24, 16, 55, 25],
    [30, 46, 16, 2, 47, 17],
    // 25
    [8, 132, 106, 4, 133, 107],
    [8, 75, 47, 13, 76, 48],
    [7, 54, 24, 22, 55, 25],
    [22, 45, 15, 13, 46, 16],
    // 26
    [10, 142, 114, 2, 143, 115],
    [19, 74, 46, 4, 75, 47],
    [28, 50, 22, 6, 51, 23],
    [33, 46, 16, 4, 47, 17],
    // 27
    [8, 152, 122, 4, 153, 123],
    [22, 73, 45, 3, 74, 46],
    [8, 53, 23, 26, 54, 24],
    [12, 45, 15, 28, 46, 16],
    // 28
    [3, 147, 117, 10, 148, 118],
    [3, 73, 45, 23, 74, 46],
    [4, 54, 24, 31, 55, 25],
    [11, 45, 15, 31, 46, 16],
    // 29
    [7, 146, 116, 7, 147, 117],
    [21, 73, 45, 7, 74, 46],
    [1, 53, 23, 37, 54, 24],
    [19, 45, 15, 26, 46, 16],
    // 30
    [5, 145, 115, 10, 146, 116],
    [19, 75, 47, 10, 76, 48],
    [15, 54, 24, 25, 55, 25],
    [23, 45, 15, 25, 46, 16],
    // 31
    [13, 145, 115, 3, 146, 116],
    [2, 74, 46, 29, 75, 47],
    [42, 54, 24, 1, 55, 25],
    [23, 45, 15, 28, 46, 16],
    // 32
    [17, 145, 115],
    [10, 74, 46, 23, 75, 47],
    [10, 54, 24, 35, 55, 25],
    [19, 45, 15, 35, 46, 16],
    // 33
    [17, 145, 115, 1, 146, 116],
    [14, 74, 46, 21, 75, 47],
    [29, 54, 24, 19, 55, 25],
    [11, 45, 15, 46, 46, 16],
    // 34
    [13, 145, 115, 6, 146, 116],
    [14, 74, 46, 23, 75, 47],
    [44, 54, 24, 7, 55, 25],
    [59, 46, 16, 1, 47, 17],
    // 35
    [12, 151, 121, 7, 152, 122],
    [12, 75, 47, 26, 76, 48],
    [39, 54, 24, 14, 55, 25],
    [22, 45, 15, 41, 46, 16],
    // 36
    [6, 151, 121, 14, 152, 122],
    [6, 75, 47, 34, 76, 48],
    [46, 54, 24, 10, 55, 25],
    [2, 45, 15, 64, 46, 16],
    // 37
    [17, 152, 122, 4, 153, 123],
    [29, 74, 46, 14, 75, 47],
    [49, 54, 24, 10, 55, 25],
    [24, 45, 15, 46, 46, 16],
    // 38
    [4, 152, 122, 18, 153, 123],
    [13, 74, 46, 32, 75, 47],
    [48, 54, 24, 14, 55, 25],
    [42, 45, 15, 32, 46, 16],
    // 39
    [20, 147, 117, 4, 148, 118],
    [40, 75, 47, 7, 76, 48],
    [43, 54, 24, 22, 55, 25],
    [10, 45, 15, 67, 46, 16],
    // 40
    [19, 148, 118, 6, 149, 119],
    [18, 75, 47, 31, 76, 48],
    [34, 54, 24, 34, 55, 25],
    [20, 45, 15, 61, 46, 16]
  ];
  const qrRSBlock = function(totalCount, dataCount) {
    const _this2 = {};
    _this2.totalCount = totalCount;
    _this2.dataCount = dataCount;
    return _this2;
  };
  const _this = {};
  const getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
    switch (errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default:
        return void 0;
    }
  };
  _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
    const rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
    if (typeof rsBlock == "undefined") {
      throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
    }
    const length = rsBlock.length / 3;
    const list = [];
    for (let i7 = 0; i7 < length; i7 += 1) {
      const count = rsBlock[i7 * 3 + 0];
      const totalCount = rsBlock[i7 * 3 + 1];
      const dataCount = rsBlock[i7 * 3 + 2];
      for (let j2 = 0; j2 < count; j2 += 1) {
        list.push(qrRSBlock(totalCount, dataCount));
      }
    }
    return list;
  };
  return _this;
})();
var qrBitBuffer = function() {
  const _buffer = [];
  let _length = 0;
  const _this = {};
  _this.getBuffer = function() {
    return _buffer;
  };
  _this.getAt = function(index) {
    const bufIndex = Math.floor(index / 8);
    return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
  };
  _this.put = function(num, length) {
    for (let i7 = 0; i7 < length; i7 += 1) {
      _this.putBit((num >>> length - i7 - 1 & 1) == 1);
    }
  };
  _this.getLengthInBits = function() {
    return _length;
  };
  _this.putBit = function(bit) {
    const bufIndex = Math.floor(_length / 8);
    if (_buffer.length <= bufIndex) {
      _buffer.push(0);
    }
    if (bit) {
      _buffer[bufIndex] |= 128 >>> _length % 8;
    }
    _length += 1;
  };
  return _this;
};
var qrNumber = function(data) {
  const _mode = QRMode.MODE_NUMBER;
  const _data = data;
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return _data.length;
  };
  _this.write = function(buffer) {
    const data2 = _data;
    let i7 = 0;
    while (i7 + 2 < data2.length) {
      buffer.put(strToNum(data2.substring(i7, i7 + 3)), 10);
      i7 += 3;
    }
    if (i7 < data2.length) {
      if (data2.length - i7 == 1) {
        buffer.put(strToNum(data2.substring(i7, i7 + 1)), 4);
      } else if (data2.length - i7 == 2) {
        buffer.put(strToNum(data2.substring(i7, i7 + 2)), 7);
      }
    }
  };
  const strToNum = function(s5) {
    let num = 0;
    for (let i7 = 0; i7 < s5.length; i7 += 1) {
      num = num * 10 + chatToNum(s5.charAt(i7));
    }
    return num;
  };
  const chatToNum = function(c5) {
    if ("0" <= c5 && c5 <= "9") {
      return c5.charCodeAt(0) - "0".charCodeAt(0);
    }
    throw "illegal char :" + c5;
  };
  return _this;
};
var qrAlphaNum = function(data) {
  const _mode = QRMode.MODE_ALPHA_NUM;
  const _data = data;
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return _data.length;
  };
  _this.write = function(buffer) {
    const s5 = _data;
    let i7 = 0;
    while (i7 + 1 < s5.length) {
      buffer.put(
        getCode(s5.charAt(i7)) * 45 + getCode(s5.charAt(i7 + 1)),
        11
      );
      i7 += 2;
    }
    if (i7 < s5.length) {
      buffer.put(getCode(s5.charAt(i7)), 6);
    }
  };
  const getCode = function(c5) {
    if ("0" <= c5 && c5 <= "9") {
      return c5.charCodeAt(0) - "0".charCodeAt(0);
    } else if ("A" <= c5 && c5 <= "Z") {
      return c5.charCodeAt(0) - "A".charCodeAt(0) + 10;
    } else {
      switch (c5) {
        case " ":
          return 36;
        case "$":
          return 37;
        case "%":
          return 38;
        case "*":
          return 39;
        case "+":
          return 40;
        case "-":
          return 41;
        case ".":
          return 42;
        case "/":
          return 43;
        case ":":
          return 44;
        default:
          throw "illegal char :" + c5;
      }
    }
  };
  return _this;
};
var qr8BitByte = function(data) {
  const _mode = QRMode.MODE_8BIT_BYTE;
  const _data = data;
  const _bytes = qrcode.stringToBytes(data);
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return _bytes.length;
  };
  _this.write = function(buffer) {
    for (let i7 = 0; i7 < _bytes.length; i7 += 1) {
      buffer.put(_bytes[i7], 8);
    }
  };
  return _this;
};
var qrKanji = function(data) {
  const _mode = QRMode.MODE_KANJI;
  const _data = data;
  const stringToBytes2 = qrcode.stringToBytes;
  !(function(c5, code) {
    const test = stringToBytes2(c5);
    if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
      throw "sjis not supported.";
    }
  })("\u53CB", 38726);
  const _bytes = stringToBytes2(data);
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return ~~(_bytes.length / 2);
  };
  _this.write = function(buffer) {
    const data2 = _bytes;
    let i7 = 0;
    while (i7 + 1 < data2.length) {
      let c5 = (255 & data2[i7]) << 8 | 255 & data2[i7 + 1];
      if (33088 <= c5 && c5 <= 40956) {
        c5 -= 33088;
      } else if (57408 <= c5 && c5 <= 60351) {
        c5 -= 49472;
      } else {
        throw "illegal char at " + (i7 + 1) + "/" + c5;
      }
      c5 = (c5 >>> 8 & 255) * 192 + (c5 & 255);
      buffer.put(c5, 13);
      i7 += 2;
    }
    if (i7 < data2.length) {
      throw "illegal char at " + (i7 + 1);
    }
  };
  return _this;
};
var byteArrayOutputStream = function() {
  const _bytes = [];
  const _this = {};
  _this.writeByte = function(b3) {
    _bytes.push(b3 & 255);
  };
  _this.writeShort = function(i7) {
    _this.writeByte(i7);
    _this.writeByte(i7 >>> 8);
  };
  _this.writeBytes = function(b3, off, len) {
    off = off || 0;
    len = len || b3.length;
    for (let i7 = 0; i7 < len; i7 += 1) {
      _this.writeByte(b3[i7 + off]);
    }
  };
  _this.writeString = function(s5) {
    for (let i7 = 0; i7 < s5.length; i7 += 1) {
      _this.writeByte(s5.charCodeAt(i7));
    }
  };
  _this.toByteArray = function() {
    return _bytes;
  };
  _this.toString = function() {
    let s5 = "";
    s5 += "[";
    for (let i7 = 0; i7 < _bytes.length; i7 += 1) {
      if (i7 > 0) {
        s5 += ",";
      }
      s5 += _bytes[i7];
    }
    s5 += "]";
    return s5;
  };
  return _this;
};
var base64EncodeOutputStream = function() {
  let _buffer = 0;
  let _buflen = 0;
  let _length = 0;
  let _base64 = "";
  const _this = {};
  const writeEncoded = function(b3) {
    _base64 += String.fromCharCode(encode(b3 & 63));
  };
  const encode = function(n5) {
    if (n5 < 0) {
      throw "n:" + n5;
    } else if (n5 < 26) {
      return 65 + n5;
    } else if (n5 < 52) {
      return 97 + (n5 - 26);
    } else if (n5 < 62) {
      return 48 + (n5 - 52);
    } else if (n5 == 62) {
      return 43;
    } else if (n5 == 63) {
      return 47;
    } else {
      throw "n:" + n5;
    }
  };
  _this.writeByte = function(n5) {
    _buffer = _buffer << 8 | n5 & 255;
    _buflen += 8;
    _length += 1;
    while (_buflen >= 6) {
      writeEncoded(_buffer >>> _buflen - 6);
      _buflen -= 6;
    }
  };
  _this.flush = function() {
    if (_buflen > 0) {
      writeEncoded(_buffer << 6 - _buflen);
      _buffer = 0;
      _buflen = 0;
    }
    if (_length % 3 != 0) {
      const padlen = 3 - _length % 3;
      for (let i7 = 0; i7 < padlen; i7 += 1) {
        _base64 += "=";
      }
    }
  };
  _this.toString = function() {
    return _base64;
  };
  return _this;
};
var base64DecodeInputStream = function(str) {
  const _str = str;
  let _pos = 0;
  let _buffer = 0;
  let _buflen = 0;
  const _this = {};
  _this.read = function() {
    while (_buflen < 8) {
      if (_pos >= _str.length) {
        if (_buflen == 0) {
          return -1;
        }
        throw "unexpected end of file./" + _buflen;
      }
      const c5 = _str.charAt(_pos);
      _pos += 1;
      if (c5 == "=") {
        _buflen = 0;
        return -1;
      } else if (c5.match(/^\s$/)) {
        continue;
      }
      _buffer = _buffer << 6 | decode(c5.charCodeAt(0));
      _buflen += 6;
    }
    const n5 = _buffer >>> _buflen - 8 & 255;
    _buflen -= 8;
    return n5;
  };
  const decode = function(c5) {
    if (65 <= c5 && c5 <= 90) {
      return c5 - 65;
    } else if (97 <= c5 && c5 <= 122) {
      return c5 - 97 + 26;
    } else if (48 <= c5 && c5 <= 57) {
      return c5 - 48 + 52;
    } else if (c5 == 43) {
      return 62;
    } else if (c5 == 47) {
      return 63;
    } else {
      throw "c:" + c5;
    }
  };
  return _this;
};
var gifImage = function(width, height) {
  const _width = width;
  const _height = height;
  const _data = new Array(width * height);
  const _this = {};
  _this.setPixel = function(x2, y3, pixel) {
    _data[y3 * _width + x2] = pixel;
  };
  _this.write = function(out) {
    out.writeString("GIF87a");
    out.writeShort(_width);
    out.writeShort(_height);
    out.writeByte(128);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(255);
    out.writeByte(255);
    out.writeByte(255);
    out.writeString(",");
    out.writeShort(0);
    out.writeShort(0);
    out.writeShort(_width);
    out.writeShort(_height);
    out.writeByte(0);
    const lzwMinCodeSize = 2;
    const raster = getLZWRaster(lzwMinCodeSize);
    out.writeByte(lzwMinCodeSize);
    let offset = 0;
    while (raster.length - offset > 255) {
      out.writeByte(255);
      out.writeBytes(raster, offset, 255);
      offset += 255;
    }
    out.writeByte(raster.length - offset);
    out.writeBytes(raster, offset, raster.length - offset);
    out.writeByte(0);
    out.writeString(";");
  };
  const bitOutputStream = function(out) {
    const _out = out;
    let _bitLength = 0;
    let _bitBuffer = 0;
    const _this2 = {};
    _this2.write = function(data, length) {
      if (data >>> length != 0) {
        throw "length over";
      }
      while (_bitLength + length >= 8) {
        _out.writeByte(255 & (data << _bitLength | _bitBuffer));
        length -= 8 - _bitLength;
        data >>>= 8 - _bitLength;
        _bitBuffer = 0;
        _bitLength = 0;
      }
      _bitBuffer = data << _bitLength | _bitBuffer;
      _bitLength = _bitLength + length;
    };
    _this2.flush = function() {
      if (_bitLength > 0) {
        _out.writeByte(_bitBuffer);
      }
    };
    return _this2;
  };
  const getLZWRaster = function(lzwMinCodeSize) {
    const clearCode = 1 << lzwMinCodeSize;
    const endCode = (1 << lzwMinCodeSize) + 1;
    let bitLength = lzwMinCodeSize + 1;
    const table = lzwTable();
    for (let i7 = 0; i7 < clearCode; i7 += 1) {
      table.add(String.fromCharCode(i7));
    }
    table.add(String.fromCharCode(clearCode));
    table.add(String.fromCharCode(endCode));
    const byteOut = byteArrayOutputStream();
    const bitOut = bitOutputStream(byteOut);
    bitOut.write(clearCode, bitLength);
    let dataIndex = 0;
    let s5 = String.fromCharCode(_data[dataIndex]);
    dataIndex += 1;
    while (dataIndex < _data.length) {
      const c5 = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;
      if (table.contains(s5 + c5)) {
        s5 = s5 + c5;
      } else {
        bitOut.write(table.indexOf(s5), bitLength);
        if (table.size() < 4095) {
          if (table.size() == 1 << bitLength) {
            bitLength += 1;
          }
          table.add(s5 + c5);
        }
        s5 = c5;
      }
    }
    bitOut.write(table.indexOf(s5), bitLength);
    bitOut.write(endCode, bitLength);
    bitOut.flush();
    return byteOut.toByteArray();
  };
  const lzwTable = function() {
    const _map = {};
    let _size = 0;
    const _this2 = {};
    _this2.add = function(key) {
      if (_this2.contains(key)) {
        throw "dup key:" + key;
      }
      _map[key] = _size;
      _size += 1;
    };
    _this2.size = function() {
      return _size;
    };
    _this2.indexOf = function(key) {
      return _map[key];
    };
    _this2.contains = function(key) {
      return typeof _map[key] != "undefined";
    };
    return _this2;
  };
  return _this;
};
var createDataURL = function(width, height, getPixel) {
  const gif = gifImage(width, height);
  for (let y3 = 0; y3 < height; y3 += 1) {
    for (let x2 = 0; x2 < width; x2 += 1) {
      gif.setPixel(x2, y3, getPixel(x2, y3));
    }
  }
  const b3 = byteArrayOutputStream();
  gif.write(b3);
  const base64 = base64EncodeOutputStream();
  const bytes = b3.toByteArray();
  for (let i7 = 0; i7 < bytes.length; i7 += 1) {
    base64.writeByte(bytes[i7]);
  }
  base64.flush();
  return "data:image/gif;base64," + base64;
};
var qrcode_default = qrcode;
var stringToBytes = qrcode.stringToBytes;

// src/qr.ts
var QUIET_ZONE = 4;
function qrPath(text) {
  const code = qrcode_default(0, "M");
  code.addData(text);
  code.make();
  const count = code.getModuleCount();
  const parts = [];
  for (let row = 0; row < count; row++) {
    for (let column = 0; column < count; column++) {
      if (code.isDark(row, column)) {
        parts.push(`M${column + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`);
      }
    }
  }
  return { size: count + 2 * QUIET_ZONE, path: parts.join("") };
}

// src/package-tracker-card.ts
console.info(
  `%c  PACKAGE-TRACKER-CARD 
%c  ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var MIN_ROWS = 3;
var NARROW_PX = 400;
var SEGMENTS_PX = 100;
var DOTS_PX = 56;
var GAP_PX = 8;
var SLACK_PX2 = 0.01;
var px = (value) => Number.parseFloat(value ?? "") || 0;
var NAME_PX = 64;
var ICON_PX = 14;
var BAR_GAP_PX = 4;
var HEADLINE_ICONS = {
  ready: "mdi:check-decagram",
  exception: "mdi:alert-circle",
  today: "mdi:human-dolly",
  moving: "mdi:truck-delivery",
  none: "mdi:package-variant-closed"
};
var UNSHOWN_ICON = "mdi:help-circle-outline";
var DOWN_ICON = "mdi:cloud-off-outline";
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "package-tracker-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/package-tracker-card",
  preview: true
});
var PackageTrackerCard = class extends i4 {
  constructor() {
    super();
    this.revealed = /* @__PURE__ */ new Set();
    this.narrow = false;
    this.dots = false;
    this.shortTime = false;
    this.overviewShort = false;
    this.lineFit = { rest: "words", label: true };
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    this.dialogResizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.placeQr());
    /** Whether the card's size is followed, until it leaves the page. */
    this.observing = false;
    /** Over the card, which it follows while the page scrolls or the dialog's size changes. */
    this.placeQr = () => {
      const dialog = this.renderRoot.querySelector("dialog.qr");
      const card = this.renderRoot.querySelector("ha-card");
      if (dialog && card) {
        placeDialog(dialog, card);
      }
    };
    this.qrClosed = () => {
      this.dialogResizes?.disconnect();
      window.removeEventListener("resize", this.placeQr);
      window.removeEventListener("scroll", this.placeQr, true);
      this.qr = void 0;
    };
    new ScrollFade(
      this,
      () => this.renderRoot.querySelectorAll(".list"),
      () => this.config?.hide_scrollbar === true
    );
  }
  static getConfigElement() {
    return document.createElement("package-tracker-card-editor");
  }
  /** Offers the tracking sensors that are there when the card is added from the picker. */
  static getStubConfig(hass) {
    return { entity: hass ? trackingEntities(hass) : [] };
  }
  setConfig(config) {
    const entity = config?.entity;
    const noEntity = !entity || typeof entity !== "string" && !(Array.isArray(entity) && entity.every((id) => typeof id === "string" && id !== ""));
    const badCount = [config?.max_events, config?.max_sent_events].some(
      (limit) => limit != null && !(Number.isInteger(limit) && limit > 0)
    );
    const badStatuses = config?.statuses != null && !(Array.isArray(config.statuses) && config.statuses.every((status) => STATUSES.includes(status)));
    const badLink = config?.tracking_link != null && !["row", "number", "none"].includes(config.tracking_link);
    const badDirection = config?.direction != null && !["all", "incoming", "outgoing"].includes(config.direction);
    const badCode = config?.pickup_code != null && !["hidden", "always", "toggle"].includes(config.pickup_code);
    const badLayout = config?.layout != null && !LAYOUTS.includes(config.layout);
    const badTypes = config?.hide_scrollbar != null && typeof config.hide_scrollbar !== "boolean" || config?.title != null && typeof config.title !== "string" || config?.icon != null && typeof config.icon !== "string" || config?.icon_color != null && typeof config.icon_color !== "boolean" || config?.icon_mode != null && !ICON_MODES.includes(config.icon_mode);
    if (noEntity || badCount || badStatuses || badLink || badDirection || badCode || badLayout || badTypes) {
      throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
    }
    const removed = removedOptions(config);
    if (removed.length > 0) {
      throw new Error(translate(browserLanguage(), "common.removed_options").replace("{options}", removed.join(", ")));
    }
    const least = config.layout === "line" ? 1 : MIN_ROWS;
    if (!validRows(config, least)) {
      throw new Error(translate(browserLanguage(), "common.invalid_rows").replace("{min}", String(least)));
    }
    if (!validHeight(config, least)) {
      throw new Error(translate(browserLanguage(), "common.invalid_height").replace("{min}", String(rowsHeight(least))));
    }
    if (!validListRows(config)) {
      throw new Error(translate(browserLanguage(), "common.invalid_list_rows"));
    }
    this.config = withTitle(config);
  }
  /** The configuration with the card's own default for the list's greatest height. */
  sized() {
    return this.config ? { ...this.config, list_rows: this.config.list_rows ?? DEFAULT_LIST_ROWS } : {};
  }
  layoutOf() {
    return this.config?.layout ?? "full";
  }
  getCardSize() {
    const layout = this.layoutOf();
    if (layout === "line") {
      return 2;
    }
    return layout === "overview" ? Math.ceil(rowsHeight(this.overviewRows() ?? OVERVIEW_MIN_ROWS) / 50) : cardSize(this.sized());
  }
  /**
   * In a sections view the card takes a whole section by default, never more, and no less than three quarters of one. With
   * no rows or height of its own it follows its content, which the layout tab calls automatic.
   */
  getGridOptions() {
    if (this.layoutOf() === "line") {
      return { columns: 12, min_columns: 6, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
    }
    const rows = gridRows(this.config ?? {});
    return { columns: 12, min_columns: 9, max_columns: 12, min_rows: MIN_ROWS, ...rows === void 0 ? {} : { rows } };
  }
  /**
   * The rows `overview` is held to, by the layout tab, `rows` or `height`, or nothing while it follows its content. A
   * height in pixels holds it to the whole rows that fit in it.
   */
  overviewRows() {
    const config = this.config ?? {};
    const tab = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
    if (this.layout === "grid" && typeof tab === "number") {
      return tab;
    }
    if (typeof config.rows === "number") {
      return config.rows;
    }
    return typeof config.height === "number" ? Math.floor((config.height + 8) / 64) : void 0;
  }
  /** A height in pixels needn't end on a row outside a sections view, and what it has past the last whole one is the card's too. */
  overviewExtra(rows) {
    const config = this.config ?? {};
    const tab = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
    const fromHeight = !(this.layout === "grid" && typeof tab === "number") && typeof config.rows !== "number";
    return fromHeight && rows !== void 0 && typeof config.height === "number" ? config.height - rowsHeight(rows) : 0;
  }
  /** Back on the page, such as from another view, the card is followed and measured again without waiting for its data. */
  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.requestUpdate();
    }
    let day = zoneDay(Date.now(), this.dateStyle().timeZone);
    this.clock = setInterval(() => {
      const today = zoneDay(Date.now(), this.dateStyle().timeZone);
      if (this.layoutOf() !== "full" || today !== day || this.renderRoot.querySelector(".sensors")) {
        this.requestUpdate();
      }
      day = today;
    }, 6e4);
    void document.fonts?.ready.then(() => this.measureSoon());
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.clock);
    this.resizes?.disconnect();
    this.observing = false;
    cancelAnimationFrame(this.frame ?? 0);
    this.closeQr();
  }
  /**
   * Measured after every render and every change in the card's size, on the next frame and once however often it is
   * asked. A hidden card measures nothing, and measures again when it is shown, as its size changes.
   */
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => {
      markBar(this, this.renderRoot.querySelector(".look-scroll"));
      const width = this.renderRoot.querySelector("ha-card")?.offsetWidth ?? 0;
      if (width > 0 && width < NARROW_PX !== this.narrow) {
        this.narrow = !this.narrow;
        return;
      }
      const layout = this.layoutOf();
      if (layout === "line") {
        this.fitLine();
        return;
      }
      if (layout === "overview") {
        this.fitOverview();
      }
      if (layout !== "full") {
        this.fitWhen();
        if (layout === "compact" && !this.fitRows()) {
          this.fillCompact();
        }
        return;
      }
      if (this.fitProgress()) {
        return;
      }
      this.alignEnds();
      this.fillRows();
    });
  }
  /**
   * The progress line keeps to one line at any width, its status in a column as wide as the language's longest. While
   * the full time leaves them 100 px, the steps are segments that fill the line. Below that they are dots, and when even
   * the dots don't fit beside the full time, the time is short. Last of all the status is cut short. Says whether that
   * changed, as the card then draws itself again and is measured once more.
   */
  fitProgress() {
    const line = this.renderRoot.querySelector(".progress");
    let dots = false;
    let shortTime = false;
    if (line?.querySelector(".steps") && line.querySelector(".latest")) {
      const style = getComputedStyle(line);
      const room = line.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
      const status = Math.max(...[...line.querySelectorAll(".status-cell > *")].map((text) => text.scrollWidth));
      const widest = (form) => Math.max(
        0,
        ...[...this.renderRoot.querySelectorAll(`.when .${form}`)].map(
          (time) => time.getBoundingClientRect().width
        )
      );
      const full = widest("full");
      const left = room - status - full - 2 * GAP_PX;
      dots = left < SEGMENTS_PX;
      shortTime = left < DOTS_PX;
      this.style.setProperty("--pt-when", `${Math.ceil(shortTime ? widest("short") : full)}px`);
    }
    if (dots === this.dots && shortTime === this.shortTime) {
      return false;
    }
    this.dots = dots;
    this.shortTime = shortTime;
    return true;
  }
  /** The times' column is as wide as the widest time shown, so what stands beside it lines up. */
  fitWhen() {
    const shown = this.layoutOf() === "overview" ? this.overviewShort ? ".when-short" : ".when-long" : ".when";
    const widths = [...this.renderRoot.querySelectorAll(shown)].map((time) => {
      const range = document.createRange();
      range.selectNodeContents(time);
      return range.getBoundingClientRect().width;
    });
    this.style.setProperty("--pt-when", `${Math.ceil(Math.max(0, ...widths))}px`);
  }
  /**
   * A bar of `overview` leaves its name at least `NAME_PX`, or it says its day as a clock time
   * or a date. The days in words stay laid out, out of sight, so they can be measured whichever is shown.
   */
  fitOverview() {
    const card = this.renderRoot.querySelector("ha-card");
    if (card) {
      const style = getComputedStyle(card);
      this.style.setProperty("--pt-borders", `${px(style.borderTopWidth) + px(style.borderBottomWidth)}px`);
    }
    const label = this.renderRoot.querySelector(".bar-label");
    if (!label) {
      return;
    }
    const days = [...this.renderRoot.querySelectorAll(".when-long")].map((day2) => day2.getBoundingClientRect().width);
    const day = days.length ? Math.max(...days) + BAR_GAP_PX : 0;
    const short = label.clientWidth < ICON_PX + BAR_GAP_PX + NAME_PX + day;
    if (short !== this.overviewShort) {
      this.overviewShort = short;
    }
  }
  /**
   * Held, with limits that leave more packages than its list has room for, `compact` shows the rows that fit and a last
   * one for the rest. Says whether that changed, as the card then draws itself again.
   */
  fitRows() {
    const list = this.renderRoot.querySelector("ha-card > .list");
    const limited = this.config?.max_events != null || this.config?.max_sent_events != null;
    const held = heightStyle(this.config ?? {}, this.layout) !== "";
    const fit = list && limited && held ? Math.max(1, Math.floor((list.clientHeight + SLACK_PX2) / COMPACT_ROW_PX)) : void 0;
    if (fit === this.rowsFit) {
      return false;
    }
    this.rowsFit = fit;
    return true;
  }
  /**
   * `compact` ends on a whole row as `full` does, on a sections view's automatic rows, and a list that scrolls gets what
   * that leaves over. A list that doesn't scroll shares it between its rows instead, so it never gathers under the last
   * one: less than a row, as whole rows leave, and the same goes for a held card a little taller than its rows.
   */
  fillCompact() {
    const card = this.renderRoot.querySelector("ha-card");
    const list = card?.querySelector(":scope > .list");
    if (!card) {
      return;
    }
    const count = list?.childElementCount ?? 0;
    const natural = count * COMPACT_ROW_PX;
    let share = 0;
    if (this.layout === "grid" && heightStyle(this.config ?? {}, this.layout) === "") {
      const box = card.getBoundingClientRect();
      const style = getComputedStyle(card);
      const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
      if (!list) {
        this.fillEmpty(card);
      } else {
        const rest = list.getBoundingClientRect().top - box.top + foot;
        const fill = filledHeights(rest, natural, listHeight(this.sized()));
        card.style.minHeight = `${fill.card}px`;
        if (fill.list === void 0) {
          list.style.removeProperty("max-height");
          share = (fill.card - rest - natural) / count;
        } else {
          list.style.maxHeight = `${fill.list}px`;
        }
      }
    } else {
      card.style.minHeight = "";
      list?.style.removeProperty("max-height");
      const spare = (list?.clientHeight ?? 0) - natural;
      if (heightStyle(this.config ?? {}, this.layout) !== "" && count && spare > 0 && spare < 64) {
        share = spare / count;
      }
    }
    this.style.setProperty("--pt-row", `${COMPACT_ROW_PX + Math.max(0, share)}px`);
  }
  /**
   * A time against the card's right edge is pulled out by the room its font leaves after its last character, so its last
   * stroke ends at the edge, as on `departures-card`. Every time is pulled as little as the one that needs least, so the
   * times stay as wide as one another and the steps beside them end together.
   */
  alignEnds() {
    const context = document.createElement("canvas").getContext("2d");
    const ends = [...this.renderRoot.querySelectorAll(".when")];
    const rooms = [];
    for (const end of ends) {
      end.style.removeProperty("margin-inline-end");
      const last = end.querySelector(this.shortTime ? ".short" : ".full")?.lastChild;
      const text = last?.textContent?.trimEnd() ?? "";
      if (!context || !(last instanceof Text) || !text) {
        continue;
      }
      const range = document.createRange();
      range.setStart(last, text.length - 1);
      range.setEnd(last, text.length);
      const style = getComputedStyle(end);
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      rooms.push(range.getBoundingClientRect().width - context.measureText(text.slice(-1)).actualBoundingBoxRight);
    }
    const room = Math.min(...rooms);
    if (room > 0 && Number.isFinite(room)) {
      for (const end of ends) {
        end.style.marginInlineEnd = `${-room}px`;
      }
    }
  }
  /**
   * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. What
   * that leaves over goes to a list that scrolls, and otherwise is under the list. Held, by rows or a height, it is that
   * tall and its list scrolls.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    const list = card?.querySelector(":scope > .list");
    if (!card) {
      return;
    }
    if (this.layout !== "grid" || heightStyle(this.config ?? {}, this.layout) !== "") {
      card.style.minHeight = "";
      list?.style.removeProperty("max-height");
      return;
    }
    const box = card.getBoundingClientRect();
    const style = getComputedStyle(card);
    const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
    if (!list) {
      this.fillEmpty(card);
      return;
    }
    const listBox = list.getBoundingClientRect();
    const tall = list.scrollHeight > list.clientHeight ? list.scrollHeight : listBox.height;
    const fill = filledHeights(listBox.top - box.top + foot, tall, listHeight(this.sized()));
    card.style.minHeight = `${fill.card}px`;
    if (fill.list === void 0) {
      list.style.removeProperty("max-height");
    } else {
      list.style.maxHeight = `${fill.list}px`;
    }
  }
  /** Without a list the card is whole rows too, measured without the height it was given, as a problem's text fills that. */
  fillEmpty(card) {
    card.style.minHeight = "";
    card.style.minHeight = `${wholeRows(card.getBoundingClientRect().height - SLACK_PX2)}px`;
  }
  shouldUpdate(changed) {
    if (!this.config || !this.observing || [...changed.keys()].some((key) => key !== "hass")) {
      return true;
    }
    const previous = changed.get("hass");
    if (!previous || previous.locale !== this.hass?.locale || previous.language !== this.hass?.language) {
      return true;
    }
    return entities(this.config.entity).some((id) => previous.states[id] !== this.hass?.states[id]);
  }
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const held = heightStyle(this.config, this.layout) !== "";
    const classes = [
      "look-dims",
      held ? "held" : "follows",
      this.narrow && "narrow",
      this.config.wrap_text && !held && "wrap",
      this.dots && "dots",
      this.shortTime && "short-time"
    ].filter(Boolean).join(" ");
    const layout = this.layoutOf();
    const trouble = this.wholeTrouble(layout === "line");
    if (trouble && layout === "line") {
      return b2`<ha-card class="look-line">${trouble}</ha-card>`;
    }
    if (trouble) {
      const style = layout === "overview" ? this.overviewStyle(OVERVIEW_MIN_ROWS) : this.cardStyle();
      return b2`<ha-card class=${classes} style=${style}>${this.header()} ${trouble}</ha-card>`;
    }
    if (layout === "overview") {
      return this.renderOverview(classes);
    }
    if (layout === "compact") {
      return this.renderCompact(classes);
    }
    if (layout === "line") {
      return this.renderLine();
    }
    const packages = this.shown(this.hass, this.config);
    const chosen = this.chosen(this.hass, this.config);
    const sensors = sensorsOf(this.hass, this.config.entity);
    const named = packages.length === 0 && this.config.show_sensors !== false ? sensors : sensors.filter((sensor) => !sensor.available);
    return b2`
            <ha-card class=${classes} style=${this.cardStyle()}>
                ${this.header(headlineOf(chosen), chosen)} ${this.unshown().map((found) => this.troubleLine(found))}
                ${packages.length ? A : this.nothingMoving(named.length === 0)}
                ${named.length ? b2`<div class="sensors ${packages.length ? "" : "alone"}">${named.map((sensor) => this.chip(sensor))}</div>` : A}
                ${packages.length ? b2`<div class="list look-scroll">
                              ${c4(
      packages,
      (item) => item.shipment_number,
      (item) => this.shipment(item)
    )}
                          </div>` : A}
                ${this.qrDialog()}
            </ha-card>
        `;
  }
  updated(changed) {
    if (changed.has("qr") && this.qr) {
      this.openQr();
    }
    if (!this.isConnected) {
      return;
    }
    const card = this.renderRoot.querySelector("ha-card");
    if (card) {
      this.resizes?.observe(card);
      this.observing = true;
    }
    this.measureSoon();
  }
  /** The card's inline style: the height it is held to, or the most its list takes while it follows its content. */
  cardStyle() {
    return heightStyle(this.config ?? {}, this.layout) || `--pt-list: ${listHeight(this.sized())}px`;
  }
  /** The height `overview` is held to, or the rows its content takes. */
  overviewStyle(rows) {
    return heightStyle(this.config ?? {}, this.layout) || `height: ${rowsHeight(rows)}px`;
  }
  /** Why the card has nothing at all to show, or nothing when at least one of its sensors answers. */
  wholeTrouble(beside) {
    const given = new Set(entities(this.config.entity)).size;
    if (given === 0) {
      return problem("setup", this.text("common.no_entities"), { beside });
    }
    const troubles = troublesOf(this.hass, this.config.entity);
    if (troubles.reduce((count, trouble) => count + trouble.ids.length, 0) < given) {
      return void 0;
    }
    const [first] = troubles;
    return first.reason === "unavailable" ? problem("unavailable", this.text("common.away"), { beside }) : problem("missing", this.troubleText(first), { ids: first.ids, beside });
  }
  /** The sensors that are missing or of the wrong kind while others answer. One that is unavailable has its own pill. */
  unshown() {
    return troublesOf(this.hass, this.config.entity).filter((trouble) => trouble.reason !== "unavailable");
  }
  troubleText({ reason, ids }) {
    return this.plural(`common.${reason}`, ids.length);
  }
  troubleLine(trouble) {
    return b2`<div class="look-message">
            <ha-icon icon=${UNSHOWN_ICON}></ha-icon>
            <div class="look-message-text">
                <span class="look-message-words">${this.troubleText(trouble)}</span> ${idsInfo(trouble.ids)}
            </div>
        </div>`;
  }
  /** The tooltip of an icon that tells of them where there is no room for a line and its info button. */
  troubleTitle(trouble) {
    return `${this.troubleText(trouble)}
${trouble.ids.join(", ")}`;
  }
  /**
   * The icon of the most pressing thing, or the user's own, in that thing's colour unless the user has turned it off.
   */
  headerIcon(headline) {
    const { icon, icon_color: color } = this.config;
    const custom = iconModeOf(this.config) === "custom";
    if (custom && !icon) {
      return A;
    }
    const tone = headline && color !== false ? `tone-${headline.kind}` : "";
    return b2`<span class="look-disc ${tone}"
            ><ha-icon icon=${custom ? icon : HEADLINE_ICONS[headline?.kind ?? "none"]}></ha-icon
        ></span>`;
  }
  /**
   * The header row: the icon, the title, and at its right how many packages are on their way in each direction the card
   * lists. A title of only spaces is none. Without a headline the card has a problem to tell, and the row is the icon and
   * the title alone, or left out when the card has neither.
   */
  header(headline, chosen = [], alert = A) {
    const given = this.config?.title ?? this.text("common.title");
    const title = given.trim() ? given : "";
    const icon = this.headerIcon(headline);
    if (!headline && !title && icon === A) {
      return A;
    }
    const direction = this.config?.direction ?? "all";
    const moving = chosen.filter((item) => !FINISHED.includes(item.status));
    const incoming = moving.filter((item) => !isOutgoing(item)).length;
    const outgoing = moving.length - incoming;
    return b2`<div class="look-header">
            ${icon}
            <span class="look-title" title=${title || A}>${title}</span>
            ${headline ? b2`<span class="counts">
                          ${alert}
                          ${direction === "outgoing" ? A : this.count("mdi:arrow-down", incoming, "common.incoming_moving", direction === "all" ? "incoming" : "")}
                          ${direction === "incoming" ? A : this.count("mdi:arrow-up", outgoing, "common.outgoing_moving", direction === "all" ? "sent" : "")}
                      </span>` : A}
        </div>`;
  }
  /** The sensors that can't be shown, as one icon in the header where the card has no other place to say it. */
  alertPill(icon, text) {
    return b2`<span class="pill down" title=${text} aria-label=${text}><ha-icon icon=${icon}></ha-icon></span>`;
  }
  downText(down) {
    return this.text("layout.down").replace("{names}", down.map((sensor) => sensor.short).join(", "));
  }
  /** A count in the header, in the colour of its direction's packages while the card lists both. */
  count(icon, count, key, tone) {
    const label = `${this.text(key)} ${count}`;
    return b2`<span class="pill ${tone}" title=${label}><ha-icon icon=${icon}></ha-icon>${count}</span>`;
  }
  /** A sent package's name or number has the colour of its pill in the header, while the card lists both directions. */
  sentClass(item) {
    return (this.config?.direction ?? "all") === "all" && isOutgoing(item) ? "sent" : "";
  }
  /** A sensor's short name and how long since it read its packages, with the full line as its tooltip. */
  chip(sensor) {
    const time = !sensor.available ? this.text("common.unavailable") : sensor.checked ? since(sensor.checked, this.language()) ?? this.text("common.just_now") : "";
    return b2`<span class="pill sensor ${sensor.available ? "" : "down"}" title=${this.sensorLine(sensor)}>
            <ha-icon icon=${sensor.available ? "mdi:check" : "mdi:alert-circle-outline"}></ha-icon>
            <span class="sensor-name">${sensor.short}</span>
            ${time ? b2`<span class="sensor-time">${time}</span>` : A}
        </span>`;
  }
  /** A sensor's full name, and when it last read its packages, or that it doesn't answer. */
  sensorLine(sensor) {
    const state = !sensor.available ? this.text("common.unavailable") : sensor.checked ? `${this.text("common.checked")} ${ago(sensor.checked, this.language()) ?? this.text("common.just_now")}` : "";
    return state ? `${sensor.name} \xB7 ${state}` : sensor.name;
  }
  /**
   * `overview`: the header, the most pressing thing as a large count with two small lines beside it, a row under it for
   * every other incoming package ready for pickup, and the packages as bars in two columns.
   */
  renderOverview(classes) {
    const config = this.config;
    const chosen = this.chosen(this.hass, config);
    const packages = sortPackages(chosen);
    const headline = headlineOf(chosen);
    const ready = headline.kind === "ready" ? headline.ready : [];
    const rows = this.overviewRows();
    const size = overviewSize(rows, ready.length, this.overviewExtra(rows));
    const listed = ready.slice(0, size.pickupRows);
    const cells = size.barRows * 2;
    const shown = packages.length > cells ? packages.slice(0, cells - 1) : packages;
    const days = shown.some((item) => whenOf(item));
    const columns = days ? "14px minmax(0, 1fr) var(--pt-when, auto)" : "14px minmax(0, 1fr)";
    const single = listed.length ? void 0 : ready[0];
    const sensors = sensorsOf(this.hass, config.entity);
    const named = chosen.length ? [] : config.show_sensors === false ? sensors.filter((sensor) => !sensor.available) : [...sensors.filter((sensor) => !sensor.available), ...sensors.filter((sensor) => sensor.available)];
    const down = headline.kind === "ready" ? sensors.filter((sensor) => !sensor.available) : [];
    const alerts = [...down.length ? [this.downText(down)] : [], ...this.unshown().map((trouble) => this.troubleTitle(trouble))];
    const alert = alerts.length ? this.alertPill(down.length ? DOWN_ICON : UNSHOWN_ICON, alerts.join("\n")) : A;
    const anyQr = this.codeShown() && ready.some((item) => item.pickup_qr);
    const style = `${this.overviewStyle(size.rows)}; --pt-columns: ${columns}; --pt-spread: ${size.spread}px`;
    return b2`
            <ha-card class="${classes} overview ${this.overviewShort ? "short" : ""}" style=${style}>
                ${this.header(headline, chosen, alert)}
                <div class="headline tone-${headline.kind} ${listed.length ? "listed" : ""}">
                    ${headline.count ? b2`<span class="headline-count">${headline.count}</span>` : b2`<span class="nothing-icon"><ha-icon icon=${HEADLINE_ICONS.none}></ha-icon></span>`}
                    <span class="headline-text">
                        <span class="headline-what name">${this.headlineWhat(headline)}</span>
                        ${listed.length || named.length ? A : this.headlineSub(headline)}
                    </span>
                    ${single ? this.collect(single, anyQr) : b2`<span></span>`}
                    ${listed.map(
      (item) => b2`<span class="pickup-row name"
                                    >${this.placeOrName(item)}<span class="by">
                                        · ${this.text("layout.by")} ${this.day(item.pickup_deadline)}</span
                                    ></span
                                >
                                ${this.collect(item, anyQr)}`
    )}
                </div>
                ${named.length ? b2`<div class="sensors">${named.map((sensor) => this.chip(sensor))}</div>` : b2`<div class="bars">
                              ${shown.map((item) => this.bar(item, days))}
                              ${packages.length > shown.length ? b2`<span class="bar more">${this.plural("layout.more", packages.length - shown.length)}</span>` : A}
                          </div>`}
                ${this.qrDialog()}
            </ha-card>
        `;
  }
  /**
   * `compact`: a row a package, with its icon, name, arrow, steps and time, and a button for a package to collect. What the
   * limits leave out is a last row of its own, and without limits the list scrolls past `list_rows`, as `full` does.
   */
  renderCompact(classes) {
    const config = this.config;
    const chosen = this.chosen(this.hass, config);
    const limited = config.max_events != null || config.max_sent_events != null;
    let shown = this.shown(this.hass, config);
    if (limited && this.rowsFit !== void 0 && shown.length + Number(chosen.length > shown.length) > this.rowsFit) {
      shown = shown.slice(0, Math.max(0, this.rowsFit - 1));
    }
    const left = chosen.length - shown.length;
    const sensors = sensorsOf(this.hass, config.entity);
    const named = chosen.length === 0 && config.show_sensors !== false ? sensors : sensors.filter((sensor) => !sensor.available);
    const days = shown.some((item) => whenOf(item));
    const button = shown.some((item) => this.collectable(item));
    const columns = ["18px minmax(0, 1fr) 58px", days ? "var(--pt-when, auto)" : "", button ? "28px" : ""].filter(Boolean).join(" ");
    return b2`
            <ha-card class="${classes} compact" style="${this.cardStyle()}; --pt-columns: ${columns}">
                ${this.header(headlineOf(chosen), chosen)} ${this.unshown().map((trouble) => this.troubleLine(trouble))}
                ${chosen.length ? A : this.nothingMoving(named.length === 0)}
                ${named.length ? b2`<div class="sensors ${chosen.length ? "" : "alone"}">${named.map((sensor) => this.chip(sensor))}</div>` : A}
                ${shown.length ? b2`<div class="list look-scroll rows">
                              ${c4(
      shown,
      (item) => item.shipment_number,
      (item) => this.row(item, days, button)
    )}
                              ${limited && left > 0 ? b2`<div class="row more-row"><span class="more">${this.plural("layout.more", left)}</span></div>` : A}
                          </div>` : A}
                ${this.qrDialog()}
            </ha-card>
        `;
  }
  /** `line`: one row, the most pressing thing in words and the rest in short at its end. */
  renderLine() {
    const config = this.config;
    const headline = headlineOf(this.chosen(this.hass, config));
    const parts = [];
    if (headline.kind !== "exception" && headline.exceptions.length) {
      const count = headline.exceptions.length;
      parts.push({ tone: "exception", icon: "mdi:alert-circle", short: count, long: this.plural("layout.line_exceptions", count) });
    }
    if (headline.kind !== "moving") {
      const incoming = headline.moving.filter(
        (item) => !isOutgoing(item) && !(headline.kind === "today" && item.status === IN_DELIVERY)
      ).length;
      const sent = headline.moving.filter((item) => isOutgoing(item)).length;
      if (incoming) {
        parts.push({ icon: "mdi:truck-delivery", short: incoming, long: this.plural("layout.line_moving", incoming) });
      }
      if (sent) {
        parts.push({ icon: "mdi:arrow-up", short: sent, long: this.plural("layout.line_sent", sent), minor: true });
      }
    }
    const down = sensorsOf(this.hass, config.entity).filter((sensor) => !sensor.available);
    if (down.length) {
      parts.push({ tone: "down", icon: DOWN_ICON, long: this.downText(down) });
    }
    for (const trouble of this.unshown()) {
      parts.push({ icon: UNSHOWN_ICON, title: this.troubleTitle(trouble) });
    }
    const what = this.headlineWhat(headline);
    return b2`
            <ha-card class="look-line tone-${headline.kind} look-fit-${this.lineFit.rest}">
                ${this.headerIcon(headline)}
                <span class="look-line-main line-main">${headline.count ? `${headline.count} ${what}` : what}</span>
                ${lineRest(parts, this.lineFit)}
            </ha-card>
        `;
  }
  /** Measures the line, as `measureLine()` says. */
  fitLine() {
    const fit = measureLine(this.renderRoot, this.lineFit);
    if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) {
      this.lineFit = fit;
    }
  }
  headlineWhat(headline) {
    return headline.kind === "none" ? this.text("layout.none") : this.plural(`layout.${headline.kind}`, headline.count);
  }
  /**
   * What `full` and `compact` show with nothing to list: the same as `overview` says then, with when the sensors last
   * checked under it unless their pills follow and say so.
   */
  nothingMoving(sub) {
    const headline = headlineOf([]);
    return b2`<div class="nothing">
            <span class="nothing-icon"><ha-icon icon=${HEADLINE_ICONS.none}></ha-icon></span>
            <span class="headline-text">
                <span class="headline-what name">${this.headlineWhat(headline)}</span>
                ${sub ? this.headlineSub(headline) : A}
            </span>
        </div>`;
  }
  /**
   * The headline's second line: where and by when to collect the package it names, an exception's carrier and event, who
   * the packages being delivered today come from, or when the next one is expected. With nothing on its way, when the
   * sensors last checked. A sensor that doesn't answer takes its place, but for a package to collect. With none of these
   * to say there is no line, so the first one centers on the count.
   */
  headlineSub(headline) {
    const sensors = sensorsOf(this.hass, this.config.entity);
    const down = sensors.filter((sensor) => !sensor.available);
    if (down.length && headline.kind !== "ready") {
      const text2 = this.downText(down);
      return b2`<span class="headline-sub down name" title=${text2}>${text2}</span>`;
    }
    const first = headline.ready[0];
    const checked = sensors.map((sensor) => sensor.checked).filter((time) => !!time).sort().at(-1);
    const text = headline.kind === "ready" ? [this.placeOrName(first), `${this.text("layout.by")} ${this.day(first.pickup_deadline)}`].filter(Boolean).join(" \xB7 ") : headline.kind === "exception" ? [headline.exceptions[0].source, headline.exceptions[0].latest_event].filter(Boolean).join(" \xB7 ") : headline.kind === "today" ? headline.today.map(nameOf).join(", ") : headline.kind === "moving" ? headline.next ? this.text("layout.next").replace("{day}", this.day(whenOf(headline.next))) : "" : checked ? this.checkedText(checked) : "";
    return text ? b2`<span class="headline-sub name" title=${text}>${text}</span>` : A;
  }
  checkedText(checked) {
    const duration = since(checked, this.language());
    return duration ? this.text("layout.checked").replace("{ago}", duration) : this.text("layout.checked_now");
  }
  /** A package of `overview`, a bar with its name, arrow and time over its steps. */
  bar(item, days) {
    const when = whenOf(item);
    const url = this.linkOf(item);
    const name = nameOf(item);
    return b2`<div
            class="bar status-${item.status} ${url ? "opens" : ""}"
            title=${name}
            role=${url ? "link" : A}
            tabindex=${url ? 0 : A}
            @click=${() => this.openTracking(url)}
            @keydown=${(event) => activate(event, () => this.openTracking(url))}
        >
            <div class="bar-label">
                <ha-icon icon=${iconFor(item.status)}></ha-icon>
                <span class="name ${this.sentClass(item)}">${name}</span>
                ${days ? b2`<span class="when"
                              >${when ? b2`<span class="when-long">${this.day(when)}</span><span class="when-short">${formatShortDay(when, this.dateStyle())}</span>` : A}</span
                          >` : A}
            </div>
            ${this.miniSteps(item)}
        </div>`;
  }
  /** A package of `compact`, with a button at its end that opens its code and QR code when it has one to collect. */
  row(item, days, button) {
    const url = this.linkOf(item);
    const name = nameOf(item);
    const label = this.text(item.pickup_qr ? "common.show_qr" : "common.show_code");
    return b2`<div
            class="row status-${item.status} ${url ? "opens" : ""}"
            title=${name}
            role=${url ? "link" : A}
            tabindex=${url ? 0 : A}
            @click=${() => this.openTracking(url)}
            @keydown=${(event) => activate(event, () => this.openTracking(url))}
        >
            <ha-icon icon=${iconFor(item.status)}></ha-icon>
            <span class="name ${this.sentClass(item)}">${name}</span>
            ${this.miniSteps(item)} ${days ? b2`<span class="when">${this.day(whenOf(item))}</span>` : A}
            ${!button ? A : this.collectable(item) ? b2`<button
                            type="button"
                            class="icon-button"
                            title=${label}
                            aria-label=${label}
                            @click=${(event) => this.showQr(event, item)}
                        >
                            <ha-icon icon=${item.pickup_qr ? "mdi:qrcode" : "mdi:key-variant"}></ha-icon>
                        </button>` : b2`<span></span>`}
        </div>`;
  }
  /** The code and the QR button of a package to collect in `overview`, a QR button's place kept so the codes line up. */
  collect(item, anyQr) {
    if (!this.collectable(item)) {
      return b2`<span></span>`;
    }
    const label = this.text("common.show_qr");
    return b2`<span class="collect">
            ${item.pickup_code ? this.codeField(item) : A}
            ${item.pickup_qr ? b2`<button
                          type="button"
                          class="icon-button"
                          title=${label}
                          aria-label=${label}
                          @click=${(event) => this.showQr(event, item)}
                      >
                          <ha-icon icon="mdi:qrcode"></ha-icon>
                      </button>` : anyQr ? b2`<span class="no-qr"></span>` : A}
        </span>`;
  }
  codeShown() {
    return (this.config?.pickup_code ?? "hidden") !== "hidden";
  }
  /** An incoming package waiting for pickup with a code or a QR code, when the card shows them. */
  collectable(item) {
    return this.codeShown() && item.status === READY_FOR_PICKUP && !isOutgoing(item) && !!(item.pickup_code || item.pickup_qr);
  }
  /** The carrier's page, opened from the whole package outside `full`, which alone has a number to open it from. */
  linkOf(item) {
    return this.config?.tracking_link === "none" ? void 0 : trackingUrl(item);
  }
  miniSteps(item) {
    const steps = stepsOf(item.status);
    return b2`<div
            class="mini-steps"
            role="progressbar"
            aria-label=${this.text(`statuses.${item.status}`)}
            aria-valuenow=${steps}
            aria-valuemin="0"
            aria-valuemax=${STEP_COUNT}
        >
            ${Array.from({ length: STEP_COUNT }, (_2, step) => b2`<span class=${step < steps ? "done" : ""}></span>`)}
        </div>`;
  }
  day(date) {
    return formatDay(date, this.dateStyle());
  }
  placeOrName(item) {
    return placeOf(item.pickup_point) || item.destination || item.destination_city || nameOf(item);
  }
  /** A text with a count, from its `_one` form for one and its `_other` form for any other number. */
  plural(key, count) {
    return this.text(`${key}_${count === 1 ? "one" : "other"}`).replace("{count}", String(count));
  }
  /** The packages listed: the chosen ones in order, up to the most of each direction. */
  shown(hass, config) {
    return withinLimits(sortPackages(this.chosen(hass, config)), config.max_events, config.max_sent_events);
  }
  /** The packages of the card's sensors with the chosen statuses, going the chosen way. */
  chosen(hass, config) {
    return withDirection(withStatuses(packagesOf(hass, config.entity), config.statuses), config.direction);
  }
  shipment(item) {
    const moving = !FINISHED.includes(item.status);
    const message2 = this.config?.show_latest_event_message !== false && moving && !!item.latest_event;
    const link = this.config?.tracking_link ?? "row";
    const url = link === "none" ? void 0 : trackingUrl(item);
    const row = link === "row" && !!url;
    const sender = item.origin || item.origin_city;
    const outgoing = isOutgoing(item);
    return b2`
            <div
                class="pkg status-${item.status} ${row ? "clickable" : ""}"
                title=${row ? url : A}
                @click=${() => row && this.openTracking(url)}
            >
                <div class="top">
                    <ha-icon class="state" icon=${iconFor(item.status)}></ha-icon>
                    <span class="ids">
                        <span class="id">
                            <span
                                class="number ${url && !row ? "link" : ""} ${this.sentClass(item)}"
                                title=${item.shipment_number}
                                role=${url ? "link" : A}
                                tabindex=${url ? 0 : A}
                                @click=${() => !row && this.openTracking(url)}
                                @keydown=${(event) => activate(event, () => this.openTracking(url))}
                                >${item.shipment_number}</span
                            >
                        </span>
                        ${item.source ? b2`<span class="pill source">${item.source}</span>` : A}
                    </span>
                </div>
                ${this.progress(item)} ${this.details(item)}
                ${this.line("mdi:text-box", this.config?.show_latest_event_message, moving, [item.latest_event], message2 ? this.code(item) : A)}
                ${this.line("mdi:map-marker", this.config?.show_latest_event_location, moving, [item.latest_event_city])}
                ${outgoing ? this.line("mdi:account-arrow-right", this.config?.show_origin, true, [item.recipient]) : this.line("mdi:arrow-up-bold-box", this.config?.show_origin, true, [
      sender,
      sender && item.shipment_date ? ` (${formatDateTime(item.shipment_date, this.dateStyle())})` : ""
    ])}
                ${this.destination(item, !message2)}
            </div>
        `;
  }
  /** How far the package has got, with its status and when it last moved. */
  progress(item) {
    if (this.config?.show_latest_event === false && this.config?.show_progress === false) {
      return A;
    }
    const steps = stepsOf(item.status);
    const status = this.text(`statuses.${item.status}`);
    const date = item.latest_event_date;
    return b2`
            <div class="progress">
                ${this.config?.show_progress === false ? A : b2`<div
                              class="steps"
                              role="progressbar"
                              aria-label=${status}
                              aria-valuenow=${steps}
                              aria-valuemin="0"
                              aria-valuemax=${STEP_COUNT}
                          >
                              ${Array.from({ length: STEP_COUNT }, (_2, step) => b2`<span class=${step < steps ? "done" : ""}></span>`)}
                          </div>`}
                ${this.config?.show_latest_event === false ? A : b2`<span class="latest">
                              <span class="status-cell">
                                  <span class="status-text" title=${status}>${status}</span>
                                  ${STATUSES.map((other) => b2`<span aria-hidden="true">${this.text(`statuses.${other}`)}</span>`)}
                              </span>
                              <span class="when">
                                  <span class="full">${formatDateTime(date, this.dateStyle())}</span>
                                  <span class="short">${formatShort(date, this.dateStyle())}</span>
                              </span>
                          </span>`}
            </div>
        `;
  }
  /**
   * Where the package is going, and by when.
   *
   * The pickup point stands in for the destination whenever the integration sends one: they are
   * the same place said twice. A package waiting at a pickup point shows how long it is kept
   * there; one still on its way shows the estimated delivery instead, because the estimate is of
   * no more use once it has arrived.
   */
  destination(item, withCode) {
    const place = this.config?.show_destination === false ? "" : placeOf(item.pickup_point) || item.destination || item.destination_city || "";
    const waiting = AT_PICKUP_POINT.includes(item.status);
    const time = this.config?.show_pickup === false || FINISHED.includes(item.status) ? "" : waiting ? item.pickup_deadline : item.estimated_delivery;
    const label = waiting ? this.text("common.pickup_by") : this.text("common.estimated");
    const code = withCode ? this.code(item) : A;
    if (!place && !time && code === A) {
      return A;
    }
    const text = [place, time ? `${label} ${formatDateTime(time, this.dateStyle())}` : ""].filter(Boolean).join(" \xB7 ");
    return this.lineOf(item.pickup_point ? "mdi:map-marker-radius" : "mdi:arrow-down-bold-box", text, code);
  }
  /**
   * The code that collects the package, and a button for its QR code when the pickup point scans one. Both
   * go by `pickup_code`: the code is shown never, always, or once the field is clicked, and the QR code is
   * behind its button unless the code is never shown. At a locker with a keypad on every door, the door
   * comes first, since the code only opens that one. A compartment without a code is the shelf a counter
   * keeps the package on, which is no secret. A finished package has nothing left to collect, and the code of a
   * package the user sent is the recipient's.
   */
  code(item) {
    const setting = this.config?.pickup_code ?? "hidden";
    const shelf = item.pickup_code ? void 0 : item.pickup_point?.compartment;
    if (setting === "hidden" || !item.pickup_code && !item.pickup_qr && !shelf || FINISHED.includes(item.status) || isOutgoing(item)) {
      return A;
    }
    return b2`
            <span class="pickup">
                ${item.pickup_code ? this.codeField(item) : A}
                ${shelf ? b2`<span class="shelf">${this.text("common.shelf")} ${shelf}</span>` : A}
                ${item.pickup_qr ? b2`<button
                              type="button"
                              class="icon-button qr-button"
                              title=${this.text("common.show_qr")}
                              aria-label=${this.text("common.show_qr")}
                              @click=${(event) => this.showQr(event, item)}
                          >
                              <ha-icon icon="mdi:qrcode"></ha-icon>
                          </button>` : A}
            </span>
        `;
  }
  codeField(item) {
    const setting = this.config?.pickup_code ?? "hidden";
    const shown = setting === "always" || this.revealed.has(item.shipment_number);
    const compartment = item.pickup_point?.compartment;
    const title = !shown ? this.text("common.show_code") : compartment ? `${this.text("common.compartment")} ${compartment}` : "";
    const toggles = setting === "toggle";
    return b2`
            <span
                class="code ${shown ? "" : "covered"} ${toggles ? "toggles" : ""}"
                title=${title || A}
                role=${toggles ? "button" : A}
                tabindex=${toggles ? 0 : A}
                aria-label=${toggles && !shown ? this.text("common.show_code") : A}
                aria-pressed=${toggles ? String(shown) : A}
                @click=${(event) => this.reveal(event, item)}
                @keydown=${(event) => activate(event, () => this.reveal(event, item))}
            >
                <ha-icon icon="mdi:key-variant"></ha-icon>
                ${shown ? [compartment, item.pickup_code].filter(Boolean).join(" \xB7 ") : "\u2022\u2022\u2022\u2022"}
            </span>
        `;
  }
  /** The QR code is its own button, like the code, so the package under it stays put. */
  showQr(event, item) {
    event.stopPropagation();
    this.qr = item;
  }
  openQr() {
    const dialog = this.renderRoot.querySelector("dialog.qr");
    if (!dialog || dialog.open) {
      return;
    }
    dialog.showModal();
    this.placeQr();
    this.dialogResizes?.observe(dialog);
    window.addEventListener("resize", this.placeQr);
    window.addEventListener("scroll", this.placeQr, true);
  }
  closeQr() {
    this.renderRoot.querySelector("dialog.qr")?.close();
    this.qrClosed();
  }
  /**
   * The QR code large enough to scan off the screen, with the code under it for a counter that types it in, or the code
   * alone for a package without one, which only the layouts without a code of their own open. The compartment is the
   * door the code opens, or without a code the counter's shelf.
   * A modal dialog over the card, in the browser's top layer, so no card or view around it can clip it.
   * Esc, the close button and a click outside it close it.
   */
  qrDialog() {
    const item = this.qr;
    if (!item || !(item.pickup_qr || item.pickup_code)) {
      return A;
    }
    const qr = item.pickup_qr ? qrPath(item.pickup_qr) : void 0;
    const compartment = item.pickup_point?.compartment;
    const place = placeOf(item.pickup_point) || item.destination || item.destination_city;
    const deadline = AT_PICKUP_POINT.includes(item.status) ? item.pickup_deadline : void 0;
    return b2`
            <dialog
                class="look-dialog qr"
                aria-labelledby="qr-title"
                @close=${this.qrClosed}
                @click=${(event) => event.target === event.currentTarget && this.closeQr()}
            >
                <div class="qr-content">
                    <div class="qr-header">
                        <span id="qr-title" class="qr-title">${item.shipment_number}</span>
                        <button
                            type="button"
                            class="icon-button qr-close"
                            title=${this.text("common.close")}
                            aria-label=${this.text("common.close")}
                            @click=${() => this.closeQr()}
                        >
                            <ha-icon icon="mdi:close"></ha-icon>
                        </button>
                    </div>
                    ${qr ? b2`<svg
                                  class="qr-code"
                                  viewBox="0 0 ${qr.size} ${qr.size}"
                                  shape-rendering="crispEdges"
                                  role="img"
                                  aria-label=${this.text("common.qr_code")}
                              >
                                  <rect width=${qr.size} height=${qr.size} fill="#fff"></rect>
                                  <path d=${qr.path} fill="#000"></path>
                              </svg>` : A}
                    ${item.pickup_code ? b2`<div class="qr-number">${item.pickup_code}</div>` : A}
                    ${compartment ? b2`<div class="qr-detail">
                                  ${this.text(item.pickup_code ? "common.compartment" : "common.shelf")} ${compartment}
                              </div>` : A}
                    ${place ? b2`<div class="qr-detail">${place}</div>` : A}
                    ${deadline ? b2`<div class="qr-detail">${this.text("common.pickup_by")} ${formatDateTime(deadline, this.dateStyle())}</div>` : A}
                </div>
            </dialog>
        `;
  }
  reveal(event, item) {
    event.stopPropagation();
    if ((this.config?.pickup_code ?? "hidden") !== "toggle") {
      return;
    }
    const revealed = new Set(this.revealed);
    if (revealed.has(item.shipment_number)) {
      revealed.delete(item.shipment_number);
    } else {
      revealed.add(item.shipment_number);
    }
    this.revealed = revealed;
  }
  /** What the package weighs, and how many parcels it has. */
  details(item) {
    if (this.config?.show_details !== true) {
      return A;
    }
    const parts = [
      item.weight ? `${this.number(item.weight, 3)} kg` : "",
      item.package_count && item.package_count > 1 ? `${item.package_count} ${this.text("common.parcels")}` : ""
    ].filter(Boolean);
    return parts.length ? this.lineOf("mdi:weight-kilogram", parts.join(" \xB7 ")) : A;
  }
  number(value, digits) {
    return formatter(Intl.NumberFormat, this.language(), { maximumFractionDigits: digits }).format(value);
  }
  /** A line of the package, left out when the configuration hides it or there is nothing to write. */
  line(icon, shown, relevant, parts, extra = A) {
    const text = parts.filter((part) => part !== null && part !== void 0 && part !== "").join("");
    if (shown === false || !relevant || text === "") {
      return A;
    }
    return this.lineOf(icon, text, extra);
  }
  lineOf(icon, text, extra = A) {
    return b2`
            <div class="line">
                <ha-icon icon=${icon}></ha-icon>
                <span class="text" title=${text}>${text}</span>
                ${extra}
            </div>
        `;
  }
  openTracking(url) {
    if (url) {
      window.open(url, "_blank", "noopener");
    }
  }
  text(key) {
    return translate(this.language(), key);
  }
  /** "system" follows the browser's own locale, as Home Assistant itself does, not the language Home Assistant is in. */
  dateStyle() {
    const format = this.hass?.locale?.time_format;
    const hour12 = format === "12" ? true : format === "24" ? false : format === "system" ? formatter(Intl.DateTimeFormat, void 0, { hour: "numeric" }).resolvedOptions().hour12 : void 0;
    const timeZone = this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : void 0;
    return { language: this.language(), hour12, timeZone };
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  static get styles() {
    return [
      lookHeader,
      lookLine,
      lookMessage,
      lookScroll,
      lookDialog,
      fadeStyles,
      layoutStyles,
      i`
                /* The header stays put and the packages scroll under it, so a card held to a height never spills its text
                   outside. The card is the container its layout measures, so it follows its own width wherever it is. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change in the rows filled would animate. */
                    transition: none;
                    --pt-sent: var(--primary-color, #03a9f4);
                    display: flex;
                    flex-direction: column;
                    box-sizing: border-box;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    /* How far a row reaches past its text. Its hover reaches 4 px. */
                    --pt-tint: 6px;
                }

                /* Under 400 px the card's padding is 12 px, which leaves a row 5 px past its text before the scrollbar. */
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                    --pt-tint: 5px;
                }

                /* The scrollbar is 1 px out of the padding's middle, so a row's hover has its 4 px and stays off the bar. */
                .narrow .list {
                    --look-before-bar: var(--pt-tint);
                }

                /* Without a title the counts keep to the right of the row. */
                .look-title:empty {
                    visibility: hidden;
                }

                .counts {
                    flex: none;
                    display: inline-flex;
                    gap: 6px;
                }

                /* A pill that only shows something: a count, a service, a sensor. */
                /* Each direction's colour, on its pill in the header and on its packages' names. */
                .pill.incoming {
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
                }

                .pill.sent {
                    color: var(--pt-sent);
                    background: color-mix(in srgb, var(--pt-sent) 16%, transparent);
                }

                .sent {
                    color: var(--pt-sent);
                }

                .pill {
                    box-sizing: border-box;
                    display: inline-flex;
                    align-items: center;
                    gap: 3px;
                    min-width: 0;
                    max-width: 100%;
                    padding: 0 8px;
                    border-radius: 999px;
                    font-size: 12px;
                    line-height: 18px;
                    white-space: nowrap;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .pill ha-icon {
                    --mdc-icon-size: 14px;
                    display: flex;
                    flex: none;
                }

                .pill.down {
                    color: var(--warning-color, #ffa600);
                    background: color-mix(in srgb, var(--warning-color, #ffa600) 15%, transparent);
                }

                .sensor-name {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .sensor-time {
                    flex: none;
                }

                .sensor-time::before {
                    content: "· ";
                }

                .sensors {
                    flex: none;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                    margin-top: 8px;
                }

                /* With nothing to list, the sensors stand a little further from the title they would otherwise share the
                   card's top with. */
                .sensors.alone {
                    margin-top: 12px;
                }

                /* A row reaches past its text at both ends, for its hover: the list makes room for it at its start, and at its
                   end it is the room the scrollbar leaves. */
                .list {
                    flex: 1 1 auto;
                    min-height: 0;
                    margin-top: 4px;
                    margin-inline-start: calc(-1 * var(--pt-tint));
                    padding-inline-start: var(--pt-tint);
                }

                /* The scrollbar starts and ends where the packages' text does, not in the padding of the first and last rows. */
                .list::-webkit-scrollbar-track {
                    margin-block: 12px;
                }

                /* Following its content, the list is as tall as its packages, up to the height the config gives it. */
                .follows > .list {
                    flex: 0 1 auto;
                    max-height: var(--pt-list);
                }

                /*
                 * A package. Its padding keeps the hover disc of a button on its last line clear of the lit area's edges.
                 */
                .pkg {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    margin: 0 calc(-1 * var(--pt-tint));
                    padding: 12px var(--pt-tint);
                    color: var(--primary-text-color);
                    isolation: isolate;
                }

                /* A rule above each package but the first, as wide as its text. */
                .pkg + .pkg::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: var(--pt-tint);
                    right: var(--pt-tint);
                    border-top: 1px solid var(--divider-color);
                }

                /*
                 * What lights on hover is drawn inside the row and reaches 4 px past what the row holds at both ends, which
                 * keeps it off the scrollbar. It is 2 px off the rules above and under it.
                 */
                .pkg::after {
                    content: "";
                    position: absolute;
                    inset: 3px calc(var(--pt-tint) - 4px) 2px;
                    z-index: -1;
                    border-radius: 8px;
                }

                .pkg.clickable {
                    cursor: pointer;
                }

                @media (hover: hover) {
                    .pkg.clickable:hover::after {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }
                }

                /* The status icon and the number, with the service's pill at the end. */
                .top {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }

                .state {
                    --mdc-icon-size: 20px;
                    display: flex;
                    flex: none;
                }

                /* An icon's drawing starts about 3 px inside its box, so the column of icons stands that much further out. */
                .pkg .state,
                .line > ha-icon {
                    margin-inline-start: -3px;
                }

                /* The number keeps to one line, cut short with its whole text as its tooltip, with its arrow and the service's
                   pill beside it, so a package's first line is one line at any width. */
                .ids {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .ids .source {
                    flex: none;
                    margin-inline-start: auto;
                }

                .id {
                    flex: 0 1 auto;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    font-weight: 600;
                    line-height: 20px;
                }

                .number {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .number.link {
                    cursor: pointer;
                }

                @media (hover: hover) {
                    .number.link:hover {
                        text-decoration: underline;
                    }
                }

                .number:focus-visible,
                .code:focus-visible,
                .icon-button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                    border-radius: 4px;
                }

                .icon-button:focus-visible {
                    border-radius: 50%;
                }

                .status-0 .number {
                    color: var(--secondary-text-color);
                }

                /* One line at any width: the steps, the status in a column as wide as the longest, and the time at the end. */
                .progress {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-height: 18px;
                    padding-inline-start: 25px;
                }

                /* Six segments that fill what the status and its time leave, or on a narrow card six dots. */
                .steps {
                    flex: 1000 1 100px;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 2px;
                    height: 8px;
                }

                .steps span {
                    flex: 1 1 0;
                    height: 4px;
                    border-radius: 2px;
                    background: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                    transition: background-color 0.6s ease-out;
                }

                .steps .done {
                    background: currentColor;
                }

                .dots .steps {
                    flex: none;
                    gap: 4px;
                }

                .dots .steps span {
                    flex: none;
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                }

                .latest {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    align-items: baseline;
                    justify-content: space-between;
                    gap: 8px;
                    font-size: 12px;
                    line-height: 16px;
                }

                /* Every status of the language in one cell, all but the package's own hidden, so the cell is as wide as the
                   longest and the statuses start together. It gives way only when nothing else can. */
                .status-cell {
                    flex: 0 1 auto;
                    min-width: 0;
                    display: inline-grid;
                }

                .status-cell > * {
                    grid-area: 1 / 1;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-weight: 600;
                }

                .status-cell > [aria-hidden] {
                    visibility: hidden;
                }

                /* The full time, or on a narrow card the short one. The other stays measurable, out of the way. */
                .when {
                    position: relative;
                    flex: none;
                    min-width: var(--pt-when, auto);
                    text-align: end;
                    color: var(--secondary-text-color);
                    font-variant-numeric: tabular-nums;
                    white-space: nowrap;
                }

                .when .short,
                .short-time .when .full {
                    position: absolute;
                    inset-inline-end: 0;
                    visibility: hidden;
                }

                .short-time .when .short {
                    position: static;
                    visibility: visible;
                }

                /* A line of the package: a 16 px icon in the column of the status icon, and the text beside it. */
                .line {
                    display: flex;
                    align-items: flex-start;
                    gap: 8px;
                    min-width: 0;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                .line > ha-icon {
                    --mdc-icon-size: 16px;
                    flex: none;
                    display: flex;
                    justify-content: center;
                    width: 20px;
                }

                .line .text {
                    flex: 1 1 auto;
                    min-width: 0;
                    color: var(--primary-text-color);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .wrap .line .text {
                    white-space: normal;
                    overflow-wrap: anywhere;
                }

                /* The code and its QR button sit at the end of the line, the code covered until it is asked for. */
                .pickup {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    margin-inline-start: auto;
                }

                .shelf {
                    white-space: nowrap;
                    color: var(--primary-text-color);
                }

                .code {
                    display: inline-flex;
                    align-items: center;
                    gap: 2px;
                    color: var(--primary-text-color);
                    font-variant-numeric: tabular-nums;
                    letter-spacing: 0.02em;
                    white-space: nowrap;
                }

                .code ha-icon {
                    --mdc-icon-size: 14px;
                    display: flex;
                }

                .code.covered {
                    color: var(--secondary-text-color);
                }

                .code.toggles {
                    cursor: pointer;
                }

                @media (hover: hover) {
                    .code.toggles:hover {
                        color: var(--primary-text-color);
                    }
                }

                .icon-button {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border: 0;
                    border-radius: 50%;
                    background: none;
                    color: var(--secondary-text-color);
                    cursor: pointer;
                    --mdc-icon-size: 20px;
                }

                .icon-button ha-icon {
                    display: flex;
                }

                /*
                 * The QR button stands 2 px out of the line's end and reaches over the lines around it, so the line keeps
                 * its 16 px. On a row that lights, its hover is the smaller disc on the stronger tint.
                 */
                .qr-button {
                    margin: -8px -2px -8px 0;
                    background-clip: content-box;
                    padding: 2px;
                }

                @media (hover: hover) {
                    .qr-button:hover {
                        color: var(--primary-text-color);
                        background-color: color-mix(in srgb, var(--primary-text-color) 24%, transparent);
                    }

                    .qr-close:hover {
                        color: var(--primary-text-color);
                        background-color: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
                    }
                }

                /* As high as its content, not the shared 480 px at most, so the code is whole on the screen to be scanned. */
                dialog.qr {
                    max-height: calc(100vh - 16px);
                    padding: 0;
                }

                .qr-content {
                    min-height: 0;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    padding: 12px 24px 24px 24px;
                }

                /* The number is centred over the code, with room left on both sides for the close button. */
                .qr-header {
                    position: relative;
                    align-self: stretch;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    min-height: 40px;
                    padding: 0 40px;
                    margin-bottom: 12px;
                }

                .qr-title {
                    font-size: 20px;
                    font-weight: 500;
                    text-align: center;
                    overflow-wrap: anywhere;
                }

                .qr-close {
                    position: absolute;
                    top: 0;
                    right: -12px;
                    width: 40px;
                    height: 40px;
                }

                /* White around the code whatever the theme, as scanners need it. */
                .qr-code {
                    display: block;
                    width: 248px;
                    max-width: 100%;
                    height: auto;
                    border-radius: 12px;
                }

                .qr-number {
                    margin-top: 16px;
                    font-size: 36px;
                    font-weight: 700;
                    font-variant-numeric: tabular-nums;
                    letter-spacing: 0.08em;
                    text-align: center;
                    overflow-wrap: anywhere;
                }

                .qr-detail {
                    margin-top: 4px;
                    font-size: 14px;
                    color: var(--secondary-text-color);
                    text-align: center;
                }

                /* The status colours the icon, the bar and the status text of a package. */
                .status-1 .state,
                .status-2 .state,
                .status-1 .progress,
                .status-2 .progress {
                    color: var(--info-color, #039be5);
                }

                .status-3 .state,
                .status-4 .state,
                .status-3 .progress,
                .status-4 .progress {
                    color: var(--state-icon-color, #44739e);
                }

                .status-5 .state,
                .status-5 .progress {
                    color: var(--success-color, #43a047);
                }

                .status-0 .state,
                .status-0 .progress {
                    color: var(--secondary-text-color);
                }

                .status-6 .state,
                .status-7 .state,
                .status-6 .progress,
                .status-7 .progress {
                    color: var(--error-color, #db4437);
                }

                @media (prefers-reduced-motion: reduce) {
                    .steps span {
                        transition: none;
                    }
                }
            `
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], PackageTrackerCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], PackageTrackerCard.prototype, "layout", 2);
__decorateClass([
  r5()
], PackageTrackerCard.prototype, "config", 2);
__decorateClass([
  r5()
], PackageTrackerCard.prototype, "revealed", 2);
__decorateClass([
  r5()
], PackageTrackerCard.prototype, "qr", 2);
__decorateClass([
  r5()
], PackageTrackerCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], PackageTrackerCard.prototype, "dots", 2);
__decorateClass([
  r5()
], PackageTrackerCard.prototype, "shortTime", 2);
__decorateClass([
  r5()
], PackageTrackerCard.prototype, "rowsFit", 2);
__decorateClass([
  r5()
], PackageTrackerCard.prototype, "overviewShort", 2);
__decorateClass([
  r5()
], PackageTrackerCard.prototype, "lineFit", 2);
PackageTrackerCard = __decorateClass([
  t3("package-tracker-card")
], PackageTrackerCard);
function activate(event, action) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    action();
  }
}
function placeOf(point) {
  if (!point) {
    return "";
  }
  const name = point.name ?? "";
  const city = point.city ?? "";
  return [name, city && city.toLowerCase() !== name.toLowerCase() ? city : ""].filter(Boolean).join(", ");
}
export {
  PackageTrackerCard
};
