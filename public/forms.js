const drills = ai
  ? []
  : buildForms(
      coreSpecs.map(([u, p, r]) => [
        u,
        (a, b, c) => p(a + 30, b + 3, c),
        (a, b, c, v) => r(a + 30, b + 3, c, v),
      ]),
      weights,
    )
      .flat()
      .slice(0, 400);
drills.forEach((q) => (q.id = 'calc' + q.id));
const prompts =
  `The parser and login succeed, but workers are busy|Which resource persists after every cluster stops?|Which component sends a JDBC statement?|Which layer can rule out impossible ranges while planning?|Which component executes a memory-heavy hash join?
A shell script needs to deploy versioned objects|Where can an analyst view the visual profile in a browser?|A scientist mixes runnable cells and explanations|A local editor needs native Snowflake integration|An unattended terminal needs a connection profile
Where does a worksheet override expire on disconnect?|Where does a named file format reside?|Which object immediately groups schemas?|At what level is a warehouse created?|Which scope holds the active role?
Which adjustment can reduce a large sort’s spill risk?|How can a second cluster handle arrivals during overload?|What ends billing for an unused running cluster after a timeout?|Which strategy gives ETL and BI different credit policies?|Which strategy adds per-query resources?
Which table disappears when its creating connection closes?|Which rebuildable object stays across sessions but skips Fail-safe?|Which native type supports extended retention on eligible editions?|Which type uses an open metadata format for other engines?|Which object can shadow a same-named table only in one session?
Which interface defers computation until an action?|Which capability labels texts through SQL?|Which app layer renders issuer selectors?|Where should a team organize trained model versions?|Which framework can push Python DataFrame filters to the warehouse?
What restricts office IP origins?|What mechanism verifies signed requests against registered public keys?|Where should inherited privileges be investigated?|Which option delegates sign-in to a corporate identity provider?|What prevents sign-in from disallowed network locations?
Which policy prevents counting unassigned portfolio rows?|Which policy preserves rows while replacing a field?|Which metadata associates a business owner with a column?|Which feature shows downstream impact?|Which policy restricts a desk’s record set?
Which control can stop an assigned warehouse?|Where can serverless spending be forecast?|Which history reconciles hourly compute totals?|Where is individual statement queuing recorded?|What can trigger warehouse suspension on credit use?
Where can PUT place local data files?|Which object maps a cloud bucket path?|What specifies a custom escape character?|What writes query output into files?|Which stage stores files under Snowflake management?
Which service processes bucket notifications?|Which path accepts direct row events?|What tracks a consumption offset?|What schedules a stored procedure?|Which service uses managed file-loading compute?
Which component accepts a JDBC connection string?|What supplies a Python cursor?|What delegates bucket permissions?|What supports a Git HTTPS trust configuration?|Which driver belongs to a Java process?
Many partitions survive a narrow date condition|Matching duplicate keys multiplies row pairs|Statements wait behind other running work|A sort exceeds memory and writes externally|Overlapping ranges make a narrow lookup scan nearly everything
What guides partition organization?|Which feature builds a path for selective lookups?|What persists a supported aggregate?|Which service offloads eligible large scans?|Which mechanism can reduce recurring date overlap?
What can bypass execution altogether for identical eligible SQL?|What is lost when warehouse compute suspends?|Which information contains partition ranges?|What parameter disables persisted result reuse?|What can return the previous answer after suspension?
Which operation turns arrays into children?|Which clause collapses many rows by key?|Which function reads a preceding observation?|Which clause filters a window ranking?|What table function emits an index for array elements?
Which operation can inspect a prior state without writing?|What restores a recently removed table?|What gives an independent branch without an initial full copy?|Which process requires Snowflake intervention after retention?|How do you read a snapshot immediately preceding bad DML?
What gives a named partner same-region access without discovery?|What offers provider-funded compute for a consumer without an account?|What adds Marketplace discovery?|What supports restricted joint analysis?|What directly exposes approved objects to a named account?`
    .split('\n')
    .map((x) => x.split('|'));
const forms = ai
  ? []
  : buildForms(coreSpecs, weights).map((qs, f) => {
      let seen = {};
      return qs.map((q, j) => {
        let u = units[q.u],
          k = seen[u.i] || 0;
        seen[u.i] = k + 1;
        if (k !== 0) return q;
        return {
          ...q,
          terms: u.terms,
          text: prompts[u.i][f],
          key: [
            u.i === 0
              ? [1, 2, 3, 0, 1][f]
              : u.i === 1
                ? [1, 0, 3, 2, 1][f]
                : u.i === 2
                  ? [3, 2, 1, 0, 3][f]
                  : f % 4,
          ],
          reason: 'Use the responsibility of each component to eliminate alternatives.',
        };
      });
    });
if (ai) {
  const aiTests =
    `A prompt returns a plausible but inconsistent portfolio total. Which step should move to SQL?|The report needs only its maturity and currency fields.|A board requests a short synthesized briefing.|Each row needs exactly one desk label.
A note must become a Spanish version of the original.|An underwriting summary needs a custom narrative.|Retrieve two terms as separate fields.|Choose the most appropriate risk bucket.
A control must flag an impossible reporting date.|Every passage needs to link back to the source.|Headings must remain associated with columns.|A scanned image must become machine-readable.
A replacement model invalidates old vector coordinates.|Limit a search to one approved issuer before ranking.|Compare two vectors without sensitivity to their lengths.|Represent the title numerically for semantic matching.
A required source is absent from the context. What is the safe response?|The correct clause is in the candidate list but too low.|Locate matching passages before drafting.|Break a 300-page report into sections.
Which setting controls the number of candidate hits?|What determines the desired index freshness?|Find language similar to “solvency” without an exact word match.|Match an unusual instrument code literally.
What artifact supplies a known-good SQL example?|How should the issuer key join two logical tables?|Define a business calculation for net exposure.|Which semantic attribute groups data by sector?
Coordinate a handoff from research to risk specialists.|Find the sentence describing a negative outlook.|Calculate the largest exposure from position rows.|Decide which tool should be invoked next.
Start over with another reporting period after a follow-up.|An analyst must open the cited clause before relying on it.|Two legal entities share a ticker. What comes first?|Which work surface supports business conversations?
What protects sensitive fields in logged spans?|What stops drafts from entering a published service at all?|What restricts invocation of the retrieval service?|What controls which LLMs a role can invoke?
Measure time between request and answer.|The model states 8x but its source says 3x. Which quality property failed?|Only one of four expected sources was found. Which metric equals 25%?|Only two of ten returned records are relevant. Which metric equals 20%?
What metric includes retry spend and excludes rejected answers from its denominator?|Send difficult cases to a larger model only when needed.|Avoid unnecessarily long completions.|Remove duplicated context before inference.`.split(
      '\n',
    );
  forms.push(
    aiTests.flatMap((line, i) =>
      line.split('|').map((text, j) => ({
        id: 'aiMock' + i + '-' + j,
        text,
        u: i,
        key: [i === 0 ? [3, 1, 2, 0][j] : 3 - j],
        terms: units[i].terms,
      })),
    ),
  );
}
const allQuestions = [...bank, ...drills, ...forms.flat()];
function chooseMock(f) {
  if (state.exam) {
    run = state.exam;
    paintQ();
    return;
  }
  startRun(shuffle([...forms[f]]), true);
}
function studioTools() {
  return (
    '<div class="actions">' +
    B(ai ? 'Holding 360 capstone' : 'Warehouse simulator', ai ? 'holding()' : 'simRoom()') +
    (ai
      ? B('Retrieval playground', 'rag()', 'secondary')
      : B('Calculation drills', 'startRun(shuffle([...drills]).slice(0,10))', 'secondary')) +
    '</div>'
  );
}
function mockMenu() {
  return (
    cap('Independent mock forms') +
    '<h2 class=space>' +
    (ai ? '48 questions · 55 min' : '100 questions · 115 min') +
    '</h2>' +
    para(
      ai
        ? 'One separate practice assessment. Timing is for this studio only.'
        : 'Five forms use shared calculation templates with different inputs. Each includes conceptual and multi-select items alongside numerical exercises. Mock questions are withheld from daily practice.',
    ) +
    (state.exam
      ? B('Resume mock', 'chooseMock(0)')
      : arr(forms, (x, f) =>
          B('Start form ' + 'ABCDE'[f], 'chooseMock(' + f + ')', 'secondary wide space'),
        )) +
    para('Scores are for practice only.')
  );
}
if (!ai) {
  const pairs = `Validate access / execute a join / persist table blocks / fetch rows
Browser worksheets / shell deployment / editor integration / executable narrative
Account-level roles / schema namespace / table namespace / connection state
Single-query memory / parallel user demand / idle shutdown / team separation
Session scratch / cross-session rebuildable staging / durable recovery / open format
DataFrame plans / SQL text inference / interactive app / model versions
IP filtering / private-key proof / inherited access / identity-provider login
Desk-level filtering / redacted values / classification metadata / downstream impact
Warehouse cutoff / spend forecast / metered usage / statement history
Managed files / bucket reference / header rules / bulk export
File notifications / direct records / change offset / scheduled execution
Java connection / Python cursor / cloud storage trust / external function gateway
Unselective range metadata / duplicate key multiplication / capacity wait / disk-backed intermediates
Range organization / point lookup acceleration / maintained aggregate / eligible scan offload
Reusable final answer / warm local blocks / partition statistics / result reuse switch
Expand child arrays / consolidate totals / previous observation / window filtering
Historical read / object restoration / writable branch / last-resort recovery
Named account grant / provider-hosted reader / catalog distribution / restricted joint analysis`
    .split('\n')
    .map((x) => x.split(' / '));
  forms.forEach((form, f) => {
    let taken = new Set();
    for (let q of form) {
      if (!q.text.match(/\d/) || taken.has(q.u)) continue;
      let u = units[q.u],
        pair = [
          [0, 1],
          [1, 2],
          [2, 3],
          [0, 3],
          [0, 2],
        ][(q.u + f) % 5];
      q.text =
        'A design review identifies two requirements. Select both matching capabilities. ' +
        pair.map((i) => pairs[u.i][i]).join(' and ') +
        '.';
      q.terms = u.terms;
      q.key = pair;
      q.reason = 'Map the two requirements separately. ' + pair.map((i) => u.terms[i][1]).join(' ');
      taken.add(q.u);
    }
  });
}
