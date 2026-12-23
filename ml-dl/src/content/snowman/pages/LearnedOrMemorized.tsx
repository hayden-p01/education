import { H3 } from '../../../components/H3'
import { Analogy, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { FullMarks } from '../widgets/l05/FullMarks'
import { GreenCrate } from '../widgets/l05/GreenCrate'
import './lesson03.css'
import './lesson05.css'

export default function LearnedOrMemorized() {
  return (
    <>
      <p>
        A model that gets every example right sounds like the best model you could ask for. Try to build one. This one copies the
        most similar fruit, as in lesson 01, and you choose how many similar fruit it asks. It has no dials, only that setting. It
        practices on the 30 apples and bananas from the chart and four odd ones: two big yellowish apples and two stubby greenish
        bananas, all invented.
      </p>

      <H3>Get full marks</H3>
      <p>
        The colored areas show what the model would call a fruit at each spot. Ask many fruit and a single strange one is outvoted
        by its neighbors, so the edge between the colors stays fairly calm. Ask only one and whatever sits closest decides alone,
        strange or not. Watch the edges as you move the slider, and see which fruit stop being marked wrong.
      </p>
      <FullMarks />

      <H3>Practice is not the test</H3>
      <p>
        To score full marks, the model had to draw a little island around each odd fruit. Those islands fit four particular fruit.
        They say nothing about apples and bananas in general, so an ordinary new fruit that lands on one gets the odd fruit’s name.
        A somewhat looser boundary lets the odd ones go. It gets them wrong in practice and, in return, does better on new fruit.
      </p>
      <p>
        That is what people mean when they say a model memorized. It did not fail to pay attention. It paid too much attention, and
        took every accident of the examples for a rule. Real examples are full of such accidents: an unusual fruit, a slip of the
        ruler, a label someone got wrong while sorting. A model that follows its examples as closely as it can will copy all of
        them faithfully.
      </p>
      <NewWord id="practice-examples" />
      <NewWord id="hidden-examples" />
      <NewWord id="memorizing" />
      <p>
        So a score on the practice examples proves little. <b>Keep some examples hidden and judge the model on those.</b> Set them
        aside before training starts, pick them from the same kinds of cases the model will meet, and never let the model practice on any of them. A fruit the model learned from can no longer tell you how it
        treats a stranger.
      </p>
      <p>
        The gap between the two scores is the warning sign. When a model does far better on what it practiced on than on what was
        hidden, a good part of its success was recall. When the two scores are close, what it picked up seems to carry over to new
        cases, although both can still be low.
      </p>
      <p>
        Looser is not always better, either. A model that asks nearly everyone stops noticing real differences between the groups.
        On your chart, the loosest setting did worse than a middle one.
      </p>
      <Analogy
        breaks={
          <ul>
            <li>
              Memorizing and learning are not either-or. A large model can memorize some of its examples word for word and still
              handle new ones well. The hidden score tells you about the new ones.
            </li>
            <li>
              A hidden test only vouches for cases like the ones in it. A new exam on the same course says nothing about a different
              subject.
            </li>
            <li>
              A test stops being fair once you keep adjusting the model to pass it. A student who resits the same “new” exam until
              they pass has in effect been practicing on it.
            </li>
          </ul>
        }
      >
        <p>
          Picture a student who learns last year’s answer sheet by heart. On last year’s questions they are flawless. Give them new
          questions on the same subject and you find out whether they understood any of it. The new questions are the hidden
          examples.
        </p>
      </Analogy>

      <H3>A crate of green bananas</H3>
      <p>
        Hidden examples are only as good as what is in them. Suppose one supplier delivers all the fruit you collect, and that week
        every banana happens to be ripe. You keep some aside for testing, as you should. The practice and the test then come from
        the same narrow supply. Press the button to see how that goes.
      </p>
      <GreenCrate />
      <p>
        The test was honest about yellow bananas and silent about green ones. Nothing inside the model warns you: it has only two names to give, and it gives one of them to anything at all, however unlike what it has seen. To catch this, the test has to contain the
        kinds of cases the model will really meet, green bananas included. And to get them right, the practice examples usually need
        them too.
      </p>
      <p>
        The same thing happens well away from fruit. A system that was only ever shown photos taken in daylight can score well on
        hidden daylight photos and still struggle at night. Before trusting a score, ask where the hidden examples came from, and
        what kinds of cases are missing from them.
      </p>

      <H3>You have seen this before</H3>
      <p>
        Think of someone who prepares for a driving test by practicing only the test route. They know every turn and every parking
        spot on it, and they may well pass. That pass says little about how they will cope with a roundabout across town.
      </p>

      <H3>What to trust</H3>
      <Trust
        can={[
          'A score measured on examples that played no part in building or choosing the model.',
          'That score as a guide to new cases that are much like the hidden ones.',
        ]}
        careful={[
          'Someone reports a perfect or very high score without saying which examples it was measured on.',
          'The same hidden examples have been used again and again to pick a better model.',
          'The cases in real use differ from the tested ones: another season, camera, supplier or group of people.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend says their model got 100% of its examples right. What would you tell them?"
        answer="That may only mean it memorized them. Keep some examples hidden and see how it does on those, and do not keep tweaking it until it passes that one test. Even then, the score only covers cases like the hidden ones."
      />

      <Peek>
        <p>
          The model on this page is called “k-nearest neighbors”, and k is the number of similar fruit it asks. “Similar” means close
          together on the chart. Your slider chose k: 25, 15, 9, 5, 3 or 1.
        </p>
        <p>
          You just used hidden fruit to compare settings, which wears them out as a test. So engineers often split their examples
          three ways: one part to practice on, a second to compare settings such as k (the
          “validation set”), and a third that stays untouched until the end.
        </p>
      </Peek>
    </>
  )
}
