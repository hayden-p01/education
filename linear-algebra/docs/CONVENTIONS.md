# Conventions

Every page, widget and code block in this course uses the conventions below. If a page needs a different convention, it says so explicitly and shows the conversion.

## Vectors, matrices and maps
- Vectors are columns. `x` has shape `n × 1`; a row vector is written `xᵀ`.
- Matrices act on the left: `y = A x`. A product `AB` applies `B` first, then `A`. In general `AB ≠ BA`.
- An `m × n` matrix maps `ℝⁿ` to `ℝᵐ`. Its columns live in `ℝᵐ` and are the images of the `n` basis vectors: column `j` is `A e_j`.
- Inner product of two column vectors: `uᵀ v`. Outer product: `u vᵀ` (an `m × n` matrix of rank 1).
- Identity `I`, inverse `A⁻¹` (square, invertible only), transpose `Aᵀ`, `(AB)ᵀ = Bᵀ Aᵀ`.

## The four subspaces
For an `m × n` matrix `A` of rank `r`:

| Subspace | Symbol | Lives in | Dimension |
|---|---|---|---|
| Column space | `C(A)` | `ℝᵐ` | `r` |
| Null space | `N(A)` | `ℝⁿ` | `n − r` |
| Row space | `C(Aᵀ)` | `ℝⁿ` | `r` |
| Left null space | `N(Aᵀ)` | `ℝᵐ` | `m − r` |

`C(Aᵀ) ⊥ N(A)` inside `ℝⁿ`, and `C(A) ⊥ N(Aᵀ)` inside `ℝᵐ`.

## Factorizations
- `A = L U`, or `P A = L U` with row pivoting. `L` is unit lower triangular, `U` upper triangular.
- `A = Q R`. `Q` has orthonormal columns (`QᵀQ = I`), `R` is upper triangular. Thin QR for `m > n` has `Q` of shape `m × n`.
- `A = P D P⁻¹` for a diagonalizable square matrix. The columns of `P` are eigenvectors, `D` holds the eigenvalues.
- Symmetric `S = Q Λ Qᵀ` with `Q` orthogonal and `Λ` real. Eigenvalues are sorted as the page says; `np.linalg.eigh` returns them ascending.
- `A = U Σ Vᵀ` with singular values `σ₁ ≥ … ≥ σᵣ > 0`. Full SVD: `U` is `m × m`, `Σ` is `m × n`, `V` is `n × n`. Thin SVD: `U` is `m × k`, `Σ` is `k × k`, `V` is `n × k` with `k = min(m, n)`. Compact SVD keeps only the `r` nonzero values.
- Pseudo-inverse `A⁺ = V Σ⁺ Uᵀ`, where `Σ⁺` inverts the nonzero singular values and transposes the shape. `x = A⁺ b` is the minimum-norm least-squares solution.
- Condition number `κ(A) = σ₁ / σₙ` (2-norm, `A` full rank, `n` the smaller dimension).

## Calculus
- For `f: ℝⁿ → ℝᵐ` the Jacobian `J` is `m × n`. Row `i` is `(∇fᵢ)ᵀ` and entry `(i, j)` is `∂fᵢ/∂xⱼ`. Then `f(x + h) ≈ f(x) + J h`.
- The gradient `∇f` of a scalar function `f: ℝⁿ → ℝ` is a column vector of shape `n × 1`. It equals `Jᵀ` when `m = 1`, so the Jacobian of a scalar function is a row.
- The Hessian `H` of a scalar function is `n × n`, with `H_ij = ∂²f / ∂xᵢ ∂xⱼ`. It is symmetric for smooth `f`.
- For a scalar loss `L` and a matrix `W`, `∂L/∂W` has the shape of `W`.
- Chain rule: `J_{g∘f}(x) = J_g(f(x)) J_f(x)`.
- Reverse mode computes a vector-Jacobian product (VJP), `vᵀ J`. Forward mode computes a Jacobian-vector product (JVP), `J v`.
- Gradient descent step: `x ← x − η ∇f(x)`.

## Camera (shared with Pixels to Worlds)
- OpenCV camera axes: `x` right, `y` down, `z` forward. Points in front of the camera have `Z > 0`.
- `P = K [R | t]` is the 3×4 projection matrix and `x ≃ P X` with homogeneous `x = (u, v, 1)ᵀ`, `X = (X, Y, Z, 1)ᵀ`. `≃` means equal up to a nonzero scale.
- `[R | t]` is world-to-camera: `X_c = R X_w + t`, with `RᵀR = I` and `det R = +1`.
- The camera center is `C = −Rᵀ t`. In homogeneous form `P C̃ = 0` with `C̃ = (C, 1)ᵀ`, so the camera center spans the null space of `P`.
- `K` is upper triangular with focal lengths `fx, fy`, principal point `(cx, cy)` and skew `s` (0 for the cameras in this course).

## Code mapping
Math object, array shape and the call that does it.

| Math object | NumPy shape | PyTorch shape | Notes |
|---|---|---|---|
| Column vector `x` in `ℝⁿ` | `(n,)` or `(n, 1)` | `(n,)` or `(n, 1)` | A 1-D array has no orientation: it is neither a row nor a column. Use `(n, 1)` when a page needs a true column. |
| Matrix `A` (`m × n`) | `(m, n)` | `(m, n)` | `A x` is `A @ x`. `A B` is `A @ B`. Never use `*`, which multiplies entrywise. |
| `N` vectors stacked as rows | `(N, n)` | `(N, n)` | The batched map is `X @ A.T`, because each row `xᵢᵀ` becomes `(A xᵢ)ᵀ = xᵢᵀ Aᵀ`. |
| `nn.Linear(in, out)` | none | weight `(out, in)` | Computes `x @ W.T + b`, so `W` is the matrix `A` of this course acting on columns. |
| SVD | `U, S, Vh = np.linalg.svd(A)` | `torch.linalg.svd(A)` | `S` is a 1-D array of singular values. `Vh` is `Vᵀ`: the rows of `Vh` are the right singular vectors. `full_matrices=False` gives the thin SVD. |
| Eigenpairs, general | `w, V = np.linalg.eig(A)` | `torch.linalg.eig(A)` | Eigenvectors are the columns of `V`. Results may be complex. |
| Eigenpairs, symmetric | `w, V = np.linalg.eigh(S)` | `torch.linalg.eigh(S)` | Real, ascending eigenvalues, orthonormal columns. |
| Solve `A x = b` | `np.linalg.solve(A, b)` | `torch.linalg.solve(A, b)` | Prefer this to `inv(A) @ b`. It is faster and more accurate. |
| Least squares | `np.linalg.lstsq(A, b, rcond=None)` | `torch.linalg.lstsq(A, b)` | Returns the solution, residuals, rank and singular values. Prefer it to the normal equations. |
| QR | `Q, R = np.linalg.qr(A)` | `torch.linalg.qr(A)` | Thin QR by default. `scipy.linalg.rq(A)` gives `A = R Q` with `R` upper triangular. |
| Jacobian of `f: ℝⁿ → ℝᵐ` | not built in | `torch.autograd.functional.jacobian(f, x)` or `torch.func.jacrev(f)(x)` | Shape `(m, n)`, matching this course. |
| Gradient of a scalar loss | not built in | `p.grad` | Same shape as the parameter `p`, as `∂L/∂W` has the shape of `W`. |
| Image | `(H, W, C)` | `(N, C, H, W)` | Flatten one image to a vector with `.reshape(-1)`. The order is row by row. |

## Symbols (TeX for pages)
| Meaning | TeX |
|---|---|
| Vector | `\mathbf{x}`, `\mathbf{b}`, `\mathbf{e}_1` |
| Matrix | plain uppercase: `A`, `Q`, `\Sigma` |
| Transpose | `^\top` |
| Inverse, pseudo-inverse | `^{-1}`, `^{+}` |
| Equal up to scale | `\simeq` |
| Norm | `\lVert \mathbf{x} \rVert` |
| Inner product | `\mathbf{u}^\top \mathbf{v}` everywhere; `\langle u, v \rangle` only on the Fourier page |
| Complex conjugate transpose | `^{\mathsf H}` (Fourier deep dive only) |
| Real numbers, `n`-space | `\mathbb{R}`, `\mathbb{R}^n` |
| Subspaces | `C(A)`, `N(A)`, `C(A^\top)`, `N(A^\top)` |
| Matrices as `bmatrix`, multi-line equations as `aligned` | |

## Units and numerics
- NumPy snippets use float64, the NumPy default. Say so when a snippet changes it.
- Say when float32 matters: any snippet that shows round-off, conditioning or mixed precision names its dtype. Torch tensors default to float32.
- Angles are in radians in code and in degrees in prose.
- Tolerances: compare floats with `np.allclose` or `np.isclose`, never `==`. A numerical rank is the count of singular values above `tol = max(m, n) * eps * σ₁`, as `np.linalg.matrix_rank` does.

## Arrays and tensors in code
- Axis names: `N` batch, `C` channels, `H` height (rows), `W` width (columns), `D` features. Use `B` for a batch of matrices and `h` for attention heads when a page needs them.
- PyTorch image tensors are NCHW. Decoded images (OpenCV, PIL, NumPy) are HWC, and OpenCV uses BGR channel order. A page names the layout and channel order whenever an image crosses between libraries.
- Flattening is row-major (C order): the last axis changes fastest. Math's `vec` stacks columns instead, so a page that uses `vec` says so.
- einsum letters: `b` batch, `h` head, `n` sample, `i`, `j`, `k` general matrix indices, `q` and `k` query and key positions, `d` feature, `o` output features. Letters missing from the output are summed.
- Print shapes as tuples, for example `(N, 3, H, W)` or `(32, 3, 224, 224)`, and write `(n,)` for a 1-D array.

## Advanced track
- Norms: `\lVert A \rVert_2` spectral (largest singular value), `\lVert A \rVert_F` Frobenius, `\lVert A \rVert_*` nuclear, `\lVert A \rVert_1` and `\lVert A \rVert_\infty` induced. A bare `\lVert A \rVert` is not used for matrices.
- Rayleigh quotient: `R(\mathbf{x}) = \mathbf{x}^\top A \mathbf{x} / \mathbf{x}^\top \mathbf{x}`. `\rho(A)` stays the spectral radius (lesson 10B).
- Rank-k truncation of the SVD: `A_k`. Lipschitz constant: `L`. Spectrally normalized weight: `\bar{W} = W / \sigma_1(W)`.
- Random sketches: `G` a `k \times d` Gaussian projection, `\Omega` an `n \times \ell` test matrix with `\ell = k + p` (`p` oversampling), `Y = A\Omega`, `Q` an orthonormal basis of `Y`, `B = Q^\top A`, `S` an `s \times m` sketching matrix, `\varepsilon` the distortion.
- `\operatorname{vec}(X)` stacks the columns of `X` (column-major). In NumPy that is `X.T.reshape(-1)` or `X.reshape(-1, order="F")`, not `X.reshape(-1)`. `A \otimes B` is the Kronecker product, and `\operatorname{vec}(AXB) = (B^\top \otimes A)\operatorname{vec}(X)`.
- Rotations: `[\boldsymbol\omega]_\times` is the skew-symmetric matrix of `\boldsymbol\omega \in \mathbb{R}^3` (so `[\boldsymbol\omega]_\times \mathbf{v} = \boldsymbol\omega \times \mathbf{v}`). `\operatorname{Exp}(\boldsymbol\omega) = e^{[\boldsymbol\omega]_\times}` and `\operatorname{Log}` is its inverse; lowercase `e^{A}` (or `\exp`) is the plain matrix exponential. Pose updates use the right (local) perturbation `R \leftarrow R\,\operatorname{Exp}(\boldsymbol\delta)`.
- Sparse and iterative: `\operatorname{nnz}` the number of stored non-zeros, `S = A - B D^{-1} C` the Schur complement of `D`, `\mathcal{K}_k(A, \mathbf{v})` the Krylov subspace, `\kappa` the condition number (lesson 17).
