import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import CostTable from '../widgets/CostTable'
import '../shelf.css'

export default function S06Shipping() {
  return (
    <div className="shelf">
      <Refresher>
        <p>
          You need export and runtimes from <Link to="/course/11-shipping-vision#export-and-runtimes">module 11</Link>, its notes on <Link to="/course/11-shipping-vision#evaluation-that-predicts-production">evaluation that predicts production</Link> and <Link to="/course/11-shipping-vision#monitoring-and-drift">monitoring</Link>, the held-out store split from <Link to="/deep/shelf/01-problem-and-data#datasets-and-data-volume">chapter 01</Link>, and the gallery and VLM routing from <Link to="/deep/shelf/03-sku-recognition">chapter 03</Link>.
        </p>
      </Refresher>
      <H3>Where inference runs</H3>
      <p>
        There are three options, and the answer is usually the third. <strong>On the phone</strong> gives instant feedback while the rep is still at the bay: blur, framing, coverage, "retake this". The cost is a small model, a fragmented device fleet (many chips, many OS versions) and an update cycle tied to app releases. Export paths are in <Link to="/course/11-shipping-vision">module 11</Link>: Core ML on iPhones, LiteRT (formerly TensorFlow Lite) on Android, ONNX Runtime across both. <strong>In the cloud</strong> runs the full pipeline: tiling at native resolution, the biggest detector, the whole gallery, a VLM verifier. It is easy to update, and costs upload time and money per photo. <strong>Hybrid</strong> puts a light quality check on the device and the heavy pipeline in the cloud.
      </p>
      <Table label="Where inference runs">
        <thead>
          <tr><th>Stage</th><th>On the phone</th><th>In the cloud</th></tr>
        </thead>
        <tbody>
          <tr><td>Blur, framing, coverage check</td><td>yes, 10 to 30 ms, no upload</td><td>too late: the rep has left the bay</td></tr>
          <tr><td>Tiled detection at 4032 px</td><td>possible with a small detector, slow</td><td>yes, 12 to 20 tiles on one GPU</td></tr>
          <tr><td>Embedding and retrieval</td><td>only for a small local gallery</td><td>yes, full gallery, updated centrally</td></tr>
          <tr><td>VLM verifier</td><td>no</td><td>only for ambiguous crops</td></tr>
          <tr><td>Update path</td><td>app release</td><td>deploy a new container</td></tr>
        </tbody>
      </Table>
      <p>
        Whatever you choose, make the model portable. The embedder is the stage most likely to run in two places (phone and server), so export it with normalization inside the graph and test that the two runtimes agree.
      </p>
      <Code lang="python" file="onnx_embed.py">{String.raw`
import numpy as np
import onnxruntime as ort
import torch
import torch.nn as nn

torch.manual_seed(0)
# a tiny stand-in for the embedding backbone: crop (3x96x96) -> 128-d unit vector
net = nn.Sequential(nn.Conv2d(3, 16, 5, 2, 2), nn.ReLU(), nn.Conv2d(16, 32, 3, 2, 1), nn.ReLU(),
                    nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(32, 128)).eval()


class Embedder(nn.Module):
    def __init__(self, net):
        super().__init__()
        self.net = net

    def forward(self, x):
        return nn.functional.normalize(self.net(x), dim=-1)  # normalisation lives inside the model


model = Embedder(net).eval()
x = torch.rand(8, 3, 96, 96)
torch.onnx.export(model, x, "embedder.onnx", input_names=["crops"], output_names=["emb"],
                  dynamic_axes={"crops": {0: "batch"}, "emb": {0: "batch"}}, opset_version=17, dynamo=False)

sess = ort.InferenceSession("embedder.onnx", providers=["CPUExecutionProvider"])
out = sess.run(None, {"crops": x.numpy()})[0]
ref = model(x).detach().numpy()
print("max abs difference torch vs onnxruntime:", float(np.abs(out - ref).max()))
print("embedding shape:", out.shape, "unit length:", bool(np.allclose(np.linalg.norm(out, axis=1), 1, atol=1e-5)))
# batch size 40 works because the batch axis is dynamic
print("batch 40:", sess.run(None, {"crops": np.random.rand(40, 3, 96, 96).astype(np.float32)})[0].shape)
`}</Code>
      <p>
        The maximum absolute difference between PyTorch and ONNX Runtime outputs is about 6e-8, far below any retrieval threshold, and the batch axis is dynamic so a batch of 40 crops runs in one call. The C++ side of a service or a Windows device app loads the same file:
      </p>
      <Code lang="cpp" file="embed_ort.cpp  (onnxruntime C++ API, not compiled here)">{String.raw`
#include <onnxruntime_cxx_api.h>
#include <array>
#include <vector>

int main() {
  Ort::Env env(ORT_LOGGING_LEVEL_WARNING, "shelf");
  Ort::SessionOptions opts;
  opts.SetIntraOpNumThreads(2);
  Ort::Session session(env, ORT_TSTR("embedder.onnx"), opts);

  std::array<int64_t, 4> shape{40, 3, 96, 96};              // batch of 40 crops
  std::vector<float> input(40 * 3 * 96 * 96);               // fill with normalized pixels
  Ort::MemoryInfo mem = Ort::MemoryInfo::CreateCpu(OrtArenaAllocator, OrtMemTypeDefault);
  Ort::Value x = Ort::Value::CreateTensor<float>(mem, input.data(), input.size(), shape.data(), shape.size());

  const char* in_names[] = {"crops"};
  const char* out_names[] = {"emb"};
  auto out = session.Run(Ort::RunOptions{nullptr}, in_names, &x, 1, out_names, 1);
  const float* emb = out[0].GetTensorData<float>();         // 40 x 128 unit vectors
  (void)emb;
}
`}</Code>

      <H3>Latency and cost per photo</H3>
      <p>
        Budget the pipeline per photo, stage by stage: tiles times detector time per tile, embedding for every crop (batched), retrieval, geometry and alignment. Use the numbers from earlier chapters. A bay with 12 tiles at 18 ms each is 216 ms of detector time. 140 crops at 1.5 ms each, batched, is 210 ms of embedding. Geometry, decode and alignment add about 55 ms on the CPU. That is roughly half a second of compute per photo before queueing.
      </p>
      <p>
        Then cost. A GPU billed at 1.20 USD per hour costs 0.00033 USD per second, so 430 ms of GPU time is 0.00014 USD. That is nothing. The cost per photo is set by something else: if 5 percent of the 140 crops go to a VLM at 0.003 USD per call, that is 7 calls and 0.021 USD, about 98 percent of the total. Find the dominant term before optimizing anything. Cutting detector time in half saves almost nothing. Cutting the routed share from 5 to 2.5 percent halves the bill.
      </p>
      <Code lang="python" file="budget.py">{String.raw`
# Per-photo latency and cost: edit the assumptions, find the dominant term.
photo = dict(tiles=12, crops=140, ambiguous_share=0.05, photos_per_day=50_000)
t_ms = dict(
    decode_resize=40,        # per photo, CPU
    detector_per_tile=18,    # per 1280 px tile on a data-centre GPU, batched
    embed_per_crop=1.5,      # batched crops at 224 px
    retrieval_per_crop=0.02, # flat index, a few thousand gallery vectors
    geometry_align=15,       # homography, rows, slots, alignment, per photo
)
gpu_per_hour = 1.20   # USD, one GPU
vlm_per_call = 0.003  # USD per verified crop, an assumed API price
storage_per_photo = 0.0002

gpu_ms = (t_ms["detector_per_tile"] * photo["tiles"]
          + t_ms["embed_per_crop"] * photo["crops"]
          + t_ms["retrieval_per_crop"] * photo["crops"])
cpu_ms = t_ms["decode_resize"] + t_ms["geometry_align"]
gpu_cost = gpu_ms / 3.6e6 * gpu_per_hour
vlm_cost = photo["crops"] * photo["ambiguous_share"] * vlm_per_call
total = gpu_cost + vlm_cost + storage_per_photo

rows = [("detector", t_ms["detector_per_tile"] * photo["tiles"] / 3.6e6 * gpu_per_hour),
        ("embedding + retrieval", (t_ms["embed_per_crop"] + t_ms["retrieval_per_crop"]) * photo["crops"] / 3.6e6 * gpu_per_hour),
        ("VLM verifier", vlm_cost), ("storage", storage_per_photo)]
print(f"GPU time {gpu_ms:.0f} ms + CPU {cpu_ms:.0f} ms per photo (latency about {gpu_ms + cpu_ms:.0f} ms before queueing)")
for name, c in rows:
    print(f"{name:>22}: {c:.5f} USD  ({c / total:.0%})")
print(f"{'total':>22}: {total:.5f} USD per photo, {total * photo['photos_per_day']:.0f} USD per day")
`}</Code>
      <CostTable />
      <p>
        Try the sliders: raise tiles to 40 and the detector row grows but stays under 1 percent of the cost. Raise the routed share to 30 percent and the VLM becomes the bill. The levers are, in order of effect: a better routing threshold (<Link to="/deep/shelf/03-sku-recognition">chapter 03</Link>), fewer crops sent to the VLM by caching answers for repeated crops of the same facing, lower-precision inference (TensorRT or ONNX Runtime with FP16 or INT8) which cuts GPU time, fewer tiles by skipping empty regions found with a cheap low-resolution pass, and caching embeddings for stable facings between visits.
      </p>
      <Note kind="key" label="Method">
        <p>Set a target cost and latency per photo, measure each stage on the real hardware, and make a table like the one above. Work on the largest row. When the table is dominated by one row, you do not need profilers, you need a decision about that row.</p>
      </Note>

      <H3>Store-level evaluation</H3>
      <p>
        Evaluate the way production will fail. Hold out stores (<Link to="/deep/shelf/01-problem-and-data">chapter 01</Link>), and report count MAE, per-bay accuracy within tolerance, and compliance accuracy across stores. Pooled image metrics hide the spread: a system at 94 percent pooled can be 99 percent in ten stores and 70 percent in two, and the customer lives in the two. Show the distribution (median, worst decile) across stores, with the formulas from <Link to="/deep/shelf/02-dense-detection">chapter 02</Link>.
      </p>
      <GoesWrong
        title="One store-level accuracy number hides per-store and per-SKU failures"
        symptom={<>The dashboard says 94 percent and stays flat, while a customer complains about two stores and one promoted product. A SKU that is 0.5 percent of crops can be wrong every time and move the pooled accuracy by only half a point.</>}
        cause={<>Pooling averages over volume, so the many easy stores and common SKUs dominate. The failures sit in a few stores (for example 70 percent in two stores while ten others are at 99) and in rare or new SKUs.</>}
        fix={<>Report the median and worst decile across stores, per-SKU recall for the SKUs the customer pays for, and the slices by format, lighting and capture type. Compare against the weekly on-site audit, not only against your own labels.</>}
      />
      <p>
        You also need ground truth that does not come from your own labeling process. Set an <strong><Term id="audit-protocol">audit protocol</Term></strong>: a human recounts a random sample of bays in each store each week, on site, and logs facings, SKUs and gaps. That recount is the only honest test of the system as it runs. Compare the audit with the system's report for the same visit, and track the agreement over time.
      </p>
      <p>
        Slice the report to find where it fails: store format (convenience, supermarket, hypermarket), lighting, capture type (phone or fixed camera), shelf height, and SKU group. A slice with a bad number and a lot of volume is where to work next. A slice with a bad number and no volume is a footnote.
      </p>

      <H3>Catalog churn and gallery updates</H3>
      <p>
        New products, new packaging, seasonal packs and discontinued items arrive every week, which is <Term id="catalog-churn">catalog churn</Term>. Treat the gallery as a versioned artifact, a <Term id="gallery-version">gallery version</Term>: each release has a version id, a diff against the previous release (SKUs added, images added, SKUs retired), the validation gate from <Link to="/deep/shelf/03-sku-recognition">chapter 03</Link>, and a rollback. Stores pull the version that matches their embedder.
      </p>
      <p>
        <strong>Embedding model upgrades are the dangerous change.</strong> Vectors from two different embedding models live in unrelated spaces. A query embedded by model B against a gallery embedded by model A is no better than chance. The fix is not a clever mapping. Re-embed every gallery image with the new model, and keep both versions side by side during rollout so stores that have not updated keep working.
      </p>
      <Code lang="python" file="gallery_migrate.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
unit = lambda x: x / np.linalg.norm(x, axis=-1, keepdims=True)

# the same 50 SKUs seen by two embedding models; model B is a rotation of model A plus its own noise
n_sku, D = 50, 64
truth = unit(rng.normal(size=(n_sku, D)))
Q_rot = np.linalg.qr(rng.normal(size=(D, D)))[0]
emb_a = lambda s, n: unit(truth[s] + 0.5 * rng.normal(size=(n, D)) / np.sqrt(D))
emb_b = lambda s, n: unit((truth[s] + 0.5 * rng.normal(size=(n, D)) / np.sqrt(D)) @ Q_rot)

gallery_a = np.concatenate([emb_a(s, 5) for s in range(n_sku)])
g_sku = np.repeat(np.arange(n_sku), 5)
queries_b = np.concatenate([emb_b(s, 10) for s in range(n_sku)])  # the app ships embedder B first
q_sku = np.repeat(np.arange(n_sku), 10)
top1 = lambda G, Q: float((g_sku[(Q @ G.T).argmax(1)] == q_sku).mean())

print(f"queries from model B against a gallery from model A: {top1(gallery_a, queries_b):.1%} (chance {1 / n_sku:.0%})")
# the fix is not a clever mapping: re-embed every gallery crop with model B, and keep both until stores are updated
gallery_b = np.concatenate([emb_b(s, 5) for s in range(n_sku)])
print(f"after re-embedding the gallery with model B:          {top1(gallery_b, queries_b):.1%}")
versions = {"gallery": "2026-12-01", "embedder": "B", "dim": D}
print("store the pair together:", versions)
`}</Code>
      <p>
        With 50 SKUs, queries from model B against gallery A get 0.2 percent top-1, below the 2 percent chance level, and after re-embedding with B they get 100 percent. Store the gallery and the embedder version together, as the last line shows, and refuse to match across versions in code.
      </p>
      <GoesWrong
        title="A new embedder or new packaging against a stale gallery"
        symptom={<>Top-1 accuracy collapses overnight after an embedder upgrade, or the unknown rate climbs in some stores after a packaging change while the gallery still shows the old pack. In the snippet above, model B queries against a model A gallery get 0.2 percent top-1, below the 2 percent chance level.</>}
        cause={<>Embeddings from two models live in unrelated spaces, so cosines between them mean nothing. A gallery built from the old pack also holds no vector near the new one.</>}
        fix={<>Store the embedder version with the gallery and refuse mismatched pairs in code. Re-embed every gallery image with the new model, keep both versions during rollout, and add real crops of the new packaging as soon as stores confirm them.</>}
      />
      <p>
        Close the loop with the stores: shelf photos whose matches a reviewer confirmed become new in-store gallery images for hard SKUs. These are the images that match your real crop style and lighting (synthetic images for launch weeks, from <Link to="/deep/shelf/03-sku-recognition">chapter 03</Link>, are the stopgap they replace).
      </p>

      <H3>Monitoring in production</H3>
      <p>
        You will not have labels for most photos, so track per-photo signals that need none: boxes per image, mean detector score, the unknown rate, the distribution of retrieval margin, the gap rate, and the share of photos sent to review. Alert on <Term id="data-drift">drift</Term> per store. A rising <Term id="unknown-rate">unknown rate</Term> is the best single signal: it means new packaging, a new fixture, a camera problem, or a gallery gap.
      </p>
      <Code lang="python" file="drift.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
stores = [f"store{i:02d}" for i in range(12)]
days = 28
# per-photo signals without labels: unknown rate (share of crops answered "unknown")
base = rng.uniform(0.03, 0.06, len(stores))
photos = rng.integers(8, 20, (len(stores), days))
unk = np.array([[rng.binomial(140, base[s]) / 140 for _ in range(days)] for s in range(len(stores))])
unk[4, 24:] += 0.12  # store04 gets new packaging on day 24
unk[9, 27] += 0.20   # store09: one bad day (camera smudged?)

alerts = []
for s, name in enumerate(stores):
    ref = unk[s, :21]
    mu, sd = ref.mean(), ref.std() + 1e-6
    for d in range(21, days):
        z = (unk[s, d] - mu) / sd
        # require 2 days in a row above 3 sigma, to ignore one bad day
        if d > 21 and z > 3 and (unk[s, d - 1] - mu) / sd > 3:
            alerts.append((name, d, round(float(z), 1)))
            break
print("alerts (store, day, z):", alerts)

# the same drift across ALL stores usually means a model or gallery change, not a store change
fleet = unk[:, 21:].mean(axis=0)
print("fleet-wide unknown rate, last week:", fleet.round(3).tolist())
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>Each store gets 28 days of unknown rates (a share of 140 crops), with a baseline between 3 and 6 percent.</Walk.Step>
        <Walk.Step>Store 04 gets new packaging on day 24: its unknown rate goes up by 12 points. Store 09 has one bad day on day 27, a spike of 20 points.</Walk.Step>
        <Walk.Step>The rule computes a z-score against the store's own first 21 days and alerts only when two consecutive days exceed 3. It fires for store04 on day 25 (z = 5.4) and ignores the one bad day at store09.</Walk.Step>
        <Walk.Step>The last line looks at the fleet, not one store. A rise in all stores at once (the last day creeps to 7.1 percent) points to a shared cause, such as a model or gallery release, not a store change. That is how you separate "new packaging in store 4" from "we shipped a bad gallery".</Walk.Step>
      </Walk>
      <p>
        The feedback loop: human corrections from review flow into labeling and gallery updates, the practice described in <Link to="/course/11-shipping-vision">module 11</Link>. Version everything that can change an answer: detector weights, embedder, gallery, planogram, thresholds, and the evaluation set. When a regression appears, you want to say "it started with gallery 2026-11-24 and embedder B" in one query, not to guess.
      </p>

      <TryIt>
        <li>In the cost table, set the routed share to 0 and then to 0.2. At what share does the VLM stop being the dominant term, given the default GPU price?</li>
        <li>In <code>drift.py</code> require only one day above 3 sigma. Does store09 now alert? What is the trade-off between detecting store04 two days earlier and the false alerts?</li>
        <li>In <code>gallery_migrate.py</code> make model B less noisy than model A (0.3 instead of 0.5). Does re-embedding still matter, and what if you only re-embed half the gallery?</li>
      </TryIt>

      <Note kind="key" label="In practice">
        <ul>
          <li>Run a light quality check on the phone and the full pipeline in the cloud, and export the embedder with normalization inside the graph.</li>
          <li>Find the dominant cost term (here the VLM, not the GPU) before optimizing anything.</li>
          <li>Judge accuracy per store and per SKU against a weekly on-site audit.</li>
          <li>Version the gallery with its embedder, and alert on the per-store unknown rate.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Google, "Rules of Machine Learning"', href: 'https://developers.google.com/machine-learning/guides/rules-of-ml', why: 'Practical rules on training-serving skew, monitoring and launching, which map directly onto the gallery and drift sections.' },
          { title: 'ONNX Runtime documentation', href: 'https://onnxruntime.ai/docs/', why: 'The runtime used for the embedder export: execution providers, mobile builds and performance tuning.' },
        ]}
      />
      <Checks>
        <Check q="Your cloud cost per photo doubled after adding a VLM verifier. How do you find out which crops justify it?">
          <p>Log, for every routed crop, the retrieval margin, the retrieval top-1 and the VLM answer. After a review sample gives ground truth, compute the accuracy of retrieval and of the VLM within margin bins. The bins where the VLM beats retrieval are worth it, and the bins where it does not are waste.</p>
          <p>Set the routing threshold from that table: in the example, routing 14 percent of crops raised accuracy from 88 to 94 percent, while routing 41 percent lowered it. Compare the gain with the cost: the gain is the drop in wrong-SKU cost per thousand crops, the price is the VLM bill for those crops.</p>
        </Check>
        <Check q="The unknown rate in one store rises sharply on Monday. List three causes and the signal that separates them.">
          <p>First, new packaging or a seasonal reset in that store: the unknowns concentrate in one product group and the crops look different, and other stores are unchanged. Second, a capture change, such as a new rep, a new phone, or a smudged lens: all groups rise together, blur and brightness statistics shift, and the detector score drops too. Third, a gallery or model release that reached only that store: the rise starts exactly at the release time and a version id explains it, with other stores on other versions.</p>
          <p>The separating signals are the per-group breakdown, the image-quality statistics, the other stores on the same dates, and the version log. If the whole fleet rose, it is a release, not a store.</p>
        </Check>
        <Check q="What must you do to the gallery when you upgrade the embedding model?">
          <p>Re-embed every gallery image with the new model. Vectors from two models are in unrelated spaces, so a query from model B against a gallery from model A matches at chance (0.2 percent in the snippet, against 2 percent expected by chance), and re-embedding restores 100 percent. Keep both versions during rollout so stores still on the old embedder keep working, store the embedder version with the gallery, and refuse mismatched pairs.</p>
          <p>Also re-tune the unknown threshold and the margin on the new embedding, because cosine distributions shift between models, and rerun the validation gate and leave-one-out before release. Plan the cost: re-embedding 40,000 images at 1.5 ms per crop is one minute of GPU time, small compared with the validation and the rollout.</p>
        </Check>
      </Checks>
    </div>
  )
}
