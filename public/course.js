const domains = [
    'Architecture & features',
    'Accounts & governance',
    'Loading & connectivity',
    'Performance & transformation',
    'Data collaboration',
  ],
  weights = [31, 20, 18, 21, 10];
const units = `1.1|Anatomy of a query|0|user-guide/intro-key-concepts
Your reporting desk and ETL team share a billion rows. What must be independent? Follow one request before you decide. The session submits SQL. Cloud services verify privileges and resolve names. The optimizer examines metadata. If execution is necessary, a warehouse reads the required columns from shared storage and returns rows.
Imagine two analysts on different warehouses. One loads new holdings and commits. The other can see the committed data in a subsequent statement without a copy operation. They share storage but can have different execution speeds because their compute resources and local caches differ. Suspending a warehouse stops its compute. It does not drop a schema or revoke grants.
Session|Cloud services|Warehouse|Shared storage
Cloud services|Resolves names, checks privileges and optimizes SQL.
Virtual warehouse|Supplies compute for ordinary SQL scans, joins and sorts.
Database storage|Persists table data independently of running compute.
Client|Opens a session, submits statements and fetches results.
1|A query fails a table privilege check before any scanning. Which layer enforces the check?
2|A sort spills because the running cluster has insufficient memory. Which resource could you resize?
3|All warehouses are suspended overnight. Where do the committed positions remain?
4|A Python application must fetch rows in batches after execution. Which component controls the fetch loop?
12|An uncached table scan needs both a compiled plan and resources to execute its join. Which two components perform those jobs?
1|Metadata narrows the partitions before workers scan rows. Who uses that metadata to optimize the plan?
#
1.2|Workspaces & developer tools|-1|user-guide/ui-snowsight
Choose an interface by where the work lives. A business analyst can open a worksheet, run a query and inspect its profile in a browser. A developer may prefer local files and an editor. A deployment job needs reproducible command-line steps with explicit connection settings.
A dashboard in a browser does not mean compute runs in that browser. Check the active role, warehouse and fully qualified table name when identical SQL behaves differently across tools. A notebook combines explanation, Python and SQL in cells. Rerun cells in order before trusting saved output, because state from an earlier execution can hide a missing dependency.
Choose tool|Connect|Set context|Inspect output
Snowsight|Offers browser worksheets, query history and visual profiles.
Snowflake CLI|Runs scriptable commands from a terminal or automation job.
VS Code extension|Lets developers work with Snowflake from a local editor.
Snowflake Notebook|Combines executable cells, results and narrative in one document.
1|An analyst needs to inspect a query plan graph in the native web console. Where should they start?
2|A CI job must run a versioned SQL file using a Snowflake terminal utility. Which tool fits?
3|The team wants Snowflake integration inside its existing Visual Studio Code workspace. What should it install?
4|A training document must interleave Markdown, Python experiments and SQL output. What native artifact fits?
12|A release engineer needs a native terminal command and a separate browser console for visual troubleshooting. Choose both.
#
1.3|Objects, names & parameters|-1|sql-reference/parameters
Read INVEST.CORE.HOLDINGS from right to left. HOLDINGS is the object, CORE contains it, and INVEST contains that schema. A warehouse is a peer of a database at account scope. Changing the active database does not grant access to a new warehouse.
If a session parameter can be set at account, user and session levels, the most specific applicable setting wins. A session override affects that connection. A session variable such as $cutoff instead supplies a value to a statement. Unquoted names resolve in uppercase, while quoted mixed-case names normally require the same spelling and quotes.
Organization|Account|Database|Schema
Account|Contains warehouses, account roles, users and databases.
Database|Provides a namespace for schemas.
Schema|Contains ordinary tables, views, file formats and named stages.
Session|Holds connection-specific state such as the current role and variable values.
3|Which immediate container owns the namespace for a new named stage?
1|A warehouse must serve two databases. At what scope is the warehouse defined?
4|SET cutoff = 100 runs in one worksheet connection. Where does that variable live?
2|In INVEST.CORE.HOLDINGS, what type of object is INVEST?
34|A query references an unqualified view and a connection-local variable. Identify the immediate namespace for the view and the state holding the variable.
#
1.4|Warehouse sizing & scaling|1|user-guide/warehouses-overview
Break elapsed time into queue time, provisioning time and execution. If a one-minute statement waited 55 seconds, faster execution alone can save at most five. If one query consumes the whole minute with spills, another cluster for concurrent work will not split that query across clusters.
On supported editions, multi-cluster auto-scale uses minimum and maximum cluster counts. Standard scaling favors responsiveness. Economy favors greater utilization and may allow more waiting. Separate warehouses isolate teams. Snowpark-optimized warehouses offer more memory for demanding workloads. Compare measured credits and latency under comparable cache conditions.
Queue|Provision|Execute|Suspend
Scale up|Increase per-cluster resources for demanding statements.
Scale out|Add clusters to address simultaneous work on a multi-cluster warehouse.
Auto-suspend|Stop idle warehouse compute after a configured interval.
Workload isolation|Route jobs to distinct warehouses for independent capacity and policy.
1|A single query runs alone, spills heavily and cannot be simplified. What capacity change should you test first?
2|Many short statements wait for capacity at 9 a.m. The existing multi-cluster warehouse is capped at one cluster. Which change targets this?
3|Compute continues billing for hours after the last dashboard request. Which setting directly addresses the idle time?
4|Two desks need independent size settings and separate suspension schedules. What design best meets both?
23|A team wants extra clusters for the midday rush and no warehouse compute after the last user leaves. Choose the two mechanisms.
#
1.5|Storage, tables & views|-1|user-guide/tables-temp-transient
Snowflake stores standard table data in columnar micro-partitions. A regular view stores a query definition. A materialized view persists derived results and incurs maintenance. A secure view protects its definition from unauthorized viewers and can restrict optimizations that might expose underlying data.
Choose table lifetime by recovery requirements. A temporary table belongs to a session. A transient table survives disconnects but gives up Fail-safe. Permanent tables retain the strongest native recovery options. For open-format data in object storage consider Iceberg. For a maintained transformation defined by a SELECT and freshness objective, consider a dynamic table.
Source|Storage format|Lifetime|Consumer view
Temporary table|Session-limited scratch data with no Fail-safe.
Transient table|Cross-session rebuildable data with no Fail-safe.
Permanent table|Standard durable table with Fail-safe and configurable Time Travel.
Iceberg table|Uses the open Apache Iceberg format for interoperable table storage.
1|A temporary reconciliation result must disappear at session end. Which table type matches that lifecycle?
2|A nightly intermediate must persist across connections and deliberately omit Fail-safe. Which table type fits?
3|A regulated history table requires the standard post-retention Fail-safe recovery window. Which native table type fits?
4|Several engines need an open table format with Iceberg metadata on cloud storage. Which option matches?
12|Which two native scratch table types omit Fail-safe and differ mainly in whether they survive the creating session?
#
1.6|Snowpark, Cortex & applications|-1|developer-guide/snowpark/index
A credit team wants to score holdings, summarize research and publish a dashboard. Treat these as different jobs. Snowpark DataFrame operations can build a lazy plan. An action such as collect initiates evaluation and brings results to the client, so filter and aggregate before collecting.
Cortex AI functions can classify and summarize text. Snowflake ML supports model development and lifecycle workflows. Streamlit in Snowflake can display an interactive app over the outputs. Keep deterministic totals in SQL, evaluate model results against labeled examples and restrict underlying data access.
Prepare features|Train or infer|Validate|Publish app
Snowpark|Builds DataFrame transformations in supported programming languages.
Cortex AI functions|Apply model capabilities to data, including classification and generation.
Streamlit in Snowflake|Hosts an interactive Python application with widgets and charts.
Snowflake ML model registry|Tracks model versions and related metadata for reusable models.
1|A Python engineer wants lazy DataFrame transformations pushed into Snowflake. Which API fits?
2|Label each research note as positive, negative or neutral using a managed AI function. What family fits?
3|Portfolio managers want a hosted Python app with interactive issuer filters. What should you build with?
4|A team must track multiple trained model versions and their metadata. Which capability fits?
23|A prototype needs managed text classification plus a hosted widget-based dashboard. Which two capabilities meet those needs?
#
2.1|Identity & least privilege|2|user-guide/security-access-control-overview
Separate identity, network admission and object authorization. A federated sign-in delegates authentication to an identity provider. MFA requires additional proof. Key-pair authentication lets a service prove possession of a private key. OAuth delegates access using tokens. A network policy can limit allowed origins.
RBAC groups privileges in roles. With discretionary control, object owners can grant access subject to governance rules. In a managed access schema, grant decisions are centralized with the schema owner or a role with MANAGE GRANTS. A functional role inherits access roles granted to it. Inspect active secondary roles when effective access surprises you.
Network|Authenticate|Activate roles|Check grants
Network policy|Restricts permitted network origins.
Key-pair authentication|Uses a private key and a registered public key for identity proof.
Role grants|Convey object privileges through direct and inherited roles.
Federated SSO|Uses an external identity provider for sign-in.
1|Valid credentials should be accepted only from approved office network addresses. Which control handles location?
2|A service signs its authentication request with a private key. What mechanism is it using?
3|An analyst signs in and can use the warehouse but lacks SELECT. What should an administrator inspect?
4|Employees want to use their corporate identity provider to sign in. Which option addresses this?
13|A user must connect from an approved origin and read only objects granted to the desk. Which two controls address these separate requirements?
34|After corporate sign-in, a user must inherit the reader role through a functional role. Which two mechanisms are involved?
3|A user unexpectedly reads a view because an active secondary role inherits access. Where should the audit start?
#
2.2|Policies, tags & lineage|-1|user-guide/security-column-intro
Imagine one shared position table. Desk A may see only its portfolios. Operations can see every portfolio but account identifiers must be obscured. One rule limits rows. Another changes what a column returns. Both can apply to a single query. Test using realistic role combinations, including secondary roles.
A tag classifies data and can be associated with policy enforcement. A descriptive tag alone does not redact values. Lineage shows upstream and downstream dependencies. Replication copies supported objects to another account. Failover promotes a secondary for continuity. Check refresh recency because asynchronous replication can leave a gap.
Discover|Classify|Apply policy|Test roles
Row access policy|Decides which records are visible under the policy context.
Masking policy|Transforms a protected column value when queried.
Object tag|Attaches classification or ownership metadata to an object.
Data lineage|Traces movement and dependencies across data objects.
1|A regional analyst must see only positions for their assigned region. Which policy filters records?
2|Every row remains visible but unauthorized users should see only the last four digits of an account. Which control fits?
3|An inventory must mark sensitive columns with a classification label without changing query results. What should you attach?
4|Before renaming a source field, identify downstream tables populated from it. Which capability helps?
12|A report must hide other desks’ rows and obscure a client identifier within allowed rows. Which two policies apply?
34|An auditor wants to find sensitive labels and trace where the labeled fields flow. Choose both relevant capabilities.
23|A team wants tag-based dynamic masking. Which two building blocks must be associated?
#
2.3|Credit usage & monitoring|-1|user-guide/resource-monitors
Start with elapsed running time multiplied by the warehouse credit rate and active clusters. Account for the minimum billing period on each start. A hypothetical 4-credit-per-hour cluster running 15 minutes costs one compute credit. Two such clusters running for that entire interval cost two. Idle time while running still counts.
Resource monitors can notify or suspend designated warehouses at thresholds. They do not cap all serverless services. Budgets help track supported spending against a target. Use warehouse metering to examine usage and query history to investigate slow statements. ACCOUNT_USAGE views can lag, and query-attributed compute alone may exclude idle time.
Usage|Metering|Threshold|Action
Resource monitor|Can suspend assigned warehouses at a configured credit threshold.
Budget|Tracks supported spending including eligible serverless features and forecasts overrun.
WAREHOUSE_METERING_HISTORY|Reports warehouse credit use over time.
QUERY_HISTORY|Reports individual statements, elapsed time and queuing.
1|Administrators want a native credit threshold that can suspend a user-managed warehouse. What should they configure?
2|Finance needs a forecast including eligible serverless usage as well as warehouses. What should it create?
3|Which usage view would you use to compare warehouse credits by hour?
4|Which view shows the overload queue time of a particular SELECT?
34|You need hourly credits and statement-level timing to investigate a spend spike. Which two histories help?
12|A team wants warehouse suspension plus broader forecast notifications across supported services. Which two controls complement each other?
#
3.1|Stages, validation & COPY|3|user-guide/data-load-overview
A stage locates files, a file format tells Snowflake how to parse them, and the destination of COPY tells you its direction. A storage integration can delegate cloud access for an external stage. A directory table exposes staged file metadata. File encryption protects stored content independently of the delimiter and header rules.
Validate supported loads with VALIDATION_MODE before writing. ABORT_STATEMENT stops a failing bulk statement. CONTINUE can load valid rows while rejecting bad ones, so reconcile counts. SKIP_FILE can reject a whole file. A successful command is not proof that every expected business row arrived.
Files|Stage|Parse & validate|Load table
Internal stage|Snowflake-managed location for uploaded files.
External stage|References a location in customer cloud storage.
File format|Defines parsing rules such as delimiter, compression and header handling.
COPY INTO|Performs bulk loading or unloading according to its destination.
1|A laptop CSV should be uploaded with PUT to Snowflake-managed storage. What is the destination type?
2|Files must remain in an existing S3 location. Which stage type references that path?
3|An incoming pipe-delimited file contains a header. Which reusable object defines these parsing rules?
4|A warehouse must export a SELECT result into staged files. Which command does this?
23|Files stay in a cloud bucket and use a reusable custom delimiter definition. Which two objects represent location and parsing?
34|A named internal stage already exists. What two pieces specify a reusable CSV parser and initiate a bulk load?
#
3.2|Continuous ingestion & change data|-1|user-guide/data-pipelines-intro
Decide whether upstream produces files or rows. Snowpipe can ingest arriving files using event notifications. Snowpipe Streaming ingests records without requiring staged files. Both address ingestion. Downstream transformations can use a stream to expose changes and a task to process them.
A stream records an offset into source history. A plain SELECT leaves that offset unchanged. A committed DML operation consuming the stream advances it. Give independent consumers separate streams. If the requirement is simply to maintain a SELECT result near a freshness target, consider a dynamic table instead of hand-building a task chain.
Arrive|Ingest|Track changes|Apply MERGE
Snowpipe|Loads staged files continuously using managed compute.
Snowpipe Streaming|Receives records directly through a streaming interface.
Stream|Exposes source changes relative to a saved offset.
Task|Executes SQL or a procedure on a schedule or supported trigger.
1|A vendor drops CSVs into a bucket. Which ingestion service can respond to file notifications?
2|An application pushes individual events without producing staged files. Which ingestion option fits?
3|A developer must inspect changes since the last committed consumption. Which object provides the change set?
4|An existing stored procedure must run every hour. What should invoke it on schedule?
34|You need an offset-based change set and a scheduled MERGE. Which two objects make this pipeline?
13|A pipeline needs managed file ingestion followed by an offset-based view of landed changes. Choose both.
#
3.3|Drivers, connectors & integrations|7|user-guide/ecosystem-connectors
Start with the direction of access. A BI client connects to Snowflake using a driver. Python code can use a connector. Snowflake reaching cloud storage uses a different trust relationship. A storage integration represents delegated access to permitted locations, avoiding long-lived credentials embedded in a stage.
An API integration can link an external function to a supported remote endpoint and also supports Git HTTPS configuration. A Git repository object references repository contents. Keep credentials outside SQL text and distinguish an application calling Snowflake from Snowflake invoking an external service.
Client|Connection|Session context|External boundary
JDBC driver|Provides a standard Java database connection from a client.
Python connector|Provides Python connections and cursors for SQL execution.
Storage integration|Delegates access to supported cloud storage paths.
API integration|Defines trust for supported external API or Git HTTPS integrations.
1|A Java BI application asks for a standard JDBC URL and driver. What component should it load?
2|A script uses snowflake.connector.connect and fetchone. What client library is responsible?
3|An external stage needs cloud permissions without embedding an access key. Which integration suits this?
4|A repository connection needs a configured Git HTTPS prefix and provider. What integration type is required?
23|A Python job submits SQL that reads an external stage with delegated bucket access. Choose the client and the cloud integration.
14|A Java client uses JDBC to invoke SQL that calls an external function behind a supported API gateway. Which two components span those boundaries?
#
4.1|Read a query profile|5|user-guide/ui-query-profile
Treat the profile as a sequence of operators. Compare partitions scanned with total partitions, then compare rows entering and leaving joins. A hash join between two sets of 100 positions can produce 10,000 pairs when every record shares a key. Check the intended grain before buying compute.
Check spill bytes separately from queuing. Spilling happens while work is being executed. Overload queuing happens before the work obtains capacity. Query Insights can identify patterns. Verify a fix on representative parameters with result reuse controlled and an unchanged business result.
History|Scan|Join|Spill
Poor pruning|A selective filter still reads most partitions because ranges overlap or filters cannot eliminate them.
Exploding join|Duplicate matching keys or a missing condition multiply row pairs.
Overload queue|A statement waits for available execution capacity.
Spill|Intermediate work exceeds memory and uses local or remote storage.
1|One date matches 0.1% of rows, yet the scan reads 998 of 1,000 partitions. What symptom is visible?
2|Each of 100 positions joins to 12 notes, unexpectedly producing 1,200 rows. What happened?
3|A ten-second query spends nine seconds in QUEUED_OVERLOAD_TIME. What is the dominant delay?
4|The profile shows bytes written to remote storage during a large sort because memory was exhausted. What is this?
12|A filtered scan reads every partition and a duplicate join key multiplies the output. Name both issues.
34|One statement waits for capacity, then a memory-intensive aggregate writes intermediate results to disk. Which two symptoms occurred?
#
4.2|Choose a performance feature|-1|user-guide/performance-query-options
Select an optimization based on repeated workload evidence. For large date-range scans, better organization can reduce overlap. For highly selective supported lookups, a search access path may help. Repeated eligible calculations on one table can benefit from a maintained materialized view. Each optimization has operating costs.
Query Acceleration Service can offload eligible portions of large statements to additional compute. Check eligibility before testing. Capture baseline scan bytes, query duration, warehouse credits and maintenance charges. A one-time speedup can cost more over a month if the source changes constantly.
Baseline|Identify pattern|Test feature|Measure cost
Clustering key|Guides organization around frequently filtered expressions to reduce overlap.
Search Optimization Service|Maintains an access path for supported selective searches.
Materialized view|Persists and maintains eligible derived results for reuse.
Query Acceleration Service|Offloads eligible parts of queries to additional compute.
1|A huge fact table sees recurring date ranges and severe date overlap. What guides physical reorganization by date?
2|Users repeatedly find one trade by a high-cardinality identifier. Which feature builds a search access path?
3|A repeated eligible single-table aggregate should be precomputed and maintained. Which object fits?
4|A large eligible outlier scan should offload work without permanently resizing the warehouse. Which service fits?
23|One workload needs a selective search path and another needs a persisted supported aggregate. Select both options.
#
4.3|Caching & repeatable benchmarks|-1|user-guide/querying-persisted-results
Persisted results may let a qualifying repeated query bypass execution. Conditions include matching query text, unchanged relevant data and sufficient privileges. Nondeterministic expressions or even text changes can prevent reuse. Results ordinarily have a 24-hour reuse window that qualifying reuse can extend within limits.
A warehouse can reuse local table blocks even when the SQL changes. That cache is lost on suspension. Metadata can answer some questions without reading full table data and supports pruning. To compare execution plans, disable persisted reuse in your test session and record cold versus warm runs separately.
Repeated SQL|Reuse check|Prune|Read blocks
Persisted query result|Can return an eligible previous answer without rerunning its table scan.
Warehouse cache|Reuses local data blocks while the warehouse remains running.
Metadata|Provides partition statistics to plan scans and eliminate impossible ranges.
USE_CACHED_RESULT|Session parameter controlling reuse of persisted query results.
1|The exact same eligible SELECT returns an earlier answer after the original warehouse suspended. What explains it?
2|A different aggregation over recently scanned columns uses local disk on the still-running warehouse. What helped?
3|The optimizer rejects a price partition with minimum 120 for a filter of 95. Which information made that possible?
4|Which session parameter should be set to FALSE to avoid measuring a reused final result?
12|Which two mechanisms can benefit a repeated query through either a stored answer or warm local data blocks?
#
4.4|Transform nested and time-series data|4|sql-reference/constructs/qualify
Decide what a row means before applying a function. FLATTEN changes one parent into zero or more child rows. GROUP BY collapses many records into one row per key. Window functions keep input rows while calculating across related rows. QUALIFY filters after window expressions are evaluated.
To compare quarter-end holdings, aggregate lots into one issuer-quarter first. Order by an actual date. Apply LAG within each issuer. A missing quarter means the prior observed row may be six months old. Join a calendar spine if the comparison requires adjacent calendar quarters. For files like PDFs, directory tables provide metadata rather than JSON paths.
Expand|Aggregate|Window|Filter
FLATTEN|Turns an array or object into relational rows.
GROUP BY|Consolidates detail rows by a chosen key for aggregate calculations.
LAG|Reads a prior row within an ordered window.
QUALIFY|Filters on window results after window evaluation.
1|One JSON field contains an array of six trades. Which table function exposes one row per trade?
2|A desk needs one total per issuer from many lots. What clause collapses the lots?
3|Each issuer-quarter row needs its prior observed amount alongside it. What function fits?
4|Filter ROW_NUMBER to the latest row per issuer without a subquery. Which clause works?
23|Lot-level rows must become issuer-quarter totals and then expose the preceding total. Which two operations apply in order?
#
5.1|Recovery, retention & clones|6|user-guide/data-time-travel
After an accidental update, record the statement ID and inspect the previous state using BEFORE. Recover only the damaged keys if valid changes followed the mistake. An object dropped within retention can be restored with UNDROP. A historical clone creates a separate place to verify a repair.
Time Travel is user-accessible within retention. Fail-safe is a separate recovery process for permanent data handled by Snowflake. A zero-copy clone shares existing storage initially, then diverges as writes occur. A clone may retain older blocks even if the source changes. Replication, unlike a one-time clone, refreshes a secondary copy.
Identify statement|Inspect history|Clone|Reconcile
Time Travel query|Reads prior data at a chosen historical point within retention.
UNDROP|Restores an eligible dropped object during retention.
Zero-copy clone|Creates an independently writable branch initially sharing existing storage.
Fail-safe|Provides best-effort recovery through Snowflake after permanent data leaves Time Travel.
1|A bad UPDATE changed balances. You only need to inspect rows immediately before the statement. What should you use?
2|A table was dropped five minutes ago and retention is active. Which command restores that object?
3|Developers need a writable sandbox without initially duplicating a massive table. What fits?
4|Permanent data has just passed out of Time Travel. Which recovery process requires Snowflake involvement?
13|You need a historical read and a separate writable branch to trial a repair. Choose both tools.
#
5.2|Sharing & distribution|-1|user-guide/data-sharing-intro
A provider can expose selected objects through a share. A consumer in the same region can create a database from it and use its own compute to query the shared data. This is read-only access to the shared objects. Use a secure view to constrain exposed columns and rows when appropriate.
A reader account can serve a consumer without its own Snowflake account, with the provider responsible for its compute. A listing adds discovery, descriptive information and distribution options. Cross-region delivery can involve replication and cost. A data clean room supports controlled analysis across parties within configured rules.
Provider|Secure view|Distribution|Consumer
Direct share|Gives named Snowflake consumers access to selected objects.
Reader account|Provider-managed environment for consumers without their own account.
Listing|Packages a data product with descriptive information for discovery and distribution.
Data clean room|Supports approved analyses across parties under collaboration constraints.
1|A provider wants a simple same-region grant of selected data to an existing partner account without a catalog entry. Which approach fits?
2|A partner lacks a Snowflake account and the provider agrees to cover its compute. Which option fits?
3|A provider wants a discoverable Marketplace data product with usage information. What should it publish?
4|Two firms want to run approved overlap analyses without exposing raw participant records to each other. What environment fits?
13|A provider needs one direct relationship with a named account and another discoverable offering. Which distribution mechanisms match?`
  .split('\n#\n')
  .map((t, i) => {
    let [head, a, b, path, ...rest] = t.split('\n'),
      [id, title, link, url] = head.split('|');
    return {
      id,
      title,
      i,
      link: +link,
      url,
      a,
      b,
      path: path.split('|'),
      terms: rest.slice(0, 4).map((r) => r.split('|')),
      qs: rest.slice(4).map((r, j) => {
        let [key, text] = r.split('|');
        return { id: i + '-' + j, u: i, text, key: [...key].map((n) => n - 1) };
      }),
      d: +id[0] - 1,
    };
  });
const bank = units.flatMap((u) => u.qs);
