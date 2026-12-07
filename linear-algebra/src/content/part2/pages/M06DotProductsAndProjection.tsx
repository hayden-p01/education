import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoDeeper, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Sym, Term } from '../../../components'
import { dotNb } from '../notebooks/m06'
import { CosineSpread } from '../widgets/m06/CosineSpread'
import { ProjectionPlayground } from '../widgets/m06/ProjectionPlayground'
import { RowVectorContours } from '../widgets/m06/RowVectorContours'
import { LevelSets, TemplateMatchFig, ThreeSigns } from '../widgets/m06/figures'
import '../styles/m06.css'

export default function M06DotProductsAndProjection() {
  return (
    <div className="m06">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/02-matrix-as-function">lesson 02</Link>: entry <M>{String.raw`i`}</M> of <M>{String.raw`A\mathbf{x}`}</M> is row <M>{String.raw`i`}</M> times <M>{String.raw`\mathbf{x}`}</M>, so each row is a measurement of the input. This lesson names that sum and draws it.
          </li>
          <li>
            From <Link to="/course/05b-four-subspaces">lesson 05B</Link>: when <M>{String.raw`\mathbf{b}`}</M> is off the column-space sheet it splits into a reachable part and a left-null part that no input can fix. Projection is how you compute that split.
          </li>
        </ul>
      </Refresher>

      <p>
        A shelf detector crops a product and an embedding model turns the crop into a vector. You compare it with a gallery of known products and get a score of 0.8. Is that a match? Underneath the score is one idea: <b>a dot product is a measurement, how far one arrow goes along another.</b> This lesson builds that measurement, uses it to find closest points, turns it around into a row vector, and ends with what 0.8 does and does not mean.
      </p>

      <H3>What the dot product measures</H3>
      <p>
        Take two arrows from the origin. Shine a light straight down onto the line through <Sym c="a">a</Sym> and look at the shadow of <M>{String.raw`\mathbf{b}`}</M> on it. The shadow points forward along <Sym c="a">a</Sym>, backward, or shrinks to a point when the arrows meet at a <Term id="orthogonal">right angle</Term>.
      </p>
      <ThreeSigns />
      <KeyIdea
        id="dot-is-shadow-times-length"
        breaks={<>In 768 dimensions you cannot see the angle, so the formula below is what defines it. And one number mixes two things, how long the arrows are and which way they point; section 5 separates them.</>}
      >
        <p>The <Term id="dot-product">dot product</Term> <M>{String.raw`\ca{\mathbf{a}}^\top\mathbf{b}`}</M> is the length of <Sym c="a">a</Sym> times the signed length of the shadow of <M>{String.raw`\mathbf{b}`}</M> on it. <b>The sign reads the angle:</b> positive when the arrows lean the same way, zero at a right angle, negative when they oppose.</p>
      </KeyIdea>
      <p>
        With numbers: <M>{String.raw`\ca{\mathbf{a}} = (3, 1)`}</M> and <M>{String.raw`\mathbf{b} = (1, 3)`}</M>. Multiply matching entries and add to get <M>{String.raw`3\cdot 1 + 1\cdot 3 = 6`}</M>. The <Term id="norm">length</Term> of each arrow is <M>{String.raw`\sqrt{3^2+1^2} = \sqrt{10}`}</M>, so lengths multiply to 10 and the shadow shrinks them by a factor 0.6, the cosine of the angle between them.
      </p>
      <Math>{String.raw`\ca{\mathbf{a}}^\top\mathbf{b} = \sum_i a_i b_i = \lVert\ca{\mathbf{a}}\rVert\,\lVert\mathbf{b}\rVert \cos\theta`}</Math>
      <p>
        In words: multiply matching entries and add, or multiply the two lengths by the cosine of the angle between the arrows. The two recipes are always the same number.
      </p>
      <PyStep nb={dotNb} id="twoways">
        <p>Guess first: the cosine is 0.6. Is the angle closer to 30, 53 or 70 degrees? The last line checks the third side of the triangle against the law of cosines.</p>
      </PyStep>
      <Algebra title="why the sum of products is length times length times cosine" kind="derivation">
        <p>Multiply out the squared length of the third side of the triangle <M>{String.raw`\ca{\mathbf{a}}, \mathbf{b}, \mathbf{b}-\ca{\mathbf{a}}`}</M>:</p>
        <Math>{String.raw`\lVert\mathbf{b}-\ca{\mathbf{a}}\rVert^2 = \lVert\ca{\mathbf{a}}\rVert^2 + \lVert\mathbf{b}\rVert^2 - 2\,\ca{\mathbf{a}}^\top\mathbf{b}`}</Math>
        <p>The law of cosines says the same quantity is <M>{String.raw`\lVert\ca{\mathbf{a}}\rVert^2 + \lVert\mathbf{b}\rVert^2 - 2\lVert\ca{\mathbf{a}}\rVert\lVert\mathbf{b}\rVert\cos\theta`}</M>. Cancel what both share and the identity remains. In words: the algebra and the geometry measure the same triangle.</p>
      </Algebra>

      <KeyIdea
        id="unit-vector-is-a-ruler"
        breaks={<>Only a unit ruler reads a true length: dot with a ruler of length 3 and every reading comes out three times too big.</>}
      >
        <p>A unit vector <M>{String.raw`\ca{\mathbf{u}}`}</M> is a ruler of length 1 laid along one direction, so <b><M>{String.raw`\ca{\mathbf{u}}^\top\mathbf{b}`}</M> reads how far <M>{String.raw`\mathbf{b}`}</M> goes in direction <M>{String.raw`\ca{\mathbf{u}}`}</M>.</b> Ordinary coordinates are these readings, taken with <M>{String.raw`\mathbf{e}_1, \mathbf{e}_2`}</M>.</p>
      </KeyIdea>
      <p>
        Turn the whole drawing and both arrows and the shadow turn with it, so the reading does not change: it depends on the arrows, not on the axes you wrote them in (lesson 08 builds on this).
      </p>
      <p>
        Fall detection uses it. A pose estimator gives pixel coordinates for the hip midpoint and the shoulder midpoint; the torso arrow runs from hip to shoulder. In an image y points down, so the ruler for &quot;up&quot; is <M>{String.raw`\ca{\mathbf{u}} = (0, -1)`}</M> (see the camera axes in the conventions). Dividing by the torso length, which changes as the person walks toward the camera, gives a pure direction reading:
      </p>
      <Math>{String.raw`\text{upright} = \frac{\mathbf{t}^\top\ca{\mathbf{u}}}{\lVert\mathbf{t}\rVert}`}</Math>
      <p>
        In words: the fraction of the torso that points up, 1 when standing and 0 when lying flat.
      </p>
      <PyStep nb={dotNb} id="torso">
        <p>Guess first: which of the four poses (standing, leaning, lying, head down) gets a negative reading, and why?</p>
      </PyStep>

      <H3>Projection onto a line</H3>
      <p>
        A new question: which point on the line through <Sym c="a">a</Sym> is closest to <M>{String.raw`\mathbf{b}`}</M>? Drag the tips below, or press Step to turn <M>{String.raw`\mathbf{b}`}</M> and watch the shadow change sign. The foot of the perpendicular is the <Term id="projection">projection</Term> <M>{String.raw`\cc{\mathbf{p}}`}</M>, and what is left, <M>{String.raw`\cb{\mathbf{e}} = \mathbf{b}-\cc{\mathbf{p}}`}</M>, is the <Term id="residual">residual</Term>: the part of <M>{String.raw`\mathbf{b}`}</M> the line cannot explain.
      </p>
      <KeyIdea
        id="projection-is-the-closest-point"
        breaks={<>&quot;Closest&quot; means straight-line distance. A weighted or absolute-value distance picks a different point (lesson 07).</>}
      >
        <p>Any other point <M>{String.raw`\mathbf{q}`}</M> on the line is the far end of a right triangle whose hypotenuse is <M>{String.raw`\mathbf{b}-\mathbf{q}`}</M>, and a hypotenuse is longer than the leg <M>{String.raw`\cb{\mathbf{e}}`}</M>. So <b>the foot of the perpendicular is the closest point of the line.</b></p>
      </KeyIdea>
      <p>
        To compute it, say <M>{String.raw`\cc{\mathbf{p}} = \cd{c}\,\ca{\mathbf{a}}`}</M> (some number of copies of <Sym c="a">a</Sym>) and demand <M>{String.raw`\cb{\mathbf{e}}`}</M> be perpendicular: <M>{String.raw`\ca{\mathbf{a}}^\top(\mathbf{b} - \cd{c}\ca{\mathbf{a}}) = 0`}</M>. For our numbers that is <M>{String.raw`6 - 10c = 0`}</M>, so <M>{String.raw`\cd{c} = 0.6`}</M>, <M>{String.raw`\cc{\mathbf{p}} = (1.8, 0.6)`}</M> and <M>{String.raw`\cb{\mathbf{e}} = (-0.8, 2.4)`}</M>. In general:
      </p>
      <Math>{String.raw`\cc{\mathbf{p}} = \frac{\ca{\mathbf{a}}^\top \mathbf{b}}{\ca{\mathbf{a}}^\top \ca{\mathbf{a}}}\,\ca{\mathbf{a}}`}</Math>
      <p>
        In words: measure how far <M>{String.raw`\mathbf{b}`}</M> goes along <Sym c="a">a</Sym> (the dot product), divide by the length of <Sym c="a">a</Sym> squared to count it in copies of <Sym c="a">a</Sym>, then lay that many copies of <Sym c="a">a</Sym> down.
      </p>
      <ProjectionPlayground follow={{ nb: dotNb, a: 'a', b: 'b', report: 'report' }} />
      <PyStep nb={dotNb} id="line">
        <p>Guess first: before running, what are <code>p</code> and <code>e</code>, and what is <code>a . e</code>? The widget above follows <code>a</code> and <code>b</code>: edit the <code>b</code> line, run again, and watch the shadow move.</p>
      </PyStep>
      <KeyIdea
        id="projecting-twice-changes-nothing"
        breaks={<>A slanted (oblique) projection also satisfies <M>{String.raw`P^2 = P`}</M>, but it is not symmetric and does not give the closest point. The closest-point projection is the one with both properties: <M>{String.raw`P^2 = P`}</M> and <M>{String.raw`P^\top = P`}</M>.</>}
      >
        <p>Projection is a matrix, the <Term id="projection-matrix">projection matrix</Term> <M>{String.raw`P = \ca{\mathbf{a}}\ca{\mathbf{a}}^\top / \ca{\mathbf{a}}^\top\ca{\mathbf{a}}`}</M>, read right to left: measure along <Sym c="a">a</Sym>, then rebuild along <Sym c="a">a</Sym>. A column times a row has rank 1, and <b>once a point is on the line, projecting again changes nothing:</b> <M>{String.raw`P^2 = P`}</M>.</p>
      </KeyIdea>
      <ExplainBack prompt={<>Why is the foot of the perpendicular the closest point of the line to <M>{String.raw`\mathbf{b}`}</M>? Answer in two sentences.</>}>
        <p>Take any other point on the line and join it to b. That segment is the long side of a right triangle whose short side is the perpendicular drop, and the long side of a right triangle is always longer, so the foot wins.</p>
      </ExplainBack>

      <H3>Projection onto a subspace</H3>
      <p>
        What if one line is not enough? Take the shelf counter of lessons 05A and 05B: it reports (left, right, total), so its columns are <M>{String.raw`(1,0,1)`}</M> and <M>{String.raw`(0,1,1)`}</M>, and every report it can make lies on the sheet <M>{String.raw`\text{total} = \text{left} + \text{right}`}</M>. The report <M>{String.raw`\mathbf{b} = (2, 3, 4)`}</M> is off the sheet, so <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> has no solution. The next best thing is the closest report the counter could have made, <M>{String.raw`\cc{\mathbf{p}} = A\cd{\hat{\mathbf{x}}}`}</M>, with the error <M>{String.raw`\cb{\mathbf{e}}`}</M> standing out of the sheet. The playground in section 2 has a plane view for exactly this sheet, and it switches to it when you run the cell below.
      </p>
      <KeyIdea
        id="best-miss-is-perpendicular"
        breaks={<>&quot;Perpendicular to the sheet&quot; is a finite check, one dot product per column, and it needs straight-line distance. Another distance gives another condition.</>}
      >
        <p>If the error had any shadow on a column, sliding along that column would shorten it. So at the best point <b>the error is perpendicular to every column of the sheet</b>: <M>{String.raw`A^\top\cb{\mathbf{e}} = \mathbf{0}`}</M>, one dot product per column.</p>
      </KeyIdea>
      <Algebra title="the normal equations from a right angle" kind="derivation">
        <p>Let <M>{String.raw`A`}</M> have independent columns. The foot is <M>{String.raw`\cc{\mathbf{p}} = A\cd{\hat{\mathbf{x}}}`}</M> and the error <M>{String.raw`\cb{\mathbf{e}} = \mathbf{b} - A\cd{\hat{\mathbf{x}}}`}</M>. The rows of <M>{String.raw`A^\top`}</M> are the columns of <M>{String.raw`A`}</M>, so all the right angles stack into one equation:</p>
        <Math>{String.raw`A^\top(\mathbf{b} - A\cd{\hat{\mathbf{x}}}) = \mathbf{0} \quad\Longrightarrow\quad A^\top A\,\cd{\hat{\mathbf{x}}} = A^\top\mathbf{b}`}</Math>
        <p>These are the normal equations (the subject of <Link to="/course/07-least-squares">lesson 07</Link>). With independent columns <M>{String.raw`A^\top A`}</M> is invertible, so</p>
        <Math>{String.raw`\cd{\hat{\mathbf{x}}} = (A^\top A)^{-1}A^\top \mathbf{b}, \qquad \cc{\mathbf{p}} = P\mathbf{b}, \qquad P = A(A^\top A)^{-1}A^\top`}</Math>
        <p>In words: dot <M>{String.raw`\mathbf{b}`}</M> with every column, solve for the recipe <M>{String.raw`\cd{\hat{\mathbf{x}}}`}</M> that has those same dot products, and build the foot from that recipe. With one column it is the line formula.</p>
      </Algebra>
      <p>
        For the shelf counter, <M>{String.raw`A^\top A = \begin{bmatrix}2&1\\1&2\end{bmatrix}`}</M> and <M>{String.raw`A^\top\mathbf{b} = (6, 7)`}</M>, which gives <M>{String.raw`\cd{\hat{\mathbf{x}}} = (\tfrac53, \tfrac83)`}</M> and <M>{String.raw`\cc{\mathbf{p}} = (\tfrac53, \tfrac83, \tfrac{13}{3})`}</M>. The error is <M>{String.raw`\cb{\mathbf{e}} = (\tfrac13, \tfrac13, -\tfrac13)`}</M>, which lies in the <Term id="orthogonal-complement">orthogonal complement</Term> of the sheet: the vectors perpendicular to all of it.
      </p>
      <KeyIdea
        id="projection-computes-the-split"
        breaks={<>It needs independent columns for <M>{String.raw`(A^\top A)^{-1}`}</M>. With dependent columns the foot is still unique, but <M>{String.raw`\cd{\hat{\mathbf{x}}}`}</M> is not (lessons 07 and 12B).</>}
      >
        <p>Projection computes lesson 05B&apos;s split of <M>{String.raw`\mathbf{b}`}</M>: <M>{String.raw`\cc{\mathbf{p}}`}</M> is <M>{String.raw`\mathbf{b}_{\text{col}}`}</M>, <M>{String.raw`\cb{\mathbf{e}}`}</M> is <M>{String.raw`\mathbf{b}_{\text{left}}`}</M>, and <b><M>{String.raw`P`}</M> and <M>{String.raw`I-P`}</M> are the two halves.</b> The leftover is exactly the error no input can fix.</p>
      </KeyIdea>
      <PyStep nb={dotNb} id="sheet">
        <p>Guess first: the error <M>{String.raw`\cb{\mathbf{e}}`}</M> should be perpendicular to both columns. Which known vector from lesson 05B should it be a multiple of? The playground in section 2 follows <code>report</code> (it switches to its plane view): edit it and run again.</p>
      </PyStep>
      <p>
        <Hi>The error is exactly 05B&apos;s left-null part.</Hi> If the columns are orthonormal (a matrix <M>{String.raw`Q`}</M>) then <M>{String.raw`Q^\top Q = I`}</M> and <M>{String.raw`P = QQ^\top`}</M> needs no inverse; lesson 08 shows how to straighten any basis into that form.
      </p>

      <H3>A row vector is a function</H3>
      <p>
        So far a vector was an arrow to measure along. Turn it around: what does one row of a matrix do? By lesson 02 a row <M>{String.raw`\ca{\mathbf{w}}^\top`}</M>, read as a function, is a <Term id="dual-vector">dual vector</Term>: it takes a vector <M>{String.raw`\cd{\mathbf{x}}`}</M> and returns one number <M>{String.raw`\ca{\mathbf{w}}^\top\cd{\mathbf{x}}`}</M>. Where in the plane is that number 0, and where is it 1? For <M>{String.raw`\ca{\mathbf{w}} = (2, 1)`}</M>, zero happens on the line <M>{String.raw`2x_1 + x_2 = 0`}</M>, perpendicular to <Sym c="a">w</Sym>. The value 1 is a parallel line a distance <M>{String.raw`1/\lVert\ca{\mathbf{w}}\rVert = 0.447`}</M> away. Every <Term id="level-set">level set</Term> is a line like this, evenly spaced like contours on a hill.
      </p>
      <LevelSets />
      <KeyIdea
        id="row-is-a-stack-of-level-lines"
        breaks={<>An offset <M>{String.raw`\ca{\mathbf{w}}^\top\mathbf{x} + b`}</M> only shifts the sheets. A nonlinear function bends them, and only near one point does it look like a row: that row is the gradient (lesson 14).</>}
      >
        <p>A row <M>{String.raw`\ca{\mathbf{w}}^\top`}</M> is a ruler laid across the whole space: its reading is constant on lines (planes, in 3D) perpendicular to <Sym c="a">w</Sym>, <b>the reading counts the sheets you have crossed</b>, and doubling <Sym c="a">w</Sym> packs the sheets twice as tight. The zero sheet is the row&apos;s null space.</p>
      </KeyIdea>
      <p>
        Drag the tips below. The green segment is the shadow of <M>{String.raw`\cd{\mathbf{x}}`}</M> on <Sym c="a">w</Sym>, and the reading is <M>{String.raw`\lVert\ca{\mathbf{w}}\rVert`}</M> times that shadow. This is the same picture as the dot product, seen as a function of <M>{String.raw`\cd{\mathbf{x}}`}</M>. A layer <code>nn.Linear(n, 1)</code> is one such row, and <M>{String.raw`A\mathbf{x}`}</M> is a stack of such readings, one per row, as lesson 05B used.
      </p>
      <RowVectorContours />
      <p>
        Images give the clearest example. Converting RGB to gray is one row, <M>{String.raw`\ca{\mathbf{w}} = (0.299, 0.587, 0.114)`}</M>, the weights in <a href="https://docs.opencv.org/4.x/de/d25/imgproc_color_conversions.html" target="_blank" rel="noreferrer">OpenCV&apos;s color conversion documentation</a>. All colours with one gray value form a sheet perpendicular to <Sym c="a">w</Sym>. Two colours on the same sheet differ by a vector in the row&apos;s null space (lesson 05A&apos;s &quot;what the map forgets&quot;), so grayscale cannot tell them apart.
      </p>
      <PyStep nb={dotNb} id="gray">
        <p>Guess first: a red and a green with the same gray value. Will the gray image show any edge between the two halves?</p>
      </PyStep>
      <GoesWrong
        title="A row vector that is secretly a column"
        symptom={<>A loss that should be one number per sample comes out as an <code>(N, N)</code> table, and training looks plausible but is wrong. Nothing crashes.</>}
        cause={<>A <code>(n,)</code> array has no orientation, while <code>(n, 1)</code> and <code>(1, n)</code> do. Weights stored as <code>(n, 1)</code> turn <code>X @ w</code> into <code>(N, 1)</code>, and subtracting a <code>(N,)</code> target broadcasts to <code>(N, N)</code>, which a mean averages into a believable number.</>}
        fix={<>Print shapes at every step, keep weights as <code>(n,)</code> with <code>@</code>, and assert <code>score.shape == (N,)</code> after the product.</>}
      />
      <PyStep nb={dotNb} id="graybug">
        <p>This cell has a bug and NumPy raises nothing. Guess first: what shape is <code>error</code>, and is the mean squared error near the true value 0?</p>
      </PyStep>

      <H3>Cosine similarity and its traps</H3>
      <p>
        Back to the score of 0.8. A dot product mixes how long the vectors are with which way they point. Divide both lengths out and only the direction is left:
      </p>
      <Math>{String.raw`\cos\theta = \frac{\ca{\mathbf{a}}^\top\mathbf{b}}{\lVert\ca{\mathbf{a}}\rVert\,\lVert\mathbf{b}\rVert}`}</Math>
      <p>
        In words: the dot product of the two arrows after each is shrunk to length 1.
      </p>
      <KeyIdea
        id="cosine-keeps-only-direction"
        breaks={<>Sometimes the length carries information, such as confidence or how much of the object was visible. If so, keep the norm as its own number instead of throwing it away.</>}
      >
        <p>The <Term id="cosine-similarity">cosine similarity</Term> stays the same however far you stretch either vector, so <b>it keeps the direction and drops the length.</b> After <Term id="l2-normalization">L2 normalization</Term>, <M>{String.raw`\lVert\mathbf{a}-\mathbf{b}\rVert^2 = 2 - 2\cos\theta`}</M>, so dot product, cosine and distance rank a gallery identically.</p>
      </KeyIdea>
      <p>
        Is a cosine of 0.3 large? That depends on the dimension. Two random directions rarely line up, and the cosine of a random pair varies by about <M>{String.raw`1/\sqrt{d}`}</M>: 0.58 in 3 dimensions, 0.036 in 768.
      </p>
      <KeyIdea
        id="unrelated-is-nearly-perpendicular"
        breaks={<>Real embeddings are not random. They share a common direction, a narrow cone, so unrelated pairs can sit well above zero; subtract the mean vector first.</>}
      >
        <p>In high dimensions <b>unrelated vectors are nearly perpendicular</b>, so a similarity score only means something against the background of unrelated pairs: 0.3 is noise in 3 dimensions and eight times the noise in 768.</p>
      </KeyIdea>
      <Algebra title="Quick refresher: why the spread is one over root d">
        <p>The standard deviation is the typical distance of a random number from its mean, and the variance is its square. Variances of independent numbers add. A dot product of two random vectors with unit-variance entries adds d such products, so its spread is <M>{String.raw`\sqrt{d}`}</M>; dividing by two lengths of about <M>{String.raw`\sqrt{d}`}</M> each leaves <M>{String.raw`1/\sqrt{d}`}</M>.</p>
      </Algebra>
      <p>
        Press Step to walk through the dimensions. The shared offset adds the same amount to every entry, which is the narrow cone; subtracting the mean vector undoes it.
      </p>
      <CosineSpread />
      <PyStep nb={dotNb} id="spread">
        <p>Guess first: with a shared offset of 1 in 768 dimensions, will the typical cosine of unrelated pairs be near 0, 0.5 or 1? The cell uses <code>einsum</code> from lesson 02T for one dot product per row.</p>
      </PyStep>
      <p>
        This is not only a toy. Ethayarajh (2019) found that contextual word representations are not isotropic (not spread evenly in all directions), and Mu and Viswanath (2018) improved word vectors by removing &quot;the common mean vector and a few top dominating directions&quot;. So calibrate on pairs you know are unrelated, and treat a cosine as a ranking, not a probability.
      </p>
      <GoesWrong
        title="Cosine on unnormalized embeddings"
        symptom={<>One long vector wins every comparison, whatever the query shows. The same product in bright and dim light scores differently.</>}
        cause={<>A raw dot product scales with both lengths, so the norm (which can track image contrast or crop size) leaks into the score. You called it cosine, but it is not.</>}
        fix={<>L2-normalize every vector once, at ingest and for each query, and assert that the norms are 1 before you build an inner-product index.</>}
      />
      <PyStep nb={dotNb} id="gallery">
        <p>This cell has a bug and nothing crashes. Guess first: the query is a noisy copy of SKU 2. Which SKU will the raw dot product pick, and why?</p>
      </PyStep>
      <InTheWild title="Cosine similarity in vector search and template matching" field="Search and vision">
        <p>
          The FAISS wiki says to normalize stored vectors and queries (<code>faiss.normalize_L2</code>) and use an inner-product index such as <code>IndexFlatIP</code>, so the score is the cosine; on normalized vectors squared L2 distance is 2 minus twice the inner product, the identity above. OpenCV&apos;s <code>cv2.matchTemplate</code> with <code>TM_CCORR_NORMED</code> scores each window by the cosine between patch and template, and <code>TM_CCOEFF_NORMED</code> subtracts each one&apos;s mean first, the same centering trick.
        </p>
        <TemplateMatchFig />
      </InTheWild>
      <ExplainBack prompt={<>Why does a cosine of 0.3 mean a lot in 768 dimensions and almost nothing in 3? Answer in two sentences.</>}>
        <p>Random directions in 3 dimensions often land fairly close to each other, with a spread of about 0.58, so 0.3 is ordinary. In 768 dimensions random pairs are almost perpendicular, with a spread of about 0.036, so 0.3 is far outside the background.</p>
      </ExplainBack>
      <PaperWrites
        paper="Vaswani et al., Attention Is All You Need (NeurIPS 2017)"
        href="https://arxiv.org/abs/1706.03762"
        tex={String.raw`\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\!\left(\frac{QK^{T}}{\sqrt{d_k}}\right)V`}
        where="Section 3.2.1, eq. (1)"
      >
        <p>The text says &quot;We compute the dot products of the query with all keys, divide each by <M>{String.raw`\sqrt{d_k}`}</M>, and apply a softmax function&quot;. Decoded:</p>
        <ul>
          <li>The rows of <M>{String.raw`Q`}</M> are query vectors and the rows of <M>{String.raw`K`}</M> are key vectors, so <M>{String.raw`QK^{T}`}</M> is the table of every query-key dot product: one measurement per pair.</li>
          <li>Dividing by <M>{String.raw`\sqrt{d_k}`}</M> is this lesson&apos;s spread. The paper&apos;s footnote assumes the components of <M>{String.raw`\mathbf{q}`}</M> and <M>{String.raw`\mathbf{k}`}</M> are independent with mean 0 and variance 1, so <M>{String.raw`\mathbf{q}\cdot\mathbf{k}`}</M> has variance <M>{String.raw`d_k`}</M>; without the division the softmax saturates, with extremely small gradients.</li>
        </ul>
        <p>Notation clash: the paper stacks vectors as rows, while this course uses columns, so the paper&apos;s <M>{String.raw`QK^{T}`}</M> is the table of <M>{String.raw`\mathbf{q}_i^\top\mathbf{k}_j`}</M> in this course&apos;s notation.</p>
      </PaperWrites>
      <GoDeeper to="/advanced/random-projections#the-johnson-lindenstrauss-lemma">A random projection keeps all these dot products and distances nearly intact with far fewer dimensions.</GoDeeper>

      <FurtherReading
        items={[
          { title: 'Essence of linear algebra, chapter 9: Dot products and duality (3Blue1Brown)', href: 'https://www.3blue1brown.com/lessons/dot-products', why: 'The clearest picture of why a row vector is a function.' },
          { title: 'MIT 18.06 Linear Algebra, lecture 15: Projections onto subspaces (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-15-projections-onto-subspaces/', why: 'The same normal-equations argument worked out step by step.' },
          { title: 'FAISS wiki: MetricType and distances', href: 'https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances', why: 'Exactly how to get cosine similarity from an inner-product index.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>Normalize embeddings once at ingest, assert that every norm is 1, and use an inner-product index; then cosine, dot product and L2 distance rank alike. Compare scores only within one model, calibrate a threshold on pairs you know are unrelated, and center the vectors first if they sit in a narrow cone. When a fit leaves error, project: the part you can explain and the part you cannot are perpendicular. In code, keep weights as <code>(n,)</code> and assert output shapes.</p>
      </Note>

      <CanSay>
        <li>A dot product is a shadow times a length, and its sign reads the angle between the arrows.</li>
        <li>Dotting with a unit vector reads how far a vector goes in that direction, which is what a coordinate is.</li>
        <li>The projection onto a line is the closest point of the line, found where the error is perpendicular.</li>
        <li>The projection matrix measures along a and rebuilds along a, so projecting twice equals projecting once.</li>
        <li>The best miss is perpendicular to every column of the sheet, which gives the normal equations.</li>
        <li>Projection computes the split of b into its reachable part and the left-null error.</li>
        <li>A row vector is a ruler of evenly spaced sheets, and its reading counts the sheets crossed.</li>
        <li>Cosine similarity keeps direction and drops length; in high dimensions unrelated vectors are nearly perpendicular.</li>
      </CanSay>

      <Checks>
        <Check q="A vector search returns cosine 0.82 for one pair in a 768-dimensional embedding space and 0.82 for another pair in a model whose vectors all sit in a narrow cone. Which score would you trust more, and what would you compute to decide?">
          <p>
            Trust the first more. In 768 dimensions random pairs score about 0 with spread 0.036, so 0.82 is far above noise. In a narrow-cone model unrelated pairs may already score high, so 0.82 may be barely above background. Compute the cosines of many pairs you know are unrelated, look at their mean and spread, and judge 0.82 against that. Subtracting the mean vector and recomputing is the cheap fix.
          </p>
        </Check>
        <Check q={<>The row vector <M>{String.raw`\mathbf{w} = (3, 4)`}</M> defines the function <M>{String.raw`\mathbf{w}^\top\mathbf{x}`}</M>. Where is the line <M>{String.raw`\mathbf{w}^\top\mathbf{x} = 10`}</M>, how far is it from the line <M>{String.raw`\mathbf{w}^\top\mathbf{x} = 0`}</M>, and in which direction does the value increase fastest?</>}>
          <p>
            The line <M>{String.raw`3x_1 + 4x_2 = 10`}</M> is perpendicular to <M>{String.raw`\mathbf{w}`}</M> and passes through <M>{String.raw`\mathbf{w}\cdot 10/25 = (1.2, 1.6)`}</M>. Its distance from the zero line is <M>{String.raw`10/\lVert\mathbf{w}\rVert = 10/5 = 2`}</M>. The value increases fastest along <M>{String.raw`\mathbf{w}`}</M> itself, because that crosses the sheets most quickly: each unit of length adds <M>{String.raw`\lVert\mathbf{w}\rVert = 5`}</M> to the value.
          </p>
        </Check>
        <Check q={<>A colleague says the closest consistent report to <M>{String.raw`\mathbf{b} = (2, 3, 4)`}</M> for the shelf counter is <M>{String.raw`(2, 3, 5)`}</M>, because it changes only the total. Test the claim.</>}>
          <p>
            The error is <M>{String.raw`\mathbf{e} = (0, 0, -1)`}</M>, which has length 1, but <M>{String.raw`A^\top\mathbf{e} = (-1, -1)`}</M> is not zero, so the error is not perpendicular to the columns and a closer point exists. The true projection <M>{String.raw`(\tfrac53, \tfrac83, \tfrac{13}{3})`}</M> leaves an error of length <M>{String.raw`1/\sqrt{3} \approx 0.58`}</M>, which is shorter.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
