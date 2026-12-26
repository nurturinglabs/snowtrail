const tracks = [
  'Session context',
  'Warehouse economics',
  'Caching & history',
  'Pruning & scans',
  'Portfolio SQL',
  'Windows & ranking',
  'JSON & arrays',
  'Loading & quality',
  'Incremental pipelines',
  'Access & recovery',
];
const prefixes = [
  '',
  "WITH w(job,wait_ms,run_ms,credits_hr) AS (SELECT * FROM VALUES ('A',54000,6000,2),('B',0,60000,4),('C',10000,20000,2))",
  '',
  'FROM SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.LINEITEM',
  "WITH h(issuer,q,par) AS (SELECT * FROM VALUES ('Atlas',1,40),('Atlas',1,60),('Birch',1,50),('Atlas',2,125),('Cedar',2,125))",
  "WITH h(issuer,q,par) AS (SELECT * FROM VALUES ('Atlas',1,100),('Birch',1,50),('Atlas',2,125),('Cedar',2,125),('Atlas',3,90),('Cedar',3,80))",
  'WITH src AS (SELECT PARSE_JSON(column1) AS v FROM VALUES (\'{"id":"A","bonds":[{"par":40},{"par":60}]}\'),(\'{"id":"B","bonds":[]}\'))',
  "WITH raw(id,amt,dt) AS (SELECT * FROM VALUES (1,'40','2025-01-01'),(2,'NA','2025-01-02'),(3,'60','bad'),(4,'0','2025-01-04'))",
  "WITH events(seq,id,op,amt) AS (SELECT * FROM VALUES (1,'A','I',40),(2,'B','I',60),(3,'A','U',50),(4,'B','D',NULL),(5,'C','I',20))",
  "WITH h(desk,acct,par) AS (SELECT * FROM VALUES ('A','AC1234',40),('A','AC5678',60),('B','AC9876',75))",
];
const examples =
  `Check your connection|0|SELECT CURRENT_ROLE(), CURRENT_WAREHOUSE();|Your active role and compute context. A missing warehouse may appear as NULL.|A session can authenticate before compute is selected. A constant query does not prove table access.|Include the current database and schema.|SELECT CURRENT_DATABASE(), CURRENT_SCHEMA();|These are defaults for resolving unqualified names.
Resolve a name|0|SELECT CURRENT_DATABASE() AS db_name, CURRENT_SCHEMA() AS schema_name;|One row with session defaults, possibly null.|Two worksheets can resolve the same short name differently. A qualified name still requires access.|Return a fallback when schema is unset.|SELECT COALESCE(CURRENT_SCHEMA(),'No schema selected');|COALESCE changes the displayed value only.
Case-sensitive aliases|0|SELECT 40 AS par, 60 AS "Par";|Headers PAR and Par.|Unquoted identifiers normally fold to uppercase. Quoted mixed case needs exact spelling under default settings.|Add the two fields in an outer query.|SELECT par + "Par" AS total FROM (SELECT 40 AS par, 60 AS "Par");|The two distinct identifiers sum to 100.
Inspect clock context|0|SELECT CURRENT_DATE(), CURRENT_TIMESTAMP();|The current session date and timestamp.|Reporting cutoffs depend on timezone. A UTC day can differ from the local business day.|Find the UTC calendar date.|SELECT TO_DATE(CONVERT_TIMEZONE('UTC',CURRENT_TIMESTAMP()));|Convert the instant before taking its date.
Test a session variable|1|SET trail_limit_501 = 100;~SELECT 125 > $trail_limit_501 AS exceeds;~UNSET trail_limit_501;|TRUE in the middle statement.|A variable lives in one connection. Run statements in order in a fresh worksheet session.|Compare equality at the limit and clean up.|SET trail_limit_501 = 125;~SELECT 125 > $trail_limit_501;~UNSET trail_limit_501;|Strict comparison returns FALSE.
Find the slowest jobs|0|SELECT job,wait_ms+run_ms AS elapsed FROM w ORDER BY elapsed DESC,job;|A and B tie at 60000 ms. C takes 30000.|Elapsed time includes both waiting and executing in this simplified model.|Return just the longest execution.|SELECT job FROM w ORDER BY run_ms DESC LIMIT 1;|B executes for 60 seconds.
Diagnose overload|0|SELECT job,ROUND(100*wait_ms/(wait_ms+run_ms),1) AS wait_pct FROM w ORDER BY job;|A 90%, B 0%, C 33.3%.|Queue-heavy work points to capacity contention. Resizing for faster execution alone misses the wait.|Find jobs waiting longer than they run.|SELECT job FROM w WHERE wait_ms>run_ms;|Only A spends most of its time waiting.
Predict a resize|0|SELECT job,wait_ms+run_ms/2 AS new_ms FROM w ORDER BY job;|A 57000, B 30000, C 20000.|Assume execution halves and queues stay fixed. Real speedup depends on parallelism.|Rank by absolute savings.|SELECT job,run_ms/2 AS saved FROM w ORDER BY saved DESC;|B, C, A. The gain depends on original execution time.
Price cold starts|0|SELECT job,ROUND(GREATEST(run_ms,60000)*credits_hr/3600000,4) AS credits FROM w ORDER BY job;|A 0.0333, B 0.0667, C 0.0333.|Assume separate warehouse starts and immediate stops. The standard startup minimum applies per start. These are modeled compute credits.|Calculate combined credits before rounding.|SELECT ROUND(SUM(GREATEST(run_ms,60000)*credits_hr)/3600000,4) FROM w;|0.1333. Sum before rounding.
Model a dashboard burst|0|SELECT CEIL(50/8.0) AS clusters_needed;|7 under a model of eight concurrent slots per cluster.|Scale-out addresses concurrency. Actual capacity depends on queries, warehouse and scaling policy.|Estimate queued work with four clusters.|SELECT GREATEST(50-4*8,0) AS queued;|18 initially waiting under the fixed-slot assumption.
Reuse a persisted result|2|SELECT L_RETURNFLAG,SUM(L_EXTENDEDPRICE) AS gross @ GROUP BY 1 ORDER BY 1;|Run exactly twice. Expect identical totals if data is unchanged. Check Query History for reuse.|A faster repeat alone is inconclusive. Result eligibility includes unchanged data, SQL and access conditions.|Change the projection and compare the profile.|SELECT L_RETURNFLAG,COUNT(*) AS n @ GROUP BY 1 ORDER BY 1;|The original sum cannot directly answer a count.
Control cached results|3|SHOW PARAMETERS LIKE 'USE_CACHED_RESULT' IN SESSION;|Note the value and level in a fresh dedicated session.|A parameter override changes persisted-result reuse. It does not empty warehouse-local blocks.|In a new disposable session with no prior session override, run the SELECT twice while reuse is off. Run UNSET even if a query fails.|ALTER SESSION SET USE_CACHED_RESULT=FALSE;~SELECT SUM(L_QUANTITY) @;~SELECT SUM(L_QUANTITY) @;~ALTER SESSION UNSET USE_CACHED_RESULT;|Compare cache percentages and scan bytes. UNSET restores inherited settings. Close the disposable session afterward.
Read a previous result|0|SELECT 40 AS par UNION ALL SELECT 60;~SELECT SUM(par) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()));|100 in the second statement.|Execute consecutively in the same session. Intervening statements change the previous ID.|Return the largest prior value.|SELECT 40 AS par UNION ALL SELECT 60;~SELECT MAX(par) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()));|60. Explicit result access differs from automatic reuse.
Inspect session history|4|SELECT total_elapsed_time,execution_time,queued_overload_time FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION(RESULT_LIMIT=>10)) ORDER BY start_time DESC;|Up to ten recent statements with millisecond timings.|Elapsed time can include compilation and provisioning. Do not attribute all nonexecution time to overload.|Show only overloaded queries.|SELECT queued_overload_time FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION(RESULT_LIMIT=>10)) WHERE queued_overload_time>0;|An empty result is valid if none waited for capacity.
Measure local cache|4|SELECT bytes_scanned,percentage_scanned_from_cache FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION(RESULT_LIMIT=>20)) WHERE bytes_scanned>0;|Rows with actual scans, if any. The cache fraction ranges from 0 to 1.|Warehouse cache measures local block reuse. Zero bytes alone cannot identify its cause.|Show percentages with one decimal.|SELECT ROUND(100*percentage_scanned_from_cache,1) AS pct FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION(RESULT_LIMIT=>20)) WHERE bytes_scanned>0;|Multiply the fraction by 100 before comparing runs.
Compare column scans|2|SELECT SUM(L_QUANTITY) @;|One total. Record scan bytes in Query Profile.|Columnar projection can reduce I/O. Compare only executions with actual scans.|Add another independent measure.|SELECT SUM(L_QUANTITY),SUM(L_EXTENDEDPRICE) @;|The quantity total stays fixed. Additional projected data can increase bytes scanned.
Narrow a date range|2|SELECT SUM(L_QUANTITY) @ WHERE L_SHIPDATE>=DATE '1995-01-01' AND L_SHIPDATE<DATE '1996-01-01';|One annual total. Record partitions scanned and total.|Partition bounds can eliminate ranges. A narrow output alone cannot guarantee pruning.|Restrict to January.|SELECT SUM(L_QUANTITY) @ WHERE L_SHIPDATE>=DATE '1995-01-01' AND L_SHIPDATE<DATE '1995-02-01';|Compare actual scan counts. Unchanged counts can indicate range overlap.
Rewrite a predicate|2|SELECT SUM(L_DISCOUNT) @ WHERE YEAR(L_SHIPDATE)=1995;|A 1995 total.|The optimizer may rewrite expressions. Verify equivalent results before claiming a performance benefit.|Use a half-open date interval.|SELECT SUM(L_DISCOUNT) @ WHERE L_SHIPDATE>=DATE '1995-01-01' AND L_SHIPDATE<DATE '1996-01-01';|Same total. Compare partitions rather than assuming the rewrite wins.
Check selective lookups|2|SELECT COUNT(*) @ WHERE L_ORDERKEY=1;|Count of line items for one order.|Multiple lines can share an order. A selective result may still scan many blocks.|Inspect matching line numbers.|SELECT L_LINENUMBER,L_QUANTITY @ WHERE L_ORDERKEY=1 ORDER BY 1;|The output row count should match the count query. Examine scan operators separately.
Quantify pruning|4|SELECT partitions_scanned,partitions_total FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION(RESULT_LIMIT=>20)) WHERE partitions_total>0;|Recent statements with partition statistics.|Keep the denominator nonzero. Multi-table statement metrics combine scans.|Calculate percent skipped.|SELECT ROUND(100*(1-partitions_scanned/NULLIF(partitions_total,0)),1) AS skipped FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION(RESULT_LIMIT=>20)) WHERE partitions_total>0;|Fewer scanned partitions need not imply proportionally faster execution.
Consolidate lots|0|SELECT issuer,q,SUM(par) AS total FROM h GROUP BY issuer,q ORDER BY q,issuer;|Q1 Atlas 100, Birch 50. Q2 Atlas and Cedar 125 each.|An issuer can have multiple lots per snapshot.|Show only groups with multiple lots.|SELECT issuer,q FROM h GROUP BY issuer,q HAVING COUNT(*)>1;|Only Atlas Q1.
Filter material exposure|0|SELECT issuer,q,SUM(par) FROM h GROUP BY issuer,q HAVING SUM(par)>=100;|Three qualifying groups.|HAVING evaluates aggregates. A row filter would lose both small Atlas lots.|Raise the threshold strictly above 100.|SELECT issuer,q FROM h GROUP BY issuer,q HAVING SUM(par)>100;|Two Q2 issuers remain.
Find new holdings|0|SELECT issuer FROM h WHERE q=2 MINUS SELECT issuer FROM h WHERE q=1;|Cedar.|Set difference is directional and removes duplicates.|Find exits.|SELECT issuer FROM h WHERE q=1 MINUS SELECT issuer FROM h WHERE q=2;|Birch exited.
Reconcile snapshots|0|SELECT q,SUM(par) AS total FROM h GROUP BY q ORDER BY q;|150 then 250.|Snapshot balances should be compared across dates rather than accumulated.|Compute the net change in one row.|SELECT SUM(IFF(q=2,par,-par)) FROM h;|Net increase 100.
Avoid fan-out|0|SELECT SUM(par) FROM h JOIN (SELECT 1 AS n UNION ALL SELECT 2) x ON TRUE WHERE q=1;|300 instead of 150.|Two matching records duplicate every lot. DISTINCT on amounts can erase legitimate equal lots.|Use an existence test instead.|SELECT SUM(par) FROM h WHERE q=1 AND EXISTS (SELECT 1);|150. Existence retains each input row once.
Track prior holdings|0|SELECT issuer,q,par,LAG(par) OVER(PARTITION BY issuer ORDER BY q) AS prev FROM h ORDER BY issuer,q;|Atlas previous values NULL, 100, 125.|Each partition starts with no prior row.|Compute the signed change.|SELECT issuer,q,par-LAG(par) OVER(PARTITION BY issuer ORDER BY q) AS delta FROM h ORDER BY issuer,q;|Atlas changes +25 and −35.
Handle ties|0|SELECT issuer,q,RANK() OVER(PARTITION BY q ORDER BY par DESC) AS r FROM h QUALIFY r=1;|Both Atlas and Cedar lead Q2.|RANK preserves ties. Adding issuer to its ordering would break them.|Keep exactly one winner per quarter.|SELECT issuer,q FROM h QUALIFY ROW_NUMBER() OVER(PARTITION BY q ORDER BY par DESC,issuer)=1;|Atlas wins the Q2 alphabetical tie.
Portfolio weights|0|SELECT issuer,q,ROUND(100*par/SUM(par) OVER(PARTITION BY q),2) AS pct FROM h;|Both Q2 holdings weigh 50%.|Calculate the denominator across the full quarter before filtering winners.|Keep one leader without changing its weight.|SELECT issuer,q,100*par/SUM(par) OVER(PARTITION BY q) AS pct FROM h QUALIFY ROW_NUMBER() OVER(PARTITION BY q ORDER BY par DESC,issuer)=1;|Q2 leader remains 50%.
Latest per issuer|0|SELECT issuer,q,par FROM h QUALIFY ROW_NUMBER() OVER(PARTITION BY issuer ORDER BY q DESC)=1;|Birch appears at Q1 although others reach Q3.|Latest per entity can mix stale and current snapshots.|Keep only the global latest quarter.|SELECT * FROM h QUALIFY q=MAX(q) OVER();|Only Atlas and Cedar at Q3.
Detect missing periods|0|SELECT q,LAG(q) OVER(ORDER BY q) AS previous_q FROM h WHERE issuer='Atlas' AND q<>2;|Q3 follows Q1 in the filtered data.|LAG uses observed rows, even across gaps.|Suppress nonadjacent comparisons.|SELECT q,IFF(q-LAG(q) OVER(ORDER BY q)=1,par-LAG(par) OVER(ORDER BY q),NULL) AS delta FROM h WHERE issuer='Atlas' AND q<>2;|Both deltas are NULL.
Inspect a nested array|0|SELECT v:id::STRING,ARRAY_SIZE(v:bonds) FROM src;|A has two, B has zero.|An empty array exists even though it contains no children.|Return only empty portfolios.|SELECT v:id::STRING FROM src WHERE ARRAY_SIZE(v:bonds)=0;|B.
Address one element|0|SELECT v:id::STRING,v:bonds[0].par::NUMBER FROM src;|A 40, B NULL.|Array indexing starts at zero. Missing paths return SQL NULL.|Read the second element.|SELECT v:id::STRING,v:bonds[1].par::NUMBER FROM src;|A 60, B NULL.
Expand positions|0|SELECT v:id::STRING,f.index,f.value:par::NUMBER FROM src,LATERAL FLATTEN(INPUT=>v:bonds) f;|Two rows for A only.|Default expansion omits empty arrays.|Preserve B.|SELECT v:id::STRING,f.value:par::NUMBER FROM src,LATERAL FLATTEN(INPUT=>v:bonds,OUTER=>TRUE) f;|B contributes a null placeholder.
Count real children|0|SELECT COUNT(*) FROM src,LATERAL FLATTEN(INPUT=>v:bonds,OUTER=>TRUE) f;|Three rows including the placeholder.|COUNT(*) includes every emitted row.|Exclude placeholder rows without removing the parent.|SELECT v:id::STRING,COUNT(f.index) FROM src,LATERAL FLATTEN(INPUT=>v:bonds,OUTER=>TRUE) f GROUP BY 1;|A 2 and B 0.
Aggregate nested par|0|SELECT SUM(f.value:par::NUMBER) FROM src,LATERAL FLATTEN(INPUT=>v:bonds) f;|100.|Convert nested values before arithmetic.|Report zero for empty portfolios.|SELECT v:id::STRING,COALESCE(SUM(f.value:par::NUMBER),0) FROM src,LATERAL FLATTEN(INPUT=>v:bonds,OUTER=>TRUE) f GROUP BY 1;|A 100 and B 0.
Reject malformed amounts|0|SELECT id,TRY_TO_NUMBER(amt) FROM raw;|ID 2 becomes NULL. ID 4 stays zero.|Failed conversion and a valid zero carry different meanings.|Identify the offending record.|SELECT id,amt FROM raw WHERE TRY_TO_NUMBER(amt) IS NULL;|ID 2, NA.
Validate business dates|0|SELECT id,TRY_TO_DATE(dt,'YYYY-MM-DD') FROM raw;|ID 3 becomes NULL.|An explicit format avoids relying on automatic parsing.|Count valid dates.|SELECT COUNT(TRY_TO_DATE(dt,'YYYY-MM-DD')) FROM raw;|Three.
Separate rejected records|0|SELECT id FROM raw WHERE TRY_TO_NUMBER(amt) IS NULL OR TRY_TO_DATE(dt,'YYYY-MM-DD') IS NULL;|IDs 2 and 3.|One failed field is sufficient to reject a row under this rule.|Return accepted IDs.|SELECT id FROM raw WHERE TRY_TO_NUMBER(amt) IS NOT NULL AND TRY_TO_DATE(dt,'YYYY-MM-DD') IS NOT NULL;|IDs 1 and 4.
Test control totals|0|SELECT SUM(TRY_TO_NUMBER(amt)) FROM raw;|100, including a row with an invalid date.|A numeric total can mask unrelated quality errors.|Require a valid date too.|SELECT SUM(TRY_TO_NUMBER(amt)) FROM raw WHERE TRY_TO_DATE(dt,'YYYY-MM-DD') IS NOT NULL;|40. ID 3 no longer contributes.
Stage a temporary sample|5|CREATE TEMPORARY TABLE trail_feed_501 AS SELECT * FROM VALUES (1,'40'),(2,'NA') AS t(id,amt);~SELECT COUNT(*) FROM trail_feed_501;|Two rows in your scratch session.|A temporary landing table allows inspection before conversion. Use a fresh session and close it after the solution.|Return only numeric records in the same session.|SELECT id,TRY_TO_NUMBER(amt) FROM trail_feed_501 WHERE TRY_TO_NUMBER(amt) IS NOT NULL;|ID 1 returns 40. Closing the session removes the temporary object.
Read a watermark|0|SELECT * FROM events WHERE seq>2 ORDER BY seq;|Events 3, 4 and 5.|This models a monotonic event feed. A real stream uses version offsets.|Advance the checkpoint to 4.|SELECT * FROM events WHERE seq>4;|Only C at 5.
Identify changed keys|0|SELECT DISTINCT id FROM events WHERE seq>2;|A, B and C.|Deletes still count as changes.|List only deleted keys.|SELECT id FROM events WHERE seq>2 AND op='D';|B.
Collapse repeated events|0|SELECT * FROM events QUALIFY ROW_NUMBER() OVER(PARTITION BY id ORDER BY seq DESC)=1;|A updated, B deleted, C inserted.|Choose the latest event before applying deletion logic.|Return current live records.|SELECT * FROM events QUALIFY ROW_NUMBER() OVER(PARTITION BY id ORDER BY seq DESC)=1 AND op<>'D';|A 50 and C 20.
Find a resurrection bug|0|SELECT * FROM events WHERE op<>'D' QUALIFY ROW_NUMBER() OVER(PARTITION BY id ORDER BY seq DESC)=1;|B reappears at 60.|Filtering tombstones early makes older records appear current.|Fix the aggregate.|SELECT SUM(amt) FROM (SELECT * FROM events QUALIFY ROW_NUMBER() OVER(PARTITION BY id ORDER BY seq DESC)=1) WHERE op<>'D';|70 instead of 130.
Replay a batch|0|SELECT COUNT(*) FROM (SELECT * FROM events UNION ALL SELECT * FROM events);|Ten rows after replay.|Appending without a unique event key duplicates work.|Deduplicate using the unique event sequence.|SELECT COUNT(DISTINCT seq) FROM (SELECT * FROM events UNION ALL SELECT * FROM events);|Five distinct events. Real deduplication requires stable IDs.
Model row restrictions|0|SELECT * FROM h WHERE desk='A';|Two rows.|This models a filter. Query text alone cannot enforce an access policy.|Compare the B total.|SELECT SUM(par) FROM h WHERE desk='B';|75.
Mask identifiers|0|SELECT CONCAT('****',RIGHT(acct,2)) AS masked FROM h;|Three partially hidden IDs.|Projection changes displayed values without removing records. This is a simulation.|Suppress all identifiers for desk B.|SELECT desk,IFF(desk='B',NULL,RIGHT(acct,2)) AS suffix FROM h;|One NULL, two visible suffixes.
Build a partner view|0|SELECT desk,SUM(par) FROM h GROUP BY desk;|A 100, B 75.|Aggregation removes account detail but small groups can reveal individual exposures.|Require two records in every published group.|SELECT desk,SUM(par) FROM h GROUP BY desk HAVING COUNT(*)>=2;|Only A remains. This is a teaching threshold, not a disclosure guarantee.
Reconcile a bad update|0|SELECT acct,par,IFF(acct='AC1234',0,par) AS after_par FROM h;|One value falls from 40 to 0.|Model the prior snapshot and candidate repair before changing stored data.|Isolate the affected key.|SELECT acct FROM h WHERE par<>IFF(acct='AC1234',0,par);|AC1234. In a real repair also inspect intervening updates.
Verify a recovery snapshot|5|CREATE TEMPORARY TABLE trail_restore_501 AS SELECT 40 AS par;~CREATE TEMPORARY TABLE trail_snapshot_501 AS SELECT * FROM trail_restore_501;~UPDATE trail_restore_501 SET par=0;~SELECT par FROM trail_snapshot_501;|The saved copy still shows 40.|Run sequentially in a new scratch session. This creates a physical snapshot for comparison. Close the session after the challenge.|Inspect the current value.|SELECT par FROM trail_restore_501;|Current value 0. Reading the snapshot does not undo the update.`
    .split('\n')
    .map((line, i) => {
      let [name, type, sql, out, why, task, answer, result] = line.split('|'),
        topic = Math.floor(i / 5),
        prefix = prefixes[topic];
      function build(x) {
        return (
          (prefix && topic !== 3 && type !== '5' ? prefix + '\n' : '') +
          x.replaceAll('@', 'FROM SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.LINEITEM')
        ).replaceAll('~', '\n');
      }
      return {
        name,
        type: +type,
        sql: build(sql),
        out,
        why,
        task,
        answer: build(answer),
        result,
        topic,
        i,
      };
    });
const access = [
    'Read-only',
    'Session variable',
    'Sample data',
    'Session setting',
    'Session history',
    'Scratch schema',
  ],
  needs = [
    'Use an approved role and warehouse. Data is inline or session context only.',
    'Use a new disposable session. Run UNSET before leaving.',
    'Requires SELECT on SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.LINEITEM. Queries can scan millions of rows.',
    'Requires sample data access and a dedicated disposable session. Run cleanup even on failure.',
    'Select a database and use your own active session. Empty history is possible.',
    'Requires CREATE TABLE in an approved scratch schema. Use a fresh session, check the names are unused and close it afterward.',
  ],
  levels = ['Beginner', 'Intermediate', 'Intermediate', 'Advanced', 'Expert'],
  fields = ['Elapsed time (ms)', 'Partitions scanned', 'Bytes scanned'];
let queryLab = '';
let journal = JSON.parse(localStorage.trailJournal || '{}'),
  filters = ['', '', '', ''];
function journalSave() {
  localStorage.trailJournal = JSON.stringify(journal);
}
function experimentPage(k) {
  if (k != null && examples[k]) return detail(k);
  let count = examples.filter((e) => journal[e.i]?.done).length;
  root.innerHTML =
    '<section class=summit>' +
    cap('Snowflake · Hands-on practice') +
    '<h1>Experiment Lab</h1>' +
    para(
      '15 topics · SQL, Snowpark and Cortex. Exercises run in your Snowflake account only after you copy them. Some use synthetic teaching data, while others inspect your session or use shared sample data.',
    ) +
    '<div class=actions>' +
    B('Continue ' + I(9), 'go(5,' + (examples.find((e) => !journal[e.i]?.done)?.i ?? 0) + ')') +
    B('Lab journal', "queryLab='';filters.fill('');filters[2]='Journal';go(5)", 'secondary') +
    '</div></section><div class="card space">' +
    row(
      '<h2>' + examples.length + ' experiments</h2>',
      cap(count + ' / ' + examples.length + ' complete'),
    ) +
    prog(count, examples.length) +
    '<p class=note>Use an authorized environment. Queries may consume credits. No connection to your account is made here.</p><input type=search class=space aria-label="Search experiments" placeholder="Search by number, topic, function or exercise…" oninput="queryLab=this.value;filterLabs()" id=labquery><div class=filterlab>' +
    arr(
      [tracks, access, ['Unfinished', 'Completed', 'Journal'], [...new Set(levels)]],
      (v, i) =>
        '<select aria-label="' +
        ['Topic', 'Access', 'Status', 'Level'][i] +
        '" onchange="filters[' +
        i +
        ']=this.value;filterLabs()"><option value="">' +
        ['All topics', 'All access types', 'All statuses', 'All levels'][i] +
        '</option>' +
        arr(v, (x) => '<option ' + (filters[i] === x ? 'selected' : '') + '>' + x + '</option>') +
        '</select>',
    ) +
    '</div><div class=row><b id=matchesLab></b>' +
    B('Clear filters', "queryLab='';filters.fill('');go(5)", 'secondary') +
    '</div><div id=lablist></div></div>';
  $('#labquery').value = queryLab;
  filterLabs();
}
function labResults() {
  return examples.filter((e) => {
    let j = journal[e.i];
    return (
      (!queryLab.trim() ||
        (/^\d+$/.test(queryLab.trim())
          ? Number(queryLab) === e.i + 1
          : [tracks[e.topic], e.name, e.sql, e.task, e.answer]
              .join(' ')
              .toLowerCase()
              .includes(queryLab.trim().toLowerCase()))) &&
      (!filters[0] || tracks[e.topic] === filters[0]) &&
      (!filters[1] || access[e.type] === filters[1]) &&
      (!filters[3] || levelFor(e) === filters[3]) &&
      (!filters[2] ||
        (filters[2] === 'Journal'
          ? j?.notes || j?.values?.some(Boolean)
          : filters[2] === 'Completed'
            ? j?.done
            : !j?.done))
    );
  });
}
function filterLabs() {
  let list = labResults();
  $('#matchesLab').textContent =
    list.length + ' experiments · ' + list.filter((x) => journal[x.i]?.done).length + ' completed';
  $('#lablist').innerHTML =
    arr(list, (e) =>
      B(
        '<span class="icon i' +
          (e.topic % 4) +
          '">' +
          (journal[e.i]?.done ? '✓' : String(e.i + 1).padStart(2, '0')) +
          '</span><div>' +
          e.name +
          '<p>' +
          tracks[e.topic] +
          ' · ' +
          levelFor(e) +
          ' · ' +
          access[e.type] +
          '</p></div><span class=push>' +
          I(10) +
          '</span>',
        'go(5,' + e.i + ')',
        'item',
      ),
    ) || para('No matches. Change a filter or add a journal entry.');
}
function contextFor(e) {
  return (
    [
      'Live SQL · inline data or session context',
      'Live session state · use a disposable session',
      'Live query · Snowflake shared sample data',
      'Live session setting · use a dedicated session',
      'Live query history · reads your current session',
      'Live DDL · isolated scratch schema required',
      'Teaching model · synthetic SQL data',
      'Live DDL · temporary sandbox objects',
      'Live Snowpark Python · worksheet execution',
      'Live Cortex inference · approved use and possible service charges',
      'Live metadata inspection · visibility follows your role',
      'Live dynamic table · refresh can consume warehouse credits',
    ][e.type] || 'Review the access notes before running'
  );
}
function detail(i) {
  let e = examples[i],
    j = (journal[i] ??= { values: [] });
  let code = (v, id) =>
    '<pre id="' +
    id +
    '">' +
    esc(v) +
    '</pre>' +
    B('Copy code', "copyExp('" + id + "',this)", 'secondary');
  root.innerHTML =
    '<div class=focus>' +
    B('← All experiments', 'go(5)', 'secondary') +
    B('More in ' + tracks[e.topic], 'topicOnly(' + e.topic + ')', 'space secondary') +
    '<article class="card chapter space">' +
    cap('Experiment ' + (i + 1) + ' / ' + examples.length + ' · ' + levelFor(e)) +
    '<h2>' +
    e.name +
    '</h2><div class=box><b>' +
    access[e.type] +
    '</b> · ' +
    contextFor(e) +
    '. ' +
    needs[e.type] +
    ' Review the requirements before copying code.</div>' +
    cap('01 · ' + tracks[e.topic]) +
    '<h3>' +
    (e.type === 8 ? 'Predict, then run in a Python worksheet' : 'Predict, then run in Snowsight') +
    '</h3>' +
    (e.type === 7 || e.type === 11
      ? '<div class=bad>Run one statement at a time. Stop on any error. Use only an empty personal sandbox. Never drop or modify a pre-existing object. Check the solution for cleanup before starting.</div>'
      : '') +
    code(e.sql, 'starter') +
    '<details><summary>Expected result & reasoning</summary>' +
    para(e.out) +
    para(e.why) +
    '</details><section>' +
    cap('02 · Independent challenge') +
    para(e.task) +
    '<details><summary>Show solution</summary>' +
    code(e.answer, 'solution') +
    para(e.result) +
    '</details></section><section>' +
    cap('03 · Personal lab journal') +
    '<p>Use comparable runs. Record numbers and general observations only. Keep company data, identifiers and SQL out of this journal.</p><div class=measure><b>Metric</b><b>Run 1</b><b>Run 2</b><b>Change</b>' +
    arr(
      fields,
      (f, k) =>
        '<span>' +
        f +
        '</span>' +
        arr(
          [0, 1],
          (n) =>
            '<input type=number min=0 step=any aria-label="' +
            f +
            ' run ' +
            (n + 1) +
            '" id=metric' +
            (2 * k + n) +
            ' oninput="logMetric(' +
            i +
            ',' +
            (2 * k + n) +
            ',this)">',
        ) +
        '<b id=delta' +
        k +
        '></b>',
    ) +
    '</div><textarea aria-label="Observations" placeholder="What changed? What would you test next?" oninput="journal[' +
    i +
    '].notes=this.value;journalSave()"></textarea><div class=muted>Autosaved in this browser · separate from study backups</div><div class=actions>' +
    B(
      j.done ? '✓ Complete · Undo' : 'Mark complete',
      'journal[' +
        i +
        '].done=!journal[' +
        i +
        '].done;journalSave();this.textContent=journal[' +
        i +
        "].done?'✓ Complete · Undo':'Mark complete'",
    ) +
    B(
      nextExp(i) != null ? 'Next experiment →' : 'Back to results',
      nextExp(i) == null ? 'go(5)' : 'go(5,' + nextExp(i) + ')',
      'secondary',
    ) +
    '</div></section></article></div>';
  $('textarea').value = j.notes || '';
  for (let k = 0; k < 6; k++) $('#metric' + k).value = j.values[k] ?? '';
  deltas(j);
}
function logMetric(i, k, x) {
  journal[i].values[k] = x.validity.valid ? x.value : '';
  journalSave();
  deltas(journal[i]);
}
function deltas(j) {
  fields.forEach((_, k) => {
    let a = j.values[2 * k],
      b = j.values[2 * k + 1];
    $('#delta' + k).textContent =
      !a || !b
        ? '—'
        : +a === 0
          ? +b === 0
            ? '0'
            : '+' + b
          : (((b - a) / a) * 100).toFixed(1) + '%';
  });
}
async function copyExp(id, b) {
  let node = $('#' + id);
  try {
    await navigator.clipboard.writeText(node.textContent);
    b.textContent = 'Copied ✓';
  } catch {
    let r = document.createRange();
    r.selectNodeContents(node);
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    b.textContent = 'Selected · use Copy';
  }
}
