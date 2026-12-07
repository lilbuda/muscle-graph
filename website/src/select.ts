/** Enhance a showcase select while keeping it as the source of its value and options. */
export function mountSelect(select: HTMLSelectElement, signal: AbortSignal): () => void {
  const wrapper = document.createElement('div');
  wrapper.className = 'select-field';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'select-trigger';
  button.setAttribute('aria-haspopup', 'listbox');
  button.setAttribute('aria-expanded', 'false');
  const value = document.createElement('span');
  value.id = `${select.id}-value`;
  const label = select.getAttribute('aria-labelledby');
  button.setAttribute('aria-labelledby', `${label} ${value.id}`);
  button.append(value);

  const list = document.createElement('ul');
  list.id = `${select.id}-options`;
  list.className = 'select-options';
  list.hidden = true;
  list.setAttribute('role', 'listbox');
  if (label) list.setAttribute('aria-labelledby', label);
  button.setAttribute('aria-controls', list.id);
  const items = Array.from(select.options, option => {
    const item = document.createElement('li');
    item.setAttribute('role', 'option');
    item.tabIndex = -1;
    item.textContent = option.label;
    return item;
  });
  list.append(...items);
  wrapper.append(button, list);
  select.after(wrapper);
  select.hidden = true;

  function sync(): void {
    value.textContent = select.selectedOptions[0]?.label ?? '';
    items.forEach((item, index) => item.setAttribute('aria-selected', String(index === select.selectedIndex)));
  }

  function close(restoreFocus = false): void {
    list.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (restoreFocus) button.focus();
  }

  function open(): void {
    const bounds = button.getBoundingClientRect();
    const below = window.innerHeight - bounds.bottom;
    const above = bounds.top;
    const flip = below < 220 && above > below;
    wrapper.toggleAttribute('data-open-up', flip);
    list.style.maxHeight = `${Math.max(0, Math.min(280, (flip ? above : below) - 14))}px`;
    list.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    (items[select.selectedIndex] ?? items[0])?.focus();
  }

  function choose(index: number): void {
    const changed = select.selectedIndex !== index;
    select.selectedIndex = index;
    sync();
    close(true);
    if (changed) select.dispatchEvent(new Event('change', { bubbles: true }));
  }

  button.addEventListener('click', () => { if (list.hidden) open(); else close(true); }, { signal });
  button.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    open();
  }, { signal });
  items.forEach((item, index) => item.addEventListener('click', () => choose(index), { signal }));

  let typed = '';
  let lastTyped = 0;
  list.addEventListener('keydown', event => {
    const index = items.indexOf(document.activeElement as HTMLLIElement);
    switch (event.key) {
      case 'Tab': close(true); return;
      case 'Escape': event.preventDefault(); event.stopPropagation(); close(true); return;
      case 'Enter':
      case ' ': event.preventDefault(); if (index >= 0) choose(index); return;
      case 'ArrowDown': event.preventDefault(); items[Math.min(index + 1, items.length - 1)]?.focus(); return;
      case 'ArrowUp': event.preventDefault(); items[Math.max(0, index - 1)]?.focus(); return;
      case 'Home': event.preventDefault(); items[0]?.focus(); return;
      case 'End': event.preventDefault(); items.at(-1)?.focus(); return;
    }
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || event.key === '/') return;
    const now = Date.now();
    const key = event.key.toLowerCase();
    typed = now - lastTyped < 600 && typed !== key ? typed + key : key;
    lastTyped = now;
    const ordered = typed.length === 1 ? [...items.slice(index + 1), ...items.slice(0, index + 1)] : items;
    ordered.find(item => item.textContent?.toLowerCase().startsWith(typed))?.focus();
  }, { signal });
  wrapper.addEventListener('focusout', event => {
    if (event.relatedTarget instanceof Node && wrapper.contains(event.relatedTarget)) return;
    close();
  }, { signal });
  document.addEventListener('pointerdown', event => {
    if (!list.hidden && event.target instanceof Node && !wrapper.contains(event.target)) close();
  }, { signal });

  sync();
  return sync;
}
