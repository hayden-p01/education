import { H3 } from '../../../components/H3'
import { Math } from '../../../components/Math'
import { Analogy, DatedBox, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { bananaRule, GOOD_LINE, type Line } from '../logic/fruit'
import { DrawTheLine } from '../widgets/DrawTheLine'
import { NewArrivals } from '../widgets/NewArrivals'
import { useLineLab } from '../widgets/useLineLab'
import './lesson03.css'

const num = (v: number) => Number(v.toFixed(2)).toString()

/** The rule behind a line, in TeX. */
function ruleTex(line: Line): string {
  const { a, b, c, op } = bananaRule(line)
  const y = String.raw`\text{yellowness}`
  const other = `${b < 0 ? '-' : '+'} ${num(globalThis.Math.abs(b))} \\times ${y}`
  const left = a === 0 ? String.raw`1 \times ${y}` : String.raw`1 \times \text{length} ${b === 0 ? '' : other}`
  return `${left} ${op} ${num(c)}`
}

export default function DrawingTheLine() {
  const lab = useLineLab()
  return (
    <>
      <p>
        These are the 30 apples and bananas from the map of length and yellowness, each in the same place. Some apples are red and
        some are closer to yellow. Some bananas are still green and some are very short. The last lesson ended on a question: where
        does apple country end and banana country begin? Answer it yourself. Draw one straight line that keeps the two kinds apart.
      </p>

      <H3>Draw the line yourself</H3>
      <p>Try the three steps in order by dragging the round handles. A dashed red ring marks each fruit that ends up on the wrong side.</p>
      <DrawTheLine lab={lab} />

      <H3>What you just did</H3>
      <p>
        The best upright line, using length alone, still leaves 5 fruit on the wrong side, because very short bananas are as short as
        apples. The best flat line, using color alone, leaves 8, because apples come in yellow as well as red, and bananas in green as
        well as yellow. A tilted line uses both at once and can get it down to 1. A fairly short fruit can still be a banana if it is
        yellow enough, and a green one if it is long enough.
      </p>
      <p>
        That last one is a long, fairly yellow apple sitting among the bananas. No straight line gets every fruit on this chart right.
        That is normal: real groups overlap.
      </p>
      <p>
        You have just built a small <b>model</b>, the thing that takes in a new case and gives back an answer. Yours takes two
        measurements and answers “apple” or “banana”.
      </p>
      <NewWord id="dividing-line" />
      <Analogy
        breaks={
          <ul>
            <li>A boundary does not have to be straight. Many systems can bend it into far more complicated shapes.</li>
            <li>
              There can be more than two groups and more than two measurements. With a hundred measurements nobody can picture the
              fence, although it does the same job.
            </li>
            <li>
              Not every method draws a line. One that copies the most similar fruit, as in the first lesson, never draws one. Some spots
              still get “apple” and others “banana”, so there is a border in it all the same.
            </li>
            <li>
              Every spot on this chart is on one side or the other. There is no “neither”, so anything, however strange, gets one of
              the two names.
            </li>
          </ul>
        }
      >
        <p>
          Picture a fence across a field. Whatever stands on this side is called an apple, and whatever stands on the other side is
          called a banana. Once the fence is up, naming a new fruit is easy: measure it and see which side it lands on. All the work is
          in deciding where the fence goes.
        </p>
      </Analogy>
      <p>
        Which side is only half of the answer. A fruit far from the line is a clear case. One that almost touches it could easily have
        gone the other way.
      </p>
      <NewWord id="score" />
      <p>
        Here the score has two parts: which side, and how far. How far is the shortest way from the dot straight to the line, counted in the grid squares of the chart. You will see it drawn as a dashed stroke below.
      </p>

      <H3>Give your line something new</H3>
      <p>
        Your line was drawn around 30 particular fruit. The point of a model is what it does with the next one. Drop in a few, and
        include the odd ones.
      </p>
      <NewArrivals lab={lab} />
      <p>
        Look at what the lemon did. The line did exactly what it was built to do. It was never asked whether this was a fruit it knows. It
        only answers which side. A program can be given a way to say “neither”, for example by adding a third group or by refusing to
        answer when something is unlike anything seen before. Someone has to build that in, and it does not catch every case.
      </p>
      <p>
        The cucumber shows the other trap. Its score is large, yet it is not a banana at all. A large score means “far from the line”.
        It does not mean “surely right”.
      </p>
      <DatedBox date="December 2026">
        <p>
          <b>Spam filters can work this way.</b> SpamAssassin, a spam filter, gives an email
          points for warning signs and treats it as spam once the total reaches a set mark, 5 unless someone changes it. The total
          works like a score, and the mark of 5 is where the line is.
        </p>
      </DatedBox>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Sorting most things correctly when the groups really do differ in what you measured.',
          'Giving the same answer every time to the same measurements.',
          'Pointing out close calls, the ones near the line. Being far from the line is still no guarantee.',
        ]}
        careful={[
          'Something from neither group turns up. It still gets a name.',
          'The measurements cannot tell the groups apart. No line can fix that.',
          'A large score is read as “certainly right”.',
          'New fruit differ from the old ones, such as green bananas when the line was drawn around yellow ones only.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend asks how a computer tells an apple from a banana. Explain it in three sentences."
        answer="It measures each fruit, say its length and how yellow it is, so every fruit becomes a dot on a chart. A line separates most of the apple dots from the banana dots, and a new fruit is named by the side it lands on. It only has those two names, so a lemon gets called one of them."
      />

      <Peek>
        <p>
          A straight line is a rule with three numbers: how much length counts, how much yellowness counts, and the total a fruit has
          to pass. The good line on this page calls a fruit a banana when:
        </p>
        <Math>{ruleTex(GOOD_LINE)}</Math>
        {ruleTex(lab.lines.both) === ruleTex(GOOD_LINE) ? (
          <p>Your tilted line has the same three numbers.</p>
        ) : (
          <>
            <p>Your tilted line, as you left it, calls a fruit a banana when:</p>
            <Math>{ruleTex(lab.lines.both)}</Math>
          </>
        )}
        <p>
          Length is in centimeters and yellowness runs from 0 to 10. Dragging the ends changed these numbers without showing them. The
          next lesson is about how a computer chooses them.
        </p>
      </Peek>
    </>
  )
}
