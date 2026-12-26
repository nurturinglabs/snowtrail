tracks.splice(
  0,
  tracks.length,
  'Architecture & metadata',
  'Virtual warehouses',
  'Query caching',
  'Micro-partitions & clustering',
  'Query Profile & optimization',
  'Roles & privileges',
  'Loading & unloading',
  'JSON & semi-structured data',
  'Advanced SQL & windows',
  'Time Travel & cloning',
  'Streams & tasks',
  'Dynamic tables',
  'Data sharing',
  'Snowpark Python',
  'Cortex AI',
);
examples.forEach(
  (x, i) => (x.topic = i < 45 ? [0, 1, 2, 3, 8, 8, 7, 6, 10][Math.floor(i / 5)] : i < 48 ? 5 : 9),
);
access.push(
  'SQL model',
  'Sandbox objects',
  'Snowpark Python',
  'Cortex inference',
  'Metadata inspection',
  'Dynamic table sandbox',
);
needs.push(
  'Read-only teaching model using synthetic rows. It does not change the underlying Snowflake feature.',
  'Use an isolated, disposable development schema with object creation rights. Run in order once. Only use unused names. Remove the lab objects afterward.',
  'Run in a Snowflake Python worksheet with Snowpark, handler main and Table return type. Use an authorized warehouse.',
  'Run only where Cortex AI functions and model use are approved. These calls can incur additional charges. Use the synthetic literals only.',
  'Read-only inspection. Visibility depends on your role and active database. Keep identifiers and output in your work environment.',
  'Dedicated sandbox only. Requires CREATE DYNAMIC TABLE, source privileges and USAGE on a warehouse. Refresh can incur costs. Drop the lab objects immediately after the exercise.',
);
const add = (topic, type, rows, prefix = '', wrap = (x) => x) => {
  for (let line of rows.trim().split('\n')) {
    let [name, start, out, task, end, result] = line.split('|'),
      i = examples.length;
    const build = (x) => wrap(prefix + x.replaceAll('~', '\n') + (type === 8 ? '' : ';'));
    examples.push({
      topic,
      type,
      i,
      name,
      sql: build(start),
      out,
      task,
      answer: build(end),
      result,
      why: tips[topic],
    });
  }
};
const tips = [
  'Check the active namespace and visibility before comparing sessions.',
  'Separate idle, queued and executing time before changing capacity.',
  'Compare result reuse with block reuse. A short runtime alone proves neither.',
  'A range overlap makes a block eligible for scanning. It does not guarantee a match.',
  'Compare results first, then inspect scan, join and aggregate operators in Query Profile.',
  'Verify both intended access and unintended inheritance.',
  'Reconcile accepted and rejected counts before trusting totals.',
  'Check the data type and row count after each transformation.',
  'Identify the output grain before applying a window.',
  'Compare the point-in-time state against current rows before attempting any repair.',
  'Track source versions separately from successful consumption.',
  'Compare actual refresh lag to the target and inspect the dependency chain.',
  'Test the consumer-visible projection separately from provider access.',
  'Inspect the output schema and consider which transformations execute before fetching results.',
  'Treat generated values as predictions. Check the output against the supplied evidence.',
];
add(
  0,
  10,
  `Locate account context|SELECT CURRENT_ACCOUNT(),CURRENT_REGION()|Account identifier and deployment region.|Add organization context.|SELECT CURRENT_ORGANIZATION_NAME(),CURRENT_REGION()|The organization can span several accounts.
Discover schema visibility|SELECT COUNT(*) FROM INFORMATION_SCHEMA.SCHEMATA|Count of visible schemas.|List only schema names.|SELECT schema_name FROM INFORMATION_SCHEMA.SCHEMATA ORDER BY 1|Results reflect the active role.
Inventory table types|SELECT table_type,COUNT(*) FROM INFORMATION_SCHEMA.TABLES GROUP BY 1|Counts by object type.|Exclude system views.|SELECT table_type,COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE table_schema<>'INFORMATION_SCHEMA' GROUP BY 1|Compare the difference attributable to metadata views.
Inspect column contracts|SELECT data_type,COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS GROUP BY 1|Type distribution.|Find nullable columns by type.|SELECT data_type,COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE is_nullable='YES' GROUP BY 1|Nullability is a schema property, not an observed null count.
Estimate storage footprint|SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE table_type='BASE TABLE'|Visible base tables.|Summarize reported bytes by schema.|SELECT table_schema,SUM(bytes) FROM INFORMATION_SCHEMA.TABLES WHERE table_type='BASE TABLE' GROUP BY 1|Use for orientation, not as an invoice.`,
);
add(
  1,
  10,
  `Inspect warehouse settings|SHOW WAREHOUSES|Visible warehouses and state.|Read configured sizes immediately after SHOW.|SELECT "size",COUNT(*) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) GROUP BY 1|Quoted lowercase output names preserve SHOW labels.
Check warehouse defaults|SELECT CURRENT_WAREHOUSE()|Active session compute.|Detect an unset warehouse.|SELECT CURRENT_WAREHOUSE() IS NULL AS needs_compute|TRUE indicates missing session compute context.`,
);
add(
  1,
  6,
  `Scale a single query|SELECT 120*2/3600.0|120 seconds at 2 credits per hour costs about 0.067.|Try 80 seconds at 4 credits per hour.|SELECT 80*4/3600.0|About 0.089. Faster costs more here.
Choose cluster count|SELECT CEIL(73/12.0)|Seven clusters at twelve modeled slots each.|Limit to five and count waiting requests.|SELECT GREATEST(73-5*12,0)|13 waiting.
Track peak billing|SELECT 4*3*15/60.0|Three clusters at four credits per hour for 15 minutes consume 3.|Add 45 minutes on one cluster.|SELECT 3+4*45/60.0|6 total.
Compare idle gaps|SELECT 6*60 AS billed_seconds|Six short cold starts cost 360 seconds.|Keep compute running for six ten-second queries separated by five 20-second gaps.|SELECT 6*10+5*20|160 seconds before final idle time.
Split ETL from BI|SELECT 8*0.5+2*2 AS combined|Separate half-hour ETL and two-hour BI cost 8 credits.|Price one large warehouse for two hours at eight per hour.|SELECT 8*2|16 credits assuming the same elapsed interval.
Budget a weekday schedule|SELECT 22*8*2|22 eight-hour days at 2 credits per hour cost 352.|Solve for hours per day under 264 credits.|SELECT 264/(22*2)|6 hours.
Quantify queue share|SELECT 100*30/(30+10+60)|30% of 100 seconds is overload waiting.|Remove ten seconds of startup only.|SELECT ROUND(100*30/90,2)|33.33% even though queue duration did not change.
Find break-even runtime|SELECT 2*300 AS rate_seconds|Baseline rate times seconds is 600.|Find equal-cost duration at rate 8.|SELECT 2*300/8|75 seconds, above the minimum.`,
);
add(
  2,
  0,
  `Inspect result metadata|SELECT 10::NUMBER AS lot;~DESCRIBE RESULT LAST_QUERY_ID()|Result metadata includes LOT.|Repeat with a string.|SELECT '10' AS lot;~DESCRIBE RESULT LAST_QUERY_ID()|The representation changes even if display looks identical.
Order retrieved rows|SELECT column1 AS n FROM VALUES (2),(1);~SELECT n FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) ORDER BY n|1 then 2.|Reverse the ordering on a fresh result.|SELECT column1 AS n FROM VALUES (2),(1);~SELECT n FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) ORDER BY n DESC|Explicit sorting guarantees order.
Track statement identity|SELECT 7;~SELECT LAST_QUERY_ID()|Identifier of the preceding statement.|Repeat the literal and compare IDs.|SELECT 7;~SELECT LAST_QUERY_ID()|A new statement ID does not rule out result reuse.`,
);
add(
  2,
  4,
  `Inspect repeat scans|SELECT bytes_scanned FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION(RESULT_LIMIT=>15))|Recent bytes read.|Count zero-byte entries.|SELECT COUNT_IF(bytes_scanned=0) FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION(RESULT_LIMIT=>15))|Metadata-only work can also report zero.
Weight cache observations|SELECT AVG(percentage_scanned_from_cache) FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION()) WHERE bytes_scanned>0|Mean per statement or NULL.|Weight by scan volume.|SELECT SUM(bytes_scanned*percentage_scanned_from_cache)/NULLIF(SUM(bytes_scanned),0) FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION()) WHERE bytes_scanned>0|Large scans now influence the estimate more.`,
);
const blocks =
  'WITH p(id,lo,hi) AS (SELECT * FROM VALUES (1,1,10),(2,11,20),(3,18,30),(4,31,40))\n';
add(
  3,
  6,
  `Point pruning|SELECT id FROM p WHERE 19 BETWEEN lo AND hi|Blocks 2 and 3.|Test price 8.|SELECT id FROM p WHERE 8 BETWEEN lo AND hi|Only block 1.
Inclusive boundaries|SELECT id FROM p WHERE hi>=10 AND lo<=11|Blocks 1 and 2.|Exclude the upper endpoint.|SELECT id FROM p WHERE hi>=10 AND lo<11|Block 1 remains.
Depth at a key|SELECT COUNT(*) FROM p WHERE 18 BETWEEN lo AND hi|Depth 2 at 18.|Measure at 31.|SELECT COUNT(*) FROM p WHERE 31 BETWEEN lo AND hi|Depth 1.
Disjoint conditions|SELECT id FROM p WHERE 5 BETWEEN lo AND hi OR 35 BETWEEN lo AND hi|Blocks 1 and 4.|Use the entire range instead.|SELECT id FROM p WHERE hi>=5 AND lo<=35|All four qualify.
Find overlaps|SELECT a.id,b.id FROM p a JOIN p b ON a.id<b.id AND a.hi>=b.lo AND b.hi>=a.lo|Blocks 2 and 3 overlap.|Calculate overlap width for integer keys.|SELECT LEAST(a.hi,b.hi)-GREATEST(a.lo,b.lo)+1 FROM p a JOIN p b ON a.id<b.id AND a.hi>=b.lo AND b.hi>=a.lo|Three integer keys overlap.
Estimate skipped blocks|SELECT COUNT_IF(hi<31) FROM p|Three blocks end below 31.|Compute percentage.|SELECT 100*COUNT_IF(hi<31)/COUNT(*) FROM p|75% skipped for a lower bound of 31.
Inspect high-cardinality ranges|SELECT MAX(hi-lo+1) FROM p|Largest possible integer span is 13.|Find its ID.|SELECT id FROM p ORDER BY hi-lo DESC LIMIT 1|Block 3. Span is not distinct count.
Model reclustering|SELECT COUNT(*) FROM p WHERE 20 BETWEEN lo AND hi|Two candidates.|Assign consecutive ten-key ranges instead.|SELECT COUNT(*) FROM p WHERE 20 BETWEEN (id-1)*10+1 AND id*10|One candidate after idealized reorganization.`,
  blocks,
);
add(
  3,
  2,
  `Month projection|SELECT MONTH(l_shipdate),SUM(l_quantity) FROM SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.LINEITEM GROUP BY 1|Months across all years.|Restrict to one year.|SELECT MONTH(l_shipdate),SUM(l_quantity) FROM SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.LINEITEM WHERE l_shipdate>=DATE '1996-01-01' AND l_shipdate<DATE '1997-01-01' GROUP BY 1|Check whether partition count falls.
Two-dimensional pruning|SELECT SUM(l_extendedprice) FROM SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.LINEITEM WHERE l_shipdate=DATE '1995-01-01'|One day’s gross price.|Add a narrow quantity filter.|SELECT SUM(l_extendedprice) FROM SNOWFLAKE_SAMPLE_DATA.TPCH_SF1.LINEITEM WHERE l_shipdate=DATE '1995-01-01' AND l_quantity=1|Fewer output rows need not reduce scanned blocks.`,
);
const hist = ' FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY_BY_SESSION(RESULT_LIMIT=>25))';
add(
  4,
  4,
  `Compilation overhead|compilation_time|Planning time in ms.|Calculate its share.|100*compilation_time/NULLIF(total_elapsed_time,0)|High ratios on tiny queries can be harmless.
Provisioning delay|queued_provisioning_time|Time waiting for compute provisioning.|Separate overload time.|queued_provisioning_time,queued_overload_time|Different causes require different fixes.
Blocking transactions|transaction_blocked_time|Wait for concurrent DML.|Count blocked statements.|COUNT_IF(transaction_blocked_time>0)|Zero or NULL can occur in read-only sessions.
Local spill|bytes_spilled_to_local_storage|Intermediate bytes written locally.|Find the peak.|MAX(bytes_spilled_to_local_storage)|Inspect the largest statement’s plan.
Remote spill|bytes_spilled_to_remote_storage|Remote intermediate bytes.|Compare local and remote totals.|SUM(bytes_spilled_to_local_storage),SUM(bytes_spilled_to_remote_storage)|Check memory-heavy operations before resizing.
Scan intensity|bytes_scanned,execution_time|Scan volume and execution milliseconds.|Estimate bytes per millisecond.|bytes_scanned/NULLIF(execution_time,0)|Compare similar queries only.
Output volume|bytes_written_to_result|Bytes produced as results.|Find the largest output.|MAX(bytes_written_to_result)|A large output can pressure client memory.
Warehouse mix|warehouse_size|Recorded warehouse sizes.|Count distinct sizes.|COUNT(DISTINCT warehouse_size)|NULL is excluded.
Success rate|execution_status|Status of recent statements.|Count successes.|COUNT_IF(UPPER(execution_status)='SUCCESS')|Failed queries require separate investigation.
Tail latency|AVG(total_elapsed_time)|Mean elapsed milliseconds.|Compute the 95th percentile.|PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY total_elapsed_time)|Small samples make tail estimates unstable.`,
  '',
  (x) => 'SELECT ' + x.slice(0, -1) + hist + ';',
);
const lots =
  "WITH h(id,issuer,par) AS (SELECT * FROM VALUES (1,'A',40),(2,'A',60),(3,'B',60)), n(issuer) AS (SELECT * FROM VALUES ('A'),('A'),('C'))\n";
add(
  4,
  0,
  `Spot join amplification|SELECT COUNT(*) FROM h JOIN n USING(issuer)|Four matched pairs.|Deduplicate notes first.|SELECT COUNT(*) FROM h JOIN (SELECT DISTINCT issuer FROM n) USING(issuer)|Two positions remain.
Replace a join with EXISTS|SELECT DISTINCT h.id FROM h JOIN n USING(issuer)|IDs 1 and 2.|Use a correlated existence filter.|SELECT id FROM h WHERE EXISTS(SELECT 1 FROM n WHERE n.issuer=h.issuer)|Same IDs without requesting pairs.
Find unmatched positions|SELECT h.id FROM h LEFT JOIN n ON h.issuer=n.issuer WHERE n.issuer IS NULL|ID 3.|Rewrite as anti-existence.|SELECT id FROM h WHERE NOT EXISTS(SELECT 1 FROM n WHERE n.issuer=h.issuer)|Same ID.
Filter before grouping|SELECT issuer,SUM(par) FROM h GROUP BY issuer HAVING issuer='A'|A totals 100.|Move the key filter earlier.|SELECT issuer,SUM(par) FROM h WHERE issuer='A' GROUP BY issuer|Equivalent. Optimizer plans may match.
Count business entities|SELECT COUNT(*) FROM h|Three lots.|Count issuers instead.|SELECT COUNT(DISTINCT issuer) FROM h|Two distinct issuers.
Avoid DISTINCT on measures|SELECT SUM(DISTINCT par) FROM h|100, incorrectly losing a valid 60.|Sum at lot grain.|SELECT SUM(par) FROM h|160 is correct.
Preserve outer rows|SELECT COUNT(*) FROM h LEFT JOIN n ON h.issuer=n.issuer WHERE n.issuer='A'|Four rows. B disappears.|Move the right predicate to ON.|SELECT COUNT(*) FROM h LEFT JOIN n ON h.issuer=n.issuer AND n.issuer='A'|Five rows including B.
Reduce a sort|SELECT * FROM h ORDER BY par DESC,id|Three ordered rows.|Return only the leader.|SELECT id FROM h ORDER BY par DESC,id LIMIT 1|ID 2 by deterministic tie-break.
Compare UNION costs|SELECT issuer FROM h UNION SELECT issuer FROM n|Three distinct names.|Preserve duplicates.|SELECT issuer FROM h UNION ALL SELECT issuer FROM n|Six rows, no deduplication requested.
Preaggregate before joining|SELECT SUM(par) FROM h JOIN n USING(issuer)|200 from repeated matches.|Reduce each input to one row per issuer.|SELECT SUM(total) FROM (SELECT issuer,SUM(par) total FROM h GROUP BY issuer) JOIN (SELECT DISTINCT issuer FROM n) USING(issuer)|100 for A.`,
  lots,
);
add(
  5,
  10,
  `Inspect secondary roles|SELECT CURRENT_SECONDARY_ROLES()|Session role metadata.|Compare the primary role.|SELECT CURRENT_ROLE(),CURRENT_SECONDARY_ROLES()|Effective access can involve multiple roles.
Check role activation|SELECT IS_ROLE_IN_SESSION('PUBLIC')|Boolean or NULL depending on context.|Test the active account role.|SELECT IS_ROLE_IN_SESSION(CURRENT_ROLE())|Normally TRUE for the active account role.
Audit visible grants|SHOW GRANTS TO ROLE PUBLIC|Visible PUBLIC grants.|Group immediately by privilege.|SELECT "privilege",COUNT(*) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) GROUP BY 1|Metadata visibility limits conclusions.
Inspect public access|SHOW GRANTS TO ROLE PUBLIC|Visible grants on the PUBLIC role.|Group by object kind immediately after SHOW.|SELECT DISTINCT "granted_on" FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()))|Inspect the classes of objects available through PUBLIC.`,
);
const grants =
  "WITH g(grantee,priv,obj) AS (SELECT * FROM VALUES ('READ','SELECT','T'),('READ','USAGE','DB'),('ETL','INSERT','T'),('ADMIN','OWNERSHIP','T'))\n";
add(
  5,
  6,
  `Select least privilege|SELECT grantee FROM g WHERE priv='SELECT'|READ has explicit SELECT.|Find an excessive ownership grant.|SELECT grantee FROM g WHERE priv='OWNERSHIP'|ADMIN has ownership.
Audit writes|SELECT obj FROM g WHERE priv='INSERT'|T.|List roles with explicit write or ownership rights.|SELECT DISTINCT grantee FROM g WHERE priv IN ('INSERT','OWNERSHIP')|ETL and ADMIN.
Check parent access|SELECT priv FROM g WHERE grantee='READ'|SELECT and USAGE.|Check for a schema usage grant on S.|SELECT COUNT(*) FROM g WHERE grantee='READ' AND obj='S' AND priv='USAGE'|Zero. Database USAGE alone is insufficient.
Detect direct grants|SELECT DISTINCT grantee FROM g|Three roles.|Find roles with multiple grants.|SELECT grantee FROM g GROUP BY 1 HAVING COUNT(*)>1|READ has two.
Review segregation|SELECT COUNT(*) FROM g WHERE grantee='ETL' AND priv='SELECT'|Zero explicit read grants.|Check for explicit INSERT and SELECT together.|SELECT grantee FROM g WHERE priv IN ('INSERT','SELECT') GROUP BY 1 HAVING COUNT(DISTINCT priv)=2|No single role has both direct grants.
Model inheritance|SELECT priv FROM g WHERE grantee='READ'|Two access privileges.|Simulate a parent inheriting READ and ETL.|SELECT DISTINCT priv FROM g WHERE grantee IN ('READ','ETL')|Three privileges, excluding ownership.
Plan a revocation|SELECT COUNT(*) FROM g|Four grant records.|Preview the remainder after excluding direct INSERT.|SELECT COUNT(*) FROM g WHERE priv<>'INSERT'|Three. No privileges were changed.
Find sensitive scope|SELECT DISTINCT obj FROM g|Two named objects.|Rank objects by grant count.|SELECT obj,COUNT(*) AS n FROM g GROUP BY obj ORDER BY n DESC|T has three grants and DB one.`,
  grants,
);
const csv =
  "WITH f(line) AS (SELECT * FROM VALUES ('A,40,USD'),('B, 60 ,USD'),('C,NA,EUR'),('A,40,USD'))\n";
add(
  6,
  0,
  `Tokenize simple CSV|SELECT SPLIT(line,',') FROM f|Four arrays.|Read the issuer field.|SELECT SPLIT_PART(line,',',1) FROM f|A twice, B and C once. Quoted CSV requires a real parser.
Normalize whitespace|SELECT SPLIT_PART(line,',',2) FROM f|One padded amount.|Trim tokens.|SELECT TRIM(SPLIT_PART(line,',',2)) FROM f|B becomes 60.
Map sentinels|SELECT COUNT(*) FROM f|Four source lines.|Treat NA as null.|SELECT COUNT(NULLIF(SPLIT_PART(line,',',2),'NA')) FROM f|Three non-null amount strings.
Detect duplicate files’ rows|SELECT COUNT(DISTINCT line) FROM f|Three unique lines.|Locate repeated records.|SELECT line FROM f GROUP BY 1 HAVING COUNT(*)>1|A appears twice. Verify business keys before removing it.
Validate width|SELECT ARRAY_SIZE(SPLIT(line,',')) FROM f|Three fields per record.|Count malformed widths.|SELECT COUNT_IF(ARRAY_SIZE(SPLIT(line,','))<>3) FROM f|Zero or NULL if no matches.
Route currencies|SELECT RIGHT(line,3),COUNT(*) FROM f GROUP BY 1|Three USD and one EUR.|Keep only USD lines.|SELECT line FROM f WHERE SPLIT_PART(line,',',3)='USD'|Three records.
Build a reject reason|SELECT TRY_TO_NUMBER(TRIM(SPLIT_PART(line,',',2))) FROM f|One null conversion.|Label errors explicitly.|SELECT line,IFF(TRY_TO_NUMBER(TRIM(SPLIT_PART(line,',',2))) IS NULL,'reject','accept') FROM f|C is rejected.
Export approved fields|SELECT DISTINCT SPLIT_PART(line,',',1) FROM f|Three issuer names.|Construct JSON without amounts.|SELECT DISTINCT TO_JSON(OBJECT_CONSTRUCT('issuer',SPLIT_PART(line,',',1))) FROM f|Three serialized objects.
Partition an export|SELECT RIGHT(line,3) AS currency FROM f|Currency partition key.|Preview rows per target path.|SELECT CONCAT('currency=',RIGHT(line,3)),COUNT(*) FROM f GROUP BY 1|USD path has three records.
Reconcile accepted dollars|SELECT SUM(TRY_TO_NUMBER(TRIM(SPLIT_PART(line,',',2)))) FROM f|140 including a repeated line.|Recompute after deduplicating full lines.|SELECT SUM(TRY_TO_NUMBER(TRIM(SPLIT_PART(line,',',2)))) FROM (SELECT DISTINCT line FROM f)|100 assuming the duplicate was accidental.`,
  csv,
);
add(
  6,
  10,
  `Discover stages|SHOW STAGES|Visible named stages.|Count them without disclosing paths.|SELECT COUNT(*) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()))|User and table stages are not enumerated here.
Inspect file formats|SHOW FILE FORMATS|Visible parser definitions.|Count by format type.|SELECT "type",COUNT(*) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) GROUP BY 1|Counts vary by schema scope.
Inspect pipes|SHOW PIPES|Visible continuous ingestion pipes.|Count definitions.|SELECT COUNT(*) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()))|Definitions alone do not prove active loading.`,
);
add(
  6,
  7,
  `Unload synthetic positions|CREATE TEMPORARY STAGE trail_out_601;~COPY INTO @trail_out_601/demo/ FROM (SELECT 1 AS id,40 AS par) FILE_FORMAT=(TYPE=CSV) HEADER=TRUE|One record unloaded into an internal stage.|List files then remove the temporary stage.|LIST @trail_out_601/demo/;~DROP STAGE trail_out_601|Expect a generated filename. Requires CREATE STAGE.
Round-trip a CSV|CREATE TEMPORARY STAGE trail_io_602;~CREATE TEMP TABLE trail_target_602(id INT);~COPY INTO @trail_io_602/data/ FROM (SELECT 42) FILE_FORMAT=(TYPE=CSV)|One row exported. Requires CREATE STAGE and TABLE.|Load it back and verify.|COPY INTO trail_target_602 FROM @trail_io_602/data/ FILE_FORMAT=(TYPE=CSV);~SELECT * FROM trail_target_602;~DROP STAGE trail_io_602;~DROP TABLE trail_target_602|Expect 42. End the session for cleanup if interrupted.`,
);
const json =
  'WITH j AS (SELECT PARSE_JSON(\'{"Issuer":"Atlas","tags":["A","B"],"x":null,"p":{"amt":40}}\') v)\n';
add(
  7,
  0,
  `Check key case|SELECT v:issuer FROM j|Missing lowercase key.|Use exact case.|SELECT v:Issuer::STRING FROM j|Atlas.
Test JSON null|SELECT IS_NULL_VALUE(v:x) FROM j|TRUE.|Check an absent key.|SELECT v:missing IS NULL FROM j|TRUE for SQL NULL.
Inspect variant types|SELECT TYPEOF(v) FROM j|OBJECT.|Inspect tags.|SELECT TYPEOF(v:tags) FROM j|ARRAY.
List object keys|SELECT OBJECT_KEYS(v) FROM j|Four keys, order unspecified.|Count keys.|SELECT ARRAY_SIZE(OBJECT_KEYS(v)) FROM j|4.
Extract a nested path|SELECT v:p.amt FROM j|40.|Use GET_PATH.|SELECT GET_PATH(v,'p.amt')::NUMBER+2 FROM j|42 after conversion.
Detect array membership|SELECT ARRAY_CONTAINS('A'::VARIANT,v:tags) FROM j|TRUE.|Check absent C.|SELECT ARRAY_CONTAINS('C'::VARIANT,v:tags) FROM j|FALSE.
Find tag offset|SELECT ARRAY_POSITION('B'::VARIANT,v:tags) FROM j|Index 1.|Retrieve by index.|SELECT GET(v:tags,1)::STRING FROM j|B.
Slice a tag list|SELECT ARRAY_SLICE(v:tags,0,1) FROM j|Only A.|Reverse the tags using index ordering.|SELECT value::STRING FROM j,LATERAL FLATTEN(INPUT=>v:tags) ORDER BY index DESC|B then A.
Serialize tags|SELECT TO_JSON(v:tags) FROM j|A JSON array string.|Format as display text.|SELECT ARRAY_TO_STRING(v:tags,', ') FROM j|A, B.
Remove a field|SELECT OBJECT_DELETE(v::OBJECT,'x') FROM j|Three remaining keys.|Keep only the issuer.|SELECT OBJECT_PICK(v::OBJECT,'Issuer') FROM j|A single key.
Insert a field|SELECT OBJECT_INSERT(v::OBJECT,'rating','BBB') FROM j|A new rating appears.|Replace the issuer.|SELECT OBJECT_INSERT(v::OBJECT,'Issuer','Birch',TRUE) FROM j|The updated object is returned without changing input.
Rebuild an array|SELECT value FROM j,LATERAL FLATTEN(INPUT=>v:tags)|Two elements.|Reaggregate in source order.|SELECT ARRAY_AGG(value) WITHIN GROUP (ORDER BY index) FROM j,LATERAL FLATTEN(INPUT=>v:tags)|A then B.
Parse invalid JSON|SELECT TRY_PARSE_JSON('{broken') FROM j|SQL NULL.|Validate the source round trip.|SELECT TYPEOF(PARSE_JSON(TO_JSON(v))) FROM j|OBJECT.
Distinguish null constructors|SELECT OBJECT_CONSTRUCT('a',NULL) FROM j|Empty object.|Preserve the null key.|SELECT OBJECT_CONSTRUCT_KEEP_NULL('a',NULL) FROM j|Key a remains.
Traverse recursively|SELECT path FROM j,LATERAL FLATTEN(INPUT=>v,RECURSIVE=>TRUE)|Paths include tags and p.amt.|Select the nested amount only.|SELECT value::NUMBER FROM j,LATERAL FLATTEN(INPUT=>v,RECURSIVE=>TRUE) WHERE path='p.amt'|40.`,
  json,
);
const timeRows = 'WITH t(q,v) AS (SELECT * FROM VALUES (1,100),(2,125),(3,90),(4,125))\n';
add(
  8,
  0,
  `Running balance|SELECT q,SUM(v) OVER(ORDER BY q ROWS UNBOUNDED PRECEDING) FROM t ORDER BY q|100,225,315,440.|Find running maximum.|SELECT q,MAX(v) OVER(ORDER BY q) FROM t ORDER BY q|100 then 125 throughout.
Rolling mean|SELECT q,AVG(v) OVER(ORDER BY q ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) FROM t ORDER BY q|Final average 107.5.|Use three rows.|SELECT q,AVG(v) OVER(ORDER BY q ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) FROM t ORDER BY q|Final average 113.33 repeating.
Next observation|SELECT q,LEAD(v) OVER(ORDER BY q) FROM t ORDER BY q|Final value NULL.|Supply a sentinel.|SELECT q,LEAD(v,1,-1) OVER(ORDER BY q) FROM t ORDER BY q|Final value −1.
Baseline comparison|SELECT q,FIRST_VALUE(v) OVER(ORDER BY q) FROM t|Baseline 100 throughout.|Calculate baseline-relative change.|SELECT q,v-FIRST_VALUE(v) OVER(ORDER BY q) FROM t ORDER BY q|0,25,−10,25.
End-of-series gap|SELECT q,LAST_VALUE(v) OVER(ORDER BY q ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) FROM t|Final value 125 throughout.|Compute distance from the final value.|SELECT q,125-v FROM t ORDER BY q|25,0,35,0.
Distinct rank levels|SELECT q,RANK() OVER(ORDER BY v DESC) FROM t|100 ranks third.|Use dense ranks.|SELECT q,DENSE_RANK() OVER(ORDER BY v DESC) FROM t|100 ranks second.
Bucket observations|SELECT q,NTILE(2) OVER(ORDER BY v,q) FROM t|Two rows per bucket.|Return the lower half.|SELECT q FROM t QUALIFY NTILE(2) OVER(ORDER BY v,q)=1|Q3 and Q1.
Relative position|SELECT q,PERCENT_RANK() OVER(ORDER BY v) FROM t|90 has rank 0.|Compare cumulative distribution.|SELECT q,CUME_DIST() OVER(ORDER BY v) FROM t|Both 125 rows have cumulative distribution 1.
Median exposure|SELECT MEDIAN(v) FROM t|112.5.|Use continuous percentile.|SELECT PERCENTILE_CONT(0.5) WITHIN GROUP(ORDER BY v) FROM t|Same midpoint.
Conditional aggregation|SELECT SUM(IFF(v>=120,v,0)) FROM t|250.|Count qualifying quarters.|SELECT COUNT_IF(v>=120) FROM t|2.
Drawdown|SELECT q,v-MAX(v) OVER(ORDER BY q) FROM t ORDER BY q|Largest decline is 35.|Show only below-peak rows.|SELECT q FROM t QUALIFY v<MAX(v) OVER(ORDER BY q)|Only Q3.
Find reversals|SELECT q,SIGN(v-LAG(v) OVER(ORDER BY q)) FROM t ORDER BY q|NULL,1,−1,1.|Find a local minimum.|SELECT q FROM t QUALIFY v<LAG(v) OVER(ORDER BY q) AND v<LEAD(v) OVER(ORDER BY q)|Q3.
Quarter shares|SELECT q,RATIO_TO_REPORT(v) OVER() FROM t|Shares sum to 1.|Calculate percentage for Q1 after windowing.|SELECT 100*RATIO_TO_REPORT(v) OVER() FROM t QUALIFY q=1|About 22.73%.
Compare half years|SELECT CEIL(q/2),SUM(v) FROM t GROUP BY 1|225 and 215.|Pivot with conditional sums.|SELECT SUM(IFF(q<=2,v,0)),SUM(IFF(q>2,v,0)) FROM t|Same values in one row.
Detect duplicate measures|SELECT v,COUNT(*) FROM t GROUP BY v|125 occurs twice.|Return original rows with repeated amounts.|SELECT q,v FROM t QUALIFY COUNT(*) OVER(PARTITION BY v)>1|Q2 and Q4.`,
  timeRows,
);
const snapshots =
  'WITH old_h(id,v) AS (SELECT * FROM VALUES (1,40),(2,60)), new_h(id,v) AS (SELECT * FROM VALUES (1,0),(3,20))\n';
add(
  9,
  6,
  `Compare point-in-time totals|SELECT SUM(v) FROM old_h|100 before the incident.|Calculate net decline.|SELECT (SELECT SUM(v) FROM old_h)-(SELECT SUM(v) FROM new_h)|80. Totals alone do not identify keys.
Recover missing keys|SELECT id FROM old_h MINUS SELECT id FROM new_h|ID 2 was removed.|Retrieve its old value.|SELECT * FROM old_h WHERE id NOT IN (SELECT id FROM new_h)|60. The synthetic IDs are non-null.
Protect subsequent inserts|SELECT id FROM new_h MINUS SELECT id FROM old_h|ID 3 is new.|Retain new keys alongside historical rows.|SELECT * FROM old_h UNION ALL SELECT * FROM new_h WHERE id=3|Three rows. Full replacement would lose ID 3.
Identify overwritten values|SELECT id FROM old_h o JOIN new_h n USING(id) WHERE o.v<>n.v|ID 1 changed.|Calculate its repair amount.|SELECT o.v-n.v FROM old_h o JOIN new_h n USING(id)|40.
Classify changes|SELECT COUNT(*) FROM old_h FULL JOIN new_h USING(id)|Three distinct keys.|Label each key by its presence.|SELECT COALESCE(o.id,n.id),CASE WHEN o.id IS NULL THEN 'added' WHEN n.id IS NULL THEN 'removed' ELSE 'both' END FROM old_h o FULL JOIN new_h n ON o.id=n.id|1 both, 2 removed, 3 added.
Check retention arithmetic|SELECT DATEADD(day,-1,DATE '2026-04-02')|April 1 at date precision.|Compute an exact one-day cutoff from noon.|SELECT DATEADD(hour,-24,'2026-04-02 12:00'::TIMESTAMP_NTZ)|April 1 noon. Actual history depends on retention and object age.
Estimate clone divergence|SELECT 100+0 AS initial_gb|100 GB initially shared under this model.|Add 12 GB of rewritten blocks and retain the originals.|SELECT 100+12 AS retained_gb|112 GB under these assumptions. Physical billing varies.`,
  snapshots,
);
add(
  9,
  10,
  `Inspect retention settings|SHOW PARAMETERS LIKE 'DATA_RETENTION_TIME_IN_DAYS' IN SESSION|Session-visible settings where applicable.|Inspect visible table retention instead.|SELECT retention_time,COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE table_type='BASE TABLE' GROUP BY 1|Object retention can differ from account defaults.
Discover dropped tables|SHOW TABLES HISTORY|Visible current and retained dropped tables.|Count visible dropped records immediately.|SELECT COUNT("dropped_on") FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()))|Zero is valid when no retained objects are visible.`.replace(
    "SHOW PARAMETERS LIKE 'DATA_RETENTION_TIME_IN_DAYS' IN SESSION",
    "SHOW PARAMETERS LIKE 'DATA_RETENTION_TIME_IN_DAYS' IN ACCOUNT",
  ),
);
add(
  9,
  7,
  `Clone isolation|CREATE TEMP TABLE trail_base901 AS SELECT 40 AS par;~CREATE TEMP TABLE trail_copy901 CLONE trail_base901;~UPDATE trail_copy901 SET par=60|Only the clone changes.|Compare source and clone.|SELECT a.par,b.par FROM trail_base901 a CROSS JOIN trail_copy901 b|40 and 60. End session to clean up.
Clone after append|CREATE TEMP TABLE trail_base902 AS SELECT 1 AS id;~INSERT INTO trail_base902 VALUES(2);~CREATE TEMP TABLE trail_copy902 CLONE trail_base902;~INSERT INTO trail_base902 VALUES(3)|Clone captures the first two rows.|Find source-only rows.|SELECT * FROM trail_base902 MINUS SELECT * FROM trail_copy902|Only 3. Close session.
Read before update|CREATE TEMP TABLE trail_hist903 DATA_RETENTION_TIME_IN_DAYS=1 AS SELECT 40 AS par;~UPDATE trail_hist903 SET par=90;~SET trail_q903=LAST_QUERY_ID()|Run consecutively with autocommit. The variable stores the UPDATE ID.|Read the prior state.|SELECT par FROM trail_hist903 BEFORE(STATEMENT=>$trail_q903)|40 within retention. Close session.
Recover a dropped object|CREATE TRANSIENT TABLE trail_recover904 DATA_RETENTION_TIME_IN_DAYS=1 AS SELECT 7 AS id;~DROP TABLE trail_recover904|Only run after successful creation in an empty sandbox. Stop on any error.|Restore and verify the lab table, then clean up.|UNDROP TABLE trail_recover904;~SELECT * FROM trail_recover904;~DROP TABLE trail_recover904|The restored row contains 7. Dropped data can persist through retention.`,
);
const feed = prefixes[8] + '\n';
add(
  10,
  6,
  `Choose an inclusive boundary|SELECT COUNT(*) FROM events WHERE seq>=3|Three events including 3.|Exclude the last processed event.|SELECT COUNT(*) FROM events WHERE seq>3|Two remaining.
Count event types|SELECT op,COUNT(*) FROM events GROUP BY op|Three inserts, one update, one delete.|Count non-inserts.|SELECT COUNT(*) FROM events WHERE op<>'I'|2.
Find repeated keys|SELECT id,COUNT(*) FROM events GROUP BY id|A and B occur twice.|Keep only repeated keys.|SELECT id FROM events GROUP BY id HAVING COUNT(*)>1|A and B require ordered handling.
Detect a sequence gap|SELECT seq,LAG(seq) OVER(ORDER BY seq) FROM events WHERE seq<>3|4 follows 2.|Return only gaps.|SELECT seq FROM events WHERE seq<>3 QUALIFY seq-LAG(seq) OVER(ORDER BY seq)>1|4 signals a missing predecessor.
Model independent readers|SELECT COUNT(*) FROM events WHERE seq>1|Four available to consumer one.|Compare two offsets.|SELECT COUNT_IF(seq>1),COUNT_IF(seq>4) FROM events|Four versus one. Separate streams maintain separate offsets.
Bound a task batch|SELECT seq FROM events ORDER BY seq LIMIT 2|1 and 2.|Read the next two.|SELECT seq FROM events WHERE seq>2 ORDER BY seq LIMIT 2|3 and 4. Commit a checkpoint only after successful writes.
Design a retry|SELECT MAX(seq) FROM events WHERE seq<=3|Last committed checkpoint is 3.|Calculate replay positions after failed processing.|SELECT MIN(seq),MAX(seq) FROM events WHERE seq>3|Retry 4 through 5.
Track processing backlog|SELECT MAX(seq)-2 FROM events|Three under contiguous numbering.|Count actual unprocessed rows.|SELECT COUNT(*) FROM events WHERE seq>2|Three. Counting rows works even with gaps.
Model trigger conditions|SELECT EXISTS(SELECT 1 FROM events WHERE seq>5)|FALSE.|Check from offset 4.|SELECT EXISTS(SELECT 1 FROM events WHERE seq>4)|TRUE. Real stream trigger checks can produce false positives.`,
  feed,
);
add(
  10,
  10,
  `Inventory streams|SHOW STREAMS|Visible stream metadata.|Inspect staleness counts.|SELECT "stale",COUNT(*) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) GROUP BY 1|Review stale streams with the owning team.
Inventory scheduled work|SHOW TASKS|Visible task definitions.|Count by state.|SELECT "state",COUNT(*) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) GROUP BY 1|Suspended tasks are not scheduled to run.
Inspect task dependencies|SHOW TASKS|Visible task rows.|Inspect predecessor definitions.|SELECT "predecessors" FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) LIMIT 5|Root tasks and child tasks differ. Do not enable shared jobs.`,
);
add(
  10,
  7,
  `Watch an insert|CREATE TRANSIENT TABLE trail_src101(id INT);~CREATE STREAM trail_s101 ON TABLE trail_src101;~INSERT INTO trail_src101 VALUES(1)|Requires CREATE STREAM and TABLE. Use autocommit.|Inspect change metadata and clean up.|SELECT id,METADATA$ACTION FROM trail_s101;~DROP STREAM trail_s101;~DROP TABLE trail_src101|One INSERT. SELECT alone leaves the offset unchanged.
Observe an update pair|CREATE TRANSIENT TABLE trail_src102 AS SELECT 1 AS id;~CREATE STREAM trail_s102 ON TABLE trail_src102;~UPDATE trail_src102 SET id=2|Requires CREATE STREAM and TABLE.|Read actions and update flags then clean up.|SELECT METADATA$ACTION,METADATA$ISUPDATE FROM trail_s102;~DROP STREAM trail_s102;~DROP TABLE trail_src102|A standard stream reports paired delete and insert records.
Advance on consumption|CREATE TRANSIENT TABLE trail_src103(id INT);~CREATE STREAM trail_s103 ON TABLE trail_src103;~CREATE TEMP TABLE trail_sink103(id INT);~INSERT INTO trail_src103 VALUES(1);~INSERT INTO trail_sink103 SELECT id FROM trail_s103|Use autocommit and CREATE STREAM rights.|Verify remaining changes and clean up.|SELECT COUNT(*) FROM trail_s103;~DROP STREAM trail_s103;~DROP TABLE trail_src103;~DROP TABLE trail_sink103|Zero after committed consumption.`,
);
add(
  11,
  6,
  `Model freshness|SELECT DATEDIFF(minute,'2026-01-01 10:00'::TIMESTAMP_NTZ,'2026-01-01 10:12'::TIMESTAMP_NTZ)|12 minutes behind.|Compare with a ten-minute target.|SELECT 12>10 AS missed_target|TRUE. Target lag is an objective.
Plan a refresh budget|SELECT 60/5 AS runs|Twelve hypothetical refreshes per hour.|Estimate daily runs.|SELECT 24*60/5|288 under a fixed schedule. Actual dynamic tables schedule adaptively.
Estimate change ratio|SELECT 100*40/1000 AS pct|4% changed.|Compare a 600-row update.|SELECT 100*600/1000|60%. Benchmark incremental efficiency instead of assuming it.
Build a materialized projection|SELECT id,par FROM h|Three positions.|Define the issuer aggregate a dynamic table could maintain.|SELECT issuer,SUM(par) FROM h GROUP BY issuer|A 100, B 60.
Check duplicate source keys|SELECT COUNT(*) FROM h|Three lots.|Measure uniqueness of issuer.|SELECT COUNT(DISTINCT issuer) FROM h|Two. Issuer alone cannot identify lots.
Test a rolling definition|SELECT SUM(par) FROM h|160 total.|Restrict to material positions.|SELECT SUM(par) FROM h WHERE par>=60|120. A changed filter alters the target contract.
Model a downstream dependency|SELECT issuer,SUM(par) total FROM h GROUP BY issuer|Two upstream groups.|Aggregate the grouped projection again.|SELECT SUM(total) FROM (SELECT issuer,SUM(par) total FROM h GROUP BY issuer)|160. A downstream result depends on upstream freshness.`,
  lots,
);
add(
  11,
  10,
  `Discover dynamic tables|SHOW DYNAMIC TABLES|Visible managed results.|Inspect refresh mode.|SELECT "refresh_mode",COUNT(*) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) GROUP BY 1|Inspect the selected mode rather than assuming AUTO means incremental.
Inspect lag settings|SHOW DYNAMIC TABLES|Visible dynamic tables.|Read their target lag.|SELECT "target_lag" FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) LIMIT 10|Interpret duration and downstream-driven settings separately.`,
);
add(
  11,
  11,
  `Create a managed aggregate|SET trail_wh= CURRENT_WAREHOUSE();~CREATE TRANSIENT TABLE trail_raw111(id INT,par INT);~INSERT INTO trail_raw111 VALUES(1,40),(1,60);~CREATE DYNAMIC TABLE trail_dt111 TARGET_LAG='1 hour' WAREHOUSE=IDENTIFIER($trail_wh) AS SELECT id,SUM(par) total FROM trail_raw111 GROUP BY id|Use an approved warehouse. Initial refresh runs on creation.|Read the materialized result and clean up.|SELECT * FROM trail_dt111;~DROP DYNAMIC TABLE trail_dt111;~DROP TABLE trail_raw111;~UNSET trail_wh|One row totaling 100. If initialization fails inspect created objects and remove only your lab objects.`
    .replace('WAREHOUSE=IDENTIFIER($trail_wh)', 'WAREHOUSE=<APPROVED_WAREHOUSE>')
    .replace('SET trail_wh= CURRENT_WAREHOUSE();~', '')
    .replace(';~UNSET trail_wh', '')
    .replace(
      'Use an approved warehouse.',
      'Replace <APPROVED_WAREHOUSE> with your approved sandbox warehouse name.',
    ),
);
const sharePrefix = prefixes[9] + '\n';
add(
  12,
  6,
  `Project approved fields|SELECT desk,par FROM h|Three rows without account numbers.|Return only unique desks.|SELECT DISTINCT desk FROM h|Two names.
Restrict partner scope|SELECT desk,par FROM h WHERE desk='B'|Only B at 75.|Verify no A rows escaped.|SELECT COUNT(*) FROM (SELECT * FROM h WHERE desk='B') WHERE desk='A'|Zero. Test negatives explicitly.
Suppress small cohorts|SELECT desk,COUNT(*) FROM h GROUP BY desk|A has two, B has one.|Require at least two distinct accounts.|SELECT desk FROM h GROUP BY desk HAVING COUNT(DISTINCT acct)>=2|Only A under this illustrative rule.
Share ratios instead of amounts|SELECT SUM(par) FROM h|175 total.|Compute percentages by desk.|SELECT desk,ROUND(100*SUM(par)/175,2) FROM h GROUP BY desk|A 57.14%, B 42.86%.
Create a versioned extract|SELECT DATE '2026-03-31' AS as_of,desk,par FROM h|Three labeled rows.|Count rows per version.|SELECT DATE '2026-03-31' AS as_of,COUNT(*) FROM h|Three rows. A date label alone does not freeze source data.
Check inference exposure|SELECT SUM(par) FROM h WHERE desk='A'|100.|Subtract from the global total.|SELECT SUM(par)-SUM(IFF(desk='A',par,0)) FROM h|75 reveals the small group through subtraction.
Model reader costs|SELECT 3*2*4 AS credits|Three reader warehouses at two credits per hour for four hours use 24.|Add provider processing cost of five.|SELECT 24+5|29 excluding independent consumer warehouses.
Preview a secure view|SELECT desk,SUM(par) total FROM h GROUP BY desk|Two rows.|Limit the output to an approved desk.|SELECT desk,SUM(par) total FROM h WHERE desk='A' GROUP BY desk|Only A. No external share is created.`,
  sharePrefix,
);
add(
  12,
  10,
  `Inspect share direction|SHOW SHARES|Visible incoming and outgoing shares where permitted.|Count by kind.|SELECT "kind",COUNT(*) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID())) GROUP BY 1|No sharing privileges are changed.
Identify imported databases|SHOW DATABASES|Visible database metadata.|Count populated origin values.|SELECT COUNT_IF(NULLIF("origin",'') IS NOT NULL) FROM TABLE(RESULT_SCAN(LAST_QUERY_ID()))|Look for database origins pointing to provider shares.`,
);
add(
  13,
  8,
  `Create a DataFrame|df|Three synthetic lots.|Project issuer alone.|df.select("issuer")|A twice and B once.
Filter large lots|df.filter(col("par")>40)|Two positions above 40.|Raise the cutoff to 60 inclusive.|df.filter(col("par")>=60)|Two rows still qualify.
Derive market value|df.with_column("scaled",col("par")*1000)|Amounts scaled into dollars.|Add a 5% stress haircut.|df.with_column("stressed",col("par")*0.95)|38 and 57 twice.
Group by issuer|df.group_by("issuer").agg(sum_("par").alias("total"))|A 100, B 60.|Filter grouped totals above 80.|df.group_by("issuer").agg(sum_("par").alias("total")).filter(col("total")>80)|Only A.
Deduplicate keys|df.select("issuer").distinct()|Two issuers.|Compare distinct amounts.|df.select("par").distinct()|40 and 60. Distinct amounts do not identify positions.
Sort with tie breaks|df.sort(col("par").desc(),col("id"))|IDs 2,3,1.|Keep the largest deterministic row.|df.sort(col("par").desc(),col("id")).limit(1)|ID 2.
Rename a column|df.select(col("issuer").alias("borrower"),"par")|The output uses BORROWER.|Rename the measure too.|df.select(col("issuer").alias("borrower"),col("par").alias("face_value"))|Aliases change the output contract.
Combine batches|df.union_all(df)|Six rows including repeated IDs.|Deduplicate full rows.|df.union_all(df).distinct()|Three original records.
Apply a window|df.with_column("rn",row_number().over(Window.partition_by("issuer").order_by(col("par").desc())))|A has ranks 1 and 2. B has 1.|Return the largest lot per issuer.|df.with_column("rn",row_number().over(Window.partition_by("issuer").order_by(col("par").desc()))).filter(col("rn")==1)|IDs 2 and 3.
Compare SQL and DataFrames|session.sql("SELECT 40+60 AS total")|100 from a SQL plan.|Calculate the same result from issuer A.|df.filter(col("issuer")=="A").agg(sum_("par").alias("total"))|Both plans produce 100.`,
  '',
  (x) =>
    'from snowflake.snowpark.functions import col, sum as sum_, row_number\nfrom snowflake.snowpark.window import Window\n\ndef main(session):\n    df = session.create_dataframe([(1,"A",40),(2,"A",60),(3,"B",60)], schema=["id","issuer","par"])\n    return ' +
    x,
);
add(
  14,
  9,
  `Route a credit memo|SELECT AI_CLASSIFY('Rating reduced from A to BBB',['Upgrade','Downgrade','Other'])|Look for Downgrade.|Reverse the direction.|SELECT AI_CLASSIFY('Rating increased from BBB to A',['Upgrade','Downgrade','Other'])|Expected Upgrade. Check labels manually.
Separate outlook from rating|SELECT AI_CLASSIFY('Rating affirmed with outlook revised to negative',['Downgrade','Outlook change','Other'])|Outlook change is the reference.|Try an unchanged outlook.|SELECT AI_CLASSIFY('Outlook and rating unchanged',['Downgrade','Outlook change','Other'])|Other should be preferred.
Classify an unrelated note|SELECT AI_CLASSIFY('The office closes Friday',['Liquidity','Default','Other'])|Other is appropriate.|Remove the fallback label.|SELECT AI_CLASSIFY('The office closes Friday',['Liquidity','Default'])|A forced label can be misleading.
Detect a covenant breach|SELECT AI_CLASSIFY('Coverage 2x versus a required minimum of 3x',['Breach','Compliant'])|Reference is Breach.|Move to the exact boundary.|SELECT AI_CLASSIFY('Coverage 3x versus a required minimum of 3x',['Breach','Compliant'])|Reference is Compliant. Prefer SQL for numeric checks.
Translate credit language|SELECT AI_TRANSLATE('The rating is unchanged.','en','es')|Spanish text should preserve unchanged status.|Translate the result back.|SELECT AI_TRANSLATE(AI_TRANSLATE('The rating is unchanged.','en','es'),'es','en')|Check semantic preservation rather than exact phrasing.
Check financial units|SELECT AI_TRANSLATE('Debt is 45 million dollars.','en','fr')|Look for 45 and millions.|Switch to Spanish.|SELECT AI_TRANSLATE('Debt is 45 million dollars.','en','es')|Verify that units and currency survive.
Compare related phrases|SELECT AI_SIMILARITY('bond maturity','debt repayment date')|A similarity score.|Compare an unrelated phrase.|SELECT AI_SIMILARITY('bond maturity','fresh fruit salad')|Compare observed scores. Ordering is model dependent.
Challenge semantic matching|SELECT AI_SIMILARITY('Atlas downgraded','Birch downgraded')|Shared language may produce high similarity.|Change direction instead of issuer.|SELECT AI_SIMILARITY('Atlas downgraded','Atlas upgraded')|Similarity cannot establish issuer or direction.
Test paraphrase retrieval|SELECT AI_SIMILARITY('cash reserves','available liquidity')|Related financial terms.|Compare a literal match.|SELECT AI_SIMILARITY('cash reserves','cash reserves')|Use this as a reference point.
Test negation|SELECT AI_SIMILARITY('default occurred','no default occurred')|Opposite meanings can still have close vectors.|Classify explicitly.|SELECT AI_CLASSIFY('No default occurred',['Default','No default'])|Expected No default. Inspect false positives.`,
);
add(
  14,
  6,
  `Precision at three|SELECT 1.0/3 AS precision_at_3|One relevant passage among three is 33.33%.|Add a relevant fourth passage.|SELECT 2.0/4 AS precision_at_4|50%.
Measure recall|SELECT 2.0/5 AS recall|Two of five required sources gives 40%.|Find one more source.|SELECT 3.0/5 AS recall|60%.
Compare groundedness|SELECT 4.0/5 AS supported_fraction|Four supported claims out of five equals 80%.|Count unsupported claims.|SELECT 5-4 AS unsupported|One unsupported numerical claim still matters.
Compute context budget|SELECT 8000-800-1200 AS available|6000 tokens after instruction and output reserve.|Fit 900-token passages.|SELECT FLOOR(6000/900)|Six complete chunks before other overhead.
Compare model economics|SELECT 80/50.0 AS cost_per_success|1.60 illustrative units per accepted answer.|Compare a higher spend with higher acceptance.|SELECT ROUND(110/90.0,2)|1.22 per success.
Audit tool routing|SELECT IFF('exposure'='exposure','Analyst','Search')|Structured totals route to Analyst.|Handle a mixed question.|SELECT CASE WHEN TRUE AND TRUE THEN 'Both' ELSE 'Single tool' END|The two flags represent structured and narrative requirements.
Filter by issuer|SELECT column1 FROM VALUES ('Atlas'),('Birch') WHERE column1='Atlas'|Atlas only.|Test an absent issuer.|SELECT COUNT(*) FROM VALUES ('Atlas'),('Birch') WHERE column1='Cedar'|Zero. Withhold unsupported claims.
Test cosine similarity|SELECT 3/SQRT(9+16)|0.6 for [1,0] versus [3,4].|Reverse the candidate direction.|SELECT -3/SQRT(9+16)|−0.6.
Estimate retry impact|SELECT 100*2+10*2 AS total_cost|220 units for 100 calls and ten retries.|Allocate to 95 accepted responses.|SELECT ROUND(220/95.0,2)|2.32 units per accepted answer.
Evaluate tail latency|SELECT AVG(column1) FROM VALUES (1),(1),(1),(1),(11)|Mean latency 3 seconds.|Inspect the slowest response.|SELECT MAX(column1) FROM VALUES (1),(1),(1),(1),(11)|11 seconds. Averages conceal outliers.`,
);
function levelFor(e) {
  return e.i < 50
    ? levels[e.i % 5]
    : [7, 11].includes(e.type)
      ? 'Expert'
      : [8, 9, 4].includes(e.type)
        ? 'Advanced'
        : e.type === 10
          ? 'Intermediate'
          : e.sql.length < 70
            ? 'Beginner'
            : e.sql.length > 200
              ? 'Advanced'
              : 'Intermediate';
}
function topicOnly(n) {
  queryLab = '';
  filters = ['', '', '', ''];
  filters[0] = tracks[n];
  go(5);
}
function nextExp(i) {
  return labResults().find((e) => e.i > i)?.i;
}
