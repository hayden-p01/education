import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, InTheWild, M, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import M11Budget from '../widgets/m11BudgetWidget'

/** 20 frames from 4 stores: a random split puts near-duplicate neighbours on both sides, a grouped split does not. */
function SplitFigure() {
  const stores = ['store A', 'store B', 'store C', 'store D']
  const randomVal = new Set([2, 5, 8, 11, 13, 16, 19, 6])
  const cell = (x: number, y: number, val: boolean, key: string) => <rect key={key} className={val ? 's-heat' : 's-acc'} x={x} y={y} width={26} height={26} rx={3} />
  return (
    <svg viewBox="0 0 640 230" role="img" aria-label="Twenty frames from four stores in two rows. Row one, random split: validation frames are scattered through every store, so each validation frame has a near-duplicate neighbour in training. Row two, grouped split: all frames from store D are validation and the other three stores are training.">
      {[0, 1].map((row) => (
        <g key={row}>
          <text className="t t-b" x={10} y={24 + row * 110}>{row === 0 ? 'Random split (leaks)' : 'Grouped by store (honest)'}</text>
          {stores.map((s, si) => (
            <g key={s}>
              <text className="t t-s" x={20 + si * 150} y={50 + row * 110}>{s}</text>
              {[0, 1, 2, 3, 4].map((k) => {
                const idx = si * 5 + k
                const val = row === 0 ? randomVal.has(idx) : si === 3
                return cell(20 + si * 150 + k * 28, 58 + row * 110, val, `${row}-${idx}`)
              })}
            </g>
          ))}
        </g>
      ))}
      <rect className="s-acc" x={10} y={206} width={14} height={14} rx={2} />
      <text className="t t-s" x={30} y={218}>train</text>
      <rect className="s-heat" x={90} y={206} width={14} height={14} rx={2} />
      <text className="t t-s" x={110} y={218}>validation</text>
    </svg>
  )
}

export default function M11ShippingVision() {
  return (
    <div className="m11">
      <Refresher>
        <p>
          Evaluation here reuses the metrics of <Link to="/course/05-2-measuring-and-counting#measuring-detectors-precision-recall-map">lesson 05.2</Link> (mAP, precision and recall), and model-assisted labeling uses the masks of <Link to="/course/06-2-segment-anything#segment-anything-sam-sam-2-sam-3">Segment Anything</Link> in lesson 06.2. Export is where the OpenCV conventions of <Link to="/course/00-the-map#conventions-coordinates-tensors-and-units">module 00</Link> bite: BGR order, <code>(N, C, H, W)</code> tensors and <code>uint8</code> frames.
        </p>
      </Refresher>
      <H3>Data first: collection and labeling</H3>
      <p>
        Most shipped vision systems fail on data before they fail on architecture. Collect from the distribution you will deploy on: the same camera models, mounting heights, lighting, sites and seasons, plus the rare cases that cause incidents. A few thousand real frames from the actual cameras usually beat a hundred thousand mismatched stock images, because the model learns the nuisance factors of the data it sees (lens, compression, background) along with the object.
      </p>
      <p>
        Treat the labeling spec as a product. It should define each class in a sentence, show a reference gallery, and rule on the edge cases: how to box an object that is 30% occluded, whether truncated objects at the image border count, how tight a box must be (to the visible pixels or to the full extent), and what to do with blurred or tiny instances. An ambiguous spec caps accuracy: if two annotators disagree on 15% of boxes, no model can score much above that agreement on those boxes.
      </p>
      <ul>
        <li><b>Tools.</b> CVAT and Label Studio for annotation, FiftyOne for curation (finding duplicates, mislabeled samples and outliers by embedding).</li>
        <li><b>Quality control.</b> Measure inter-annotator agreement on a shared subset (box IoU above a threshold, or class agreement), add a review pass, and audit label noise by looking at the highest-loss training samples; many of them are label errors.</li>
        <li><b><Term id="data-labeling">Label type follows the decision</Term>.</b> If the action only needs a count, use points. If it needs a position on a shelf, use boxes. Masks and keypoints cost several times more per image, so use them only when the output requires them (area for food portions, pose for falls).</li>
      </ul>

      <H3>Active learning and model-assisted labeling</H3>
      <p>
        You can rarely label everything, so label what helps most. The active-learning loop is: train on what you have, predict on the unlabeled pool, choose the most useful images, label them, retrain, repeat.
      </p>
      <div className="flow">
        <span className="st">train</span><span className="ar">→</span>
        <span className="st">predict on pool</span><span className="ar">→</span>
        <span className="st hi">select</span><span className="ar">→</span>
        <span className="st">label</span><span className="ar">→</span>
        <span className="st">retrain</span>
      </div>
      <p>
        Selection signals, from simplest to richest: low confidence (entropy of the class probabilities, or the margin between the top two); disagreement between models or between augmented views of the same image; embedding diversity (so you do not label 50 near-copies of one hard case); and known failure slices, such as night frames from one camera. For a detector, aggregate box scores into one image score, for example the minimum or mean over the top boxes.
      </p>
      <Code lang="python" file="active_select.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
# Fake detector outputs: softmax class probabilities for 1000 unlabeled images, 5 classes.
logits = rng.normal(size=(1000, 5)) * rng.uniform(0.3, 3.0, size=(1000, 1))
p = np.exp(logits - logits.max(1, keepdims=True))
p /= p.sum(1, keepdims=True)

entropy = -(p * np.log(p + 1e-12)).sum(1)          # high = the model is unsure
top2 = np.sort(p, axis=1)[:, -2:]
margin = top2[:, 1] - top2[:, 0]                   # small = two classes nearly tied

budget = 50
pick_entropy = np.argsort(-entropy)[:budget]       # most uncertain first
pick_margin = np.argsort(margin)[:budget]          # smallest margin first
print("max possible entropy:", np.log(5).round(3))
print("entropy of picks: mean", entropy[pick_entropy].mean().round(3), "vs pool mean", entropy.mean().round(3))
print("margin of picks: mean", margin[pick_margin].mean().round(3), "vs pool mean", margin.mean().round(3))
print("overlap of the two selections:", len(set(pick_entropy) & set(pick_margin)), "of", budget)
`}</Code>
      <Walk>
        <Walk.Step>Fake softmax outputs stand in for a model's predictions on 1,000 unlabeled images with 5 classes.</Walk.Step>
        <Walk.Step>Entropy is highest (log 5 = 1.609) when all classes are equally likely. The margin is the gap between the top two probabilities, so a small margin means a near tie.</Walk.Step>
        <Walk.Step>Selecting the top 50 by each signal gives overlapping but not identical sets. Pure uncertainty sampling tends to pick outliers and redundant cases, which is why you combine it with a diversity filter.</Walk.Step>
      </Walk>
      <p>
        <Term id="model-assisted-labeling">Model-assisted</Term> labeling turns a model into a first-pass annotator: pre-annotate with your current detector, a SAM-family model for masks, or a vision-language model for open-vocabulary proposals (see <Link to="/course/09-vision-language-models">module 09</Link>), then have people correct. It is usually much faster than drawing from scratch. The risk is automation bias: annotators accept the model's boxes, so errors the model makes become labels. Counter it by measuring correction rates, hiding the pre-labels on a gold subset, and auditing a random sample.
      </p>

      <H3>Synthetic data and augmentation</H3>
      <p>
        Augmentation should reproduce variation you really expect: color jitter and blur for different cameras, scale and crop for different distances, rotation within the range cameras are mounted at, and copy-paste to create crowded scenes. It should not break the label. Horizontal flips are fine for most objects and wrong for text and for any task where left and right mean something. A random crop can cut an object in half and leave a box that no longer matches, and for counting tasks a crop changes the true count.
      </p>
      <Code lang="python" file="copy_paste.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(1)
bg = np.full((240, 320, 3), 200, np.uint8)
cv2.randu(bg, 150, 230)                                        # noisy background

# A "can" object with a mask (in practice: a cutout from a labeled image).
obj = np.zeros((60, 40, 3), np.uint8)
mask = np.zeros((60, 40), np.uint8)
cv2.ellipse(mask, (20, 30), (18, 28), 0, 0, 360, 255, -1)
cv2.ellipse(obj, (20, 30), (18, 28), 0, 0, 360, (30, 60, 200), -1)

def paste(img, obj, mask, x, y, scale):
    o = cv2.resize(obj, None, fx=scale, fy=scale)
    m = cv2.resize(mask, None, fx=scale, fy=scale, interpolation=cv2.INTER_NEAREST)
    h, w = m.shape
    roi = img[y:y + h, x:x + w]
    roi[m > 0] = o[m > 0]
    ys, xs = np.nonzero(m)
    return tuple(int(v) for v in (x + xs.min(), y + ys.min(), x + xs.max() + 1, y + ys.max() + 1))   # tight (x1, y1, x2, y2)

out = bg.copy()
boxes = []
for _ in range(5):
    s = rng.uniform(0.6, 1.4)
    x = int(rng.integers(0, 320 - int(40 * s) - 1))
    y = int(rng.integers(0, 240 - int(60 * s) - 1))
    boxes.append(paste(out, obj, mask, x, y, s))
print("pasted", len(boxes), "objects; first box:", boxes[0])
print("every box is inside the image:", all(0 <= b[0] < b[2] <= 320 and 0 <= b[1] < b[3] <= 240 for b in boxes))
cv2.imwrite("copypaste.png", out)
`}</Code>
      <Walk>
        <Walk.Step><code>paste</code> resizes an object and its mask, copies only the masked pixels into the image, and returns the tight box computed from the mask, so the label is exact by construction.</Walk.Step>
        <Walk.Step>Five objects at random scales and positions create a crowded scene. This version allows overlap; if overlap is a problem for your labels, reject placements whose IoU with existing boxes exceeds a limit.</Walk.Step>
        <Walk.Step>The result looks fake because of hard edges and no lighting match. In practice you blur the mask edge by a pixel or two and match brightness; the point of the technique is label quality and rare-case coverage, not realism.</Walk.Step>
      </Walk>
      <p>
        Rendered and generated data (see <Link to="/course/10-generative-world-models">module 10</Link>) can fill gaps when real examples are scarce. The domain gap is the cost: models trained on synthetic data can fall off on real frames in ways you cannot predict from looking at the pictures. So decide mix ratios and usefulness by ablation (real only, real plus synthetic at 10%, 30%, 50%) on a real validation set, and never report metrics on synthetic data as if they were deployment metrics.
      </p>

      <H3>Evaluation that predicts production</H3>
      <p>
        An evaluation is a forecast of production performance, and it is only as good as the split. Video and multi-camera data contain near-duplicate frames: consecutive frames, the same shelf photographed every morning, the same room at the same angle. A random image-level split puts neighbours of each validation frame into training, and the model is rewarded for memorizing the site. Split by the unit you will deploy to (store, camera, patient, day), so that validation contains sites the model has never seen.
      </p>
      <Fig caption="Twenty frames from four stores. In the random split, each validation frame (magenta) has same-store training neighbours (cyan). Grouping by store holds out entire stores.">
        <SplitFigure />
      </Fig>
      <Code lang="python" file="group_split.py">{String.raw`
import numpy as np
from sklearn.model_selection import GroupShuffleSplit

rng = np.random.default_rng(0)
n_stores, per_store = 20, 50
store = np.repeat(np.arange(n_stores), per_store)               # group id for each image
X = rng.normal(size=(n_stores * per_store, 4))

gss = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=0)
train_idx, val_idx = next(gss.split(X, groups=store))
print("train stores:", len(set(store[train_idx])), "val stores:", len(set(store[val_idx])))
print("stores shared by both sets:", set(store[train_idx]) & set(store[val_idx]))   # must be empty
print("sizes:", len(train_idx), len(val_idx))
`}</Code>
      <Walk>
        <Walk.Step><code>groups=store</code> tells sklearn that every image of a store must go to the same side.</Walk.Step>
        <Walk.Step>The empty intersection of train and validation stores is the property to assert in your pipeline; it is a one-line test worth keeping in CI.</Walk.Step>
      </Walk>
      <p>
        Choose metrics tied to the decision: mAP for detection, mean absolute count error for counting, recall at a fixed false-alarm rate per camera per day for alarms. A single overall number hides failures, so report slices by device, lighting, class and site.
      </p>
      <Code lang="python" file="slice_report.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
n = 2000
device = rng.choice(["cam_a", "cam_b"], n)
light = rng.choice(["day", "night"], n, p=[0.7, 0.3])
# Pretend per-image correctness: night images from cam_b are much harder.
p_ok = 0.92 - 0.05 * (light == "night") - 0.25 * ((light == "night") & (device == "cam_b"))
ok = rng.random(n) < p_ok

rows = []
for d in ["cam_a", "cam_b"]:
    for l in ["day", "night"]:
        m = (device == d) & (light == l)
        rows.append((d, l, int(m.sum()), ok[m].mean()))
rows.append(("ALL", "-", n, ok.mean()))

print(f"{'device':8s} {'light':6s} {'n':>5s} {'accuracy':>9s}")
for d, l, c, a in rows:
    print(f"{d:8s} {l:6s} {c:5d} {a:9.3f}")
worst = min(rows[:-1], key=lambda r: r[3])
print("worst slice:", worst[0], worst[1], "gap to overall:", round(rows[-1][3] - worst[3], 3))
`}</Code>
      <Walk>
        <Walk.Step>The simulated model is 92% accurate by default, 5 points worse at night, and 25 points worse when it is both night and camera B.</Walk.Step>
        <Walk.Step>The overall accuracy looks acceptable (about 0.86) while one slice is far worse. The last line prints the gap between the overall number and the worst slice, which is the number you actually need to know.</Walk.Step>
      </Walk>
      <p>
        Also fix the operating point. Calibrate scores (does a 0.8 score mean 80% of such detections are right?) and choose the threshold on a validation set per slice if the slices need different thresholds. Keep a set of hard negatives (things that look like the target) and a frozen <Term id="golden-set">golden set</Term> that never enters training, so every new model is compared to the old one on the same frames.
      </p>

      <H3>Export and runtimes</H3>
      <p>
        PyTorch is not what you ship on most devices. You export the network to an interchange format, usually <Term id="onnx">ONNX</Term>, and let a runtime compile it for the target. Choices at export time that matter: the opset version (which operators the graph may use), dynamic axes (so batch size, or height and width, can vary), and whether pre-processing and post-processing such as NMS are inside the graph or outside it. Then check numerical parity: run the same input through both and compare outputs.
      </p>
      <Code lang="python" file="export_onnx.py">{String.raw`
import numpy as np
import torch
import torchvision
import onnxruntime as ort

torch.manual_seed(0)
model = torchvision.models.resnet18(weights=None).eval()   # weights=None: no download
x = torch.randn(2, 3, 224, 224)

torch.onnx.export(
    model, x, "r18.onnx",
    input_names=["images"], output_names=["logits"],
    dynamic_axes={"images": {0: "batch"}, "logits": {0: "batch"}},
    opset_version=17,
    dynamo=False,
)

sess = ort.InferenceSession("r18.onnx", providers=["CPUExecutionProvider"])
with torch.no_grad():
    ref = model(x).numpy()
out = sess.run(None, {"images": x.numpy()})[0]
print("output shape:", out.shape)
print("logit std:", float(ref.std()))
print("max abs diff:", float(np.abs(ref - out).max()))
x5 = np.random.randn(5, 3, 224, 224).astype(np.float32)               # dynamic batch works
print("batch 5 shape:", sess.run(None, {"images": x5})[0].shape)
`}</Code>
      <Walk>
        <Walk.Step><code>weights=None</code> builds the architecture with random weights, which is enough to test the export path.</Walk.Step>
        <Walk.Step><code>dynamic_axes</code> marks dimension 0 of the input and the output as variable. Without it the graph is fixed to batch 2 and a later call with batch 5 fails.</Walk.Step>
        <Walk.Step>The parity check prints a max absolute difference around 3e-6 against logits of scale 1.6, which is float32 rounding. A difference near 1e-2 or larger means an operator was exported differently (often a resize or a normalization mode), so investigate before you quantize.</Walk.Step>
      </Walk>
      <GoesWrong
        title="Training preprocessing and runtime preprocessing disagree"
        symptom={<>The exported model matches PyTorch on the saved test tensors but scores several points lower on live frames, and colors look off (a red label behaves like a blue one). Nothing raises an error. On a synthetic reddish frame, feeding BGR instead of RGB moved the normalized input by 0.69 on average, more than the input's own standard deviation of 0.40.</>}
        cause={<>Three silent differences: channel order (OpenCV returns BGR, most models trained on RGB), scale and normalization (<code>/ 255</code>, then mean and standard deviation, or not), and resizing (stretch or letterbox, <code>INTER_LINEAR</code> or an area filter, with or without antialiasing). Each one shifts the input distribution a little, and the parity check above never sees them because it starts from a tensor.</>}
        fix={<>Write preprocessing once and test it. Save the model-input tensors that the training pipeline produces for 5 to 10 real frames, run the runtime's decode and preprocessing on the same files, and assert the tensors agree to a small tolerance and the outputs agree. Where the runtime allows it, put resize and normalization inside the exported graph so there is one copy.</>}
      />
      <GoesWrong
        title="A fixed shape, or one unsupported operator, in the exported model"
        symptom={<>A model exported with a fixed batch fails the first time you send a different one: ONNX Runtime reports <code>Got invalid dimensions for input: images ... index: 0 Got: 4 Expected: 1</code>. A model that does run is far slower on the device than its benchmark, with the accelerator mostly idle.</>}
        cause={<>The export traced one input shape, so the graph keeps it. On accelerators, an operator the compiler cannot map moves work to the CPU. Google's Edge TPU compiler, for example, splits the graph at the first operation it does not support, and that operation and everything after it run on the CPU even if later operations are supported. A NMS or decoding step kept outside the graph also adds CPU time that the engine's speed number leaves out.</>}
        fix={<>Set <code>dynamic_axes</code> (or a few fixed profiles) and run the exported file at several shapes in CI. Read the compiler or runtime log for how the graph was partitioned, and swap or rewrite the offending operator early, with the smallest model that contains it. Time the whole pipeline on the device. Pin the exporter, opset and runtime versions, and keep the exported file in CI.</>}
      />
      <Table label="Runtimes by target">
        <thead>
          <tr><th>Runtime</th><th>Hardware</th><th>Model format</th><th>Quantization</th><th>Typical use</th></tr>
        </thead>
        <tbody>
          <tr><td>ONNX Runtime</td><td>CPU, many GPUs, NPUs through execution providers</td><td>ONNX</td><td>INT8 static and dynamic, FP16</td><td>One portable path across servers and PCs</td></tr>
          <tr><td><Term id="tensorrt">TensorRT</Term></td><td>NVIDIA GPUs, including Jetson</td><td>Engine plan built from ONNX</td><td>FP16, INT8 (with calibration), FP8 on newer GPUs</td><td>Lowest latency on NVIDIA hardware</td></tr>
          <tr><td>OpenVINO</td><td>Intel CPUs, integrated and discrete GPUs, NPUs</td><td>OpenVINO IR, or ONNX directly</td><td>FP16, INT8 (post-training and NNCF)</td><td>x86 edge boxes and desktops</td></tr>
          <tr><td>Core ML</td><td>Apple CPU, GPU and Neural Engine</td><td>Core ML package</td><td>FP16, INT8 and lower-bit weights</td><td>iPhone, iPad and Mac apps</td></tr>
          <tr><td>LiteRT (formerly TensorFlow Lite)</td><td>Android CPU, GPU and NPU delegates</td><td>.tflite</td><td>FP16, INT8</td><td>Android and embedded mobile</td></tr>
          <tr><td>ExecuTorch</td><td>Mobile and embedded CPUs, GPUs and NPUs through backends</td><td>.pte from PyTorch export</td><td><Term id="quantization">Quantization</Term> through PyTorch tooling</td><td>On-device deployment starting from PyTorch</td></tr>
        </tbody>
      </Table>
      <p>
        Check each vendor's current operator and quantization support before you commit. Coverage changes with every release, and the table lists only what the runtimes are generally used for.
      </p>
      <h4>A TensorRT engine in C++</h4>
      <p>
        On NVIDIA GPUs and Jetson you usually build a TensorRT plan from ONNX offline (with <code>trtexec</code> or the builder API) and load it in the application. The pattern below is the whole inference loop: deserialize once, create a context, bind buffers once, and for each frame copy in, enqueue and copy out on a CUDA stream. It follows the TensorRT 10 API, which replaced the older binding-index calls with named tensors and <code>enqueueV3</code>. It was not compiled here (no NVIDIA toolchain); verify against the TensorRT version you install.
      </p>
      <Code lang="cpp" file="trt_infer.cpp">{String.raw`
// trt_infer.cpp  (TensorRT 10, one input, one output, fixed shapes)
// Build the plan first, e.g.:  trtexec --onnx=model.onnx --fp16 --saveEngine=model.plan
#include <NvInfer.h>
#include <cuda_runtime_api.h>
#include <fstream>
#include <iostream>
#include <iterator>
#include <memory>
#include <vector>

using namespace nvinfer1;

struct Logger : ILogger {
    void log(Severity s, const char* msg) noexcept override {
        if (s <= Severity::kWARNING) std::cerr << msg << "\n";
    }
} gLogger;

static size_t volume(const Dims& d) {
    size_t v = 1;
    for (int i = 0; i < d.nbDims; ++i) v *= static_cast<size_t>(d.d[i]);
    return v;
}
#define CUDA_OK(call) do { cudaError_t e = (call); if (e != cudaSuccess) { \
    std::cerr << cudaGetErrorString(e) << " at line " << __LINE__ << "\n"; return 1; } } while (0)

int main() {
    // 1. Deserialize the plan file into an engine. Plans are tied to the TensorRT version and GPU.
    std::ifstream f("model.plan", std::ios::binary);
    std::vector<char> blob((std::istreambuf_iterator<char>(f)), std::istreambuf_iterator<char>());
    std::unique_ptr<IRuntime> runtime{createInferRuntime(gLogger)};
    std::unique_ptr<ICudaEngine> engine{runtime->deserializeCudaEngine(blob.data(), blob.size())};
    std::unique_ptr<IExecutionContext> ctx{engine->createExecutionContext()};

    // 2. Find the I/O tensors by name and allocate device buffers once.
    const char* inName = nullptr; const char* outName = nullptr;
    for (int i = 0; i < engine->getNbIOTensors(); ++i) {
        const char* n = engine->getIOTensorName(i);
        (engine->getTensorIOMode(n) == TensorIOMode::kINPUT ? inName : outName) = n;
    }
    size_t inN = volume(engine->getTensorShape(inName));
    size_t outN = volume(engine->getTensorShape(outName));
    float *dIn = nullptr, *dOut = nullptr, *hIn = nullptr, *hOut = nullptr;
    CUDA_OK(cudaMalloc(&dIn, inN * sizeof(float)));
    CUDA_OK(cudaMalloc(&dOut, outN * sizeof(float)));
    CUDA_OK(cudaMallocHost(&hIn, inN * sizeof(float)));    // pinned memory: async copies really overlap
    CUDA_OK(cudaMallocHost(&hOut, outN * sizeof(float)));
    ctx->setTensorAddress(inName, dIn);                     // bind once, reuse every frame
    ctx->setTensorAddress(outName, dOut);

    cudaStream_t stream;
    CUDA_OK(cudaStreamCreate(&stream));

    // 3. The per-frame loop: preprocess on CPU, copy in, enqueue, copy out, wait.
    for (int frame = 0; frame < 100; ++frame) {
        // preprocess(frame, hIn);  // resize, BGR->RGB, scale to [0,1], HWC->CHW, write into hIn
        CUDA_OK(cudaMemcpyAsync(dIn, hIn, inN * sizeof(float), cudaMemcpyHostToDevice, stream));
        if (!ctx->enqueueV3(stream)) { std::cerr << "enqueueV3 failed\n"; return 1; }
        CUDA_OK(cudaMemcpyAsync(hOut, dOut, outN * sizeof(float), cudaMemcpyDeviceToHost, stream));
        CUDA_OK(cudaStreamSynchronize(stream));
        // postprocess(hOut);       // decode boxes, NMS if the engine does not include it
    }

    // 4. Clean up. In TensorRT 10 objects are released with delete (the smart pointers do it).
    cudaStreamDestroy(stream);
    cudaFreeHost(hIn); cudaFreeHost(hOut); cudaFree(dIn); cudaFree(dOut);
    return 0;
}
`}</Code>
      <Walk>
        <Walk.Step><code>IRuntime::deserializeCudaEngine</code> loads the plan. A plan is tied to the TensorRT version and GPU it was built on, so rebuild it per device type.</Walk.Step>
        <Walk.Step><code>createExecutionContext</code> holds per-inference state. For multiple concurrent streams you create one context per stream.</Walk.Step>
        <Walk.Step>Tensors are found by name. <code>setTensorAddress</code> binds a device pointer to each name once; the loop reuses the same buffers for every frame, so nothing is allocated per frame.</Walk.Step>
        <Walk.Step><code>enqueueV3(stream)</code> queues the work asynchronously. Pinned host memory lets the copies overlap with compute. For dynamic shapes you also call <code>setInputShape</code> before enqueueing.</Walk.Step>
        <Walk.Step>The sync at the end of each frame keeps the example simple. A production pipeline double-buffers so that preprocessing frame n+1 overlaps with inference on frame n.</Walk.Step>
      </Walk>

      <H3>Quantization and speed</H3>
      <p>
        Lower precision helps for two reasons. Weights and activations take fewer bytes (INT8 is a quarter of FP32), which cuts memory traffic, and many vision models are memory-bound, so bytes moved matter as much as FLOPs. And integer and low-precision units on accelerators run at several times the FP32 rate. A 25-million-parameter model is 100 MB in FP32, 50 MB in FP16 and 25 MB in INT8.
      </p>
      <p>
        INT8 <Term id="post-training-quantization">post-training quantization</Term> (PTQ) maps each tensor to 8-bit integers with a scale, <M>{String.raw`q=\mathrm{round}(x/s)`}</M>, and chooses scales by running a <Term id="calibration-set">calibration set</Term> of representative inputs through the model and recording activation ranges. Use real frames from deployment, a few hundred of them, covering the lighting and scenes you serve. <Term id="quantization-aware-training">Quantization-aware training</Term> (QAT) puts fake-quantization in the training graph and recovers accuracy where PTQ loses it. Layers that are often sensitive: detection heads (small box regressions), attention softmax, and the first and last layers.
      </p>
      <Code lang="python" file="quantize_int8.py">{String.raw`
import os
import numpy as np
import torch
import torchvision
import onnxruntime as ort
from onnxruntime.quantization import CalibrationDataReader, QuantType, quantize_static, QuantFormat

torch.manual_seed(0)
model = torchvision.models.resnet18(weights=None).eval()
torch.onnx.export(model, torch.randn(1, 3, 224, 224), "r18.onnx", input_names=["images"], output_names=["logits"], opset_version=17, dynamo=False)

class Reader(CalibrationDataReader):
    """Feeds N calibration batches. Use real, representative frames in practice."""
    def __init__(self, n=16):
        rs = np.random.default_rng(0)
        self.it = iter([{"images": rs.normal(size=(1, 3, 224, 224)).astype(np.float32)} for _ in range(n)])
    def get_next(self):
        return next(self.it, None)

quantize_static("r18.onnx", "r18_int8.onnx", Reader(), quant_format=QuantFormat.QDQ,
                activation_type=QuantType.QInt8, weight_type=QuantType.QInt8)

mb = lambda f: os.path.getsize(f) / 1e6
print(f"size: {mb('r18.onnx'):.1f} MB -> {mb('r18_int8.onnx'):.1f} MB ({mb('r18.onnx') / mb('r18_int8.onnx'):.1f}x smaller)")

x = np.random.default_rng(7).normal(size=(1, 3, 224, 224)).astype(np.float32)
a = ort.InferenceSession("r18.onnx", providers=["CPUExecutionProvider"]).run(None, {"images": x})[0]
b = ort.InferenceSession("r18_int8.onnx", providers=["CPUExecutionProvider"]).run(None, {"images": x})[0]
print("max abs drift:", float(np.abs(a - b).max()), " logit std:", float(a.std()))
print("same top-1 class:", int(a.argmax()) == int(b.argmax()))
`}</Code>
      <Walk>
        <Walk.Step>A ResNet-18 is exported to ONNX, then <code>quantize_static</code> reads calibration batches from the reader to choose activation scales. The reader here uses random noise only to keep the snippet self-contained; with random data the quantized model's accuracy is meaningless. Use real frames.</Walk.Step>
        <Walk.Step>The size drops by about 4x (47 MB to 12 MB here; weights go from 4 bytes to 1). ONNX Runtime prints warnings about conv biases and suggests a pre-processing step; they are harmless for this demo, and the pre-processing step is worth adding for real models. The QDQ format inserts quantize and dequantize nodes, which runtimes such as TensorRT and ONNX Runtime know how to fuse.</Walk.Step>
        <Walk.Step>The drift line compares logits between the FP32 and INT8 models on one input. Small drift in logits is not the same as small drift in accuracy. Always re-evaluate on your golden set, by slice, not only overall mAP.</Walk.Step>
      </Walk>
      <GoesWrong
        title="INT8 calibrated on data that does not cover deployment"
        symptom={<>The quantized model matches FP32 on the daytime validation set and is worse on night frames, or the reverse. In a toy check with the ResNet-18 above (random weights, noise inputs), calibrating on day-like inputs and then running 10-times darker inputs gave a relative logit error of 0.087, against 0.017 when the calibration included dark inputs, and the top-1 changed on 1 input in 20. Calibrating on dark inputs only and then running day-like ones gave a relative error of 0.68 and no top-1 agreement at all.</>}
        cause={<>Each activation gets one scale from the calibration ranges. If deployment values are much smaller than the calibrated range they use only a few of the 256 levels, and if they are larger they are clipped at the range edge. Both lose information, and an overall mAP over a mostly daytime set hides it.</>}
        fix={<>Build the calibration set from deployment frames across cameras, times of day and scenes, a few hundred in total. Compare INT8 against FP32 on every slice of the golden set, not only overall. If one slice still drops, keep the sensitive layers in FP16, or move to QAT.</>}
      />
      <InTheWild title="Coral Edge TPU: INT8 is the entry ticket">
        <p>
          Google's Coral Edge TPU, a small accelerator for cameras and single-board computers, runs only TensorFlow Lite models that are fully 8-bit quantized and then compiled for it. Coral's documentation names two routes: quantization-aware training (recommended), or full-integer post-training quantization, which needs you to supply a representative dataset, the calibration set above. A shipped detector on such a device is therefore an INT8 model by construction, and its accuracy is only as good as that calibration data.
        </p>
      </InTheWild>
      <p>
        Try FP16 or BF16 first, since they often cost almost nothing in accuracy, then INT8. Speed work beyond precision: a smaller input resolution (cost scales with its square), pruning, <Term id="knowledge-distillation">distillation</Term> into a smaller model, batching where latency allows, and pipelining pre- and post-processing with inference. For the memory hierarchy, roofline reasoning and writing your own kernels (CUDA, Triton), see <a href={`${import.meta.env.BASE_URL}../hpc-course/`}>From SISD to Silicon</a>, the sibling course.
      </p>
      <ReadingPaper
        paper="Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference (Jacob et al., CVPR 2018)"
        href="https://arxiv.org/abs/1712.05877"
        read={[
          'Section 2.1 (Quantization scheme), one equation: a real value is a scale times an integer minus a zero point. Read how the zero point makes real 0 exactly representable.',
          'Section 3 (Training with simulated quantization), the first two paragraphs and Figure 1.1: why post-training quantization hurts small models, and what the fake-quantization nodes in the training graph do.',
          'Section 4.2.1 (MobileNets on ImageNet) with Figure 1.1c: the latency-versus-accuracy plot is the real argument.',
        ]}
        skip={[
          'Sections 2.2 to 2.4 (integer-only matrix multiplication, zero-point handling, fused layers) unless you write kernels. They explain how the hardware gets its speed.',
          'Section 3.1 (learning ranges), Section 3.2 (batch-norm folding) and Sections 4.3 to 4.5 (detection and face experiments) on a first pass.',
        ]}
        notation={[
          [<M key="a">{String.raw`r`}</M>, <M key="a2">{String.raw`x`}</M>, 'the real (float) value'],
          [<M key="b">{String.raw`q`}</M>, <M key="b2">{String.raw`\mathrm{round}(x/s)`}</M>, 'the stored integer; the paper writes r = S(q - Z)'],
          [<M key="c">{String.raw`S`}</M>, <M key="c2">{String.raw`s`}</M>, 'scale: the real size of one integer step'],
          [<M key="d">{String.raw`Z`}</M>, 'zero point', 'the integer that stands for real 0 (the formula q = round(x / s) on this page has Z = 0)'],
          ['activation range [a, b]', 'calibration range', 'the min and max a tensor is clamped to; set by calibration, or learned in training'],
          ['simulated quantization', 'fake quantization in QAT', 'round and clamp in the forward pass, gradients passed straight through'],
        ]}
        keyFigure={
          <p>
            Figure 1.1: panel a is the integer-only inference graph, panel b is the training graph with the same rounding simulated in floating point, and panel c is the result. Compare a and b: the training graph has extra weight-quant and act-quant nodes, and nothing else differs.
          </p>
        }
        claims={[
          ['8-bit integer-only inference gives a better latency-versus-accuracy trade-off than float on phone CPUs.', 'Section 4.2.1 and Figure 1.1c: for MobileNets on a Snapdragon 835 LITTLE core, an accuracy gap of about 10 percent in favour of the 8-bit models at the 33 ms needed for 30 fps.'],
          ['Training with simulated quantization keeps the loss small.', 'Table 4.1: ResNet-50 on ImageNet falls from 76.4% in float to 74.9% integer-quantized, ResNet-100 from 78.0% to 76.6%.'],
          ['Quantizing after training works for large models but not for small ones.', 'Section 3: for small networks it can cause large drops, from weight ranges that differ by more than 100 times across output channels and from outlier weights that stretch the range.'],
        ]}
      />

      <H3>Edge hardware</H3>
      <p>
        The targets are broad. NVIDIA Jetson Orin modules (often with DeepStream for multi-stream video pipelines), phone NPUs, Hailo accelerators, and x86 CPUs running OpenVINO or ONNX Runtime. Each is defined by the same budgets: latency, power, memory, and thermals, and the camera pipeline around the model (decode, resize, color conversion) takes real time too. At 30 FPS you have 33 ms per frame for everything.
      </p>
      <p>
        Before buying hardware, estimate. FLOPs per frame scale with the square of input resolution: a model at 28 GFLOPs for 640 x 640 is 28 x (960/640)^2 = 63 GFLOPs at 960 x 960. Divide by the device's <em>effective</em> throughput (never the datasheet peak; real models reach a fraction of it). On a device achieving 6 effective TFLOPS in FP16, that is 63 / 6000 = 10.5 ms of compute, plus a few ms of overhead. The widget below does this arithmetic. Its device numbers are made-up, round illustrations of each device class, not benchmarks.
      </p>

      <M11Budget />

      <Note kind="warn" label="Rough planning only">
        <p>
          Real latency depends on operator coverage, memory bandwidth, clocks and thermal throttling, batch size, and the runtime. The calculator ignores bandwidth and fusion entirely. Use it to shortlist hardware and model sizes, then measure the actual engine on the actual device, with the real camera pipeline, at sustained load.
        </p>
      </Note>

      <H3>Monitoring and drift</H3>
      <p>
        Shipping is the start of the next phase. Log things that need no labels: input statistics (brightness, blur, resolution), confidence histograms, predicted class frequencies, per-stage latency, and how often the system rejects or falls back. <Term id="data-drift">Drift</Term> comes from a camera or lighting change, new products or foods, seasonal shifts, and firmware updates. You detect it by comparing recent distributions against a reference window, on raw statistics, on model scores, or on embeddings.
      </p>
      <Code lang="python" file="drift_check.py">{String.raw`
import numpy as np
from scipy.stats import ks_2samp

rng = np.random.default_rng(0)
ref = rng.normal(0.50, 0.10, 5000)      # e.g. mean image brightness at training time
good = rng.normal(0.50, 0.10, 2000)     # production, same camera
bad = rng.normal(0.42, 0.13, 2000)      # production, lighting changed

def psi(ref, cur, bins=10):
    edges = np.quantile(ref, np.linspace(0, 1, bins + 1))
    edges[0], edges[-1] = -np.inf, np.inf
    r = np.histogram(ref, edges)[0] / len(ref)
    c = np.histogram(cur, edges)[0] / len(cur)
    r, c = np.clip(r, 1e-4, None), np.clip(c, 1e-4, None)
    return float(((c - r) * np.log(c / r)).sum())

for name, cur in [("same camera", good), ("lighting shift", bad)]:
    stat, pval = ks_2samp(ref, cur)
    print(f"{name:15s} PSI {psi(ref, cur):.3f}   KS {stat:.3f} (p={pval:.2g})")
print("rule of thumb: PSI < 0.1 stable, 0.1 to 0.25 watch, > 0.25 investigate")
`}</Code>
      <Walk>
        <Walk.Step>PSI (population stability index) bins the reference feature by its own quantiles and sums <M>{String.raw`(c_i-r_i)\ln(c_i/r_i)`}</M> over the bins, where <M>r_i</M> and <M>c_i</M> are the reference and current bin fractions. Common rules of thumb are below 0.1 stable and above 0.25 worth investigating.</Walk.Step>
        <Walk.Step>The two-sample Kolmogorov-Smirnov statistic is the largest gap between the two empirical CDFs. With thousands of samples even tiny shifts have tiny p-values, so read the statistic, not only the p-value.</Walk.Step>
        <Walk.Step>The same camera gives PSI near 0 and a small KS value. The shifted lighting gives a PSI well above 0.25.</Walk.Step>
      </Walk>
      <p>
        Alerts should lead to action. Send a sampled slice for human review, feed corrected samples back into the labeling loop, and version every model together with the data and thresholds that produced it. Roll out through canary releases (a few devices first) with a tested rollback.
      </p>

      <Note kind="key" label="In practice">
        <ul>
          <li>Write preprocessing once, test it with saved tensors, and split data by site so the number you quote is the one production will see.</li>
          <li>Try FP16 before INT8. For INT8, calibrate on deployment frames and compare against FP32 on every slice.</li>
          <li>Budget the whole pipeline on the real device, including decode, resize and NMS, not the engine alone.</li>
          <li>Monitor label-free input statistics and score distributions together, because a model can stay confident while its inputs change. Version the model with its data and thresholds, and roll out in canaries.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the calculator, choose Medium, FP32, CPU and 30 FPS target. Which single change (precision, resolution, device, model) gets closest to the target, and which gets there at the lowest weight memory?</li>
        <li>Sweep resolution with Play on the Jetson-class device in FP16. At which resolution does Large fall below 30 FPS?</li>
        <li>In <code>group_split.py</code>, replace <code>GroupShuffleSplit</code> with <code>train_test_split</code> and recompute the shared-store set. How many stores are shared?</li>
        <li>In <code>drift_check.py</code>, make the shift smaller (mean 0.47) and see where PSI crosses 0.1.</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference', href: 'https://arxiv.org/abs/1712.05877', why: 'the scheme behind most INT8 toolchains; Section 2.1 and Figure 1.1 are short.' },
          { title: 'ONNX Runtime: Quantize ONNX models', href: 'https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html', why: 'official guide to the static and dynamic quantization used in quantize_int8.py, with calibration options.' },
          { title: 'Coral: TensorFlow models on the Edge TPU', href: 'https://coral.ai/docs/edgetpu/models-intro/', why: 'a hardware vendor spelling out exactly what a fully INT8 model must satisfy and what falls back to the CPU.' },
        ]}
      />

      <Checks>
        <Check q="A detector scores 0.9 mAP on a random split and 0.6 on a split by store. What happened, and what would you change in your data pipeline?">
          <p>
            The random split leaked near-duplicate frames and site-specific backgrounds from training into validation, so 0.9 measured memorization of the stores. The store-wise 0.6 is the honest estimate for new stores. Change the pipeline to split by store (or camera and day) everywhere, assert in CI that train and validation share no group, and collect more stores rather than more frames per store. Keep a held-out set of whole stores as a golden set.
          </p>
        </Check>
        <Check q="INT8 PTQ drops accuracy on small objects only. What would you try, in order, before moving to QAT?">
          <p>
            First, improve calibration: use more and more representative frames, include scenes with small objects, and try a different calibration method (percentile or entropy instead of min-max). Second, keep the sensitive layers in FP16 (detection head, first and last layers, high-resolution feature levels) with mixed precision. Third, quantize weights per channel and check that outlier channels are not dominating the scales. Fourth, raise the input resolution slightly if latency allows. QAT is the next step if these fall short, since it costs a training run.
          </p>
        </Check>
        <Check q="List three signals you would log from a deployed fall-detection camera that do not need new labels, and what each would warn you about.">
          <p>
            Mean frame brightness and a sharpness measure warn about lighting or lens changes (a dirty or moved camera). The histogram of detection and pose-keypoint confidence warns about a shift in what the model sees; a slow drop in confidence is an early drift sign. The daily alert rate per camera warns about both false alarms (a sudden jump, for example from a new curtain) and missed events (a drop to zero, for example a dead stream). Frame rate and stage latency catch a pipeline fault.
          </p>
        </Check>
        <Check q="Using the calculator's formulas, estimate latency for a 79 GFLOPs (at 640) model at 960 x 960 on a device with 8 effective TFLOPS and 3 ms overhead.">
          <p>
            FLOPs at 960 are 79 x (960/640)^2 = 79 x 2.25 = 177.75 GFLOPs. Compute time is 177.75 / 8000 s = 22.2 ms. Adding 3 ms overhead gives about 25.2 ms, or roughly 40 FPS at batch 1, provided the real device sustains 8 TFLOPS on this model, which you must measure.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
