import { H3 } from '../../../components/H3'
import { Analogy, DatedBox, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { BuildFence } from '../widgets/l06/BuildFence'
import { TrainNet } from '../widgets/l06/TrainNet'
import './lesson03.css'
import './lesson06.css'

export default function NeuralNetworks() {
  return (
    <>
      <p>
        Which peach is just right to eat? Not the rock hard one and not the mushy one. Not the sour one, and not the one so sweet it
        has started to turn. The good ones sit in the middle, with bad ones all around them. Try to separate them with straight
        lines.
      </p>

      <H3>Fence in the good peaches</H3>
      <p>
        Each line here is lesson 03’s dividing line. It calls one side yes and the other side no. Start with one and see
        how far you get, then add a second and a third. “Show me a best try” helps if you are stuck.
      </p>
      <BuildFence />

      <H3>A panel of line drawers</H3>
      <p>
        One line cannot do it. Keep every good peach on the yes side and plenty of bad ones come along. Two lines do much better, but
        they still leave a gap somewhere. Three can close the fence, because each one only has to guard one side of it.
      </p>
      <p>
        Nothing new went into those lines. Each is the same simple thing as before. What changed is that a second stage
        listens to all of them and gives one answer: here, “just right only if nobody objects”. Simple judgments, combined, draw a
        shape that none of them could draw alone.
      </p>
      <NewWord id="neural-network" />
      <NewWord id="layer" />
      <p>
        In a neural network, the parts that draw such lines are called
        steps. Each one looks at the measurements, works out how far onto its side of
        its own line the peach falls, and passes that number on. On the other side it passes on nothing. The next stage adds up what
        it hears, giving each step its own weight: how much that report counts, and whether it counts for or against. The weights
        and the lines are all dials, like the ones in lesson 04.
      </p>
      <Analogy
        breaks={
          <ul>
            <li>Nobody discusses or votes. Each step is a small sum followed by a simple bend: pass nothing on below zero.</li>
            <li>
              The bend matters. Without it, adding up lines only ever gives you another line, however many layers you stack.
            </li>
            <li>
              Nobody hands each drawer a job such as “watch for mushy ones”. Training finds the lines, and inner steps often match no
              idea we have a word for.
            </li>
            <li>
              The name comes from nerve cells, but the resemblance is loose. A neural network does not work like a brain.
            </li>
          </ul>
        }
      >
        <p>
          Picture a panel of line drawers. Each looks at the same peach and reports how far it has strayed onto their side of their
          own line. The person at the end of the table adds up the reports, trusting some more than others, and announces the answer.
        </p>
      </Analogy>

      <H3>Let it find the lines itself</H3>
      <p>
        You placed those lines by hand. Now let training place them. The network below is real and tiny, and it learns in your
        browser from the same peaches. Start with one step, then try two, three and six.
      </p>
      <TrainNet />
      <p>
        With one or two steps it gets stuck, however long it trains. With three or six it fences the good peaches in. Open each step:
        every one has drawn its own line and counts against “just right” when a peach strays past it. That is close to what you did,
        except that nobody told it to. Press “New start”, train again, and step 1 will usually have picked a different side to guard.
      </p>
      <p>
        We helped it a little. Each step starts with its line facing a different way. From a completely random start, a network this
        small often gets stuck, and one with spare steps gets stuck less often.
      </p>
      <p>
        Real networks have far more steps, in many layers. Later layers take what earlier ones found and combine it again, so the
        shapes get much more complicated than a fence. With millions of dials, there is usually no tidy story for what a single step
        does.
      </p>

      <H3>You may already use one</H3>
      <DatedBox date="December 2026">
        <p>
          In March 2019, Google announced that speech input in its Gboard keyboard, on Pixel phones in American English, had moved to
          a recognizer made entirely of a neural network that runs on the phone. Source:{' '}
          <a href="https://research.google/blog/an-all-neural-on-device-speech-recognizer/">Google Research blog</a>.
        </p>
      </DatedBox>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Patterns too twisted for a single line, such as sounds or pictures, when there are many examples like the cases it will meet.',
          'Its score on good hidden examples, as in lesson 05. That is how you find out whether it works.',
        ]}
        careful={[
          'Someone explains its decisions by pointing at one inner step.',
          'It meets something unlike its examples. It still answers, and nothing inside it warns you.',
          'One training run is taken as the last word. Another start or size can behave differently.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend asks: is a neural network a little electronic brain?"
        answer="No. It is many small steps in layers, each a sum and a bend, a bit like drawing a line. Combined, they can draw shapes that one line cannot. Training sets the dials; the name is the closest it comes to a brain."
      />

      <Peek>
        <p>
          One step here works out a × softness + b × sweetness + c, then replaces anything below zero with zero. That bend is called
          “ReLU”. The last stage takes a starting number, adds each step’s result times its weight, and says “just right” if the
          total is above zero.
        </p>
        <p>
          Three steps make 13 dials: three per line, one weight per step and the starting number. Training is lesson 04’s nudging,
          with the direction for all dials worked out together (“backpropagation”) and each dial’s step size adjusted as it goes
          (a method called “Adam”). Our helped start also begins with every weight counting against, and the starting number at 1.
        </p>
      </Peek>
    </>
  )
}
