const objectiveMap = () => {
  const core = [
    [
      'Architecture and platform features',
      [
        'Anatomy of a query',
        'Warehouse sizing & scaling',
        'Storage, tables & views',
        'Snowpark, Cortex & applications',
      ],
    ],
    [
      'Accounts, roles and governance',
      ['Identity & least privilege', 'Policies, tags & lineage', 'Credit usage & monitoring'],
    ],
    [
      'Loading, unloading and connectivity',
      [
        'Stages, validation & COPY',
        'Continuous ingestion & change data',
        'Drivers, connectors & integrations',
      ],
    ],
    [
      'Structured, semi-structured and unstructured data',
      [
        'Storage, tables & views',
        'Transform nested and time-series data',
        'Stages, validation & COPY',
      ],
    ],
    [
      'Performance and query optimization',
      [
        'Read a query profile',
        'Choose a performance feature',
        'Caching & repeatable benchmarks',
        'Transform nested and time-series data',
      ],
    ],
    [
      'Protection, recovery and collaboration',
      ['Recovery, retention & clones', 'Sharing & distribution'],
    ],
    [
      'Snowflake connectivity',
      ['Workspaces & developer tools', 'Drivers, connectors & integrations'],
    ],
  ];
  const gen = [
    ['Choose the right Cortex capability', ['Foundations & task selection', 'Cortex AI functions']],
    [
      'Build production AI apps and pipelines',
      [
        'Cortex AI functions',
        'Parsing financial documents',
        'Production retrieval design',
        'Embeddings & similarity',
        'Retrieval-augmented generation',
        'Cortex Search services',
        'Cortex Analyst & SQL',
        'Production application lifecycle',
        'Snowflake CoWork',
      ],
    ],
    [
      'Build and optimize agent workflows',
      ['Cortex Agents', 'Agent orchestration and tools', 'Snowflake CoWork'],
    ],
    [
      'Govern, monitor and control cost',
      [
        'Governance & access',
        'Responsible AI and failure handling',
        'Observability & evaluation',
        'Production cost control',
        'Production application lifecycle',
      ],
    ],
  ];
  const rows = ai ? gen : core;
  const esc = (s) =>
    String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return (
    '<section class="card objectivePanel"><div class="row"><div><small>EXAM OBJECTIVE MAP</small><h2>' +
    (ai ? 'GES-C03' : 'COF-C03') +
    ' coverage</h2></div><a target="_blank" rel="noopener" href="https://learn.snowflake.com/en/certifications/' +
    (ai ? 'snowpro-GenAI-C03/' : 'snowpro-core-c03/') +
    '">Official guide ↗</a></div><p class="muted space">' +
    (ai
      ? 'Grouped by Snowflake’s published capability statements.'
      : 'Grouped by Snowflake’s published capability statements and domain weights.') +
    ' Open each objective to find the lessons currently linked to it.</p>' +
    rows
      .map(([objective, titles]) => {
        const linked = titles.map((title) => units.find((u) => u.title === title)).filter(Boolean);
        const missing = titles.filter((title) => !units.some((u) => u.title === title));
        return (
          '<details class="objectiveRow"><summary><b>' +
          esc(objective) +
          '</b><span class="push">' +
          linked.length +
          ' lesson links</span></summary><div class="objectiveLinks">' +
          linked
            .map(
              (u) =>
                '<button class="item" onclick="go(0,' +
                u.i +
                ')"><span class="unitno">' +
                esc(u.id) +
                '</span>' +
                esc(u.title) +
                ' ↗</button>',
            )
            .join('') +
          (missing.length
            ? '<p class="coverageGap"><b>Needs dedicated coverage:</b> ' +
              missing.map(esc).join(', ') +
              '</p>'
            : '') +
          '</div></details>'
        );
      })
      .join('') +
    '<p class="coverageNote">A lesson link means the topic appears in this study guide. It does not certify that every exam objective or question type is covered. Check the official guide before your exam.</p></section>'
  );
};
