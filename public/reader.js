for (let key of ['current', 'notes', 'read', 'star', 'positions']) s[key] ??= {};
function resume() {
  let i = s.current[s.t];
  return i != null && !s.read[i] ? i : (ids().find((x) => !s.read[x]) ?? next());
}
function esc(t) {
  return t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
function lesson(i, step = -1) {
  if (m.open) m.close();
  if (location.hash !== '#study-' + i) history.pushState(null, '', '#study-' + i);
  s.t = i >> 3;
  s.current[s.t] = i;
  save();
  page = 4;
  let b = book[i],
    j = i % 8,
    namesec = ['Concept', 'Example', 'Compare', 'Recall', 'Notes'],
    lab = { 5: 'prune()', 10: 'rag()', 0: 'sql()', 7: 'sql()' }[i];
  let items = ids()
    .map((x) =>
      btn(
        '<span>' + (s.read[x] ? '✓' : '0' + ((x % 8) + 1)) + '</span>' + D[x][0],
        'lesson(' + x + ')',
        x === i ? 'active' : '',
      ),
    )
    .join('');
  let main = $('main');
  document
    .querySelectorAll('nav button')
    .forEach((el, x) => el.classList.toggle('active', x === 0));
  main.innerHTML =
    '<div class="row readerhead" style="margin-bottom:18px">' +
    btn('← Study guide', 'render(0)', 'secondary') +
    '<div class=line>' +
    btn('Search', 'ask()', '') +
    btn(s.star[i] ? '★ Saved' : '☆ Save', 'bookmark(' + i + ',this)', 'secondary') +
    '</div></div><select class=compact aria-label="Choose chapter" onchange="lesson(+this.value)">' +
    ids()
      .map((x) => '<option value=' + x + (x === i ? ' selected' : '') + '>' + D[x][0] + '</option>')
      .join('') +
    '</select><div class=reader><aside class="toc card"><small>' +
    names[s.t] +
    ' · ' +
    codes[s.t] +
    '</small>' +
    items +
    '<hr style="border:1px solid #edf2f7">' +
    btn('Switch to ' + names[1 - s.t], 'track(' + (1 - s.t) + ')', '') +
    '</aside><article class="reading card"><div class=banner><small>Chapter 0' +
    (j + 1) +
    ' / 08 &nbsp; · &nbsp; ' +
    D[i][0] +
    '</small><h1>' +
    b[0] +
    '</h1><p>' +
    b[1] +
    '</p></div><div class=chapter><div class=chapnav>' +
    namesec.map((x, k) => btn(x, 'jump(' + k + ')', '')).join('') +
    '</div><div id=sec0><h2>How it works</h2><p>' +
    b[2] +
    '</p><p>' +
    b[3] +
    '</p></div><section id=sec1><small>Worked example</small><h2>' +
    b[4] +
    '</h2><p>' +
    b[5] +
    '</p><pre>' +
    esc(b[6]).replaceAll('~', '\n') +
    '</pre><details open><summary>Walk through the result</summary><p>' +
    b[7] +
    '</p></details>' +
    (lab ? btn('Try the interactive lab ' + I(9), lab, 'secondary') : '') +
    '</section><section id=sec2><small>Compare the concepts</small><h2>' +
    b[8] +
    '</h2>' +
    b
      .slice(9, 12)
      .map((y) => y.split(' · '))
      .map(
        ([a, ...rest]) =>
          '<div class=def><b>' + a + '</b><span>' + rest.join(' · ') + '</span></div>',
      )
      .join('') +
    '<div class="trap space"><b>Common trap</b>' +
    b[12] +
    '</div></section><section id=sec3><small>Active recall</small><h2>Explain it in your own words</h2><p>' +
    b[13] +
    '</p><details><summary>Reveal the reasoning</summary><p>' +
    b[14] +
    '</p></details></section><section id=sec4><h3>My notes</h3><textarea id=journal aria-label="My notes" placeholder="What would you want to remember tomorrow?" oninput="s.notes[' +
    i +
    ']=this.value;save()"></textarea><span class=muted>Saved automatically in this browser</span><div class=source>' +
    source(i) +
    ' &nbsp; · &nbsp; ' +
    guide() +
    '</div></section><section><small>Chapter recap</small><p>' +
    D[i][2] +
    '</p><div class=actions>' +
    btn(s.read[i] ? '✓ Read · Undo' : 'Mark as read', 'mark(' + i + ',this)', 'secondary') +
    btn('Practice · 2 questions', 'quiz([' + [i * 2, i * 2 + 1] + '])') +
    '</div><div class="row space">' +
    (j ? btn('← Previous', 'lesson(' + (i - 1) + ')', '') : '<span></span>') +
    btn(j === 7 ? 'Finish track →' : 'Read & continue →', 'advance(' + i + ')', '') +
    '</div></section></div></article></div>';
  $('#journal').value = s.notes[i] || '';
  scrollTo(0, 0);
  if (step > 0) jump(step);
  else if (s.positions[i]) scrollTo(0, s.positions[i]);
}
function jump(k) {
  $('#sec' + k).scrollIntoView({ block: 'start' });
}
window.addEventListener(
  'scroll',
  () => {
    if (page === 4 && $('.reader')) {
      s.positions[s.current[s.t]] = scrollY;
      save();
    }
  },
  { passive: true },
);
function bookmark(i, el) {
  s.star[i] = !s.star[i];
  save();
  el.textContent = s.star[i] ? '★ Saved' : '☆ Save';
}
function mark(i, el) {
  s.read[i] = !s.read[i];
  save();
  el.textContent = s.read[i] ? '✓ Read · Undo' : 'Mark as read';
  $('.toc .active span').textContent = s.read[i] ? '✓' : '0' + ((i % 8) + 1);
}
function advance(i) {
  s.read[i] = true;
  s.positions[i] = 0;
  save();
  if (i % 8 === 7) {
    render(3);
    scrollTo(0, 0);
  } else lesson(i + 1);
}
function ask() {
  pop(
    'SnowTrail · Both tracks',
    '<h2>Search the study guide</h2><input aria-label="Search chapters" placeholder="Try pruning, roles or groundedness" oninput="lookup(this.value)"><div class=line>' +
      ['Time Travel', 'Caching', 'RAG']
        .map((x) =>
          btn(
            x,
            "m.querySelector('input').value=this.textContent;lookup(this.textContent)",
            'secondary',
          ),
        )
        .join('') +
      '</div><div id=matches></div>',
  );
  m.querySelector('input').focus();
}
function lookup(q) {
  let a = rank(
    q.replace(/caching/gi, 'cache'),
    book.map((x, i) => D[i][0] + ' ' + D[i][2] + ' ' + x.join(' ')),
  );
  $('#matches').innerHTML =
    a
      .slice(0, 6)
      .map(({ i }) => {
        let k = rank(q, book[i])[0]?.i ?? 1;
        return btn(
          '<small>' +
            names[i >> 3] +
            '</small><h3>' +
            D[i][0] +
            '</h3><p>' +
            esc(book[i][k].replaceAll('~', ' ').slice(0, 185)) +
            '…</p>',
          'lesson(' + i + ',' + (k < 4 ? 0 : k < 8 ? 1 : k < 13 ? 2 : 3) + ')',
          'result',
        );
      })
      .join('') || '<p>Try a topic such as warehouse or Cortex.</p>';
}
function route() {
  let h = location.hash;
  if (/^#study-([0-9]|1[0-5])$/.test(h)) lesson(+h.slice(7));
  else {
    if (m.open) m.close();
    render(0);
    challenge();
  }
}
onhashchange = route;
render(0);
route();
