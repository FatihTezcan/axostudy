// Tasarım taslaklarını tarayıcıda tek başına çalıştırmak için küçük şablon motoru.
// {{yol}} boşlukları, <sc-for>, <sc-if> ve onClick="{{fn}}" olaylarını destekler.
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(o) { Object.assign(this.state, typeof o === 'function' ? o(this.state) : o); this._r && this._r(); }
    forceUpdate() { this._r && this._r(); }
  }
  window.DCLogic = DCLogic;

  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  function resolve(path, scope) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
  }
  const str = (v) => (v == null || v === false ? '' : String(v));
  function bind(el, type, fn) {
    el._h = el._h || {}; el._b = el._b || {};
    el._h[type] = fn;
    if (!el._b[type]) { el._b[type] = true; el.addEventListener(type, (e) => el._h[type] && el._h[type](e)); }
  }
  function process(node, scope) {
    if (node.nodeType === 3) { node.nodeValue = node.nodeValue.replace(HOLE, (_, p) => str(resolve(p, scope))); return [node]; }
    if (node.nodeType !== 1) return [node];
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      const list = resolve(node.getAttribute('list').replace(WHOLE, '$1'), scope) || [];
      const as = node.getAttribute('as') || 'item';
      const out = [];
      list.forEach((item, i) => {
        const s = Object.assign({}, scope, { [as]: item, $index: i });
        [...node.childNodes].forEach((c) => out.push(...process(c.cloneNode(true), s)));
      });
      return out;
    }
    if (tag === 'sc-if') {
      if (!resolve(node.getAttribute('value').replace(WHOLE, '$1'), scope)) return [];
      const out = [];
      [...node.childNodes].forEach((c) => out.push(...process(c.cloneNode(true), scope)));
      return out;
    }
    [...node.attributes].forEach((a) => {
      const n = a.name;
      if (n.startsWith('hint-')) { node.removeAttribute(n); return; }
      const m = a.value.match(WHOLE);
      if (n.startsWith('on')) { node.removeAttribute(n); if (m) { const f = resolve(m[1], scope); if (typeof f === 'function') bind(node, n.slice(2), f); } return; }
      if (m) {
        const v = resolve(m[1], scope);
        if (v === false || v == null) node.removeAttribute(n);
        else if (v === true) node.setAttribute(n, '');
        else node.setAttribute(n, String(v));
      } else if (a.value.indexOf('{{') >= 0) node.setAttribute(n, a.value.replace(HOLE, (_, p) => str(resolve(p, scope))));
    });
    const kids = [...node.childNodes];
    kids.forEach((c) => { const r = process(c, scope); if (r.length !== 1 || r[0] !== c) { r.forEach((x) => node.insertBefore(x, c)); c.remove(); } });
    return [node];
  }
  function morph(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.replaceWith(b); return; }
    if (a.nodeType === 3) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    if (a.nodeType !== 1) return;
    [...a.attributes].forEach((x) => { if (!b.hasAttribute(x.name)) a.removeAttribute(x.name); });
    [...b.attributes].forEach((x) => { if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value); });
    a._h = {}; if (b._h) Object.keys(b._h).forEach((t) => bind(a, t, b._h[t]));
    const ac = [...a.childNodes], bc = [...b.childNodes];
    for (let i = 0; i < Math.max(ac.length, bc.length); i++) {
      if (i >= ac.length) a.appendChild(bc[i]);
      else if (i >= bc.length) ac[i].remove();
      else morph(ac[i], bc[i]);
    }
  }
  window.axoMount = function (tplId, rootId, Component) {
    const tpl = document.getElementById(tplId), root = document.getElementById(rootId);
    const comp = new Component({});
    const render = () => {
      const frag = tpl.content.cloneNode(true);
      const box = document.createElement('div');
      box.appendChild(frag);
      process(box, comp.renderVals());
      if (!root.firstChild) { while (box.firstChild) root.appendChild(box.firstChild); }
      else morph(root, Object.assign(box, { id: root.id }));
    };
    comp._r = render;
    render();
    comp.componentDidMount && comp.componentDidMount();
  };
})();
