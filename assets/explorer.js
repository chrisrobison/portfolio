// <project-explorer>: progressive enhancement over a server-rendered list of project cards.
// Without JavaScript the full list is visible. With it, filter/sort controls are added and the
// state is kept in the URL query string so views can be shared. No dependencies.
class ProjectExplorer extends HTMLElement {
  connectedCallback() {
    this.list = this.querySelector('[data-list]');
    if (!this.list) return;
    this.cards = [...this.list.children];
    this.status = this.querySelector('[data-status]');
    this.controls = this.querySelector('[data-controls]');
    this.controls.hidden = false;
    this.fields = {
      q: this.controls.elements.q, cap: this.controls.elements.cap, status: this.controls.elements.status,
      work: this.controls.elements.work, verified: this.controls.elements.verified, sort: this.controls.elements.sort,
    };
    const params = new URLSearchParams(location.search);
    for (const [k, el] of Object.entries(this.fields)) {
      if (!params.has(k)) continue;
      if (el.type === 'checkbox') el.checked = params.get(k) === '1'; else el.value = params.get(k);
    }
    this.controls.addEventListener('input', () => this.apply());
    this.controls.addEventListener('submit', e => e.preventDefault());
    this.controls.addEventListener('reset', () => queueMicrotask(() => this.apply()));
    this.apply();
  }

  apply() {
    const f = this.fields;
    const q = f.q.value.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const c of this.cards) {
      const d = c.dataset;
      const ok =
        terms.every(t => d.text.includes(t)) &&
        (!f.cap.value || d.caps.split(' ').includes(f.cap.value)) &&
        (!f.status.value || d.status === f.status.value) &&
        (!f.work.value || d.work === f.work.value) &&
        (!f.verified.checked || d.verified === '1');
      c.hidden = !ok;
      if (ok) shown++;
    }
    const key = f.sort.value;
    const sorted = [...this.cards].sort((a, b) =>
      key === 'name' ? a.dataset.name.localeCompare(b.dataset.name)
      : key === 'recent' ? (b.dataset.last || '').localeCompare(a.dataset.last || '')
      : Number(b.dataset.priority) - Number(a.dataset.priority));
    for (const c of sorted) this.list.append(c);
    this.status.textContent = shown === this.cards.length
      ? `Showing all ${shown} projects.`
      : `Showing ${shown} of ${this.cards.length} projects.`;
    const params = new URLSearchParams();
    for (const [k, el] of Object.entries(f)) {
      const v = el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value;
      if (v && !(k === 'sort' && v === 'priority')) params.set(k, v);
    }
    const qs = params.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }
}
customElements.define('project-explorer', ProjectExplorer);
