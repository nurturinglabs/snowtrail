const ai = location.pathname.includes('genai');
const extensions =
  `Edition selection|A team needs multi-cluster warehouses and 30 days of Time Travel on permanent tables. Standard does not meet either requirement. Enterprise adds both. Business Critical adds controls such as private connectivity for sensitive workloads. Compare feature needs before choosing a tier.|Transaction visibility|A statement sees committed changes available when it begins, plus its own transaction’s prior writes. A second session cannot inspect another session’s uncommitted updates. Repeating a SELECT after a concurrent commit can return a different answer.|Storage projection|Columnar storage lets a query for issuer and par avoid fetching a large narrative column. A row filter and a narrow projection save work along different dimensions.
Worksheet hygiene|Record role, warehouse, schema and query ID before comparing environments. Pin the fully qualified name in scheduled scripts so changing a default cannot redirect a write.|Notebook reproducibility|A cell can consume stale state left by another cell. Restart the session and run cells in order. Separate dependency installation from data preparation and assertions.|Deployment checks|Use a dedicated development connection profile. Run a read-only identity check first and stop a script on failure to avoid partial deployment.
Identifier resolution|An unquoted trade_id resolves as TRADE_ID. A quoted "trade_id" preserves case by default. A generated query can therefore fail even if a case-insensitive text search finds the name.|Parameter precedence|Inspect SHOW PARAMETERS at the session level before changing an account default. A user override may keep the old behavior for new connections.|Session context|USE DATABASE changes the active namespace. Verify CURRENT_SCHEMA again. A fully qualified identifier removes name ambiguity but still requires privileges.
Standard scaling|Favor responsiveness when analysts arrive together. More clusters can reduce queue time at the cost of extra running clusters. Observe queue duration before raising the maximum.|Economy scaling|Prefer fuller utilization before adding clusters. A workload with a strict latency target can suffer from this extra waiting. Compare tail latency as well as average credits.|Idle gaps|A minute between short queries creates a trade-off between billed idle time and losing cached blocks. Repeated restarts each incur a minimum. Benchmark representative arrival patterns.
Dynamic tables|Declare the desired SELECT and a target lag. Snowflake manages refresh. A missed freshness target calls for checking refresh history, dependencies and compute capacity.|Iceberg ownership|Distinguish Snowflake-managed catalogs from externally managed catalogs. The catalog tracks metadata while object storage holds files. Choose based on which engine must control updates.|Secure views|Use a secure view when the definition or filtering logic is sensitive. It limits certain optimizer shortcuts. It does not eliminate the need to limit columns and grants.
Lazy plans|Building a Snowpark transformation need not fetch records. An action triggers work. Filter and aggregate before collecting a result that might exceed local memory.|Functions versus procedures|A UDF returns a value or table in query logic. Use a stored procedure for multi-step operations invoked with CALL. Check caller versus owner rights before deploying.|Model lifecycle|Version feature definitions with the trained model. Test the same transformations during inference to detect training-serving skew.
Role hierarchy|Grant access roles to functional roles. A role above another inherits privileges. Inspect the direction of every edge when investigating excess access.|Ownership|OWNERSHIP is powerful. In managed access schemas the schema owner or a role with MANAGE GRANTS centralizes decisions about grants on contained objects.|Service identities|Use supported noninteractive authentication for scheduled jobs. Keep private keys out of SQL and source control and plan rotation with a tested fallback.
Policy order|When a row access policy and masking policy apply to a table, row access is evaluated first. Test returned row counts separately from displayed values.|Tag inheritance|A tag can classify related objects through inheritance. Inspect effective tag values before relying on a tag-based masking policy.|Continuity|A replica reflects the last successful refresh. Measure the recovery point against that timestamp and test promotion permissions separately.
Metering windows|Convert timestamps into one reporting timezone before reconciling usage. A run spanning midnight can appear in two buckets.|Alerts|A notification communicates a condition. A suspend action changes availability. Choose the response according to whether stopping work is acceptable.|Cloud services|Cloud services usage can be subject to daily adjustments. Compare billed credits with raw metering using the appropriate usage view before attributing a discrepancy.
File validation|Use a supported COPY validation mode before loading unfamiliar files. Compare rejected records to control totals. Correct malformed source rows before rerunning.|Directory metadata|Directory tables describe file paths, sizes and modification times. Refresh registration as appropriate. File metadata alone cannot tell you the number of business records.|Unload controls|A query can unload only approved columns. Multiple output files enable parallelism. Request a single file only if a downstream consumer requires it.
Change records|A standard stream can represent an update as a delete and insert pair with update metadata. Use the business key and operation metadata when merging changes.|Staleness|A consumer can fall behind retained history. Track the stream’s staleness horizon and rehearse a trusted snapshot rebuild.|Task graphs|A child can depend on a predecessor. Design retry-safe writes so replay after partial success cannot duplicate trades.
Binding values|Use connector binding for issuer input. For identifiers, use supported identifier handling and restrict permitted object names. These solve different problems.|Fetching results|Batch retrieval bounds client memory. Server-side aggregation additionally reduces bytes crossing the network.|Delegated trust|A successful driver login does not prove the storage integration can read a cloud path. Test these access boundaries separately.
Filter pushdown|A direct date range can expose partition bounds. Compare the actual scan count before and after rewriting a complex predicate.|Join cardinality|For a matched key with m rows on one side and n on the other, an inner join produces m times n pairs. Validate expected grain per key.|Spill diagnosis|Remote spill often signals large intermediate state. Reduce input rows or unnecessary columns and test a larger warehouse against a controlled baseline.
Break-even|Divide daily maintenance cost by savings per query. Below that frequency the optimization raises spend even if latency improves.|Clustering depth|Overlapping partition ranges increase candidate scans. Focus on frequently filtered expressions and compare maintenance against pruning gains.|Eligible acceleration|Check eligibility on representative queries. Extra compute for a scan cannot resolve a missing join condition.
Result reuse|Persisted results can survive warehouse suspension. Exact text alone is insufficient if contributing data or permissions changed.|Warm data|Different SQL may benefit from the same local blocks. A newly provisioned cluster has its own cache state.|Benchmark design|Capture cold and warm runs separately. Keep warehouse size, input date range and result reuse settings consistent.
Array expansion|An empty array usually contributes zero rows to FLATTEN. OUTER can preserve a placeholder. COUNT(*) then differs from counting a non-null child key.|Window frames|Specify ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW for a row-by-row running total. Add a deterministic ordering key to resolve ties.|Period gaps|LAG returns the prior observed row. Join a calendar before applying the window when missing months must appear explicitly.
Retention|Permanent tables can have extended retention on eligible editions. Transient and temporary tables have at most one day and no Fail-safe. Check the effective retention before planning a restore.|Historical statements|BEFORE a statement restores the perspective before its changes. Check later business updates before promoting repaired values.|Clone divergence|Clones initially share blocks. Subsequent writes can keep older blocks alive and raise storage cost. Drop unused development copies under an approved lifecycle.
Consumer access|A database created from a share exposes approved data for reads. Consumers can combine it with local data without editing the provider’s source.|Reader costs|A provider managing a reader account pays for its compute. Set limits and monitor use separately from ordinary partner shares.|Regional distribution|Same-region sharing can reference existing storage. Cross-region delivery may require replication, with freshness and transfer implications.`
    .split('\n')
    .map((x) => x.split('|'));
const coreOld = [...bank];
function buildForms(specs, counts) {
  return Array.from({ length: 5 }, (_, f) =>
    counts.flatMap((n, d) =>
      Array.from({ length: n }, (_, j) => {
        let group = specs.filter((t) => units[t[0]].d === d),
          [u, pattern, reason] = group[j % group.length],
          v = 1 + f * Math.ceil(n / group.length) + Math.floor(j / group.length),
          a = v + 2,
          b = (v % 5) + 2,
          c = (v % 3) + 3;
        let [text, value, unit = ''] = pattern(a, b, c),
          opts = shuffleNums(value, v),
          id = 'form' + f + '-' + d + '-' + j;
        return {
          id,
          u,
          text,
          reason: reason(a, b, c, value),
          terms: opts.map((x) => [
            x + ' ' + unit,
            x === value ? 'Correct result' : 'Recheck the calculation.',
          ]),
          key: [opts.indexOf(value)],
        };
      }),
    ),
  );
}
function shuffleNums(n, v) {
  let values = [n],
    offsets = [-1, 1, -2, 2, -3, 3];
  for (let i = 0; i < 6 && values.length < 4; i++) {
    let x = n + offsets[(i + v) % 6];
    if (x >= 0) values.push(x);
  }
  return values;
}
const coreSpecs = [
  [
    0,
    (a, b) => [
      'A columnar table has ' +
        (a + b) +
        ' equal-width columns. A scan needs ' +
        b +
        ' columns across ' +
        a +
        ' partitions. How many column-partition pairs must be read in this simplified model?',
      a * b,
    ],
    (a, b) => a + ' partitions × ' + b + ' projected columns.',
  ],
  [
    0,
    (a, b) => [
      'A ' +
        a +
        ' TB table is queried by ' +
        b +
        ' independent warehouses. Ignoring caches and retention, how many TB of persistent source data are required?',
      a,
      'TB',
    ],
    () => 'Warehouses share persistent storage.',
  ],
  [
    2,
    (a, b) => [
      'An account contains ' +
        a +
        ' databases with ' +
        b +
        ' schemas each. Each schema has one table named TRADES. How many distinct fully qualified TRADES names exist?',
      a * b,
    ],
    () => 'Each database and schema pair is a distinct namespace.',
  ],
  [
    3,
    (a, b) => [
      'A standard warehouse starts ' +
        a +
        ' separate times, running ' +
        b * 8 +
        ' seconds per start. What is its minimum total billed duration?',
      60 * a,
      's',
    ],
    () => 'Every run is below the 60-second minimum.',
  ],
  [
    3,
    (a, b) => [
      'A simplified cluster supports ' +
        b +
        ' simultaneous reports. A burst brings ' +
        (a * b + 1) +
        ' reports. How many clusters would avoid queuing under this model?',
      a + 1,
    ],
    () => 'Divide by capacity and round up for the final report.',
  ],
  [
    4,
    (a, b) => [
      'A session creates ' +
        a +
        ' temporary tables and ' +
        b +
        ' transient tables. After disconnect, how many of these objects persist?',
      b,
    ],
    () => 'Transient objects survive the session.',
  ],
  [
    5,
    (a, b) => [
      'A Snowpark aggregation reduces ' +
        a * 1000 +
        ' rows to ' +
        b +
        ' groups before collect. How many result rows reach Python?',
      b,
    ],
    () => 'Each group produces one aggregate row.',
  ],
  [
    6,
    (a, b) => [
      'A role inherits ' +
        a +
        ' distinct table grants and has ' +
        b +
        ' direct table grants. Exactly one grant overlaps. How many distinct table grants are effective?',
      a + b - 1,
    ],
    () => 'Count the shared grant once.',
  ],
  [
    7,
    (a, b) => [
      'A row policy allows ' +
        a +
        ' of ' +
        (a + b) +
        ' positions. A masking policy redacts every visible account number. How many rows does COUNT(*) see?',
      a,
    ],
    () => 'Masking changes values, while row access controls cardinality.',
  ],
  [
    8,
    (a, b) => [
      'Two clusters each consume 4 credits per hour and run ' +
        a * 15 +
        ' minutes each. How many compute credits?',
      2 * a,
    ],
    () => 'Each cluster uses one credit per quarter hour.',
  ],
  [
    8,
    (a, b) => [
      'Metering shows ' +
        (a + b) +
        ' credits. Query attribution explains ' +
        a +
        '. How many remain to reconcile?',
      b,
    ],
    () => 'Subtract attributed credits from total usage.',
  ],
  [
    7,
    (a, b) => [
      'A secondary last refreshed at noon. The source commits ' +
        a +
        ' inserts per minute for ' +
        b +
        ' minutes with no refresh. How many new rows are absent?',
      a * b,
    ],
    () => 'Only changes through the latest refresh are present.',
  ],
  [
    9,
    (a, b) => [
      'COPY with CONTINUE reads ' +
        a * 100 +
        ' records and rejects ' +
        b +
        ' malformed rows. How many load?',
      a * 100 - b,
    ],
    () => 'Only the rejected rows are excluded.',
  ],
  [
    9,
    (a, b) => [
      'A clean load receives ' +
        a +
        ' files with ' +
        b +
        ' data rows per file plus one header per file. Headers are skipped. How many records load?',
      a * b,
    ],
    () => 'Headers are outside the stated data-row count.',
  ],
  [
    10,
    (a, b) => [
      'A stream sees ' +
        a +
        ' inserts. A committed consuming INSERT runs. Then ' +
        b +
        ' new rows arrive. How many inserts are now visible?',
      b,
    ],
    () => 'Committed consumption advanced the offset.',
  ],
  [
    11,
    (a, b) => [
      'A connector fetches ' +
        (a * b + 1) +
        ' rows in batches of ' +
        b +
        '. How many nonempty batches return?',
      a + 1,
    ],
    () => 'Include the final partial batch.',
  ],
  [
    12,
    (a, b) => [
      'An issuer has ' +
        a +
        ' lots matching ' +
        b +
        ' reports. How many pairs does an inner join on issuer alone produce?',
      a * b,
    ],
    () => 'Each lot matches every report.',
  ],
  [
    12,
    (a, b) => [
      'A statement spends ' +
        a +
        ' seconds queued and ' +
        b * 2 +
        ' executing. Execution is halved. What is the new elapsed time?',
      a + b,
      's',
    ],
    () => 'Waiting time stays unchanged.',
  ],
  [
    13,
    (a, b) => [
      'Maintenance costs ' +
        a * b +
        ' units per day. Each query saves ' +
        b +
        ' units. How many daily queries exactly break even?',
      a,
    ],
    () => 'Divide maintenance by savings per query.',
  ],
  [
    14,
    (a, b) => [
      'Of ' + (a + b) + ' requests, ' + b + ' reuse persisted results. How many need execution?',
      a,
    ],
    () => 'Subtract result hits from total requests.',
  ],
  [
    15,
    (a, b) => [
      'FLATTEN expands ' +
        a +
        ' arrays with ' +
        b +
        ' elements each and one empty array with OUTER enabled. How many rows?',
      a * b + 1,
    ],
    () => 'The empty array contributes one placeholder.',
  ],
  [
    16,
    (a, b) => [
      'A ' +
        a +
        ' TB table has ' +
        b +
        ' untouched clones. How many TB of source blocks do they collectively reference, counting each physical block once?',
      a,
    ],
    () => 'All branches initially share source blocks.',
  ],
  [
    17,
    (a, b) => [
      'A provider pays for ' +
        a +
        ' reader accounts using ' +
        b +
        ' credits each. Normal share consumers also spend 10 credits on their own warehouses. What does the provider pay for reader compute?',
      a * b,
      'credits',
    ],
    () => 'Exclude compute billed to independent consumers.',
  ],
  [
    16,
    (a, b) => [
      'A bad update affects ' +
        (a + b) +
        ' keys. Later legitimate changes touch ' +
        b +
        ' of those. How many damaged keys have no intervening edit?',
      a,
    ],
    () => 'Remove the keys requiring separate reconciliation.',
  ],
];
