// Показ макета без редактора: подставляет значения в шаблон и обновляет страницу после нажатий.
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(part) { Object.assign(this.state, typeof part === 'function' ? part(this.state) : part); if (this.redraw) this.redraw(); }
}
function pokazat(Component) {
  const shablon = document.getElementById('shablon').content, mesto = document.getElementById('maket');
  const logika = new Component({}), SVG = 'http://www.w3.org/2000/svg';
  const put = (oblast, p) => p.trim().split('.').reduce((v, k) => (v == null ? v : v[k]), oblast);
  const odno = (t, o) => { const m = /^\s*\{\{([^}]+)\}\}\s*$/.exec(t); return m ? put(o, m[1]) : t.replace(/\{\{([^}]+)\}\}/g, (_, p) => { const v = put(o, p); return v == null ? '' : v; }); };
  const sobrat = (uzel, o) => {
    if (uzel.nodeType === 3) { const v = odno(uzel.data, o); return [document.createTextNode(v == null ? '' : String(v))]; }
    if (uzel.nodeType !== 1) return [];
    const imya = uzel.localName, deti = (ob) => [...uzel.childNodes].flatMap((d) => sobrat(d, ob));
    if (imya === 'sc-if') return odno(uzel.getAttribute('value'), o) ? deti(o) : [];
    if (imya === 'sc-for') return (odno(uzel.getAttribute('list'), o) || []).flatMap((x, i) => deti({ ...o, [uzel.getAttribute('as')]: x, $index: i }));
    const el = uzel.namespaceURI === SVG ? document.createElementNS(SVG, uzel.tagName) : document.createElement(imya);
    for (const a of uzel.attributes) {
      const v = odno(a.value, o);
      if (/^on/i.test(a.name)) { if (typeof v === 'function') el['on' + a.name.slice(2).toLowerCase()] = v; }
      else if (v != null && v !== false) el.setAttribute(a.name, v === true ? '' : v);
    }
    if (imya === 'a') el.setAttribute('rel', 'nofollow');
    el.append(...deti(o));
    return [el];
  };
  const sverit = (star, nov) => {
    const s = [...star.childNodes], n = [...nov];
    n.forEach((b, i) => {
      const a = s[i];
      if (!a) return star.append(b);
      if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(b);
      if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
      for (const t of [...a.attributes]) if (!b.hasAttribute(t.name) && t.name !== 'open') a.removeAttribute(t.name);
      for (const t of [...b.attributes]) if (t.name !== 'open' && a.getAttribute(t.name) !== t.value) a.setAttribute(t.name, t.value);
      a.onclick = b.onclick; a.onsubmit = b.onsubmit;
      sverit(a, b.childNodes);
    });
    s.slice(n.length).forEach((x) => x.remove());
  };
  logika.redraw = () => { const o = logika.renderVals(); sverit(mesto, [...shablon.childNodes].flatMap((d) => sobrat(d, o))); };
  logika.redraw();
  if (location.hash) { const c = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (c) c.scrollIntoView(); }
}
