// Each exercise supplies trusted HTML and checks the resulting browser styles or geometry.
(() => {
  const near = (actual, expected) => Math.abs(actual - expected) < 0.5;

  window.CSS_PROBLEMS = [
    {
      id: 'css-card-cascade',
      title: 'Style regular and featured cards',
      difficulty: 'Easy',
      tags: ['Selectors', 'Cascade'],
      description: `<p>Set regular card titles to <code>#243558</code> and featured card titles to <code>#7c2d12</code>. Leave the body text in both cards at the starting color, <code>#1f2937</code>.</p>`,
      fixture: `<article class="card">
  <h2 class="title">Morning session</h2>
  <p>Doors open at 9:00.</p>
</article>
<article class="card featured">
  <h2 class="title">Featured workshop</h2>
  <p>Bring a notebook.</p>
</article>`,
      hint: 'Target the titles first, then use a selector that matches titles inside the featured card.',
      starter: { css: `.card {
  color: #243558;
}` },
      solution: { css: `.card .title {
  color: #243558;
}

.featured .title {
  color: #7c2d12;
}` },
      checks: [
        ['The regular title is #243558', ({ style }) =>
          style('.card:not(.featured) .title').color === 'rgb(36, 53, 88)'],
        ['The featured title is #7c2d12', ({ style }) =>
          style('.featured .title').color === 'rgb(124, 45, 18)'],
        ['Both descriptions keep the starting color', ({ style }) =>
          ['.card:not(.featured) p', '.featured p'].every(selector => style(selector).color === 'rgb(31, 41, 55)')],
      ],
    },
    {
      id: 'css-panel-box-model',
      title: 'Size a panel with the box model',
      difficulty: 'Easy',
      tags: ['Box model', 'Sizing'],
      description: `<p>Give <code>.panel</code> a declared width of 240px using <code>border-box</code>. Add 16px of padding and a 2px solid border on every side. The outside of the border should still measure 240px across.</p>`,
      fixture: '<section class="panel">Workshop materials</section>',
      hint: 'With border-box, the declared width includes the padding and the border.',
      starter: { css: `.panel {
  width: 240px;
  padding: 8px;
}` },
      solution: { css: `.panel {
  box-sizing: border-box;
  width: 240px;
  padding: 16px;
  border: 2px solid #334155;
}` },
      checks: [
        ['The panel uses border-box sizing', ({ style }) => style('.panel').boxSizing === 'border-box'],
        ['All sides have 16px of padding', ({ style }) => style('.panel').padding === '16px'],
        ['All sides have a 2px solid border', ({ style }) => {
          const panel = style('.panel');
          return panel.borderWidth === '2px' && panel.borderStyle === 'solid';
        }],
        ['The panel measures 240px across, including its border', ({ rect }) =>
          near(rect('.panel').width, 240)],
      ],
    },
    {
      id: 'css-flex-toolbar',
      title: 'Arrange a toolbar with Flexbox',
      difficulty: 'Easy',
      tags: ['Flexbox', 'Alignment'],
      description: `<p>Turn <code>.toolbar</code> into a horizontal flex container. Center its children on the cross axis, push them to opposite ends with <code>space-between</code>, and set a 12px gap.</p>`,
      fixture: `<header class="toolbar">
  <strong>Reading list</strong>
  <button type="button">Add a book</button>
</header>`,
      hint: 'Align-items controls the cross axis. Justify-content distributes space along the main axis.',
      starter: { css: `.toolbar {
  display: flex;
}` },
      solution: { css: `.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}` },
      checks: [
        ['The toolbar is a horizontal flex container', ({ style }) => {
          const toolbar = style('.toolbar');
          return toolbar.display === 'flex' && toolbar.flexDirection === 'row';
        }],
        ['Children share the same vertical center', ({ style, rect }) => {
          const title = rect('.toolbar strong');
          const button = rect('.toolbar button');
          return style('.toolbar').alignItems === 'center' &&
            near(title.top + title.height / 2, button.top + button.height / 2);
        }],
        ['The toolbar uses space-between and a 12px gap', ({ style }) => {
          const toolbar = style('.toolbar');
          return toolbar.justifyContent === 'space-between' && toolbar.gap === '12px';
        }],
      ],
    },
    {
      id: 'css-card-grid',
      title: 'Build a three-column card grid',
      difficulty: 'Medium',
      tags: ['Grid', 'Tracks'],
      description: `<p>Use CSS Grid on <code>.cards</code> to create three equal columns with 12px gaps in both directions. Let the fourth card start a new row in the first column.</p>`,
      fixture: `<section class="cards">
  <article>Atlas</article>
  <article>Field Guide</article>
  <article>Notebook</article>
  <article>Cookbook</article>
</section>`,
      hint: 'Define three equal tracks with grid-template-columns. The default row-wise placement starts a new row after the third item.',
      starter: { css: `.cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
}` },
      solution: { css: `.cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}` },
      checks: [
        ['The container uses Grid with 12px row and column gaps', ({ style }) => {
          const grid = style('.cards');
          return grid.display === 'grid' && grid.gap === '12px';
        }],
        ['The first row has three equal-width columns', ({ rect }) => {
          const first = rect('.cards article:nth-child(1)');
          const second = rect('.cards article:nth-child(2)');
          const third = rect('.cards article:nth-child(3)');
          return near(first.top, second.top) && near(first.top, third.top) &&
            near(first.width, second.width) && near(first.width, third.width) &&
            near(first.right + 12, second.left) && near(second.right + 12, third.left);
        }],
        ['The fourth card begins the second row in the first column', ({ rect }) => {
          const first = rect('.cards article:nth-child(1)');
          const fourth = rect('.cards article:nth-child(4)');
          return near(first.left, fourth.left) && near(first.bottom + 12, fourth.top);
        }],
      ],
    },
    {
      id: 'css-responsive-layout',
      title: 'Change layouts at a breakpoint',
      difficulty: 'Medium',
      tags: ['Media queries', 'Responsive layout'],
      description: `<p>Place the two panels side by side in equal-width columns starting at 640px. Below 640px, stack them at full width with the schedule first. Keep a 16px gap in both layouts. The checks use preview widths of 639px and 640px.</p>`,
      fixture: `<main class="layout">
  <section class="schedule">Workshop schedule</section>
  <aside class="notes">Notes for attendees</aside>
</main>`,
      hint: 'Start with one column and use a min-width media query to add the second column.',
      starter: { css: `.layout {
  display: grid;
  gap: 8px;
}` },
      solution: { css: `.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

@media (min-width: 640px) {
  .layout {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}` },
      checks: [
        ['At 639px, both panels fill the width and have a 16px vertical gap', ({ rect }) => {
          const first = rect('.schedule');
          const second = rect('.notes');
          return near(first.width, 639) && near(second.width, 639) &&
            near(first.left, second.left) && near(first.bottom + 16, second.top);
        }, 639],
        ['At 640px, the panels are equal columns with a 16px horizontal gap', ({ rect }) => {
          const first = rect('.schedule');
          const second = rect('.notes');
          return near(first.top, second.top) && near(first.width, 312) && near(second.width, 312) &&
            near(first.right + 16, second.left);
        }, 640],
      ],
    },
    {
      id: 'css-theme-accent',
      title: 'Theme badges with a custom property',
      difficulty: 'Medium',
      tags: ['Custom properties', 'Inheritance'],
      description: `<p>Define <code>--accent</code> on <code>.theme</code> using <code>#1d4ed8</code> and override it inside <code>.theme.night</code> with <code>#a78bfa</code>. Use the property as the text color of every badge. Each badge should also respond when its theme’s accent changes.</p>`,
      fixture: `<section class="theme">
  <p class="badge">Day edition</p>
</section>
<section class="theme night">
  <p class="badge">Night edition</p>
</section>`,
      hint: 'Custom properties inherit. Use var(--accent) on the badge and override --accent on its themed ancestor.',
      starter: { css: `.badge {
  color: #1d4ed8;
}` },
      solution: { css: `.theme {
  --accent: #1d4ed8;
}

.theme.night {
  --accent: #a78bfa;
}

.badge {
  color: var(--accent);
}` },
      checks: [
        ['The day badge is #1d4ed8', ({ style }) =>
          style('.theme:not(.night) .badge').color === 'rgb(29, 78, 216)'],
        ['The night badge is #a78bfa', ({ style }) =>
          style('.night .badge').color === 'rgb(167, 139, 250)'],
        ['Both badges follow a changed --accent value on their theme', ({ document, style }) =>
          ['.theme:not(.night)', '.night'].every(selector => {
            const theme = document.querySelector(selector);
            theme.style.setProperty('--accent', '#0f766e');
            const updated = style(selector + ' .badge').color === 'rgb(15, 118, 110)';
            theme.style.removeProperty('--accent');
            return updated;
          })],
      ],
    },
  ];
})();
