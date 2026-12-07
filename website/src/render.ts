import { version } from '../../package.json';
import { pages, quickStart, type Page } from './content/index.js';
import { arrow, codeBlock, copyIcon, escapeHtml } from './html.js';

export function renderNavigation(path: string): string {
  const groups = [...new Set(pages.map(page => page.group))];
  return groups.map(group => `<div class="nav-group"><p>${escapeHtml(group)}</p>${pages.filter(page => page.group === group).map(page => `<a href="${page.path}" ${page.path === path ? 'aria-current="page"' : ''}>${escapeHtml(page.title)}</a>`).join('')}</div>`).join('')
    + `<div class="sidebar-bottom"><span>muscle-graph ${version}</span><a href="https://github.com/lilbuda/muscle-graph">Source on GitHub ${arrow}</a></div>`;
}

function showcaseMarkup(full = false): string {
  const model = `<div class="body-switch" role="group" aria-label="Body model">
    <button type="button" data-body="male" aria-pressed="true">Male</button>
    <button type="button" data-body="female" aria-pressed="false">Female</button>
  </div>`;
  const workout = `<div class="preset-label"><span id="workout-label">Workout</span>
    <select id="workout-preset" aria-labelledby="workout-label">
      <option value="upper">Upper body</option><option value="lower">Lower body</option>
      <option value="full">Full body</option><option value="empty">Empty map</option>
    </select>
  </div>`;
  const canvas = `<div class="atlas-canvas">
    <div class="anatomy-views">
      <figure><figcaption>Front</figcaption><div id="anterior-map" class="map-host"></div></figure>
      <figure><figcaption>Back</figcaption><div id="posterior-map" class="map-host"></div></figure>
    </div>
    <div class="selection-readout">
      <p id="map-status" role="status" aria-live="polite">Select a muscle to see its name.</p>
      <button type="button" id="clear-selection">Clear selection</button>
    </div>
  </div>`;

  if (!full) return `<section class="showcase showcase-preview" aria-label="Interactive muscle map">
    <div class="showcase-toolbar">${model}${workout}</div>
    ${canvas}
  </section>`;

  return `<section class="showcase showcase-full" aria-label="Interactive muscle map">
    ${canvas}
    <aside class="showcase-options" aria-label="Map settings">
      <h2>Map settings</h2>
      ${model}${workout}
      <div class="muscle-picker"><span id="muscle-picker-label">Muscle</span><select id="map-muscle-select" aria-labelledby="muscle-picker-label"><option value="">Choose a region…</option></select></div>
      <fieldset class="color-controls">
        <legend>Colors</legend>
        <label>Muscles<input type="color" id="map-muscle-color" /></label>
        <label>Highlighted muscles<input type="color" id="map-highlight-color" /></label>
        <label>Muscle borders<input type="color" id="map-border-color" /></label>
        <label>Body fill<input type="color" id="map-fill-color" /></label>
        <label>Body outline<input type="color" id="map-outline-color" /></label>
      </fieldset>
    </aside>
    <section class="configuration"><h2>Configuration</h2><div id="configuration-code"></div></section>
  </section>`;
}

function renderOverview(): string {
  return `<div class="overview-hero">
    <div class="hero-copy">
      <h1>Interactive muscle maps for the web</h1>
      <p class="hero-description">Show which muscles an exercise targets. Choose a body model, highlight regions from workout data, and style the map to match your app.</p>
      <div class="hero-actions">
        <a class="button-primary" href="/docs/installation">Get started ${arrow}</a>
        <a class="text-link" href="/showcase">Open showcase ${arrow}</a>
      </div>
      <div class="install-command"><code>npm install muscle-graph</code><button type="button" class="copy-command" data-copy="npm install muscle-graph" aria-label="Copy install command">${copyIcon}</button></div>
    </div>
    ${showcaseMarkup()}
    <section class="overview-example" id="quick-start">
      <h2>Render your first map</h2>
      ${codeBlock(quickStart)}
      <a class="text-link" href="/docs/quick-start">Read the quick start ${arrow}</a>
    </section>
  </div>
  <section class="overview-guides" id="guides">
    <h2>Documentation</h2>
    <div class="guide-links">${[
      ['/docs/data', 'Workout data', 'Map exercises to muscle groups and set counts.'],
      ['/docs/theming', 'Colors and styling', 'Customize fills, borders, and interaction states.'],
      ['/docs/frameworks/angular', 'Angular integration', 'Mount a graph and keep it in sync with signals.'],
      ['/docs/api', 'API reference', 'Look up options, methods, and exported types.'],
    ].map(([path, title, description]) => `<a href="${path}"><div><h3>${title}</h3><p>${description}</p></div>${arrow}</a>`).join('')}</div>
  </section>`;
}

export function renderPage(page: Page): string {
  if (page.path === '/') return renderOverview();
  if (page.path === '/showcase') return `<header class="page-header"><h1>Muscle map showcase</h1><p>${escapeHtml(page.description)}</p></header>${showcaseMarkup(true)}`;
  const pageIndex = pages.findIndex(candidate => candidate.path === page.path);
  const previous = pages[pageIndex - 1];
  const next = pages[pageIndex + 1];
  return `<div class="docs-layout"><article class="prose"><header class="page-header"><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.description)}</p></header>${page.sections.map(section => `<section id="${section.id}" class="doc-section"><h2><a href="#${section.id}">${escapeHtml(section.title)}<span aria-hidden="true">#</span></a></h2>${section.html}</section>`).join('')}<nav class="page-pagination" aria-label="Adjacent guides">${previous ? `<a href="${previous.path}"><small>Previous</small>${escapeHtml(previous.title)}</a>` : '<span></span>'}${next ? `<a href="${next.path}"><small>Next</small>${escapeHtml(next.title)} ${arrow}</a>` : ''}</nav><p class="edit-link"><a href="https://github.com/lilbuda/muscle-graph/blob/main/website/src/content/${page.path === '/404' ? 'index' : 'pages/' + page.path.slice(1).replaceAll('/', '-')}.ts">Improve this page on GitHub ${arrow}</a></p></article><aside class="table-of-contents" aria-label="On this page"><p>On this page</p><nav aria-label="Section navigation">${page.sections.map(section => `<a href="#${section.id}">${escapeHtml(section.title)}</a>`).join('')}</nav><a class="toc-help" href="https://github.com/lilbuda/muscle-graph/issues">Found an issue? ${arrow}</a></aside></div>`;
}

export function renderFooter(): string {
  return `<span>muscle-graph</span><span>Open source. MIT licensed.</span><span>SVG artwork adapted from <a href="https://github.com/soroojshehryar/react-muscle-highlighter">react-muscle-highlighter</a>.</span><a href="https://github.com/lilbuda/muscle-graph">GitHub ${arrow}</a>`;
}
