const tasks =
  `Task routing|Choose a method for the requested output.|Sum 40 + 60|Assign a sector|Write a paragraph|SQL returns exactly 100. A model adds uncertainty to a deterministic calculation.|Use AI_CLASSIFY with explicit sectors and a fallback category.|Use AI_COMPLETE with approved figures and a citation requirement.
Label audit|A note says “Rating affirmed. Outlook cut to negative.” Pick a label.|Downgrade|Outlook change|Upgrade|Incorrect. The rating is unchanged.|Correct. Separate outlook from the rating itself.|Incorrect. No higher rating was assigned.
Document units|Debt is 45. Select the source heading before normalizing.|USD thousands|USD millions|Missing|Normalized debt is $45,000.|Normalized debt is $45,000,000.|Stop. Request verification before assuming a multiplier.
Vector geometry|Compare a query vector [1,0] with each candidate.|[3,4]|[5,0]|[-1,0]|Dot product 3 divided by length 5 gives cosine 0.6.|Cosine 1 means identical direction despite a different magnitude.|Cosine −1 indicates opposite direction.
Grounded answer|Atlas requires 3x. Which evidence reaches the generator?|Liquidity only|Birch 5x|Atlas 3x|Abstain. Liquidity commentary contains no covenant.|Abstain. The retrieved clause belongs to another issuer.|Return 3x with the Atlas clause citation.
Search freshness|A new report arrived at noon. Choose the last refresh.|11:55|12:05|Unknown|The report is newer than the index. Changing the prompt cannot help.|Check source inclusion and filters next. A later refresh alone does not prove inclusion.|Inspect service status before making a freshness claim.
Snapshot grain|Atlas has 100 on Monday and 125 Tuesday. Choose the measure.|All dates|Tuesday only|Change|225 double counts a snapshot for current exposure.|125 is the latest observed exposure.|25 is the increase. It is not current exposure.
Agent routing|The request needs a total and an explanation of the outlook.|Search alone|Analyst alone|Both|Research passages cannot establish complete holdings.|Structured exposure alone cannot explain the narrative.|Resolve issuer once, aggregate positions and retrieve the latest note. Cite each independently.
Conversation scope|A follow-up says “What about last quarter?” Select the response.|Reuse current date|Resolve prior quarter|Ignore prior issuer|Repeating the current date silently ignores the change.|Keep the issuer, confirm the calendar and apply the previous cutoff.|Dropping the entity can mix unrelated issuers.
Access boundary|The search owner sees drafts. Choose a control for general readers.|Prompt restriction|Approved-only index|Hide citations|Unsafe. Restricted content still reaches the model.|Limit indexed content and service grants. Test as a restricted user.|Unsafe. The underlying passages can still leak.
Evaluation lab|Two sources are relevant. The ranked list is relevant, irrelevant, irrelevant, relevant.|Top 1|Top 3|Top 4|Precision 100%, recall 50%.|Precision 33.3%, recall 50%.|Precision 50%, recall 100%. Test whether extra context improves the final claim.
Economic comparison|Compare three runs on 100 questions. Minimum acceptable quality is 85%.|80 units, 50 accepted|110 units, 90 accepted|130 units, 95 accepted|1.60 per success. Fails the quality threshold.|1.22 per success. Lowest qualifying cost.|1.37 per success. Higher quality at a premium.`
    .split('\n')
    .map((x) => x.split('|'));
if (ai)
  tasks.forEach((t, i) => {
    labs[i] = [t[0], t[1], t.slice(2, 5).join(' / '), units[i].b];
  });
function playground(i, j = -1) {
  let t = tasks[i];
  $('#play').innerHTML =
    '<div class=actions>' +
    arr(t.slice(2, 5), (x, k) =>
      B(x, 'playground(' + i + ',' + k + ')', j === k ? 'primary' : 'secondary'),
    ) +
    '</div>' +
    (j >= 0 ? '<div class=box>' + t[5 + j] + '</div>' : '');
}
function simRoom() {
  chromeCore(2);
  root.innerHTML =
    '<section class="card focus">' +
    cap('Core lab · simplified capacity model') +
    '<h2>Morning warehouse rush</h2><p>All queries arrive together. Each wave lasts 20 seconds. Clusters start instantly and stop after the final wave or the idle timeout. This model illustrates trade-offs and does not predict Snowflake runtime.</p>' +
    arr(
      [
        ['Concurrent queries', 1, 120, 50],
        ['Maximum clusters', 1, 8, 4],
        ['Idle timeout in seconds', 0, 300, 60],
      ],
      ([n, min, max, v], i) =>
        '<label>' +
        n +
        ' <b id=v' +
        i +
        '></b><input type=range min=' +
        min +
        ' max=' +
        max +
        ' value=' +
        v +
        ' id=r' +
        i +
        ' oninput="rush()"></label>',
    ) +
    '<select aria-label="Size" id=size onchange="rush()"><option value=1>Small · 8 slots · 2 credits/hour</option><option value=2>Medium · 16 slots · 4 credits/hour</option><option value=4>Large · 32 slots · 8 credits/hour</option></select><select id=policy aria-label="Policy" onchange="rush()"><option>Standard model · maximize capacity</option><option>Economy model · fill clusters first</option></select><div id=waves></div>' +
    B('Study sizing', 'go(0,3)') +
    '</section>';
  rush();
}
function rush() {
  let [q, c, t] = [0, 1, 2].map((i) => +($('#v' + i).textContent = $('#r' + i).value)),
    z = +$('#size').value,
    n = Math.max(
      1,
      Math.min(c, ($('#policy').selectedIndex ? Math.floor : Math.ceil)(q / (8 * z))),
    ),
    slots = n * 8 * z,
    w = Math.ceil(q / slots);
  $('#waves').innerHTML =
    '<div class=box>' +
    n +
    ' clusters · ' +
    slots +
    ' slots · ' +
    Math.max(0, q - slots) +
    ' initially queued<br>' +
    w * 20 +
    's to finish · ' +
    ((n * z * 2 * Math.max(60, w * 20 + t)) / 3600).toFixed(3) +
    ' estimated credits including idle time</div>' +
    arr(
      Array.from({ length: w }),
      (_, j) =>
        '<div class=note>Wave ' +
        (j + 1) +
        ' · ' +
        Math.min(slots, q - j * slots) +
        ' running</div><div class=bar><div style="width:' +
        Math.min(100, (100 * (q - j * slots)) / slots) +
        '%"></div></div>',
    ) +
    para(
      'Try 33 queries with Medium and compare both policies. Economy here uses whole clusters before adding more. Actual scaling uses workload forecasts.',
    );
}
function holding() {
  chromeCore(2);
  root.innerHTML =
    '<article class="focus card">' +
    cap('Gen AI capstone · synthetic data · local simulation') +
    '<h1>Holding 360</h1>' +
    para(
      'How much do we own, and what changed? Configure the research assistant to answer with the correct reporting date, approved evidence and a traceable total.',
    ) +
    arr(
      [
        ['Issuer', 'Atlas', 'Birch'],
        ['Reporting basis', 'All snapshots', 'Latest snapshot'],
        ['Access boundary', 'Published only', 'Include restricted drafts'],
        ['Retrieval', 'Liquidity only', 'Latest issuer credit note'],
        ['Tools', 'Search only', 'Analyst + Search'],
      ],
      (a, i) =>
        '<label>' +
        a[0] +
        '<select id=h' +
        i +
        ' onchange="holdingRun()">' +
        arr(a.slice(1), (x) => '<option>' + x + '</option>') +
        '</select></label>',
    ) +
    '<div id=trace></div><h3>Project reflection</h3><p>Explain why a plausible number could still be unsafe to publish. Record one negative test and the evidence you would log.</p><textarea id=reflection oninput="state.memo=this.value;save()"></textarea>' +
    B('Return to labs', 'go(2)') +
    '</article>';
  $('#reflection').value = state.memo || '';
  holdingRun();
}
function holdingRun() {
  let [i, date, draft, ret, both] = [0, 1, 2, 3, 4].map((j) => $('#h' + j).selectedIndex),
    name = i ? 'Birch' : 'Atlas',
    rows = i ? [8, 4, 6] : [38, 22, 19.7],
    par = rows[1] + rows[2] + (date ? 0 : rows[0]),
    note = i ? 'Rating affirmed. Outlook stable.' : 'Rating affirmed. Outlook revised to negative.',
    ok = date && !draft && ret && both;
  $('#trace').innerHTML =
    '<div class=box>Holdings · USD millions<br>March 31 · ' +
    rows[0] +
    '<br>June 30 · Portfolio A ' +
    rows[1] +
    ' + Portfolio B ' +
    rows[2] +
    '</div><h3>Execution trace</h3>' +
    para(
      '1. ' +
        (both ? 'Analyst → $' + par.toFixed(1) + 'M [H' + i + ']' : 'No numerical tool selected.'),
    ) +
    para(
      '2. ' +
        (draft
          ? 'Access denied. Drafts cannot enter the analyst context.'
          : ret
            ? 'Search → ' + note + ' [N' + i + ']'
            : 'Search → cash balances unchanged. No outlook evidence.'),
    ) +
    '<div class="' +
    (ok ? 'good' : 'bad') +
    '">' +
    (ok
      ? name + ' · June 30 · $' + par.toFixed(1) + 'M par [H' + i + ']. ' + note + ' [N' + i + ']'
      : 'Withhold answer. ' +
        (!date ? 'Use one reporting date. ' : '') +
        (draft ? 'Restrict the index. ' : '') +
        (!ret ? 'Find the credit note. ' : '') +
        (!both ? 'Add structured aggregation.' : '')) +
    '</div>' +
    para(
      'Acceptance checks · ' +
        [date, !draft, ret, both].filter(Boolean).length +
        ' / 4 passed. The trace uses deterministic rules, with no external model calls.',
    ) +
    B('Export case report', 'exportCase()', 'secondary');
}
function exportCase() {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob(
      ['Holding 360 · Synthetic case\n' + $('#trace').innerText + '\n' + $('#reflection').value],
      { type: 'text/plain' },
    ),
  );
  a.download = 'Holding360.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
if (ai) {
  let extra =
    `Context budget|A model accepts 8,000 tokens. Instructions use 800 and the answer needs 1,200. A retriever proposes seven 1,000-token excerpts.|Only 6,000 tokens remain. Rank sources before selecting six or fewer. Preserve any exceptions needed to interpret a covenant. Include conversation history and tool output in a real budget.|Would shortening the answer to 200 tokens always be safe?|No. A truncated answer can lose its units, caveats or references. Validate output quality before lowering the cap.
-
-
Similarity is not identity|A query vector [1,0] scores Birch at 0.99 and Atlas at 0.82. The question explicitly names Atlas.|Resolve the issuer first. Restrict eligible passages to the permitted issuer and reporting date, then rank. Cosine proximity captures similar language rather than the right to substitute another issuer.|Would a stricter threshold of 0.95 help?|It would eliminate the relevant candidate while retaining the wrong issuer. Fix eligibility first.
-
When search returns yesterday’s answer|A new covenant arrives at 10:05. The service last indexed at 10:00 and answers a question at 10:06.|Check whether the source query includes the new document and whether refresh completed. Inspect the returned version field. A successful low-latency response can contain old evidence.|Would increasing the number of returned results solve this?|No result count can recover a document missing from the index. Confirm freshness before changing relevance settings.
-
-
A follow-up changes the reporting date|The first question asks for June exposure. A second asks how that compares with year-end. The workspace has both calendar and fiscal reports.|Ask which year-end the user means. Resolve both dates, retrieve comparable portfolios using the same measure, then present both amounts and the change. Carry forward the issuer, not the old reporting cutoff.|What if the second snapshot is incomplete?|Label the gap and withhold the comparison until the coverage is comparable. A partial snapshot can look like a sale.
-
-
-`.split('\n');
  extra.forEach((x, i) => {
    if (x !== '-') cases[i] = x.split('|');
  });
}
