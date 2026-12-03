import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import '../fall.css'

const STAGES: [string, number][] = [['capture', 5], ['detector', 8], ['tracker', 1], ['pose', 6], ['model', 0.5]]

export default function F05PrivacyAndEdge() {
  return (
    <div className="fall">
      <Refresher>
        <p>
          This chapter packages the pipeline of <Link to="/deep/fall/02-pose-and-tracking">chapter 02</Link> and the alert logic of <Link to="/deep/fall/04-false-alarms#confirmation-and-escalation">chapter 04</Link> for a small device. It relies on the sensors and infrared imaging of <Link to="/course/01-2-calibration-and-back-projection#sensors-color-and-exposure">lesson 01.2</Link>, and on the export, quantization and edge-hardware sections of <Link to="/course/11-shipping-vision#quantization-and-speed">module 11</Link>.
        </p>
      </Refresher>
      <p>
        A fall detector watches people in their bedrooms and bathrooms. That is acceptable only if the design makes the invasive outcome impossible, not just unlikely. This chapter turns privacy into architecture, compares sensors that avoid images altogether, and shows how the pipeline runs on a small device in the room, with INT8 quantization and a C++ inference loop.
      </p>

      <H3>Privacy by design</H3>
      <p>
        The strongest privacy control is to keep the pixels where they are made. <strong><Term id="privacy-by-design">Process on the device</Term>.</strong> The camera sensor, detector, tracker, pose model and fall classifier all run in the room, and only a minimal alert leaves it: a time stamp, a room id, a score and, if the product needs it, a short pose trace. No raw video is stored or sent. That one decision removes whole classes of breaches, because there is nothing to leak from a cloud store that never had the video.
      </p>
      <Fig
        wide
        caption={
          <>
            <strong>The privacy boundary.</strong> Everything that touches pixels sits inside the dashed box on the device. The only thing crossing the boundary is a small event record with no image. A guard at the boundary enforces that in code.
          </>
        }
      >
        <svg viewBox="0 0 640 190" role="img" aria-label="Pipeline inside a dashed device boundary: camera, detector, tracker, pose, classifier. After the classifier an event guard produces a small event record that leaves the boundary toward the caregiver or monitoring centre. A crossed-out arrow shows that raw video does not leave.">
          <defs>
            <marker id="f5a1" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah" d="M0,0 L10,5 L0,10 z" /></marker>
            <marker id="f5a2" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah-acc" d="M0,0 L10,5 L0,10 z" /></marker>
          </defs>
          <rect className="s-pend" x={10} y={20} width={470} height={130} rx={8} />
          <text className="t t-s" x={20} y={38}>device in the room: pixels live here</text>
          {['camera', 'detector', 'tracker', 'pose', 'fall model'].map((n, i) => (
            <g key={n}>
              <rect className={i === 4 ? 's-acc' : 's-box'} x={20 + i * 92} y={64} width={80} height={40} rx={6} />
              <text className="t t-s mid" x={60 + i * 92} y={88}>{n}</text>
              {i < 4 && <line className="s-line" x1={100 + i * 92} y1={84} x2={110 + i * 92} y2={84} markerEnd="url(#f5a1)" />}
            </g>
          ))}
          <rect className="s-heat" x={490} y={64} width={140} height={40} rx={6} />
          <text className="t t-s mid" x={560} y={82}>event record</text>
          <text className="t t-s mid" x={560} y={96}>no pixels</text>
          <line className="s-lineacc" x1={468} y1={84} x2={488} y2={84} markerEnd="url(#f5a2)" />
          <text className="t t-s" x={20} y={134}>raw frames and crops: RAM only, never written to disk</text>
          <text className="t t-s" x={20} y={176}>to caregiver app or monitoring centre: time, room, score, short pose trace</text>
        </svg>
      </Fig>
      <p>The options, from most to least private:</p>
      <ul>
        <li><strong>Skeleton only.</strong> Output keypoints and scores, never images. Caregivers see a stick figure and a time, which is enough to know that a fall is suspected. It does not show faces, clothing or the room.</li>
        <li><strong>Blurred or masked review clips.</strong> If a human must confirm an alert, show a clip with faces and bodies masked. This helps you debug false alarms without exposing people.</li>
        <li><strong>Short encrypted clips, with explicit consent.</strong> Where the product needs video evidence, keep clips short, encrypt them on the device, and release them only on an alert and under a stated purpose.</li>
        <li><strong>Strict retention.</strong> Decide how long events are kept (the example below says 30 days), write it into the event, and enforce it with a scheduled deletion job that is tested.</li>
      </ul>
      <p>
        Add consent, access control and an audit log. Who may see events, who accessed which, and when. Bathrooms and bedrooms need a privacy review of their own, and often a non-camera sensor. The user should see the camera's state (on, off, privacy mode) on the device itself, not only in an app. Regulations differ by market, so ask your legal and clinical advisers which health-data and privacy laws apply where you deploy (consent, data minimization, retention limits, rights of access and deletion) and design for the strictest, not the average.
      </p>
      <Code lang="python" file="emit_event.py">{String.raw`
import json, time, hashlib

RETENTION_DAYS = 30            # decide it, write it down, and enforce it in code

def make_event(track_id, fall_score, tta_s, hip_height, torso_deg, room, pose_tail):
    """What leaves the device when a fall alert fires. No pixels: a room id, scores, and a short pose trail."""
    return {
        "type": "fall_suspected",
        "ts": int(time.time()),
        "room": room,                                        # a zone label, not a face or a name
        "score": round(float(fall_score), 3),
        "time_to_alert_s": round(float(tta_s), 1),
        "evidence": {"hip_height": round(hip_height, 2), "torso_deg": round(torso_deg)},
        "pose_tail": [[round(x), round(y)] for x, y in pose_tail],   # last 17 keypoints only, pixels
        "retention_days": RETENTION_DAYS,
    }

def assert_pose_only(event):
    """Guard at the network boundary: refuse anything that could be an image."""
    blob = json.dumps(event)
    assert len(blob) < 4096, "event too large to be metadata"
    for key in ("image", "frame", "jpeg", "video", "thumbnail"):
        assert key not in blob.lower(), f"forbidden field: {key}"
    return blob

ev = make_event(7, 0.93, 9.5, 0.09, 85, "living_room", [(310 + i, 200 - 3 * i) for i in range(17)])
blob = assert_pose_only(ev)
print(len(blob), "bytes:", blob[:110], "...")
print("audit id:", hashlib.sha256(blob.encode()).hexdigest()[:12])
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>make_event</code> defines the entire outbound schema. Everything in it is a number or a label. The room is a zone name, not a name of a person, and the pose tail is 17 keypoint pairs, which is a stick figure.</Walk.Step>
        <Walk.Step><code>assert_pose_only</code> is the guard at the network boundary. It rejects events that are too large to be metadata (an image would be thousands of bytes more) and any field whose name suggests an image. It is deliberately crude: the point is that a code path that tries to attach a frame fails in tests.</Walk.Step>
        <Walk.Step>The event is 398 bytes. The hash is an example of an audit entry that lets you prove later which record was sent without storing its content twice.</Walk.Step>
      </Walk>
      <Note kind="warn">
        <p>To check the promise "no raw video leaves the room", test it from the outside: capture the device's network traffic during a fall and a normal day and confirm that nothing but small event records and health pings appear. Also check logs, crash dumps, debug builds and over-the-air update channels, because those are where frames leak in practice.</p>
      </Note>

      <H3>Alternative sensors</H3>
      <p>
        Depth, thermal and radar sensors avoid recognizable images and, for the latter two, work in the dark. Each has its own cost, range and clutter issues. (Image formation and sensors: <Link to="/course/01-1-the-camera-model">lesson 01.1</Link> and <Link to="/course/01-2-calibration-and-back-projection#sensors-color-and-exposure">lesson 01.2</Link>.) Compare them on what matters for this product:
      </p>
      <Table label="Sensor comparison">
        <thead>
          <tr><th>Sensor</th><th>Privacy</th><th>Night use</th><th>Occlusion and clutter</th><th>Cost and data</th></tr>
        </thead>
        <tbody>
          <tr><td>RGB camera</td><td>Weak: faces and rooms are visible</td><td>Poor without light</td><td>Furniture blocks the view</td><td>Cheapest. Most models and datasets.</td></tr>
          <tr><td>Infrared-capable RGB</td><td>Weak, same as RGB</td><td>Good with an IR illuminator</td><td>Same as RGB, plus glare and reflections</td><td>Cheap. Models need IR examples.</td></tr>
          <tr><td>Depth (structured light, time of flight)</td><td>Better: shape without texture, though body shape is still sensitive</td><td>Works in the dark</td><td>Sunlight and shiny surfaces cause errors, limited range</td><td>Moderate. Fewer pretrained pose models.</td></tr>
          <tr><td>Thermal (low-resolution)</td><td>Good: no faces, only heat shapes</td><td>Works in the dark</td><td>Warm objects, sun and heaters confuse it. Low resolution limits pose.</td><td>Moderate to high. Little pose data.</td></tr>
          <tr><td>mmWave radar</td><td>Strong: no image at all</td><td>Works in the dark</td><td>Passes through some materials. Multipath from walls and metal, coarse spatial detail.</td><td>Moderate. Models and data are sensor-specific.</td></tr>
        </tbody>
      </Table>
      <p>
        These are generalizations, and vendor and sensor generations differ, so pilot before committing. A pragmatic design fuses them: a privacy-friendly sensor (radar or thermal) in the bathroom and bedroom, and camera pose in the common rooms where the cameras are acceptable and the data is better. Everything on the page that follows assumes a camera, but the alert logic of <Link to="/deep/fall/04-false-alarms">chapter 04</Link> does not depend on which sensor produced the fall score.
      </p>

      <H3>The on-device pipeline</H3>
      <p>
        The stages on a Jetson-class device (such as a Jetson Orin module) are: capture, person detector, tracker, pose model, temporal model and alert logic. You can write the loop yourself or use DeepStream for the video part and a custom plug-in for the rest. The design decisions are about <em>scheduling</em>:
      </p>
      <Table label="Scheduling decisions for the on-device pipeline">
        <thead>
          <tr><th>Stage</th><th>How often</th><th>Why</th></tr>
        </thead>
        <tbody>
          <tr><td>Detector</td><td>Every 1 to 3 frames</td><td>The tracker's motion model carries boxes between detections. Run it every frame when a person is near the floor or lost.</td></tr>
          <tr><td>Tracker</td><td>Every frame</td><td>Cheap (CPU), needed for stable ids.</td></tr>
          <tr><td>Pose</td><td>Every frame, per track</td><td>The temporal model needs a dense signal. Crop size is fixed, so cost scales with people, not pixels.</td></tr>
          <tr><td>Temporal model</td><td>Every stride (about 0.5 s)</td><td>One tiny forward pass per track per stride.</td></tr>
          <tr><td>Alert logic</td><td>Per decision</td><td>Negligible cost. Must be deterministic and logged.</td></tr>
        </tbody>
      </Table>
      <p>
        Latency is the sum of stage times, and in a pipelined design throughput is set by the slowest stage:
      </p>
      <Math>{String.raw`\text{latency} = \sum_i t_i, \qquad \text{throughput} = \frac{1}{\max_i t_i}\;\;\text{(pipelined)}`}</Math>
      <Fig
        wide
        caption={
          <>
            <strong>An assumed time budget per frame.</strong> The stage times are placeholders for the design, not measurements. The per-frame latency is 20 ms and the slowest stage is 8 ms, so a pipelined loop sustains over 100 frames per second. With four 20 fps cameras that share the device (80 frames per second, 12.5 ms per frame) the slowest stage still fits with headroom, which is the number you re-measure on the real hardware.
          </>
        }
      >
        <svg viewBox="0 0 640 150" role="img" aria-label="Horizontal bar of five stage times that sum to 20 milliseconds: capture 5, detector 8, tracker 1, pose 6 and temporal model and alert under 1. The detector is highlighted as the slowest stage.">
          {STAGES.map(([n, ms], i) => {
            const x0 = 30 + STAGES.slice(0, i).reduce((s, a) => s + a[1] * 26, 0)
            const w = ms * 26 < 6 ? 6 : ms * 26
            return (
              <g key={n}>
                <rect className={n === 'detector' ? 's-heat' : 's-acc'} x={x0} y={40} width={w} height={40} rx={3} />
                <text className="t t-s mid" x={x0 + w / 2} y={62}>{ms}</text>
                <text className="t t-s mid" x={x0 + w / 2} y={100 + (i % 2) * 14}>{n}</text>
              </g>
            )
          })}
          <text className="t t-s" x={30} y={28}>ms per frame (assumed): latency sum is 20 ms</text>
          <line className="s-line s-dash" x1={30 + 12.5 * 26} y1={30} x2={30 + 12.5 * 26} y2={90} />
          <text className="t t-s t-heat" x={30 + 12.5 * 26 + 4} y={28}>12.5 ms: budget, 4 cameras at 20 fps</text>
          <text className="t t-s" x={30} y={140}>pipelined throughput = 1 / 8 ms = 125 frames per second</text>
        </svg>
      </Fig>
      <p>
        Watch memory and thermal limits: a small enclosure in a warm room throttles the device after minutes, which shows up as a sudden rise in frame times, so test with the lid on in the hottest realistic condition. Add a watchdog that restarts a stalled stage, make the device useful offline (alerts queue locally and send when the network returns), and support over-the-air updates for models and thresholds with a rollback path and a staged rollout, because a bad threshold update is a safety incident.
      </p>

      <H3>Quantization and throughput</H3>
      <p>
        INT8 <Term id="quantization">quantization</Term> stores weights and activations as 8-bit integers. The <Term id="post-training-quantization">post-training</Term> route used here needs no retraining. A symmetric quantizer picks a scale <M>s</M> from the range and rounds:
      </p>
      <Math>{String.raw`s = \frac{\max|x|}{127}, \qquad q = \operatorname{clip}\!\big(\operatorname{round}(x/s),\,-127,\,127\big), \qquad \hat{x} = s\,q`}</Math>
      <p>
        Worked example: weights in <M>[-1.27, 1.27]</M> give <M>s = 0.01</M>. The weight 0.4137 becomes <M>q = 41</M> and dequantizes to 0.41, an error of 0.0037, which is at most <M>s/2 = 0.005</M>. A tensor with one large outlier gets a coarse scale and loses precision everywhere else, which is why calibration matters. Dynamic quantization computes activation scales at run time. Static or TensorRT-style INT8 fixes them ahead of time from a calibration set, so that set must be representative: include night and infrared frames, clutter and people lying down, not only daytime standing people. TensorRT builds INT8 engines either from a calibration set or from a model with explicit quantize and dequantize nodes, and the recommended route depends on the version, so check the current developer guide.
      </p>
      <p>
        Check accuracy <em>per stage and at the event level</em>. A detector with unchanged mAP can still change how often it detects a lying person, and a pose model can keep its average accuracy while the keypoint noise on small, low-contrast bodies goes up. Noisy keypoints lead straight to velocity noise and false alarms, as <Link to="/deep/fall/02-pose-and-tracking">chapter 02</Link> showed. The end test is to run the float and INT8 pipelines on the same recorded clips and compare the event lists, as in <Link to="/course/11-shipping-vision">module 11</Link>. Dynamic INT8 on a small model is shown below, along with an <Term id="onnx">ONNX</Term> export that feeds ONNX Runtime or <Term id="tensorrt">TensorRT</Term>.
      </p>
      <GoesWrong
        title="A quantized pose model loses keypoint precision at night"
        symptom={<>Float and INT8 agree on daytime clips, but on infrared night footage the keypoints jitter, velocity noise rises and false alarms appear only after dark.</>}
        cause={<>The activation scales were calibrated on daytime frames. Infrared frames have low contrast, so heatmap peaks are weak and use only a few of the 256 integer levels. In a toy check (1D heatmap, peak 0.04 against a scale set for peak 1.0, so the peak spans 5 levels) the mean keypoint error grew from 0.08 to 0.23 heatmap cells, about three times. Real networks differ, but the mechanism is the same.</>}
        fix={<>Build the calibration set from the deployment mix: night, infrared, clutter and lying people. Compare float and INT8 keypoints and event lists on night clips separately, and keep the first diverging stage in FP16.</>}
      />
      <Code lang="python" file="quantize.py">{String.raw`
import io, os, tempfile, time
import numpy as np
import torch, torch.nn as nn
from torch.ao.quantization import quantize_dynamic

torch.manual_seed(0)
# Pick an INT8 backend that this build has: fbgemm on x86, qnnpack on ARM (Apple silicon, many edge CPUs)
torch.backends.quantized.engine = "fbgemm" if "fbgemm" in torch.backends.quantized.supported_engines else "qnnpack"

class FallGRU(nn.Module):
    def __init__(self, d_in=52, hid=48):
        super().__init__()
        self.gru = nn.GRU(d_in, hid, batch_first=True)
        self.head = nn.Linear(hid, 1)
    def forward(self, x):
        out, _ = self.gru(x)
        return self.head(out[:, -1]).squeeze(-1)

# Toy task so the weights mean something: "positive" if the hip-height channel dropped fast during the window
def batch(n):
    x = torch.randn(n, 30, 52) * 0.3
    drop = torch.rand(n) < 0.4
    x[drop, 10:20, 51] -= torch.linspace(0, 0.5, 10)       # channel 51 is hip height, as in the training script
    return x, drop.float()

model = FallGRU()
opt = torch.optim.Adam(model.parameters(), lr=5e-3)
for _ in range(150):
    x, y = batch(64)
    loss = nn.functional.binary_cross_entropy_with_logits(model(x), y)
    opt.zero_grad(); loss.backward(); opt.step()
model.eval()

# Dynamic INT8: weights are stored as int8, activations are quantized on the fly. Supported for GRU and Linear.
q = quantize_dynamic(model, {nn.GRU, nn.Linear}, dtype=torch.qint8)

def size_kb(m):
    buf = io.BytesIO(); torch.save(m.state_dict(), buf); return buf.tell() / 1024

x, y = batch(2000)
with torch.no_grad():
    s32, s8 = torch.sigmoid(model(x)), torch.sigmoid(q(x))
print(f"size: fp32 {size_kb(model):.1f} KB, int8 {size_kb(q):.1f} KB")
print(f"max |score difference| {float((s32 - s8).abs().max()):.4f}")
for thr in (0.5, 0.8):
    same = ((s32 > thr) == (s8 > thr)).float().mean().item()
    print(f"decisions that agree at threshold {thr}: {same:.4f}   accuracy fp32 {((s32 > .5) == (y > .5)).float().mean():.3f}  int8 {((s8 > .5) == (y > .5)).float().mean():.3f}")

def ms(m, reps=200):
    xb = torch.randn(1, 30, 52)
    with torch.no_grad():
        for _ in range(20): m(xb)
        t = time.perf_counter()
        for _ in range(reps): m(xb)
    return (time.perf_counter() - t) / reps * 1000
print(f"latency per window on this CPU: fp32 {ms(model):.3f} ms, int8 {ms(q):.3f} ms (do not extrapolate to a Jetson)")

# ONNX export of the float model, as the input for TensorRT or ONNX Runtime
path = os.path.join(tempfile.mkdtemp(), "fall_gru.onnx")
torch.onnx.export(model, torch.randn(1, 30, 52), path, input_names=["window"], output_names=["logit"], opset_version=17, dynamo=False,
                  dynamic_axes={"window": {0: "batch"}, "logit": {0: "batch"}})
import onnxruntime as ort
sess = ort.InferenceSession(path, providers=["CPUExecutionProvider"])
out = sess.run(None, {"window": x[:5].numpy()})[0]
print("onnxruntime vs torch max abs logit diff:", float(np.abs(out - model(x[:5]).detach().numpy()).max()))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The first lines pick a quantized engine that this PyTorch build offers: <code>fbgemm</code> on x86 and <code>qnnpack</code> on ARM. Without one, <code>quantize_dynamic</code> fails with "NoQEngine".</Walk.Step>
        <Walk.Step>A toy task gives the GRU meaningful weights: positive when the hip-height channel drops during the window. <code>quantize_dynamic</code> then replaces the GRU and Linear weights with INT8 versions and quantizes activations on the fly.</Walk.Step>
        <Walk.Step>The size goes from 60 KB to 20 KB (about 3 times smaller), the largest score difference is 0.035, and 99.8% of decisions at threshold 0.5 agree, with the same accuracy on the toy task (0.895 and 0.896). That agreement check is the model-level version of "do the events still match".</Walk.Step>
        <Walk.Step>On this laptop CPU the INT8 model is not faster (1.5 ms against 1.1 ms). For a model this small the conversion overhead dominates, and the CPU may not have a fast INT8 path for recurrent layers. Measure on the target device and do not assume that INT8 means faster.</Walk.Step>
        <Walk.Step><code>torch.onnx.export</code> writes an ONNX file with a dynamic batch axis, and ONNX Runtime reproduces the PyTorch logits to about 5e-7. The ONNX file is the usual input for TensorRT.</Walk.Step>
      </Walk>

      <H3>A C++ deployment note</H3>
      <p>
        Python is right for training and prototyping. On the device, C++ gives lower overhead, direct integration with TensorRT and GStreamer, predictable memory and no interpreter to ship. A typical structure is a capture thread that fills a bounded queue, an inference thread that owns the CUDA stream and the engines, and a small alert state machine that runs on the results. Use a lock-free or bounded queue between stages and drop the oldest frame when the consumer falls behind, because a fall detector prefers a recent frame to a complete history.
      </p>
      <p>
        The sketch below follows the TensorRT 10 C++ API: <code>nvinfer1::IRuntime</code> deserializes a serialized engine with <code>deserializeCudaEngine</code>, the engine creates an <code>IExecutionContext</code> with <code>createExecutionContext</code>, tensors are bound by <em>name</em> with <code>setTensorAddress</code>, and the work is launched on a CUDA stream with <code>enqueueV3</code>. The older binding-index calls were removed in TensorRT 10.
      </p>
      <Code lang="cpp" file="pose_trt.cpp">{String.raw`
#include <NvInfer.h>
#include <cuda_runtime_api.h>
#include <fstream>
#include <iostream>
#include <memory>
#include <vector>

struct Logger : nvinfer1::ILogger {
    void log(Severity s, const char* msg) noexcept override {
        if (s <= Severity::kWARNING) std::cerr << msg << "\n";
    }
} gLogger;

// Read a serialized engine built offline (trtexec or the builder API).
static std::vector<char> readFile(const char* path) {
    std::ifstream f(path, std::ios::binary | std::ios::ate);
    std::vector<char> buf(static_cast<size_t>(f.tellg()));
    f.seekg(0);
    f.read(buf.data(), buf.size());
    return buf;
}

struct PoseModel {
    std::unique_ptr<nvinfer1::IRuntime> runtime;
    std::unique_ptr<nvinfer1::ICudaEngine> engine;
    std::unique_ptr<nvinfer1::IExecutionContext> ctx;
    void* dIn = nullptr;   // device buffers, allocated once
    void* dOut = nullptr;
    size_t inBytes = 0, outBytes = 0;
    cudaStream_t stream{};

    bool load(const char* planPath, size_t inB, size_t outB) {
        auto blob = readFile(planPath);
        runtime.reset(nvinfer1::createInferRuntime(gLogger));
        engine.reset(runtime->deserializeCudaEngine(blob.data(), blob.size()));
        if (!engine) return false;
        ctx.reset(engine->createExecutionContext());
        inBytes = inB; outBytes = outB;
        cudaMalloc(&dIn, inBytes);
        cudaMalloc(&dOut, outBytes);
        cudaStreamCreate(&stream);
        // Bind every I/O tensor by name. Print the names once so you can match them to the ONNX graph.
        for (int i = 0; i < engine->getNbIOTensors(); ++i) {
            const char* name = engine->getIOTensorName(i);
            bool isInput = engine->getTensorIOMode(name) == nvinfer1::TensorIOMode::kINPUT;
            ctx->setTensorAddress(name, isInput ? dIn : dOut);
            std::cout << (isInput ? "input  " : "output ") << name << "\n";
        }
        return true;
    }

    // One crop in (already resized and normalized, on the host), 17 keypoints out.
    bool infer(const float* hostIn, float* hostOut) {
        cudaMemcpyAsync(dIn, hostIn, inBytes, cudaMemcpyHostToDevice, stream);
        if (!ctx->enqueueV3(stream)) return false;               // asynchronous launch on our stream
        cudaMemcpyAsync(hostOut, dOut, outBytes, cudaMemcpyDeviceToHost, stream);
        cudaStreamSynchronize(stream);                             // use events or double buffering in production
        return true;
    }
};

// Sketch of the loop: pop a crop from the capture queue, run pose, push keypoints to the tracker thread.
// while (running) { auto crop = queue.pop(); model.infer(crop.data(), kp); out_queue.push(kp); }
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>A <code>Logger</code> is required to create the runtime. Keep it quiet except for warnings, because a verbose logger in a real-time loop is a latency source.</Walk.Step>
        <Walk.Step><code>createInferRuntime</code> returns an <code>IRuntime</code>. <code>deserializeCudaEngine</code> turns the plan bytes into an <code>ICudaEngine</code>. The plan is built offline for this device and TensorRT version, so ship the build step with the model, not the plan alone.</Walk.Step>
        <Walk.Step><code>createExecutionContext</code> holds the per-inference state. The engine is shared, and each concurrent stream needs its own context.</Walk.Step>
        <Walk.Step><code>getNbIOTensors</code>, <code>getIOTensorName</code> and <code>getTensorIOMode</code> let you find tensors by name, and <code>setTensorAddress</code> binds device memory. If the input shape is dynamic you also call <code>setInputShape</code> before enqueueing.</Walk.Step>
        <Walk.Step><code>enqueueV3(stream)</code> launches the network asynchronously. Copies and kernel launch are ordered on one stream, so a single synchronize at the end is enough. Production code uses pinned host memory and double buffering so the copy of the next frame overlaps the compute of the current one.</Walk.Step>
      </Walk>
      <p>
        Port and test the same way you validate quantization: run the C++ pipeline and the Python reference on recorded clips and compare the <em>event lists</em>, not only the keypoints. A deployment is not done until the same clips produce the same alerts at the same times, within a small tolerance, on the actual device, with the lid on.
      </p>

      <Note kind="key" label="In practice">
        <ul>
          <li>Make privacy an architecture decision: process on the device, send only a small event record, and test the network traffic from outside.</li>
          <li>Choose radar or thermal for bathrooms and bedrooms, and a camera where it is accepted and data is better.</li>
          <li>Budget time per stage and size the device by the slowest stage, then re-measure with the lid on.</li>
          <li>Calibrate INT8 on night and lying-person data, and compare float and INT8 event lists on the same clips.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Jacob et al. (2018), Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference', href: 'https://arxiv.org/abs/1712.05877', why: 'The scheme behind most INT8 runtimes, with the scale and zero-point arithmetic.' },
          { title: 'NVIDIA TensorRT: Working with Quantized Types', href: 'https://docs.nvidia.com/deeplearning/tensorrt/latest/inference-library/work-quantized-types.html', why: 'The current official route to INT8 engines, including explicit quantization.' },
        ]}
      />

      <Checks>
        <Check q="Your design promises that no raw video leaves the room. Which parts of the system must be checked to make that true?">
          <p>Every path that can carry pixels: the network interfaces (capture traffic during a fall and a normal day), the event schema and its boundary guard, logs and crash dumps, debug and diagnostic modes, remote support tools, the over-the-air update channel, local storage (frames should never be written to disk), and any review-clip feature, which must be masked and consent-gated. Check the build in release configuration, because debug flags are the usual leak. Make the guard a test that fails the build if an image-like field appears.</p>
        </Check>
        <Check q="INT8 quantization leaves detector mAP unchanged but fall sensitivity drops. Where do you look?">
          <p>First the pose model: a small increase in keypoint error on lying or low-contrast bodies adds velocity noise and removes confident keypoints, so the features move. Second, the calibration set: if it lacked night, infrared or lying people, the activation scales are wrong exactly where falls happen. Third, the detector's recall on lying people at the operating threshold, which average mAP hides. Compare float and INT8 event lists on the same recorded clips, find the first stage where they diverge, and keep that stage in FP16.</p>
        </Check>
        <Check q="When would you choose a radar or thermal sensor over a camera, and what do you give up?">
          <p>Choose them for bathrooms and bedrooms, for residents who do not accept cameras, and for dark rooms where privacy is the main requirement: there are no recognizable images and they work at night. You give up spatial detail (a fine 17-keypoint skeleton is not available), public datasets and pretrained models, and you take on sensor-specific clutter (multipath for radar, heaters and sun for thermal). Expect to collect your own data, and expect a coarser fall feature set, such as height and motion energy.</p>
        </Check>
        <Check q="A detector takes 8 ms, pose 6 ms and capture 5 ms per frame. Is a four-camera device at 20 fps feasible if the stages are pipelined?">
          <p>The device must process 80 frames per second, which is 12.5 ms per frame. Pipelined, throughput is set by the slowest stage: 8 ms is under 12.5 ms, so it fits with about 36% headroom, assuming the GPU can truly run the stages concurrently. If they share the GPU, the sum matters instead: detector plus pose is 14 ms, over the budget. The two fixes are to run the detector on every second frame (average 4 ms, sum 10 ms) and to measure with all cameras running at once.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>Run <code>quantize.py</code> and change <code>hid</code> from 48 to 256. Compare the size ratio, the score difference and the latency. Larger layers benefit more from INT8.</li>
        <li>In <code>emit_event.py</code>, try adding a field called <code>thumbnail</code> to the event and watch the guard refuse it. Then change the guard to check by the value of the field and not only by its name.</li>
        <li>Compute the quantization error for the weight 0.437 with <M>s = 0.01</M>, then add an outlier of 12.7 to the tensor, so that <M>s = 0.1</M>, and recompute.</li>
        <li>Rebuild the time budget figure with your own numbers for pose (for example 12 ms) and compute the number of cameras one device can serve at 20 fps.</li>
      </TryIt>
    </div>
  )
}
