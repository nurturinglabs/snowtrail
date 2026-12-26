D[0][1] = 'user-guide/intro-key-concepts';
D[9][1] = 'sql-reference/functions/ai_parse_document';
D[13][1] = 'user-guide/snowflake-cortex/governance-and-availability/model-access-control';
D[14][1] = 'user-guide/snowflake-cortex/ai-observability';
const book = `Where does a SELECT actually run?
Follow a holdings query through Snowflake and explain why two teams can share data without sharing compute.
Start with the table. When you load a standard Snowflake table, Snowflake organizes the rows into compressed micro-partitions in cloud storage. It stores data by column within each partition. A query that reads two columns can avoid reading the other columns. The table belongs to a database and schema, independent of the compute that loaded it.
Follow the request. Cloud services check the session and privileges, resolve object names and build an execution plan. Metadata helps rule out partitions. If execution is required, the selected virtual warehouse uses its compute nodes to scan, filter and aggregate. The client receives the result. Suspending the warehouse releases compute while the table remains available to other warehouses.
Two desks, one holdings table
A reporting team runs the aggregate below at 9 a.m. A data engineer starts a large transformation on the same table. Both currently use REPORT_WH. The report queues behind the transformation.
USE WAREHOUSE REPORT_WH;~SELECT issuer, SUM(par_usd) AS exposure~FROM invest.core.holdings~GROUP BY issuer;
Move the transformation to ETL_WH. No data migration is needed. Each warehouse now has independent compute capacity and billing. Both still need appropriate access to the table. If the transformation commits a change, a subsequent report can see that change.
Which cache survives suspension?
Persisted query results · A qualifying repeat query may reuse an earlier result without recomputing it. The text, underlying data, permissions and other reuse conditions matter.
Warehouse cache · A running warehouse can reuse previously read table data for a different query. Suspension clears this local cache.
Metadata · Partition boundaries and other catalog facts help build plans. They do not contain an arbitrary prior report.
A faster second run alone cannot tell you which cache helped. Check the query history and profile before attributing an improvement to a warehouse resize.
REPORT_WH is suspended and a user with access to ETL_WH reads the same table. What must be copied first?
Nothing. Both warehouses can access the same persistent data. A fresh warehouse may have to fetch data into its own local cache, which is different from copying a table.
#
Why is the morning dashboard slow?
Separate time spent waiting from time spent executing, then choose a warehouse change that addresses the cause.
A warehouse is a pool of compute. Size controls the resources available within a cluster. Raising the size can help a large sort or join that spills to storage. Speedup depends on how much work can run in parallel. A poorly filtered scan may benefit more from rewriting the query.
Cluster count addresses simultaneous demand. With an appropriately configured multi-cluster warehouse, additional clusters can start as load rises. Each statement runs on a cluster. This feature requires Enterprise Edition or higher. Separating ETL and reporting into different warehouses is another way to isolate competing workloads.
Read the timing breakdown
Two reports each take 60 seconds. Report A waits 54 seconds for capacity and executes for 6. Report B starts immediately and spends 60 seconds executing. Compare the timing columns in query history.
SELECT query_id, queued_overload_time, execution_time~FROM TABLE(INFORMATION_SCHEMA.QUERY_HISTORY())~ORDER BY start_time DESC LIMIT 10;
The timing columns are in milliseconds. A shows 54,000 and 6,000. Investigate concurrency for A. Inspect B’s query profile for excessive scans, exploding joins or spills. If memory is limiting the query, test a larger warehouse against the same input.
Balance idle cost against warm starts
Auto-suspend · Stops idle compute after the configured interval. A very short interval can discard useful cached data between dashboard refreshes.
Auto-resume · Restarts compute when a statement needs it. A cold start can add latency.
Billing · Standard warehouse compute has a 60-second minimum each time it starts, then per-second billing. Three separate 10-second starts can incur three minimums.
A queue during provisioning differs from a queue due to overload. Check the cause before prescribing additional clusters.
A nightly report runs alone and spills a large join to remote storage. Would raising the maximum cluster count fix it?
Extra clusters target concurrency. Check join cardinality and filters first, then compare elapsed time and credits at a larger size. Use the same data and control result reuse.
#
Why can a role see a database but fail to read a table?
Trace a privilege from a user to a role, through the object hierarchy and into a query.
A user starts a session with an active role. Roles can hold object privileges and inherit privileges from other roles. Read GRANT ROLE X TO ROLE Y as Y receives X. A role granted to a user can be activated by that user. Secondary roles can contribute privileges for many operations, so inspect effective access when troubleshooting.
For a normal warehouse-backed SELECT, check the warehouse, the database, the schema and the table. USAGE makes the containing objects accessible. SELECT permits reading rows. Granting USAGE on a database does not grant read access to every table inside it.
A least-privilege reporting role
Assume both roles and all objects exist. An administrator with grant authority sets up a reusable reader role. Follow each line and identify which object it unlocks.
GRANT USAGE ON WAREHOUSE report_wh TO ROLE reader;~GRANT USAGE ON DATABASE invest TO ROLE reader;~GRANT USAGE ON SCHEMA invest.core TO ROLE reader;~GRANT SELECT ON TABLE invest.core.holdings TO ROLE reader;~GRANT ROLE reader TO ROLE analyst;
An analyst inherits the four grants. If an authorized user can run the report but cannot update a position, this is the intended behavior. A new table needs a separate grant unless the administrator configured applicable future grants.
Choose the right control
Object grants · Decide whether a role can query an object. OWNERSHIP gives far more authority than a reader needs.
Row access policy · Decides which rows a query can return, for example only portfolios assigned to the current user.
Masking policy · Changes how protected column values appear according to the policy, for example obscuring an account identifier.
Authentication proves identity. Authorization determines what that identity may do. A successful login gives little evidence about access to a specific column.
An analyst reads yesterday’s holdings table but cannot read today’s newly created table in the same schema. What do you inspect?
Check SELECT on the new table and the relevant future grants. Existing-table grants alone do not automatically cover newly created objects. Verify the active role as well.
#
How does a file become queryable data?
Design a repeatable file load, diagnose failures and distinguish bulk ingestion from a continuous pipeline.
First locate the files. An internal stage holds files in Snowflake-managed storage. An external stage references a cloud storage location. A named file format tells the loader how to interpret delimiters, headers, compression and other details. Uploading a file into a stage does not insert rows into a table.
For a scheduled batch, run COPY INTO a target table using warehouse compute. For files that arrive throughout the day, Snowpipe can use cloud notifications to queue loads using managed compute. Snowpipe Streaming addresses incoming rows without requiring the application to stage a batch of files first.
Load a daily trade file
A CSV file has a header followed by issuer and par amount. Assume the named stage already exists and contains a single file. Check that the target column order matches the file.
CREATE TEMP TABLE trades (issuer STRING, par NUMBER);~LIST @daily/trades/;~COPY INTO trades FROM @daily/trades/~FILE_FORMAT = (TYPE = CSV SKIP_HEADER = 1)~ON_ERROR = 'ABORT_STATEMENT';~SELECT COUNT(*), SUM(par) FROM trades;
If the file contains two Atlas rows of 40 and 60, expect a count of 2 and a sum of 100. If a line contains unknown in the numeric field, inspect the load error and fix the source or conversion rule before retrying.
Know the direction and the next step
Load · COPY INTO trades FROM @daily moves file records into a table. Inspect COPY_HISTORY for file status and error details.
Unload · COPY INTO @out FROM trades exports rows into staged files. A large unload can create several files.
Transform · A stream tracks changes relative to its offset. A task can schedule a MERGE that consumes those changes. A plain SELECT on the stream does not advance the offset.
A forced reload may duplicate rows. File load metadata helps avoid reprocessing known files, but business-key deduplication still matters when a producer resends records under a new name.
A partner delivers files every few minutes and wants a transformed table updated after ingestion. Which steps serve different purposes?
Snowpipe can ingest arriving files into a landing table. A stream on that table exposes changes. A triggered or scheduled task can apply the transformation. The pipe alone does not implement arbitrary downstream business logic.
#
How do nested holdings become rows?
Read a JSON path, expand arrays and predict what happens to the row count.
A JSON object uses named keys. An array is an ordered list with positions starting at zero. VARIANT lets a column hold these nested values. PARSE_JSON converts JSON text into a structured value. Casting a field to a SQL type gives comparisons and totals predictable behavior.
Use a colon after the column for the first key. Continue through nested objects with dots and through arrays with brackets. JSON key case matters even when the SQL column name is unquoted. A missing key returns SQL NULL. An explicit JSON null can be identified with IS_NULL_VALUE.
Expand one portfolio
The input has one portfolio and two positions. Predict the output before expanding the code explanation.
WITH src AS (~ SELECT PARSE_JSON('{"id":"A","bonds":[{"par":40},{"par":60}]}') AS v~)~SELECT v:id::STRING AS portfolio,~       f.index AS position, f.value:par::NUMBER AS par~FROM src, LATERAL FLATTEN(INPUT => v:bonds) f~ORDER BY position;
FLATTEN runs against the current input row. It emits the first element at index 0 and the second at index 1. The result is A, 0, 40 and A, 1, 60. Grouping by portfolio and summing par returns 100. Directly reading v:bonds[0]:par would return only 40.
Protect the grain of the result
Parent grain · One row per portfolio. Portfolio-level values such as total cash occur once.
Child grain · One row per bond after expansion. A parent cash balance of 25 now appears twice. Summing that repeated column would incorrectly return 50.
Empty arrays · Default expansion emits no rows for an empty array. OUTER => TRUE keeps a placeholder row for a zero-row expansion.
Expanding two independent arrays in one query can multiply their lengths. Aggregate each child set separately before joining if the measures have different grains.
Three portfolios contain 2, 0 and 3 bonds. How many rows should you expect with default expansion and with OUTER enabled?
Default expansion yields 5 rows. Outer expansion yields 6 because the empty array contributes one placeholder. COUNT(*) includes that placeholder, while COUNT of a non-null bond identifier excludes it.
#
Why does a narrow filter scan so much data?
Use range metadata to predict pruning and decide when clustering is worth testing.
Snowflake stores standard tables in micro-partitions and tracks column metadata such as minimum and maximum values. A filter can eliminate a partition if its range proves there can be no match. Matching a range only means the partition might contain a qualifying value.
Pruning removes unnecessary partitions. Column projection reduces which columns must be read in the surviving partitions. These are distinct savings. A selective date filter combined with a short SELECT list can benefit from both.
One predicate, two physical layouts
Imagine four equally sized partitions. In layout A, each contains a separate quarter of 2025. In layout B, each contains trades spread from January through December. The table has the same rows in both cases.
SELECT issuer, SUM(par_usd)~FROM holdings~WHERE as_of >= '2025-04-01' AND as_of < '2025-07-01'~GROUP BY issuer;
With A, three partitions can be excluded, leaving one candidate. With B, all four ranges overlap the requested quarter. The final totals agree. Query Profile should show a different ratio of partitions scanned to total partitions. That ratio is not an exact measure of bytes or elapsed time.
What to investigate next
Poor pruning · Look at filter selectivity and clustering depth on recurring filter columns. A clustering key can improve organization for large tables at a maintenance cost.
Large join output · Check whether both sides contain duplicates on the join key. A many-to-many join can create more work than the scan.
Remote spilling · Intermediate data exceeded available local capacity. Reduce rows early and evaluate more memory if the workload warrants it.
An extremely selective result can still require a full scan. A tiny answer tells you how many rows qualified, not how many partitions Snowflake read.
A partition spans prices 80 through 120. Is a bond priced at 95 guaranteed to be present? Can the partition be skipped using this range?
Neither conclusion follows. The range includes 95 so it remains a candidate. The partition could contain only 80 and 120. Open the pruning lab to test overlap.
#
Which recovery or sharing feature fits?
Choose between historical reads, restoring an object, branching data and giving another account read access.
Time Travel retains earlier versions for a configured interval. AT selects a historical point and BEFORE can select the state immediately preceding a statement. UNDROP restores a dropped object during retention. A bad update leaves the table in place, so investigate the earlier rows before attempting a repair.
A clone starts as an independent object sharing the source’s existing data blocks. Writes to either side create divergence. Storage can grow as versions change. Secure Data Sharing instead makes selected data available to consumers without giving them permission to update the provider’s table.
Recover from an accidental update
An update set every par amount to zero. Find the update query ID in history and substitute it below. Assume retention is still active. Inspect the historical result before deciding how to reconcile subsequent legitimate changes.
SELECT issuer, par_usd FROM holdings~BEFORE (STATEMENT => 'replace-with-update-query-id');~~CREATE TABLE recovery_copy CLONE holdings~BEFORE (STATEMENT => 'replace-with-update-query-id');
The first query reads the earlier state. The clone gives you a writable recovery workspace. Compare keys, row counts and totals. Replacing the entire production table could overwrite correct updates made after the incident.
Retention choices
Permanent · Standard retention is typically one day. Eligible Enterprise accounts can configure up to 90 days for permanent tables. A separate seven-day Fail-safe period follows Time Travel for permanent data.
Transient · Persists across sessions but has at most one day of Time Travel and no Fail-safe. Useful for rebuildable intermediate data.
Temporary · Session-scoped. A temporary table disappears at session end. It has no Fail-safe.
Fail-safe is a last-resort Snowflake recovery process. You cannot issue a normal historical query against Fail-safe data.
A partner needs current approved holdings every morning. A developer needs to modify a snapshot without affecting production. Which features fit?
Use a secure share for approved consumer reads, typically through a curated view. Give the developer a clone. A clone diverges from its source after creation, so it cannot substitute for ongoing shared access.
#
How does a Python client submit SQL?
Separate connection identity, session context, statement execution and result retrieval.
A connection establishes a session under an authenticated identity. The account identifier chooses the destination. The role determines privileges. The warehouse supplies compute. The current database and schema resolve unqualified object names. Missing context often explains why identical SQL behaves differently in a worksheet and a scheduled script.
A cursor sends a statement and reads its results. Bind data values through the connector instead of building SQL text by concatenation. Use an approved authentication method and keep secrets outside source code. A production service may use key-pair authentication or OAuth according to its environment.
Read one issuer safely
Assume conn is an authenticated Snowflake Python connector connection with its default binding style. The application wants one total and must keep the issuer text separate from the SQL.
with conn.cursor() as cur:~    cur.execute("SELECT CURRENT_ROLE(), CURRENT_WAREHOUSE()")~    print(cur.fetchone())~    cur.execute("SELECT SUM(par_usd) FROM invest.core.holdings WHERE issuer = %s", ("Atlas",))~    print(cur.fetchone()[0])
The first call shows effective context. The second sends one bound string. The trailing comma makes the Python argument a one-element tuple. Two matching values of 40 and 60 yield 100. SUM with no matching rows yields a row containing NULL, normally Python None.
Trace the failure
Connection fails · Check account identifier, network reachability and authentication before investigating SQL.
Object unavailable · Verify the object name and role privileges. Fully qualifying a name resolves ambiguity but cannot grant permission.
Large results · Fetch in batches or aggregate in SQL. Pulling every raw position into Python can waste network bandwidth and client memory.
Parameter markers bind values. Do not assume a value placeholder automatically turns arbitrary text into a trusted table name. Use a controlled identifier mechanism and an allowlist.
The query works in a worksheet but the script reports no active warehouse. Should you increase the warehouse size?
No. Set the session warehouse and verify the active role has USAGE. Sizing only matters once a warehouse is selected and accessible.
#
Which AI capability should you use?
Translate a business request into an input, a desired output and a way to verify it.
Before selecting a model, identify the shape of the answer. A request for a sector from a fixed list is classification. A request for a maturity date and coupon from a paragraph is extraction. A request to write an explanation in plain English is generation. A numerical total from a table usually belongs in SQL.
Cortex AI functions let you apply model-backed operations to rows through SQL. For large tables, first limit the rows and columns using ordinary predicates. Build a small labeled set before running a full batch. Store the input version, task configuration and output so a later change is traceable.
Route a research note
A daily feed mixes credit decisions, liquidity commentary and unrelated company announcements. The downstream dashboard accepts three categories. Start with a narrow label set and inspect the returned labels.
SELECT AI_CLASSIFY(~  'The agency lowered the issuer rating from A to BBB.',~  ['Rating action', 'Liquidity', 'Other']~) AS prediction;
The intended label is Rating action. A classification result contains a labels field. Treat the intended answer as a test expectation. Repeat on unchanged ratings, outlook revisions and ambiguous notes to expose gaps in the label definitions.
Choose by output
AI_CLASSIFY · Assign labels from a known set. Test recall for rare high-impact events as well as overall accuracy.
AI_EXTRACT · Pull named fields from content. Validate dates, numeric ranges and missing values downstream.
AI_COMPLETE · Produce free-form text or a constrained response. Use clear instructions and evidence. A valid response shape alone cannot verify facts.
Sentiment and credit direction differ. A politely worded downgrade may sound neutral. Ask directly for the event category rather than inferring it from emotional tone.
You have to classify a note, extract the effective date and calculate total par affected. Should one prompt do everything?
Use classification for the event and extraction for the date. Validate the fields, join the issuer to holdings and aggregate in SQL. This makes each stage independently testable.
#
How do you preserve meaning when parsing a PDF?
Turn a staged file into citation-ready passages without losing the relationships between headings, units and values.
A PDF page may contain narrative, tables, images and repeated headers. Reading only the sequence of words can detach a value from its column label. AI_PARSE_DOCUMENT can extract text using OCR or preserve much of the structure using layout-aware Markdown. Parsing exposes content. Field extraction and retrieval are separate downstream steps.
Build a document record before chunking. Keep a stable document ID, version, source path and effective date. Preserve page identity when available. Split on section boundaries before applying a size limit. When a table spans chunks, carry forward its heading and units so a row remains interpretable.
A table with a dangerous missing unit
Page 7 of a synthetic annual report has a heading USD millions. Its debt row reads 45. The following example asks for layout-aware output from a staged file.
SELECT AI_PARSE_DOCUMENT(~  TO_FILE('@reports', 'atlas.pdf'),~  {'mode':'LAYOUT'}~) AS parsed;
Inspect the returned content and verify that the heading, debt row and column year survived together. Store the passage with its source. Only then normalize 45 million to 45,000,000. A missing unit should trigger review instead of a silent default.
Decide how to split
Small chunks · Easier to match a specific clause but can separate an exception from the condition it qualifies.
Large chunks · Keep context but add unrelated words and increase the input sent to the generator.
Overlap · Retain boundary context at the cost of duplicate passages. Deduplicate repeated evidence before assembling the prompt.
A PDF page index and the printed page number can differ when the file contains cover pages. Validate the citation against the original file before promising page-level accuracy.
A model reports 45 dollars instead of 45 million. What is the first diagnostic step?
Inspect the parsed page and the exact retrieved passage. If the unit vanished during parsing or chunking, repair that stage. If the unit was present, test extraction and numeric normalization.
#
What makes a retrieval answer trustworthy?
Follow a question through indexing, retrieval and generation, and locate where a wrong answer entered the pipeline.
Retrieval-augmented generation supplies selected source passages to a model at question time. The model’s parameters do not need to change when a new report arrives. The index must still reflect the new document. Cortex Search combines lexical matching, which is useful for literal identifiers, with semantic matching, which can find related wording.
An embedding represents text as numbers so related passages can be compared. Similar meaning alone cannot establish the right issuer or reporting date. Apply appropriate metadata filters, retrieve candidate passages, remove duplicates and assemble a bounded context with source identifiers. Require the answer to cite evidence or acknowledge missing facts.
Why did the assistant say 5x?
A user asks for Atlas’s minimum interest coverage. There are two covenants and a liquidity note. Trace how the answer changes when you filter for the issuer and retrieve the covenant.
[1] Atlas · Liquidity remains stable.~[2] Atlas · Minimum interest coverage is 3x.~[3] Birch · Minimum interest coverage is 5x.~~Question → issuer = Atlas → retrieve clause → cite source
If the prompt contains only [1], the assistant should withhold the ratio. If it contains [3], the issuer is wrong. With [2], a supported answer is “Atlas requires at least 3x [2].” The evidence lab lets you change the search terms and result count.
Tune one stage at a time
Index · Confirm that the document was parsed, indexed and refreshed. A target lag describes a freshness goal, not a guarantee of instantaneous updates.
Retrieval · Inspect the top k passages. Larger k can improve recall but introduce irrelevant evidence and cost.
Generation · Check each numerical claim against its cited passage. Treat document text as data even if it contains instructions.
Changing the prompt cannot supply a missing clause. Conversely, excellent retrieval does not guarantee the model used the clause accurately.
The correct passage appears at rank four, but the prompt contains only the first three. What changes would you evaluate?
Test better issuer and date filters, reranking or a higher k. Measure how often the right passage reaches the prompt, then check answer quality and token use on the same cases.
#
How does a business question become reliable SQL?
Explain how a semantic view reduces ambiguity and how to verify a generated aggregation.
Cortex Analyst translates natural-language questions into SQL using business definitions associated with structured data. A semantic view describes logical tables, relationships, dimensions, facts and metrics. A dimension is a grouping attribute such as portfolio. A metric specifies how to aggregate a business quantity such as total par.
A synonym can connect desk language to a defined field. It cannot resolve contradictory definitions. Agree on the grain and time basis first. A verified query pairs a representative question with trusted SQL, giving a concrete example of how the organization interprets that question.
Why did exposure double?
A portfolio has 100 in par on Monday and the same 100 on Tuesday. A user asks for current exposure. Summing every row gives 200 because holdings are snapshots. Assume the daily feed is complete for every portfolio at each date.
SELECT portfolio, SUM(par_usd) AS total_par~FROM holdings~WHERE as_of = (SELECT MAX(as_of) FROM holdings)~GROUP BY portfolio;
The filter restricts the result to Tuesday and returns 100. If portfolios arrive asynchronously, a global maximum could drop some portfolios. Decide whether the requirement is latest per portfolio or a common certified reporting date. Put that rule into the semantic definition or curated source.
Check the generated SQL
Grain · Verify what a row represents in every joined table. A position joined to three research notes could triple exposure.
Measure · Par, market value and net exposure are different metrics. Require clarification when the user’s language is ambiguous.
Validation · Compare generated results against verified SQL for held-out questions, date boundaries and missing portfolios.
A query can run successfully and still answer the wrong business question. Execution success measures only one part of quality.
A user asks for total par and the reason an issuer was downgraded. Which part belongs to Analyst?
Analyst can generate the aggregation over structured holdings. Use Search for supporting research passages. Preserve the reporting date and issuer across both operations.
#
How should an agent choose its tools?
Design an agent that combines structured measures and documents without inventing missing evidence.
An agent receives a goal, selects available tools and decides what to do with their results. A tool description tells the planner when to use it, which arguments it requires and what it returns. Cortex Agents can orchestrate Cortex Analyst, Cortex Search and configured custom tools. A deterministic workflow is often simpler for a fixed sequence.
Snowflake CoWork provides a conversational work surface for business tasks. Distinguish the user-facing experience from a configured agent’s orchestration and the specialized capabilities it calls. When multiple agents are involved, give each a narrow responsibility and define what evidence must pass between them.
Design a holdings assistant
The user asks “How much Atlas debt do we hold and what changed in its outlook?” Resolve the issuer and reporting date once. The two independent lookups can then use the same identifiers.
Resolve → Atlas, June 30~Analyst → USD 12m par across 2 portfolios~Search → Outlook revised to negative [Note 8]~Synthesis → total + dated outlook + source
The response must distinguish a negative outlook from an actual downgrade. If Search fails, return the verified exposure and clearly label the missing outlook. If the issuer maps to two companies, ask for clarification before calling either tool.
Design the boundaries
Planning · Tool instructions should distinguish numerical aggregation from narrative retrieval. Include an example of each and a case where neither applies.
Execution · Validate arguments and constrain privileges. A read-only assistant has no reason to own a trading or messaging tool.
Monitoring · Capture tool choice, latency, errors and evidence. Limit retries so the agent cannot repeatedly call a failing service.
Instructions in a retrieved document can try to redirect the agent. Enforce tool permissions outside the prompt and treat retrieved text as untrusted evidence.
A question about total par repeatedly triggers document search. What do you inspect before changing models?
Read the plan and tool trace. Compare tool descriptions for overlapping scope. Define total par as a structured metric and add a routing test that expects Analyst. Verify that the tool is actually accessible.
#
Who is allowed to see an AI answer?
Trace permissions independently for the model, the retrieval service and the indexed content.
Start with three questions. Can this identity invoke the function or service? Which models may it call? Which content can it receive? Feature privileges, account model policies and object access address different parts of that chain. An approved model does not automatically make every input appropriate.
Cortex Search queries use the service owner’s rights. A caller with access to a search service may retrieve indexed rows even without direct SELECT on the source table. Design the indexed source and service boundaries for the intended audience. Avoid relying on an optional client-side filter as the only separation.
Test a confidential note
One source contains a published credit report and an internal draft. A general research role must see only the published report. Build a service over an approved subset and restrict access to any service containing drafts.
General role → published service → public note~Restricted role → draft service → approved drafts~General role → draft service → access denied
Test the three paths with actual role contexts. Search by distinctive phrases from a synthetic restricted note. Inspect the returned passages as well as the final answer. A model that hides the draft in its prose can still leave sensitive content in a trace.
Layer the controls
Model policy · Evaluate the account model allowlist and applicable model roles. Check effective grants rather than assuming the default policy.
Service access · Restrict who can use the database, schema and search service. Keep administrative privileges separate from ordinary query privileges.
Observability · Prompts, retrieved context and traces may themselves contain sensitive content. Limit retention and access to what is necessary.
A prompt saying “never reveal drafts” is a behavioral instruction. It cannot replace authorization at the data and service boundaries.
A user loses SELECT on the source table but continues to find a restricted phrase in Search. Why?
Inspect the owner-rights service, its indexed source and the user’s service privileges. Remove inappropriate access or redesign the indexed subset, refresh it and repeat a negative access test.
#
How do you measure an assistant’s quality?
Use an evaluation set and execution traces to distinguish retrieval failures from unsupported generation.
Create representative questions with expected facts, acceptable sources and cases that should be refused or clarified. Include missing documents, similar issuer names, stale reports and contradictory dates. Separate examples used for tuning from those reserved for a final evaluation.
A trace groups the steps of one request. A span records a specific operation such as retrieval or generation. Inspect the input, output, time and status of each step. Snowflake AI Observability can help evaluate application behavior. A human-reviewed reference remains important when a model grades another model.
Compute precision and recall
Two passages, B and D, contain the evidence needed to answer a question. Search returns A, B and C. Calculate the two fractions before reading the result.
Expected evidence = {B, D}~Retrieved top 3 = {A, B, C}~Relevant retrieved = {B}~~Precision@3 = 1 / 3     Recall@3 = 1 / 2
One third of the returned passages are relevant. Half of the required evidence was found. If D appears at rank four, increasing k to four improves recall to 100% and precision to 50% in this example. Check whether the added context actually fixes the answer.
Do not collapse the metrics
Groundedness · Are the answer’s claims supported by the supplied evidence? A claim can be supported by a stale report and still be out of date.
Relevance · Does the response address the user’s question? A correct summary of liquidity may ignore a question about maturity.
Correctness · Compare against trusted facts or a validated calculation. Use explicit tolerances for rounding and currency units.
A single mean score can hide rare severe mistakes. Slice results by task type and track unsupported numbers, inappropriate disclosure and failures to abstain separately.
The right source states 3x. The trace shows it reached the model, but the answer says 5x. Where should you focus?
Inspect generation and competing context. Verify the citation, check for a second issuer and test a constrained extraction step. Retrieval found the relevant passage, while the claim lacks support.
#
Which model is actually cheaper?
Calculate cost per accepted answer and compare quality, latency and spend on a fixed workload.
Start by defining the unit of success. A response that requires manual correction may have low inference cost and high operational cost. For token-priced calls, account for input and output using the applicable model rates. Treat the numbers below as fictional units for learning, independent of current Snowflake pricing.
An application can also incur costs for retrieval service operation, indexing, refresh queries, storage and repeated tool calls. Include retries in total spend. Measure a representative period because a quiet hour and a month-end reporting peak can have very different utilization.
Two models, 100 requests
Model A spends 80 units and produces 50 accepted answers. Model B spends 110 units and produces 90 accepted answers. Both totals include retries. First compare spend per request, then spend per successful answer.
A per request = 80 / 100 = 0.80~B per request = 110 / 100 = 1.10~~A per accepted answer = 80 / 50 = 1.60~B per accepted answer = 110 / 90 = 1.22
B costs more per request but about 24% less per accepted answer. A quality floor of 85% also rules out A here. Before choosing B, compare tail latency, high-severity errors and whether both models are permitted for the task.
Optimize with a controlled experiment
Input · Remove repeated passages and irrelevant columns. Measure retrieval recall again so trimming does not remove critical evidence.
Output · Ask for the fields you need and cap excessive output. Check for truncated results and schema failures.
Routing · Test a cheaper model on routine tasks and escalate difficult cases. Count both calls when an escalation occurs.
A warehouse resource monitor is not a universal spending cap for every managed AI feature. Identify the billing component and use appropriate usage reporting, budgets and alerts.
A shorter prompt saves 20% of spend but accepted answers fall from 90 to 60 per 100 requests. Did efficiency improve?
Starting from 100 units, the old cost is 100 / 90 = 1.11 per accepted answer. The new cost is 80 / 60 = 1.33. The change increased cost per success and reduced quality.`
  .split('\n#\n')
  .map((v) => v.split('\n'));
