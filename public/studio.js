const root = $('main'),
  brand = $('.brand').outerHTML.replace('#1367eb', '#00765f'),
  day = 86400000;
const state = (s[ai ? 'gen4' : 'core3'] ??= {
  read: {},
  notes: {},
  labs: {},
  log: [],
  review: {},
  current: 0,
  star: {},
  runs: [],
});
const B = btn,
  title = (a, b) => '<h1>' + a + '</h1><p>' + b + '</p>',
  row = (x, y) => '<div class=row>' + x + y + '</div>',
  prog = (a, b) => '<progress max="' + b + '" value="' + a + '"></progress>',
  card = (x) => '<section class=card>' + x + '</section>',
  para = (x) => '<p>' + x + '</p>',
  cap = (x) => '<small>' + x + '</small>',
  arr = (a, f) => a.map(f).join(''),
  chunk = (i) => units.filter((u) => u.d === i),
  lookupQ = (id) => allQuestions.find((q) => q.id === id),
  recent = (id) => state.log.findLast((r) => r.id === id),
  activeDue = () => [...bank, ...drills].filter((q) => state.review[q.id]?.at <= Date.now()),
  missed = () => [...bank, ...drills].filter((q) => recent(q.id)?.ok === false),
  fresh = () => bank.filter((q) => !recent(q.id)),
  pct = (a) => (a.length ? Math.round((a.filter((x) => x.ok).length / a.length) * 100) + '%' : '—'),
  readCount = () => units.filter((x) => state.read[x.i]).length;
function chromeCore(screen) {
  page = 0;
  clearInterval(timer);
  if (m.open) m.close();
  document.body.classList.add('studio');
  $('nav').innerHTML =
    brand +
    arr(['Study', 'Practice', 'Labs', 'Progress', 'Review', 'Experiment Lab'], (x, j) =>
      B(I([1, 0, 2, 3, 8, 6][j]) + x, 'go(' + j + ')', screen === j ? 'active' : ''),
    ) +
    B(
      ai ? 'Core ↗' : 'Gen AI ↗',
      ai ? "location.href='index.html'" : "location.href='genai.html'",
      'push secondary',
    );
  $('footer').innerHTML =
    '<span>SnowTrail &nbsp; / &nbsp; ' +
    (ai ? 'GES-C03' : 'COF-C03') +
    ' &nbsp; · &nbsp; Independent study guide<br>Notes and progress stay in this browser.</span>' +
    B('Original library ↗', 'legacy(ai?1:0)', '');
  scrollTo(0, 0);
}
function go(p = 0, k) {
  let hash = '#core-' + p + (k == null ? '' : '-' + k);
  if (location.hash !== hash) history.pushState(null, '', hash);
  show(p, k);
}
function show(p, k) {
  chromeCore(p);
  if (state.exam && state.exam.end <= Date.now()) {
    run = state.exam;
    finishRun();
    return;
  }
  if (p === 5) return experimentPage(k);
  if (p === 0 && k != null) unit(k);
  else [home, practice, labsPage, report, reviewPage][p]();
}
function legacy(t, idx) {
  if (m.open) m.close();
  clearInterval(timer);
  document.body.classList.remove('studio');
  history.pushState(null, '', '#library');
  s.t = t;
  save();
  render(0);
  scrollTo(0, 0);
  if (idx != null) lesson(idx);
}
const originalRender = render;
render = function (p = page) {
  originalRender(p);
  if (!document.body.classList.contains('studio')) {
    $('nav .badge')?.remove();
    $('nav').insertAdjacentHTML('beforeend', B('Core studio', 'go(0)', 'push secondary'));
  }
};
function home() {
  let n = state.current,
    u = units[n],
    target = recommend(),
    due = activeDue().length,
    read = readCount(),
    l = Object.keys(state.labs).filter((i) => state.labs[i]).length;
  root.innerHTML =
    '<section class=summit><small class=line>' +
    I(11) +
    ' ' +
    (ai ? 'SnowPro Specialty · Gen AI / GES-C03' : 'SnowPro Core / COF-C03') +
    '</small><h1>' +
    (read === units.length
      ? 'Ready for a final review?'
      : state.started
        ? 'Welcome back.'
        : ai
          ? 'Your Gen AI study plan'
          : 'Your Core study plan') +
    '</h1><p>' +
    (read === units.length
      ? 'Revisit missed concepts and test your recall.'
      : (state.started ? 'Next up · ' : 'A guided path through the exam domains · ') +
        u.id +
        ' &nbsp; · &nbsp; ' +
        u.title) +
    '</p><div class=actions>' +
    B((state.started ? 'Continue studying' : 'Start studying') + I(9), 'go(0,' + n + ')') +
    B(I(1) + ' Search', 'findCore()', 'secondary') +
    '</div></section>' +
    studioTools() +
    '<div class=studySteps><div><b>01</b><span>Learn a concept</span></div><div><b>02</b><span>Try a scenario</span></div><div><b>03</b><span>Review what you missed</span></div><div><b>04</b><span>Check your readiness</span></div></div><div class=grid><div>' +
    card(
      row(
        '<h2>Course outline</h2>',
        cap(domains.length + ' domains · ' + units.length + ' units'),
      ) +
        '<p class="muted space">' +
        (ai
          ? 'Counts reflect practice scenarios, not official exam weights.'
          : 'Percentages follow the published exam domain weights.') +
        ' This independent guide samples objectives and cannot predict exam questions. Checkmarks track completed reading.</p>' +
        arr(
          domains,
          (name, d) =>
            '<details class=trackrow ' +
            (d === u.d ? 'open' : '') +
            '><summary><span class="icon i' +
            (d % 4) +
            '">' +
            I([4, 6, 7, 3, 5][d]) +
            '</span><div><b>' +
            name +
            '</b><p class=muted>' +
            chunk(d).filter((v) => state.read[v.i]).length +
            ' / ' +
            chunk(d).length +
            ' units read &nbsp; · &nbsp; ' +
            weights[d] +
            (ai ? ' practice scenarios' : '% of exam') +
            '</p></div><span class="twist push">' +
            I(10) +
            '</span></summary>' +
            arr(chunk(d), (v) =>
              B(
                '<span class=unitno>' +
                  (state.read[v.i] ? '✓ ' : v.id) +
                  '</span>' +
                  v.title +
                  '<span class=push>' +
                  (state.star[v.i] ? '★ ' : v.i === n ? 'Current' : '') +
                  '</span>',
                'go(0,' + v.i + ')',
                'item',
              ),
            ) +
            '</details>',
        ) +
        '<div class=space><a href="https://learn.snowflake.com/en/certifications/snowpro-' +
        (ai ? 'GenAI' : 'core') +
        '-c03/" target=_blank rel=noopener>Official exam overview ↗</a></div>',
    ) +
    '</div><aside><section class="card lightcard">' +
    cap('Today’s session') +
    '<h2 class=space>' +
    (due ? due + ' due for review' : target.title) +
    '</h2>' +
    para(
      due
        ? 'Try the scenarios from memory before rereading.'
        : 'Read the lesson, predict the SQL result and answer ' +
            target.qs.length +
            ' scenario questions.',
    ) +
    B(
      due ? 'Review now ' + I(9) : 'Open lesson ' + I(9),
      due ? 'go(4)' : 'go(0,' + target.i + ')',
      'primary wide',
    ) +
    '</section>' +
    card(
      '<h3>Study progress</h3>' +
        arr(
          [
            ['Units read', read, units.length],
            ['Labs completed', l, units.length],
            ['Scenarios attempted', bank.length - fresh().length, bank.length],
          ],
          ([x, a, b]) =>
            '<div class=space>' + row(x, '<b>' + a + ' / ' + b + '</b>') + prog(a, b) + '</div>',
        ) +
        B('View progress ' + I(9), 'go(3)', 'wide space'),
    ) +
    card(
      '<h3>Study notebook</h3>' +
        para('Saved units and personal notes') +
        (arr(
          units.filter((v) => state.star[v.i] || state.notes[v.i]),
          (v) => B(v.title, 'go(0,' + v.i + ')', 'item'),
        ) || '<p class="note">Use Save in a lesson to pin it here.</p>') +
        B('Original chapters & notes', 'legacy(ai?1:0)', 'wide space'),
    ) +
    '</aside></div>';
}
function findCore() {
  pop(
    'Study library',
    '<h2>Find a concept</h2><input aria-label="Find a concept" placeholder="Try spill, masking or LAG" oninput="searchUnits(this.value)"><div id=hits></div>',
  );
  searchUnits('');
  m.querySelector('input').focus();
}
function searchUnits(v) {
  let a = v.trim()
    ? rank(
        v,
        units.map((u) => [u.title, u.a, u.b, u.terms, labs[u.i], cases[u.i]].join(' ')),
      ).map((x) => units[x.i])
    : units;
  $('#hits').innerHTML =
    arr(a, (u) => B(u.id + ' · ' + u.title, 'go(0,' + u.i + ')', 'item')) ||
    para('Try another topic or abbreviation.');
}
function unit(i) {
  let u = units[i];
  state.current = i;
  state.started = true;
  save();
  let c = cases[i],
    l = labs[i],
    more = u.link >= 0 ? book[u.link] : null;
  root.innerHTML =
    '<div class=row>' +
    B('← Course outline', 'go(0)', 'secondary') +
    B(state.star[i] ? '★ Saved' : '☆ Save', 'starUnit(' + i + ',this)', 'secondary') +
    '</div><div class="reader space"><aside class="toc card">' +
    cap(domains[u.d]) +
    arr(chunk(u.d), (v) =>
      B('<span>' + v.id + '</span>' + v.title, 'go(0,' + v.i + ')', i === v.i ? 'active' : ''),
    ) +
    B('Search all units', 'findCore()', 'space secondary') +
    B('Unit practice ' + I(9), 'unitQuiz(' + i + ')', 'primary space') +
    '</aside><article class="reading card"><div class=banner>' +
    cap((ai ? 'Gen AI ' : 'Core ') + u.id) +
    '<h1>' +
    u.title +
    '</h1><p>' +
    domains[u.d] +
    '</p></div><div class=chapter><div class=chapnav>' +
    arr(['Learn', 'Compare', 'SQL lab', 'Recall', 'Notes'], (n, j) => B(n, 'jump(' + j + ')', '')) +
    '</div><div id=sec0><h2>How it works</h2>' +
    para(u.a) +
    para(u.b) +
    '</div>' +
    (ai
      ? '<div class=box>' + u.path.join(' · ') + '</div>'
      : viz(i) +
        arr(
          [0, 2, 4],
          (j) =>
            '<details><summary>' +
            extensions[i][j] +
            '</summary>' +
            para(extensions[i][j + 1]) +
            '</details>',
        )) +
    '<section>' +
    cap('Worked case') +
    '<h2>' +
    c[0] +
    '</h2>' +
    para(c[1]) +
    '<div class=box>' +
    c[2] +
    '</div>' +
    para(c[3]) +
    '<details><summary>Check your interpretation</summary>' +
    para(c[4]) +
    '</details></section>' +
    '<section id=sec1>' +
    cap('Decision guide') +
    '<h2>Which one fits?</h2>' +
    arr(u.terms, ([a, b]) => '<div class=def><b>' + a + '</b><span>' + b + '</span></div>') +
    (more
      ? '<details><summary>Go deeper · ' +
        more[4] +
        '</summary>' +
        para(more[5]) +
        '<pre>' +
        esc(more[6].replaceAll('~', '\n')) +
        '</pre>' +
        para(more[7]) +
        '<div class=trap>' +
        more[12] +
        '</div></details>'
      : '') +
    '</section><section id=sec2>' +
    (ai
      ? cap('Interactive lab · local simulation') +
        '<h2>' +
        l[0] +
        '</h2>' +
        para(l[1]) +
        '<div id=play></div><details><summary>Worked example</summary><pre>' +
        esc(book[aiLinks[i]][6].replaceAll('~', '\n')) +
        '</pre>' +
        para(book[aiLinks[i]][7]) +
        '</details>'
      : cap('Guided SQL lab · ' + u.id) +
        '<h2>' +
        l[0] +
        '</h2>' +
        para(l[1]) +
        '<pre id=sqlcode>' +
        esc(l[2].replaceAll('~', '\n')) +
        '</pre>' +
        B('Copy SQL', 'copySQL(this)', 'secondary') +
        '<p class=muted style="font-size:13px">Optional execution in your own Snowflake worksheet. Use a scratch session and an authorized warehouse. Compute may consume credits.</p><details><summary>Check the expected result</summary>' +
        para(l[3]) +
        '</details>') +
    B(
      state.labs[i] ? '✓ Lab complete · Undo' : 'Mark lab complete',
      'labDone(' + i + ',this)',
      'secondary',
    ) +
    '</section><section id=sec3>' +
    cap('Active recall') +
    '<h2>Explain the decision</h2>' +
    para(u.qs[0].text) +
    '<details><summary>Check your reasoning</summary>' +
    para(u.terms[u.qs[0].key[0]].join(' · ')) +
    '</details>' +
    B('Practice ' + u.qs.length + ' scenarios ' + I(9), 'unitQuiz(' + i + ')') +
    '</section><section id=sec4><h3>My notes</h3><textarea id=unitnotes aria-label="My notes" placeholder="Explain this in your own words…" oninput="state.notes[' +
    i +
    ']=this.value;save()"></textarea><div class=muted>Autosaved on this browser</div><div class=source><a target=_blank rel=noopener href="https://docs.snowflake.com/en/' +
    u.url +
    '">Snowflake reference ↗</a></div><div class=actions>' +
    B(state.read[i] ? '✓ Read · Undo' : 'Mark as read', 'readDone(' + i + ',this)', 'secondary') +
    B(
      i === units.length - 1 ? 'Complete & review' : 'Read & continue ' + I(9),
      'state.read[' +
        i +
        ']=true;save();go(' +
        (i === units.length - 1 ? '3' : '0,' + (i + 1)) +
        ')',
    ) +
    '</div></section></div></article></div>';
  $('#unitnotes').value = state.notes[i] || '';
  if (ai) playground(i);
  else if (sims[i]) simulate(i);
}
function starUnit(i, b) {
  state.star[i] = !state.star[i];
  save();
  b.textContent = state.star[i] ? '★ Saved' : '☆ Save';
}
function labDone(i, b) {
  state.labs[i] = !state.labs[i];
  save();
  b.textContent = state.labs[i] ? '✓ Lab complete · Undo' : 'Mark lab complete';
}
function readDone(i, b) {
  state.read[i] = !state.read[i];
  save();
  b.textContent = state.read[i] ? '✓ Read · Undo' : 'Mark as read';
}
async function copySQL(b) {
  try {
    await navigator.clipboard.writeText($('#sqlcode').textContent);
    b.textContent = 'Copied ✓';
  } catch {
    let r = document.createRange();
    r.selectNodeContents($('#sqlcode'));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    b.textContent = 'Selected · use Copy';
  }
}
const sims = {
  0: ['Which layer handles this?', 0, 3, 0],
  3: ['Seconds waiting out of 60', 0, 60, 54],
  8: ['Independent 10-second starts', 1, 12, 3],
  10: ['Last consumed event ID', 0, 6, 2],
  12: ['Research notes per issuer', 1, 12, 3],
  14: ['Number of eligible repeat requests', 1, 10, 4],
  15: ['Second-quarter par', 0, 200, 125],
};
function viz(i) {
  let u = units[i],
    c = sims[i];
  return (
    '<section>' +
    cap('Concept map') +
    '<div class=stagebar>' +
    arr(u.path, (x, j) => B(x, 'stageAt(' + i + ',' + j + ')', j === 0 ? 'lit' : '')) +
    '</div><div id=stageInfo class=box>' +
    u.path.join(' → ') +
    '</div>' +
    (c
      ? '<div class=space><label>' +
        c[0] +
        ' <b id=val></b><input id=slide type=range min=' +
        c[1] +
        ' max=' +
        c[2] +
        ' value=' +
        c[3] +
        ' oninput="simulate(' +
        i +
        ')"></label><div id=demo></div></div>'
      : '') +
    (i === 12 || i === 4 ? B('Explore partition pruning', 'prune()', 'secondary space') : '') +
    '</section>'
  );
}
function stageAt(i, j) {
  let u = units[i];
  document
    .querySelectorAll('.stagebar button')
    .forEach((b, k) => b.classList.toggle('lit', j === k));
  let sentences = (u.a + ' ' + u.b).split(/(?<=\.) /);
  $('#stageInfo').textContent =
    u.path[j] + ' · ' + (stageText[i]?.[j] || sentences[Math.floor((j * sentences.length) / 4)]);
}
const stageText = [
  [
    'Submit SQL with an active role and session context.',
    'Validate privileges and build the plan.',
    'Execute joins and filters if a reusable result is unavailable.',
    'Read only necessary blocks and columns.',
  ],
  [
    'Choose web, CLI or editor.',
    'Authenticate using an approved profile.',
    'Confirm role, warehouse, database and schema.',
    'Check results and query history.',
  ],
  [
    'Groups related accounts.',
    'Contains account roles, warehouses and databases.',
    'Contains schemas.',
    'Contains tables, stages and views.',
  ],
  [
    'Wait for capacity.',
    'Start or resize compute if needed.',
    'Measure scans, joins and spills.',
    'Release idle compute and lose local cache.',
  ],
  [
    'Identify where the original data lives.',
    'Choose native or interoperable storage.',
    'Decide what must survive session end.',
    'Expose a controlled projection.',
  ],
  [
    'Use SQL or Snowpark to prepare input.',
    'Choose a model task.',
    'Compare outputs against reference labels.',
    'Present approved results through an app.',
  ],
  [
    'Check permitted origins.',
    'Verify identity.',
    'Inspect effective privileges.',
    'Confirm access at each object level.',
  ],
  [
    'Locate sensitive fields.',
    'Attach classification metadata.',
    'Filter rows or mask values.',
    'Check both authorized and restricted users.',
  ],
  [
    'Measure cluster running time.',
    'Include start minimums.',
    'Choose forecast or credit triggers.',
    'Notify or suspend where supported.',
  ],
  [
    'Inspect headers and delimiters.',
    'Identify internal or external location.',
    'Test parsing before writing.',
    'Reconcile loaded rows and errors.',
  ],
  [
    'Detect new files or records.',
    'Choose staged or streaming ingestion.',
    'Use a stream for offset-based changes.',
    'Apply changes in a committed DML statement.',
  ],
  [
    'Choose a driver for the calling language.',
    'Authenticate to the correct account.',
    'Check warehouse and role.',
    'Configure delegated external access if needed.',
  ],
  [
    'Read elapsed and queued time.',
    'Compare partitions scanned to total.',
    'Compare rows in and out.',
    'Check memory pressure.',
  ],
  [
    'Record cost and duration.',
    'Identify repeated access patterns.',
    'Compare eligible optimizations.',
    'Include maintenance in total cost.',
  ],
  [
    'Check exact statement and data.',
    'Check privileges and eligibility.',
    'Exclude impossible partitions.',
    'Reuse local blocks where possible.',
  ],
  [
    'One row per element.',
    'One total per issuer and period.',
    'Compare with prior observed period.',
    'Apply QUALIFY after window evaluation.',
  ],
  [
    'Locate the offending query ID.',
    'Read earlier values.',
    'Create an isolated branch.',
    'Preserve legitimate intervening writes.',
  ],
  [
    'Approve the source.',
    'Limit visible fields.',
    'Choose direct sharing or a listing.',
    'Query allowed data using compute.',
  ],
];
function simulate(i) {
  let x = +$('#slide').value;
  $('#val').textContent = x;
  let bar = (p) =>
    '<div class=bar><div class=wait style="width:' +
    p +
    '%"></div><div style="width:' +
    (100 - p) +
    '%"></div></div>';
  $('#demo').innerHTML = {
    0: () => {
      stageAt(0, x);
      return '';
    },
    3: () =>
      bar((x / 60) * 100) +
      para(
        x +
          's queued · ' +
          (60 - x) +
          's executing. Halving execution saves ' +
          (60 - x) / 2 +
          's.',
      ),
    8: () =>
      bar(100 / 6) +
      para(
        x * 10 +
          's active · ' +
          x * 60 +
          's billed · ' +
          (x / 15).toFixed(3) +
          ' credits at 4/hour. Gold shows useful work.',
      ),
    10: () =>
      bar((100 * x) / 6) +
      para(x + ' consumed · ' + (6 - x) + ' visible changes from six inserts.'),
    12: () =>
      bar(100 / x) +
      para(
        '100 holdings × ' +
          x +
          ' matching notes = ' +
          100 * x +
          ' rows. A naive SUM multiplies exposure by ' +
          x +
          '.',
      ),
    14: () =>
      bar(100 / (1 + x)) +
      para(
        'One original execution and ' +
          x +
          ' eligible hits. If all repeats reuse results, ' +
          Math.round((x / (1 + x)) * 100) +
          '% avoid execution.',
      ),
    15: () =>
      bar(10000 / (100 + x)) + para('Q1 = 100 · Q2 = ' + x + ' · Change = ' + (x - 100) + '%'),
  }[i]();
}
function labsPage() {
  root.innerHTML =
    title(
      ai ? 'Gen AI labs' : 'SQL labs',
      ai
        ? 'Explore a decision in each simulation and test the complete workflow.'
        : 'Predict the result, run the SQL in your worksheet, then compare your reasoning.',
    ) +
    studioTools() +
    '<div class=labgrid>' +
    arr(labs, (l, i) =>
      B(
        cap(units[i].id + ' · ' + (state.labs[i] ? 'Completed' : 'SQL lab')) +
          '<h3>' +
          l[0] +
          '</h3>' +
          para(l[1]),
        'go(0,' + i + ');jump(2)',
        'card labcard',
      ),
    ) +
    '</div>';
}
function practice() {
  root.innerHTML =
    title(
      'Practice',
      ai
        ? '60 practice questions and a separate timed assessment.'
        : '100 conceptual scenarios plus 400 parameterized calculation drills.',
    ) +
    studioTools() +
    '<div class=grid><div>' +
    card(
      '<h2>Choose a session</h2>' +
        arr(
          [
            [
              'Quick ten',
              'Prioritize unseen scenarios',
              'startRun([...shuffle(fresh()),...shuffle(bank.filter(q=>recent(q.id)))].slice(0,10))',
            ],
            [
              'Domain diagnostic',
              'Two questions per domain',
              'startRun(shuffle(domains.flatMap((_,d)=>shuffle(bank.filter(q=>units[q.u].d===d)).slice(0,2))))',
            ],
            ['Mistake bank', missed().length + ' latest answers incorrect', 'startRun(missed())'],
            ['Scheduled recall', activeDue().length + ' questions due', 'go(4)'],
          ],
          ([x, y, f]) =>
            B(
              '<div>' + x + '<p>' + y + '</p></div><span class=push>' + I(10) + '</span>',
              f,
              'item',
            ),
        ),
    ) +
    '<div class=space>' +
    card(
      '<h3>Practice by domain</h3>' +
        arr(domains, (d, i) =>
          B(
            d + '<span class=push>' + weights[i] + '</span>',
            'startRun(shuffle(bank.filter(q=>units[q.u].d===' + i + ')))',
            'item',
          ),
        ),
    ) +
    '</div></div><aside><section class="card lightcard">' +
    mockMenu() +
    '</section>' +
    card(
      '<h3>Mock history</h3>' +
        (arr([...state.runs].reverse(), (r, i) =>
          B(
            new Date(r.time).toLocaleDateString() + ' · ' + r.score + '/' + r.ids.length,
            'results(state.runs[' + (state.runs.length - i - 1) + '])',
            'item',
          ),
        ) || para('Completed mock results appear here.')),
    ) +
    '</aside></div>';
}
let run;
function mockStart() {
  if (state.exam) {
    run = state.exam;
    paintQ();
  } else startRun(shuffle([...bank]), true);
}
function unitQuiz(i) {
  startRun(shuffle([...units[i].qs]), false, i);
}
function startRun(items, exam = false, origin = null) {
  if (!items.length) return pop('Practice', title('All clear', 'No questions in this set yet.'));
  run = {
    ids: items.map((q) => q.id),
    ord: items.map(() => shuffle([0, 1, 2, 3])),
    answers: {},
    flags: {},
    pos: 0,
    exam,
    origin,
    end: exam ? Date.now() + (ai ? 55 : 115) * 60000 : 0,
    checked: {},
  };
  if (exam) {
    state.exam = run;
    save();
  }
  paintQ();
}
const equal = (a, b) => a.length === b.length && b.every((x) => a.includes(x));
function explain(q, a) {
  let u = units[q.u],
    ok = equal(a, q.key);
  return (
    '<div class="' +
    (ok ? 'good' : 'bad') +
    '">' +
    (ok ? 'Correct' : a.length ? 'Review this decision' : 'Unanswered') +
    ' · ' +
    u.title +
    '</div>' +
    para(q.reason || '') +
    arr(
      [...q.key, ...[0, 1, 2, 3].filter((x) => !q.key.includes(x))],
      (x) =>
        '<div class=feedback><b>' +
        (q.key.includes(x) ? '✓ ' : '') +
        (q.terms || u.terms)[x][0] +
        (a.includes(x) ? ' · Your choice' : '') +
        '</b><br>' +
        (q.terms || u.terms)[x][1] +
        '</div>',
    ) +
    B('Study ' + u.id + ' · ' + u.title, 'go(0,' + u.i + ')', 'secondary')
  );
}
function paintQ() {
  chromeCore(1);
  let j = run.pos,
    q = lookupQ(run.ids[j]),
    u = units[q.u],
    a = run.answers[j] || [],
    lock = run.checked[j];
  root.innerHTML =
    '<div class="focus card">' +
    row(
      cap('Question ' + (j + 1) + ' of ' + run.ids.length),
      run.exam ? '<b id=countdown></b>' : cap((ai ? 'Gen AI ' : 'Core ') + u.id),
    ) +
    prog(j + Number(!!lock), run.ids.length) +
    '<h2>' +
    q.text +
    '</h2><p>' +
    (q.key.length === 2 ? 'Select two answers.' : 'Select one answer.') +
    '</p>' +
    arr(
      run.ord[j],
      (x, k) =>
        '<button ' +
        (lock ? 'disabled' : '') +
        ' aria-pressed="' +
        a.includes(x) +
        '" class="choice ' +
        (lock
          ? q.key.includes(x)
            ? 'good'
            : a.includes(x)
              ? 'bad'
              : ''
          : a.includes(x)
            ? 'chosen'
            : '') +
        '" onclick="pickCore(' +
        x +
        ')"><span class=badge>' +
        'ABCD'[k] +
        '</span>' +
        (q.terms || u.terms)[x][0] +
        '</button>',
    ) +
    (lock ? explain(q, a) : '') +
    '<div id=hint role=status></div><div class=actions>' +
    (run.exam
      ? B(j ? 'Previous' : 'Questions', j ? 'moveQ(-1)' : 'jumpList()', 'secondary') +
        B(
          run.flags[j] ? '★ Flagged' : '☆ Flag',
          'run.flags[run.pos]=!run.flags[run.pos];save();paintQ()',
          'secondary',
        )
      : '') +
    B(
      lock || run.exam ? (j === run.ids.length - 1 ? 'Review results' : 'Next →') : 'Check answer',
      lock || run.exam ? 'moveQ(1)' : 'checkCore()',
    ) +
    B(run.exam ? 'Review & submit' : 'End session', run.exam ? 'jumpList()' : 'finishRun()', '') +
    '</div>' +
    (run.exam ? '<p class=note>Timer continues when you leave. Resume from Practice.</p>' : '') +
    '</div>';
  if (run.exam) {
    timer = setInterval(tickCore, 1000);
    tickCore();
  }
}
function tickCore() {
  let n = Math.ceil((run.end - Date.now()) / 1000);
  if (n <= 0) return finishRun();
  $('#countdown').textContent = Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
}
function pickCore(x) {
  let j = run.pos,
    q = lookupQ(run.ids[j]),
    a = run.answers[j] || [];
  if (run.checked[j]) return;
  if (a.includes(x)) a = a.filter((n) => n !== x);
  else if (q.key.length === 1) a = [x];
  else if (a.length < 2) a.push(x);
  else {
    $('#hint').textContent = 'Deselect one answer to change your pair.';
    return;
  }
  run.answers[j] = a;
  if (run.exam) save();
  paintQ();
}
function record(q, a) {
  let ok = equal(a, q.key),
    prev = state.review[q.id],
    now = Date.now();
  state.log.push({ id: q.id, ok, time: now, delayed: !!prev && prev.at <= now });
  if (!ok || !prev || prev.at <= now) {
    let level = ok ? (prev?.level ?? -1) + 1 : -1;
    state.review[q.id] = {
      level,
      at: now + (ok ? [1, 3, 7, 14][Math.min(level, 3)] * day : 600000),
    };
  }
}
function checkCore() {
  let j = run.pos,
    q = lookupQ(run.ids[j]),
    a = run.answers[j] || [];
  if (a.length !== q.key.length) {
    $('#hint').textContent = 'Choose ' + q.key.length + ' option(s) before checking.';
    return;
  }
  if (!run.checked[j]) record(q, a);
  run.checked[j] = true;
  save();
  paintQ();
  $('.good,.bad')?.scrollIntoView({ block: 'nearest' });
}
function moveQ(delta) {
  if (run.pos + delta >= run.ids.length) return run.exam ? jumpList() : finishRun();
  run.pos += delta;
  save();
  paintQ();
}
function jumpList() {
  let left = run.ids.filter(
    (id, j) => (run.answers[j] || []).length !== lookupQ(id).key.length,
  ).length;
  pop(
    'Timed mock',
    '<h2>Review answers</h2>' +
      para(
        left +
          ' incomplete · ' +
          Object.values(run.flags).filter(Boolean).length +
          ' flagged. Green indicates a complete selection.',
      ) +
      '<div class=quizgrid>' +
      arr(run.ids, (id, j) =>
        B(
          (run.flags[j] ? '★' : '') + (j + 1),
          'run.pos=' + j + ';save();paintQ()',
          (run.answers[j] || []).length === lookupQ(id).key.length ? 'active' : '',
        ),
      ) +
      '</div><p>Submitting ends the mock. Incomplete responses earn no credit.</p>' +
      B('Submit mock', 'finishRun()'),
  );
  timer = setInterval(tickCore, 1000);
}
function finishRun() {
  clearInterval(timer);
  if (m.open) m.close();
  let r = run;
  if (r.exam) {
    r.ids.forEach((id, j) => {
      if (r.answers[j]?.length && bank.some((q) => q.id === id)) record(lookupQ(id), r.answers[j]);
    });
    state.exam = null;
  }
  r.time = Date.now();
  r.score = r.ids.filter(
    (id, j) => (r.exam || r.checked[j]) && equal(r.answers[j] || [], lookupQ(id).key),
  ).length;
  if (r.exam) state.runs.push(r);
  save();
  results(r);
}
function results(r) {
  chromeCore(1);
  let rows = r.ids
    .map((id, j) => ({ q: lookupQ(id), a: r.answers[j] || [], j }))
    .filter((x) => r.exam || r.checked[x.j]);
  root.innerHTML =
    '<div class="focus card">' +
    cap('Session report') +
    '<h1>' +
    r.score +
    ' / ' +
    rows.length +
    ' correct</h1>' +
    para(
      r.exam
        ? rows.filter((x) => x.a.length).length +
            ' attempted · ' +
            rows.filter((x) => !x.a.length).length +
            ' unanswered (zero points)'
        : rows.length + ' scored · ' + (r.ids.length - rows.length) + ' skipped',
    ) +
    arr(domains, (d, i) => {
      let xs = rows.filter((x) => units[x.q.u].d === i);
      return xs.length
        ? '<div class=space>' + row(d, pct(xs.map((x) => ({ ok: equal(x.a, x.q.key) })))) + '</div>'
        : '';
    }) +
    '<div class=actions>' +
    B('Practice home', 'go(1)') +
    (r.origin != null ? B('Return to unit', 'go(0,' + r.origin + ')', 'secondary') : '') +
    '</div>' +
    arr(
      rows,
      ({ q, a }) =>
        '<details class=recap><summary>' +
        (equal(a, q.key) ? '✓ ' : '✗ ') +
        q.text +
        '</summary>' +
        explain(q, a) +
        '</details>',
    ) +
    '</div>';
}
function report() {
  let first = [...bank, ...drills].map((q) => state.log.find((x) => x.id === q.id)).filter(Boolean),
    delayed = state.log.filter((x) => x.delayed);
  root.innerHTML =
    title(
      'Your progress',
      'First attempts, repeat practice and delayed recall are measured separately.',
    ) +
    '<div class=labgrid>' +
    arr(
      [
        ['First attempts', first],
        ['Retries', state.log.filter((x) => !first.includes(x))],
        ['Delayed recall', delayed],
      ],
      ([label, a]) => card(cap(label) + '<h1>' + pct(a) + '</h1>' + para(a.length + ' responses')),
    ) +
    '</div><div class=grid>' +
    card(
      '<h2>By domain</h2>' +
        arr(domains, (d, i) => {
          let a = first.filter(
            (x) => bank.includes(lookupQ(x.id)) && units[lookupQ(x.id).u].d === i,
          );
          return (
            '<div class=trackrow>' +
            row('<b>' + d + '</b>', pct(a)) +
            prog(a.length, weights[i]) +
            para(a.length + ' / ' + weights[i] + ' attempted · first-answer accuracy above') +
            '</div>'
          );
        }),
    ) +
    '<aside>' +
    card(
      '<h3>Next steps</h3>' +
        para(readCount() + ' / ' + units.length + ' units read · ' + activeDue().length + ' due') +
        B('Review schedule', 'go(4)', 'space primary') +
        B('Back up progress', 'backupCore()', 'secondary space') +
        '<p class=note>JSON includes private notes from both tracks. Store it privately.</p><label>Restore a saved backup<input type=file accept=".json" onchange="restoreCore(this)"></label><p id=importMsg></p>',
    ) +
    '</aside></div>';
}
function reviewPage() {
  let due = activeDue(),
    up = [...bank, ...drills]
      .filter((q) => state.review[q.id]?.at > Date.now())
      .sort((a, b) => state.review[a.id].at - state.review[b.id].at);
  root.innerHTML =
    title(
      'Review schedule',
      'Missed questions return in 10 minutes. Successful scheduled reviews advance through 1, 3, 7 and 14 days.',
    ) +
    '<div class=grid>' +
    card(
      '<h2>' +
        due.length +
        ' due now</h2>' +
        (due.length
          ? B('Start review', 'startRun(activeDue())', 'primary space')
          : para('You’re caught up. Try an unseen question or revisit a mistake.')) +
        arr(due, (q) =>
          B(units[q.u].title + ' · ' + q.text, "startRun([lookupQ('" + q.id + "')])", 'item'),
        ) +
        '<h3 class=space>Coming up</h3>' +
        (arr(
          up.slice(0, 12),
          (q) =>
            '<div class=trackrow>' +
            row(
              units[q.u].title,
              '<span class=muted>' + new Date(state.review[q.id].at).toLocaleString() + '</span>',
            ) +
            '</div>',
        ) || para('Complete a scenario to schedule your first review.')),
    ) +
    '<aside>' +
    card(
      '<h3>' +
        missed().length +
        ' missed questions</h3>' +
        B('Revisit mistakes', 'startRun(missed())', 'secondary space') +
        B('Practice unseen', 'startRun(shuffle(fresh()).slice(0,10))', 'primary space') +
        B('Recall cards', 'cardsCore(0)', 'secondary space'),
    ) +
    '</aside></div>';
}
function cardsCore(k) {
  let u = units[Math.floor(k / 4)],
    term = u.terms[k % 4];
  pop(
    'Card ' + (k + 1) + ' / ' + units.length * 4,
    title(term[0], 'What does it do?') +
      '<details><summary>Reveal answer</summary>' +
      para(term[1]) +
      '</details><div class=actions>' +
      B(
        'Previous',
        'cardsCore(' + ((k + units.length * 4 - 1) % (units.length * 4)) + ')',
        'secondary',
      ) +
      B('Next', 'cardsCore(' + ((k + 1) % (units.length * 4)) + ')') +
      '</div>',
  );
}
function backupCore() {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' }));
  a.download = 'snowtrail-progress.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function coreRoute() {
  let match = location.hash.match(/^#core-([0-5])(?:-(\d+))?$/);
  if (match && (+match[2] < (match[1] === '5' ? examples.length : units.length) || !match[2]))
    show(+match[1], match[2] ? +match[2] : null);
  else if (location.hash.startsWith('#study-') || location.hash.startsWith('#set=')) {
    document.body.classList.remove('studio');
    route();
  } else if (location.hash === '#library') legacy(s.t);
  else show(0);
}
m.onclose = () => {
  if (!document.body.classList.contains('studio')) clearInterval(timer);
};
onhashchange = coreRoute;
coreRoute();
async function restoreCore(input) {
  let msg = $('#importMsg');
  try {
    if (ai) {
      msg.textContent = 'Use Progress on the Core page to restore both tracks.';
      return;
    }
    let file = input.files[0];
    if (!file) return;
    if (file.size > 4500000) throw Error();
    let raw = JSON.parse(await file.text()),
      c = raw.core3,
      valid = (v, max) => Number.isInteger(v) && v >= 0 && v < max;
    if (raw.gen4) {
      let g = raw.gen4;
      if (
        !valid(g.current, 12) ||
        !Array.isArray(g.log) ||
        !Array.isArray(g.runs) ||
        !g.notes ||
        !g.read ||
        !g.star ||
        !g.labs ||
        !g.review
      )
        throw Error();
      for (let r of [...g.runs, ...(g.exam ? [g.exam] : [])]) {
        if (
          !valid(r.pos, 48) ||
          r.ids.length !== 48 ||
          !r.ids.every((id) => /^aiMock(?:[0-9]|1[01])-[0-3]$/.test(id)) ||
          !r.exam ||
          !r.ord.every((a) => a.length === 4 && a.every((x) => valid(x, 4))) ||
          !Object.values(r.answers).every((a) => Array.isArray(a) && a.every((x) => valid(x, 4)))
        )
          throw Error();
        if (r !== g.exam && !valid(r.score, 49)) throw Error();
      }
    }
    if (!c) c = { current: 0, log: [], runs: [], read: {}, notes: {}, star: {}, review: {} };
    if (
      !valid(c.current, 18) ||
      !valid(raw.t, 2) ||
      !Array.isArray(c.log) ||
      !Array.isArray(raw.log) ||
      !Array.isArray(c.runs)
    )
      throw Error();
    for (let r of c.log)
      if (!lookupQ(r.id) || typeof r.ok !== 'boolean' || !Number.isFinite(r.time)) throw Error();
    for (let r of raw.log) if (!valid(r.q, 32) || typeof r.ok !== 'boolean') throw Error();
    for (let [id, r] of Object.entries(c.review))
      if (!lookupQ(id) || !Number.isFinite(r.at) || !Number.isInteger(r.level)) throw Error();
    for (let obj of [c, raw])
      for (let k of ['read', 'star', 'notes'])
        if (
          !obj[k] ||
          typeof obj[k] !== 'object' ||
          Object.values(obj[k]).some((v) => typeof v !== (k === 'notes' ? 'string' : 'boolean'))
        )
          throw Error();
    for (let i of Object.values(raw.current)) if (!valid(i, 16)) throw Error();
    for (let r of [...c.runs, ...(c.exam ? [c.exam] : [])]) {
      if (
        !valid(r.pos, 100) ||
        !Number.isFinite(r.end) ||
        r.ids.length !== 100 ||
        new Set(r.ids).size !== 100 ||
        !r.ids.every(lookupQ) ||
        !r.exam ||
        !r.flags ||
        !r.checked ||
        !r.ord.every((a) => a.length === 4 && a.every((x) => valid(x, 4))) ||
        !Object.values(r.answers).every((a) => Array.isArray(a) && a.every((x) => valid(x, 4)))
      )
        throw Error();
      if (r !== c.exam && (!valid(r.score, 101) || !Number.isFinite(r.time))) throw Error();
    }
    if (
      !confirm(
        'Replace your study history on this browser with the selected backup? Export your current progress first if you want to keep it.',
      )
    )
      return;
    localStorage.snowtrail = JSON.stringify(raw);
    location.reload();
  } catch {
    msg.textContent =
      'Unable to restore. Choose a valid SnowTrail backup and check browser storage.';
  } finally {
    input.value = '';
  }
}
function recommend() {
  let weak = units
    .map((u) => ({
      u,
      score: (u.qs.filter((q) => recent(q.id)?.ok === false).length / u.qs.length) * weights[u.d],
    }))
    .sort((a, b) => b.score - a.score)[0];
  return weak.score > 0
    ? weak.u
    : units.find((u) => !state.read[u.i]) ||
        units.find((u) => u.qs.some((q) => !recent(q.id))) ||
        units[state.current];
}

const snowtrailHome = home;
home = function () {
  snowtrailHome();
  root.querySelector('.grid > div').insertAdjacentHTML('afterbegin', objectiveMap());
};
