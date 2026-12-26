const $ = (x) => document.querySelector(x),
  m = $('dialog'),
  paths = [
    'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    'M3 5Q8 3 12 6Q16 3 21 5V20Q16 18 12 21Q8 18 3 20Z M12 6V21',
    'M9 3h6M10 3v7l-7 11h18l-7-11V3M7 15h10',
    'M4 20v-6m7 6V4m7 16V9',
    'M12 3l10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
    'M3 21V8l9-5 9 5v13H3m5 0V10h8v11m-8-7h8m-8 4h8',
    'M12 2l9 4v6q-1 7-9 10-8-3-9-10V6zM8 12l3 3 5-6',
    'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
    'M9 3Q10 11 18 12Q10 13 9 21Q8 13 1 12Q8 11 9 3ZM19 2v6m-3-3h6M19 16v5m-2-2h4',
    'M4 12h16m-6-6 6 6-6 6',
    'M9 6l6 6-6 6',
    'M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4m12 14-1-4 4-2M3 13l4 2-1 4M18 5l-1 4 4 2',
  ];
const I = (i) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[i] +
  '"/></svg>';
let s = JSON.parse(localStorage.snowtrail || '{"log":[],"t":0}'),
  page = 0,
  timer;
const save = () => {
    let prev = JSON.parse(localStorage.snowtrail || '{}');
    let other = location.pathname.includes('genai') ? 'core3' : 'gen4';
    if (prev[other]) s[other] = prev[other];
    localStorage.snowtrail = JSON.stringify(s);
  },
  ids = () => Array.from({ length: 8 }, (_, i) => s.t * 8 + i),
  last = (q) => s.log.findLast((r) => r.q === q),
  pool = () => ids().flatMap((i) => [2 * i, 2 * i + 1]),
  done = (i) => [2 * i, 2 * i + 1].filter((q) => last(q)?.ok).length,
  wrong = () => pool().filter((q) => last(q)?.ok === false),
  next = () => Math.floor((wrong()[0] ?? pool().find((q) => !last(q)) ?? pool()[0]) / 2),
  names = ['SnowPro Core', 'SnowPro Gen AI'],
  codes = ['COF-C03', 'GES-C03'];
const btn = (label, fn, c = 'primary') =>
    '<button class="' + c + '" onclick="' + fn + '">' + label + '</button>',
  source = (i) =>
    '<a target=_blank rel=noopener href="https://docs.snowflake.com/en/' +
    D[i][1] +
    '">Snowflake documentation ↗</a>',
  guide = () =>
    '<a target=_blank href="https://learn.snowflake.com/en/certifications/snowpro-' +
    (s.t ? 'GenAI' : 'core') +
    '-c03/">Exam overview ↗</a>';
function pop(title, html) {
  clearInterval(timer);
  m.innerHTML =
    '<div class=row><small>' + title + '</small>' + btn('✕', 'm.close()', '') + '</div>' + html;
  if (!m.open) m.showModal();
  m.scrollTop = 0;
}
m.onclose = () => clearInterval(timer);
function track(t) {
  s.t = t;
  save();
  render(page === 4 ? 0 : page);
}
function render(p = page) {
  if (page === 4 && p !== 4) scrollTo(0, 0);
  if (location.hash.startsWith('#study-')) history.replaceState(null, '', location.pathname);
  page = p;
  let reading = resume(),
    n = wrong().length ? next() : reading,
    count = ids().reduce((a, i) => a + done(i), 0),
    logs = s.log.filter((r) => pool().includes(r.q)),
    pct = Math.round((count / 16) * 100);
  $('nav').innerHTML =
    '<div class=brand><svg style="width:40px;height:40px" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#1367eb"/><path fill="white" d="M4 30L17 8l6 10 4-6 10 18H25l-8-13-7 13z"/></svg>SnowTrail</div>' +
    ['Study', 'Practice', 'Labs', 'Progress']
      .map((v, i) => btn(I(i) + v, 'render(' + i + ')', p === i ? 'active' : ''))
      .join('') +
    '<div class="badge push">' +
    I(11) +
    '</div>';
  let tabs =
    '<div class=tabs>' +
    names
      .map((x, i) => btn(I(i ? 8 : 11) + x, 'track(' + i + ')', i === s.t ? 'active' : ''))
      .join('') +
    '</div>';
  let list = ids()
    .map((i) =>
      btn(
        '<span class="icon i' +
          (i % 4) +
          '">' +
          I(4 + (i % 4)) +
          '</span><span>' +
          D[i][0] +
          '<p>Lesson 0' +
          ((i % 8) + 1) +
          ' &nbsp; · &nbsp; ' +
          (s.read[i] ? '✓ Read' : '3 min read') +
          ' &nbsp; · &nbsp; ' +
          done(i) +
          '/2 checks' +
          (s.star[i] ? ' · ★ Saved' : '') +
          '</p></span><span class=push>' +
          I(10) +
          '</span>',
        'lesson(' + i + ')',
        'item',
      ),
    )
    .join('');
  let stats =
    '<section class=card><h3>Study progress</h3><div class="row space"><b>Chapters read</b><b>' +
    ids().filter((i) => s.read[i]).length +
    ' / 8</b></div><progress class=space max=8 value=' +
    ids().filter((i) => s.read[i]).length +
    '></progress><div class="row space"><b>' +
    names[s.t] +
    '</b><b>' +
    pct +
    '%</b></div><progress class=space max=16 value=' +
    count +
    '></progress><p class=muted>' +
    count +
    ' of 16 checks passed</p><div class="row space"><span>Attempts</span><b>' +
    logs.length +
    '</b></div><div class="row space"><span>Accuracy</span><b>' +
    (logs.length ? Math.round((100 * logs.filter((r) => r.ok).length) / logs.length) + '%' : '—') +
    '</b></div></section>';
  let coach =
    '<section class="card coach"><small class=line>' +
    I(8) +
    ' ' +
    (wrong().length ? 'Review recommended' : 'Your next chapter') +
    '</small><h3 class=space>' +
    D[n][0] +
    '</h3><p>' +
    book[n][1] +
    '</p>' +
    btn('Open chapter ' + I(9), 'lesson(' + n + ')', 'secondary') +
    '</section>';
  let path =
    '<section class=card><div class=row><h2>Study guide</h2><small>' +
    codes[s.t] +
    '</small></div>' +
    tabs +
    list +
    guide() +
    '</section>';
  let hero =
    '<section class=hero><div><small class=line>' +
    I(11) +
    ' Snowflake certification</small><h1>' +
    names[s.t] +
    '</h1><p>' +
    (s.t
      ? 'Build reliable AI workflows with Cortex, from document retrieval to agent evaluation.'
      : 'Follow a portfolio query from storage to execution, then test what you learned.') +
    '</p><div class=actions>' +
    btn(
      (s.current[s.t] != null ? 'Continue reading' : 'Start reading') + I(9),
      'lesson(' + reading + ')',
    ) +
    btn(I(1) + ' Search guide', 'ask()', 'secondary') +
    '</div></div></section>';
  let shelf =
    '<section class=card><h3>My notebook</h3><p class="muted space">Saved chapters and personal notes</p>' +
    (ids()
      .filter((i) => s.star[i] || s.notes[i])
      .map((i) => btn(D[i][0], 'lesson(' + i + ',4)', 'item'))
      .join('') || '<p class=space>Save a chapter or write a note as you read.</p>') +
    '</section>';
  let menu = (arr) =>
    arr
      .map(([x, y, f], j) =>
        btn(
          '<span class="icon i' +
            j +
            '">' +
            I(j + 1) +
            '</span><span>' +
            x +
            '<p>' +
            y +
            '</p></span><span class=push>' +
            I(10) +
            '</span>',
          f,
          'item',
        ),
      )
      .join('');
  let content =
    p === 1
      ? '<section class=card><h2>Practice arena</h2>' +
        tabs +
        menu([
          ['Track diagnostic', 'One question from each chapter', 'quiz(ids().map(i=>2*i))'],
          ['Quick five', 'Randomized questions', 'quiz(shuffle(pool()).slice(0,5))'],
          ['Timed challenge', '16 checks · 12 minutes', 'quiz(shuffle(pool()),true)'],
          ['Mistake bank', wrong().length + ' checks to revisit', 'quiz(wrong())'],
          ['Flashcards', 'Recall each concept before revealing it', 'flash(0)'],
          ['Team challenge', 'Share the same five questions with a colleague', 'share()'],
        ]) +
        '</section>'
      : p === 2
        ? '<section class=card><h2>Interactive labs</h2><p class=space>Work with synthetic portfolio data in local simulations.</p>' +
          menu([
            ['Micro-partition pruning', 'Change the predicate and compare scan counts', 'prune()'],
            ['Evidence retrieval', 'Tune a research assistant and inspect its sources', 'rag()'],
            ['Portfolio SQL', 'Aggregate exposure by issuer', 'sql()'],
          ]) +
          '</section>'
        : path;
  $('main').innerHTML =
    (p ? '<h1>' + ['', 'Practice', 'Labs', 'Your progress'][p] + '</h1>' : hero) +
    '<div class=grid>' +
    content +
    '<aside>' +
    (p === 3 ? stats + coach + shelf : coach + stats + shelf) +
    btn('How studying works ↗', 'about()', '') +
    '</aside></div>';
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let queue, k, score, end, answers;
function quiz(a, t = false) {
  if (!a.length)
    return pop(
      'Mistake bank',
      '<h2>No missed checks yet</h2>' + btn('Try five', 'quiz(shuffle(pool()).slice(0,5))'),
    );
  queue = a;
  k = score = 0;
  answers = [];
  end = t ? Date.now() + 720000 : 0;
  question();
}
function question() {
  if (k >= queue.length) return finish();
  let q = queue[k],
    i = q >> 1,
    d = D[i],
    b = 3 + 4 * (q % 2);
  pop(
    'Question ' + (k + 1) + ' / ' + queue.length,
    '<small id=clock></small><h2>' +
      d[b] +
      '</h2>' +
      shuffle([1, 2, 3])
        .map((j) => btn(d[b + j], 'check(this,' + j + ')', 'choice'))
        .join('') +
      '<div id=feedback></div>',
  );
  if (end) {
    let tick = () => {
      let r = Math.ceil((end - Date.now()) / 1000);
      if (r <= 0) return finish();
      $('#clock').textContent =
        Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0') + ' remaining';
    };
    timer = setInterval(tick, 1000);
    tick();
  }
}
function check(el, j) {
  let q = queue[k],
    i = q >> 1,
    ok = j === 1;
  score += +ok;
  s.log.push({ q, ok, time: Date.now() });
  answers.push({ q, ok });
  save();
  render();
  m.querySelectorAll('.choice').forEach((x) => (x.disabled = true));
  k++;
  if (end) return question();
  el.classList.add(ok ? 'good' : 'bad');
  $('#feedback').innerHTML =
    '<p class=' +
    (ok ? 'good' : 'bad') +
    '>' +
    (ok ? 'Correct' : 'Review this · ' + D[i][4 + 4 * (q % 2)]) +
    '</p><p>' +
    D[i][2] +
    '</p>' +
    source(i) +
    '<div class=space>' +
    btn(k === queue.length ? 'See results' : 'Next question →', 'question()') +
    '</div>';
  $('#feedback').scrollIntoView({ block: 'nearest' });
}
function finish() {
  pop(
    'Session report',
    '<h2>' +
      score +
      ' / ' +
      queue.length +
      ' correct</h2><p>' +
      answers.length +
      ' answered. ' +
      (wrong().length ? 'Focus next on ' + D[next()][0] + '.' : 'Keep practicing with a new set.') +
      '</p>' +
      (page === 4 ? btn('Return to chapter', 'm.close()') : '') +
      btn('View study plan', 'm.close();render(3)', 'secondary') +
      answers
        .map(
          ({ q, ok }) =>
            '<details class=space><summary>' +
            (ok ? '✓ ' : '✗ ') +
            D[q >> 1][3 + 4 * (q % 2)] +
            '</summary><p>' +
            D[q >> 1][4 + 4 * (q % 2)] +
            ' · ' +
            D[q >> 1][2] +
            '</p></details>',
        )
        .join(''),
  );
}
function flash(j) {
  let d = D[ids()[j]];
  pop(
    'Recall · ' + (j + 1) + ' / 8',
    '<h2>' +
      d[0] +
      '</h2><p>' +
      d[3] +
      '</p><details><summary>Reveal answer</summary><p>' +
      d[4] +
      '. ' +
      d[2] +
      '</p></details><br>' +
      btn('Next card', 'flash(' + ((j + 1) % 8) + ')'),
  );
}
function share() {
  let url = location.href.split('#')[0] + '#set=' + shuffle(pool()).slice(0, 5).join(',');
  pop(
    'Team challenge',
    '<h2>Same questions, independent scores</h2><p>Share this link with people who have site access. Scores stay on each device.</p><input readonly onclick="this.select()" value="' +
      url +
      '">' +
      btn('Copy link', 'copyLink(this)'),
  );
}
async function copyLink(b) {
  let x = m.querySelector('input');
  x.select();
  try {
    await navigator.clipboard.writeText(x.value);
    b.textContent = 'Copied';
  } catch {
    b.textContent = 'Select and copy the link';
  }
}
function words(t) {
  return [
    ...new Set(
      t
        .toLowerCase()
        .match(/[a-z0-9]+/g)
        ?.filter(
          (x) =>
            x.length > 2 &&
            !'the and what where when which how are for from does can this with why should into snowflake'
              .split(' ')
              .includes(x),
        )
        .map((x) => x.replace(/s$/, '')) || [],
    ),
  ];
}
function rank(q, docs) {
  let a = docs.map(words);
  return a
    .map((v, i) => ({
      i,
      score:
        words(q)
          .filter((x) => v.includes(x))
          .reduce(
            (z, x) => z + Math.log((1 + a.length) / a.filter((w) => w.includes(x)).length),
            0,
          ) / Math.sqrt(v.length),
    }))
    .sort((x, y) => y.score - x.score)
    .filter((x) => x.score > 0);
}
function about() {
  pop(
    'Under the hood',
    '<h2>How SnowTrail works</h2><p>Search ranks chapter text using inverse document frequency. Rare matching terms carry more weight. Results are prepared excerpts with links for verification. No generative model or Snowflake account is connected.</p><p>Continue reading reopens your chapter. Review recommendations prioritize missed checks. Progress counts the latest correct response per check. Accuracy includes retries. Neither predicts an exam score.</p><p>This independent pilot covers selected objectives. All practice questions are original. Activity stays in browser storage.</p>' +
      guide(),
  );
}
function prune() {
  pop(
    'Lab 01 · Simulation',
    '<h2>Micro-partition pruning</h2><p>Find a bond by price. Each block shows its minimum and maximum. Blue blocks require a scan.</p><code>SELECT * FROM bonds WHERE price = <b id=price></b></code><input aria-label=Price type=range min=80 max=119 value=95 oninput="scan()"><select aria-label=Clustering onchange="scan()"><option>Ordered prices</option><option>Overlapping prices</option></select><div id=blocks></div><p>Compare both layouts at 95. Snowflake can skip a block only if its metadata rules out a match.</p>' +
      source(5),
  );
  scan();
}
function scan() {
  let v = +m.querySelector('input').value,
    c = 0;
  $('#price').textContent = v;
  $('#blocks').innerHTML =
    '<div class="line space">' +
    (m.querySelector('select').selectedIndex
      ? [
          [80, 101],
          [84, 110],
          [88, 119],
          [91, 105],
        ]
      : [
          [80, 89],
          [90, 99],
          [100, 109],
          [110, 119],
        ]
    )
      .map(([a, b]) => {
        let hit = a <= v && v <= b;
        c += +hit;
        return '<div class="part ' + (hit ? 'hit' : '') + '">' + a + '–' + b + '</div>';
      })
      .join('') +
    '</div><h3>' +
    c +
    ' of 4 scanned · ' +
    (4 - c) * 25 +
    '% pruned</h3>';
}
const notes = [
  'Atlas credit review. Atlas liquidity remains stable.',
  'Atlas bond covenant. Minimum interest coverage is 3x.',
  'Birch bond covenant. Minimum interest coverage is 5x.',
  'Birch liquidity outlook remains stable.',
];
function rag() {
  pop(
    'Lab 02 · Synthetic research',
    '<h2>Can you trust the answer?</h2><p>Find the Atlas coverage requirement. Try a vague search, then add “bond covenant”. Inspect the retrieved evidence.</p><input aria-label=Search value="Atlas liquidity" oninput="retrieve()"><select aria-label="Result count" onchange="retrieve()"><option>Top 1</option><option>Top 2</option><option>Top 3</option></select><div id=evidence></div>' +
      source(10),
  );
  retrieve();
}
function retrieve() {
  let a = rank(m.querySelector('input').value, notes).slice(
      0,
      m.querySelector('select').selectedIndex + 1,
    ),
    ok = a.some((x) => x.i === 1);
  $('#evidence').innerHTML =
    '<p class=' +
    (ok ? 'good' : 'bad') +
    '>' +
    (ok
      ? 'Supported · Atlas requires 3x coverage [2].'
      : 'Insufficient evidence for Atlas. Withhold the answer.') +
    '</p>' +
    a.map((x) => '<div class=box>[' + (x.i + 1) + '] ' + notes[x.i] + '</div>').join('') +
    '<p class=muted>Local term ranking · Evidence check uses a known reference passage. No model call.</p>';
}
function sql() {
  pop(
    'Lab 03 · SQL pattern check',
    '<h2>Exposure by issuer</h2><p>Holdings contains (issuer, par_usd). Return issuer and total par by issuer. Use SUM and GROUP BY.</p><div class=box>Atlas · 100<br>Birch · 75<br>Atlas · 50</div><textarea aria-label=SQL>SELECT issuer,\nFROM holdings</textarea>' +
      btn('Check SQL', 'validate()') +
      '<div id=result></div><p class=muted>Checks a single SQL pattern locally. No query execution.</p><details><summary>Show solution</summary><p>SELECT issuer, SUM(par_usd) FROM holdings GROUP BY issuer;</p></details>',
  );
}
function validate() {
  let v = $('textarea').value.trim();
  $('#result').innerHTML =
    /^select\s+issuer\s*,\s*sum\s*\(\s*par_usd\s*\)(?:\s+(?:as\s+)?\w+)?\s+from\s+holdings\s+group\s+by\s+(issuer|1)\s*;?$/i.test(
      v,
    )
      ? '<p class=good>Expected output · Atlas 150, Birch 75</p>'
      : '<p class=bad>Check the column order, SUM(par_usd), table and grouping. Use an unqualified table name.</p>';
}
function challenge() {
  if (/^#set=\d+(,\d+){4}$/.test(location.hash)) {
    let a = location.hash.slice(5).split(',').map(Number);
    if (a.every((q) => q < 32 && q >> 4 === a[0] >> 4)) {
      track(a[0] >> 4);
      quiz(a);
    }
  }
}
