import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Term } from '../../../components'
import { AddRotations } from '../widgets/a6/AddRotations'
import { AxisAngle } from '../widgets/a6/AxisAngle'
import { FlowExp } from '../widgets/a6/FlowExp'
import { ManifoldFit } from '../widgets/a6/ManifoldFit'
import { RetractFig } from '../widgets/a6/figures'
import '../styles/a6.css'

const row = (paper: ReactNode, lesson: ReactNode, meaning: ReactNode): [ReactNode, ReactNode, ReactNode] => [paper, lesson, meaning]

export default function A6LieGroups() {
  return (
    <div className="a6">
      <Refresher>
        <p>
          From <Link to="/course/08-orthogonal-matrices#rotations-in-3d">lesson 08</Link>: a rotation matrix satisfies <M>{String.raw`R^\top R = I`}</M> and <M>{String.raw`\det R = +1`}</M>, so it keeps lengths and angles, and these matrices form the set SO(3). From <Link to="/course/16b-gauss-newton-and-lm#gauss-newton">lesson 16B</Link>: Gauss-Newton linearizes the residuals, solves a small linear system for a step, and adds the step to the parameters. Adding is the move this lesson replaces for rotations.
        </p>
      </Refresher>

      <p>
        A phone rides in a pocket while you track a person for fall detection, and its orientation is a 3×3 rotation matrix. Gauss-Newton wants to add a step to every parameter. What does adding a step to a rotation matrix do, and how do you update a rotation with a plain three-number step instead? The answer is a small piece of Lie theory: the matrix exponential, which turns three numbers into an exact rotation. By the end you can read the way SLAM and visual-inertial systems update their poses, and the paper that explains it.
      </p>

      <H3>Why you cannot add rotations</H3>
      <Note kind="question">
        <p>Take the rotation by +90° about z and the rotation by −90° about z. They turn opposite ways, so their average should be the identity, the orientation halfway between them. Entry by entry, what do you get?</p>
      </Note>
      <p>Write the two matrices out and average them entry by entry:</p>
      <Math>{String.raw`\frac12\left(\begin{bmatrix} 0 & -1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix} + \begin{bmatrix} 0 & 1 & 0 \\ -1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix}\right) = \begin{bmatrix} 0 & 0 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix}`}</Math>
      <p>
        This is not the identity. It sends the x axis and the y axis to zero, so it flattens a whole plane to a point. It is not even invertible, let alone a rotation. The reason is geometric: a rotation matrix is made of three unit-length, mutually perpendicular columns, and the average of two unit vectors that point different ways is shorter than 1. Rotations are closed under multiplication, because turning twice is a turn. They are not closed under addition. The set SO(3) is a curved surface sitting inside the 9-dimensional space of 3×3 matrices, the way a sphere sits inside 3D space, and a straight line between two points of a sphere leaves the sphere.
      </p>
      <p>
        The obvious repair is to store three angles instead of nine entries. Euler angles (yaw, pitch and roll) do that, but they break in a different way. In the common ZYX convention, <M>{String.raw`R = R_z(\text{yaw})\,R_y(\text{pitch})\,R_x(\text{roll})`}</M>. When the pitch reaches ±90°, the yaw axis and the roll axis point along the same line, so yaw and roll do the same job and one degree of freedom disappears. This is <Term id="gimbal-lock">gimbal lock</Term>, introduced in <Link to="/course/08-orthogonal-matrices#rotations-in-3d">lesson 08</Link>. The widget below shows the practical damage: near 90° pitch, a 1° physical turn needs an Euler-angle change of many degrees, and an optimizer that steps in angle space takes wild, unreliable steps.
      </p>
      <AddRotations />
      <p>
        Try three things. In the first mode, set the two angles to +90 and −90 and read the determinant of <M>{String.raw`R_1 + R_2`}</M> and the orthogonality error of the average: the average is far from a rotation, while the product <M>{String.raw`R_1R_2`}</M> stays orthogonal to machine precision. Next, press Step to sweep <M>{String.raw`R_2`}</M> and watch the filled square shrink as the two rotations disagree. Finally, switch to the Euler mode and press Step: the dot climbs steeply as the pitch approaches 90°.
      </p>
      <p>
        What we want is a way to describe a small change of rotation with three numbers that behave like ordinary coordinates, with no singularity nearby and an update that lands exactly on SO(3). The tool is the structure of a <Term id="lie-group">Lie group</Term>: a smooth curved set of matrices that is closed under multiplication and inverse. SO(3) is one. Its great property is that near any point it looks flat, so a flat three-number step can be wrapped onto the curved set exactly. That wrapping is the rest of this lesson.
      </p>
      <Math>{String.raw`R_1, R_2 \in SO(3) \;\Rightarrow\; R_1R_2 \in SO(3), \qquad R_1 + R_2 \notin SO(3) \text{ in general}`}</Math>
      <GoesWrong
        title="A rotation that drifts off SO(3)"
        symptom={<>After thousands of pose updates the camera model skews objects slightly, and <M>{String.raw`\lVert R^\top R - I \rVert_F`}</M> is around 1e-3 or worse, instead of 1e-16.</>}
        cause="R was updated by adding a step, or by multiplying by a first-order approximation such as I plus a skew matrix. Each update scales and shears the columns a little, and the errors accumulate instead of cancelling."
        fix="Update with an exact exponential map, so each factor is a true rotation. Renormalize occasionally (project onto the nearest rotation with the SVD, or normalize a quaternion) and log the orthogonality error so drift shows up in monitoring."
      />
      <Code lang="python" file="sum_of_rotations.py">{String.raw`import numpy as np
from scipy.spatial.transform import Rotation as Rot

def orth_err(M):
    return np.linalg.norm(M.T @ M - np.eye(3))      # Frobenius norm of M^T M - I

Rz_p = Rot.from_euler("z", 90, degrees=True).as_matrix()    # (3, 3)
Rz_m = Rot.from_euler("z", -90, degrees=True).as_matrix()   # (3, 3)
avg = (Rz_p + Rz_m) / 2
print("average of +90 and -90 about z:\n", avg.round(3))
print("avg @ e1 =", avg @ np.array([1.0, 0, 0]))           # e1 is squashed to zero

R1 = Rot.from_euler("z", 40, degrees=True).as_matrix()
R2 = Rot.from_euler("x", 70, degrees=True).as_matrix()
for name, M in [("R1 + R2", R1 + R2), ("(R1 + R2)/2", (R1 + R2) / 2), ("R1 @ R2", R1 @ R2)]:
    print(f"{name:12s} orth err = {orth_err(M):.2e}   det = {np.linalg.det(M):+.4f}")

# averaging with Log and Exp: average the axis-angle vectors, then map back
w1 = Rot.from_matrix(R1).as_rotvec()                  # (3,)
w2 = Rot.from_matrix(R2).as_rotvec()                  # (3,)
R_mid = Rot.from_rotvec((w1 + w2) / 2).as_matrix()    # (3, 3)
print("Exp of mean Log: orth err = %.1e, det = %+.4f" % (orth_err(R_mid), np.linalg.det(R_mid)))
# prints:
# average of +90 and -90 about z: diag(0, 0, 1), so avg @ e1 = 0 (the x axis is squashed away)
# R1 + R2      orth err = 3.57e+00   det = +4.7401
# (R1 + R2)/2  orth err = 5.76e-01   det = +0.5925
# R1 @ R2      orth err = 1.81e-16   det = +1.0000
# Exp of mean Log: orth err = 1.3e-16, det = +1.0000`}</Code>
      <p>
        The last lines preview the fix for averaging: map each rotation to its three-number axis-angle vector, average the vectors, and map back. That is only possible once we know what the maps are, so the next two sections build them.
      </p>

      <H3>The matrix exponential</H3>
      <Note kind="key" label="Quick refresher: dx/dt = a x">
        <p>The symbol dx/dt is the rate at which x changes. If a number obeys <M>{String.raw`dx/dt = a\,x`}</M>, its growth rate is proportional to its size, and the solution is <M>{String.raw`x(t) = e^{at}x(0)`}</M>. With a = 0.5 and x(0) = 2, at t = 2 you get 2·e¹ ≈ 5.44.</p>
      </Note>
      <p>
        Now let x be a vector and let a matrix A set its rate of change: <M>{String.raw`d\mathbf{x}/dt = A\mathbf{x}`}</M>. At every point of the plane, A x is an arrow telling x where to move, so the equation describes a flow. Where does a point end up after time t? The same formula should work with the number a replaced by the matrix A. The <Term id="matrix-exponential">matrix exponential</Term> is defined by the same power series as the scalar exponential:
      </p>
      <Math>{String.raw`e^{A} = I + A + \frac{A^2}{2!} + \frac{A^3}{3!} + \cdots, \qquad \mathbf{x}(t) = e^{At}\mathbf{x}(0)`}</Math>
      <p>
        The series always converges, and <M>{String.raw`e^{At}`}</M> is the matrix that carries every starting point forward by time t. Two small cases worked by hand show the pattern. First take <M>{String.raw`A = \operatorname{diag}(1, 2)`}</M>. Its powers are diagonal, so the series acts on each diagonal entry separately: the first entry is <M>{String.raw`1 + 1 + \tfrac{1}{2!} + \cdots = e`}</M> and the second is <M>{String.raw`1 + 2 + \tfrac{4}{2!} + \cdots = e^2`}</M>. So <M>{String.raw`e^{A} = \operatorname{diag}(e, e^2)`}</M>, a stretch. Now take the skew-symmetric matrix <M>{String.raw`J = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}`}</M>. Squaring gives <M>{String.raw`J^2 = -I`}</M>, so <M>{String.raw`J^3 = -J`}</M>, <M>{String.raw`J^4 = I`}</M>, and the powers cycle. Group the series by even and odd powers:
      </p>
      <Math>{String.raw`e^{tJ} = \left(1 - \tfrac{t^2}{2!} + \tfrac{t^4}{4!} - \cdots\right) I + \left(t - \tfrac{t^3}{3!} + \tfrac{t^5}{5!} - \cdots\right) J = \cos t\, I + \sin t\, J = \begin{bmatrix} \cos t & -\sin t \\ \sin t & \cos t \end{bmatrix}`}</Math>
      <p>
        A skew-symmetric A produced a rotation by the angle t. That is the whole idea of this lesson in two dimensions: the matrix J is a rate of turning, and exponentiating it turns that rate into a rotation. The widget shows both cases in one picture.
      </p>
      <FlowExp />
      <p>
        Choose the skew preset and the unit square rotates rigidly, with det = 1 and the orthogonality error at machine precision. Choose the symmetric preset and the square stretches along one axis and shrinks along the other, and its area follows <M>{String.raw`e^{t\,\operatorname{tr}A}`}</M>. Press Step to sweep t, and switch off the field to see only the square.
      </p>
      <p>
        <b>Result.</b> Four facts cover everything we need. (1) <M>{String.raw`e^{A}`}</M> is always invertible, with inverse <M>{String.raw`e^{-A}`}</M>. (2) <M>{String.raw`\det e^{A} = e^{\operatorname{tr}A}`}</M>, so it is never zero. (3) If A is skew-symmetric (<M>{String.raw`A^\top = -A`}</M>) then <M>{String.raw`e^{A}`}</M> is orthogonal with determinant +1, a rotation. (4) <M>{String.raw`e^{A+B} = e^{A}e^{B}`}</M> only when A and B commute. <b>Intuition.</b> Fact 3 holds because <M>{String.raw`(e^{A})^\top = e^{A^\top} = e^{-A} = (e^{A})^{-1}`}</M>: a skew generator turns without stretching. Fact 4 is the reason the order of 3D rotations matters. For <M>{String.raw`A = \begin{bmatrix} 0&1\\0&0 \end{bmatrix}`}</M> and <M>{String.raw`B = \begin{bmatrix} 0&0\\1&0 \end{bmatrix}`}</M>, <M>{String.raw`AB \ne BA`}</M>, and the three products <M>{String.raw`e^{A+B}`}</M>, <M>{String.raw`e^{A}e^{B}`}</M> and <M>{String.raw`e^{B}e^{A}`}</M> are three different matrices (the code below prints them).
      </p>
      <Code lang="python" file="expm_series.py">{String.raw`import numpy as np
from scipy.linalg import expm

def expm_series(A, terms=20):
    out, term = np.eye(len(A)), np.eye(len(A))
    for k in range(1, terms):
        term = term @ A / k                  # A^k / k!
        out = out + term
    return out

A = np.array([[0.0, -1.0], [1.0, 0.0]]) * 0.7          # (2, 2), skew-symmetric
E = expm_series(A)
print("series vs expm, max abs diff:", np.abs(E - expm(A)).max())
print("e^A for skew A is a rotation: E^T E - I =", np.linalg.norm(E.T @ E - np.eye(2)))
print("det e^A =", np.linalg.det(E), "  e^(tr A) =", np.exp(np.trace(A)))

A = np.array([[0.0, 1.0], [0.0, 0.0]])
B = np.array([[0.0, 0.0], [1.0, 0.0]])
print("A B - B A =\n", A @ B - B @ A)               # not zero, so A and B do not commute
print("expm(A + B) =\n", expm(A + B).round(3))
print("expm(A) @ expm(B) =\n", (expm(A) @ expm(B)).round(3))
print("expm(B) @ expm(A) =\n", (expm(B) @ expm(A)).round(3))
# prints:
# series vs expm, max abs diff: 1.1e-16
# det e^A = 0.9999999999999998   e^(tr A) = 1.0
# expm(A + B) = [[1.543 1.175] [1.175 1.543]]
# expm(A) @ expm(B) = [[2. 1.] [1. 1.]]
# expm(B) @ expm(A) = [[1. 1.] [1. 2.]]`}</Code>

      <H3>so(3) and SO(3): axis-angle as a tangent vector</H3>
      <p>
        In the plane, one number (the angle) describes every rotation, and J is the generator. In 3D a rotation has a direction to turn about as well as an amount, so we need a three-number generator. Picture the set SO(3) near the identity. A tiny rotation is a tiny change of the identity matrix, and small changes of the identity form a flat 3D space, the way a small patch of the Earth looks flat. This flat space is the tangent space at the identity, called the <Term id="lie-algebra">Lie algebra</Term> so(3). Differentiating <M>{String.raw`R^\top R = I`}</M> at the identity shows that its elements are exactly the 3×3 <Term id="skew-symmetric-matrix">skew-symmetric matrices</Term>, those with <M>{String.raw`S^\top = -S`}</M>: three free numbers, since the diagonal is zero and the entries below it mirror those above with a sign.
      </p>
      <p>
        The hat map packs a vector <M>{String.raw`\boldsymbol\omega = (\omega_1, \omega_2, \omega_3)^\top`}</M> into such a matrix, so that multiplying by it is the cross product, <M>{String.raw`[\boldsymbol\omega]_\times\mathbf{v} = \boldsymbol\omega \times \mathbf{v}`}</M>:
      </p>
      <Math>{String.raw`[\boldsymbol\omega]_\times = \begin{bmatrix} 0 & -\omega_3 & \omega_2 \\ \omega_3 & 0 & -\omega_1 \\ -\omega_2 & \omega_1 & 0 \end{bmatrix}`}</Math>
      <p>
        Check it with <M>{String.raw`\boldsymbol\omega = (0, 0, 1)^\top`}</M> and <M>{String.raw`\mathbf{v} = (1, 0, 0)^\top`}</M>. The matrix is <M>{String.raw`\begin{bmatrix} 0 & -1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 0 \end{bmatrix}`}</M>, which is the 2D generator J padded with zeros, and it sends v to <M>{String.raw`(0, 1, 0)^\top = \boldsymbol\omega\times\mathbf{v}`}</M>. So the vector ω is a rate of turning about the axis ω/‖ω‖, at ‖ω‖ radians per unit time. Exponentiating it for one unit of time gives the rotation with <Term id="axis-angle-vector">axis-angle vector</Term> ω: direction is the axis, length is the angle. We write the combined map as <M>{String.raw`\operatorname{Exp}(\boldsymbol\omega) = e^{[\boldsymbol\omega]_\times}`}</M>. For the example above, Exp(θ ẑ) is exactly the 2D rotation from the previous section padded with a 1: the rotation by θ about z.
      </p>
      <p>
        For a general axis, does the series still collapse to sines and cosines? It does, and the reason is one short identity. Write <M>{String.raw`\theta = \lVert\boldsymbol\omega\rVert`}</M> and <M>{String.raw`K = [\mathbf{n}]_\times`}</M> with <M>{String.raw`\mathbf{n} = \boldsymbol\omega/\theta`}</M>.
      </p>
      <h4>Derivation: Rodrigues' formula from the power series</h4>
      <Math>{String.raw`K^2 = \mathbf{n}\mathbf{n}^\top - I, \qquad K\mathbf{n} = \mathbf{n}\times\mathbf{n} = \mathbf{0} \;\Rightarrow\; K^3 = K\,\mathbf{n}\mathbf{n}^\top - K = -K`}</Math>
      <Math>{String.raw`K^3 = -K,\; K^4 = -K^2,\; K^5 = K,\; \ldots \quad\Rightarrow\quad e^{\theta K} = I + \left(\theta - \tfrac{\theta^3}{3!} + \tfrac{\theta^5}{5!} - \cdots\right)K + \left(\tfrac{\theta^2}{2!} - \tfrac{\theta^4}{4!} + \cdots\right)K^2`}</Math>
      <Math>{String.raw`\operatorname{Exp}(\theta\mathbf{n}) = I + \sin\theta\,[\mathbf{n}]_\times + (1 - \cos\theta)\,[\mathbf{n}]_\times^2`}</Math>
      <p>
        Step 1: for a unit vector n the square of K is <M>{String.raw`\mathbf{n}\mathbf{n}^\top - I`}</M>, and because K n = 0 the cube is −K. Step 2: so the powers of K repeat with a sign flip every two steps, exactly as J did in 2D. Sort the series into odd powers (each a multiple of K) and even powers (each a multiple of K²) and the coefficients are the series of sin θ and of 1 − cos θ. Step 3 is the result, <Term id="rodrigues-formula">Rodrigues&apos; formula</Term>. The insight is that an infinite series needs only the matrix and its square, so a rotation update costs a few multiplications and is exact. Check it for θ = 90° about z: I + K + K² with K as above gives <M>{String.raw`\begin{bmatrix} 0&-1&0\\1&0&0\\0&0&1 \end{bmatrix}`}</M>.
      </p>
      <p>
        The inverse map Log recovers the axis-angle vector from a rotation matrix. The angle comes from the trace, <M>{String.raw`\theta = \arccos\!\big((\operatorname{tr}R - 1)/2\big)`}</M>, and the axis from the skew part, <M>{String.raw`\operatorname{Log}(R) = \dfrac{\theta}{2\sin\theta}\,(R - R^\top)^\vee`}</M>, where the vee map reads the three numbers back out of a skew matrix. Log is only unique for angles up to π: a turn by 270° about n is the same rotation as a turn by 90° about −n, so Log returns the second. It is also numerically delicate at the two ends, because the formula divides by sin θ, which is 0 at θ = 0 and at θ = π. Libraries switch to a series near 0 and read the axis from the symmetric part of R near π. Slide the angle past 180° in the widget to see the wrap.
      </p>
      <AxisAngle />
      <p>
        The widget draws the original axes dashed and the rotated frame solid, with the axis n as a straight line and the angle as an arc around it. Press Step to sweep θ from 0 to 360°: below 180° the Log round trip is exact; above it, the recovered vector flips to the shorter way round. In the readout, the orthogonality error stays at about 1e-16 for every setting, since Exp builds a true rotation each time.
      </p>
      <p>
        <b>Fall detection with a moving phone.</b> A phone gyroscope reports an angular velocity ω in the body frame, in rad/s. Over a short step Δt the orientation turns by Exp(ω Δt), applied on the right because ω is measured in the phone&apos;s own frame: <M>{String.raw`R_{k+1} = R_k\operatorname{Exp}(\boldsymbol\omega_k\Delta t)`}</M>. With ω = (0, 0, 2) rad/s at 100 Hz, each step is a rotation by 0.02 rad about z (entries cos 0.02 = 0.9998 and sin 0.02 = 0.0200), and after 100 steps the phone has turned 2 rad = 114.6°. Integrating a gyro is a product of exponentials, never a sum of matrices, and the result is a rotation at every step. A fall shows up as a spike in ‖ω‖ and a fast change in the direction of the phone&apos;s z axis, both read off R.
      </p>
      <Code lang="python" file="hat_exp_log.py">{String.raw`import numpy as np
from scipy.linalg import expm
from scipy.spatial.transform import Rotation as Rot

def hat(w):
    return np.array([[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]])   # (3, 3)

def Exp(w):
    th = np.linalg.norm(w)
    K = hat(w / th) if th > 1e-12 else np.zeros((3, 3))
    return np.eye(3) + np.sin(th) * K + (1 - np.cos(th)) * K @ K            # Rodrigues

w = np.array([0.3, -0.5, 0.8])                                              # (3,)
R = Exp(w)
print("shapes:", w.shape, hat(w).shape, R.shape)
print("Rodrigues vs expm(hat(w)):", np.abs(R - expm(hat(w))).max())
print("hat(w) @ v equals cross(w, v):", np.allclose(hat(w) @ [1.0, 2, 3], np.cross(w, [1.0, 2, 3])))
print("Log(Exp(w)) =", Rot.from_matrix(R).as_rotvec(), "  w =", w)
print("angle above pi wraps:", Rot.from_matrix(Exp(np.array([0, 0, 1.5 * np.pi]))).as_rotvec())

# gyro integration: R_{k+1} = R_k Exp(omega_k dt), compared with a first-order update
rng = np.random.default_rng(0)
dt, n = 0.01, 5000
omega = np.array([0.3, 1.2, 2.0]) + 0.3 * rng.standard_normal((n, 3))      # (5000, 3) rad/s, body frame
R_exp, R_lin = np.eye(3), np.eye(3)
for wk in omega:
    R_exp = R_exp @ Exp(wk * dt)
    R_lin = R_lin @ (np.eye(3) + hat(wk * dt))                              # add the first-order term
for name, M in [("Exp update", R_exp), ("I + [w dt]x update", R_lin)]:
    print(f"{name:20s} orth err = {np.linalg.norm(M.T @ M - np.eye(3)):.2e}")
# prints:
# shapes: (3,) (3, 3) (3, 3)
# Rodrigues vs expm(hat(w)): 2.2e-16
# Log(Exp(w)) = [ 0.3 -0.5  0.8]   w = [ 0.3 -0.5  0.8]
# angle above pi wraps: [0 0 -1.5708]
# Exp update           orth err = 2.11e-14
# I + [w dt]x update   orth err = 2.26e+01`}</Code>
      <p>
        The last two lines of output make the drift warning of section one concrete. After 5,000 gyro steps the exact Exp update is still orthogonal to 1e-14, while the first-order update <M>{String.raw`R(I + [\boldsymbol\omega\Delta t]_\times)`}</M> stretches the matrix by about <M>{String.raw`\sqrt{1 + \lVert\boldsymbol\omega\Delta t\rVert^2}`}</M> per step and ends nowhere near a rotation.
      </p>

      <H3>Optimizing on a manifold: perturb, solve, retract</H3>
      <p>
        Back to Gauss-Newton from <Link to="/course/16b-gauss-newton-and-lm#gauss-newton">lesson 16B</Link>. It minimizes a sum of squared residuals by repeating: linearize, solve for a step, add the step. For a rotation the third move is the one that fails, so we change it. Instead of adding to the nine entries of R, we pick a three-number step δ in the tangent space and move along the set. The recipe has three beats. <b>Perturb:</b> describe a nearby rotation as R Exp(δ) for a small δ. <b>Solve:</b> linearize the residuals in δ and solve for it as in lesson 16B. <b>Retract:</b> move R to R Exp(δ). A <Term id="retraction">retraction</Term> is any map that takes a tangent step back onto the set; here it is the exact exponential.
      </p>
      <RetractFig />
      <p>
        There are two ways to place a perturbation, and they are not the same. The <Term id="right-perturbation">right perturbation</Term> is <M>{String.raw`R \leftarrow R\,\operatorname{Exp}(\boldsymbol\delta)`}</M>: δ is expressed in the body frame, the frame attached to the moving object, which matches a gyro. The left perturbation is <M>{String.raw`\operatorname{Exp}(\boldsymbol\varphi)\,R`}</M>, with φ expressed in the world frame. They describe the same set of nearby rotations, because <M>{String.raw`\operatorname{Exp}(\boldsymbol\varphi)R = R\operatorname{Exp}(R^\top\boldsymbol\varphi)`}</M>, so <M>{String.raw`\boldsymbol\varphi = R\boldsymbol\delta`}</M>. But a Jacobian derived for one is wrong for the other. This course uses the right perturbation throughout.
      </p>
      <h4>Worked by hand: the Jacobian and one step</h4>
      <p>
        Fit a rotation to point pairs: find R with <M>{String.raw`R\mathbf{p}_i \approx \mathbf{q}_i`}</M>. The residual of one pair at the perturbed rotation is <M>{String.raw`\mathbf{r}_i(\boldsymbol\delta) = R\operatorname{Exp}(\boldsymbol\delta)\mathbf{p}_i - \mathbf{q}_i`}</M>. For small δ, <M>{String.raw`\operatorname{Exp}(\boldsymbol\delta)\approx I + [\boldsymbol\delta]_\times`}</M>, and <M>{String.raw`[\boldsymbol\delta]_\times\mathbf{p} = \boldsymbol\delta\times\mathbf{p} = -[\mathbf{p}]_\times\boldsymbol\delta`}</M>, so
      </p>
      <Math>{String.raw`\mathbf{r}_i(\boldsymbol\delta) \approx \underbrace{R\mathbf{p}_i - \mathbf{q}_i}_{\mathbf{r}_i\;(3)} + \underbrace{\left(-R\,[\mathbf{p}_i]_\times\right)}_{J_i\;(3\times 3)}\boldsymbol\delta`}</Math>
      <p>
        Each point contributes a 3-vector of residual and a 3×3 block of Jacobian, so N points give a residual of length 3N and a Jacobian J of shape (3N, 3). It has three columns because there are three unknowns, not nine. The normal equations of lesson 16B are <M>{String.raw`J^\top J\,\boldsymbol\delta = -J^\top\mathbf{r}`}</M>, a 3×3 system. Because R is orthogonal, each point adds <M>{String.raw`J_i^\top J_i = [\mathbf{p}_i]_\times^\top[\mathbf{p}_i]_\times = \lVert\mathbf{p}_i\rVert^2 I - \mathbf{p}_i\mathbf{p}_i^\top`}</M> to <M>{String.raw`J^\top J`}</M>. That matrix is singular along <M>{String.raw`\mathbf{p}_i`}</M>: spinning a point about itself does not move it, so one point cannot fix a rotation, and you need at least two points that are not parallel.
      </p>
      <p>
        Do it with two points and R = I. Let <M>{String.raw`\mathbf{p}_1 = \mathbf{e}_1,\ \mathbf{p}_2 = \mathbf{e}_2`}</M> and aim for a 90° turn about z, so <M>{String.raw`\mathbf{q}_1 = \mathbf{e}_2,\ \mathbf{q}_2 = -\mathbf{e}_1`}</M>. The residuals are <M>{String.raw`\mathbf{r}_1 = (1, -1, 0)^\top`}</M> and <M>{String.raw`\mathbf{r}_2 = (1, 1, 0)^\top`}</M>. The sum is <M>{String.raw`J^\top J = (I - \mathbf{e}_1\mathbf{e}_1^\top) + (I - \mathbf{e}_2\mathbf{e}_2^\top) = \operatorname{diag}(1, 1, 2)`}</M>, and <M>{String.raw`J^\top\mathbf{r} = (0, 0, -2)^\top`}</M>. So <M>{String.raw`\boldsymbol\delta = (0, 0, 1)^\top`}</M>: a step of 1 rad about z, toward the true 1.571 rad. The step undershoots because the linearization replaced sine and cosine by their first-order values. After the retraction <M>{String.raw`R \leftarrow \operatorname{Exp}(\boldsymbol\delta)`}</M> the next linearization starts closer and the following steps finish the job, as the widget and the code below show.
      </p>
      <ManifoldFit />
      <p>
        Press Step to run one Gauss-Newton iteration with the right perturbation. The dots (the current <M>{String.raw`R\mathbf{p}_i`}</M>) swing onto the rings (the targets), and in the lower strip the cost drops while the orthogonality error stays at about 1e-16. Now choose the additive rule, which applies the same δ as <M>{String.raw`R + R[\boldsymbol\delta]_\times`}</M>, and press Step again: the matrix leaves SO(3) at the first step and the orthogonality error jumps by many orders of magnitude.
      </p>
      <p>
        <b>Result.</b> The perturb, solve, retract loop gives an optimizer with three unknowns per rotation instead of nine, a normal-equation matrix with no spurious singular directions from the constraint <M>{String.raw`R^\top R = I`}</M>, and an iterate that never leaves SO(3). The same recipe, with a 6-vector step, works for a full rigid pose. <b>Intuition.</b> The pose in SE(3) is a rotation R and a translation t, stored as a 4×4 matrix. Its tangent step is a 6-vector with three rotation and three translation entries, it has its own Exp and Log, and the pose update is again a product, never a sum.
      </p>
      <GoesWrong
        title="Mixing left and right perturbations"
        symptom="The optimizer lowers the cost slowly or even increases it, although the Jacobian passes a finite-difference check when tested on its own."
        cause="The Jacobian was derived for the left perturbation, Exp(φ) R, but the update is applied on the right, R Exp(δ), or the other way round. The step δ then lives in the wrong frame: it is rotated by R relative to what the Jacobian expects."
        fix="Derive the Jacobian and the update with the same convention, and finite-difference the exact update you ship: perturb δ by 1e-6 in each of the three directions, apply it with your own retraction, and compare the change in the residuals with J δ. To convert between conventions, use φ = R δ."
      />
      <Code lang="python" file="gn_rotation.py">{String.raw`import numpy as np

def hat(w):
    return np.array([[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]])

def Exp(w):
    th = np.linalg.norm(w)
    K = hat(w / th) if th > 1e-12 else np.zeros((3, 3))
    return np.eye(3) + np.sin(th) * K + (1 - np.cos(th)) * K @ K

def gn_step(R, P, Q):
    r = (P @ R.T - Q).reshape(-1)                              # (3N,) residuals R p_i - q_i
    J = np.concatenate([-R @ hat(p) for p in P], axis=0)       # (3N, 3), right perturbation
    delta = np.linalg.solve(J.T @ J, -J.T @ r)                 # (3,)
    return delta, r.shape, J.shape

# the two-point example from the text: a 90 degree turn about z
P = np.array([[1.0, 0, 0], [0, 1.0, 0]])
Q = np.array([[0, 1.0, 0], [-1.0, 0, 0]])
print("first step delta =", gn_step(np.eye(3), P, Q)[0])

# a bigger problem: 50 points, noise 0.01, start from the identity
rng = np.random.default_rng(0)
P = rng.standard_normal((50, 3))                                # (50, 3)
R_true = Exp(np.array([0.5, -0.4, 0.9]))
Q = P @ R_true.T + 0.01 * rng.standard_normal((50, 3))         # (50, 3)
R = np.eye(3)
for it in range(6):
    delta, rs, js = gn_step(R, P, Q)
    R = R @ Exp(delta)                                          # perturb, solve, retract
    err = np.degrees(np.arccos((np.trace(R_true.T @ R) - 1) / 2))
    print(f"iter {it}: |delta| = {np.linalg.norm(delta):.4f}  angle error = {err:.4f} deg  orth err = {np.linalg.norm(R.T @ R - np.eye(3)):.1e}")
print("shapes: P", P.shape, " r", rs, " J", js, " delta", delta.shape)
# prints:
# first step delta = [0. 0. 1.]
# iter 0: |delta| = 0.8944  angle error = 12.6671 deg  orth err = 2.6e-16
# iter 1: |delta| = 0.2195  angle error = 0.2449 deg  orth err = 2.0e-16
# iter 2: |delta| = 0.0034  angle error = 0.0907 deg  orth err = 4.2e-16
# shapes: P (50, 3)  r (150,)  J (150, 3)  delta (3,)`}</Code>
      <InTheWild title="SLAM, visual-inertial odometry and bundle adjustment" field="Robotics">
        <p>
          State estimators update each rotation on the manifold: the three-number step is solved in a Gauss-Newton or Levenberg-Marquardt loop and then retracted. Ceres Solver, a widely used nonlinear least-squares library, expresses this with its <code>Manifold</code> interface, whose <code>Plus</code> moves a point along a tangent step and projects it back onto the manifold, and whose <code>Minus</code> goes the other way. GTSAM, a factor-graph library, gives its <code>Rot3</code> type <code>retract</code>, <code>localCoordinates</code>, <code>Expmap</code> and <code>Logmap</code>. One thing to check in GTSAM: the default retraction of <code>Rot3</code> depends on the build and can be a Cayley map rather than the exact exponential, which is a valid retraction but not the same one. Visual-inertial odometry preintegrates the gyroscope between camera frames as a product of exponentials, so the integration never leaves SO(3). This is the on-manifold preintegration of Forster, Carlone, Dellaert and Scaramuzza.
        </p>
      </InTheWild>
      <InTheWild title="Robot arms: the product of exponentials" field="Robotics">
        <p>
          A chain of joints composes rigid motions one after another. In the screw-theory form of forward kinematics, the pose of the hand is a product of matrix exponentials, one per joint, times the pose of the hand at the zero configuration. Each factor exponentiates a 4×4 se(3) element scaled by the joint angle, which is the SE(3) version of what you built here. The book <cite>Modern Robotics</cite> develops it in the Product of Exponentials Formula section of chapter 4.
        </p>
      </InTheWild>

      <ReadingPaper
        paper="Solà, Deray and Atchuthan, A micro Lie theory for state estimation in robotics (2018)"
        href="https://arxiv.org/abs/1812.01537"
        read={[
          'Section I, Introduction, for the motivation and the roadmap.',
          'Sections II-A to II-D: the Lie group, the tangent space and Lie algebra, and the exponential map. Read Fig. 1 and Fig. 6 closely.',
          'Section II-E, plus and minus operators, equations (25) to (28) and Fig. 7: the right and left versions.',
          'Section II-I, discrete integration on manifolds, equation (56): the gyro update of this lesson.',
          'Appendix B-A, equations (134) and (135): Exp and Log for SO(3), the formulas derived above.',
          'Section V-B, smoothing and mapping with graph-based optimization, equations (103) to (106): the perturb, solve, retract loop in an estimator.',
        ]}
        skip={[
          'Sections II-F to II-H (adjoint, Jacobians, covariance), until you need to derive a Jacobian yourself. The adjoint of SO(3) is just R, equation (139).',
          'Section III and the tables of elementary Jacobians, and Section IV on composite manifolds: reference material.',
          'Appendices C to E (SE(2), SE(3), translations): come back when you implement a pose estimator.',
          'Section V-A, the error-state Kalman filter, on a first pass: it needs covariance propagation.',
        ]}
        notation={[
          row(<M>{String.raw`\mathcal{X},\ \mathsf{R}`}</M>, <M>R</M>, 'an element of the group (a rotation matrix here)'),
          row(<M>{String.raw`\boldsymbol\tau,\ \theta\mathbf{u}`}</M>, <M>{String.raw`\boldsymbol\omega,\ \boldsymbol\delta,\ \theta\mathbf{n}`}</M>, 'the tangent vector in R³ (the axis-angle vector); the paper calls the axis u'),
          row(<M>{String.raw`\boldsymbol\tau^\wedge`}</M>, <M>{String.raw`[\boldsymbol\omega]_\times`}</M>, 'the Lie algebra element, a skew matrix for SO(3)'),
          row(<M>{String.raw`\operatorname{Exp},\ \operatorname{Log}`}</M>, <M>{String.raw`\operatorname{Exp},\ \operatorname{Log}`}</M>, 'capitalized maps between R³ and the group; lowercase exp and log act on the Lie algebra matrix'),
          row(<M>{String.raw`\mathcal{X}\oplus\boldsymbol\tau`}</M>, <M>{String.raw`R\operatorname{Exp}(\boldsymbol\delta)`}</M>, 'right plus, equation (25): our right perturbation and retraction'),
          row(<M>{String.raw`\mathcal{Y}\ominus\mathcal{X}`}</M>, <M>{String.raw`\operatorname{Log}(R_1^\top R_2)`}</M>, 'right minus, equation (26): the tangent step from one rotation to another'),
          row(<M>{String.raw`\mathbf{Ad}_{\mathsf{R}}`}</M>, <M>R</M>, 'the adjoint matrix of SO(3), equation (139); it converts a left step to a right one'),
        ]}
        keyFigure={
          <p>
            Fig. 6 and equation (25). Fig. 6 shows the maps among the curved group, the Lie algebra matrices and the plain vectors in R³: hat and vee between the last two, exp and log between the algebra and the group, and the capital Exp and Log as shortcuts straight from vectors to the group. Equation (25), <M>{String.raw`\mathcal{X}\oplus\boldsymbol\tau = \mathcal{X}\circ\operatorname{Exp}(\boldsymbol\tau)`}</M>, is the whole update rule of this lesson. The paper defaults to this right form, with the step expressed locally, as we do. Once you can read these two, the rest of the paper is the same pattern repeated for other groups.
          </p>
        }
        claims={[
          ['Treating states as Lie group elements, with plus and minus operators and closed-form Exp, Log and Jacobians, makes estimation on rotations and poses clean and uniform.', 'Derivations through Sections II and III, and appendices that give the Exp, Log and Jacobian formulas for SO(2), SO(3), SE(2) and SE(3).'],
          ['The same algorithm works for any group, so moving from 2D to 3D only changes the group and the sizes.', 'Section V works a 2D localization and mapping problem with SE(2) poses through an error-state Kalman filter and graph optimization, and Section V-D states that the 3D version only needs SE(3) and R⁶ in place of SE(2) and R³. The examples are 2D robots and beacons, not inertial odometry, and there are no benchmark experiments.'],
          ['A C++ template library, manif, implements these operations.', 'Named in the abstract; the paper itself reports no timing results.'],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'Modern Robotics: Mechanics, Planning, and Control (Lynch and Park)', href: 'http://hades.mech.northwestern.edu/index.php/Modern_Robotics', why: 'Free PDF. Chapter 3 (rigid-body motions) builds Exp, Log and Rodrigues, and chapter 4 (forward kinematics) uses products of exponentials, in an engineer-friendly voice.' },
          { title: 'On-Manifold Preintegration for Real-Time Visual-Inertial Odometry (Forster, Carlone, Dellaert and Scaramuzza)', href: 'https://arxiv.org/abs/1512.02363', why: 'The gyro integration of this lesson, scaled up to a full visual-inertial estimator, with the Jacobians worked out.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Never add rotations and never optimize nine matrix entries. Keep R on SO(3), solve for a three-number step δ with Gauss-Newton or Levenberg-Marquardt, and update <M>{String.raw`R \leftarrow R\operatorname{Exp}(\boldsymbol\delta)`}</M>. Default to the right (body-frame) perturbation, write it in the code comments, and finite-difference your Jacobian using exactly the update you ship. In long-running estimators log <M>{String.raw`\lVert R^\top R - I\rVert_F`}</M> and renormalize if it passes about 1e-10.
        </p>
      </Note>

      <Checks>
        <Check q="Two cameras estimate the same orientation as R₁ and R₂ that differ slightly. Why is (R₁ + R₂)/2 a bad average, and how could you average them using Log and Exp?">
          <p>
            The entrywise average of two rotations is generally not orthogonal: its columns are shorter than 1 and no longer perpendicular. For rotations that differ a lot it can even be singular, as in the +90° and −90° example, which gave diag(0, 0, 1). To average properly, compute the relative rotation <M>{String.raw`\boldsymbol\omega = \operatorname{Log}(R_1^\top R_2)`}</M>, take half of it, and move halfway: <M>{String.raw`R_{\text{mid}} = R_1\operatorname{Exp}(\boldsymbol\omega/2)`}</M>. That is on SO(3) by construction. For two rotations that differ slightly, averaging the two Log vectors and applying Exp, as the first code block did, gives nearly the same answer, as long as both vectors are far from angle π.
          </p>
        </Check>
        <Check q="Rodrigues' formula has no infinite series in it. What property of [n]ₓ lets the series stop after two terms?">
          <p>
            For a unit n, <M>{String.raw`[\mathbf{n}]_\times^3 = -[\mathbf{n}]_\times`}</M>, because <M>{String.raw`[\mathbf{n}]_\times^2 = \mathbf{n}\mathbf{n}^\top - I`}</M> and <M>{String.raw`[\mathbf{n}]_\times\mathbf{n} = \mathbf{0}`}</M>. So every power of K is ±K or ±K², and the whole series sorts into one multiple of K (the sine series) and one multiple of K² (the 1 − cos series). The powers do not vanish; they cycle, and that cycling is what makes the sums closed-form.
          </p>
        </Check>
        <Check q="Your pose optimizer reduces the cost for a few steps and then oscillates. Name two possible causes related to this lesson and how to test each.">
          <p>
            First, a convention mismatch: the Jacobian is for a left perturbation and the update is on the right, or the reverse. Test it by finite-differencing the residuals with exactly the update you ship and comparing with J δ; if they disagree by a rotation by R, the sides are mixed. Second, a poor retraction or step control: a first-order retraction (I plus a skew matrix) drifts off SO(3), which you see by logging <M>{String.raw`\lVert R^\top R - I\rVert_F`}</M>, and a Gauss-Newton step that is too long for the linearization, which you test by switching to Levenberg-Marquardt with damping and checking whether the oscillation stops. A further check is a Log wrap near π, which shows up as a sudden large ‖δ‖.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
