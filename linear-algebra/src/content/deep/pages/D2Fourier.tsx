import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { BasisBuilder } from '../widgets/d2/BasisBuilder'
import { ConvolutionTwoWays } from '../widgets/d2/ConvolutionTwoWays'
import { ShiftSpinner } from '../widgets/d2/ShiftSpinner'
import { AliasFig, CirculantFig, FftSplitFig, RootsFig, ScanFig, ShiftMatrixFig } from '../widgets/d2/figures'
import '../styles/d2.css'

const row3 = (a: ReactNode, b: ReactNode, c: ReactNode): [ReactNode, ReactNode, ReactNode] => [a, b, c]
const row2 = (a: ReactNode, b: ReactNode): [ReactNode, ReactNode] => [a, b]

export default function D2Fourier() {
  return (
    <div className="d2">
      <Refresher>
        <ul>
          <li>From <Link to="/course/06-dot-products-and-projection#what-the-dot-product-measures">lesson 06</Link> and <Link to="/course/08-orthogonal-matrices#the-inverse-is-the-transpose">lesson 08</Link>: the dot product says how much two arrows point the same way, orthonormal columns make coordinates plain dot products, and the inverse of such a matrix is its transpose.</li>
          <li>From <Link to="/course/09-change-of-basis#same-vector-different-coordinates">lesson 09</Link>: one vector has different coordinates in different bases, and a map is simplest in the right one.</li>
          <li>From <Link to="/course/10a-eigenvectors#diagonalization-the-best-basis">lesson 10A</Link> and <Link to="/course/10b-eigenvalues-in-action#complex-eigenvalues-are-rotations">10B</Link>: in an eigenvector basis a matrix is a set of independent scalings, and complex eigenvalues are rotations.</li>
        </ul>
      </Refresher>

      <p>
        A shelf photo arrives out of focus. Along any one row of pixels, the blur replaced each brightness by a weighted mix of its neighbors, and the straightforward way to undo or even just apply such a blur costs one multiplication per kernel weight for every pixel. Yet the same blur can be applied with a single multiplication per frequency. What changed? The answer is a change of basis from <Link to="/course/09-change-of-basis#same-vector-different-coordinates">lesson 09</Link>, to a basis that happens to be a set of eigenvectors, which is why this deep dive sits after <Link to="/course/10b-eigenvalues-in-action">lesson 10B</Link>. We keep the numbers small: everything below is worked on one signal with 8 samples.
      </p>

      <H3>Signals as vectors: the DFT matrix</H3>
      <p>
        Start with the data. A <Term id="signal">signal</Term> is a list of measurements taken in order, and each entry is a sample. Our running signal is one scan line of brightness values across a shelf, 8 samples: <M>{String.raw`\mathbf{x} = (5, 3, 1, 4, 6, 7, 2, 0)`}</M>. It is a vector in <M>{String.raw`\mathbb{R}^8`}</M>, just as the image in <Link to="/course/01-vectors-and-spaces#images-embeddings-and-functions-as-vectors">lesson 01</Link> was a long vector. Written in the standard basis, its coordinates are the samples themselves: coordinate 3 says "the brightness at position 3 is 4".
      </p>
      <ScanFig />
      <p>
        Now ask the lesson 09 question. Is there another orthogonal basis of 8 arrows in which this same vector reads more usefully? Brightness along a shelf is made of slow swells (a bright product face) and fast wiggles (a barcode). So choose arrows that are pure waves: a constant arrow, a wave that completes one cycle over the 8 samples, one that completes two cycles, and so on. The number of cycles across the signal is the <Term id="frequency">frequency</Term>. A coordinate in this basis would then say how much of that wave the signal contains.
      </p>
      <Note kind="key" label="Quick refresher: complex numbers on a circle">
        <p>A complex number <M>{String.raw`a + bi`}</M> is the point <M>{String.raw`(a, b)`}</M> in the plane, where <M>{String.raw`i^2 = -1`}</M>, so multiplying by <M>{String.raw`i`}</M> turns a point by 90 degrees. The conjugate <M>{String.raw`\overline{a+bi} = a - bi`}</M> flips the point over the horizontal axis, and <M>{String.raw`z\,\bar z = a^2 + b^2`}</M> is its squared length. The point <M>{String.raw`e^{i\theta} = \cos\theta + i\sin\theta`}</M> sits on the unit circle at angle <M>{String.raw`\theta`}</M>, and multiplying by it turns a point by <M>{String.raw`\theta`}</M>. Example: <M>{String.raw`i\,(3 + 2i) = -2 + 3i`}</M>, the point (3, 2) turned a quarter turn.</p>
      </Note>
      <p>
        Real cosines and sines work, but each frequency would need two of them, a cosine and a sine, to place a wave anywhere along the signal. A complex number does both jobs at once. Let <M>{String.raw`\omega = e^{-2\pi i/8}`}</M>, an eighth of a turn clockwise. It is a <Term id="root-of-unity">root of unity</Term>: <M>{String.raw`\omega^8 = 1`}</M>, and its powers <M>{String.raw`\omega^0, \omega^1, \dots, \omega^7`}</M> are 8 equally spaced points on the unit circle. Define the vector <M>{String.raw`\mathbf{w}_k`}</M> by <M>{String.raw`w_k[j] = \omega^{-jk} = e^{2\pi i jk/8}`}</M>. Entry <M>{String.raw`j`}</M> is the point at angle <M>{String.raw`j\cdot k`}</M> eighths of a turn: a pointer that advances by <M>{String.raw`k`}</M> eighths per sample, so it spins <M>{String.raw`k`}</M> times around the circle over the 8 samples. Its real parts are cosine samples, its imaginary parts are sine samples. The widget below shows both pictures.
      </p>
      <BasisBuilder />
      <p>
        There are only 8 of them, because frequency 8 spins exactly like frequency 0 and frequency 7 looks like frequency minus 1. With 8 samples you cannot tell a fast wave from a slow one: that confusion has a name, <Term id="aliasing">aliasing</Term>, and the figure shows it. The fastest wave that 8 samples can hold is frequency 4, the pattern that flips sign at every sample, called the <Term id="nyquist-frequency">Nyquist frequency</Term>.
      </p>
      <AliasFig />
      <GoesWrong
        title="Aliasing from downsampling without blur"
        symptom={<>A shelf photo resized to the detector input shows moire stripes on barcodes and shelf edges, and the product counts change between two resize modes.</>}
        cause={<>Keeping every k-th pixel behaves like the figure above. Frequencies above the new Nyquist limit (half the new sampling rate) are folded onto lower ones, and the folded energy looks exactly like real low-frequency detail, so nothing after the resize can separate them.</>}
        fix={<>Low-pass filter before you decimate. The simplest way is a blur with a cutoff near the new limit, then keep every k-th pixel. Resizers that do this for you exist, for example <code>antialias=True</code> in <code>torch.nn.functional.interpolate</code> (bilinear and bicubic modes, matching Pillow), but check the mode you actually use. To confirm, compare the spectra (<code>np.fft.fft2</code>) of the image before and after: new bright spots at low frequencies are the folded ones.</>}
      />
      <p>
        Now put the 8 vectors into a matrix. Because <M>{String.raw`\overline{w_k[j]} = \omega^{jk}`}</M>, the numbers <M>{String.raw`\omega^{jk}`}</M> are what we need, and they form the <Term id="dft-matrix">DFT matrix</Term> <M>{String.raw`F`}</M> with <M>{String.raw`F_{jk} = \omega^{jk}`}</M>. Only the exponent <M>{String.raw`jk`}</M> matters, and only modulo 8, so here is the whole matrix as a table of exponents (entry <M>{String.raw`e`}</M> means <M>{String.raw`\omega^e`}</M>).
      </p>
      <Table label="Exponent table of the 8 by 8 DFT matrix">
        <thead>
          <tr><th>row j \ col k</th>{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <th key={k}>{k}</th>)}</tr>
        </thead>
        <tbody>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((j) => (
            <tr key={j}>
              <th>{j}</th>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <td key={k} className="num">{(j * k) % 8}</td>)}
            </tr>
          ))}
        </tbody>
      </Table>
      <p>
        Column 2 reads exponents 0, 2, 4, 6, 0, 2, 4, 6, which are the powers <M>{String.raw`1, -i, -1, i, 1, -i, -1, i`}</M>. Those are easy numbers, so we can compute one coordinate by hand. The coordinate of <M>{String.raw`\mathbf{x}`}</M> at frequency 2 is the dot product with <M>{String.raw`\mathbf{w}_2`}</M> (with a conjugate, explained next), that is <M>{String.raw`X_2 = \sum_j x_j\,\omega^{2j}`}</M>:
      </p>
      <Table label="Hand computation of X_2">
        <thead>
          <tr><th>j</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr>
        </thead>
        <tbody>
          <tr><th>x_j</th>{[5, 3, 1, 4, 6, 7, 2, 0].map((v, j) => <td key={j} className="num">{v}</td>)}</tr>
          <tr><th>ω^(2j)</th>{['1', '-i', '-1', 'i', '1', '-i', '-1', 'i'].map((v, j) => <td key={j} className="num">{v}</td>)}</tr>
          <tr><th>product</th>{['5', '-3i', '-1', '4i', '6', '-7i', '-2', '0'].map((v, j) => <td key={j} className="num">{v}</td>)}</tr>
        </tbody>
      </Table>
      <p>
        The real products add to <M>{String.raw`5 - 1 + 6 - 2 = 8`}</M> and the imaginary ones to <M>{String.raw`-3 + 4 - 7 + 0 = -6`}</M>, so <M>{String.raw`X_2 = 8 - 6i`}</M>, with length <M>{String.raw`\sqrt{64 + 36} = 10`}</M>. The same way, <M>{String.raw`X_0 = 5+3+1+4+6+7+2+0 = 28`}</M> (the total brightness) and <M>{String.raw`X_4 = 5-3+1-4+6-7+2-0 = 0`}</M> (the alternating sum: this scan line has no flip-every-sample content). The full list <M>{String.raw`X = F\mathbf{x}`}</M> is the <Term id="spectrum">spectrum</Term> of the signal. The widget above uses the same numbers: press Step and the frequency-2 pair is the third group added.
      </p>
      <Note kind="question" label="Predict first">
        <p>For this to be a basis you can read coordinates from with plain dot products (lesson 08), the 8 vectors <M>{String.raw`\mathbf{w}_k`}</M> must be perpendicular to each other. Is the dot product of <M>{String.raw`\mathbf{w}_1`}</M> and <M>{String.raw`\mathbf{w}_2`}</M> zero? Think of what a sum of 8 equally spaced points on a circle looks like.</p>
      </Note>
      <p>
        One catch first. For complex vectors the dot product must use the <Term id="conjugate-transpose">conjugate transpose</Term> <M>{String.raw`\mathbf{u}^{\mathsf H}`}</M>, the transpose with every entry conjugated: <M>{String.raw`\langle \mathbf{u}, \mathbf{v}\rangle = \mathbf{u}^{\mathsf H}\mathbf{v}`}</M>. Without the conjugate a pointer's "squared length" <M>{String.raw`\sum u_j^2`}</M> could be zero or negative; with it, <M>{String.raw`\mathbf{u}^{\mathsf H}\mathbf{u} = \sum |u_j|^2`}</M> is a real squared length, as in <Link to="/course/06-dot-products-and-projection#what-the-dot-product-measures">lesson 06</Link>. Then <M>{String.raw`\mathbf{w}_1^{\mathsf H}\mathbf{w}_2 = \sum_j \omega^{j}\omega^{-2j} = \sum_j \omega^{-j}`}</M>, the sum of all 8 powers of <M>{String.raw`\omega`}</M>. Those points are the corners of a regular octagon, and stepping from corner to corner closes the polygon:
      </p>
      <RootsFig />
      <p>
        <b>Result.</b> <M>{String.raw`\mathbf{w}_k^{\mathsf H}\mathbf{w}_l = 0`}</M> for <M>{String.raw`k \ne l`}</M>, and <M>{String.raw`\mathbf{w}_k^{\mathsf H}\mathbf{w}_k = 8`}</M>. In matrix form, with the vectors as columns of <M>{String.raw`\bar F = F^{\mathsf H}`}</M>, this reads <M>{String.raw`F^{\mathsf H}F = nI`}</M>. <b>Intuition.</b> Two different pointers differ by a whole number of turns per sample, so their product pointer still spins, and a spinning pointer sampled evenly around the circle sums to zero. So <M>{String.raw`F/\sqrt{n}`}</M> is a <Term id="unitary-matrix">unitary matrix</Term>, the complex version of an orthogonal matrix from <Link to="/course/08-orthogonal-matrices#the-inverse-is-the-transpose">lesson 08</Link>: it keeps lengths, and its inverse is its conjugate transpose. In the language of lesson 09, the new basis matrix is <M>{String.raw`B = F^{\mathsf H}/\sqrt n`}</M>, the new coordinates are <M>{String.raw`B^{-1}\mathbf{x} = F\mathbf{x}/\sqrt n`}</M>, and getting back is <M>{String.raw`\mathbf{x} = \tfrac1n\sum_k X_k\,\mathbf{w}_k`}</M>.
      </p>
      <Math>{String.raw`F_{jk} = \omega^{jk}, \quad \omega = e^{-2\pi i/n}, \qquad F^{\mathsf H} F = nI, \qquad \mathbf{x} = \tfrac1n \sum_{k} X_k\,\mathbf{w}_k`}</Math>
      <p>
        Check it with the numbers. The mean part is <M>{String.raw`X_0/8 = 28/8 = 3.5`}</M> at every sample. Frequency 2 and its mirror <M>{String.raw`X_6 = \bar X_2`}</M> together contribute <M>{String.raw`\tfrac{2}{8}\,\mathrm{Re}(X_2\,i^j)`}</M>, which for <M>{String.raw`j = 0, 1, 2, 3`}</M> is <M>{String.raw`2, 1.5, -2, -1.5`}</M> and then repeats. Sample 0 so far: <M>{String.raw`3.5 + 2 = 5.5`}</M>, closer to the true 5 once the other frequencies join in. Step the widget to the end and the error length drops to zero. Compare signals in the widget: a smooth bump is nearly rebuilt by the first two or three groups, while a single spike needs every frequency, because a spike is as unlike a wave as a vector can be. A cosine basis plays the same role for JPEG, shown in <Link to="/course/09-change-of-basis#choosing-a-basis-that-makes-a-problem-easy">lesson 09</Link>.
      </p>
      <Code lang="python" file="dft_matrix.py">{String.raw`
import numpy as np

n = 8
x = np.array([5, 3, 1, 4, 6, 7, 2, 0], dtype=float)    # the scan line, float64

j = np.arange(n)
F = np.exp(-2j * np.pi * np.outer(j, j) / n)           # F[j, k] = omega**(j*k)
print("F:", F.shape, F.dtype)

X = F @ x
print("same as np.fft.fft:", np.allclose(X, np.fft.fft(x)))
print("X0, X2, X4:", X[0].real.round(6), X[2].round(6), X[4].round(6))

print("F^H F = 8 I:", np.allclose(F.conj().T @ F, n * np.eye(n)))
U = F / np.sqrt(n)                                      # the unitary version
print("U^H U = I:  ", np.allclose(U.conj().T @ U, np.eye(n)))

# numpy conventions: default norm="backward" leaves fft unscaled and puts 1/n on ifft.
# norm="ortho" puts 1/sqrt(n) on both, which is exactly U.
Xo = np.fft.fft(x, norm="ortho")
print("ortho fft equals U @ x:", np.allclose(Xo, U @ x))
print("lengths squared: x", x @ x, "| ortho", np.vdot(Xo, Xo).real.round(6), "| default / n", (np.vdot(X, X).real / n).round(6))

# The basis is w_k[j] = exp(+2 pi i j k / n) / sqrt(n); the coordinates are w_k^H x (conjugated dot products)
W = np.exp(2j * np.pi * np.outer(j, j) / n) / np.sqrt(n)
c = W.conj().T @ x
print("coordinates equal ortho fft:", np.allclose(c, Xo), "| rebuild x = W c:", np.allclose((W @ c).real, x))
# prints: F: (8, 8) complex128
# prints: same as np.fft.fft: True
# prints: X0, X2, X4: 28.0 (8-6j) -0j
# prints: F^H F = 8 I: True
# prints: U^H U = I:   True
# prints: ortho fft equals U @ x: True
# prints: lengths squared: x 140.0 | ortho 140.0 | default / n 140.0
# prints: coordinates equal ortho fft: True | rebuild x = W c: True
`}</Code>
      <p>
        Mind NumPy's normalization. <code>np.fft.fft(x)</code> computes <M>{String.raw`F\mathbf{x}`}</M> with no scaling, and <code>np.fft.ifft</code> carries the <M>{String.raw`1/n`}</M>. That is <code>norm="backward"</code>, the default. With <code>norm="ortho"</code> both directions carry <M>{String.raw`1/\sqrt n`}</M>, which is exactly the unitary matrix <M>{String.raw`F/\sqrt n`}</M> and keeps lengths, so it is the choice when you want the change-of-basis reading of this lesson. Formulas below use the unscaled <M>{String.raw`F`}</M> unless said otherwise.
      </p>

      <H3>Shifts and their eigenvectors</H3>
      <p>
        Here is a question that has nothing to do with waves. Slide the whole signal one place later and wrap the last sample around to the front. Which signals keep their shape when you do this? That is an eigenvector question from <Link to="/course/10a-eigenvectors#directions-that-do-not-turn">lesson 10A</Link>. The slide is the <Term id="cyclic-shift">cyclic shift</Term> <M>{String.raw`S`}</M>: <M>{String.raw`(S\mathbf{x})[j] = x[j-1]`}</M>, and index <M>{String.raw`-1`}</M> means 7. Applied to our scan line it gives <M>{String.raw`(0, 5, 3, 1, 4, 6, 7, 2)`}</M>. As a matrix, <M>{String.raw`S`}</M> has a single 1 in each row and column, so it is a permutation matrix, and permutations are orthogonal.
      </p>
      <ShiftMatrixFig />
      <Note kind="question" label="Predict first">
        <p>Shifting a spinning pointer by one sample just starts it one step later on its circle, which turns every entry by the same angle. So is a pointer <M>{String.raw`\mathbf{w}_m`}</M> an eigenvector of <M>{String.raw`S`}</M>? If so, what must its eigenvalue look like?</p>
      </Note>
      <p>
        Check with <M>{String.raw`\mathbf{w}_1 = (1, \zeta, \zeta^2, \dots, \zeta^7)`}</M> where <M>{String.raw`\zeta = e^{2\pi i/8}`}</M>, so <M>{String.raw`\zeta^8 = 1`}</M>. Shifting gives <M>{String.raw`S\mathbf{w}_1 = (\zeta^7, 1, \zeta, \dots, \zeta^6)`}</M>. Every entry equals the original entry times <M>{String.raw`\zeta^7`}</M>: the first is <M>{String.raw`1\cdot\zeta^7`}</M>, the second is <M>{String.raw`\zeta\cdot\zeta^7 = \zeta^8 = 1`}</M>, the third is <M>{String.raw`\zeta^2\cdot\zeta^7 = \zeta`}</M>, and so on. And <M>{String.raw`\zeta^7 = e^{-2\pi i/8} = \omega`}</M>. So <M>{String.raw`S\mathbf{w}_1 = \omega\,\mathbf{w}_1`}</M>, and in general
      </p>
      <Math>{String.raw`S\,\mathbf{w}_m = \omega^{m}\,\mathbf{w}_m, \qquad m = 0, 1, \dots, 7`}</Math>
      <p>
        <b>Result.</b> The Fourier vectors are the eigenvectors of the cyclic shift, with the 8 distinct eigenvalues <M>{String.raw`1, \omega, \dots, \omega^7`}</M>. <b>Intuition.</b> A shift is a rotation of every pointer, and rotations have complex eigenvalues (<Link to="/course/10b-eigenvalues-in-action#complex-eigenvalues-are-rotations">lesson 10B</Link>), here 45 degrees times <M>{String.raw`m`}</M>. The eigenvalues all have length 1 because <M>{String.raw`S`}</M> is orthogonal: it keeps lengths, so no eigenvector can grow or shrink. Eight distinct eigenvalues give 8 independent eigenvectors, so <M>{String.raw`S`}</M> is diagonalized (<Link to="/course/10a-eigenvectors#diagonalization-the-best-basis">lesson 10A</Link>) by the Fourier basis: <M>{String.raw`S = F^{-1}\,\mathrm{diag}(\omega^m)\,F`}</M>. Only <M>{String.raw`m = 0`}</M> (all ones) and <M>{String.raw`m = 4`}</M> (alternating signs) are real. Every other eigenvector is genuinely complex, which is why Fourier needs complex numbers.
      </p>
      <ShiftSpinner />
      <p>
        The widget shows the same fact on the spectrum. After a shift the signal looks different, yet each Fourier coordinate <M>{String.raw`X_k`}</M> has the same length and only turns, by <M>{String.raw`k`}</M> eighths of a turn per shift. In frequency language: moving a pattern along the signal changes its phase, never its amount. That is the first hint that Fourier coordinates are the right ones for operations that do not care where the signal starts.
      </p>

      <H3>Convolution is a circulant matrix</H3>
      <p>
        Take the blur from the opening. Replace each sample by half of itself plus a quarter of each neighbor, with the ends treated as a ring (the last sample is a neighbor of the first). That recipe, the same weights at every position, is a <Term id="convolution">convolution</Term>, and the list of weights <M>{String.raw`\mathbf{h} = (\tfrac12, \tfrac14, 0, 0, 0, 0, 0, \tfrac14)`}</M> is its filter, also called a kernel. Index 0 is the sample itself, index 1 the neighbor one place back, index 7 (which is <M>{String.raw`-1`}</M>) the neighbor one place ahead. By hand on the scan line:
      </p>
      <Math>{String.raw`(C\mathbf{x})[0] = \tfrac12\cdot 5 + \tfrac14\cdot x_7 + \tfrac14\cdot x_1 = 2.5 + 0 + 0.75 = 3.25, \qquad (C\mathbf{x})[7] = \tfrac12\cdot 0 + \tfrac14\cdot x_6 + \tfrac14\cdot x_0 = 1.75`}</Math>
      <p>
        The second sum reaches around the ring to <M>{String.raw`x_0`}</M>. The full output is <M>{String.raw`(3.25, 3, 2.25, 3.75, 5.75, 5.5, 2.75, 1.75)`}</M>. Since each output is a fixed weighted sum of the inputs, convolution is a linear map, so it has a matrix. Its entry in row <M>{String.raw`j`}</M> and column <M>{String.raw`k`}</M> is the weight that connects input <M>{String.raw`k`}</M> to output <M>{String.raw`j`}</M>: <M>{String.raw`C_{jk} = h_{(j-k)\bmod 8}`}</M>. Column 0 is <M>{String.raw`\mathbf{h}`}</M> itself, and each next column is the one before, shifted down a place with wrap-around. That staircase of wrapped diagonals is a <Term id="circulant-matrix">circulant matrix</Term>.
      </p>
      <CirculantFig />
      <Note kind="question" label="Predict first">
        <p>Column <M>{String.raw`k`}</M> of <M>{String.raw`C`}</M> is column 0 shifted down <M>{String.raw`k`}</M> places, so <M>{String.raw`C = \sum_k h_k S^k`}</M>, a polynomial in the shift. What do you expect its eigenvectors to be? The next section computes the eigenvalues.</p>
      </Note>
      <p>
        <b>Result.</b> Circulant matrices are exactly the matrices that commute with <M>{String.raw`S`}</M>: shifting the input and then applying the matrix equals applying it and then shifting the output. <b>Intuition.</b> A circular convolution does not care where the signal starts, and that is what commuting with the shift says. Matrices that commute with a matrix <M>{String.raw`S`}</M> that has distinct eigenvalues share its eigenvectors, so every circulant matrix has the Fourier vectors as eigenvectors. The code below checks the pieces from this and the previous section on the actual 8 by 8 matrices.
      </p>
      <Code lang="python" file="shift_circulant.py">{String.raw`
import numpy as np
from scipy.linalg import circulant

n = 8
j = np.arange(n)
x = np.array([5, 3, 1, 4, 6, 7, 2, 0], dtype=float)

S = np.roll(np.eye(n), 1, axis=0)                      # (S @ x)[j] = x[j-1], shape (8, 8)
print("S @ x:", (S @ x).astype(int), "| S orthogonal:", np.allclose(S.T @ S, np.eye(n)))

omega = np.exp(-2j * np.pi / n)
ok = []
for m in range(n):
    u = np.exp(2j * np.pi * j * m / n)                 # u_m[j] = omega**(-j m)
    ok.append(np.allclose(S @ u, omega**m * u))
print("S u_m = omega^m u_m for all m:", all(ok))

lam = np.linalg.eigvals(S)
print("eigenvalues have |lambda| = 1:", np.allclose(abs(lam), 1), "| lambda^8 = 1:", np.allclose(lam**n, 1))
print("angles in degrees:", np.sort(np.degrees(np.angle(lam))).round(0))

h = np.array([0.5, 0.25, 0, 0, 0, 0, 0, 0.25])         # the 1-2-1 blur, first column of C
C = circulant(h)
print("C[:, 0] is h:", np.allclose(C[:, 0], h), "| C[:, 1] is h shifted:", np.allclose(C[:, 1], np.roll(h, 1)))
poly = sum(h[k] * np.linalg.matrix_power(S, k) for k in range(n))
print("C = sum h_k S^k:", np.allclose(C, poly), "| C S = S C:", np.allclose(C @ S, S @ C))

direct = np.array([sum(h[k] * x[(i - k) % n] for k in range(n)) for i in range(n)])
print("C @ x equals the direct sum:", np.allclose(C @ x, direct), "|", (C @ x).round(2))
# prints: S @ x: [0 5 3 1 4 6 7 2] | S orthogonal: True
# prints: S u_m = omega^m u_m for all m: True
# prints: eigenvalues have |lambda| = 1: True | lambda^8 = 1: True
# prints: angles in degrees: [-135.  -90.  -45.    0.   45.   90.  135.  180.]
# prints: C[:, 0] is h: True | C[:, 1] is h shifted: True
# prints: C = sum h_k S^k: True | C S = S C: True
# prints: C @ x equals the direct sum: True | [3.25 3.   2.25 3.75 5.75 5.5  2.75 1.75]
`}</Code>

      <H3>Why Fourier diagonalizes convolution</H3>
      <p>
        So what does a convolution do in the Fourier basis? We know the eigenvectors, so we only need the eigenvalues, and the shift gives them for free.
      </p>
      <h4>Derivation: convolution is diagonal in the Fourier basis</h4>
      <Math>{String.raw`C\,\mathbf{w}_m = \Big(\sum_k h_k S^k\Big)\mathbf{w}_m`}</Math>
      <p>The circulant matrix is a sum of shifts, <M>{String.raw`C = \sum_k h_k S^k`}</M>, with the filter weights as coefficients.</p>
      <Math>{String.raw`= \sum_k h_k\,\omega^{mk}\,\mathbf{w}_m`}</Math>
      <p>Each shift acts on the eigenvector <M>{String.raw`\mathbf{w}_m`}</M> as multiplication by <M>{String.raw`\omega^m`}</M>, so <M>{String.raw`S^k\mathbf{w}_m = \omega^{mk}\mathbf{w}_m`}</M>.</p>
      <Math>{String.raw`= \hat h_m\,\mathbf{w}_m, \qquad \hat h_m = \sum_k h_k\,\omega^{mk}`}</Math>
      <p>The scalar in front is the number <M>{String.raw`\hat h_m`}</M>, and it is exactly entry <M>{String.raw`m`}</M> of <M>{String.raw`F\mathbf{h}`}</M>, the DFT of the filter.</p>
      <Math>{String.raw`C = F^{-1}\,\mathrm{diag}(F\mathbf{h})\,F`}</Math>
      <p>All 8 eigenpairs together are the diagonalization of lesson 10A. The eigenvalues of a convolution are the spectrum of its filter, and nothing in the argument depended on the filter's values, only that the matrix is a sum of shifts.</p>
      <p>
        Read it left to right as three steps: <M>{String.raw`F`}</M> turns the signal into frequencies, the diagonal matrix multiplies each frequency by its own number <M>{String.raw`\hat h_k`}</M> with nothing leaking into the other frequencies, and <M>{String.raw`F^{-1}`}</M> turns back. That is the <Term id="convolution-theorem">convolution theorem</Term>, here as a one-line consequence of a change of basis:
      </p>
      <Math>{String.raw`F\,(\mathbf{h} * \mathbf{x}) = (F\mathbf{h}) \odot (F\mathbf{x})`}</Math>
      <p>
        On our blur, <M>{String.raw`\hat h_m = \tfrac12 + \tfrac14(\omega^m + \omega^{-m}) = \tfrac12 + \tfrac12\cos\tfrac{2\pi m}{8} = \cos^2\tfrac{\pi m}{8}`}</M>. The 8 values are <M>{String.raw`1,\ 0.854,\ 0.5,\ 0.146,\ 0,\ 0.146,\ 0.5,\ 0.854`}</M>: the blur keeps the average, keeps slow waves, damps fast ones, and kills frequency 4 entirely. Check by hand: the alternating signal <M>{String.raw`(1,-1,1,-1,\dots)`}</M> goes to <M>{String.raw`\tfrac12(1) + \tfrac14(-1) + \tfrac14(-1) = 0`}</M> at every sample. Check the theorem on the scan line: the output at frequency 2 should be <M>{String.raw`\hat h_2X_2 = 0.5\,(8-6i) = 4 - 3i`}</M>, and the DFT of the blurred output computed from the numbers above is indeed <M>{String.raw`4 - 3i`}</M>. Try the widget: it multiplies the spectrum bars and the matrix product lands on the same output.
      </p>
      <ConvolutionTwoWays />
      <p>
        Three things to try. Press Play with the 1-2-1 blur: the bar at frequency 4 shrinks to exactly 0 at strength 1, the determinant of <M>{String.raw`C`}</M> becomes 0 with it, and the readout says singular. The wide blur never reaches an exact zero, but one multiplier gets tiny, and the condition number max over min explodes. The edge filter has zeros at frequencies 0 and 4: it removes the average and the alternating part. Since <M>{String.raw`C`}</M> is a normal matrix, its singular values are the magnitudes <M>{String.raw`|\hat h_m|`}</M>, so these numbers are exactly the stretch factors from lesson 12A.
      </p>
      <h4>Running example: undoing a blur on one scan line</h4>
      <p>
        A blurry shelf photo is a convolution of the sharp image with a kernel, so each frequency was multiplied by one number. To deblur, divide each frequency by that number, <M>{String.raw`\hat x_k = \hat y_k/\hat h_k`}</M>. That works if no multiplier is zero. Frequencies where the multiplier is tiny are the danger: any noise in the photo at that frequency is divided by the tiny number and blown up, the same "large condition number" as in <Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link>. An exact zero means that frequency is gone for good, and no inverse exists. The code below uses a blur with <M>{String.raw`\hat h_4 = 0.02`}</M>: the condition number is 50, and the noise at frequency 4 is multiplied by 50.
      </p>
      <Code lang="python" file="convolution_theorem.py">{String.raw`
import numpy as np
from scipy.linalg import circulant
from scipy.signal import convolve, fftconvolve

n = 8
x = np.array([5, 3, 1, 4, 6, 7, 2, 0], dtype=float)
h = np.array([0.5, 0.25, 0, 0, 0, 0, 0, 0.25])
C = circulant(h)

H, X = np.fft.fft(h), np.fft.fft(x)
print("fft(h) is real:", H.real.round(4))             # cos^2(pi m / 8)
print("ifft(H * X) equals C @ x:", np.allclose(np.fft.ifft(H * X).real, C @ x))
print("eigenvalues of C = fft(h):", np.allclose(np.sort(np.linalg.eigvals(C).real), np.sort(H.real)))

# With norm="ortho" the theorem picks up a factor sqrt(n)
Ho, Xo = np.fft.fft(h, norm="ortho"), np.fft.fft(x, norm="ortho")
y_ortho = np.sqrt(n) * np.fft.ifft(Ho * Xo, norm="ortho").real
print("ortho version with sqrt(n):", np.allclose(y_ortho, C @ x))

# Exact zero at frequency 4: C is singular
print("rank of C:", np.linalg.matrix_rank(C), "of", n, "| min |fft(h)|:", abs(H).min())

# A slightly leaky blur is invertible but fragile
rng = np.random.default_rng(0)
h2 = 0.98 * h + 0.02 * np.eye(n)[0]                   # fft(h2)[4] = 0.02
H2 = np.fft.fft(h2)
print("condition number max/min |H2|:", round(abs(H2).max() / abs(H2).min(), 1))
y = np.fft.ifft(H2 * X).real                          # blurred scan line
noise = 1e-3 * rng.standard_normal(n)
x_hat = np.fft.ifft(np.fft.fft(y + noise) / H2).real  # deblur by dividing spectra
print("noise size:", np.linalg.norm(noise).round(5), "| error after deblur:", np.linalg.norm(x_hat - x).round(5))

# Circular versus linear: pad to n + k - 1
k = np.array([1.0, 2.0, 1.0]) / 4
lin = convolve(x, k)                                   # length 10
circ = np.fft.ifft(np.fft.fft(x) * np.fft.fft(k, n)).real   # length 8, wraps around
L = len(x) + len(k) - 1
padded = np.fft.ifft(np.fft.fft(x, L) * np.fft.fft(k, L)).real
print("lengths:", lin.shape, circ.shape, padded.shape)
wrapped = lin[:n].copy()
wrapped[: len(lin) - n] += lin[n:]                     # the tail lands on the first outputs
print("circular = linear with its tail wrapped onto the head:", np.allclose(circ, wrapped))
print("padded equals linear:", np.allclose(padded, lin), "| fftconvolve equals linear:", np.allclose(fftconvolve(x, k), lin))
# prints: fft(h) is real: [1.     0.8536 0.5    0.1464 0.     0.1464 0.5    0.8536]
# prints: ifft(H * X) equals C @ x: True
# prints: eigenvalues of C = fft(h): True
# prints: ortho version with sqrt(n): True
# prints: rank of C: 7 of 8 | min |fft(h)|: 0.0
# prints: condition number max/min |H2|: 50.0
# prints: noise size: 0.00186 | error after deblur: 0.00552
# prints: lengths: (10,) (8,) (10,)
# prints: circular = linear with its tail wrapped onto the head: True
# prints: padded equals linear: True | fftconvolve equals linear: True
`}</Code>
      <GoesWrong
        title="Circular versus linear convolution"
        symptom={<>An FFT-based filter of a shelf photo row smears the right edge onto the left, or the first few outputs differ from <code>scipy.signal.convolve</code>.</>}
        cause={<>Multiplying spectra computes the circular convolution of this lesson, so the tail of the output wraps around to the start. The last line of the code above shows it: the 8-point result equals the true 10-point output with its last two values added onto the first two. A real convolution is linear: it pads with zeros instead of wrapping.</>}
        fix={<>Zero-pad both inputs to a length of at least <M>{String.raw`n + k - 1`}</M> (for an <M>{String.raw`n`}</M>-sample signal and a <M>{String.raw`k`}</M>-tap filter), or call <code>scipy.signal.fftconvolve</code>, which does it for you. Then test against direct convolution on a short random signal before trusting it on photos.</>}
      />

      <H3>The FFT: a fast change of basis</H3>
      <p>
        We now have a recipe for convolution: transform, multiply, transform back. Is it cheaper? Multiplying by <M>{String.raw`F`}</M> directly costs <M>{String.raw`n^2`}</M> multiplications, because every output reads every input, so for a million samples it would cost 10<sup>12</sup>. The <Term id="fft">fast Fourier transform</Term> avoids that by factoring the matrix. Split the signal into its even samples and its odd samples. The DFT of length <M>{String.raw`n`}</M> is built from one DFT of each half plus one cheap pass of multiplications by <Term id="twiddle-factor">twiddle factors</Term> <M>{String.raw`\omega^k`}</M>.
      </p>
      <FftSplitFig />
      <p>
        Do it by hand for <M>{String.raw`X_2`}</M> on our scan line. The even samples are <M>{String.raw`(5, 1, 6, 2)`}</M> and the odd samples are <M>{String.raw`(3, 4, 7, 0)`}</M>. Their 4-point transforms at index 2 (the alternating sums) are <M>{String.raw`E_2 = 5 - 1 + 6 - 2 = 8`}</M> and <M>{String.raw`O_2 = 3 - 4 + 7 - 0 = 6`}</M>. The recombination is
      </p>
      <Math>{String.raw`X_k = E_k + \omega^{k} O_k, \qquad X_{k+4} = E_k - \omega^{k} O_k`}</Math>
      <p>
        so <M>{String.raw`X_2 = 8 + \omega^2\cdot 6 = 8 - 6i`}</M> (since <M>{String.raw`\omega^2 = -i`}</M>), the same as the 8-term sum, and the partner <M>{String.raw`X_6 = 8 + 6i`}</M> comes for free from one multiplication. The two half-size transforms repeat the trick inside themselves.
      </p>
      <Note kind="question" label="Predict first">
        <p>Each split halves the problem and costs about <M>{String.raw`n`}</M> extra operations, and a length-<M>{String.raw`n`}</M> signal can be halved <M>{String.raw`\log_2 n`}</M> times. What total do you expect?</p>
      </Note>
      <p>
        <b>Result.</b> About <M>{String.raw`n\log_2 n`}</M> operations instead of <M>{String.raw`n^2`}</M>. For <M>{String.raw`n = 8`}</M> that is 3 stages with 4 twiddle multiplications each, 12 in all, against 64. <b>Intuition.</b> The matrix <M>{String.raw`F`}</M> is dense, but it equals a product of about <M>{String.raw`\log_2 n`}</M> very sparse matrices (each with two nonzeros per row) and a reordering, a dense matrix written as sparse factors, the same flavor as the LU factors of <Link to="/course/04-solving-ax-b#lu-elimination-saved-as-a-matrix">lesson 04</Link>.
      </p>
      <Table label="Operation counts, direct versus FFT">
        <thead>
          <tr><th>signal length n</th><th>direct, about n²</th><th>FFT, about n log₂ n</th></tr>
        </thead>
        <tbody>
          <tr><td className="num">8</td><td className="num">64</td><td className="num">24</td></tr>
          <tr><td className="num">1,024</td><td className="num">1.0 × 10⁶</td><td className="num">1.0 × 10⁴</td></tr>
          <tr><td className="num">1,000,000</td><td className="num">1 × 10¹²</td><td className="num">2 × 10⁷</td></tr>
        </tbody>
      </Table>
      <Code lang="python" file="fft_recursive.py">{String.raw`
import time
import numpy as np

def timeit(f, reps=1):
    t0 = time.perf_counter()
    for _ in range(reps):
        f()
    return (time.perf_counter() - t0) / reps

def fft_rec(x):
    n = len(x)
    if n == 1:
        return x.astype(complex)
    E, O = fft_rec(x[0::2]), fft_rec(x[1::2])
    tw = np.exp(-2j * np.pi * np.arange(n // 2) / n) * O      # twiddle factors times the odd half
    return np.concatenate([E + tw, E - tw])

x8 = np.array([5, 3, 1, 4, 6, 7, 2, 0], dtype=float)
E8, O8 = np.fft.fft(x8[0::2]), np.fft.fft(x8[1::2])
print("E2, O2 (4-point):", E8[2].round(6), O8[2].round(6), "-> X2 =", (E8[2] + np.exp(-2j * np.pi * 2 / 8) * O8[2]).round(6))

rng = np.random.default_rng(0)
x = rng.standard_normal(1024)
print("recursive FFT matches:", np.allclose(fft_rec(x), np.fft.fft(x)), fft_rec(x).shape)

print("n      direct F@x   np.fft.fft   n^2/(n log2 n)")
for n in (256, 512, 1024, 2048):
    x = rng.standard_normal(n)
    j = np.arange(n)
    F = np.exp(-2j * np.pi * np.outer(j, j) / n)
    direct = min(timeit(lambda: F @ x) for _ in range(5))
    fast = min(timeit(lambda: np.fft.fft(x), 50) for _ in range(5))
    print(f"{n:<6} {1e3*direct:8.3f} ms {1e3*fast:9.4f} ms   {n*n/(n*np.log2(n)):6.0f}")
# timings differ from machine to machine; the shape of the growth is the point
# prints: E2, O2 (4-point): (8+0j) (6+0j) -> X2 = (8-6j)
# prints: recursive FFT matches: True (1024,)
# prints: n      direct F@x   np.fft.fft   n^2/(n log2 n)
# prints: 256       0.016 ms    0.0095 ms       32
# prints: 512       0.446 ms    0.0127 ms       57
# prints: 1024      1.490 ms    0.0149 ms      102
# prints: 2048      1.226 ms    0.0276 ms      186
`}</Code>
      <p>
        Keep the sizes in mind when you pick a method. Direct convolution of a length-<M>{String.raw`n`}</M> signal with a <M>{String.raw`k`}</M>-tap filter costs about <M>{String.raw`nk`}</M>. The FFT route costs three transforms of length about <M>{String.raw`n`}</M> (two forward, one inverse), so a few times <M>{String.raw`n\log_2 n`}</M>. The FFT wins once <M>{String.raw`k`}</M> is more than a few dozen, and the question below works one case out.
      </p>
      <InTheWild title="FFT convolution in SciPy" field="Signal processing">
        <p>
          <code>scipy.signal.fftconvolve</code> does exactly the transform, multiply, transform back of this lesson, and its documentation calls it generally much faster than direct convolution for large arrays (n above roughly 500). Since SciPy 0.19, <code>scipy.signal.convolve</code> chooses between the direct and FFT methods automatically, so a large kernel is handled by the FFT without you asking.
        </p>
      </InTheWild>
      <InTheWild title="FNet replaces attention with a Fourier transform" field="Deep learning">
        <p>
          FNet (Lee-Thorp, Ainslie, Eckstein and Ontañón, 2021, to appear at NAACL 2022) replaces the self-attention sublayer of a transformer encoder with an unparameterized 2-D DFT over the (sequence length, hidden dimension) matrix, keeping the real part. Its abstract reports 92 to 97 percent of the GLUE accuracy of the BERT counterparts, and training about 80 percent faster on GPUs and 70 percent faster on TPUs at 512 tokens. A fixed change of basis, computed by an FFT, serves as the token-mixing layer.
        </p>
      </InTheWild>
      <InTheWild title="MRI measures Fourier coefficients" field="Medical imaging">
        <p>
          An MRI scanner records samples of the image's Fourier transform, called k-space, where each point corresponds to one Fourier coefficient of the image. With a complete Cartesian grid of samples, the image comes from an inverse DFT. Scanning faster means measuring fewer coefficients, and reconstructing from the missing ones is a compressed sensing problem, the subject of the paper "Sparse MRI" by Lustig, Donoho and Pauly (Magnetic Resonance in Medicine, 2007).
        </p>
      </InTheWild>

      <ReadingPaper
        paper="Cooley and Tukey, An algorithm for the machine calculation of complex Fourier series (Math. Comp. 19, 1965)"
        href="https://doi.org/10.1090/S0025-5718-1965-0178586-1"
        read={[
          <Fragment key="r1">The opening abstract paragraph and the second paragraph on page 297: it states the problem, the matrix-of-sparse-factors idea and the count N log N against N squared.</Fragment>,
          <Fragment key="r2">Equations (3) to (8) on pages 297 and 298: the index split and the two-step algorithm with its cost <M>{String.raw`T = N(r_1 + r_2)`}</M>. This is the whole idea.</Fragment>,
          <Fragment key="r3">Equations (9) to (12) on page 298: repeating the split gives <M>{String.raw`rN\log_r N`}</M>, and the short paragraph that follows on which factor sizes are worth using.</Fragment>,
        ]}
        skip={[
          <Fragment key="r4">Equations (14) to (22) on pages 299 and 300: the same algorithm rewritten with the binary digits of the indices, to run in place on a computer of the time and to explain the bit-reversed output order. It matters for implementers, not for the idea.</Fragment>,
          <Fragment key="r5">The difference equation example (23) to (25), and the timing table on page 301: a period benchmark on an IBM 7094, which is history, not method.</Fragment>,
        ]}
        notation={[
          row3(<M>{String.raw`N`}</M>, <M>{String.raw`n`}</M>, 'Number of points. The paper factors it as N = r1 r2. With r1 = n over 2 and r2 = 2 this is our even-odd split.'),
          row3(<M>{String.raw`A(k)`}</M>, <M>{String.raw`X_k`}</M>, 'The given "Fourier coefficients": the input of the paper is our spectrum.'),
          row3(<M>{String.raw`X(j)`}</M>, <M>{String.raw`n\,x_j`}</M>, 'The output: the paper sums the series, which is our inverse transform without the 1 over n.'),
          row3(<M>{String.raw`W`}</M>, <M>{String.raw`\bar\omega = e^{2\pi i/n}`}</M>, 'The principal Nth root of unity. The paper uses the plus sign, so its matrix is our F-bar, with the same sparse structure.'),
          row3(<M>{String.raw`j = j_1 r_1 + j_0,\ k = k_1 r_2 + k_0`}</M>, 'even and odd split', 'Each index is split into a high and a low part. With one factor equal to 2, the low part of k is the parity (even or odd sample).'),
          row3('"operation"', 'one twiddle multiply', 'The paper counts one complex multiplication plus one complex addition as one operation.'),
        ]}
        keyFigure={<>Equations (6) and (7) on page 298. Equation (6) defines the half-way array <M>{String.raw`A_1`}</M> as a set of small sums over <M>{String.raw`k_1`}</M>, and (7) finishes it with another set of small sums. Look for how two sums of size <M>{String.raw`r_1`}</M> and <M>{String.raw`r_2`}</M> replace one sum of size <M>{String.raw`N = r_1 r_2`}</M>: that is where the cost drops from <M>{String.raw`N^2`}</M> to <M>{String.raw`N(r_1 + r_2)`}</M>, equation (8).</>}
        claims={[
          row2('The Fourier sums of N points need a number of operations proportional to N log N instead of N squared, when N is highly composite.', 'The counting argument of equations (8) to (12), which for N = 2^m gives less than 2 N log2 N operations.'),
          row2('The calculation can be done inside the array of N storage locations that holds the input.', 'Equation (20): each step touches only pairs of locations, and writes the results back in place.'),
          row2('It works in practice on large arrays.', 'A table on page 301 of run times of an IBM 7094 program on three-dimensional arrays of 2^11 to 2^13 points, taking between 0.02 and 0.13 minutes.'),
        ]}
      />

      <FurtherReading
        items={[
          { title: 'MIT 18.06 Linear Algebra (Spring 2010), Lecture 26: Complex matrices; fast Fourier transform', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-26-complex-matrices-fast-fourier-transform/', why: 'Strang builds the Fourier matrix and its factorization into sparse matrices in the same linear-algebra language as this course.' },
          { title: 'But what is the Fourier Transform? A visual introduction (3Blue1Brown, 2018)', href: 'https://www.youtube.com/watch?v=spUNpyF58BY', why: 'The best animation of the spinning-pointer picture used here, if the pointers did not stick.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>Do not write convolution loops for large kernels: use <code>scipy.signal.convolve</code> or <code>fftconvolve</code>, which pick the FFT route once the kernel is more than a few dozen taps, and pad (or let them pad) to length <M>{String.raw`n + k - 1`}</M> so that nothing wraps around. Before you deblur by dividing spectra, look at <code>np.abs(np.fft.fft(kernel, n))</code>: if its smallest value is near zero, expect noise to explode there and regularize or skip those frequencies. Use <code>norm="ortho"</code> when you want transforms that keep lengths, and low-pass before you downsample.</p>
      </Note>

      <Checks>
        <Check q="The cyclic shift matrix is a permutation, so it is orthogonal. Why must all its eigenvalues have absolute value 1, and which vectors are its eigenvectors?">
          <p>
            If <M>{String.raw`S\mathbf{u} = \lambda\mathbf{u}`}</M>, then <M>{String.raw`\lVert S\mathbf{u}\rVert = |\lambda|\,\lVert\mathbf{u}\rVert`}</M>. An orthogonal matrix keeps lengths (lesson 08), so <M>{String.raw`\lVert S\mathbf{u}\rVert = \lVert\mathbf{u}\rVert`}</M> and <M>{String.raw`|\lambda| = 1`}</M>. The eigenvectors are the Fourier vectors <M>{String.raw`\mathbf{w}_m`}</M> with eigenvalues <M>{String.raw`\omega^m`}</M>, the 8th roots of unity. Shifting a pointer turns every entry by <M>{String.raw`m`}</M> eighths of a turn and never changes its length, which is the same fact. Only <M>{String.raw`m = 0`}</M> and <M>{String.raw`m = 4`}</M> are real, so most eigenvectors are complex.
          </p>
        </Check>
        <Check q="A 5-tap blur has DFT values that include an exact zero at one frequency. What does this say about the circulant matrix of the blur, and what happens if you try to deblur by dividing spectra?">
          <p>
            The eigenvalues of the circulant matrix are the DFT values of the filter, so a zero eigenvalue means the matrix is singular: it has rank 7 of 8 and a null vector, the Fourier vector at that frequency (for the 1-2-1 blur above, the alternating pattern <M>{String.raw`(1,-1,1,-1,\dots)`}</M>). The blur sends that pattern to zero, so the information is gone and no deblurring can bring it back. Dividing the spectra gives <M>{String.raw`0/0`}</M> at that frequency. The practical fix is to set that frequency of the estimate to 0, which is the pseudo-inverse (<Link to="/course/12b-using-the-svd#the-pseudo-inverse">lesson 12B</Link>). With a value near zero instead of zero, division works but multiplies noise at that frequency by 1 over the value, as in the code, where the condition number was 50.
          </p>
        </Check>
        <Check q="You need to convolve a signal of length 1,000,000 with a filter of length 5. Is the FFT worth using, and what changes if the filter has length 50,000? Reason with operation counts.">
          <p>
            Direct convolution costs about <M>{String.raw`nk`}</M>. With <M>{String.raw`k = 5`}</M> that is <M>{String.raw`5\times10^6`}</M> multiply-adds. The FFT route pads to length about <M>{String.raw`2^{20} \approx 10^6`}</M> and does three transforms of about <M>{String.raw`n\log_2 n \approx 2\times10^7`}</M> each, around <M>{String.raw`6\times10^7`}</M> before constants, so the direct method wins by roughly ten times. With <M>{String.raw`k = 50{,}000`}</M> the direct cost is <M>{String.raw`5\times10^{10}`}</M>, while the FFT route is still about <M>{String.raw`6\times10^7`}</M>, so the FFT wins by around 800 times. The crossover is where <M>{String.raw`k`}</M> is about <M>{String.raw`3\log_2 n`}</M>, some tens of taps, shifted by constant factors. <code>scipy.signal.convolve</code> makes this choice for you.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
