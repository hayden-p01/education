import { H3 } from '../../../components/H3'
import { Math } from '../../../components/Math'
import { Analogy, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { Nudge } from '../widgets/l04/Nudge'
import { TurnDials } from '../widgets/l04/TurnDials'
import './lesson03.css'
import './lesson04.css'

export default function GettingBetter() {
  return (
    <>
      <p>
        You found a good line by dragging its handles, looking at the chart and dragging again. A computer has no eyes to take in the
        whole chart. It needs one number that says how bad the current line is, and a way to make that number smaller.
      </p>

      <H3>Turn the dials yourself</H3>
      <p>
        Here is the same fruit with a line you control by two settings: how much it tilts, and where it sits. Think of them as two dials
        on a desk.
      </p>
      <NewWord id="dial" />
      <p>Counting the wrong fruit is one way to judge a line. This desk has a second meter beside the count.</p>
      <NewWord id="wrongness-score" />
      <TurnDials />

      <H3>How a computer does it</H3>
      <p>
        The count only changes when a fruit crosses the line. In between, it says nothing: you can slide the line a long way and hear no
        news. The wrongness score is more talkative. A fruit just over the line costs a little. One far on the wrong side costs a lot.
        Even a fruit on the right side costs a bit if it sits close to the line. So almost any turn of a dial makes the score go up or
        down, and that tells you which way to turn.
      </p>
      <p>
        That is the whole method. Work out which way each dial would have to move to lower the score. Move all of them a little. Look
        again, and repeat.
      </p>
      <NewWord id="training" />
      <p>
        When training stops, the dials stay put while the model is used. A new fruit gets measured and named, and nothing on the desk
        moves.
      </p>

      <Analogy
        breaks={
          <ul>
            <li>
              Our line has three dials, but large models have billions of dials, a single one usually means nothing by itself, and nobody
              turns them one at a time. The direction for all of them is calculated together.
            </li>
            <li>
              A desk does not say what “wrong” means. People choose that. Our score cares how far a fruit is over the line. Someone else
              could decide that calling an apple a banana is worse than the reverse, and training would settle on a different line.
            </li>
            <li>
              Less wrong on the examples is not the same as doing what you meant. The score only knows the fruit and labels it was given.
            </li>
            <li>The nudging can stall short of the best setting, where no small turn helps although a very different setting would.</li>
          </ul>
        }
      >
        <p>
          Picture a desk covered in dials. Each setting of the dials gives a different model. After measuring how wrong the results are,
          every dial is turned a hair toward “less wrong”.
        </p>
      </Analogy>

      <H3>Nudge it and watch</H3>
      <p>
        Now the computer does the turning. Its line has three dials: how much length counts, how much yellowness counts, and the total a
        fruit must pass to be called a banana. Together they set where the line runs. Turning all three up together leaves the line where it is but makes it more sure of
        itself, so its wrongness can go lower than yours did. It is really being fitted in your browser as you watch. You choose how big each nudge is.
      </p>
      <Nudge />
      <p>
        Tiny steps head the right way and take ages. Huge steps know the direction too, but leap far past the good setting, land
        somewhere worse, and leap back. The score jumps about instead of sliding down. A step in between gets there quickly. There is no
        size that is right for every problem, so people try a few and watch a chart like the one above.
      </p>
      <p>
        Watch the count of wrong fruit too. It settles long before the score does, and it can even go up by one while the score is
        still falling. The computer is chasing the number it was given, not the one you may care about.
      </p>

      <H3>Like a shower tap</H3>
      <p>
        You already do this in the shower. The water is too cold, so you turn the tap a little toward warm, feel it, and turn again. Turn
        it in tiny steps and you shiver for a long time. Yank it and you scald yourself, yank it back and freeze. The difference is that
        you have one or two taps and can feel which way is warmer, while training has to calculate the direction for every dial.
      </p>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Steadily lowering the score it was given on the examples it was given.',
          'Adjusting far more dials than a person could set by hand.',
          'Behaving the same way after training stops, because the dials no longer move.',
        ]}
        careful={[
          'The score measures the wrong thing. Training will still lower it.',
          'A low score on the practice fruit is taken as proof about new fruit.',
          'The steps were badly chosen, so training crawled, jumped about or stopped early.',
          'Someone expects it to keep learning from your corrections while you use it. Not unless someone trains it again.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend asks how a computer gets better at telling fruit apart. Explain it in three sentences."
        answer="It gives its current line a wrongness score, which is high when fruit sit far on the wrong side. Then it turns its dials a little in the direction that lowers the score, again and again. It only gets better at what that score measures, on the examples it was shown."
      />

      <Peek>
        <p>Each fruit gets a number from the three dials. Above zero means banana:</p>
        <Math>{String.raw`z = a \times \text{length} + b \times \text{yellowness} + c`}</Math>
        <p>
          Here length and yellowness are counted in grid squares from the middle of the chart. A fruit that is a banana wants a large
          positive number, an apple a large negative one. Call <i>m</i> how far the number is on the fruit’s own side: large and
          positive when it is comfortably right, negative when it is wrong. One fruit then costs the amount below, which is close to
          zero for a large <i>m</i> and grows steadily as <i>m</i> goes negative:
        </p>
        <Math>{String.raw`\ln\left(1 + e^{-m}\right)`}</Math>
        <p>
          The wrongness score is the average over all 30 fruit. Calculus tells us, for each dial, which way makes that score go down and how steeply. A nudge moves every dial that way,
          further where it is steeper and further with a bigger step size. Engineers call this gradient descent. In your two-dial game, <i>a</i> and <i>b</i> came
          from the tilt and <i>c</i> from the position.
        </p>
      </Peek>
    </>
  )
}
