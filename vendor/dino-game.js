
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/chrome_resources/assert.ts
  function assert(value, message) {
    if (value) {
      return;
    }
    throw new Error("Assertion failed" + (message ? `: ${message}` : ""));
  }

  // src/chrome_resources/load_time_data.ts
  var LoadTimeData = class {
    constructor() {
      __publicField(this, "data_", null);
    }
    /**
     * Sets the backing object.
     *
     * Note that there is no getter for |data_| to discourage abuse of the form:
     *
     *     var value = loadTimeData.data()['key'];
     */
    set data(value) {
      assert(!this.data_, "Re-setting data.");
      this.data_ = value;
    }
    /**
     * @param id An ID of a value that might exist.
     * @return True if |id| is a key in the dictionary.
     */
    valueExists(id) {
      assert(this.data_, "No data. Did you remember to include strings.js?");
      return id in this.data_;
    }
    /**
     * Fetches a value, expecting that it exists.
     * @param id The key that identifies the desired value.
     * @return The corresponding value.
     */
    getValue(id) {
      assert(this.data_, "No data. Did you remember to include strings.js?");
      const value = this.data_[id];
      assert(typeof value !== "undefined", "Could not find value for " + id);
      return value;
    }
    /**
     * As above, but also makes sure that the value is a string.
     * @param id The key that identifies the desired string.
     * @return The corresponding string value.
     */
    getString(id) {
      const value = this.getValue(id);
      assert(typeof value === "string", `[${value}] (${id}) is not a string`);
      return value;
    }
    /**
     * Returns a formatted localized string where $1 to $9 are replaced by the
     * second to the tenth argument.
     * @param id The ID of the string we want.
     * @param args The extra values to include in the formatted output.
     * @return The formatted string.
     */
    getStringF(id, ...args) {
      const value = this.getString(id);
      if (!value) {
        return "";
      }
      return this.substituteString(value, ...args);
    }
    /**
     * Returns a formatted localized string where $1 to $9 are replaced by the
     * second to the tenth argument. Any standalone $ signs must be escaped as
     * $$.
     * @param label The label to substitute through. This is not an resource ID.
     * @param args The extra values to include in the formatted output.
     * @return The formatted string.
     */
    substituteString(label, ...args) {
      return label.replace(/\$(.|$|\n)/g, function(m2) {
        assert(m2.match(/\$[$1-9]/), "Unescaped $ found in localized string.");
        if (m2 === "$$") {
          return "$";
        }
        const substitute = args[Number(m2[1]) - 1];
        if (substitute === void 0 || substitute === null) {
          return "";
        }
        return substitute.toString();
      });
    }
    /**
     * Returns a formatted string where $1 to $9 are replaced by the second to
     * tenth argument, split apart into a list of pieces describing how the
     * substitution was performed. Any standalone $ signs must be escaped as $$.
     * @param label A localized string to substitute through.
     *     This is not an resource ID.
     * @param args The extra values to include in the formatted output.
     * @return The formatted string pieces.
     */
    getSubstitutedStringPieces(label, ...args) {
      const pieces = (label.match(/(\$[1-9])|(([^$]|\$([^1-9]|$))+)/g) || []).map(function(p3) {
        if (!p3.match(/^\$[1-9]$/)) {
          assert(
            (p3.match(/\$/g) || []).length % 2 === 0,
            "Unescaped $ found in localized string."
          );
          return { value: p3.replace(/\$\$/g, "$"), arg: null };
        }
        const substitute = args[Number(p3[1]) - 1];
        if (substitute === void 0 || substitute === null) {
          return { value: "", arg: p3 };
        }
        return { value: substitute.toString(), arg: p3 };
      });
      return pieces;
    }
    /**
     * As above, but also makes sure that the value is a boolean.
     * @param id The key that identifies the desired boolean.
     * @return The corresponding boolean value.
     */
    getBoolean(id) {
      const value = this.getValue(id);
      assert(typeof value === "boolean", `[${value}] (${id}) is not a boolean`);
      return value;
    }
    /**
     * As above, but also makes sure that the value is an integer.
     * @param id The key that identifies the desired number.
     * @return The corresponding number value.
     */
    getInteger(id) {
      const value = this.getValue(id);
      assert(typeof value === "number", `[${value}] (${id}) is not a number`);
      assert(value === Math.floor(value), "Number isn't integer: " + value);
      return value;
    }
    /**
     * Override values in loadTimeData with the values found in |replacements|.
     * @param replacements The dictionary object of keys to replace.
     */
    overrideValues(replacements) {
      assert(
        typeof replacements === "object",
        "Replacements must be a dictionary object."
      );
      assert(this.data_, "Data must exist before being overridden");
      for (const key in replacements) {
        this.data_[key] = replacements[key];
      }
    }
    /**
     * Reset loadTimeData's data. Should only be used in tests.
     * @param newData The data to restore to, when null restores to unset state.
     */
    resetForTesting(newData = null) {
      this.data_ = newData;
    }
    /**
     * @return Whether loadTimeData.data has been set.
     */
    isInitialized() {
      return this.data_ !== null;
    }
  };
  var loadTimeData = new LoadTimeData();

  // src/chrome_resources/util.ts
  function getRequiredElement(id) {
    const el = document.querySelector(`#${id}`);
    assert(el);
    assert(el instanceof HTMLElement);
    return el;
  }

  // node_modules/@lit/reactive-element/css-tag.js
  var t = globalThis;
  var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
  var s = /* @__PURE__ */ Symbol();
  var o = /* @__PURE__ */ new WeakMap();
  var n = class {
    constructor(t3, e4, o5) {
      if (this._$cssResult$ = true, o5 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
      this.cssText = t3, this.t = e4;
    }
    get styleSheet() {
      let t3 = this.o;
      const s4 = this.t;
      if (e && void 0 === t3) {
        const e4 = void 0 !== s4 && 1 === s4.length;
        e4 && (t3 = o.get(s4)), void 0 === t3 && ((this.o = t3 = new CSSStyleSheet()).replaceSync(this.cssText), e4 && o.set(s4, t3));
      }
      return t3;
    }
    toString() {
      return this.cssText;
    }
  };
  var r = (t3) => new n("string" == typeof t3 ? t3 : t3 + "", void 0, s);
  var S = (s4, o5) => {
    if (e) s4.adoptedStyleSheets = o5.map((t3) => t3 instanceof CSSStyleSheet ? t3 : t3.styleSheet);
    else for (const e4 of o5) {
      const o6 = document.createElement("style"), n4 = t.litNonce;
      void 0 !== n4 && o6.setAttribute("nonce", n4), o6.textContent = e4.cssText, s4.appendChild(o6);
    }
  };
  var c = e ? (t3) => t3 : (t3) => t3 instanceof CSSStyleSheet ? ((t4) => {
    let e4 = "";
    for (const s4 of t4.cssRules) e4 += s4.cssText;
    return r(e4);
  })(t3) : t3;

  // node_modules/@lit/reactive-element/reactive-element.js
  var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
  var a = globalThis;
  var c2 = a.trustedTypes;
  var l = c2 ? c2.emptyScript : "";
  var p = a.reactiveElementPolyfillSupport;
  var d = (t3, s4) => t3;
  var u = { toAttribute(t3, s4) {
    switch (s4) {
      case Boolean:
        t3 = t3 ? l : null;
        break;
      case Object:
      case Array:
        t3 = null == t3 ? t3 : JSON.stringify(t3);
    }
    return t3;
  }, fromAttribute(t3, s4) {
    let i5 = t3;
    switch (s4) {
      case Boolean:
        i5 = null !== t3;
        break;
      case Number:
        i5 = null === t3 ? null : Number(t3);
        break;
      case Object:
      case Array:
        try {
          i5 = JSON.parse(t3);
        } catch (t4) {
          i5 = null;
        }
    }
    return i5;
  } };
  var f = (t3, s4) => !i2(t3, s4);
  var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
  Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
  var y = class extends HTMLElement {
    static addInitializer(t3) {
      this._$Ei(), (this.l ?? (this.l = [])).push(t3);
    }
    static get observedAttributes() {
      return this.finalize(), this._$Eh && [...this._$Eh.keys()];
    }
    static createProperty(t3, s4 = b) {
      if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t3) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t3, s4), !s4.noAccessor) {
        const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t3, i5, s4);
        void 0 !== h3 && e2(this.prototype, t3, h3);
      }
    }
    static getPropertyDescriptor(t3, s4, i5) {
      const { get: e4, set: r4 } = h(this.prototype, t3) ?? { get() {
        return this[s4];
      }, set(t4) {
        this[s4] = t4;
      } };
      return { get: e4, set(s5) {
        const h3 = e4?.call(this);
        r4?.call(this, s5), this.requestUpdate(t3, h3, i5);
      }, configurable: true, enumerable: true };
    }
    static getPropertyOptions(t3) {
      return this.elementProperties.get(t3) ?? b;
    }
    static _$Ei() {
      if (this.hasOwnProperty(d("elementProperties"))) return;
      const t3 = n2(this);
      t3.finalize(), void 0 !== t3.l && (this.l = [...t3.l]), this.elementProperties = new Map(t3.elementProperties);
    }
    static finalize() {
      if (this.hasOwnProperty(d("finalized"))) return;
      if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
        const t4 = this.properties, s4 = [...r2(t4), ...o2(t4)];
        for (const i5 of s4) this.createProperty(i5, t4[i5]);
      }
      const t3 = this[Symbol.metadata];
      if (null !== t3) {
        const s4 = litPropertyMetadata.get(t3);
        if (void 0 !== s4) for (const [t4, i5] of s4) this.elementProperties.set(t4, i5);
      }
      this._$Eh = /* @__PURE__ */ new Map();
      for (const [t4, s4] of this.elementProperties) {
        const i5 = this._$Eu(t4, s4);
        void 0 !== i5 && this._$Eh.set(i5, t4);
      }
      this.elementStyles = this.finalizeStyles(this.styles);
    }
    static finalizeStyles(s4) {
      const i5 = [];
      if (Array.isArray(s4)) {
        const e4 = new Set(s4.flat(1 / 0).reverse());
        for (const s5 of e4) i5.unshift(c(s5));
      } else void 0 !== s4 && i5.push(c(s4));
      return i5;
    }
    static _$Eu(t3, s4) {
      const i5 = s4.attribute;
      return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t3 ? t3.toLowerCase() : void 0;
    }
    constructor() {
      super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
    }
    _$Ev() {
      this._$ES = new Promise((t3) => this.enableUpdating = t3), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t3) => t3(this));
    }
    addController(t3) {
      (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t3), void 0 !== this.renderRoot && this.isConnected && t3.hostConnected?.();
    }
    removeController(t3) {
      this._$EO?.delete(t3);
    }
    _$E_() {
      const t3 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
      for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t3.set(i5, this[i5]), delete this[i5]);
      t3.size > 0 && (this._$Ep = t3);
    }
    createRenderRoot() {
      const t3 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
      return S(t3, this.constructor.elementStyles), t3;
    }
    connectedCallback() {
      this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t3) => t3.hostConnected?.());
    }
    enableUpdating(t3) {
    }
    disconnectedCallback() {
      this._$EO?.forEach((t3) => t3.hostDisconnected?.());
    }
    attributeChangedCallback(t3, s4, i5) {
      this._$AK(t3, i5);
    }
    _$ET(t3, s4) {
      const i5 = this.constructor.elementProperties.get(t3), e4 = this.constructor._$Eu(t3, i5);
      if (void 0 !== e4 && true === i5.reflect) {
        const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
        this._$Em = t3, null == h3 ? this.removeAttribute(e4) : this.setAttribute(e4, h3), this._$Em = null;
      }
    }
    _$AK(t3, s4) {
      const i5 = this.constructor, e4 = i5._$Eh.get(t3);
      if (void 0 !== e4 && this._$Em !== e4) {
        const t4 = i5.getPropertyOptions(e4), h3 = "function" == typeof t4.converter ? { fromAttribute: t4.converter } : void 0 !== t4.converter?.fromAttribute ? t4.converter : u;
        this._$Em = e4;
        const r4 = h3.fromAttribute(s4, t4.type);
        this[e4] = r4 ?? this._$Ej?.get(e4) ?? r4, this._$Em = null;
      }
    }
    requestUpdate(t3, s4, i5, e4 = false, h3) {
      if (void 0 !== t3) {
        const r4 = this.constructor;
        if (false === e4 && (h3 = this[t3]), i5 ?? (i5 = r4.getPropertyOptions(t3)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t3) && !this.hasAttribute(r4._$Eu(t3, i5)))) return;
        this.C(t3, s4, i5);
      }
      false === this.isUpdatePending && (this._$ES = this._$EP());
    }
    C(t3, s4, { useDefault: i5, reflect: e4, wrapped: h3 }, r4) {
      i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t3) && (this._$Ej.set(t3, r4 ?? s4 ?? this[t3]), true !== h3 || void 0 !== r4) || (this._$AL.has(t3) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t3, s4)), true === e4 && this._$Em !== t3 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t3));
    }
    async _$EP() {
      this.isUpdatePending = true;
      try {
        await this._$ES;
      } catch (t4) {
        Promise.reject(t4);
      }
      const t3 = this.scheduleUpdate();
      return null != t3 && await t3, !this.isUpdatePending;
    }
    scheduleUpdate() {
      return this.performUpdate();
    }
    performUpdate() {
      if (!this.isUpdatePending) return;
      if (!this.hasUpdated) {
        if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
          for (const [t5, s5] of this._$Ep) this[t5] = s5;
          this._$Ep = void 0;
        }
        const t4 = this.constructor.elementProperties;
        if (t4.size > 0) for (const [s5, i5] of t4) {
          const { wrapped: t5 } = i5, e4 = this[s5];
          true !== t5 || this._$AL.has(s5) || void 0 === e4 || this.C(s5, void 0, i5, e4);
        }
      }
      let t3 = false;
      const s4 = this._$AL;
      try {
        t3 = this.shouldUpdate(s4), t3 ? (this.willUpdate(s4), this._$EO?.forEach((t4) => t4.hostUpdate?.()), this.update(s4)) : this._$EM();
      } catch (s5) {
        throw t3 = false, this._$EM(), s5;
      }
      t3 && this._$AE(s4);
    }
    willUpdate(t3) {
    }
    _$AE(t3) {
      this._$EO?.forEach((t4) => t4.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t3)), this.updated(t3);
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
    shouldUpdate(t3) {
      return true;
    }
    update(t3) {
      this._$Eq && (this._$Eq = this._$Eq.forEach((t4) => this._$ET(t4, this[t4]))), this._$EM();
    }
    updated(t3) {
    }
    firstUpdated(t3) {
    }
  };
  y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

  // node_modules/lit-html/lit-html.js
  var t2 = globalThis;
  var i3 = (t3) => t3;
  var s2 = t2.trustedTypes;
  var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t3) => t3 }) : void 0;
  var h2 = "$lit$";
  var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
  var n3 = "?" + o3;
  var r3 = `<${n3}>`;
  var l2 = document;
  var c3 = () => l2.createComment("");
  var a2 = (t3) => null === t3 || "object" != typeof t3 && "function" != typeof t3;
  var u2 = Array.isArray;
  var d2 = (t3) => u2(t3) || "function" == typeof t3?.[Symbol.iterator];
  var f2 = "[ 	\n\f\r]";
  var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
  var _ = /-->/g;
  var m = />/g;
  var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
  var g = /'/g;
  var $ = /"/g;
  var y2 = /^(?:script|style|textarea|title)$/i;
  var x = (t3) => (i5, ...s4) => ({ _$litType$: t3, strings: i5, values: s4 });
  var b2 = x(1);
  var w = x(2);
  var T = x(3);
  var E = /* @__PURE__ */ Symbol.for("lit-noChange");
  var A = /* @__PURE__ */ Symbol.for("lit-nothing");
  var C = /* @__PURE__ */ new WeakMap();
  var P = l2.createTreeWalker(l2, 129);
  function V(t3, i5) {
    if (!u2(t3) || !t3.hasOwnProperty("raw")) throw Error("invalid template strings array");
    return void 0 !== e3 ? e3.createHTML(i5) : i5;
  }
  var N = (t3, i5) => {
    const s4 = t3.length - 1, e4 = [];
    let n4, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
    for (let i6 = 0; i6 < s4; i6++) {
      const s5 = t3[i6];
      let a3, u3, d3 = -1, f3 = 0;
      for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n4 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n4 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n4 = void 0);
      const x2 = c4 === p2 && t3[i6 + 1].startsWith("/>") ? " " : "";
      l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e4.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
    }
    return [V(t3, l3 + (t3[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e4];
  };
  var S2 = class _S {
    constructor({ strings: t3, _$litType$: i5 }, e4) {
      let r4;
      this.parts = [];
      let l3 = 0, a3 = 0;
      const u3 = t3.length - 1, d3 = this.parts, [f3, v2] = N(t3, i5);
      if (this.el = _S.createElement(f3, e4), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
        const t4 = this.el.content.firstChild;
        t4.replaceWith(...t4.childNodes);
      }
      for (; null !== (r4 = P.nextNode()) && d3.length < u3; ) {
        if (1 === r4.nodeType) {
          if (r4.hasAttributes()) for (const t4 of r4.getAttributeNames()) if (t4.endsWith(h2)) {
            const i6 = v2[a3++], s4 = r4.getAttribute(t4).split(o3), e5 = /([.?@])?(.*)/.exec(i6);
            d3.push({ type: 1, index: l3, name: e5[2], strings: s4, ctor: "." === e5[1] ? I : "?" === e5[1] ? L : "@" === e5[1] ? z : H }), r4.removeAttribute(t4);
          } else t4.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r4.removeAttribute(t4));
          if (y2.test(r4.tagName)) {
            const t4 = r4.textContent.split(o3), i6 = t4.length - 1;
            if (i6 > 0) {
              r4.textContent = s2 ? s2.emptyScript : "";
              for (let s4 = 0; s4 < i6; s4++) r4.append(t4[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
              r4.append(t4[i6], c3());
            }
          }
        } else if (8 === r4.nodeType) if (r4.data === n3) d3.push({ type: 2, index: l3 });
        else {
          let t4 = -1;
          for (; -1 !== (t4 = r4.data.indexOf(o3, t4 + 1)); ) d3.push({ type: 7, index: l3 }), t4 += o3.length - 1;
        }
        l3++;
      }
    }
    static createElement(t3, i5) {
      const s4 = l2.createElement("template");
      return s4.innerHTML = t3, s4;
    }
  };
  function M(t3, i5, s4 = t3, e4) {
    if (i5 === E) return i5;
    let h3 = void 0 !== e4 ? s4._$Co?.[e4] : s4._$Cl;
    const o5 = a2(i5) ? void 0 : i5._$litDirective$;
    return h3?.constructor !== o5 && (h3?._$AO?.(false), void 0 === o5 ? h3 = void 0 : (h3 = new o5(t3), h3._$AT(t3, s4, e4)), void 0 !== e4 ? (s4._$Co ?? (s4._$Co = []))[e4] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t3, h3._$AS(t3, i5.values), h3, e4)), i5;
  }
  var R = class {
    constructor(t3, i5) {
      this._$AV = [], this._$AN = void 0, this._$AD = t3, this._$AM = i5;
    }
    get parentNode() {
      return this._$AM.parentNode;
    }
    get _$AU() {
      return this._$AM._$AU;
    }
    u(t3) {
      const { el: { content: i5 }, parts: s4 } = this._$AD, e4 = (t3?.creationScope ?? l2).importNode(i5, true);
      P.currentNode = e4;
      let h3 = P.nextNode(), o5 = 0, n4 = 0, r4 = s4[0];
      for (; void 0 !== r4; ) {
        if (o5 === r4.index) {
          let i6;
          2 === r4.type ? i6 = new k(h3, h3.nextSibling, this, t3) : 1 === r4.type ? i6 = new r4.ctor(h3, r4.name, r4.strings, this, t3) : 6 === r4.type && (i6 = new Z(h3, this, t3)), this._$AV.push(i6), r4 = s4[++n4];
        }
        o5 !== r4?.index && (h3 = P.nextNode(), o5++);
      }
      return P.currentNode = l2, e4;
    }
    p(t3) {
      let i5 = 0;
      for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t3, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t3[i5])), i5++;
    }
  };
  var k = class _k {
    get _$AU() {
      return this._$AM?._$AU ?? this._$Cv;
    }
    constructor(t3, i5, s4, e4) {
      this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t3, this._$AB = i5, this._$AM = s4, this.options = e4, this._$Cv = e4?.isConnected ?? true;
    }
    get parentNode() {
      let t3 = this._$AA.parentNode;
      const i5 = this._$AM;
      return void 0 !== i5 && 11 === t3?.nodeType && (t3 = i5.parentNode), t3;
    }
    get startNode() {
      return this._$AA;
    }
    get endNode() {
      return this._$AB;
    }
    _$AI(t3, i5 = this) {
      t3 = M(this, t3, i5), a2(t3) ? t3 === A || null == t3 || "" === t3 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t3 !== this._$AH && t3 !== E && this._(t3) : void 0 !== t3._$litType$ ? this.$(t3) : void 0 !== t3.nodeType ? this.T(t3) : d2(t3) ? this.k(t3) : this._(t3);
    }
    O(t3) {
      return this._$AA.parentNode.insertBefore(t3, this._$AB);
    }
    T(t3) {
      this._$AH !== t3 && (this._$AR(), this._$AH = this.O(t3));
    }
    _(t3) {
      this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t3 : this.T(l2.createTextNode(t3)), this._$AH = t3;
    }
    $(t3) {
      const { values: i5, _$litType$: s4 } = t3, e4 = "number" == typeof s4 ? this._$AC(t3) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
      if (this._$AH?._$AD === e4) this._$AH.p(i5);
      else {
        const t4 = new R(e4, this), s5 = t4.u(this.options);
        t4.p(i5), this.T(s5), this._$AH = t4;
      }
    }
    _$AC(t3) {
      let i5 = C.get(t3.strings);
      return void 0 === i5 && C.set(t3.strings, i5 = new S2(t3)), i5;
    }
    k(t3) {
      u2(this._$AH) || (this._$AH = [], this._$AR());
      const i5 = this._$AH;
      let s4, e4 = 0;
      for (const h3 of t3) e4 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e4], s4._$AI(h3), e4++;
      e4 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e4), i5.length = e4);
    }
    _$AR(t3 = this._$AA.nextSibling, s4) {
      for (this._$AP?.(false, true, s4); t3 !== this._$AB; ) {
        const s5 = i3(t3).nextSibling;
        i3(t3).remove(), t3 = s5;
      }
    }
    setConnected(t3) {
      void 0 === this._$AM && (this._$Cv = t3, this._$AP?.(t3));
    }
  };
  var H = class {
    get tagName() {
      return this.element.tagName;
    }
    get _$AU() {
      return this._$AM._$AU;
    }
    constructor(t3, i5, s4, e4, h3) {
      this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t3, this.name = i5, this._$AM = e4, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
    }
    _$AI(t3, i5 = this, s4, e4) {
      const h3 = this.strings;
      let o5 = false;
      if (void 0 === h3) t3 = M(this, t3, i5, 0), o5 = !a2(t3) || t3 !== this._$AH && t3 !== E, o5 && (this._$AH = t3);
      else {
        const e5 = t3;
        let n4, r4;
        for (t3 = h3[0], n4 = 0; n4 < h3.length - 1; n4++) r4 = M(this, e5[s4 + n4], i5, n4), r4 === E && (r4 = this._$AH[n4]), o5 || (o5 = !a2(r4) || r4 !== this._$AH[n4]), r4 === A ? t3 = A : t3 !== A && (t3 += (r4 ?? "") + h3[n4 + 1]), this._$AH[n4] = r4;
      }
      o5 && !e4 && this.j(t3);
    }
    j(t3) {
      t3 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t3 ?? "");
    }
  };
  var I = class extends H {
    constructor() {
      super(...arguments), this.type = 3;
    }
    j(t3) {
      this.element[this.name] = t3 === A ? void 0 : t3;
    }
  };
  var L = class extends H {
    constructor() {
      super(...arguments), this.type = 4;
    }
    j(t3) {
      this.element.toggleAttribute(this.name, !!t3 && t3 !== A);
    }
  };
  var z = class extends H {
    constructor(t3, i5, s4, e4, h3) {
      super(t3, i5, s4, e4, h3), this.type = 5;
    }
    _$AI(t3, i5 = this) {
      if ((t3 = M(this, t3, i5, 0) ?? A) === E) return;
      const s4 = this._$AH, e4 = t3 === A && s4 !== A || t3.capture !== s4.capture || t3.once !== s4.once || t3.passive !== s4.passive, h3 = t3 !== A && (s4 === A || e4);
      e4 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t3), this._$AH = t3;
    }
    handleEvent(t3) {
      "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t3) : this._$AH.handleEvent(t3);
    }
  };
  var Z = class {
    constructor(t3, i5, s4) {
      this.element = t3, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
    }
    get _$AU() {
      return this._$AM._$AU;
    }
    _$AI(t3) {
      M(this, t3);
    }
  };
  var B = t2.litHtmlPolyfillSupport;
  B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
  var D = (t3, i5, s4) => {
    const e4 = s4?.renderBefore ?? i5;
    let h3 = e4._$litPart$;
    if (void 0 === h3) {
      const t4 = s4?.renderBefore ?? null;
      e4._$litPart$ = h3 = new k(i5.insertBefore(c3(), t4), t4, void 0, s4 ?? {});
    }
    return h3._$AI(t3), h3;
  };

  // node_modules/lit-element/lit-element.js
  var s3 = globalThis;
  var i4 = class extends y {
    constructor() {
      super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
    }
    createRenderRoot() {
      var _a;
      const t3 = super.createRenderRoot();
      return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t3.firstChild), t3;
    }
    update(t3) {
      const r4 = this.render();
      this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t3), this._$Do = D(r4, this.renderRoot, this.renderOptions);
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

  // src/constants.ts
  var HIDDEN_CLASS = "hidden";

  // src/dino_game/constants.ts
  var IS_IOS = /CriOS/.test(window.navigator.userAgent);
  var IS_HIDPI = window.devicePixelRatio > 1;
  var IS_MOBILE = /Android/.test(window.navigator.userAgent) || IS_IOS;
  var IS_RTL = document.documentElement.dir === "rtl";
  var FPS = 60;
  var DEFAULT_DIMENSIONS = {
    width: 600,
    height: 150
  };

  // src/dino_game/utils.ts
  function getRandomNum(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function getTimeStamp() {
    return IS_IOS ? (/* @__PURE__ */ new Date()).getTime() : performance.now();
  }

  // src/dino_game/distance_meter.ts
  var DistanceMeter = class {
    /**
     * Handles displaying the distance meter.
     */
    constructor(canvas, spritePos, canvasWidth, imageSpriteProvider) {
      __publicField(this, "achievement", false);
      __publicField(this, "canvas");
      __publicField(this, "canvasCtx");
      __publicField(this, "image");
      __publicField(this, "spritePos");
      __publicField(this, "x", 0);
      __publicField(this, "y", 5);
      __publicField(this, "maxScore", 0);
      __publicField(this, "highScore", "0");
      __publicField(this, "digits", []);
      __publicField(this, "defaultString", "");
      __publicField(this, "flashTimer", 0);
      __publicField(this, "flashIterations", 0);
      __publicField(this, "flashingRafId", null);
      __publicField(this, "highScoreBounds", null);
      __publicField(this, "highScoreFlashing", false);
      __publicField(this, "maxScoreUnits", 5 /* MAX_DISTANCE_UNITS */);
      __publicField(this, "canvasWidth");
      __publicField(this, "frameTimeStamp");
      this.canvas = canvas;
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.image = imageSpriteProvider.getRunnerImageSprite();
      this.spritePos = spritePos;
      this.canvasWidth = canvasWidth;
      this.init(canvasWidth);
    }
    /**
     * Initialise the distance meter to '00000'.
     * @param width Canvas width in px.
     */
    init(width) {
      let maxDistanceStr = "";
      this.calcXpos(width);
      this.maxScore = this.maxScoreUnits;
      for (let i5 = 0; i5 < this.maxScoreUnits; i5++) {
        this.draw(i5, 0);
        this.defaultString += "0";
        maxDistanceStr += "9";
      }
      this.maxScore = parseInt(maxDistanceStr, 10);
    }
    /**
     * Calculate the xPos in the canvas.
     */
    calcXpos(canvasWidth) {
      this.x = canvasWidth - 11 /* DEST_WIDTH */ * (this.maxScoreUnits + 1);
    }
    /**
     * Draw a digit to canvas.
     * @param digitPos Position of the digit.
     * @param value Digit value 0-9.
     * @param highScore Whether drawing the high score.
     */
    draw(digitPos, value, highScore) {
      let sourceWidth = 10 /* WIDTH */;
      let sourceHeight = 13 /* HEIGHT */;
      let sourceX = 10 /* WIDTH */ * value;
      let sourceY = 0;
      const targetX = digitPos * 11 /* DEST_WIDTH */;
      const targetY = this.y;
      const targetWidth = 10 /* WIDTH */;
      const targetHeight = 13 /* HEIGHT */;
      if (IS_HIDPI) {
        sourceWidth *= 2;
        sourceHeight *= 2;
        sourceX *= 2;
      }
      sourceX += this.spritePos.x;
      sourceY += this.spritePos.y;
      this.canvasCtx.save();
      if (IS_RTL) {
        const translateX = highScore ? this.canvasWidth - 10 /* WIDTH */ * (this.maxScoreUnits + 3) : this.canvasWidth - 10 /* WIDTH */;
        this.canvasCtx.translate(translateX, this.y);
        this.canvasCtx.scale(-1, 1);
      } else {
        const highScoreX = this.x - this.maxScoreUnits * 2 * 10 /* WIDTH */;
        this.canvasCtx.translate(highScore ? highScoreX : this.x, this.y);
      }
      this.canvasCtx.drawImage(
        this.image,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        targetX,
        targetY,
        targetWidth,
        targetHeight
      );
      this.canvasCtx.restore();
    }
    /**
     * Covert pixel distance to a 'real' distance.
     * @param distance Pixel distance ran.
     * @return The 'real' distance ran.
     */
    getActualDistance(distance) {
      return distance ? Math.round(distance * 0.025 /* COEFFICIENT */) : 0;
    }
    /**
     * Update the distance meter.
     * @return Whether the achievement sound fx should be played.
     */
    update(deltaTime, distance) {
      let paint = true;
      let playSound = false;
      if (!this.achievement) {
        distance = this.getActualDistance(distance);
        if (distance > this.maxScore && this.maxScoreUnits === 5 /* MAX_DISTANCE_UNITS */) {
          this.maxScoreUnits++;
          this.maxScore = parseInt(this.maxScore + "9", 10);
        }
        if (distance > 0) {
          if (distance % 100 /* ACHIEVEMENT_DISTANCE */ === 0) {
            this.achievement = true;
            this.flashTimer = 0;
            playSound = true;
          }
          const distanceStr = (this.defaultString + distance).substr(-this.maxScoreUnits);
          this.digits = distanceStr.split("");
        } else {
          this.digits = this.defaultString.split("");
        }
      } else {
        if (this.flashIterations <= 3 /* FLASH_ITERATIONS */) {
          this.flashTimer += deltaTime;
          if (this.flashTimer < 250 /* FLASH_DURATION */) {
            paint = false;
          } else if (this.flashTimer > 250 /* FLASH_DURATION */ * 2) {
            this.flashTimer = 0;
            this.flashIterations++;
          }
        } else {
          this.achievement = false;
          this.flashIterations = 0;
          this.flashTimer = 0;
        }
      }
      if (paint) {
        for (let i5 = this.digits.length - 1; i5 >= 0; i5--) {
          this.draw(i5, parseInt(this.digits[i5], 10));
        }
      }
      this.drawHighScore();
      return playSound;
    }
    /**
     * Draw the high score.
     */
    drawHighScore() {
      if (this.highScore.length > 0) {
        this.canvasCtx.save();
        this.canvasCtx.globalAlpha = 0.8;
        for (let i5 = this.highScore.length - 1; i5 >= 0; i5--) {
          const characterToDraw = this.highScore[i5];
          let characterSpritePosition = parseInt(characterToDraw, 10);
          if (isNaN(characterSpritePosition)) {
            switch (characterToDraw) {
              case "H":
                characterSpritePosition = 10;
                break;
              case "I":
                characterSpritePosition = 11;
                break;
              // Any other character is ignored.
              default:
                continue;
            }
          }
          this.draw(i5, characterSpritePosition, true);
        }
        this.canvasCtx.restore();
      }
    }
    /**
     * Set the highscore as a string.
     * @param distance Distance ran in pixels.
     */
    setHighScore(distance) {
      distance = this.getActualDistance(distance);
      const highScoreStr = (this.defaultString + distance).substr(-this.maxScoreUnits);
      this.highScore = "HI " + highScoreStr;
    }
    /**
     * Whether a clicked is in the high score area.
     * @return Whether the click was in the high score bounds.
     */
    hasClickedOnHighScore(e4) {
      let x2 = 0;
      let y3 = 0;
      if (e4 instanceof TouchEvent) {
        const canvasBounds = this.canvas.getBoundingClientRect();
        x2 = e4.touches[0].clientX - canvasBounds.left;
        y3 = e4.touches[0].clientY - canvasBounds.top;
      } else if (e4 instanceof MouseEvent) {
        x2 = e4.offsetX;
        y3 = e4.offsetY;
      }
      this.highScoreBounds = this.getHighScoreBounds();
      return x2 >= this.highScoreBounds.x && x2 <= this.highScoreBounds.x + this.highScoreBounds.width && y3 >= this.highScoreBounds.y && y3 <= this.highScoreBounds.y + this.highScoreBounds.height;
    }
    /**
     * Get the bounding box for the high score.
     */
    getHighScoreBounds() {
      return {
        x: this.x - this.maxScoreUnits * 2 * 10 /* WIDTH */ - 4 /* HIGH_SCORE_HIT_AREA_PADDING */,
        y: this.y,
        width: 10 /* WIDTH */ * (this.highScore.length + 1) + 4 /* HIGH_SCORE_HIT_AREA_PADDING */,
        height: 13 /* HEIGHT */ + 4 /* HIGH_SCORE_HIT_AREA_PADDING */ * 2
      };
    }
    /**
     * Animate flashing the high score to indicate ready for resetting.
     * The flashing stops following distanceMeterConfig.FLASH_ITERATIONS x 2
     * flashes.
     */
    flashHighScore() {
      const now = getTimeStamp();
      const deltaTime = now - (this.frameTimeStamp || now);
      let paint = true;
      this.frameTimeStamp = now;
      if (this.flashIterations > 3 /* FLASH_ITERATIONS */ * 2) {
        this.cancelHighScoreFlashing();
        return;
      }
      this.flashTimer += deltaTime;
      if (this.flashTimer < 250 /* FLASH_DURATION */) {
        paint = false;
      } else if (this.flashTimer > 250 /* FLASH_DURATION */ * 2) {
        this.flashTimer = 0;
        this.flashIterations++;
      }
      if (paint) {
        this.drawHighScore();
      } else {
        this.clearHighScoreBounds();
      }
      this.flashingRafId = requestAnimationFrame(this.flashHighScore.bind(this));
    }
    /**
     * Draw empty rectangle over high score.
     */
    clearHighScoreBounds() {
      assert(this.highScoreBounds);
      this.canvasCtx.save();
      this.canvasCtx.fillStyle = "#fff";
      this.canvasCtx.rect(
        this.highScoreBounds.x,
        this.highScoreBounds.y,
        this.highScoreBounds.width,
        this.highScoreBounds.height
      );
      this.canvasCtx.fill();
      this.canvasCtx.restore();
    }
    /**
     * Starts the flashing of the high score.
     */
    startHighScoreFlashing() {
      this.highScoreFlashing = true;
      this.flashHighScore();
    }
    /**
     * Whether high score is flashing.
     */
    isHighScoreFlashing() {
      return this.highScoreFlashing;
    }
    /**
     * Stop flashing the high score.
     */
    cancelHighScoreFlashing() {
      if (this.flashingRafId) {
        cancelAnimationFrame(this.flashingRafId);
      }
      this.flashIterations = 0;
      this.flashTimer = 0;
      this.highScoreFlashing = false;
      this.clearHighScoreBounds();
      this.drawHighScore();
    }
    /**
     * Clear the high score.
     */
    resetHighScore() {
      this.setHighScore(0);
      this.cancelHighScoreFlashing();
    }
    /**
     * Reset the distance meter back to '00000'.
     */
    reset() {
      this.update(0, 0);
      this.achievement = false;
    }
  };

  // src/dino_game/offline_sprite_definitions.ts
  var GAME_TYPE = [];
  var CollisionBox = class {
    constructor(x2, y3, width, height) {
      __publicField(this, "x");
      __publicField(this, "y");
      __publicField(this, "width");
      __publicField(this, "height");
      this.x = x2;
      this.y = y3;
      this.width = width;
      this.height = height;
    }
  };
  var spriteDefinitionByType = {
    original: {
      ldpi: {
        backgroundEl: { x: 86, y: 2 },
        cactusLarge: { x: 332, y: 2 },
        cactusSmall: { x: 228, y: 2 },
        obstacle2: { x: 332, y: 2 },
        obstacle: { x: 228, y: 2 },
        cloud: { x: 86, y: 2 },
        horizon: { x: 2, y: 54 },
        moon: { x: 484, y: 2 },
        pterodactyl: { x: 134, y: 2 },
        restart: { x: 2, y: 68 },
        textSprite: { x: 655, y: 2 },
        tRex: { x: 848, y: 2 },
        star: { x: 645, y: 2 },
        collectable: { x: 0, y: 0 },
        altGameEnd: { x: 32, y: 0 }
      },
      hdpi: {
        backgroundEl: { x: 166, y: 2 },
        cactusLarge: { x: 652, y: 2 },
        cactusSmall: { x: 446, y: 2 },
        obstacle2: { x: 652, y: 2 },
        obstacle: { x: 446, y: 2 },
        cloud: { x: 166, y: 2 },
        horizon: { x: 2, y: 104 },
        moon: { x: 954, y: 2 },
        pterodactyl: { x: 260, y: 2 },
        restart: { x: 2, y: 130 },
        textSprite: { x: 1294, y: 2 },
        tRex: { x: 1678, y: 2 },
        star: { x: 1276, y: 2 },
        collectable: { x: 0, y: 0 },
        altGameEnd: { x: 64, y: 0 }
      },
      maxGapCoefficient: 1.5,
      maxObstacleLength: 3,
      hasClouds: true,
      bottomPad: 10,
      obstacles: [
        {
          type: "cactusSmall",
          width: 17,
          height: 35,
          yPos: 105,
          multipleSpeed: 4,
          minGap: 120,
          minSpeed: 0,
          collisionBoxes: [
            { x: 0, y: 7, width: 5, height: 27 },
            { x: 4, y: 0, width: 6, height: 34 },
            { x: 10, y: 4, width: 7, height: 14 }
          ]
        },
        {
          type: "cactusLarge",
          width: 25,
          height: 50,
          yPos: 90,
          multipleSpeed: 7,
          minGap: 120,
          minSpeed: 0,
          collisionBoxes: [
            { x: 0, y: 12, width: 7, height: 38 },
            { x: 8, y: 0, width: 7, height: 49 },
            { x: 13, y: 10, width: 10, height: 38 }
          ]
        },
        {
          type: "pterodactyl",
          width: 46,
          height: 40,
          yPos: [100, 75, 50],
          // Variable height.
          yPosMobile: [100, 50],
          // Variable height mobile.
          multipleSpeed: 999,
          minSpeed: 8.5,
          minGap: 150,
          collisionBoxes: [
            { x: 15, y: 15, width: 16, height: 5 },
            { x: 18, y: 21, width: 24, height: 6 },
            { x: 2, y: 14, width: 4, height: 3 },
            { x: 6, y: 10, width: 4, height: 7 },
            { x: 10, y: 8, width: 6, height: 9 }
          ],
          numFrames: 2,
          frameRate: 1e3 / 6,
          speedOffset: 0.8
        },
        {
          type: "collectable",
          width: 31,
          height: 24,
          yPos: 104,
          multipleSpeed: 1e3,
          minGap: 9999,
          minSpeed: 0,
          collisionBoxes: [
            { x: 0, y: 0, width: 32, height: 25 }
          ]
        }
      ],
      backgroundEl: {
        "CLOUD": {
          height: 14,
          offset: 4,
          width: 46,
          xPos: 1,
          fixed: false
        }
      },
      backgroundElConfig: {
        maxBgEls: 1,
        maxGap: 400,
        minGap: 100,
        pos: 0,
        speed: 0.5,
        yPos: 125
      },
      lines: [
        { sourceX: 2, sourceY: 52, width: 600, height: 12, yPos: 127 }
      ],
      altGameOverTextConfig: {
        textX: 32,
        textY: 0,
        textWidth: 246,
        textHeight: 17,
        flashDuration: 1500,
        flashing: false
      }
    }
  };

  // src/dino_game/game_over_panel.ts
  var RESTART_ANIM_DURATION = 875;
  var LOGO_PAUSE_DURATION = 875;
  var FLASH_ITERATIONS = 5;
  var animConfig = {
    frames: [0, 36, 72, 108, 144, 180, 216, 252],
    msPerFrame: RESTART_ANIM_DURATION / 8
  };
  var defaultPanelDimensions = {
    textX: 0,
    textY: 13,
    textWidth: 191,
    textHeight: 11,
    restartWidth: 36,
    restartHeight: 32
  };
  var GameOverPanel = class {
    /**
     * Game over panel.
     */
    constructor(canvas, textImgPos, restartImgPos, dimensions, imageSpriteProvider, altGameEndImgPos, altGameActive) {
      __publicField(this, "canvasCtx");
      __publicField(this, "canvasDimensions");
      __publicField(this, "textImgPos");
      __publicField(this, "restartImgPos");
      __publicField(this, "imageSpriteProvider");
      __publicField(this, "altGameEndImgPos");
      __publicField(this, "altGameModeActive");
      __publicField(this, "frameTimeStamp", 0);
      __publicField(this, "animTimer", 0);
      __publicField(this, "currentFrame", 0);
      __publicField(this, "gameOverRafId", null);
      __publicField(this, "flashTimer", 0);
      __publicField(this, "flashCounter", 0);
      __publicField(this, "originalText", true);
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.canvasDimensions = dimensions;
      this.textImgPos = textImgPos;
      this.restartImgPos = restartImgPos;
      this.imageSpriteProvider = imageSpriteProvider;
      this.altGameEndImgPos = altGameEndImgPos ?? null;
      this.altGameModeActive = altGameActive ?? false;
    }
    /**
     * Update the panel dimensions.
     * @param width New canvas width.
     * @param height Optional new canvas height.
     */
    updateDimensions(width, height) {
      this.canvasDimensions.width = width;
      if (height) {
        this.canvasDimensions.height = height;
      }
      this.currentFrame = animConfig.frames.length - 1;
    }
    drawGameOverText(dimensions, useAltText) {
      const centerX = this.canvasDimensions.width / 2;
      let textSourceX = dimensions.textX;
      let textSourceY = dimensions.textY;
      let textSourceWidth = dimensions.textWidth;
      let textSourceHeight = dimensions.textHeight;
      const textTargetX = Math.round(centerX - dimensions.textWidth / 2);
      const textTargetY = Math.round((this.canvasDimensions.height - 25) / 3);
      const textTargetWidth = dimensions.textWidth;
      const textTargetHeight = dimensions.textHeight;
      if (IS_HIDPI) {
        textSourceY *= 2;
        textSourceX *= 2;
        textSourceWidth *= 2;
        textSourceHeight *= 2;
      }
      if (!useAltText) {
        textSourceX += this.textImgPos.x;
        textSourceY += this.textImgPos.y;
      }
      const spriteSource = useAltText ? this.imageSpriteProvider.getAltCommonImageSprite() : this.imageSpriteProvider.getOrigImageSprite();
      assert(spriteSource);
      this.canvasCtx.save();
      if (IS_RTL) {
        this.canvasCtx.translate(this.canvasDimensions.width, 0);
        this.canvasCtx.scale(-1, 1);
      }
      this.canvasCtx.drawImage(
        spriteSource,
        textSourceX,
        textSourceY,
        textSourceWidth,
        textSourceHeight,
        textTargetX,
        textTargetY,
        textTargetWidth,
        textTargetHeight
      );
      this.canvasCtx.restore();
    }
    /**
     * Draw additional adornments for alternative game types.
     */
    drawAltGameElements(tRex) {
      const spriteDefinition = this.imageSpriteProvider.getSpriteDefinition();
      if (this.altGameModeActive && spriteDefinition) {
        assert(this.altGameEndImgPos);
        const altGameEndConfig = spriteDefinition.altGameEndConfig;
        assert(altGameEndConfig);
        let altGameEndSourceWidth = altGameEndConfig.width;
        let altGameEndSourceHeight = altGameEndConfig.height;
        const altGameEndTargetX = tRex.xPos + altGameEndConfig.xOffset;
        const altGameEndTargetY = tRex.yPos + altGameEndConfig.yOffset;
        if (IS_HIDPI) {
          altGameEndSourceWidth *= 2;
          altGameEndSourceHeight *= 2;
        }
        const altCommonImageSprite = this.imageSpriteProvider.getAltCommonImageSprite();
        assert(altCommonImageSprite);
        this.canvasCtx.drawImage(
          altCommonImageSprite,
          this.altGameEndImgPos.x,
          this.altGameEndImgPos.y,
          altGameEndSourceWidth,
          altGameEndSourceHeight,
          altGameEndTargetX,
          altGameEndTargetY,
          altGameEndConfig.width,
          altGameEndConfig.height
        );
      }
    }
    /**
     * Draw restart button.
     */
    drawRestartButton() {
      const dimensions = defaultPanelDimensions;
      let framePosX = animConfig.frames[this.currentFrame];
      let restartSourceWidth = dimensions.restartWidth;
      let restartSourceHeight = dimensions.restartHeight;
      const restartTargetX = this.canvasDimensions.width / 2 - dimensions.restartHeight / 2;
      const restartTargetY = this.canvasDimensions.height / 2;
      if (IS_HIDPI) {
        restartSourceWidth *= 2;
        restartSourceHeight *= 2;
        framePosX *= 2;
      }
      this.canvasCtx.save();
      if (IS_RTL) {
        this.canvasCtx.translate(this.canvasDimensions.width, 0);
        this.canvasCtx.scale(-1, 1);
      }
      const origImageSprite = this.imageSpriteProvider.getOrigImageSprite();
      this.canvasCtx.drawImage(
        origImageSprite,
        this.restartImgPos.x + framePosX,
        this.restartImgPos.y,
        restartSourceWidth,
        restartSourceHeight,
        restartTargetX,
        restartTargetY,
        dimensions.restartWidth,
        dimensions.restartHeight
      );
      this.canvasCtx.restore();
    }
    /**
     * Draw the panel.
     */
    draw(altGameModeActive, tRex) {
      if (altGameModeActive) {
        this.altGameModeActive = altGameModeActive;
      }
      this.drawGameOverText(defaultPanelDimensions, false);
      this.drawRestartButton();
      if (tRex) {
        this.drawAltGameElements(tRex);
      }
      this.update();
    }
    /**
     * Update animation frames.
     */
    update() {
      const now = getTimeStamp();
      const deltaTime = now - (this.frameTimeStamp || now);
      this.frameTimeStamp = now;
      this.animTimer += deltaTime;
      this.flashTimer += deltaTime;
      if (this.currentFrame === 0 && this.animTimer > LOGO_PAUSE_DURATION) {
        this.animTimer = 0;
        this.currentFrame++;
        this.drawRestartButton();
      } else if (this.currentFrame > 0 && this.currentFrame < animConfig.frames.length) {
        if (this.animTimer >= animConfig.msPerFrame) {
          this.currentFrame++;
          this.drawRestartButton();
        }
      } else if (!this.altGameModeActive && this.currentFrame === animConfig.frames.length) {
        this.reset();
        return;
      }
      if (this.altGameModeActive && spriteDefinitionByType.original.altGameOverTextConfig) {
        const altTextConfig = spriteDefinitionByType.original.altGameOverTextConfig;
        if (altTextConfig.flashing) {
          if (this.flashCounter < FLASH_ITERATIONS && this.flashTimer > altTextConfig.flashDuration) {
            this.flashTimer = 0;
            this.originalText = !this.originalText;
            this.clearGameOverTextBounds();
            if (this.originalText) {
              this.drawGameOverText(defaultPanelDimensions, false);
              this.flashCounter++;
            } else {
              this.drawGameOverText(altTextConfig, true);
            }
          } else if (this.flashCounter >= FLASH_ITERATIONS) {
            this.reset();
            return;
          }
        } else {
          this.clearGameOverTextBounds(altTextConfig);
          this.drawGameOverText(altTextConfig, true);
        }
      }
      this.gameOverRafId = requestAnimationFrame(this.update.bind(this));
    }
    /**
     * Clear game over text.
     * @param dimensions Game over text config.
     */
    clearGameOverTextBounds(dimensions = defaultPanelDimensions) {
      this.canvasCtx.save();
      this.canvasCtx.clearRect(
        Math.round(
          this.canvasDimensions.width / 2 - dimensions.textWidth / 2
        ),
        Math.round((this.canvasDimensions.height - 25) / 3),
        dimensions.textWidth,
        dimensions.textHeight + 4
      );
      this.canvasCtx.restore();
    }
    reset() {
      if (this.gameOverRafId) {
        cancelAnimationFrame(this.gameOverRafId);
        this.gameOverRafId = null;
      }
      this.animTimer = 0;
      this.frameTimeStamp = 0;
      this.currentFrame = 0;
      this.flashTimer = 0;
      this.flashCounter = 0;
      this.originalText = true;
    }
  };

  // src/dino_game/generated_sound_fx.ts
  var GeneratedSoundFx = class {
    constructor() {
      __publicField(this, "context");
      __publicField(this, "panner", null);
      __publicField(this, "bgSoundIntervalId", null);
      this.context = new AudioContext();
      if (IS_IOS) {
        this.context.onstatechange = () => {
          if (this.context.state !== "running") {
            this.context.resume();
          }
        };
        this.context.resume();
      }
      this.panner = this.context.createStereoPanner ? this.context.createStereoPanner() : null;
    }
    stopAll() {
      this.cancelFootSteps();
    }
    /**
     * Play oscillators at certain frequency and for a certain time.
     */
    playNote(frequency, startTime, duration, vol = 0.01, pan = 0) {
      const osc1 = this.context.createOscillator();
      const osc2 = this.context.createOscillator();
      const volume = this.context.createGain();
      osc1.type = "triangle";
      osc2.type = "triangle";
      volume.gain.value = 0.1;
      if (this.panner) {
        this.panner.pan.value = pan;
        osc1.connect(volume).connect(this.panner);
        osc2.connect(volume).connect(this.panner);
        this.panner.connect(this.context.destination);
      } else {
        osc1.connect(volume);
        osc2.connect(volume);
        volume.connect(this.context.destination);
      }
      osc1.frequency.value = frequency + 1;
      osc2.frequency.value = frequency - 2;
      volume.gain.setValueAtTime(vol, startTime + duration - 0.05);
      volume.gain.linearRampToValueAtTime(1e-5, startTime + duration);
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration);
      osc2.stop(startTime + duration);
    }
    background() {
      const now = this.context.currentTime;
      this.playNote(493.883, now, 0.116);
      this.playNote(659.255, now + 0.116, 0.232);
      this.loopFootSteps();
    }
    loopFootSteps() {
      if (!this.bgSoundIntervalId) {
        this.bgSoundIntervalId = setInterval(() => {
          this.playNote(73.42, this.context.currentTime, 0.05, 0.16);
          this.playNote(69.3, this.context.currentTime + 0.116, 0.116, 0.16);
        }, 280);
      }
    }
    cancelFootSteps() {
      if (this.bgSoundIntervalId) {
        clearInterval(this.bgSoundIntervalId);
        this.bgSoundIntervalId = null;
        this.playNote(103.83, this.context.currentTime, 0.232, 0.02);
        this.playNote(116.54, this.context.currentTime + 0.116, 0.232, 0.02);
      }
    }
    collect() {
      this.cancelFootSteps();
      const now = this.context.currentTime;
      this.playNote(830.61, now, 0.116);
      this.playNote(1318.51, now + 0.116, 0.232);
    }
    jump() {
      const now = this.context.currentTime;
      this.playNote(659.25, now, 0.116, 0.3, -0.6);
      this.playNote(880, now + 0.116, 0.232, 0.3, -0.6);
    }
  };

  // src/dino_game/background_el.ts
  var globalConfig = {
    maxBgEls: 0,
    maxGap: 0,
    minGap: 0,
    msPerFrame: 0,
    pos: 0,
    speed: 0,
    yPos: 0
  };
  function getGlobalConfig() {
    return globalConfig;
  }
  function setGlobalConfig(config) {
    globalConfig = config;
  }
  var BackgroundEl = class {
    /**
     * Background item.
     * Similar to cloud, without random y position.
     */
    constructor(canvas, spritePos, containerWidth, type, imageSpriteProvider) {
      __publicField(this, "gap");
      __publicField(this, "xPos");
      __publicField(this, "remove", false);
      __publicField(this, "canvas");
      __publicField(this, "canvasCtx");
      __publicField(this, "spritePos");
      __publicField(this, "yPos", 0);
      __publicField(this, "type");
      __publicField(this, "animTimer", 0);
      __publicField(this, "spriteConfig");
      __publicField(this, "switchFrames", false);
      __publicField(this, "imageSpriteProvider");
      this.canvas = canvas;
      const canvasContext = this.canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.spritePos = spritePos;
      this.imageSpriteProvider = imageSpriteProvider;
      this.xPos = containerWidth;
      this.type = type;
      this.gap = getRandomNum(getGlobalConfig().minGap, getGlobalConfig().maxGap);
      const spriteConfig = imageSpriteProvider.getSpriteDefinition().backgroundEl[this.type];
      assert(spriteConfig);
      this.spriteConfig = spriteConfig;
      this.init();
    }
    /**
     * Initialise the element setting the y position.
     */
    init() {
      if (this.spriteConfig.fixed) {
        assert(this.spriteConfig.fixedXPos);
        this.xPos = this.spriteConfig.fixedXPos;
      }
      this.yPos = getGlobalConfig().yPos - this.spriteConfig.height + this.spriteConfig.offset;
      this.draw();
    }
    /**
     * Draw the element.
     */
    draw() {
      this.canvasCtx.save();
      let sourceWidth = this.spriteConfig.width;
      let sourceHeight = this.spriteConfig.height;
      let sourceX = this.spriteConfig.xPos;
      const outputWidth = sourceWidth;
      const outputHeight = sourceHeight;
      const imageSprite = this.imageSpriteProvider.getRunnerImageSprite();
      assert(imageSprite);
      if (IS_HIDPI) {
        sourceWidth *= 2;
        sourceHeight *= 2;
        sourceX *= 2;
      }
      this.canvasCtx.drawImage(
        imageSprite,
        sourceX,
        this.spritePos.y,
        sourceWidth,
        sourceHeight,
        this.xPos,
        this.yPos,
        outputWidth,
        outputHeight
      );
      this.canvasCtx.restore();
    }
    /**
     * Update the background element position.
     */
    update(speed) {
      if (!this.remove) {
        if (this.spriteConfig.fixed) {
          const globalConfig2 = getGlobalConfig();
          assert(globalConfig2.msPerFrame);
          this.animTimer += speed;
          if (this.animTimer > globalConfig2.msPerFrame) {
            this.animTimer = 0;
            this.switchFrames = !this.switchFrames;
          }
          if (this.spriteConfig.fixedYPos1 && this.spriteConfig.fixedYPos2) {
            this.yPos = this.switchFrames ? this.spriteConfig.fixedYPos1 : this.spriteConfig.fixedYPos2;
          }
        } else {
          this.xPos -= getGlobalConfig().speed;
        }
        this.draw();
        if (!this.isVisible()) {
          this.remove = true;
        }
      }
    }
    /**
     * Check if the element is visible on the stage.
     */
    isVisible() {
      return this.xPos + this.spriteConfig.width > 0;
    }
  };

  // src/dino_game/cloud.ts
  var Cloud = class {
    /**
     * Cloud background item.
     * Similar to an obstacle object but without collision boxes.
     */
    constructor(canvas, spritePos, containerWidth, imageSpriteProvider) {
      __publicField(this, "gap");
      __publicField(this, "xPos");
      __publicField(this, "remove", false);
      __publicField(this, "yPos", 0);
      __publicField(this, "canvasCtx");
      __publicField(this, "spritePos");
      __publicField(this, "imageSpriteProvider");
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.xPos = containerWidth;
      this.spritePos = spritePos;
      this.imageSpriteProvider = imageSpriteProvider;
      this.gap = getRandomNum(100 /* MIN_CLOUD_GAP */, 400 /* MAX_CLOUD_GAP */);
      this.init();
    }
    /**
     * Initialise the cloud. Sets the Cloud height.
     */
    init() {
      this.yPos = getRandomNum(30 /* MAX_SKY_LEVEL */, 71 /* MIN_SKY_LEVEL */);
      this.draw();
    }
    /**
     * Draw the cloud.
     */
    draw() {
      const runnerImageSprite = this.imageSpriteProvider.getRunnerImageSprite();
      this.canvasCtx.save();
      let sourceWidth = 46 /* WIDTH */;
      let sourceHeight = 14 /* HEIGHT */;
      const outputWidth = sourceWidth;
      const outputHeight = sourceHeight;
      if (IS_HIDPI) {
        sourceWidth = sourceWidth * 2;
        sourceHeight = sourceHeight * 2;
      }
      this.canvasCtx.drawImage(
        runnerImageSprite,
        this.spritePos.x,
        this.spritePos.y,
        sourceWidth,
        sourceHeight,
        this.xPos,
        this.yPos,
        outputWidth,
        outputHeight
      );
      this.canvasCtx.restore();
    }
    /**
     * Update the cloud position.
     */
    update(speed) {
      if (!this.remove) {
        this.xPos -= Math.ceil(speed);
        this.draw();
        if (!this.isVisible()) {
          this.remove = true;
        }
      }
    }
    /**
     * Check if the cloud is visible on the stage.
     */
    isVisible() {
      return this.xPos + 46 /* WIDTH */ > 0;
    }
  };

  // src/dino_game/horizon_line.ts
  var HorizonLine = class {
    /**
     * Horizon Line.
     * Consists of two connecting lines. Randomly assigns a flat / bumpy horizon.
     */
    constructor(canvas, lineConfig, imageSpriteProvider) {
      __publicField(this, "canvasCtx");
      __publicField(this, "xPos");
      __publicField(this, "yPos", 0);
      __publicField(this, "bumpThreshold", 0.5);
      __publicField(this, "sourceXPos");
      __publicField(this, "spritePos");
      __publicField(this, "sourceDimensions");
      __publicField(this, "dimensions");
      __publicField(this, "imageSpriteProvider");
      let sourceX = lineConfig.sourceX;
      let sourceY = lineConfig.sourceY;
      if (IS_HIDPI) {
        sourceX *= 2;
        sourceY *= 2;
      }
      this.spritePos = { x: sourceX, y: sourceY };
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.dimensions = { width: lineConfig.width, height: lineConfig.height };
      this.imageSpriteProvider = imageSpriteProvider;
      this.sourceXPos = [this.spritePos.x, this.spritePos.x + this.dimensions.width];
      this.xPos = [0, this.dimensions.width];
      this.yPos = lineConfig.yPos;
      this.sourceDimensions = {
        height: lineConfig.height,
        width: lineConfig.width
      };
      if (IS_HIDPI) {
        this.sourceDimensions.width = lineConfig.width * 2;
        this.sourceDimensions.height = lineConfig.height * 2;
      }
      this.draw();
    }
    /**
     * Return the crop x position of a type.
     */
    getRandomType() {
      return Math.random() > this.bumpThreshold ? this.dimensions.width : 0;
    }
    /**
     * Draw the horizon line.
     */
    draw() {
      const runnerImageSprite = this.imageSpriteProvider.getRunnerImageSprite();
      assert(runnerImageSprite);
      this.canvasCtx.drawImage(
        runnerImageSprite,
        this.sourceXPos[0],
        this.spritePos.y,
        this.sourceDimensions.width,
        this.sourceDimensions.height,
        this.xPos[0],
        this.yPos,
        this.dimensions.width,
        this.dimensions.height
      );
      this.canvasCtx.drawImage(
        runnerImageSprite,
        this.sourceXPos[1],
        this.spritePos.y,
        this.sourceDimensions.width,
        this.sourceDimensions.height,
        this.xPos[1],
        this.yPos,
        this.dimensions.width,
        this.dimensions.height
      );
    }
    /**
     * Update the x position of an individual piece of the line.
     */
    updatexPos(pos, increment) {
      const line1 = pos;
      const line2 = pos === 0 ? 1 : 0;
      this.xPos[line1] -= increment;
      this.xPos[line2] = this.xPos[line1] + this.dimensions.width;
      if (this.xPos[line1] <= -this.dimensions.width) {
        this.xPos[line1] += this.dimensions.width * 2;
        this.xPos[line2] = this.xPos[line1] - this.dimensions.width;
        this.sourceXPos[line1] = this.getRandomType() + this.spritePos.x;
      }
    }
    /**
     * Update the horizon line.
     */
    update(deltaTime, speed) {
      const increment = Math.floor(speed * (FPS / 1e3) * deltaTime);
      this.updatexPos(this.xPos[0] <= 0 ? 0 : 1, increment);
      this.draw();
    }
    /**
     * Reset horizon to the starting position.
     */
    reset() {
      this.xPos[0] = 0;
      this.xPos[1] = this.dimensions.width;
    }
  };

  // src/dino_game/night_mode.ts
  var PHASES = [140, 120, 100, 60, 40, 20, 0];
  var NightMode = class {
    /**
     * Nightmode shows a moon and stars on the horizon.
     */
    constructor(canvas, spritePos, containerWidth, imageSpriteProvider) {
      __publicField(this, "spritePos");
      __publicField(this, "canvasCtx");
      __publicField(this, "xPos", 0);
      __publicField(this, "yPos", 30);
      __publicField(this, "currentPhase", 0);
      __publicField(this, "opacity", 0);
      __publicField(this, "containerWidth");
      __publicField(this, "stars", new Array(2 /* NUM_STARS */));
      __publicField(this, "drawStars", false);
      __publicField(this, "imageSpriteProvider");
      this.spritePos = spritePos;
      this.imageSpriteProvider = imageSpriteProvider;
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.containerWidth = containerWidth;
      this.placeStars();
    }
    /**
     * Update moving moon, changing phases.
     */
    update(activated) {
      if (activated && this.opacity === 0) {
        this.currentPhase++;
        if (this.currentPhase >= PHASES.length) {
          this.currentPhase = 0;
        }
      }
      if (activated && (this.opacity < 1 || this.opacity === 0)) {
        this.opacity += 0.035 /* FADE_SPEED */;
      } else if (this.opacity > 0) {
        this.opacity -= 0.035 /* FADE_SPEED */;
      }
      if (this.opacity > 0) {
        this.xPos = this.updateXpos(this.xPos, 0.25 /* MOON_SPEED */);
        if (this.drawStars) {
          for (let i5 = 0; i5 < 2 /* NUM_STARS */; i5++) {
            const star = this.stars[i5];
            assert(star);
            star.x = this.updateXpos(star.x, 0.3 /* STAR_SPEED */);
          }
        }
        this.draw();
      } else {
        this.opacity = 0;
        this.placeStars();
      }
      this.drawStars = true;
    }
    updateXpos(currentPos, speed) {
      if (currentPos < -20) {
        currentPos = this.containerWidth;
      } else {
        currentPos -= speed;
      }
      return currentPos;
    }
    draw() {
      let moonSourceWidth = this.currentPhase === 3 ? 20 /* WIDTH */ * 2 : 20 /* WIDTH */;
      let moonSourceHeight = 40 /* HEIGHT */;
      const currentPhaseSpritePosition = PHASES[this.currentPhase];
      assert(currentPhaseSpritePosition !== void 0);
      let moonSourceX = this.spritePos.x + currentPhaseSpritePosition;
      const moonOutputWidth = moonSourceWidth;
      let starSize = 9 /* STAR_SIZE */;
      let starSourceX = spriteDefinitionByType.original.ldpi.star.x;
      const runnerOrigImageSprite = this.imageSpriteProvider.getOrigImageSprite();
      assert(runnerOrigImageSprite);
      if (IS_HIDPI) {
        moonSourceWidth *= 2;
        moonSourceHeight *= 2;
        moonSourceX = this.spritePos.x + currentPhaseSpritePosition * 2;
        starSize *= 2;
        starSourceX = spriteDefinitionByType.original.hdpi.star.x;
      }
      this.canvasCtx.save();
      this.canvasCtx.globalAlpha = this.opacity;
      if (this.drawStars) {
        for (const star of this.stars) {
          this.canvasCtx.drawImage(
            runnerOrigImageSprite,
            starSourceX,
            star.sourceY,
            starSize,
            starSize,
            Math.round(star.x),
            star.y,
            9 /* STAR_SIZE */,
            9 /* STAR_SIZE */
          );
        }
      }
      this.canvasCtx.drawImage(
        runnerOrigImageSprite,
        moonSourceX,
        this.spritePos.y,
        moonSourceWidth,
        moonSourceHeight,
        Math.round(this.xPos),
        this.yPos,
        moonOutputWidth,
        40 /* HEIGHT */
      );
      this.canvasCtx.globalAlpha = 1;
      this.canvasCtx.restore();
    }
    // Do star placement.
    placeStars() {
      const segmentSize = Math.round(this.containerWidth / 2 /* NUM_STARS */);
      for (let i5 = 0; i5 < 2 /* NUM_STARS */; i5++) {
        const starPosition = {
          x: getRandomNum(segmentSize * i5, segmentSize * (i5 + 1)),
          y: getRandomNum(0, 70 /* STAR_MAX_Y */),
          sourceY: 0
        };
        if (IS_HIDPI) {
          starPosition.sourceY = spriteDefinitionByType.original.hdpi.star.y + 9 /* STAR_SIZE */ * 2 * i5;
        } else {
          starPosition.sourceY = spriteDefinitionByType.original.ldpi.star.y + 9 /* STAR_SIZE */ * i5;
        }
        this.stars[i5] = starPosition;
      }
    }
    reset() {
      this.currentPhase = 0;
      this.opacity = 0;
      this.update(false);
    }
  };

  // src/dino_game/obstacle.ts
  var maxGapCoefficient = 1.5;
  var maxObstacleLength = 3;
  function setMaxGapCoefficient(coefficient) {
    maxGapCoefficient = coefficient;
  }
  function setMaxObstacleLength(length) {
    maxObstacleLength = length;
  }
  var Obstacle = class {
    /**
     * Obstacle.
     */
    constructor(canvasCtx, type, spriteImgPos, dimensions, gapCoefficient, speed, xOffset = 0, resourceProvider, isAltGameMode = false) {
      __publicField(this, "collisionBoxes", []);
      __publicField(this, "followingObstacleCreated", false);
      __publicField(this, "gap", 0);
      __publicField(this, "jumpAlerted", false);
      __publicField(this, "remove", false);
      __publicField(this, "size");
      __publicField(this, "width", 0);
      __publicField(this, "xPos");
      __publicField(this, "yPos", 0);
      __publicField(this, "typeConfig");
      __publicField(this, "canvasCtx");
      __publicField(this, "spritePos");
      __publicField(this, "gapCoefficient");
      __publicField(this, "speedOffset", 0);
      __publicField(this, "altGameModeActive");
      __publicField(this, "imageSprite");
      // For animated obstacles.
      __publicField(this, "currentFrame", 0);
      __publicField(this, "timer", 0);
      __publicField(this, "resourceProvider");
      this.canvasCtx = canvasCtx;
      this.spritePos = spriteImgPos;
      this.typeConfig = type;
      this.resourceProvider = resourceProvider;
      this.gapCoefficient = this.resourceProvider.hasSlowdown ? gapCoefficient * 2 : gapCoefficient;
      this.size = getRandomNum(1, maxObstacleLength);
      this.xPos = dimensions.width + xOffset;
      this.altGameModeActive = isAltGameMode;
      const imageSprite = this.typeConfig.type === "collectable" ? this.resourceProvider.getAltCommonImageSprite() : this.altGameModeActive ? this.resourceProvider.getRunnerAltGameImageSprite() : this.resourceProvider.getRunnerImageSprite();
      assert(imageSprite);
      this.imageSprite = imageSprite;
      this.init(speed);
    }
    /**
     * Initialise the DOM for the obstacle.
     */
    init(speed) {
      this.cloneCollisionBoxes();
      if (this.size > 1 && this.typeConfig.multipleSpeed > speed) {
        this.size = 1;
      }
      this.width = this.typeConfig.width * this.size;
      if (Array.isArray(this.typeConfig.yPos)) {
        assert(Array.isArray(this.typeConfig.yPosMobile));
        const yPosConfig = IS_MOBILE ? this.typeConfig.yPosMobile : this.typeConfig.yPos;
        const randomYPos = yPosConfig[getRandomNum(0, yPosConfig.length - 1)];
        assert(randomYPos);
        this.yPos = randomYPos;
      } else {
        this.yPos = this.typeConfig.yPos;
      }
      this.draw();
      if (this.size > 1) {
        assert(this.collisionBoxes.length >= 3);
        this.collisionBoxes[1].width = this.width - this.collisionBoxes[0].width - this.collisionBoxes[2].width;
        this.collisionBoxes[2].x = this.width - this.collisionBoxes[2].width;
      }
      if (this.typeConfig.speedOffset) {
        this.speedOffset = Math.random() > 0.5 ? this.typeConfig.speedOffset : -this.typeConfig.speedOffset;
      }
      this.gap = this.getGap(this.gapCoefficient, speed);
      if (this.resourceProvider.hasAudioCues) {
        this.gap *= 2;
      }
    }
    /**
     * Draw and crop based on size.
     */
    draw() {
      let sourceWidth = this.typeConfig.width;
      let sourceHeight = this.typeConfig.height;
      if (IS_HIDPI) {
        sourceWidth = sourceWidth * 2;
        sourceHeight = sourceHeight * 2;
      }
      let sourceX = sourceWidth * this.size * (0.5 * (this.size - 1)) + this.spritePos.x;
      if (this.currentFrame > 0) {
        sourceX += sourceWidth * this.currentFrame;
      }
      this.canvasCtx.drawImage(
        this.imageSprite,
        sourceX,
        this.spritePos.y,
        sourceWidth * this.size,
        sourceHeight,
        this.xPos,
        this.yPos,
        this.typeConfig.width * this.size,
        this.typeConfig.height
      );
    }
    /**
     * Obstacle frame update.
     */
    update(deltaTime, speed) {
      if (!this.remove) {
        if (this.typeConfig.speedOffset) {
          speed += this.speedOffset;
        }
        this.xPos -= Math.floor(speed * FPS / 1e3 * deltaTime);
        if (this.typeConfig.numFrames) {
          assert(this.typeConfig.frameRate);
          this.timer += deltaTime;
          if (this.timer >= this.typeConfig.frameRate) {
            this.currentFrame = this.currentFrame === this.typeConfig.numFrames - 1 ? 0 : this.currentFrame + 1;
            this.timer = 0;
          }
        }
        this.draw();
        if (!this.isVisible()) {
          this.remove = true;
        }
      }
    }
    /**
     * Calculate a random gap size.
     * - Minimum gap gets wider as speed increases
     */
    getGap(gapCoefficient, speed) {
      const minGap = Math.round(
        this.width * speed + this.typeConfig.minGap * gapCoefficient
      );
      const maxGap = Math.round(minGap * maxGapCoefficient);
      return getRandomNum(minGap, maxGap);
    }
    /**
     * Check if obstacle is visible.
     */
    isVisible() {
      return this.xPos + this.width > 0;
    }
    /**
     * Make a copy of the collision boxes, since these will change based on
     * obstacle type and size.
     */
    cloneCollisionBoxes() {
      const collisionBoxes2 = this.typeConfig.collisionBoxes;
      for (let i5 = collisionBoxes2.length - 1; i5 >= 0; i5--) {
        this.collisionBoxes[i5] = new CollisionBox(
          collisionBoxes2[i5].x,
          collisionBoxes2[i5].y,
          collisionBoxes2[i5].width,
          collisionBoxes2[i5].height
        );
      }
    }
  };

  // src/dino_game/horizon.ts
  var Horizon = class {
    constructor(canvas, spritePos, dimensions, gapCoefficient, resourceProvider) {
      __publicField(this, "obstacles", []);
      __publicField(this, "canvas");
      __publicField(this, "canvasCtx");
      __publicField(this, "config", horizonConfig);
      __publicField(this, "dimensions");
      __publicField(this, "gapCoefficient");
      __publicField(this, "resourceProvider");
      __publicField(this, "obstacleHistory", []);
      __publicField(this, "cloudFrequency");
      __publicField(this, "spritePos");
      __publicField(this, "nightMode");
      __publicField(this, "altGameModeActive", false);
      __publicField(this, "obstacleTypes", []);
      // Cloud
      __publicField(this, "clouds", []);
      __publicField(this, "cloudSpeed");
      // Background elements
      __publicField(this, "backgroundEls", []);
      __publicField(this, "lastEl", null);
      // Horizon
      __publicField(this, "horizonLines", []);
      this.canvas = canvas;
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.dimensions = dimensions;
      this.gapCoefficient = gapCoefficient;
      this.resourceProvider = resourceProvider;
      this.cloudFrequency = this.config.CLOUD_FREQUENCY;
      this.spritePos = spritePos;
      this.cloudSpeed = this.config.BG_CLOUD_SPEED;
      this.obstacleTypes = spriteDefinitionByType.original.obstacles;
      this.addCloud();
      const runnerSpriteDefinition = this.resourceProvider.getSpriteDefinition();
      assert(runnerSpriteDefinition);
      for (let i5 = 0; i5 < runnerSpriteDefinition.lines.length; i5++) {
        this.horizonLines.push(new HorizonLine(
          this.canvas,
          runnerSpriteDefinition.lines[i5],
          this.resourceProvider
        ));
      }
      this.nightMode = new NightMode(
        this.canvas,
        this.spritePos.moon,
        this.dimensions.height,
        this.resourceProvider
      );
    }
    /**
     * Update obstacle definitions based on the speed of the game.
     */
    adjustObstacleSpeed() {
      for (let i5 = 0; i5 < this.obstacleTypes.length; i5++) {
        if (this.resourceProvider.hasSlowdown) {
          this.obstacleTypes[i5].multipleSpeed = this.obstacleTypes[i5].multipleSpeed / 2;
          this.obstacleTypes[i5].minGap *= 1.5;
          this.obstacleTypes[i5].minSpeed = this.obstacleTypes[i5].minSpeed / 2;
          const obstacleYpos = this.obstacleTypes[i5].yPos;
          if (Array.isArray(obstacleYpos) && obstacleYpos.length > 1) {
            this.obstacleTypes[i5].yPos = obstacleYpos[0];
          }
        }
      }
    }
    /**
     * Update sprites to correspond to change in sprite sheet.
     */
    enableAltGameMode(spritePos) {
      const runnerSpriteDefinition = this.resourceProvider.getSpriteDefinition();
      assert(runnerSpriteDefinition);
      this.clouds = [];
      this.backgroundEls = [];
      this.altGameModeActive = true;
      this.spritePos = spritePos;
      this.obstacleTypes = runnerSpriteDefinition.obstacles;
      this.adjustObstacleSpeed();
      setMaxGapCoefficient(runnerSpriteDefinition.maxGapCoefficient);
      setMaxObstacleLength(runnerSpriteDefinition.maxObstacleLength);
      setGlobalConfig(runnerSpriteDefinition.backgroundElConfig);
      this.horizonLines = [];
      for (let i5 = 0; i5 < runnerSpriteDefinition.lines.length; i5++) {
        this.horizonLines.push(new HorizonLine(
          this.canvas,
          runnerSpriteDefinition.lines[i5],
          this.resourceProvider
        ));
      }
      this.reset();
    }
    /**
     * @param updateObstacles Used as an override to prevent
     *     the obstacles from being updated / added. This happens in the
     *     ease in section.
     * @param showNightMode Night mode activated.
     */
    update(deltaTime, currentSpeed, updateObstacles, showNightMode) {
      const runnerSpriteDefinition = this.resourceProvider.getSpriteDefinition();
      assert(runnerSpriteDefinition);
      if (this.altGameModeActive) {
        this.updateBackgroundEls(deltaTime);
      }
      for (const line of this.horizonLines) {
        line.update(deltaTime, currentSpeed);
      }
      if (!this.altGameModeActive || runnerSpriteDefinition.hasClouds) {
        this.nightMode.update(showNightMode);
        this.updateClouds(deltaTime, currentSpeed);
      }
      if (updateObstacles) {
        this.updateObstacles(deltaTime, currentSpeed);
      }
    }
    /**
     * Update background element positions. Also handles creating new elements.
     */
    updateBackgroundEl(elSpeed, bgElArray, maxBgEl, bgElAddFunction, frequency) {
      const numElements = bgElArray.length;
      if (!numElements) {
        bgElAddFunction();
        return;
      }
      for (let i5 = numElements - 1; i5 >= 0; i5--) {
        bgElArray[i5].update(elSpeed);
      }
      const lastEl = bgElArray.at(-1);
      if (numElements < maxBgEl && this.dimensions.width - lastEl.xPos > lastEl.gap && frequency > Math.random()) {
        bgElAddFunction();
      }
    }
    /**
     * Update the cloud positions.
     */
    updateClouds(deltaTime, speed) {
      const elSpeed = this.cloudSpeed / 1e3 * deltaTime * speed;
      this.updateBackgroundEl(
        elSpeed,
        this.clouds,
        this.config.MAX_CLOUDS,
        this.addCloud.bind(this),
        this.cloudFrequency
      );
      this.clouds = this.clouds.filter((obj) => !obj.remove);
    }
    /**
     * Update the background element positions.
     */
    updateBackgroundEls(deltaTime) {
      this.updateBackgroundEl(
        deltaTime,
        this.backgroundEls,
        getGlobalConfig().maxBgEls,
        this.addBackgroundEl.bind(this),
        this.cloudFrequency
      );
      this.backgroundEls = this.backgroundEls.filter((obj) => !obj.remove);
    }
    /**
     * Update the obstacle positions.
     */
    updateObstacles(deltaTime, currentSpeed) {
      const updatedObstacles = this.obstacles.slice(0);
      for (const obstacle of this.obstacles) {
        obstacle.update(deltaTime, currentSpeed);
        if (obstacle.remove) {
          updatedObstacles.shift();
        }
      }
      this.obstacles = updatedObstacles;
      if (this.obstacles.length > 0) {
        const lastObstacle = this.obstacles.at(-1);
        if (lastObstacle && !lastObstacle.followingObstacleCreated && lastObstacle.isVisible() && lastObstacle.xPos + lastObstacle.width + lastObstacle.gap < this.dimensions.width) {
          this.addNewObstacle(currentSpeed);
          lastObstacle.followingObstacleCreated = true;
        }
      } else {
        this.addNewObstacle(currentSpeed);
      }
    }
    removeFirstObstacle() {
      this.obstacles.shift();
    }
    /**
     * Add a new obstacle.
     */
    addNewObstacle(currentSpeed) {
      if (!this.resourceProvider.isPlaying) {
        return;
      }
      const obstacleCount = this.obstacleTypes[this.obstacleTypes.length - 1].type !== "collectable" || (this.resourceProvider.isAltGameModeEnabled() && !this.altGameModeActive || this.altGameModeActive) ? this.obstacleTypes.length - 1 : this.obstacleTypes.length - 2;
      const obstacleTypeIndex = obstacleCount > 0 ? getRandomNum(0, obstacleCount) : 0;
      const obstacleType = this.obstacleTypes[obstacleTypeIndex];
      if (obstacleCount > 0 && this.duplicateObstacleCheck(obstacleType.type) || currentSpeed < obstacleType.minSpeed) {
        this.addNewObstacle(currentSpeed);
      } else {
        const obstacleSpritePos = this.spritePos[obstacleType.type];
        this.obstacles.push(new Obstacle(
          this.canvasCtx,
          obstacleType,
          obstacleSpritePos,
          this.dimensions,
          this.gapCoefficient,
          currentSpeed,
          obstacleType.width,
          this.resourceProvider,
          this.altGameModeActive
        ));
        this.obstacleHistory.unshift(obstacleType.type);
        if (this.obstacleHistory.length > 1) {
          const maxObstacleDuplicationValue = this.resourceProvider.getConfig().maxObstacleDuplication;
          assert(maxObstacleDuplicationValue);
          this.obstacleHistory.splice(maxObstacleDuplicationValue);
        }
      }
    }
    /**
     * Returns whether the previous two obstacles are the same as the next one.
     * Maximum duplication is set in config value MAX_OBSTACLE_DUPLICATION.
     */
    duplicateObstacleCheck(nextObstacleType) {
      let duplicateCount = 0;
      for (const obstacle of this.obstacleHistory) {
        duplicateCount = obstacle === nextObstacleType ? duplicateCount + 1 : 0;
      }
      const maxObstacleDuplicationValue = this.resourceProvider.getConfig().maxObstacleDuplication;
      assert(maxObstacleDuplicationValue);
      return duplicateCount >= maxObstacleDuplicationValue;
    }
    /**
     * Reset the horizon layer.
     * Remove existing obstacles and reposition the horizon line.
     */
    reset() {
      this.obstacles = [];
      for (let l3 = 0; l3 < this.horizonLines.length; l3++) {
        this.horizonLines[l3].reset();
      }
      this.nightMode.reset();
    }
    /**
     * Update the canvas width and scaling.
     */
    resize(width, height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    /**
     * Add a new cloud to the horizon.
     */
    addCloud() {
      this.clouds.push(new Cloud(
        this.canvas,
        this.spritePos.cloud,
        this.dimensions.width,
        this.resourceProvider
      ));
    }
    /**
     * Add a random background element to the horizon.
     */
    addBackgroundEl() {
      const runnerSpriteDefinition = this.resourceProvider.getSpriteDefinition();
      assert(runnerSpriteDefinition);
      const backgroundElTypes = Object.keys(runnerSpriteDefinition.backgroundEl);
      if (backgroundElTypes.length > 0) {
        let index = getRandomNum(0, backgroundElTypes.length - 1);
        let type = backgroundElTypes[index];
        while (type === this.lastEl && backgroundElTypes.length > 1) {
          index = getRandomNum(0, backgroundElTypes.length - 1);
          type = backgroundElTypes[index];
        }
        this.lastEl = type;
        this.backgroundEls.push(new BackgroundEl(
          this.canvas,
          this.spritePos.backgroundEl,
          this.dimensions.width,
          type,
          this.resourceProvider
        ));
      }
    }
  };
  var horizonConfig = {
    BG_CLOUD_SPEED: 0.2,
    BUMPY_THRESHOLD: 0.3,
    CLOUD_FREQUENCY: 0.5,
    HORIZON_HEIGHT: 16,
    MAX_CLOUDS: 6
  };

  // src/dino_game/trex.ts
  var defaultTrexConfig = {
    dropVelocity: -5,
    flashOff: 175,
    flashOn: 100,
    height: 47,
    heightDuck: 25,
    introDuration: 1500,
    speedDropCoefficient: 3,
    spriteWidth: 262,
    startXPos: 50,
    width: 44,
    widthDuck: 59,
    invertJump: false
  };
  var slowJumpConfig = {
    gravity: 0.25,
    maxJumpHeight: 50,
    minJumpHeight: 45,
    initialJumpVelocity: -20
  };
  var normalJumpConfig = {
    gravity: 0.6,
    maxJumpHeight: 30,
    minJumpHeight: 30,
    initialJumpVelocity: -10
  };
  var collisionBoxes = {
    ducking: [new CollisionBox(1, 18, 55, 25)],
    running: [
      new CollisionBox(22, 0, 17, 16),
      new CollisionBox(1, 18, 30, 9),
      new CollisionBox(10, 35, 14, 8),
      new CollisionBox(1, 24, 29, 5),
      new CollisionBox(5, 30, 21, 4),
      new CollisionBox(9, 34, 15, 4)
    ]
  };
  var BLINK_TIMING = 7e3;
  var animFrames = {
    [4 /* WAITING */]: {
      frames: [44, 0],
      msPerFrame: 1e3 / 3
    },
    [3 /* RUNNING */]: {
      frames: [88, 132],
      msPerFrame: 1e3 / 12
    },
    [0 /* CRASHED */]: {
      frames: [220],
      msPerFrame: 1e3 / 60
    },
    [2 /* JUMPING */]: {
      frames: [0],
      msPerFrame: 1e3 / 60
    },
    [1 /* DUCKING */]: {
      frames: [264, 323],
      msPerFrame: 1e3 / 8
    }
  };
  var Trex = class {
    /**
     * T-rex game character.
     */
    constructor(canvas, spritePos, resourceProvider) {
      __publicField(this, "config");
      __publicField(this, "playingIntro", false);
      __publicField(this, "xPos", 0);
      __publicField(this, "yPos", 0);
      __publicField(this, "jumpCount", 0);
      __publicField(this, "ducking", false);
      __publicField(this, "blinkCount", 0);
      __publicField(this, "jumping", false);
      __publicField(this, "speedDrop", false);
      __publicField(this, "canvasCtx");
      __publicField(this, "spritePos");
      __publicField(this, "xInitialPos", 0);
      // Position when on the ground.
      __publicField(this, "groundYPos", 0);
      __publicField(this, "currentFrame", 0);
      __publicField(this, "currentAnimFrames", []);
      __publicField(this, "blinkDelay", 0);
      __publicField(this, "animStartTime", 0);
      __publicField(this, "timer", 0);
      __publicField(this, "msPerFrame", 1e3 / FPS);
      // Current status.
      __publicField(this, "status", 4 /* WAITING */);
      __publicField(this, "jumpVelocity", 0);
      __publicField(this, "reachedMinHeight", false);
      __publicField(this, "altGameModeEnabled", false);
      __publicField(this, "flashing", false);
      __publicField(this, "minJumpHeight");
      __publicField(this, "resourceProvider");
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.spritePos = spritePos;
      this.resourceProvider = resourceProvider;
      this.config = Object.assign(defaultTrexConfig, normalJumpConfig);
      const runnerDefaultDimensions = DEFAULT_DIMENSIONS;
      const runnerBottomPadding = this.resourceProvider.getConfig().bottomPad;
      assert(runnerDefaultDimensions);
      assert(runnerBottomPadding);
      this.groundYPos = runnerDefaultDimensions.height - this.config.height - runnerBottomPadding;
      this.yPos = this.groundYPos;
      this.minJumpHeight = this.groundYPos - this.config.minJumpHeight;
      this.draw(0, 0);
      this.update(0, 4 /* WAITING */);
    }
    /**
     * Assign the appropriate jump parameters based on the game speed.
     */
    enableSlowConfig() {
      const jumpConfig = this.resourceProvider.hasSlowdown ? slowJumpConfig : normalJumpConfig;
      this.config = Object.assign(defaultTrexConfig, jumpConfig);
      this.adjustAltGameConfigForSlowSpeed();
    }
    /**
     * Enables the alternative game. Redefines the dino config.
     * @param spritePos New positioning within image sprite.
     */
    enableAltGameMode(spritePos) {
      this.altGameModeEnabled = true;
      this.spritePos = spritePos;
      const spriteDefinition = this.resourceProvider.getSpriteDefinition();
      assert(spriteDefinition);
      const tRexSpriteDefinition = spriteDefinition.tRex;
      assert(tRexSpriteDefinition.running1);
      const runnerDefaultDimensions = DEFAULT_DIMENSIONS;
      animFrames[3 /* RUNNING */].frames = [tRexSpriteDefinition.running1.x, tRexSpriteDefinition.running2.x];
      animFrames[0 /* CRASHED */].frames = [tRexSpriteDefinition.crashed.x];
      if (typeof tRexSpriteDefinition.jumping.x === "object") {
        animFrames[2 /* JUMPING */].frames = tRexSpriteDefinition.jumping.x;
      } else {
        animFrames[2 /* JUMPING */].frames = [tRexSpriteDefinition.jumping.x];
      }
      animFrames[1 /* DUCKING */].frames = [tRexSpriteDefinition.ducking1.x, tRexSpriteDefinition.ducking2.x];
      this.config.gravity = tRexSpriteDefinition.gravity || this.config.gravity;
      this.config.height = tRexSpriteDefinition.running1.h, this.config.initialJumpVelocity = tRexSpriteDefinition.initialJumpVelocity;
      this.config.maxJumpHeight = tRexSpriteDefinition.maxJumpHeight;
      this.config.minJumpHeight = tRexSpriteDefinition.minJumpHeight;
      this.config.width = tRexSpriteDefinition.running1.w;
      this.config.widthCrashed = tRexSpriteDefinition.crashed.w;
      this.config.widthJump = tRexSpriteDefinition.jumping.w;
      this.config.invertJump = tRexSpriteDefinition.invertJump;
      this.adjustAltGameConfigForSlowSpeed(tRexSpriteDefinition.gravity);
      this.groundYPos = runnerDefaultDimensions.height - this.config.height - spriteDefinition.bottomPad;
      this.yPos = this.groundYPos;
      this.reset();
    }
    /**
     * Slow speeds adjustments for the alt game modes.
     */
    adjustAltGameConfigForSlowSpeed(gravityValue) {
      if (this.resourceProvider.hasSlowdown) {
        if (gravityValue) {
          this.config.gravity = gravityValue / 1.5;
        }
        this.config.minJumpHeight *= 1.5;
        this.config.maxJumpHeight *= 1.5;
        this.config.initialJumpVelocity *= 1.5;
      }
    }
    /**
     * Setter whether dino is flashing.
     */
    setFlashing(status) {
      this.flashing = status;
    }
    /**
     * Setter for the jump velocity.
     * The appropriate drop velocity is also set.
     */
    setJumpVelocity(setting) {
      this.config.initialJumpVelocity = -setting;
      this.config.dropVelocity = -setting / 2;
    }
    /**
     * Set the animation status.
     */
    update(deltaTime, status) {
      this.timer += deltaTime;
      if (status !== void 0) {
        this.status = status;
        this.currentFrame = 0;
        this.msPerFrame = animFrames[status].msPerFrame;
        this.currentAnimFrames = animFrames[status].frames;
        if (status === 4 /* WAITING */) {
          this.animStartTime = getTimeStamp();
          this.setBlinkDelay();
        }
      }
      if (this.playingIntro && this.xPos < this.config.startXPos) {
        this.xPos += Math.round(
          this.config.startXPos / this.config.introDuration * deltaTime
        );
        this.xInitialPos = this.xPos;
      }
      if (this.status === 4 /* WAITING */) {
        this.blink(getTimeStamp());
      } else {
        this.draw(this.currentAnimFrames[this.currentFrame], 0);
      }
      if (!this.flashing && this.timer >= this.msPerFrame) {
        this.currentFrame = this.currentFrame === this.currentAnimFrames.length - 1 ? 0 : this.currentFrame + 1;
        this.timer = 0;
      }
      if (this.speedDrop && this.yPos === this.groundYPos) {
        this.speedDrop = false;
        this.setDuck(true);
      }
    }
    /**
     * Draw the t-rex to a particular position.
     */
    draw(x2, y3) {
      let sourceX = x2;
      let sourceY = y3;
      let sourceWidth = this.ducking && this.status !== 0 /* CRASHED */ ? this.config.widthDuck : this.config.width;
      let sourceHeight = this.config.height;
      const outputHeight = sourceHeight;
      if (this.altGameModeEnabled) {
        assert(this.config.widthCrashed);
      }
      const outputWidth = this.altGameModeEnabled && this.status === 0 /* CRASHED */ ? this.config.widthCrashed : this.config.width;
      const runnerImageSprite = this.resourceProvider.getRunnerImageSprite();
      assert(runnerImageSprite);
      if (this.altGameModeEnabled) {
        if (this.jumping && this.status !== 0 /* CRASHED */) {
          assert(this.config.widthJump);
          sourceWidth = this.config.widthJump;
        } else if (this.status === 0 /* CRASHED */) {
          assert(this.config.widthCrashed);
          sourceWidth = this.config.widthCrashed;
        }
      }
      if (IS_HIDPI) {
        sourceX *= 2;
        sourceY *= 2;
        sourceWidth *= 2;
        sourceHeight *= 2;
      }
      sourceX += this.spritePos.x;
      sourceY += this.spritePos.y;
      if (this.flashing) {
        if (this.timer < this.config.flashOn) {
          this.canvasCtx.globalAlpha = 0.5;
        } else if (this.timer > this.config.flashOff) {
          this.timer = 0;
        }
      }
      if (this.ducking && this.status !== 0 /* CRASHED */) {
        this.canvasCtx.drawImage(
          runnerImageSprite,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          this.xPos,
          this.yPos,
          this.config.widthDuck,
          outputHeight
        );
      } else if (this.altGameModeEnabled && this.jumping && this.status !== 0 /* CRASHED */) {
        assert(this.config.widthJump);
        const spriteDefinition = this.resourceProvider.getSpriteDefinition();
        assert(spriteDefinition);
        assert(spriteDefinition.tRex);
        const jumpOffset = spriteDefinition.tRex.jumping.xOffset * (IS_HIDPI ? 2 : 1);
        this.canvasCtx.drawImage(
          runnerImageSprite,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          this.xPos - jumpOffset,
          this.yPos,
          this.config.widthJump,
          outputHeight
        );
      } else {
        if (this.ducking && this.status === 0 /* CRASHED */) {
          this.xPos++;
        }
        this.canvasCtx.drawImage(
          runnerImageSprite,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          this.xPos,
          this.yPos,
          outputWidth,
          outputHeight
        );
      }
      this.canvasCtx.globalAlpha = 1;
    }
    /**
     * Sets a random time for the blink to happen.
     */
    setBlinkDelay() {
      this.blinkDelay = Math.ceil(Math.random() * BLINK_TIMING);
    }
    /**
     * Make t-rex blink at random intervals.
     * @param time Current time in milliseconds.
     */
    blink(time) {
      const deltaTime = time - this.animStartTime;
      if (deltaTime >= this.blinkDelay) {
        this.draw(this.currentAnimFrames[this.currentFrame], 0);
        if (this.currentFrame === 1) {
          this.setBlinkDelay();
          this.animStartTime = time;
          this.blinkCount++;
        }
      }
    }
    /**
     * Initialise a jump.
     */
    startJump(speed) {
      if (!this.jumping) {
        this.update(0, 2 /* JUMPING */);
        this.jumpVelocity = this.config.initialJumpVelocity - speed / 10;
        this.jumping = true;
        this.reachedMinHeight = false;
        this.speedDrop = false;
        if (this.config.invertJump) {
          this.minJumpHeight = this.groundYPos + this.config.minJumpHeight;
        }
      }
    }
    /**
     * Jump is complete, falling down.
     */
    endJump() {
      if (this.reachedMinHeight && this.jumpVelocity < this.config.dropVelocity) {
        this.jumpVelocity = this.config.dropVelocity;
      }
    }
    /**
     * Update frame for a jump.
     */
    updateJump(deltaTime) {
      const msPerFrame = animFrames[this.status].msPerFrame;
      const framesElapsed = deltaTime / msPerFrame;
      if (this.speedDrop) {
        this.yPos += Math.round(
          this.jumpVelocity * this.config.speedDropCoefficient * framesElapsed
        );
      } else if (this.config.invertJump) {
        this.yPos -= Math.round(this.jumpVelocity * framesElapsed);
      } else {
        this.yPos += Math.round(this.jumpVelocity * framesElapsed);
      }
      this.jumpVelocity += this.config.gravity * framesElapsed;
      if (this.config.invertJump && this.yPos > this.minJumpHeight || !this.config.invertJump && this.yPos < this.minJumpHeight || this.speedDrop) {
        this.reachedMinHeight = true;
      }
      if (this.config.invertJump && this.yPos > -this.config.maxJumpHeight || !this.config.invertJump && this.yPos < this.config.maxJumpHeight || this.speedDrop) {
        this.endJump();
      }
      if (this.config.invertJump && this.yPos < this.groundYPos || !this.config.invertJump && this.yPos > this.groundYPos) {
        this.reset();
        this.jumpCount++;
        if (this.resourceProvider.hasAudioCues) {
          const generatedSoundFx = this.resourceProvider.getGeneratedSoundFx();
          assert(generatedSoundFx);
          generatedSoundFx.loopFootSteps();
        }
      }
    }
    /**
     * Set the speed drop. Immediately cancels the current jump.
     */
    setSpeedDrop() {
      this.speedDrop = true;
      this.jumpVelocity = 1;
    }
    setDuck(isDucking) {
      if (isDucking && this.status !== 1 /* DUCKING */) {
        this.update(0, 1 /* DUCKING */);
        this.ducking = true;
      } else if (this.status === 1 /* DUCKING */) {
        this.update(0, 3 /* RUNNING */);
        this.ducking = false;
      }
    }
    /**
     * Reset the t-rex to running at start of game.
     */
    reset() {
      this.xPos = this.xInitialPos;
      this.yPos = this.groundYPos;
      this.jumpVelocity = 0;
      this.jumping = false;
      this.ducking = false;
      this.update(0, 3 /* RUNNING */);
      this.speedDrop = false;
      this.jumpCount = 0;
    }
    getCollisionBoxes() {
      return this.ducking ? collisionBoxes.ducking : collisionBoxes.running;
    }
  };

  // src/dino_game/offline.ts
  var defaultBaseConfig = {
    audiocueProximityThreshold: 190,
    audiocueProximityThresholdMobileA11y: 250,
    bgCloudSpeed: 0.2,
    bottomPad: 10,
    // Scroll Y threshold at which the game can be activated.
    canvasInViewOffset: -10,
    clearTime: 3e3,
    cloudFrequency: 0.5,
    fadeDuration: 1,
    flashDuration: 1e3,
    gameoverClearTime: 1200,
    initialJumpVelocity: 12,
    invertFadeDuration: 12e3,
    maxBlinkCount: 3,
    maxClouds: 6,
    maxObstacleLength: 3,
    maxObstacleDuplication: 2,
    resourceTemplateId: "audio-resources",
    speed: 6,
    speedDropCoefficient: 3,
    arcadeModeInitialTopPosition: 35,
    arcadeModeTopPositionPercent: 0.1
  };
  var normalModeConfig = {
    acceleration: 1e-3,
    audiocueProximityThreshold: 190,
    audiocueProximityThresholdMobileA11y: 250,
    gapCoefficient: 0.6,
    invertDistance: 700,
    maxSpeed: 13,
    mobileSpeedCoefficient: 1.2,
    speed: 6
  };
  var slowModeConfig = {
    acceleration: 5e-4,
    audiocueProximityThreshold: 170,
    audiocueProximityThresholdMobileA11y: 220,
    gapCoefficient: 0.3,
    invertDistance: 350,
    maxSpeed: 9,
    mobileSpeedCoefficient: 1.5,
    speed: 4.2
  };
  var RunnerSounds = /* @__PURE__ */ ((RunnerSounds2) => {
    RunnerSounds2["BUTTON_PRESS"] = "offline-sound-press";
    RunnerSounds2["HIT"] = "offline-sound-hit";
    RunnerSounds2["SCORE"] = "offline-sound-reached";
    return RunnerSounds2;
  })(RunnerSounds || {});
  var runnerKeycodes = {
    jump: [38, 32],
    // Up, spacebar
    duck: [40],
    // Down
    restart: [13]
    // Enter
  };
  var runnerInstance = null;
  var ARCADE_MODE_URL = "chrome://dino/";
  var RESOURCE_POSTFIX = "offline-resources-";
  var Runner = class _Runner {
    constructor(outerContainerId, configParam) {
      __publicField(this, "outerContainerEl");
      __publicField(this, "containerEl", null);
      // A div to intercept touch events. Only set while (playing && useTouch).
      __publicField(this, "touchController", null);
      __publicField(this, "canvas", null);
      __publicField(this, "canvasCtx", null);
      __publicField(this, "a11yStatusEl", null);
      __publicField(this, "slowSpeedCheckboxLabel", null);
      __publicField(this, "slowSpeedCheckbox", null);
      __publicField(this, "slowSpeedToggleEl", null);
      __publicField(this, "origImageSprite", null);
      __publicField(this, "altCommonImageSprite", null);
      __publicField(this, "altGameImageSprite", null);
      __publicField(this, "imageSprite", null);
      __publicField(this, "config");
      // Logical dimensions of the container.
      __publicField(this, "dimensions", DEFAULT_DIMENSIONS);
      __publicField(this, "gameType", null);
      __publicField(this, "spriteDefinition", spriteDefinitionByType.original);
      __publicField(this, "spriteDef", null);
      // Alt game mode state.
      __publicField(this, "altGameModeActive", false);
      __publicField(this, "altGameModeFlashTimer", null);
      __publicField(this, "altGameAssetsFailedToLoad", false);
      __publicField(this, "fadeInTimer", 0);
      // UI components.
      __publicField(this, "tRex", null);
      __publicField(this, "distanceMeter", null);
      __publicField(this, "gameOverPanel", null);
      __publicField(this, "horizon", null);
      __publicField(this, "msPerFrame", 1e3 / FPS);
      __publicField(this, "time", 0);
      __publicField(this, "distanceRan", 0);
      __publicField(this, "runningTime", 0);
      __publicField(this, "currentSpeed");
      __publicField(this, "resizeTimerId");
      __publicField(this, "raqId", 0);
      __publicField(this, "playCount", 0);
      // Whether the easter egg has been disabled. CrOS enterprise enrolled devices.
      __publicField(this, "isDisabled", loadTimeData.valueExists("disabledEasterEgg"));
      // Whether the easter egg has been activated.
      __publicField(this, "activated", false);
      // Whether the game is currently in play state.
      __publicField(this, "playing", false);
      __publicField(this, "playingIntro", false);
      __publicField(this, "crashed", false);
      __publicField(this, "paused", false);
      __publicField(this, "inverted", false);
      __publicField(this, "isDarkMode", false);
      __publicField(this, "updatePending", false);
      __publicField(this, "hasSlowdownInternal", false);
      __publicField(this, "hasAudioCuesInternal", false);
      __publicField(this, "highestScore", 0);
      __publicField(this, "syncHighestScore", false);
      __publicField(this, "invertTimer", 0);
      __publicField(this, "invertTrigger", false);
      __publicField(this, "soundFx", {});
      __publicField(this, "audioContext", null);
      __publicField(this, "generatedSoundFx", null);
      // Gamepad state.
      __publicField(this, "pollingGamepads", false);
      __publicField(this, "gamepadIndex");
      __publicField(this, "previousGamepad", null);
      const outerContainerElement = document.querySelector(outerContainerId);
      assert(outerContainerElement);
      this.outerContainerEl = outerContainerElement;
      this.config = configParam || Object.assign({}, defaultBaseConfig, normalModeConfig);
      this.currentSpeed = this.config.speed;
      if (this.isDisabled) {
        this.setupDisabledRunner();
        return;
      }
      if (this.isAltGameModeEnabled()) {
        this.initAltGameType();
      }
      window.initializeEasterEggHighScore = this.initializeHighScore.bind(this);
    }
    // Initialize the singleton instance of Runner. Should only be called once.
    static initializeInstance(outerContainerId, config) {
      assert(runnerInstance === null);
      runnerInstance = new _Runner(outerContainerId, config);
      if (!runnerInstance.isDisabled) {
        runnerInstance.loadImages();
      }
      return runnerInstance;
    }
    static getInstance() {
      assert(runnerInstance);
      return runnerInstance;
    }
    // GameStateProvider implementation.
    get hasSlowdown() {
      return this.hasSlowdownInternal;
    }
    // GameStateProvider implementation.
    get hasAudioCues() {
      return this.hasAudioCuesInternal;
    }
    // GameStateProvider implementation.
    get isPlaying() {
      return this.playing;
    }
    /**
     * Whether an alternative game mode is enabled, returns true if the load time
     * data specifies it and its assets loaded successfully. Returns false
     * otherwise.
     * GameStateProvider implementation.
     */
    isAltGameModeEnabled() {
      if (this.altGameAssetsFailedToLoad) {
        return false;
      }
      return loadTimeData.valueExists("enableAltGameMode");
    }
    // GeneratedSoundFxProvider implementation.
    getGeneratedSoundFx() {
      assert(this.generatedSoundFx);
      return this.generatedSoundFx;
    }
    // ImageSpriteProvider implementation.
    getSpriteDefinition() {
      return this.spriteDefinition;
    }
    // ImageSpriteProvider implementation.
    getOrigImageSprite() {
      assert(this.origImageSprite);
      return this.origImageSprite;
    }
    // ImageSpriteProvider implementation.
    getRunnerImageSprite() {
      assert(this.imageSprite);
      return this.imageSprite;
    }
    // ImageSpriteProvider implementation.
    getRunnerAltGameImageSprite() {
      return this.altGameImageSprite;
    }
    // ImageSpriteProvider implementation.
    getAltCommonImageSprite() {
      return this.altCommonImageSprite;
    }
    // ConfigProvider implementation.
    getConfig() {
      return this.config;
    }
    /**
     * Initialize alternative game type.
     */
    initAltGameType() {
      assert(loadTimeData.valueExists("altGameType"));
      if (GAME_TYPE.length > 0) {
        const parsedValue = Number.parseInt(loadTimeData.getValue("altGameType"), 10);
        const type = GAME_TYPE[parsedValue - 1];
        this.gameType = type || null;
      }
    }
    /**
     * For disabled instances, set up a snackbar with the disabled message.
     */
    setupDisabledRunner() {
      this.containerEl = document.createElement("div");
      this.containerEl.className = "snackbar" /* SNACKBAR */;
      this.containerEl.textContent = loadTimeData.getValue("disabledEasterEgg");
      this.outerContainerEl.appendChild(this.containerEl);
      document.addEventListener("keydown" /* KEYDOWN */, (e4) => {
        if (runnerKeycodes.jump.includes(e4.keyCode)) {
          assert(this.containerEl);
          this.containerEl.classList.add("snackbar-show" /* SNACKBAR_SHOW */);
          const iconElement = document.querySelector(".icon");
          assert(iconElement);
          iconElement.classList.add("icon-disabled" /* ICON_DISABLED */);
        }
      });
    }
    /**
     * Sets individual settings for debugging.
     */
    updateConfigSetting(setting, value) {
      this.config[setting] = value;
    }
    /**
     * Sets individual settings for debugging.
     */
    updateTrexConfigSetting(setting, value) {
      assert(this.tRex);
      switch (setting) {
        case "gravity":
        case "minJumpHeight":
        case "speedDropCoefficient":
          this.tRex.config[setting] = value;
          break;
        case "initialJumpVelocity":
          this.tRex.setJumpVelocity(value);
          break;
        case "speed":
          this.setSpeed(value);
          break;
        default:
          break;
      }
    }
    /**
     * Creates an on page image element from the base 64 encoded string source.
     * @param resourceName Name in data object,
     * @return The created element.
     */
    createImageElement(resourceName) {
      const imgSrc = loadTimeData.valueExists(resourceName) ? loadTimeData.getString(resourceName) : null;
      if (imgSrc) {
        const el = document.createElement("img");
        el.id = resourceName;
        el.src = imgSrc;
        const resourcesElement = document.getElementById("offline-resources");
        assert(resourcesElement);
        resourcesElement.appendChild(el);
        return el;
      }
      return null;
    }
    /**
     * Cache the appropriate image sprite from the page and get the sprite sheet
     * definition.
     */
    loadImages() {
      let scale = "1x";
      this.spriteDef = this.getSpriteDefinition().ldpi;
      if (IS_HIDPI) {
        scale = "2x";
        this.spriteDef = this.getSpriteDefinition().hdpi;
      }
      const imageSpriteElement = document.querySelector(
        `#${RESOURCE_POSTFIX + scale}`
      );
      assert(imageSpriteElement);
      this.imageSprite = imageSpriteElement;
      if (this.gameType) {
        this.altGameImageSprite = this.createImageElement("altGameSpecificImage" + scale);
        this.altCommonImageSprite = this.createImageElement("altGameCommonImage" + scale);
      }
      this.origImageSprite = this.getRunnerImageSprite();
      if (!this.getRunnerAltGameImageSprite() === null || this.getAltCommonImageSprite() === null) {
        this.altGameAssetsFailedToLoad = true;
        this.altGameModeActive = false;
      }
      if (this.getRunnerImageSprite().complete) {
        this.init();
      } else {
        this.getRunnerImageSprite().addEventListener(
          "load" /* LOAD */,
          this.init.bind(this)
        );
      }
    }
    /**
     * Load and decode base 64 encoded sounds.
     */
    loadSounds() {
      if (IS_IOS) {
        return;
      }
      this.audioContext = new AudioContext();
      const resourceTemplateElement = document.querySelector(
        `#${this.config.resourceTemplateId}`
      );
      assert(resourceTemplateElement);
      const resourceTemplate = resourceTemplateElement.content;
      for (const sound in RunnerSounds) {
        const audioElement = resourceTemplate.querySelector(
          `#${RunnerSounds[sound]}`
        );
        assert(audioElement);
        let soundSrc = audioElement.src;
        soundSrc = soundSrc.substr(soundSrc.indexOf(",") + 1);
        const buffer = decodeBase64ToArrayBuffer(soundSrc);
        this.audioContext.decodeAudioData(buffer, (audioBuffer) => {
          this.soundFx = {
            ...this.soundFx,
            [sound]: audioBuffer
          };
        });
      }
    }
    /**
     * Sets the game speed. Adjust the speed accordingly if on a smaller screen.
     */
    setSpeed(newSpeed) {
      const speed = newSpeed || this.currentSpeed;
      if (this.dimensions.width < DEFAULT_DIMENSIONS.width) {
        const mobileSpeed = this.hasSlowdown ? speed : speed * this.dimensions.width / DEFAULT_DIMENSIONS.width * this.config.mobileSpeedCoefficient;
        this.currentSpeed = mobileSpeed > speed ? speed : mobileSpeed;
      } else if (newSpeed) {
        this.currentSpeed = newSpeed;
      }
    }
    /**
     * Game initialiser.
     */
    init() {
      assert(this.spriteDef);
      const iconElement = document.querySelector(".icon-offline");
      assert(iconElement);
      iconElement.style.visibility = "hidden";
      if (this.isArcadeMode()) {
        document.title = document.title + " - " + getA11yString("dinoGameA11yAriaLabel" /* ARIA_LABEL */);
      }
      this.adjustDimensions();
      this.setSpeed();
      const ariaLabel = getA11yString("dinoGameA11yAriaLabel" /* ARIA_LABEL */);
      this.containerEl = document.createElement("div");
      this.containerEl.setAttribute("role", IS_MOBILE ? "button" : "application");
      this.containerEl.setAttribute("tabindex", "0");
      this.containerEl.setAttribute(
        "title",
        getA11yString("dinoGameA11yDescription" /* DESCRIPTION */)
      );
      this.containerEl.setAttribute("aria-label", ariaLabel);
      this.containerEl.className = "runner-container" /* CONTAINER */;
      this.canvas = createCanvas(
        this.containerEl,
        this.dimensions.width,
        this.dimensions.height
      );
      this.a11yStatusEl = document.createElement("span");
      this.a11yStatusEl.className = "offline-runner-live-region";
      this.a11yStatusEl.setAttribute("aria-live", "assertive");
      this.a11yStatusEl.textContent = "";
      this.slowSpeedCheckboxLabel = document.createElement("label");
      this.slowSpeedCheckboxLabel.className = "slow-speed-option hidden";
      this.slowSpeedCheckboxLabel.textContent = getA11yString("dinoGameA11ySpeedToggle" /* SPEED_LABEL */);
      this.slowSpeedCheckbox = document.createElement("input");
      this.slowSpeedCheckbox.setAttribute("type", "checkbox");
      this.slowSpeedCheckbox.setAttribute(
        "title",
        getA11yString("dinoGameA11ySpeedToggle" /* SPEED_LABEL */)
      );
      this.slowSpeedCheckbox.setAttribute("tabindex", "0");
      this.slowSpeedCheckbox.setAttribute("checked", "checked");
      this.slowSpeedToggleEl = document.createElement("span");
      this.slowSpeedToggleEl.className = "slow-speed-toggle";
      this.slowSpeedCheckboxLabel.appendChild(this.slowSpeedCheckbox);
      this.slowSpeedCheckboxLabel.appendChild(this.slowSpeedToggleEl);
      if (IS_IOS) {
        this.outerContainerEl.appendChild(this.a11yStatusEl);
      } else {
        this.containerEl.appendChild(this.a11yStatusEl);
      }
      const canvasContext = this.canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.canvasCtx.fillStyle = "#f7f7f7";
      this.canvasCtx.fill();
      updateCanvasScaling(this.canvas);
      this.horizon = new Horizon(
        this.canvas,
        this.spriteDef,
        this.dimensions,
        this.config.gapCoefficient,
        /* resourceProvider= */
        this
      );
      this.distanceMeter = new DistanceMeter(
        this.canvas,
        this.spriteDef.textSprite,
        this.dimensions.width,
        /* imageSpriteProvider= */
        this
      );
      this.tRex = new Trex(
        this.canvas,
        this.spriteDef.tRex,
        /* resourceProvider= */
        this
      );
      this.outerContainerEl.appendChild(this.containerEl);
      this.outerContainerEl.appendChild(this.slowSpeedCheckboxLabel);
      this.startListening();
      this.update();
      window.addEventListener(
        "resize" /* RESIZE */,
        this.debounceResize.bind(this)
      );
      const darkModeMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      this.isDarkMode = darkModeMediaQuery && darkModeMediaQuery.matches;
      darkModeMediaQuery.addListener((e4) => {
        this.isDarkMode = e4.matches;
      });
    }
    /**
     * Create the touch controller. A div that covers whole screen.
     */
    createTouchController() {
      this.touchController = document.createElement("div");
      this.touchController.className = "controller" /* TOUCH_CONTROLLER */;
      this.touchController.addEventListener("touchstart" /* TOUCHSTART */, this);
      this.touchController.addEventListener("touchend" /* TOUCHEND */, this);
      this.outerContainerEl.appendChild(this.touchController);
    }
    /**
     * Debounce the resize event.
     */
    debounceResize() {
      if (this.resizeTimerId === void 0) {
        this.resizeTimerId = setInterval(this.adjustDimensions.bind(this), 250);
      }
    }
    /**
     * Adjust game space dimensions on resize.
     */
    adjustDimensions() {
      clearInterval(this.resizeTimerId);
      this.resizeTimerId = void 0;
      const boxStyles = window.getComputedStyle(this.outerContainerEl);
      const padding = Number(
        boxStyles.paddingLeft.substr(0, boxStyles.paddingLeft.length - 2)
      );
      this.dimensions.width = this.outerContainerEl.offsetWidth - padding * 2;
      if (this.isArcadeMode()) {
        this.dimensions.width = Math.min(DEFAULT_DIMENSIONS.width, this.dimensions.width);
        if (this.activated) {
          this.setArcadeModeContainerScale();
        }
      }
      if (!this.activated) {
        this.setSpeed();
      }
      if (this.canvas) {
        assert(this.distanceMeter);
        assert(this.horizon);
        assert(this.tRex);
        assert(this.containerEl);
        this.canvas.width = this.dimensions.width;
        this.canvas.height = this.dimensions.height;
        updateCanvasScaling(this.canvas);
        this.distanceMeter.calcXpos(this.dimensions.width);
        this.clearCanvas();
        const hasExistingObstacles = this.horizon.obstacles.length > 0;
        this.horizon.update(
          0,
          0,
          hasExistingObstacles,
          /*showNightMode = */
          false
        );
        this.tRex.update(0);
        if (this.playing || this.crashed || this.paused) {
          this.containerEl.style.width = this.dimensions.width + "px";
          this.containerEl.style.height = this.dimensions.height + "px";
          this.distanceMeter.update(0, Math.ceil(this.distanceRan));
          this.stop();
        } else {
          this.tRex.draw(0, 0);
        }
        if (this.crashed && this.gameOverPanel) {
          this.gameOverPanel.updateDimensions(this.dimensions.width);
          this.gameOverPanel.draw(this.altGameModeActive, this.tRex);
        }
      }
    }
    /**
     * Play the game intro.
     * Canvas container width expands out to the full width.
     */
    playIntro() {
      if (!this.activated && !this.crashed) {
        assert(this.tRex);
        assert(this.containerEl);
        this.playingIntro = true;
        this.tRex.playingIntro = true;
        const keyframes = "@-webkit-keyframes intro { from { width:" + this.tRex.config.width + "px }to { width: " + this.dimensions.width + "px }}";
        const styleSheet = document.styleSheets[0];
        assert(styleSheet);
        styleSheet.insertRule(keyframes, 0);
        this.containerEl.addEventListener(
          "webkitAnimationEnd" /* ANIM_END */,
          this.startGame.bind(this)
        );
        this.containerEl.style.webkitAnimation = "intro .4s ease-out 1 both";
        this.containerEl.style.width = this.dimensions.width + "px";
        this.setPlayStatus(true);
        this.activated = true;
      } else if (this.crashed) {
        this.restart();
      }
    }
    /**
     * Update the game status to started.
     */
    startGame() {
      assert(this.containerEl);
      assert(this.tRex);
      if (this.isArcadeMode()) {
        this.setArcadeMode();
      }
      this.toggleSpeed();
      this.runningTime = 0;
      this.playingIntro = false;
      this.tRex.playingIntro = false;
      this.containerEl.style.webkitAnimation = "";
      this.playCount++;
      if (this.hasAudioCuesInternal) {
        this.getGeneratedSoundFx().background();
        this.containerEl.setAttribute("title", getA11yString("dinoGameA11yJump" /* JUMP */));
      }
      document.addEventListener(
        "visibilitychange" /* VISIBILITY */,
        this.onVisibilityChange.bind(this)
      );
      window.addEventListener(
        "blur" /* BLUR */,
        this.onVisibilityChange.bind(this)
      );
      window.addEventListener(
        "focus" /* FOCUS */,
        this.onVisibilityChange.bind(this)
      );
    }
    clearCanvas() {
      assert(this.canvasCtx);
      this.canvasCtx.clearRect(
        0,
        0,
        this.dimensions.width,
        this.dimensions.height
      );
    }
    /**
     * Checks whether the canvas area is in the viewport of the browser
     * through the current scroll position.
     */
    isCanvasInView() {
      assert(this.containerEl);
      return this.containerEl.getBoundingClientRect().top > this.config.canvasInViewOffset;
    }
    /**
     * Enable the alt game mode. Switching out the sprites.
     */
    enableAltGameMode() {
      this.imageSprite = this.getRunnerAltGameImageSprite();
      assert(this.gameType);
      assert(this.tRex);
      assert(this.horizon);
      this.spriteDefinition = spriteDefinitionByType[this.gameType];
      if (IS_HIDPI) {
        this.spriteDef = this.getSpriteDefinition().hdpi;
      } else {
        this.spriteDef = this.getSpriteDefinition().ldpi;
      }
      this.altGameModeActive = true;
      this.tRex.enableAltGameMode(this.spriteDef.tRex);
      this.horizon.enableAltGameMode(this.spriteDef);
      if (this.hasAudioCuesInternal) {
        this.getGeneratedSoundFx()?.background();
      }
    }
    /**
     * Update the game frame and schedules the next one.
     */
    update() {
      assert(this.tRex);
      this.updatePending = false;
      const now = getTimeStamp();
      let deltaTime = now - (this.time || now);
      if (this.altGameModeFlashTimer !== null) {
        if (this.altGameModeFlashTimer <= 0) {
          this.altGameModeFlashTimer = null;
          this.tRex.setFlashing(false);
          this.enableAltGameMode();
        } else if (this.altGameModeFlashTimer > 0) {
          this.altGameModeFlashTimer -= deltaTime;
          this.tRex.update(deltaTime);
          deltaTime = 0;
        }
      }
      this.time = now;
      if (window.__dinoKing && window.__dinoKing.preUpdate) {
        window.__dinoKing.preUpdate(this, deltaTime);
      }
      if (this.playing) {
        assert(this.distanceMeter);
        assert(this.horizon);
        assert(this.canvasCtx);
        this.clearCanvas();
        if (this.altGameModeActive && this.fadeInTimer <= this.config.fadeDuration) {
          this.fadeInTimer += deltaTime / 1e3;
          this.canvasCtx.globalAlpha = this.fadeInTimer;
        } else {
          this.canvasCtx.globalAlpha = 1;
        }
        if (this.tRex.jumping) {
          this.tRex.updateJump(deltaTime);
        }
        this.runningTime += deltaTime;
        const hasObstacles = this.runningTime > this.config.clearTime;
        if (this.tRex.jumpCount === 1 && !this.playingIntro) {
          this.playIntro();
        }
        if (this.playingIntro) {
          this.horizon.update(
            0,
            this.currentSpeed,
            hasObstacles,
            /* showNightMode = */
            false
          );
        } else if (!this.crashed) {
          const showNightMode = this.isDarkMode !== this.inverted;
          deltaTime = !this.activated ? 0 : deltaTime;
          this.horizon.update(
            deltaTime,
            this.currentSpeed,
            hasObstacles,
            showNightMode
          );
        }
        const firstObstacle = this.horizon.obstacles[0];
        let collision = hasObstacles && firstObstacle && this.checkForCollision(firstObstacle, this.tRex);
        if (window.__dinoKing && window.__dinoKing.resolveCollision) {
          collision = window.__dinoKing.resolveCollision(this, firstObstacle, collision);
        }
        if (this.hasAudioCuesInternal && hasObstacles) {
          assert(firstObstacle);
          const jumpObstacle = firstObstacle.typeConfig.type !== "collectable";
          if (!firstObstacle.jumpAlerted) {
            const threshold = this.config.audiocueProximityThreshold;
            const adjProximityThreshold = threshold + threshold * Math.log10(this.currentSpeed / this.config.speed);
            if (firstObstacle.xPos < adjProximityThreshold) {
              if (jumpObstacle) {
                this.getGeneratedSoundFx().jump();
              }
              firstObstacle.jumpAlerted = true;
            }
          }
        }
        if (this.isAltGameModeEnabled() && collision && firstObstacle && firstObstacle.typeConfig.type === "collectable") {
          this.horizon.removeFirstObstacle();
          this.tRex.setFlashing(true);
          collision = false;
          this.altGameModeFlashTimer = this.config.flashDuration;
          this.runningTime = 0;
          if (this.hasAudioCuesInternal) {
            this.getGeneratedSoundFx().collect();
          }
        }
        if (!collision) {
          this.distanceRan += this.currentSpeed * deltaTime / this.msPerFrame;
          if (this.currentSpeed < this.config.maxSpeed) {
            this.currentSpeed += this.config.acceleration;
          }
        } else {
          this.gameOver();
          if (window.__dinoKing && window.__dinoKing.onGameOver) {
            window.__dinoKing.onGameOver(this);
          }
        }
        const playAchievementSound = this.distanceMeter.update(deltaTime, Math.ceil(this.distanceRan));
        if (!this.hasAudioCuesInternal && playAchievementSound) {
          this.playSound(this.soundFx.SCORE);
        }
        if (!this.isAltGameModeEnabled()) {
          if (this.invertTimer > this.config.invertFadeDuration) {
            this.invertTimer = 0;
            this.invertTrigger = false;
            this.invert(false);
          } else if (this.invertTimer) {
            this.invertTimer += deltaTime;
          } else {
            const actualDistance = this.distanceMeter.getActualDistance(Math.ceil(this.distanceRan));
            if (actualDistance > 0) {
              this.invertTrigger = !(actualDistance % this.config.invertDistance);
              if (this.invertTrigger && this.invertTimer === 0) {
                this.invertTimer += deltaTime;
                this.invert(false);
              }
            }
          }
        }
      }
      if (window.__dinoKing && window.__dinoKing.render) {
        window.__dinoKing.render(this);
      }
      if (this.playing || !this.activated && this.tRex.blinkCount < this.config.maxBlinkCount) {
        this.tRex.update(deltaTime);
        this.scheduleNextUpdate();
      }
    }
    handleEvent(e4) {
      switch (e4.type) {
        case "keydown" /* KEYDOWN */:
        case "touchstart" /* TOUCHSTART */:
        case "pointerdown" /* POINTERDOWN */:
          this.onKeyDown(e4);
          break;
        case "keyup" /* KEYUP */:
        case "touchend" /* TOUCHEND */:
        case "pointerup" /* POINTERUP */:
          this.onKeyUp(e4);
          break;
        case "gamepadconnected" /* GAMEPADCONNECTED */:
          this.onGamepadConnected();
          break;
        default:
      }
    }
    /**
     * Initialize audio cues if activated by focus on the canvas element.
     */
    handleCanvasKeyPress(e4) {
      if (!this.activated && !this.hasAudioCuesInternal) {
        this.toggleSpeed();
        this.hasAudioCuesInternal = true;
        this.generatedSoundFx = new GeneratedSoundFx();
        this.config.clearTime *= 1.2;
      } else if (e4 instanceof KeyboardEvent && runnerKeycodes.jump.includes(e4.keyCode)) {
        this.onKeyDown(e4);
      }
    }
    /**
     * Prevent space key press from scrolling.
     */
    preventScrolling(e4) {
      if (e4.keyCode === 32) {
        e4.preventDefault();
      }
    }
    /**
     * Toggle speed setting if toggle is shown.
     */
    toggleSpeed() {
      if (this.hasAudioCuesInternal) {
        assert(this.slowSpeedCheckbox);
        const speedChange = this.hasSlowdown !== this.slowSpeedCheckbox.checked;
        if (speedChange) {
          assert(this.horizon);
          assert(this.tRex);
          this.hasSlowdownInternal = this.slowSpeedCheckbox.checked;
          const updatedConfig = this.hasSlowdown ? slowModeConfig : normalModeConfig;
          this.config = Object.assign(defaultBaseConfig, updatedConfig);
          this.currentSpeed = updatedConfig.speed;
          this.tRex.enableSlowConfig();
          this.horizon.adjustObstacleSpeed();
        }
        if (this.playing) {
          this.disableSpeedToggle(true);
        }
      }
    }
    /**
     * Show the speed toggle.
     * From focus event or when audio cues are activated.
     */
    showSpeedToggle(e4) {
      const isFocusEvent = e4 && e4.type === "focus";
      if (this.hasAudioCuesInternal || isFocusEvent) {
        assert(this.slowSpeedCheckboxLabel);
        this.slowSpeedCheckboxLabel.classList.toggle(
          HIDDEN_CLASS,
          isFocusEvent ? false : !this.crashed
        );
      }
    }
    /**
     * Disable the speed toggle.
     */
    disableSpeedToggle(disable) {
      assert(this.slowSpeedCheckbox);
      if (disable) {
        this.slowSpeedCheckbox.setAttribute("disabled", "disabled");
      } else {
        this.slowSpeedCheckbox.removeAttribute("disabled");
      }
    }
    /**
     * Bind relevant key / mouse / touch listeners.
     */
    startListening() {
      assert(this.containerEl);
      assert(this.canvas);
      this.containerEl.addEventListener(
        "keydown" /* KEYDOWN */,
        this.handleCanvasKeyPress.bind(this)
      );
      if (!IS_MOBILE) {
        this.containerEl.addEventListener(
          "focus" /* FOCUS */,
          this.showSpeedToggle.bind(this)
        );
      }
      this.canvas.addEventListener(
        "keydown" /* KEYDOWN */,
        this.preventScrolling.bind(this)
      );
      this.canvas.addEventListener(
        "keyup" /* KEYUP */,
        this.preventScrolling.bind(this)
      );
      document.addEventListener("keydown" /* KEYDOWN */, this);
      document.addEventListener("keyup" /* KEYUP */, this);
      this.containerEl.addEventListener("touchstart" /* TOUCHSTART */, this);
      document.addEventListener("pointerdown" /* POINTERDOWN */, this);
      document.addEventListener("pointerup" /* POINTERUP */, this);
      if (this.isArcadeMode()) {
        window.addEventListener("gamepadconnected" /* GAMEPADCONNECTED */, this);
      }
    }
    /**
     * Process keydown.
     */
    onKeyDown(e4) {
      if (IS_MOBILE && this.playing) {
        e4.preventDefault();
      }
      if (this.isCanvasInView()) {
        if (e4 instanceof KeyboardEvent && runnerKeycodes.jump.includes(e4.keyCode) && e4.target === this.slowSpeedCheckbox) {
          return;
        }
        if (!this.crashed && !this.paused) {
          const isMobileMousePointerDown = IS_MOBILE && e4 instanceof PointerEvent && e4.type === "pointerdown" /* POINTERDOWN */ && e4.pointerType === "mouse";
          const isMobileMouseInput = isMobileMousePointerDown && (e4.target === this.containerEl || IS_IOS && (e4.target === this.touchController || e4.target === this.canvas));
          const isMobileMouseClick = isMobileMousePointerDown && !isMobileMouseInput && e4.button === 0 && (e4.target === this.canvas || e4.target === this.touchController);
          assert(this.tRex);
          if (e4 instanceof KeyboardEvent && runnerKeycodes.jump.includes(e4.keyCode) || e4.type === "touchstart" /* TOUCHSTART */ || isMobileMouseInput || isMobileMouseClick) {
            e4.preventDefault();
            if (!this.playing) {
              if (!this.touchController && e4.type === "touchstart" /* TOUCHSTART */) {
                this.createTouchController();
              }
              if (isMobileMouseInput) {
                this.handleCanvasKeyPress(e4);
              }
              this.loadSounds();
              this.setPlayStatus(true);
              this.update();
              if (window.errorPageController) {
                window.errorPageController.trackEasterEgg();
              }
            }
            if (!this.tRex.jumping && !this.tRex.ducking) {
              if (this.hasAudioCuesInternal) {
                this.getGeneratedSoundFx().cancelFootSteps();
              } else {
                this.playSound(this.soundFx.BUTTON_PRESS);
              }
              this.tRex.startJump(this.currentSpeed);
            }
          } else if (this.playing && e4 instanceof KeyboardEvent && runnerKeycodes.duck.includes(e4.keyCode)) {
            e4.preventDefault();
            if (this.tRex.jumping) {
              this.tRex.setSpeedDrop();
            } else if (!this.tRex.jumping && !this.tRex.ducking) {
              this.tRex.setDuck(true);
            }
          }
        }
      }
    }
    /**
     * Process key up.
     */
    onKeyUp(e4) {
      assert(this.tRex);
      const keyCode = "keyCode" in e4 ? e4.keyCode : 0;
      const isjumpKey = runnerKeycodes.jump.includes(keyCode) || e4.type === "touchend" /* TOUCHEND */ || e4.type === "pointerup" /* POINTERUP */;
      if (this.isRunning() && isjumpKey) {
        this.tRex.endJump();
      } else if (runnerKeycodes.duck.includes(keyCode)) {
        this.tRex.speedDrop = false;
        this.tRex.setDuck(false);
      } else if (this.crashed) {
        const deltaTime = getTimeStamp() - this.time;
        if (this.isCanvasInView() && (runnerKeycodes.restart.includes(keyCode) || this.isLeftClickOnCanvas(e4) || deltaTime >= this.config.gameoverClearTime && runnerKeycodes.jump.includes(keyCode))) {
          this.handleGameOverClicks(e4);
        }
      } else if (this.paused && isjumpKey) {
        this.tRex.reset();
        this.play();
      }
    }
    /**
     * Process gamepad connected event.
     */
    onGamepadConnected() {
      if (!this.pollingGamepads) {
        this.pollGamepadState();
      }
    }
    /**
     * rAF loop for gamepad polling.
     */
    pollGamepadState() {
      const gamepads = navigator.getGamepads();
      this.pollActiveGamepad(gamepads);
      this.pollingGamepads = true;
      requestAnimationFrame(this.pollGamepadState.bind(this));
    }
    /**
     * Polls for a gamepad with the jump button pressed. If one is found this
     * becomes the "active" gamepad and all others are ignored.
     */
    pollForActiveGamepad(gamepads) {
      for (const [i5, gamepad] of gamepads.entries()) {
        if (gamepad && gamepad.buttons.length > 0 && gamepad.buttons[0].pressed) {
          this.gamepadIndex = i5;
          this.pollActiveGamepad(gamepads);
          return;
        }
      }
    }
    /**
     * Polls the chosen gamepad for button presses and generates KeyboardEvents
     * to integrate with the rest of the game logic.
     */
    pollActiveGamepad(gamepads) {
      if (this.gamepadIndex === void 0) {
        this.pollForActiveGamepad(gamepads);
        return;
      }
      const gamepad = gamepads[this.gamepadIndex];
      if (!gamepad) {
        this.gamepadIndex = void 0;
        this.pollForActiveGamepad(gamepads);
        return;
      }
      this.pollGamepadButton(gamepad, 0, 38);
      if (gamepad.buttons.length >= 2) {
        this.pollGamepadButton(gamepad, 1, 40);
      }
      if (gamepad.buttons.length >= 10) {
        this.pollGamepadButton(gamepad, 9, 13);
      }
      this.previousGamepad = gamepad;
    }
    /**
     * Generates a key event based on a gamepad button.
     */
    pollGamepadButton(gamepad, buttonIndex, keyCode) {
      const state = gamepad.buttons[buttonIndex]?.pressed || false;
      let previousState = false;
      if (this.previousGamepad) {
        previousState = this.previousGamepad.buttons[buttonIndex]?.pressed || false;
      }
      if (state !== previousState) {
        const e4 = new KeyboardEvent(
          state ? "keydown" /* KEYDOWN */ : "keyup" /* KEYUP */,
          { keyCode }
        );
        document.dispatchEvent(e4);
      }
    }
    /**
     * Handle interactions on the game over screen state.
     * A user is able to tap the high score twice to reset it.
     */
    handleGameOverClicks(e4) {
      if (e4.target !== this.slowSpeedCheckbox) {
        assert(this.distanceMeter);
        e4.preventDefault();
        if (this.distanceMeter.hasClickedOnHighScore(e4) && this.highestScore) {
          if (this.distanceMeter.isHighScoreFlashing()) {
            this.saveHighScore(0, true);
            this.distanceMeter.resetHighScore();
          } else {
            this.distanceMeter.startHighScoreFlashing();
          }
        } else {
          this.distanceMeter.cancelHighScoreFlashing();
          this.restart();
        }
      }
    }
    /**
     * Returns whether the event was a left click on canvas.
     * On Windows right click is registered as a click.
     */
    isLeftClickOnCanvas(e4) {
      if (!(e4 instanceof MouseEvent)) {
        return false;
      }
      return e4.button != null && e4.button < 2 && e4.type === "pointerup" /* POINTERUP */ && (e4.target === this.canvas || IS_MOBILE && this.hasAudioCuesInternal && e4.target === this.containerEl);
    }
    /**
     * RequestAnimationFrame wrapper.
     */
    scheduleNextUpdate() {
      if (!this.updatePending) {
        this.updatePending = true;
        this.raqId = requestAnimationFrame(this.update.bind(this));
      }
    }
    /**
     * Whether the game is running.
     */
    isRunning() {
      return !!this.raqId;
    }
    /**
     * Set the initial high score as stored in the user's profile.
     */
    initializeHighScore(highScore) {
      assert(this.distanceMeter);
      this.syncHighestScore = true;
      highScore = Math.ceil(highScore);
      if (highScore < this.highestScore) {
        if (window.errorPageController) {
          window.errorPageController.updateEasterEggHighScore(this.highestScore);
        }
        return;
      }
      this.highestScore = highScore;
      this.distanceMeter.setHighScore(this.highestScore);
    }
    /**
     * Sets the current high score and saves to the profile if available.
     * @param distanceRan Total distance ran.
     * @param  resetScore Whether to reset the score.
     */
    saveHighScore(distanceRan, resetScore) {
      assert(this.distanceMeter);
      this.highestScore = Math.ceil(distanceRan);
      this.distanceMeter.setHighScore(this.highestScore);
      if (this.syncHighestScore && window.errorPageController) {
        if (resetScore) {
          window.errorPageController.resetEasterEggHighScore();
        } else {
          window.errorPageController.updateEasterEggHighScore(this.highestScore);
        }
      }
    }
    /**
     * Game over state.
     */
    gameOver() {
      assert(this.distanceMeter);
      assert(this.tRex);
      assert(this.containerEl);
      this.playSound(this.soundFx.HIT);
      vibrate(200);
      this.stop();
      this.crashed = true;
      this.distanceMeter.achievement = false;
      this.tRex.update(100, 0 /* CRASHED */);
      if (!this.gameOverPanel) {
        const origSpriteDef = IS_HIDPI ? spriteDefinitionByType.original.hdpi : spriteDefinitionByType.original.ldpi;
        if (this.canvas) {
          if (this.isAltGameModeEnabled()) {
            this.gameOverPanel = new GameOverPanel(
              this.canvas,
              origSpriteDef.textSprite,
              origSpriteDef.restart,
              this.dimensions,
              /* imageSpriteProvider= */
              this,
              origSpriteDef.altGameEnd,
              this.altGameModeActive
            );
          } else {
            this.gameOverPanel = new GameOverPanel(
              this.canvas,
              origSpriteDef.textSprite,
              origSpriteDef.restart,
              this.dimensions,
              /* imageSpriteProvider= */
              this
            );
          }
        }
      }
      assert(this.gameOverPanel);
      this.gameOverPanel.draw(this.altGameModeActive, this.tRex);
      if (this.distanceRan > this.highestScore) {
        this.saveHighScore(this.distanceRan);
      }
      this.time = getTimeStamp();
      if (this.hasAudioCuesInternal) {
        this.getGeneratedSoundFx().stopAll();
        assert(this.containerEl);
        this.announcePhrase(
          getA11yString("dinoGameA11yGameOver" /* GAME_OVER */).replace(
            "$1",
            this.distanceMeter.getActualDistance(this.distanceRan).toString()
          ) + " " + getA11yString("dinoGameA11yHighScore" /* HIGH_SCORE */).replace(
            "$1",
            this.distanceMeter.getActualDistance(this.highestScore).toString()
          )
        );
        this.containerEl.setAttribute(
          "title",
          getA11yString("dinoGameA11yAriaLabel" /* ARIA_LABEL */)
        );
      }
      this.showSpeedToggle();
      this.disableSpeedToggle(false);
    }
    stop() {
      this.setPlayStatus(false);
      this.paused = true;
      cancelAnimationFrame(this.raqId);
      this.raqId = 0;
      if (this.hasAudioCuesInternal) {
        this.getGeneratedSoundFx().stopAll();
      }
    }
    play() {
      if (!this.crashed) {
        assert(this.tRex);
        this.setPlayStatus(true);
        this.paused = false;
        this.tRex.update(0, 3 /* RUNNING */);
        this.time = getTimeStamp();
        this.update();
        if (this.hasAudioCuesInternal) {
          this.getGeneratedSoundFx().background();
        }
      }
    }
    restart() {
      if (!this.raqId) {
        assert(this.containerEl);
        assert(this.gameOverPanel);
        assert(this.tRex);
        assert(this.horizon);
        assert(this.distanceMeter);
        this.playCount++;
        this.runningTime = 0;
        this.setPlayStatus(true);
        this.toggleSpeed();
        this.paused = false;
        this.crashed = false;
        this.distanceRan = 0;
        this.setSpeed(this.config.speed);
        this.time = getTimeStamp();
        this.containerEl.classList.remove("crashed" /* CRASHED */);
        this.clearCanvas();
        this.distanceMeter.reset();
        this.horizon.reset();
        this.tRex.reset();
        this.playSound(this.soundFx.BUTTON_PRESS);
        this.invert(true);
        this.update();
        this.gameOverPanel.reset();
        if (this.hasAudioCuesInternal) {
          this.getGeneratedSoundFx().background();
        }
        this.containerEl.setAttribute("title", getA11yString("dinoGameA11yJump" /* JUMP */));
        this.announcePhrase(getA11yString("dinoGameA11yStartGame" /* STARTED */));
      }
    }
    setPlayStatus(isPlaying) {
      if (this.touchController) {
        this.touchController.classList.toggle(HIDDEN_CLASS, !isPlaying);
      }
      this.playing = isPlaying;
    }
    /**
     * Whether the game should go into arcade mode.
     */
    isArcadeMode() {
      return document.title.startsWith(ARCADE_MODE_URL, IS_RTL ? 1 : 0);
    }
    /**
     * Hides offline messaging for a fullscreen game only experience.
     */
    setArcadeMode() {
      document.body.classList.add("arcade-mode" /* ARCADE_MODE */);
      this.setArcadeModeContainerScale();
    }
    /**
     * Sets the scaling for arcade mode.
     */
    setArcadeModeContainerScale() {
      assert(this.containerEl);
      const windowHeight = window.innerHeight;
      const scaleHeight = windowHeight / this.dimensions.height;
      const scaleWidth = window.innerWidth / this.dimensions.width;
      const scale = Math.max(1, Math.min(scaleHeight, scaleWidth));
      const scaledCanvasHeight = this.dimensions.height * scale;
      const translateY = Math.ceil(Math.max(
        0,
        (windowHeight - scaledCanvasHeight - this.config.arcadeModeInitialTopPosition) * this.config.arcadeModeTopPositionPercent
      )) * window.devicePixelRatio;
      const cssScale = IS_RTL ? -scale + "," + scale : scale;
      this.containerEl.style.transform = "scale(" + cssScale + ") translateY(" + translateY + "px)";
    }
    /**
     * Pause the game if the tab is not in focus.
     */
    onVisibilityChange(e4) {
      if (document.hidden || e4.type === "blur" || document.visibilityState !== "visible") {
        this.stop();
      } else if (!this.crashed) {
        assert(this.tRex);
        this.tRex.reset();
        this.play();
      }
    }
    /**
     * Play a sound.
     */
    playSound(soundBuffer) {
      if (soundBuffer) {
        assert(this.audioContext);
        const sourceNode = this.audioContext.createBufferSource();
        sourceNode.buffer = soundBuffer;
        sourceNode.connect(this.audioContext.destination);
        sourceNode.start(0);
      }
    }
    /**
     * Inverts the current page / canvas colors.
     * @param reset Whether to reset colors.
     */
    invert(reset) {
      const htmlEl = document.firstElementChild;
      assert(htmlEl);
      if (reset) {
        htmlEl.classList.toggle("inverted" /* INVERTED */, false);
        this.invertTimer = 0;
        this.inverted = false;
      } else {
        this.inverted = htmlEl.classList.toggle("inverted" /* INVERTED */, this.invertTrigger);
      }
    }
    /**
     * For screen readers make an announcement to the live region.
     * @param phrase Sentence to speak.
     */
    announcePhrase(phrase) {
      if (this.a11yStatusEl) {
        this.a11yStatusEl.textContent = "";
        this.a11yStatusEl.textContent = phrase;
      }
    }
    /**
     * Check for a collision.
     * @param obstacle Obstacle object.
     * @param tRex T-rex object.
     * @param canvasCtx Optional canvas context for drawing collision boxes.
     */
    checkForCollision(obstacle, tRex, canvasCtx) {
      const tRexBox = new CollisionBox(
        tRex.xPos + 1,
        tRex.yPos + 1,
        tRex.config.width - 2,
        tRex.config.height - 2
      );
      const obstacleBox = new CollisionBox(
        obstacle.xPos + 1,
        obstacle.yPos + 1,
        obstacle.typeConfig.width * obstacle.size - 2,
        obstacle.typeConfig.height - 2
      );
      if (canvasCtx) {
        drawCollisionBoxes(canvasCtx, tRexBox, obstacleBox);
      }
      if (boxCompare(tRexBox, obstacleBox)) {
        const collisionBoxes2 = obstacle.collisionBoxes;
        let tRexCollisionBoxes = [];
        if (this.isAltGameModeEnabled()) {
          const runnerSpriteDefinition = this.getSpriteDefinition();
          assert(runnerSpriteDefinition);
          assert(runnerSpriteDefinition.tRex);
          tRexCollisionBoxes = runnerSpriteDefinition.tRex.collisionBoxes;
        } else {
          tRexCollisionBoxes = tRex.getCollisionBoxes();
        }
        for (const tRexCollisionBox of tRexCollisionBoxes) {
          for (const obstacleCollixionBox of collisionBoxes2) {
            const adjTrexBox = createAdjustedCollisionBox(tRexCollisionBox, tRexBox);
            const adjObstacleBox = createAdjustedCollisionBox(obstacleCollixionBox, obstacleBox);
            const crashed = boxCompare(adjTrexBox, adjObstacleBox);
            if (canvasCtx) {
              drawCollisionBoxes(canvasCtx, adjTrexBox, adjObstacleBox);
            }
            if (crashed) {
              return [adjTrexBox, adjObstacleBox];
            }
          }
        }
      }
      return null;
    }
  };
  function updateCanvasScaling(canvas, width, height) {
    const context = canvas.getContext("2d");
    assert(context);
    const devicePixelRatio = Math.floor(window.devicePixelRatio) || 1;
    const backingStoreRatio = "webkitBackingStorePixelRatio" in context ? Math.floor(context.webkitBackingStorePixelRatio) : 1;
    const ratio = devicePixelRatio / backingStoreRatio;
    if (devicePixelRatio !== backingStoreRatio) {
      const oldWidth = width || canvas.width;
      const oldHeight = height || canvas.height;
      canvas.width = oldWidth * ratio;
      canvas.height = oldHeight * ratio;
      canvas.style.width = oldWidth + "px";
      canvas.style.height = oldHeight + "px";
      context.scale(ratio, ratio);
      return true;
    } else if (devicePixelRatio === 1) {
      canvas.style.width = canvas.width + "px";
      canvas.style.height = canvas.height + "px";
    }
    return false;
  }
  function getA11yString(stringName) {
    return loadTimeData.valueExists(stringName) ? loadTimeData.getString(stringName) : "";
  }
  function vibrate(duration) {
    if (IS_MOBILE && window.navigator.vibrate) {
      window.navigator.vibrate(duration);
    }
  }
  function createCanvas(container, width, height, classname) {
    const canvas = document.createElement("canvas");
    canvas.className = classname ? "runner-canvas " + classname : "runner-canvas" /* CANVAS */;
    canvas.width = width;
    canvas.height = height;
    container.appendChild(canvas);
    return canvas;
  }
  function decodeBase64ToArrayBuffer(base64String) {
    const len = base64String.length / 4 * 3;
    const str = atob(base64String);
    const arrayBuffer = new ArrayBuffer(len);
    const bytes = new Uint8Array(arrayBuffer);
    for (let i5 = 0; i5 < len; i5++) {
      bytes[i5] = str.charCodeAt(i5);
    }
    return bytes.buffer;
  }
  function createAdjustedCollisionBox(box, adjustment) {
    return new CollisionBox(
      box.x + adjustment.x,
      box.y + adjustment.y,
      box.width,
      box.height
    );
  }
  function drawCollisionBoxes(canvasCtx, tRexBox, obstacleBox) {
    canvasCtx.save();
    canvasCtx.strokeStyle = "#f00";
    canvasCtx.strokeRect(tRexBox.x, tRexBox.y, tRexBox.width, tRexBox.height);
    canvasCtx.strokeStyle = "#0f0";
    canvasCtx.strokeRect(
      obstacleBox.x,
      obstacleBox.y,
      obstacleBox.width,
      obstacleBox.height
    );
    canvasCtx.restore();
  }
  function boxCompare(tRexBox, obstacleBox) {
    const tRexBoxX = tRexBox.x;
    const tRexBoxY = tRexBox.y;
    const obstacleBoxX = obstacleBox.x;
    const obstacleBoxY = obstacleBox.y;
    if (tRexBoxX < obstacleBoxX + obstacleBox.width && tRexBoxX + tRexBox.width > obstacleBoxX && tRexBoxY < obstacleBoxY + obstacleBox.height && tRexBox.height + tRexBoxY > obstacleBoxY) {
      return true;
    }
    return false;
  }

  // src/neterror.ts
  var showingDetails = false;
  var lastData = null;
  var dinoGameInitialized = false;
  function toggleHelpBox() {
    showingDetails = !showingDetails;
    assert(lastData);
    D(getHtml(lastData, showingDetails), getRequiredElement("content"));
  }
  function diagnoseErrors() {
    if (window.errorPageController) {
      window.errorPageController.diagnoseErrorsButtonClick();
    }
  }
  function portalSignin() {
    if (window.errorPageController) {
      window.errorPageController.portalSigninButtonClick();
    }
  }
  var isSubFrame = false;
  if (window.top.location !== window.location) {
    document.documentElement.setAttribute("subframe", "");
    isSubFrame = true;
  }
  function updateForDnsProbe(newData) {
    updateInitialInstruction(newData);
    onTemplateDataReceived(newData);
  }
  function getMainFrameErrorCssClass(showingDetails2) {
    return showingDetails2 ? "showing-details" : "";
  }
  function getMainFrameErrorIconCssClass(data) {
    return isSubFrame ? "" : data.iconClass;
  }
  function getSubFrameErrorIconCssClass(data) {
    return isSubFrame ? data.iconClass : "";
  }
  function shouldShowSuggestionsSummaryList(data) {
    return !!data.suggestionsSummaryList && data.suggestionsSummaryList.length > 0;
  }
  function getSuggestionsSummaryItemCssClass(data) {
    assert(data.suggestionsSummaryList);
    return data.suggestionsSummaryList.length === 1 ? "single-suggestion" : "";
  }
  function reloadButtonClick(e4) {
    const url = e4.target.dataset["url"];
    if (window.errorPageController) {
      window.errorPageController.reloadButtonClick();
    } else {
      assert(url);
      window.location.href = url;
    }
  }
  function downloadButtonClick() {
    if (window.errorPageController) {
      window.errorPageController.downloadButtonClick();
      const downloadButton = getRequiredElement(
        "download-button"
      );
      downloadButton.disabled = true;
      downloadButton.textContent = downloadButton.disabledText;
    }
  }
  function detailsButtonClick() {
    if (window.errorPageController) {
      window.errorPageController.detailsButtonClick();
    }
    toggleHelpBox();
  }
  function setAutoFetchState(scheduled, canSchedule) {
    getRequiredElement("cancel-save-page-button").classList.toggle(HIDDEN_CLASS, !scheduled);
    getRequiredElement("save-page-for-later-button").classList.toggle(HIDDEN_CLASS, scheduled || !canSchedule);
  }
  function savePageLaterClick() {
    assert(window.errorPageController);
    window.errorPageController.savePageForLater();
  }
  function cancelSavePageClick() {
    assert(window.errorPageController);
    window.errorPageController.cancelSavePage();
    setAutoFetchState(false, true);
  }
  function shouldShowControlButtons(data) {
    const downloadButtonVisible = !!data.downloadButton && !!data.downloadButton.msg;
    const reloadButtonVisible = !!data.reloadButton && !!data.reloadButton.msg;
    return reloadButtonVisible || downloadButtonVisible;
  }
  function shouldShowDetailsButton(data) {
    return !!data.suggestionsDetails && data.suggestionsDetails.length > 0;
  }
  function getDetailsButtonCssClass(data) {
    return shouldShowControlButtons(data) ? "" : "singular";
  }
  function getDetailsButtonText(data, showingDetails2) {
    assert(data.details);
    assert(data.hideDetails);
    return showingDetails2 ? data.hideDetails : data.details;
  }
  function getButtonsCssClass() {
    let primaryControlOnLeft = true;
    primaryControlOnLeft = false;
    return primaryControlOnLeft ? "suggested-left" : "suggested-right";
  }
  function updateInitialInstruction(data) {
    if (!data.isOfflineError) {
      return;
    }
    if (navigator.maxTouchPoints === 0) {
      data.heading.msg = data.dinoGameInstructionsKeyboard;
      data.dinoGameA11yAriaLabel = data.dinoGameA11yAriaLabelKeyboard;
    } else if (window.matchMedia("(hover: hover)").matches) {
      data.heading.msg = data.dinoGameInstructionsHybrid;
      data.dinoGameA11yAriaLabel = data.dinoGameA11yAriaLabelHybrid;
    } else {
      data.heading.msg = data.dinoGameInstructionsTouch;
      data.dinoGameA11yAriaLabel = data.dinoGameA11yAriaLabelTouch;
    }
  }
  function onDocumentLoad() {
    const data = window.loadTimeDataRaw;
    updateInitialInstruction(data);
    onTemplateDataReceived(data);
  }
  function onTemplateDataReceived(newData) {
    lastData = newData;
    D(getHtml(lastData, showingDetails), getRequiredElement("content"));
    if (!isSubFrame && newData.iconClass === "icon-offline") {
      document.documentElement.classList.add("offline");
      if (!dinoGameInitialized) {
        loadTimeData.data = newData;
        Runner.initializeInstance(".interstitial-wrapper");
        dinoGameInitialized = true;
      }
    }
  }
  function getHtml(data, showingDetails2) {
    return b2`
    <div id="main-frame-error" class="interstitial-wrapper ${getMainFrameErrorCssClass(showingDetails2)}">
      <div id="main-content">
        <div class="icon ${getMainFrameErrorIconCssClass(data)}"></div>
        <div id="main-message">
          <h1>
            <span .innerHTML="${data.heading.msg}"></span>
          </h1>
          ${data.summary ? b2`
            <p .innerHTML="${data.summary.msg}"></p>
          ` : ""}

          ${shouldShowSuggestionsSummaryList(data) ? b2`
            <div id="suggestions-list">
              <p>${data.suggestionsSummaryListHeader}</p>
              <ul class="${getSuggestionsSummaryItemCssClass(data)}">
                ${data.suggestionsSummaryList.map((item) => b2`
                  <li .innerHTML="${item.summary}"></li>
                `)}
              </ul>
            </div>
          ` : ""}

          <div class="error-code">${data.errorCode}</div>

          ${data.savePageLater ? b2`
            <div id="save-page-for-later-button">
              <a class="link-button" @click="${savePageLaterClick}">
                ${data.savePageLater.savePageMsg}
              </a>
            </div>
            <div id="cancel-save-page-button" class="hidden"
                @click="${cancelSavePageClick}"
                .innerHTML="${data.savePageLater.cancelMsg}">
            </div>
          ` : ""}
        </div>
      </div>
      <div id="buttons" class="nav-wrapper ${getButtonsCssClass()}">
        <div id="control-buttons" ?hidden="${!shouldShowControlButtons(data)}">
          ${data.reloadButton ? b2`
            <button id="reload-button"
                class="blue-button text-button"
                @click="${reloadButtonClick}"
                data-url="${data.reloadButton.reloadUrl}">
              ${data.reloadButton.msg}
            </button>
          ` : ""}
          ${data.downloadButton ? b2`
            <button id="download-button"
                class="blue-button text-button"
                @click="${downloadButtonClick}"
                .disabledText="${data.downloadButton.disabledMsg}">
              ${data.downloadButton.msg}
            </button>
          ` : ""}
        </div>
        ${shouldShowDetailsButton(data) ? b2`
          <button id="details-button" class="secondary-button text-button
              small-link ${getDetailsButtonCssClass(data)}"
              @click="${detailsButtonClick}">
            ${getDetailsButtonText(data, showingDetails2)}
          </button>
        ` : ""}
      </div>
      ${data.suggestionsDetails ? b2`
        <div id="details">
          ${data.suggestionsDetails.map((item) => b2`
            <div class="suggestions">
              <div class="suggestion-header" .innerHTML="${item.header}"></div>
              <div class="suggestion-body" .innerHTML="${item.body}"></div>
            </div>
          `)}
        </div>
      ` : ""}
    </div>
    ${data.summary ? b2`
      <div id="sub-frame-error">
        <!-- Show details when hovering over the icon, in case the details are
             hidden because they're too large. -->
        <div class="icon ${getSubFrameErrorIconCssClass(data)}"></div>
        <div id="sub-frame-error-details" .innerHTML="${data.summary.msg}">
        </div>
      </div>
    ` : ""}
  `;
  }
  Object.assign(window, {
    diagnoseErrors,
    portalSignin,
    toggleHelpBox,
    updateForDnsProbe,
    updateInitialInstruction
  });
  document.addEventListener("DOMContentLoaded", onDocumentLoad);

  // ---------------------------------------------------------------------------
  // Dino King patch (the only code added to the upstream bundle).
  // Exposes internals and forwards a few lifecycle points to an optional
  // `window.__dinoKing` object. Everything is a no-op when the object is
  // absent, so the game is byte-for-byte equivalent to chrome://dino.
  // ---------------------------------------------------------------------------
  window.DinoGame = {
    Runner,
    DEFAULT_DIMENSIONS,
    FPS,
    RESOURCE_POSTFIX,
    spriteDefinitionByType,
    getRandomNum,
    getTimeStamp,
    loadTimeData,
    get instance() { return runnerInstance; }
  };
  if (window.__dinoKing && typeof window.__dinoKing.init === "function") {
    window.__dinoKing.init(window.DinoGame);
  }
})();
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/

  