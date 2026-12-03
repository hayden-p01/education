import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import '../fall.css'

export default function F01ProblemAndMetrics() {
  return (
    <div className="fall">
      <Refresher>
        <p>
          This chapter uses the <Link to="/course/00-the-map#the-task-ladder">task ladder</Link> of module 00 to place fall detection as event detection, the precision and recall of <Link to="/course/05-2-measuring-and-counting#measuring-detectors-precision-recall-map">lesson 05.2</Link> (here moved from boxes to events), and the pinhole projection of <Link to="/course/01-1-the-camera-model#intrinsics-k">lesson 01.1</Link> for camera placement. It is the first chapter of the fall case study, so nothing earlier in the study is needed.
        </p>
      </Refresher>
      <p>
        This case study follows one project from definition to deployment: a camera in a room that raises an alert when a person falls and does not get up. Every chapter is written as a design document. It states the decision, shows the numbers behind it, names the failure modes and says what to measure. All data in the examples and widgets is synthetic and the numbers are illustrative, so use them to learn the method, not as expected results for your system.
      </p>

      <H3>What counts as a fall</H3>
      <p>
        Before any model, write down what a fall is, because the label defines everything else you build. A workable operational definition is: <strong>an unintended transition of the body from a standing, sitting or walking posture to the floor or another low surface</strong>. Each annotated event carries three times: <em><Term id="event-onset-impact-rest">onset</Term></em> (balance is lost), <em>impact</em> (the body reaches the surface) and <em>rest</em> (the body stops moving). The fall is the interval from onset to rest. In the synthetic generator used in this chapter a fast fall takes 0.35 to 0.8 s from onset to rest, and a slow slide takes 0.9 to 1.5 s.
      </p>
      <Fig
        caption={
          <>
            <strong>One annotated fall.</strong> The fall itself is short. The alert-worthy signal is what follows: the person stays down. The match window used in the metrics below starts slightly before onset and extends well past rest, so a system that waits to confirm inactivity can still be counted as a hit. Not to scale.
          </>
        }
      >
        <svg viewBox="0 0 640 230" role="img" aria-label="Schematic of hip height over time for one fall: standing, a fast drop between onset and impact, then low and still until a caregiver arrives. Brackets mark the annotated fall interval, the long lie, and the alert match window.">
          <rect className="s-panel" x={40} y={34} width={580} height={120} rx={4} />
          <path className="s-lineacc" d="M40,66 L170,66 Q205,66 232,134 L400,134 L400,134 L610,134" />
          <line className="s-grid s-dash" x1={170} y1={20} x2={170} y2={190} />
          <line className="s-grid s-dash" x1={232} y1={20} x2={232} y2={190} />
          <line className="s-grid s-dash" x1={290} y1={20} x2={290} y2={190} />
          <text className="t t-s mid" x={170} y={14}>onset</text>
          <text className="t t-s mid" x={232} y={14}>impact</text>
          <text className="t t-s mid" x={290} y={14}>rest</text>
          <text className="t t-s" x={46} y={52}>standing / walking</text>
          <text className="t t-s" x={330} y={126}>on the floor, still</text>
          <text className="t t-s" x={46} y={166}>hip height</text>
          <line className="s-line" x1={170} y1={170} x2={290} y2={170} />
          <text className="t t-s" x={176} y={184}>fall (annotated)</text>
          <line className="s-lineheat" x1={290} y1={196} x2={610} y2={196} />
          <text className="t t-s t-heat" x={296} y={212}>the long lie: this is what needs help</text>
          <line className="s-line s-dash" x1={140} y1={222} x2={450} y2={222} />
          <text className="t t-s" x={456} y={226}>match window</text>
        </svg>
      </Fig>
      <p>Write the borderline cases into the labeling guide on day one. Typical decisions, to be made with the care team and not by the ML team alone:</p>
      <Table label="Borderline cases and a default decision">
        <thead>
          <tr><th>Case</th><th>Default label</th><th>Why</th></tr>
        </thead>
        <tbody>
          <tr><td>Sitting down hard onto a sofa</td><td>Not a fall</td><td>Controlled, ends in a supported posture. It is also the most common false alarm.</td></tr>
          <tr><td>Slipping to the knees, then standing</td><td>Fall, sub-label "knees"</td><td>A fast descent with possible injury. Keep the sub-label so you can report it separately.</td></tr>
          <tr><td>Falling out of bed</td><td>Fall, sub-label "bed"</td><td>The destination is the floor. The source is a zone where lying is normal, so rules differ.</td></tr>
          <tr><td>Lowering oneself to the floor on purpose</td><td>Not a fall</td><td>Intentional. Only the lack of a fast descent tells it apart.</td></tr>
          <tr><td>Fall followed by getting up unaided</td><td>Fall, sub-label "recovered"</td><td>Still a fall for statistics. Whether it should alert is a product decision.</td></tr>
        </tbody>
      </Table>
      <p>
        Fall type matters because each type has a different signature. A forward fall shows a fast hip drop with the torso rotating toward the camera. A sideways fall rotates the torso in the image plane. A slow slide down a wall has a small peak velocity, so a rule tuned on fast falls misses it. A fall from a chair starts from a hip height of about 0.3 body heights instead of 0.55, so a drop of the same size looks smaller. A tool tuned on one type and reported as "fall detection" overstates its coverage.
      </p>
      <Note>
        <p>Separate the fall from the long lie. The fall is a short event, and many people get up from it. The person staying down and still afterwards is what needs a caregiver. Your system can alert on the fall, on the long lie, or on both, and <Link to="/deep/fall/04-false-alarms">chapter 04</Link> shows how this choice trades alert delay against false alarms.</p>
      </Note>
      <p>
        In the vocabulary of <Link to="/course/00-the-map">module 00</Link> this is <em><Term id="event-level-metrics">event detection in video</Term></em>, not per-frame classification. The output is a list of time stamps. Training may use window labels, but evaluation must be on events, which is the next section.
      </p>

      <H3>Event-level versus frame-level metrics</H3>
      <p>
        Take one camera-day at 20 fps: 1,728,000 frames. Suppose it contains three falls that each last 2 s, so 120 frames. A model that predicts "no fall" for every frame scores <M>{String.raw`1 - 120/1{,}728{,}000 = 0.99993`}</M> frame accuracy and has caught nothing. Frame accuracy rewards the base rate. Precision per frame is also a poor guide, because one fall produces many positive frames and one alert is what a person receives.
      </p>
      <p>Report these three numbers instead, all computed on events:</p>
      <ul>
        <li><strong><Term id="sensitivity">Sensitivity</Term></strong> (event recall): the fraction of labelled falls that produced a matching alert.</li>
        <li><strong><Term id="false-alarms-per-camera-day">False alarms per camera-day</Term></strong> (or per camera-hour): alerts that matched no fall, divided by the monitored time.</li>
        <li><strong><Term id="time-to-alert">Time to alert</Term></strong>: alert time minus fall onset, reported as a median and a high percentile.</li>
      </ul>
      <Math>{String.raw`\text{false alarms per day} = \frac{\#\{\text{alerts not matched to a fall}\}}{\text{monitored days}}`}</Math>
      <p>
        Precision is a secondary number because it depends on how many falls the days happened to contain. Two homes with the same system can show 50% and 5% precision just because one had a fall that week. False alarms per day is a rate you can budget for, and it does not depend on how many falls occurred.
      </p>
      <GoesWrong
        title="Frame-level accuracy reported instead of event metrics"
        symptom={<>The report says 99.9% accuracy, yet in the pilot the carers get 30 alerts a day, or a fall at 3 a.m. is never flagged.</>}
        cause={<>Falls are a tiny share of frames, so accuracy (and a per-frame F1 on easy clips) mostly measures the base rate. A long fall also counts many frames while a single alert is all a person receives, so frame scores neither count events nor measure alert rate or delay.</>}
        fix={<>Evaluate on events: one-to-one matching, then report sensitivity with its confidence interval and the number of falls, false alarms per camera-day, and median and 95th percentile time to alert. Keep frame metrics only for debugging the classifier.</>}
      />
      <p>
        The matching rules make the metric precise. An alert matches a fall if it lands in the window from onset minus a small <em>pre</em> margin (2 s here) to onset plus a long <em>post</em> margin (60 s here, long enough to cover an inactivity check). Matching is one to one: each fall takes the earliest unused alert in its window, and each alert serves at most one fall. Repeated alerts for one event are merged first with a <em><Term id="refractory-period">refractory</Term></em> period, so a system that fires three times for one fall is not scored as one hit and two false alarms.
      </p>
      <Fig
        wide
        caption={
          <>
            <strong>Matching alerts to events.</strong> Alerts inside a fall's window count as one hit. A second alert shortly after is merged by the refractory period, and an alert outside every window is a false alarm. The third fall has no alert in its window, so it is a miss.
          </>
        }
      >
        <svg viewBox="0 0 640 170" role="img" aria-label="Timeline with three labelled fall events as accent bars. Alerts are markers: one inside the first window is a hit, a second right after it is merged, one between falls is a false alarm, one inside the second window is a hit, and the third fall has no alert and is a miss.">
          <line className="s-line" x1={30} y1={110} x2={620} y2={110} />
          {[[80, 150], [260, 330], [450, 520]].map(([a, b], i) => (
            <g key={i}>
              <rect className="s-pend" x={a} y={30} width={b - a} height={110} rx={4} />
              <rect className="s-acc" x={a + 20} y={100} width={22} height={20} rx={3} />
              <text className="t t-s" x={a} y={24}>fall {i + 1} window</text>
            </g>
          ))}
          <circle className="s-okf" cx={118} cy={60} r={6} />
          <text className="t t-s" x={106} y={80}>hit</text>
          <circle className="s-mute" cx={134} cy={60} r={6} />
          <text className="t t-s" x={120} y={150}>merged</text>
          <circle className="s-heatf" cx={205} cy={60} r={6} />
          <text className="t t-s t-heat" x={186} y={80}>false alarm</text>
          <circle className="s-okf" cx={298} cy={60} r={6} />
          <text className="t t-s" x={286} y={80}>hit</text>
          <circle className="s-heatf" cx={400} cy={60} r={6} />
          <text className="t t-s t-heat" x={381} y={80}>false alarm</text>
          <text className="t t-s t-heat" x={474} y={80}>miss</text>
          <text className="t t-s" x={30} y={160}>time</text>
        </svg>
      </Fig>
      <p>The next code block implements merging, matching, a Wilson interval for sensitivity and an exact Poisson interval for the false-alarm rate. It simulates 14 camera-days with 9 real falls.</p>
      <Code lang="python" file="event_metrics.py">{String.raw`
import numpy as np
from scipy.stats import chi2

def merge_repeats(alerts, refractory=60.0):
    """Keep the first alert of any cluster closer than \`refractory\` seconds to the previous kept alert."""
    kept = []
    for a in np.sort(np.asarray(alerts, float)):
        if not kept or a - kept[-1] >= refractory:
            kept.append(a)
    return np.array(kept)

def match_events(gt, alerts, pre=2.0, post=60.0):
    """One-to-one event matching.
    gt: fall onset times (s), alerts: alert times (s).
    An alert matches a fall if onset - pre <= alert <= onset + post.
    Each fall takes the earliest unused alert in its window; unmatched alerts are false alarms."""
    gt = np.sort(np.asarray(gt, float))
    alerts = np.sort(np.asarray(alerts, float))
    used = np.zeros(len(alerts), bool)
    matches = []
    for gi, g in enumerate(gt):
        for j, a in enumerate(alerts):
            if not used[j] and g - pre <= a <= g + post:
                used[j] = True
                matches.append((gi, j))
                break
    return matches, np.flatnonzero(~used)

def wilson(k, n, z=1.96):
    """95% Wilson interval for a proportion k/n."""
    if n == 0:
        return (0.0, 1.0)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (c - h, c + h)

def poisson_ci(k, days, conf=0.95):
    """Exact (Garwood) interval for an event rate per day, given k events in \`days\` days."""
    a = 1 - conf
    lo = 0.0 if k == 0 else chi2.ppf(a / 2, 2 * k) / 2
    hi = chi2.ppf(1 - a / 2, 2 * k + 2) / 2
    return lo / days, hi / days

def evaluate(gt, alerts, days, pre=2.0, post=60.0, refractory=60.0):
    alerts = merge_repeats(alerts, refractory)
    matches, fa_idx = match_events(gt, alerts, pre, post)
    delays = [alerts[j] - np.sort(gt)[gi] for gi, j in matches]
    k, n = len(matches), len(gt)
    return dict(sensitivity=k / n, ci=wilson(k, n), fa_per_day=len(fa_idx) / days,
                fa_ci=poisson_ci(len(fa_idx), days), median_delay=float(np.median(delays)) if delays else None)

rng = np.random.default_rng(0)
days = 14
day = 86400.0
gt = np.sort(rng.uniform(0, days * day, 9))                      # 9 real falls in 14 camera-days
hit = rng.random(len(gt)) < 0.89                                  # the system catches about 89 percent
alerts = list(gt[hit] + rng.uniform(8, 40, hit.sum()))           # alert 8 to 40 s after onset
alerts += list(gt[hit] + rng.uniform(8, 40, hit.sum()) + 20)     # a duplicate alert 20 s later: merged by refractory
alerts += list(rng.uniform(0, days * day, rng.poisson(1.4 * days)))  # unrelated false alarms
r = evaluate(gt, alerts, days)
print(f"sensitivity {r['sensitivity']:.2f}  95% CI ({r['ci'][0]:.2f}, {r['ci'][1]:.2f})  [{len(gt)} falls]")
print(f"false alarms/day {r['fa_per_day']:.2f}  95% CI ({r['fa_ci'][0]:.2f}, {r['fa_ci'][1]:.2f})  median delay {r['median_delay']:.0f} s")

# Why frame accuracy misleads: one day of 20 fps video with 3 falls of 2 s each
frames, fall_frames = int(day * 20), 3 * 2 * 20
print(f"always-'no fall' frame accuracy: {1 - fall_frames / frames:.5f}  (event sensitivity 0)")
# Rule of three: zero false alarms in D days bounds the rate below 3/D with 95% confidence
print("days of zero-alarm footage to claim < 1/week:", int(np.ceil(3 / (1 / 7))))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>merge_repeats</code> keeps the first alert of any cluster closer than the refractory time. Do this before matching, otherwise a double alert shows up as a false alarm.</Walk.Step>
        <Walk.Step><code>match_events</code> loops over falls in time order and gives each the earliest unused alert in <M>{String.raw`[t_\text{onset} - 2,\; t_\text{onset} + 60]`}</M>. Everything left over is a false alarm. A simple greedy rule is enough here because windows rarely overlap.</Walk.Step>
        <Walk.Step><code>wilson</code> gives the interval for a proportion. With 8 of 9 falls detected the point estimate is 0.89, but the interval is roughly 0.56 to 0.98. Nine falls cannot separate a 60% system from a 98% system.</Walk.Step>
        <Walk.Step><code>poisson_ci</code> bounds the false-alarm rate. 20 unmatched alerts in 14 days is 1.43 per day with an interval of about 0.87 to 2.21, which is wide enough to decide whether you meet a budget of 1.</Walk.Step>
        <Walk.Step>The last lines print the always-negative frame accuracy and the rule of three: if you see zero false alarms in <M>D</M> days, the rate is below <M>3/D</M> per day with 95% confidence. To claim fewer than one per week you need <M>3 / (1/7) = 21</M> days.</Walk.Step>
      </Walk>
      <Note kind="warn">
        <p>Report confidence intervals on sensitivity always. With 9 falls a single miss moves the estimate by 11 points. If you read a fall-detection result with no interval and no count of events, treat the number as anecdote.</p>
      </Note>

      <H3>The cost of an error</H3>
      <p>
        The two errors cost different things. A missed fall risks a long lie and harm. A false alarm costs caregiver minutes, then trust, and eventually leads to people muting the system, which converts every later fall into a miss. You cannot optimize what you have not priced, so put rough numbers on both with the care team.
      </p>
      <p>
        Here is the arithmetic for a remote monitoring centre, with assumed numbers. A centre serves 500 homes. If each home produces 1 false alarm per day and an operator needs 5 minutes to check each one, that is 500 alerts and 2,500 minutes, about 42 operator-hours per day. At 0.1 false alarms per home per day it is 50 alerts and about 4 hours. The same sensitivity at ten times fewer false alarms is the difference between a staffed floor and a part-time job.
      </p>
      <Math>{String.raw`C_\text{day} = c_\text{fa}\,\text{FA}_\text{day} + c_\text{miss}\,\lambda\,(1-s)`}</Math>
      <p>
        Here <M>{String.raw`c_\text{fa}`}</M> is the cost of one false alarm, <M>{String.raw`c_\text{miss}`}</M> the cost of one missed fall, <M>{String.raw`\lambda`}</M> the fall rate per person-day and <M>s</M> the sensitivity. Take <M>{String.raw`c_\text{fa} = 1`}</M> (5 minutes), <M>{String.raw`\lambda = 1/365`}</M> and <M>{String.raw`c_\text{miss} = 2000`}</M>. At <M>s = 0.9</M> the miss term is <M>{String.raw`2000 \times 0.00274 \times 0.1 = 0.55`}</M> per day. One false alarm per day already costs 1.0, so the cost model says false alarms dominate. But the weight on a miss is an ethical decision as much as an economic one, so do not minimize this sum. Use it to see the shape of the tradeoff, then state the requirement as constraints.
      </p>
      <Note>
        <p>Write the target as two constraints and design backwards from them: for example "sensitivity of at least 90% on a stream of realistic falls, with at most 0.2 false alarms per home per day and a median time to alert under 30 s". <Link to="/deep/fall/04-false-alarms">Chapter 04</Link> turns this into an operating point.</p>
      </Note>
      <Table label="How deployments weigh the two errors">
        <thead>
          <tr><th>Deployment</th><th>Who reacts</th><th>Weighs more</th><th>Typical design</th></tr>
        </thead>
        <tbody>
          <tr><td>Live-in carer</td><td>The carer, in seconds</td><td>Misses and delay are cheap to fix by looking, false alarms are tolerable</td><td>Low threshold, local prompt only</td></tr>
          <tr><td>Remote monitoring centre</td><td>An operator, per alert</td><td>False alarms cost operator time</td><td>Confirmation, escalation stages</td></tr>
          <tr><td>Family notification</td><td>A relative on a phone</td><td>Trust: repeated false alarms get muted</td><td>Few alerts, a summary instead of a ping</td></tr>
        </tbody>
      </Table>

      <H3>Datasets and the staged-fall problem</H3>
      <p>
        Public fall datasets such as UR Fall Detection, Le2i and UP-Fall are the usual starting point. They are collected from volunteers performing falls in controlled setups, typically onto mats, from a handful of viewpoints and in a few rooms. They are good for getting a pipeline running and for comparing methods under identical conditions. Check the current dataset pages for sizes, sensors and licenses before you plan around them, since this chapter does not quote them.
      </p>
      <p><Term id="staged-fall-problem">Staged</Term> data overstates performance in two separate ways, and the second is the larger one:</p>
      <Table label="Why staged falls overstate performance">
        <thead>
          <tr><th>What staged data lacks</th><th>Effect on your numbers</th></tr>
        </thead>
        <tbody>
          <tr><td>Real falls: slow, partial, onto furniture, partly occluded, by frail people with different gait</td><td>Sensitivity is overstated. Rules and models tuned on fast, clean falls miss the real ones.</td></tr>
          <tr><td>Days of ordinary life: sitting, bending, exercise, pets, TV, laundry, someone asleep on a sofa</td><td>False alarms per day cannot be measured at all from short clips. Clips contain mostly the event of interest.</td></tr>
          <tr><td>Few subjects, similar rooms, similar camera angles</td><td>Random splits leak identity and room, so held-out accuracy is optimistic.</td></tr>
        </tbody>
      </Table>
      <GoesWrong
        title="Trained on staged falls onto mats, failing on real slow falls"
        symptom={<>Sensitivity looks near perfect on the public test split and is far lower in a home: the system fires on a fast, upright collapse but stays silent when a resident slides down a wall or sinks onto a chair.</>}
        cause={<>Volunteers fall quickly onto mats, and the same subjects and rooms appear in training and test. The model learns "fast hip drop onto a mat" and the room, not "unintended fall".</>}
        fix={<>Add slow falls, falls onto furniture and older actors. Split by subject and room. Report the staged result and a real-footage result separately, and test on a hard-negative stream.</>}
      />
      <p>
        The working practice is to use public sets for development and to build two additional assets: a <em><Term id="hard-negative-stream">hard-negative stream</Term></em> of hours of daily life in target-like rooms, and where you can obtain them with consent, real falls. Report the staged-clip result and the real-stream result in separate rows and never average them. Split by subject and by room, not by clip, so no person or room appears in both training and test sets.
      </p>

      <H3>Camera placement</H3>
      <p>
        Placement is a perception decision. A model cannot recover keypoints that are not in the image. A corner mount at 2.2 to 2.6 m, pitched down by about 20 to 35 degrees, covers most of a room and keeps the full body visible from several metres. A low mount near furniture height is cheap to install but loses the legs behind chairs and the lying person behind the sofa. Use the projection from <Link to="/course/01-1-the-camera-model#the-pinhole-model">lesson 01.1</Link> to turn this into numbers.
      </p>
      <p>
        Suppose a 1920 px wide sensor with a 90 degree horizontal field of view. Then <M>{String.raw`f_x = W / (2\tan(\text{FOV}/2)) = 960`}</M> px. A 1.7 m person at distance <M>Z</M> appears <M>{String.raw`960 \times 1.7 / Z`}</M> px tall: 408 px at 4 m, 326 px at 5 m and 204 px at 8 m. If the pose model's keypoint error is about 3 px regardless of distance, the relative error is 0.7% of body height at 4 m and 1.5% at 8 m. Because a fall detector differentiates the hip height, that doubled jitter leads straight to false velocity. Set a minimum pixel height for a standing person (for example 150 px) and compute the maximum distance, here <M>{String.raw`960 \times 1.7 / 150 \approx 10.9`}</M> m, then plan one camera per area that fits inside it.
      </p>
      <Fig
        caption={
          <>
            <strong>Side view of one room.</strong> The camera is high in a corner. A person lying behind the sofa is invisible, so the coverage plan marks that strip as a blind spot to be covered by a second view or accepted explicitly.
          </>
        }
      >
        <svg viewBox="0 0 640 240" role="img" aria-label="Side view of a room: a camera high on the left wall looks down across the room. A sofa in the middle blocks the view of a strip of floor behind it, shown as a blind spot. A standing person and a person lying in front of the sofa are both in view.">
          <rect className="s-panel" x={30} y={20} width={580} height={190} rx={4} />
          <line className="s-line" x1={30} y1={210} x2={610} y2={210} />
          <rect className="s-box" x={40} y={52} width={26} height={14} rx={2} />
          <text className="t t-s" x={72} y={64}>camera, 2.4 m</text>
          <path className="s-pend" d="M66,62 L610,210 L330,210 Z" />
          <rect className="s-mute" x={330} y={170} width={110} height={40} rx={4} />
          <rect className="s-mute" x={420} y={140} width={20} height={70} rx={4} />
          <text className="t t-s" x={350} y={196}>sofa</text>
          <path className="s-heat" style={{ fillOpacity: 0.35 }} d="M440,170 L610,210 L440,210 Z" />
          <text className="t t-s t-heat" x={470} y={204}>blind spot</text>
          <circle className="s-box" cx={220} cy={118} r={8} />
          <line className="s-line" x1={220} y1={126} x2={220} y2={174} />
          <line className="s-line" x1={220} y1={174} x2={210} y2={210} />
          <line className="s-line" x1={220} y1={174} x2={232} y2={210} />
          <text className="t t-s" x={170} y={100}>standing, 1.7 m</text>
          <line className="s-lineacc" x1={256} y1={204} x2={316} y2={204} />
          <circle className="s-box" cx={248} cy={204} r={6} />
          <text className="t t-s" x={252} y={190}>lying</text>
        </svg>
      </Fig>
      <p>
        A per-room plan then lists blind spots, bathrooms and bedrooms (where the privacy rules of <Link to="/deep/fall/05-privacy-and-edge">chapter 05</Link> usually mean a different sensor), doors and stairs, and night operation. Wide-angle and fisheye lenses cover more floor but bend straight lines and enlarge people at the edges, so a pose model trained on rectilinear images should see an undistorted or well-calibrated view. Visible light fails at night, so plan for an infrared-capable camera or a different sensor from the start.
      </p>
      <p>Finish with a per-room acceptance test: a volunteer walks a fixed path, sits, lies on the sofa and lies on the floor at marked spots, and you check that the pose track has at least, say, 14 of 17 confident keypoints at each. Record the result in the installation record.</p>
      <Note kind="key" label="In practice">
        <ul>
          <li>Write the fall definition and the borderline-case table before collecting data. The label defines the product.</li>
          <li>State requirements as constraints: a sensitivity floor with an interval, a false-alarm ceiling per camera-day and a time-to-alert target.</li>
          <li>Treat public staged datasets as development data. Measure false alarms on days of real footage and split by subject and room.</li>
          <li>Plan camera height, distance and blind spots with the pinhole numbers before installing.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Igual, Medrano and Plaza (2013), Challenges, issues and trends in fall detection systems', href: 'https://biomedical-engineering-online.biomedcentral.com/articles/10.1186/1475-925X-12-66', why: 'A survey that covers the gap between simulated and real falls and why evaluation protocols differ.' },
          { title: 'Hanley and Lippman-Hand (1983), If nothing goes wrong, is everything all right?', href: 'https://doi.org/10.1001/jama.1983.03330370053031', why: 'The source of the rule of three used for zero-alarm footage.' },
        ]}
      />

      <Checks>
        <Check q="A model scores 99 percent frame accuracy. Why is that number nearly meaningless for fall detection, and what do you report instead?">
          <p>Falls occupy a tiny fraction of frames. In the example day, three 2 s falls are 120 of 1,728,000 frames, so predicting "no fall" everywhere scores 99.993%. Frame accuracy mostly measures the base rate. Report event-level sensitivity with a confidence interval and the number of falls, false alarms per camera-day with an interval, and median and 95th percentile time to alert, all from one-to-one event matching.</p>
        </Check>
        <Check q="Public datasets use staged falls. Name two ways the real-world false-alarm rate will differ from what the dataset suggests.">
          <p>First, staged clips do not contain days of ordinary activity, so the rate of confusable events (sitting down, bending, exercise, a sleeper on a sofa, pets) is simply not measured, and real rates are usually much higher. Second, the rooms, camera angles and subjects are few and repeated, so models memorize backgrounds and clothing, and in a new home furniture and lighting produce new confusions. A third reason is that staged people are young and agile, so their motion statistics differ from the motion of the residents you serve.</p>
        </Check>
        <Check q="Given a target of one false alarm per home per week, how many monitored days do you need to estimate your rate with useful precision?">
          <p>To show the rate is below 1/7 per day with 95% confidence after seeing zero false alarms you need 21 days (rule of three). To estimate the rate itself with a relative half-width of about 30%, the Poisson interval is roughly <M>{String.raw`1.96/\sqrt{k}`}</M> for <M>k</M> events, so you need about <M>k \approx 43</M> false alarms. At 1 per week that is about 300 camera-days, for example 50 homes for 6 days each. This is why you pool many homes and why shadow mode (<Link to="/deep/fall/04-false-alarms">chapter 04</Link>) matters.</p>
        </Check>
        <Check q="An annotator labels a person sitting down quickly onto a sofa as a fall. What happens to your system?">
          <p>The model learns that the fast hip drop onto a supported surface is positive, so sitting becomes the main false-alarm source, and it pushes the threshold up until real falls are also missed. Keep the definition consistent and document borderline cases so that the sofa-lying class is a labelled hard negative, not an ambiguous positive.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>In <code>event_metrics.py</code>, change the number of simulated falls from 9 to 90 and the detection probability to 0.89. Watch the Wilson interval shrink from about 0.56 to 0.98 to roughly 0.81 to 0.94.</li>
        <li>Set the refractory period to 0 and see how the duplicate alerts turn into extra false alarms.</li>
        <li>Move <code>post</code> from 60 s to 15 s and note how many alerts fall outside the window. This is how a system that waits for inactivity can look bad under a strict window.</li>
        <li>Recompute the camera table for a 120 degree field of view, where <M>{String.raw`f_x = 1920/(2\tan 60^\circ) \approx 554`}</M> px, and find the largest distance with a 150 px standing person.</li>
      </TryIt>
    </div>
  )
}
