import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { AlarmTradeoff } from '../widgets/AlarmTradeoff'
import '../fall.css'

const BARS = [0.12, 0.35, 0.72, 0.41, 0.83, 0.9, 0.78, 0.3, 0.1, 0.08]
const THR = 0.6

export default function F04FalseAlarms() {
  return (
    <div className="fall">
      <Refresher>
        <p>
          This chapter turns the scores of <Link to="/deep/fall/03-temporal-classifier#windows-strides-and-latency">chapter 03</Link> into alerts, using the false-alarm budget set in <Link to="/deep/fall/01-problem-and-metrics#the-cost-of-an-error">chapter 01</Link> and the thresholds and precision-recall curves of <Link to="/course/05-2-measuring-and-counting#measuring-detectors-precision-recall-map">lesson 05.2</Link>.
        </p>
      </Refresher>
      <p>
        A fall classifier outputs a score. A product outputs an alert. This chapter covers the gap: choosing an <Term id="operating-point">operating point</Term> against a budget, turning noisy scores into one decision per event, confirming and escalating, and measuring the false-alarm rate with enough footage to trust it. The numbers in the code and in the widget are synthetic and illustrative.
      </p>

      <H3>The operating point</H3>
      <p>
        Every threshold gives a pair: event-level sensitivity and false alarms per camera-day. Sweep the threshold and plot the pairs to get the tradeoff curve. A detection error tradeoff (DET) curve plots the miss rate against the false-alarm rate, usually with a logarithmic false-alarm axis, because the interesting range spans a factor of 100. A <Term id="precision-recall">precision-recall</Term> curve is the alternative (see thresholds and precision/recall in <Link to="/course/05-2-measuring-and-counting#measuring-detectors-precision-recall-map">lesson 05.2</Link>), but precision depends on the base rate of falls, so for planning the false-alarm rate per day is the better x-axis.
      </p>
      <p>
        Choose the point from the cost target set in <Link to="/deep/fall/01-problem-and-metrics">chapter 01</Link>: <em>the highest sensitivity at or under the false-alarm ceiling</em>. Suppose the ceiling is 1 false alarm per camera-day. In the simulated week below (14 falls and 420 non-fall episodes) the best threshold under the ceiling catches 13 of 14 falls, a sensitivity of 0.93. The 95% Wilson interval for 13 of 14 is 0.69 to 0.99. The point estimate looks like a solid result, but the lower end says you may be missing one fall in three.
      </p>
      <GoesWrong
        title="Thresholds tuned on a balanced test set"
        symptom={<>The model looks excellent offline (96.5% accuracy on a 50/50 test set) and the first home produces dozens of alerts a day.</>}
        cause={<>A 2% false-positive rate on a balanced set sounds small. A home has about 2,000 confusable windows a day (the chapter 03 assumption), so 2% is 40 false alarms per day. A budget of 1 per day needs a false-positive rate of 0.05%, 40 times lower.</>}
        fix={<>Choose the threshold from the negative score distribution of a realistic hard-negative stream and a budget in alarms per camera-day, as in <code>threshold_for_budget</code> of chapter 03. Confirm in shadow mode before release.</>}
      />
      <Note kind="warn">
        <p>With few falls the curve is noisy and the pick is optimistic, because you chose the threshold on the same data you report. Be conservative: prefer a threshold a little above the one the curve suggests, report intervals, and reserve a set of events you never tuned on.</p>
      </Note>
      <p>
        Two models with the same AUC can have very different value, because AUC averages over false-alarm rates you cannot afford. What matters is the curve at your ceiling. At a ceiling of 1 per day, a model whose curve is flat at 0.6 sensitivity there and reaches 0.99 only above 20 false alarms per day is unusable, even if it has the higher AUC.
      </p>

      <H3>From scores to alerts</H3>
      <p>
        Per-window scores are noisy. One window above the threshold is weak evidence, especially at a 0.5 s stride where neighbouring windows overlap. Three standard moves turn scores into alerts:
      </p>
      <ul>
        <li><strong><Term id="k-of-n-confirmation">K-of-N</Term> confirmation.</strong> Require <M>K</M> of the last <M>N</M> windows to reach the threshold. It tolerates a window that dips (a dropped keypoint) and rejects isolated spikes.</li>
        <li><strong>Refractory period.</strong> After an alert, suppress further alerts from the same track for, say, 60 s, so one event gives one alert.</li>
        <li><strong>Combine signals.</strong> Multiply or gate the fall score with the inactivity evidence of <Link to="/deep/fall/03-temporal-classifier">chapter 03</Link>, the zone of the hip and the track confidence. A fall score of 0.7 in a bed zone is not the same as 0.7 on a kitchen floor.</li>
      </ul>
      <Fig
        wide
        caption={
          <>
            <strong>K-of-N on a score trace.</strong> With threshold 0.6, 2 of 3 windows must be above the line. The isolated bar at the third window does not fire. The pair at the fifth and sixth windows does, and the alert time is the end of the second one.
          </>
        }
      >
        <svg viewBox="0 0 640 200" role="img" aria-label="Bar chart of ten consecutive window scores with a horizontal threshold line at 0.6. Bars three, five, six and seven are above the line. The alert marker is drawn at the sixth bar where two of the last three bars are above the threshold.">
          <rect className="s-panel" x={40} y={20} width={560} height={140} />
          {BARS.map((v, i) => {
            const x = 56 + i * 54
            const on = v >= THR
            const fire = i === 5
            return (
              <g key={i}>
                <rect className={on ? 's-acc' : 's-box'} x={x} y={160 - v * 140} width={36} height={v * 140} rx={2} />
                <text className="t t-s mid" x={x + 18} y={176}>{i + 1}</text>
                {fire && <circle className="s-heatf" cx={x + 18} cy={34} r={6} />}
              </g>
            )
          })}
          <line className="s-heat s-dash" style={{ fill: 'none' }} x1={40} x2={600} y1={160 - THR * 140} y2={160 - THR * 140} />
          <text className="t t-s t-heat" x={46} y={160 - THR * 140 - 5}>threshold 0.6</text>
          <text className="t t-s" x={56} y={194}>window index</text>
          <text className="t t-s t-heat" x={326} y={32}>alert (2 of 3)</text>
        </svg>
      </Fig>
      <p>
        The script below simulates a week of window scores and applies K-of-N, an inactivity check, a refractory period and event matching. Then it does the operating-point selection: for each confirmation setting, the highest-sensitivity threshold that keeps false alarms per day at or below 1.
      </p>
      <Code lang="python" file="alerts.py">{String.raw`
import numpy as np

rng = np.random.default_rng(3)
DAY, DAYS, STRIDE = 86400.0, 7, 0.5
sigmoid = lambda z: 1 / (1 + np.exp(-z))

# --- 7 camera-days of synthetic window scores: only episodes that could confuse the model are simulated ----
def episodes(n, z_mean, z_sd, n_win=(3, 8), still=None):
    out = []
    for _ in range(n):
        start = rng.uniform(0, DAYS * DAY)
        z = z_mean + z_sd * rng.normal()
        k = rng.integers(*n_win)
        scores = sigmoid(z + 0.7 * rng.normal(size=k))
        out.append(dict(start=start, scores=scores, still=still(rng)))
    return out

falls = episodes(14, 2.5, 1.0, (6, 7), still=lambda r: 300.0 if r.random() < 0.15 else r.exponential(300))
hard = episodes(int(0.2 * 60 * DAYS), -0.4, 1.0, still=lambda r: r.uniform(600, 1800) if r.random() < 0.4 else r.exponential(4))
easy = episodes(int(0.8 * 60 * DAYS), -2.8, 1.0, still=lambda r: r.uniform(600, 1800) if r.random() < 0.15 else r.exponential(4))
others = hard + easy
print(f"{len(falls)} falls and {len(others)} non-fall episodes over {DAYS} camera-days")

def alert_time(ep, thr, K, N, inactivity):
    """K-of-N over window scores, then the person must stay still for \`inactivity\` seconds."""
    flags = ep["scores"] >= thr
    for j in range(len(flags)):
        if flags[max(0, j - N + 1):j + 1].sum() >= K:
            if ep["still"] >= inactivity:
                return ep["start"] + 1.0 + j * STRIDE + inactivity     # window j ends 1 s + j strides after onset
            return None                                                 # the person got up: cancelled
    return None

def run(thr, K=2, N=4, inactivity=10.0, pre=2.0, post=90.0, refractory=60.0):
    alerts = [a for ep in falls + others if (a := alert_time(ep, thr, K, N, inactivity)) is not None]
    alerts = np.sort(alerts)
    keep = [a for i, a in enumerate(alerts) if i == 0 or a - alerts[i - 1] >= refractory]   # one alert per event
    used, hits, delays = set(), 0, []
    for ep in falls:
        for j, a in enumerate(keep):
            if j not in used and ep["start"] - pre <= a <= ep["start"] + post:
                used.add(j); hits += 1; delays.append(a - ep["start"]); break
    return hits / len(falls), (len(keep) - len(used)) / DAYS, (np.median(delays) if delays else np.nan)

print("thr   sensitivity  false alarms/cam-day  median delay")
for thr in (0.3, 0.5, 0.7, 0.9):
    s, fa, d = run(thr)
    print(f"{thr:.1f}   {s:11.2f}  {fa:20.2f}  {d:10.1f} s")

# --- choose the operating point: highest sensitivity within a false-alarm budget ----------------------------
def pick(budget, **kw):
    best = None
    for thr in np.arange(0.05, 0.99, 0.01):
        s, fa, d = run(thr, **kw)
        if fa <= budget and (best is None or s > best[1]):
            best = (round(float(thr), 2), s, fa, d)
    return best

for kw in (dict(K=1, N=1, inactivity=0.0), dict(K=2, N=4, inactivity=10.0), dict(K=3, N=5, inactivity=30.0)):
    b = pick(1.0, **kw)
    print(kw, "->", "no threshold meets the budget" if b is None else f"thr {b[0]}  sensitivity {b[1]:.2f}  FA/day {b[2]:.2f}  delay {b[3]:.1f} s")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>episodes</code> draws a latent score level <code>z</code> per episode and adds per-window noise, then passes it through a sigmoid. Falls have <code>z</code> around 2.5 and last 6 windows (3 s at a 0.5 s stride). The 20% of non-falls that are hard negatives (sitting hard, lying down, exercise) sit at -0.4 and the rest at -2.8. Only episodes that could confuse the model are simulated, and the rate of 60 per camera-day is an assumption.</Walk.Step>
        <Walk.Step><code>still</code> models how long the person stays down: falls recover within seconds 15% of the time, hard negatives are 40% persistent (a sofa) and 60% transient. This is what makes inactivity useful and also what limits it.</Walk.Step>
        <Walk.Step><code>alert_time</code> is the K-of-N rule plus the inactivity check, and the alert time is the window end plus the inactivity. <code>run</code> merges repeats, matches alerts to falls in the window <M>{String.raw`[t_\text{onset}-2,\, t_\text{onset}+90]`}</M> and returns sensitivity, false alarms per day and median delay.</Walk.Step>
        <Walk.Step>The sweep shows the tradeoff: at <M>K=2, N=4</M> and 10 s of inactivity the threshold 0.7 gives 0.93 sensitivity at 1.0 false alarms per day, while 0.9 gives 0.64 at 0.14 per day.</Walk.Step>
        <Walk.Step><code>pick</code> finds the best threshold under the budget for three confirmation settings. The bare threshold (K = 1, N = 1, no inactivity) must go up to 0.86 to meet the budget and reaches sensitivity 0.79 with 1 s delay. K = 2 of 4 with 10 s of inactivity can use a threshold of 0.68 and reaches 0.93 with an 11.5 s delay. K = 3 of 5 with 30 s of inactivity reaches only 0.86 with a 32 s delay, because 30 s of waiting cancels falls where the person gets up.</Walk.Step>
      </Walk>
      <p>
        <strong>Per-home calibration.</strong> A home with a pet or a bed in view may need adjusted thresholds, or better a zone map entry that treats the pet's area differently. Allow the threshold to move within a bounded range per home, log every change and re-measure the false-alarm rate after changing it.
      </p>

      <H3>Confirmation and escalation</H3>
      <p>
        Confirmation does not have to be silent. A good design stages the response: first a local prompt in the room ("Are you OK?") with a short window for the person to cancel by voice or gesture, then a notification to a caregiver, then escalation to a monitoring centre. Each stage cuts the volume of alerts the next stage sees, and each adds delay. Define a maximum time to alert for the product and set the stage timers so that the worst case fits under it.
      </p>
      <Fig
        wide
        caption={
          <>
            <strong>A staged response.</strong> The detector decides at about 9.5 s after onset. The local prompt waits 20 s, the caregiver notification waits 120 s, and then the monitoring centre is called. Most false alarms end at the first stage, which costs nobody's time.
          </>
        }
      >
        <svg viewBox="0 0 640 150" role="img" aria-label="Three staged boxes in a row: local prompt for 20 seconds, caregiver notification for up to 120 seconds, monitoring centre. Arrows between them are labelled no response. Under the first stage is a cancel arrow labelled person answers.">
          <defs>
            <marker id="f4a1" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah" d="M0,0 L10,5 L0,10 z" /></marker>
            <marker id="f4a2" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah-acc" d="M0,0 L10,5 L0,10 z" /></marker>
          </defs>
          <rect className="s-acc" x={20} y={30} width={170} height={52} rx={6} />
          <text className="t mid" x={105} y={52}>1. local prompt</text>
          <text className="t t-s mid" x={105} y={70}>wait 20 s</text>
          <rect className="s-box" x={235} y={30} width={170} height={52} rx={6} />
          <text className="t mid" x={320} y={52}>2. notify caregiver</text>
          <text className="t t-s mid" x={320} y={70}>wait up to 120 s</text>
          <rect className="s-heat" x={450} y={30} width={170} height={52} rx={6} />
          <text className="t mid" x={535} y={52}>3. monitoring centre</text>
          <text className="t t-s mid" x={535} y={70}>human takes over</text>
          <line className="s-line" x1={190} y1={56} x2={233} y2={56} markerEnd="url(#f4a1)" />
          <line className="s-line" x1={405} y1={56} x2={448} y2={56} markerEnd="url(#f4a1)" />
          <text className="t t-s mid" x={212} y={24}>no answer</text>
          <text className="t t-s mid" x={427} y={24}>no answer</text>
          <line className="s-lineacc" x1={105} y1={84} x2={105} y2={120} markerEnd="url(#f4a2)" />
          <text className="t t-s" x={114} y={118}>person answers: resolved, nobody paged</text>
          <text className="t t-s" x={20} y={144}>t = 9.5 s</text>
          <text className="t t-s" x={235} y={144}>t = 29.5 s</text>
          <text className="t t-s" x={450} y={144}>t = 149.5 s</text>
        </svg>
      </Fig>
      <Code lang="python" file="escalation.py">{String.raw`
from dataclasses import dataclass

@dataclass
class Stage:
    name: str
    wait_s: float                      # how long this stage waits for a response before moving on

PLAN = [Stage("local prompt: 'Are you OK?'", 20), Stage("notify caregiver", 120), Stage("call monitoring centre", 0)]

def escalate(detect_s: float, cancel_at: float | None, plan=PLAN):
    """Walk the stages. \`cancel_at\` is seconds after detection when someone answers (None: nobody does).
    Returns the stage that was reached when the alert ended, and the time stamps of every stage start."""
    t, log = detect_s, []
    for i, st in enumerate(plan):
        log.append((round(t, 1), st.name))
        if cancel_at is not None and detect_s + cancel_at <= t + st.wait_s:
            return f"resolved at stage {i + 1} ({st.name})", log
        t += st.wait_s
    return "monitoring centre reached", log

for cancel in (5, 60, None):
    res, log = escalate(detect_s=9.5, cancel_at=cancel)
    print(f"cancel after {cancel} s:", res)
    for t, name in log:
        print(f"   t = {t:6.1f} s  {name}")
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The plan is data: stage names and wait times. Timers and policy then live in configuration, which lets operations change them without a new model.</Walk.Step>
        <Walk.Step><code>escalate</code> walks the stages. A cancel at 5 s resolves at the local prompt, a cancel at 60 s means the caregiver was notified at 29.5 s and answered, and no cancel runs to the monitoring centre at 149.5 s.</Walk.Step>
        <Walk.Step>Design the case where nobody answers: a person who has fallen and cannot respond must still reach a human. The worst-case time to a human is the detection time plus all waits, here 149.5 s, and that is the number that goes in the safety case.</Walk.Step>
      </Walk>
      <p>
        The tradeoff slider below puts the whole chain into one place. It uses synthetic score distributions for fall events and for non-fall activity windows, an assumed number of non-fall episodes per camera-day, and the three controls from this chapter: the score threshold, a K-of-N confirmation window and an inactivity confirmation duration. The readout shows missed falls per 100, false alarms per camera-day and the median time to alert. The right panel is a DET curve for the current K, N and inactivity setting, with the operating point on it. Press Play to sweep the threshold.
      </p>
      <AlarmTradeoff />
      <p>Things to try in the widget (with the default seeds):</p>
      <ul>
        <li>Set K = 1, N = 1, inactivity 0 and threshold 0.5. About 9.6 false alarms per camera-day with almost no misses. That is the "default threshold" trap.</li>
        <li>Raise K to 3 and N to 5, then raise inactivity to 20 s: false alarms drop to about 1.7 per day, the median time to alert moves from about 1.3 s to 22 s, and missed falls rise from 0 to about 6 per 100, because some falls end with the person getting up.</li>
        <li>Move the "non-fall episodes" slider from 60 to 200 per camera-day. The curve shifts right with no change in the models, so a household with more activity or a pet gets more false alarms. The same threshold does not transfer.</li>
        <li>Slide the threshold along the DET curve and find the lowest missed rate that stays under the dashed 1 per day line for each confirmation setting. Compare the median time to alert at those points.</li>
      </ul>
      <p className="fall-note">The numbers are illustrative: they come from assumed score distributions and an assumed non-fall rate. They teach the shape of the tradeoff, and your system's curve must be measured.</p>

      <H3>Measuring false alarms per day</H3>
      <p>
        False alarms per day is a count over time, so measure it as one: collect long streams of ordinary life in representative homes and count unmatched alerts per camera-day. Days of video, not clips. The count follows roughly a Poisson distribution, so an exact interval depends only on the count <M>k</M> and the monitored time <M>D</M>:
      </p>
      <Math>{String.raw`\hat\lambda = \frac{k}{D}, \qquad \text{95\% interval} \approx \Big[\tfrac{\chi^2_{0.025}(2k)}{2D},\; \tfrac{\chi^2_{0.975}(2k+2)}{2D}\Big]`}</Math>
      <p>
        With 20 alerts in 14 camera-days the estimate is 1.43 per day with an interval of about 0.87 to 2.21, so this system does not yet demonstrably meet a budget of 1. With zero alerts in 21 days the upper bound is about 3/21 = 0.14 per day, which does show one per week. Break the count down by cause and fix the biggest one first:
      </p>
      <Table label="False alarms by cause (illustrative breakdown)">
        <thead>
          <tr><th>Cause</th><th className="num">Share of alerts</th><th>Typical fix</th></tr>
        </thead>
        <tbody>
          <tr><td>Sitting down hard or lying on a sofa</td><td className="num">35%</td><td>Zone map, hard negatives in training, confirm inactivity</td></tr>
          <tr><td>Bending or picking up from the floor</td><td className="num">25%</td><td>Torso and height gate, more bending data</td></tr>
          <tr><td>Exercise, playing with a pet or a child</td><td className="num">15%</td><td>Require stillness, pet class in the detector</td></tr>
          <tr><td>Track errors (ID switch, ghost track)</td><td className="num">15%</td><td>Tracker fixes, reset history on jumps</td></tr>
          <tr><td>Keypoint failures (mirrors, TV, shadows)</td><td className="num">10%</td><td>Confidence gating, exclusion zones</td></tr>
        </tbody>
      </Table>
      <p>
        <strong><Term id="shadow-mode">Shadow mode</Term></strong> means running the full system in a home without alerting anyone, comparing its alerts with a diary or a daily review of flagged clips. It is the only way to measure the false-alarm rate in the target environment before release, and it also exercises the installation and the zone map.
      </p>

      <H3>Testing with real footage</H3>
      <p>
        Consented real falls are rare and valuable. Combine them with staged falls recorded in the target homes, with older actors and slow falls, and keep the test set untouched by training and tuning. Build a regression suite: a fixed set of tricky clips (near falls, quick sits, bending, lying on the sofa, a fall behind furniture) that runs on every model, tracker or threshold change and fails the build if any changes outcome. Treat the suite as code.
      </p>
      <p>
        The field pilot is the final test of the operating point. Track alerts, cancels (a person pressing "I am OK" is a false alarm that the system caught itself), caregiver feedback and the time from alert to response. If a pilot shows many cancels at the first stage, the system is too sensitive. If caregivers stop responding, you have lost the trust that the false-alarm budget protects.
      </p>

      <Note kind="key" label="In practice">
        <ul>
          <li>Choose the threshold from a false-alarm ceiling per camera-day, never from accuracy on a balanced set.</li>
          <li>Use K-of-N, a refractory period and inactivity to turn scores into one alert per event, and price the delay each adds.</li>
          <li>Stage the response so most false alarms end at a local prompt, and compute the worst-case time to a human.</li>
          <li>Measure with days of shadow-mode footage, with intervals, before any release.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'scikit-learn: Detection error tradeoff (DET) curve', href: 'https://scikit-learn.org/stable/auto_examples/model_selection/plot_det.html', why: 'Shows a DET curve next to a ROC curve and how to pick an operating point.' },
          { title: 'Hanley and Lippman-Hand (1983), If nothing goes wrong, is everything all right?', href: 'https://doi.org/10.1001/jama.1983.03330370053031', why: 'The rule of three behind the days-of-footage arithmetic.' },
        ]}
      />

      <Checks>
        <Check q="Two models have the same AUC. Why might one still be unusable at your false-alarm ceiling?">
          <p>AUC averages over all false-alarm rates, including ranges you cannot operate in. A model can separate the classes well overall but have hard negatives (a sofa) with scores as high as true falls, so its curve is poor in the 0 to 1 false alarm per day range. Compare sensitivity at the ceiling, with intervals. The model with a worse AUC may have the better curve at 1 per day, and that is the one that ships.</p>
        </Check>
        <Check q="A confirmation window of 20 seconds halves false alarms. What does it cost, and who decides whether that is acceptable?">
          <p>It adds up to 20 s to the time to alert for every true fall, and it cancels the falls where the person gets up in that window or moves, so sensitivity drops (in the simulation, from about 99 to 94 per 100 when inactivity goes from 0 to 20 s with K = 3 of 5). Whether that trade is acceptable is a product and clinical decision made with the care team and the operator, not an ML decision: it depends on how fast help can arrive and what a delay costs. Write down the maximum time to alert as a requirement.</p>
        </Check>
        <Check q="How many days of footage do you need to claim fewer than one false alarm per week?">
          <p>If you see zero alerts, the 95% upper bound on the rate is about <M>3/D</M> per day, so you need <M>3/(1/7) = 21</M> camera-days. If you see some alerts the requirement is stricter: with 1 alert in 21 days the one-sided 95% upper bound is 4.74/21, about 0.23 per day, which is above 1/7 = 0.14. Seeing 1 alert still would need about 4.74 / (1/7) = 34 days. Pool cameras: 7 homes for 3 days is 21 camera-days, but only if the homes are representative.</p>
        </Check>
        <Check q="Why do you tune the threshold on one set of events and report on another?">
          <p>The threshold is selected to be the best point on your tuning data, so the numbers at that point are biased upward. A sensitivity of 0.93 chosen from 14 falls will, on new falls, typically be lower. Reserving events you never looked at gives an honest estimate, and a conservative threshold gives margin for the optimism that remains.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>In <code>alerts.py</code>, change the budget in <code>pick</code> from 1.0 to 0.2 and see which confirmation settings still reach sensitivity above 0.8.</li>
        <li>Change the hard-negative share from 20% to 40% and watch how the best sensitivity at 1 per day falls. This is what a household full of sofas and pets does to your numbers.</li>
        <li>In the widget, set the non-fall rate to 200 and find, for K = 2, N = 4 and inactivity 10 s, the threshold that returns the false alarms to the 1 per day line, and note the missed falls per 100.</li>
        <li>In <code>escalation.py</code>, shorten the first wait to 10 s and lengthen it to 40 s. Compute the worst-case time to a human for each.</li>
      </TryIt>
    </div>
  )
}
