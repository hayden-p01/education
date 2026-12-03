import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Term } from '../../../components'
import { coordsNb, dataNb, spanNb, walkNb } from '../notebooks/m01'
import { RgbCubeFig } from '../widgets/m01/figures'
import { SpanExplorer } from '../widgets/m01/SpanExplorer'
import { TwoGrids } from '../widgets/m01/TwoGrids'
import { VectorOps } from '../widgets/m01/VectorOps'
import '../styles/m01.css'

export default function M01VectorsAndSpaces() {
  return (
    <div className="m01">
      <Refresher>
        <p>
          An array is a list of numbers with a shape: a color image is an array of shape (height, width, channels), see <Link to="/course/00-the-map#three-pictures-arrows-grids-and-data">the three pictures</Link>. In the plane a point is a pair of numbers, and you add two arrows by walking along one and then the other.
        </p>
      </Refresher>

      <p>
        A fall detector looks at a person and gets 17 body keypoints, each an (x, y) pair. A shelf counter looks at a photo and gets a 224 by 224 grid of three color values. Both hand the model a long list of numbers. Three questions come up. Can you add or average two of these lists and get something meaningful? What does it mean for two to be near each other? What would it take to say where one is? This lesson answers the first and the third. The second needs length and angle, which arrive in <Link to="/course/06-dot-products-and-projection">lesson 06</Link>.
      </p>

      <H3>What a vector is</H3>
      <KeyIdea
        id="three-faces"
        breaks={
          <>
            Arrows stop being drawable after 3 numbers, so past that you work from the list and the add-and-scale faces alone. None of the faces says what &quot;near&quot; means: that needs a ruler, which arrives in <Link to="/course/06-dot-products-and-projection">lesson 06</Link>. And the list face hides meaning: adding two boxes <M>[x, y, w, h]</M> is legal arithmetic, but the result may not be a box you want.
          </>
        }
      >
        <p>
          A <Term id="vector">vector</Term> has three faces, and each is the right one for some problem.
        </p>
        <ul>
          <li>
            <b>The arrow</b> has a length and a direction. It is how you picture a step, such as a wrist moving between two video frames.
          </li>
          <li>
            <b>The list</b> is the <Term id="coordinates">coordinates</Term> you type into code, such as <code>(2, 1)</code> or the pixel <code>(200, 30, 30)</code>.
          </li>
          <li>
            <b>The add-and-scale object</b> is anything you can add and scale. This face decides whether an average or a blend means something, and it is the one the rest of the course leans on.
          </li>
        </ul>
      </KeyIdea>

      <h4>What a vector could represent</h4>
      <ul>
        <li>An RGB pixel: 3 numbers, a point in the color cube.</li>
        <li>A box <M>[x, y, w, h]</M> from a shelf counter: 4 numbers.</li>
        <li>A keypoint <M>(x, y)</M>: 2 numbers. A pose is 17 of them, so 34 numbers.</li>
        <li>An image: <M>{String.raw`224 \times 224 \times 3 = 150{,}528`}</M> numbers.</li>
        <li>An embedding a network produces for an image or a word: often a few hundred numbers.</li>
        <li>A polynomial <M>{String.raw`a + bx + cx^2`}</M>: its 3 coefficients.</li>
      </ul>
      <p>
        One theory covers all of them because all can be added and scaled. Every picture here uses 2 or 3 numbers. <b>The picture is a model of what happens in any number of dimensions, so keep asking which face you are using.</b>
      </p>

      <h4>Adding and scaling by hand</h4>
      <p>
        Take <M>{String.raw`\ca{\mathbf{u}} = (2, 1)`}</M>: two steps right, one step up. Take <M>{String.raw`\cb{\mathbf{v}} = (1, 2)`}</M>. Walk along <M>{String.raw`\ca{\mathbf{u}}`}</M>, then from where you stopped walk along <M>{String.raw`\cb{\mathbf{v}}`}</M>. You end at <M>{String.raw`(2+1,\, 1+2) = (3, 3)`}</M>. Walk <M>{String.raw`\cb{\mathbf{v}}`}</M> first and you end at the same place. To scale, multiply every entry: <M>{String.raw`2\,\ca{\mathbf{u}} = (4, 2)`}</M> is the same arrow twice as long, and <M>{String.raw`-\ca{\mathbf{u}} = (-2, -1)`}</M> is the arrow turned around.
      </p>
      <VectorOps />
      <KeyIdea
        id="add-is-walking"
        breaks={
          <>
            For a pose or an image there is no floor to walk on, only the entry-by-entry rule, and a negative scale is not &quot;turn around&quot; for a color: brightness -10 is not a thing you can see.
          </>
        }
      >
        <p>
          <Hi>Adding is walking one arrow, then the other.</Hi> You land at the sum, and the order does not matter. Scaling stretches an arrow, shrinks it, or turns it around when the factor is negative. In numbers, both are done entry by entry.
        </p>
      </KeyIdea>
      <Math>{String.raw`\ca{\mathbf{u}} + \cb{\mathbf{v}} = \cc{(u_1 + v_1,\; u_2 + v_2)}, \qquad k\,\ca{\mathbf{u}} = (k u_1,\; k u_2)`}</Math>
      <p>In words: the sum adds matching entries, and scaling multiplies every entry by the same number.</p>
      <PyStep nb={walkNb} id="add">
        <p>Guess first: if the keypoint makes move u and then move v, where does it end up? What is the point halfway between the two arrows?</p>
      </PyStep>
      <p>
        <b>A vector space is any collection of objects you can add and scale, with the usual rules</b> (order does not matter, there is a zero object). Every later use of &quot;linear&quot; needs only these two operations. The origin is the zero vector, the arrow of no steps, and a point and the arrow from the origin to it carry the same data. Length and angle are not part of the definition: a vector space has no ruler yet. In NumPy a vector has shape <code>(n,)</code>, with no row or column orientation, and <code>*</code> acts entry by entry.
      </p>

      <H3>Linear combinations and span</H3>
      <p>
        Give yourself two arrows, <M>{String.raw`\ca{\mathbf{a}_1}`}</M> and <M>{String.raw`\cb{\mathbf{a}_2}`}</M>, and a slider for each. You may stretch or flip each arrow by any amount, then walk one after the other. A sum of scaled arrows is a <Term id="linear-combination">linear combination</Term>, and the set of all of them is the <Term id="span">span</Term>.
      </p>
      <Math>{String.raw`\cc{\mathbf{p}} = c_1\,\ca{\mathbf{a}_1} + c_2\,\cb{\mathbf{a}_2} + \dots`}</Math>
      <p>In words: p is where you land after c1 steps along the first arrow, c2 along the second, and so on. The numbers c1, c2 are the slider settings.</p>
      <p>
        By hand, take <M>{String.raw`\ca{\mathbf{a}_1} = (2, 1)`}</M> and <M>{String.raw`\cb{\mathbf{a}_2} = (1, 2)`}</M>. With <M>{String.raw`c_1 = 1`}</M> and <M>{String.raw`c_2 = 2`}</M> you reach <M>{String.raw`(4, 5)`}</M>. Change <M>{String.raw`\cb{\mathbf{a}_2}`}</M> to <M>{String.raw`(4, 2)`}</M>, which points the same way, and every combination becomes <M>{String.raw`(c_1 + 2c_2)\,(2, 1)`}</M>: you slide along a line, and <M>{String.raw`(4, 5)`}</M> is out of reach.
      </p>
      <Note kind="question" label="Predict first">
        <p>
          In <M>{String.raw`\mathbb{R}^3`}</M>, what do two arrows that are not parallel reach? What does a third arrow add if it lies in that set, and what if it sticks out of it? Decide, then open the 3D mode below.
        </p>
      </Note>
      <SpanExplorer />
      <p>
        In 2D, press Step to tilt <M>{String.raw`\cb{\mathbf{a}_2}`}</M> until the plane collapses to a line, and try to land the dot on the target <M>{String.raw`\cc{\mathbf{b}}`}</M> before and after. In 3D, lift a3 out of the plane.
      </p>
      <KeyIdea
        id="span-is-reach"
        breaks={
          <>
            A point can be reachable only with huge slider settings, and a target that is almost in the span, like a noisy measurement, is simply not in it. What to do then is <Link to="/course/07-least-squares">lesson 07</Link>.
          </>
        }
      >
        <p>
          <b>The span is every place you can reach with the sliders.</b> It always contains the origin (all sliders at 0) and it is flat: add two reachable points, or scale one, and you are still inside. A set with these properties is a <Term id="subspace">subspace</Term>. Lines and planes through the origin are subspaces.
        </p>
      </KeyIdea>
      <p>
        Asking whether a target <M>{String.raw`\mathbf{b}`}</M> is in the span is asking for coefficients with <M>{String.raw`c_1\mathbf{a}_1 + c_2\mathbf{a}_2 = \mathbf{b}`}</M>, a linear system that <Link to="/course/04-solving-ax-b">lesson 04</Link> solves in general. Here we can read the coefficients straight off the entries.
      </p>
      <PyStep nb={spanNb} id="reach">
        <p>Guess first: both targets share x = 3 and y = -1. Which one is in the plane?</p>
      </PyStep>
      <p>
        The first two entries fix c1 and c2, because only <code>a1</code> moves x and only <code>a2</code> moves y. Rebuilding with those values reproduces <code>b_in</code> exactly, but misses the third entry of <code>b_out</code> by 1: no slider setting reaches it. <Hi>A target is in the span exactly when the rebuilt combination matches it.</Hi>
      </p>

      <H3>Independence, basis and dimension</H3>
      <p>
        In the 3D widget the third arrow, while it lay inside the plane, was wasted: it added no new reach. A set of arrows is <Term id="linear-independence">independent</Term> when none of them is already in the span of the others.
      </p>
      <KeyIdea
        id="no-wasted-arrow"
        breaks={
          <>
            &quot;Wasted&quot; is all or nothing in exact arithmetic, but real data is never exactly dependent. A duplicated column with a little noise is independent on paper and nearly useless in practice (see the pitfall below).
          </>
        }
      >
        <p>
          <b>Independent means no arrow is wasted: each one adds a direction the others cannot reach.</b> If one arrow lies in the span of the rest, some recipe with nonzero amounts adds up to the zero vector. Independent means the only recipe for zero is the trivial one, every amount 0.
        </p>
      </KeyIdea>
      <p>
        By hand: since <M>{String.raw`2\cdot(2,1) - 1\cdot(4,2) = (0,0)`}</M>, the arrows <M>{String.raw`(2,1)`}</M> and <M>{String.raw`(4,2)`}</M> are dependent. For <M>{String.raw`(2,1)`}</M> and <M>{String.raw`(1,2)`}</M>, the equations <M>{String.raw`2c_1 + c_2 = 0`}</M> and <M>{String.raw`c_1 + 2c_2 = 0`}</M> give <M>{String.raw`c_2 = -2c_1`}</M>, then <M>{String.raw`c_1 - 4c_1 = 0`}</M>, so both amounts are 0. They are independent.
      </p>
      <PyStep nb={spanNb} id="wasted">
        <p>Guess first: a3 is the average of a1 and a2. Is there a nonzero recipe for the zero vector?</p>
      </PyStep>
      <KeyIdea
        id="basis-is-recipe"
        breaks={
          <>
            A recipe says what to mix but not how much of anything is &quot;a lot&quot;: there is no size or angle yet, so no basis is more natural than another until <Link to="/course/06-dot-products-and-projection">lesson 06</Link>. In function spaces a basis can even be infinite.
          </>
        }
      >
        <p>
          A <Term id="basis">basis</Term> is an independent set that spans the space: enough arrows, none wasted. <b>Think of a basis as a recipe, and of the coordinates as the amounts of each ingredient.</b> Spanning guarantees every vector has a recipe, and independence guarantees it has only one.
        </p>
      </KeyIdea>
      <Math>{String.raw`\cc{\mathbf{v}} = c_1\,\ca{\mathbf{b}_1} + c_2\,\cb{\mathbf{b}_2} + \dots + c_n\,\mathbf{b}_n`}</Math>
      <p>In words: v is built from the basis arrows, and the coordinates (c1, ..., cn) are how much of each to use.</p>
      <Algebra title="why a basis gives unique coordinates" kind="derivation">
        <Math>{String.raw`\mathbf{v} = c_1\mathbf{b}_1 + \dots + c_n\mathbf{b}_n \quad\text{and}\quad \mathbf{v} = d_1\mathbf{b}_1 + \dots + d_n\mathbf{b}_n`}</Math>
        <Math>{String.raw`\mathbf{0} = (c_1 - d_1)\mathbf{b}_1 + \dots + (c_n - d_n)\mathbf{b}_n`}</Math>
        <Math>{String.raw`c_i = d_i \quad\text{for every } i`}</Math>
        <p>
          Step 1: suppose the same vector has two coefficient lists, c and d. Step 2: subtract the two recipes. Both sides equal <M>{String.raw`\mathbf{v} - \mathbf{v} = \mathbf{0}`}</M>, so you get a combination of the basis arrows that equals the zero vector. Step 3: the basis is independent, so the only such combination has every coefficient zero, and <M>{String.raw`c_i - d_i = 0`}</M> for each i. Independence is exactly what makes a list of coordinates well defined.
        </p>
      </Algebra>
      <ExplainBack prompt={<>Why does a basis give each vector exactly one list of coordinates? Use the words &quot;spans&quot; and &quot;independent&quot;.</>}>
        <p>
          Because the basis spans the space, every vector can be built from it, so at least one list of amounts exists. Because it is independent, two different lists would give a nonzero recipe for the zero vector, and independence forbids that. So the list is unique.
        </p>
      </ExplainBack>
      <KeyIdea
        id="dimension-counts-directions"
        breaks={
          <>
            Dimension is a count, not a size. Real data lies near a low-dimensional subspace, not exactly in one (<Link to="/course/13-pca-and-low-rank">lesson 13</Link>).
          </>
        }
      >
        <p>
          The number of arrows in a basis is the <Term id="dimension">dimension</Term>, and every basis of a given space has the same number (we use this, we do not prove it). <b>Dimension counts independent directions, not numbers.</b> A plane through the origin has dimension 2 however you describe it, a line has dimension 1 even when it sits inside <M>{String.raw`\mathbb{R}^{100}`}</M>, and a plane can never hold three independent arrows, since the third would already be in the span of the first two.
        </p>
      </KeyIdea>
      <GoesWrong
        title="Rank is a count decided by a tolerance"
        symptom={<>The rank of a feature matrix with a duplicated, slightly noisy column comes out full, and a later <code>solve</code> returns coefficients near 1e10.</>}
        cause={<>Independence is an exact yes or no, but measurement noise makes dependent columns only nearly dependent. For the dependent matrix with columns (2, 0, 1), (0, 2, 1) and their average, adding noise of size 1e-10 gives a smallest singular value of 1.6e-10. NumPy&apos;s default <code>matrix_rank</code> tolerance (about 2e-15 here) counts it as a real direction, so the rank reads 3.</>}
        fix={<>Look at all the singular values (<Link to="/course/12a-svd">lesson 12A</Link>) instead of trusting one rank number, and choose the tolerance on purpose: <code>tol=1e-6</code> gives rank 2 here. Numerical rank comes back in <Link to="/course/17-numerics">lesson 17</Link>.</>}
      />

      <H3>Coordinates are a choice</H3>
      <p>
        A vector is an arrow. The pair (3, 2) is not the arrow, it is directions for finding it: how many steps along each arrow of a chosen basis. Writing <M>{String.raw`(3, 2)`}</M> silently means &quot;3 steps along <M>{String.raw`\mathbf{e}_1`}</M>, 2 along <M>{String.raw`\mathbf{e}_2`}</M>&quot;, the standard basis.
      </p>
      <p>
        Keep <M>{String.raw`\cc{\mathbf{v}} = (3, 2)`}</M> and use the basis <M>{String.raw`\ca{\mathbf{b}_1} = (1, 0)`}</M>, <M>{String.raw`\cb{\mathbf{b}_2} = (1, 1)`}</M>. We want <M>{String.raw`c_1\ca{\mathbf{b}_1} + c_2\cb{\mathbf{b}_2} = \cc{\mathbf{v}}`}</M>. The second entry reads <M>{String.raw`c_2 = 2`}</M>, because only <M>{String.raw`\cb{\mathbf{b}_2}`}</M> has any height. The first entry reads <M>{String.raw`c_1 + c_2 = 3`}</M>, so <M>{String.raw`c_1 = 1`}</M>. Same arrow, new pair: (1, 2). Stretch both basis arrows by 2, to (2, 0) and (2, 2): each step is twice as long, so you need half as many, and the pair becomes (0.5, 1).
      </p>
      <TwoGrids nb={coordsNb} />
      <p>
        Dashed path: the standard walk. Solid path: the basis walk. Both end on the same arrow. Drag the tips, press Step to stretch, or drag <M>{String.raw`\cb{\mathbf{b}_2}`}</M> onto the line of <M>{String.raw`\ca{\mathbf{b}_1}`}</M> and the pair disappears.
      </p>
      <KeyIdea
        id="coordinates-are-a-choice"
        breaks={
          <>
            A list of numbers with no stated basis, or read in the wrong order such as (x, y) as [row, col], is ambiguous. And some bases are far worse than others: two nearly parallel arrows are a valid basis whose coordinates are huge and fragile.
          </>
        }
      >
        <p>
          <b>The arrow is fixed, and its numbers depend on the grid you measure with.</b> Change the basis and the same arrow gets a different pair. Stretch the basis arrows and the amounts shrink.
        </p>
      </KeyIdea>
      <Math>{String.raw`\cc{\mathbf{v}} = B\mathbf{c} \quad\Longleftrightarrow\quad \mathbf{c} = B^{-1}\cc{\mathbf{v}}`}</Math>
      <p>
        In words: put the basis arrows in the columns of B, and Bc is the recipe with amounts c. Finding the coordinates means undoing B (<Link to="/course/04-solving-ax-b">lesson 04</Link>). Here we read c off by hand.
      </p>
      <PyStep nb={coordsNb} id="skew">
        <p>Guess first: which coordinate is fixed by the height of v alone?</p>
      </PyStep>
      <PyStep nb={coordsNb} id="stretch">
        <p>Guess first: you doubled both basis arrows. What happens to the coordinates? Run it and watch the widget above.</p>
      </PyStep>
      <ExplainBack prompt={<>What does it mean that coordinates are a choice? Answer with one arrow and two sets of numbers.</>}>
        <p>
          The arrow (3, 2) is a fixed thing. Written in the standard basis it is (3, 2), written in the basis (1, 0), (1, 1) it is (1, 2), and in a basis stretched by 2 it is (0.5, 1). The numbers describe a recipe, so they change with the ingredients, while the arrow stays the same.
        </p>
      </ExplainBack>
      <GoesWrong
        title="Pixel coordinates in the wrong order"
        symptom={<>Detections or keypoints drawn on an image appear mirrored across the diagonal, or land in the wrong place only when the image is not square.</>}
        cause={<>A point is a list of numbers in a chosen order. OpenCV and drawing code use (x, y), which is (column, row). NumPy arrays index <code>[row, col]</code>. Swapping them is invisible on a square image with a centered object, and on a non-square one it raises an error or silently reads the wrong pixel.</>}
        fix={<>Name the order next to every variable (<code>xy</code> or <code>rc</code>) and test with a corner whose position you know: the top-right pixel of a non-square image is <code>(x, y) = (W - 1, 0)</code> and <code>img[0, W - 1]</code>.</>}
      >
        <PyStep nb={coordsNb} id="pixel-order" />
      </GoesWrong>

      <H3>Images, embeddings and functions as vectors</H3>
      <KeyIdea
        id="data-is-a-point"
        breaks={
          <>
            Adding two boxes <M>[x, y, w, h]</M> is a vector operation, but the sum may not be a box you want. Most points of image space look like static, and a blend of two photos is a double exposure, not a new photo. High-dimensional distances also concentrate (see below), so &quot;nearest&quot; carries less than your 2D intuition says.
          </>
        }
      >
        <p>
          <b>A pose, an image or an embedding is one point in a space with as many axes as it has numbers.</b> Adding, scaling and averaging such points means something: the midpoint of two poses is a pose, and a blend of two images is a mix of them.
        </p>
      </KeyIdea>
      <p>
        A pose with 17 keypoints is 17 pairs, so 34 numbers, one vector in <M>{String.raw`\mathbb{R}^{34}`}</M>. A clip of T frames, stacked end to end, is one vector in <M>{String.raw`\mathbb{R}^{34T}`}</M>. When you average two poses you use the third face, add and scale. You reason about <M>{String.raw`\mathbb{R}^{34}`}</M> with the rules you saw in the plane.
      </p>
      <PyStep nb={dataNb} id="pose">
        <p>Guess first: is the halfway pose the same as averaging each keypoint separately?</p>
      </PyStep>
      <p>
        An image is the same kind of point: read the pixels row by row into one long list. The 224 by 224 color image has 150,528 numbers, so adding two images blends them and scaling one dims it. Natural images fill a thin sliver of it (PCA, <Link to="/course/13-pca-and-low-rank">lesson 13</Link>). <Hi>Almost every point in image space looks like static.</Hi>
      </p>
      <PyStep nb={dataNb} id="image">
        <p>Guess first: in the mixed label, how much &quot;red shelf&quot; and how much &quot;blue shelf&quot; remain when lambda is 0.7?</p>
      </PyStep>
      <p>
        An embedding is a vector a network produces for an image or a word, with the hope that nearby points mean similar content. &quot;Nearby&quot; needs a ruler, and a vector space does not have one yet; it comes in <Link to="/course/06-dot-products-and-projection">lesson 06</Link>, where cosine similarity also turns out to have traps. Even with a ruler, 2D intuition fails in high dimension: for 200 uniform random points, the farthest is about 14 times the nearest in the plane (one seeded run), but only 1.01 times in <M>{String.raw`\mathbb{R}^{150528}`}</M>.
      </p>
      <p>
        Functions are vectors too. Polynomials of degree at most 2 can be added and scaled, and <M>{String.raw`a + bx + cx^2`}</M> is the combination of the three functions <M>{String.raw`1, x, x^2`}</M> with coefficients <M>{String.raw`(a, b, c)`}</M>. They form a space of dimension 3. Add <M>{String.raw`1 + 2x + 3x^2`}</M> and <M>{String.raw`-x + 4x^2`}</M> by adding coordinates, <M>{String.raw`(1, 2, 3) + (0, -1, 4) = (1, 1, 7)`}</M>, and the result is the sum of the two functions at every x. A sampled signal is a vector of samples (<Link to="/deep/fourier">deep dive D2</Link>).
      </p>
      <InTheWild title="Embeddings: nearby means similar" field="Search">
        <p>
          CLIP (Radford et al., 2021) trains an image encoder and a text encoder so that matching pictures and captions land near each other in a shared vector space. Retrieval then reduces to finding the stored vectors closest to a query vector, which is why the question of what &quot;closest&quot; means matters so much in lesson 06.
        </p>
      </InTheWild>
      <InTheWild title="RGB color space" field="Graphics">
        <p>
          Each pixel color is a 3-vector in the RGB cube, and a cross-fade between two colors, <M>{String.raw`(1-\alpha)\,\mathbf{c}_1 + \alpha\,\mathbf{c}_2`}</M>, is a linear combination that moves along the segment between them.
        </p>
        <RgbCubeFig />
      </InTheWild>

      <PaperWrites
        paper="Zhang, Cisse, Dauphin and Lopez-Paz, mixup: Beyond Empirical Risk Minimization, ICLR 2018"
        href="https://arxiv.org/abs/1710.09412"
        where="Section 2"
        tex={String.raw`\tilde{x} = \lambda\, \ca{x_i} + (1 - \lambda)\, \cb{x_j}, \qquad \tilde{y} = \lambda\, \ca{y_i} + (1 - \lambda)\, \cb{y_j}`}
      >
        <p>
          The paper says x_i, x_j are raw input vectors and y_i, y_j are one-hot label encodings, with lambda between 0 and 1. This is a linear combination whose two weights add to 1, so the result sits on the segment between the two images, the same arithmetic as the blend in the notebook above. The tilde means &quot;made up&quot;: a synthetic training example. The subscripts i and j index training examples, not coordinates, which is a common confusion with <M>{String.raw`c_1\mathbf{a}_1`}</M> in this lesson, where the subscript picks an arrow.
        </p>
      </PaperWrites>

      <FurtherReading
        items={[
          {
            title: 'Essence of linear algebra, chapter 2: Linear combinations, span, and basis vectors (3Blue1Brown, 2016)',
            href: 'https://www.3blue1brown.com/lessons/span',
            why: 'This lesson in animation, with the same pictures of span and basis.',
          },
          {
            title: 'MIT 18.06 Linear Algebra, lecture 1: The geometry of linear equations (Gilbert Strang)',
            href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-1-the-geometry-of-linear-equations/',
            why: 'The same ideas in Strang’s own voice, with the row picture and the column picture side by side.',
          },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Before you trust a distance between embeddings or a regression on features, ask what the coordinates mean and how many independent directions they hold. Check the singular values of a feature matrix, not one rank number. Flatten images with <code>reshape(-1)</code> and keep a fixed order. Write the coordinate order (x, y or row, col) beside every point variable.
        </p>
      </Note>

      <CanSay>
        <li>A vector is an arrow, a list of numbers, and anything you can add and scale.</li>
        <li>Adding is walking one arrow and then the other, and the order does not matter.</li>
        <li>The span is every place you can reach with the sliders, and it is flat and contains the origin.</li>
        <li>Independent means no arrow is wasted, and a dependent set has a nonzero recipe for zero.</li>
        <li>A basis is a recipe, coordinates are the amounts, and independence makes them unique.</li>
        <li>Coordinates are a choice: the arrow is fixed and its numbers depend on the basis.</li>
        <li>Dimension counts independent directions, and a pose or an image is one point in a big space.</li>
      </CanSay>

      <Checks>
        <Check q={<>Three arrows in <M>{String.raw`\mathbb{R}^3`}</M> all lie in one plane. Can they be a basis? What is the dimension of their span, and what does that say about independence?</>}>
          <p>
            No. Take <M>{String.raw`(2,0,1)`}</M>, <M>{String.raw`(0,2,1)`}</M> and <M>{String.raw`(1,1,1)`}</M>, which lies in the plane of the first two. Then <M>{String.raw`0.5(2,0,1) + 0.5(0,2,1) - (1,1,1) = (0,0,0)`}</M>, a combination with nonzero coefficients that gives the zero vector, so the three are dependent. Their span is the plane, dimension 2, and a basis of <M>{String.raw`\mathbb{R}^3`}</M> needs exactly 3 independent arrows. Dimension 2 with three arrows means one arrow is wasted.
          </p>
        </Check>
        <Check q={<>The vector <M>{String.raw`\mathbf{v}`}</M> has coordinates (3, 1) in the standard basis. In the basis <M>{String.raw`\mathbf{b}_1 = (1,0), \mathbf{b}_2 = (1,1)`}</M>, is its first coordinate bigger or smaller than 3? Decide from the picture before computing.</>}>
          <p>
            Smaller. The arrow rises by 1, and only <M>{String.raw`\mathbf{b}_2`}</M> rises, so <M>{String.raw`c_2 = 1`}</M>. That one step along <M>{String.raw`\mathbf{b}_2`}</M> already carries the arrow 1 to the right, leaving <M>{String.raw`c_1 = 3 - 1 = 2`}</M>. Check: <M>{String.raw`2(1,0) + 1(1,1) = (3,1)`}</M>. The coordinates are (2, 1).
          </p>
        </Check>
        <Check q={<>A 28 by 28 grayscale image is a vector in <M>{String.raw`\mathbb{R}^{784}`}</M>. Is the set of all images with average brightness exactly 0.5 a subspace? Why or why not?</>}>
          <p>
            No. A subspace must contain the zero vector, the all-black image, whose average is 0, not 0.5. It also fails closure: the all-0.5 image is in the set, but doubling it gives an image of average 1. The set of images with average brightness exactly 0 is a subspace, since sums and scalings of zero-mean images stay zero-mean (though it contains negative pixel values, which are not real images).
          </p>
        </Check>
      </Checks>
    </div>
  )
}
