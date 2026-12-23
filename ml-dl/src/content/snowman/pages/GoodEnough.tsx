import { H3 } from '../../../components/H3'
import { Analogy, DatedBox, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { WhichMistake } from '../widgets/l07/WhichMistake'
import { WhoPays } from '../widgets/l07/WhoPays'
import './lesson03.css'
import './lesson07.css'

export default function GoodEnough() {
  return (
    <>
      <p>
        A care home wants an alarm that watches short video clips and calls for help when someone falls. Here are 1,000 clips, and
        10 of them show a fall. A system that never raises the alarm is right on 990. That is 99%, and it helps nobody.
      </p>

      <H3>Which mistake?</H3>
      <p>
        The model gives each clip a fall score, as lesson 03’s line did: the higher the score, the more it leans toward “fall”. A
        score alone does nothing. Someone has to pick the score at which the alarm sounds.
      </p>
      <WhichMistake />

      <H3>Two kinds of wrong</H3>
      <NewWord id="cut-off" />
      <NewWord id="miss" />
      <NewWord id="false-alarm" />
      <p>
        <b>One accuracy number adds these two mistakes together, although they are nothing alike.</b> A miss leaves a person on the
        floor. A false alarm wakes someone who was asleep, and after enough of those, staff may start to ignore the alarm.
      </p>
      <p>
        On these clips you cannot get rid of both. The score of some falls is lower than the score of some ordinary moments, so any
        cut-off that catches those falls also catches those moments. Where to put it depends on how bad each mistake is, and that is
        a judgment people make. When you changed what a miss costs, the best cut-off moved. The model did not change at all.
      </p>
      <Analogy
        breaks={
          <ul>
            <li>
              A score is not a reliable percentage chance. A clip scored 90 need not show a fall nine times in ten.
            </li>
            <li>
              Moving the cut-off only trades one mistake for the other. To make both rarer you need a better model, a better camera
              view or better examples.
            </li>
            <li>
              A smoke alarm’s designers know what it senses. A learned system can lean on clues nobody chose, and can be far worse
              for some people than for others.
            </li>
          </ul>
        }
      >
        <p>
          Think of a smoke alarm’s sensitivity. Set it eager and it shouts at toast. Set it calm and it may sleep through a fire. A
          lower cut-off is a more eager alarm.
        </p>
      </Analogy>

      <H3>Who gets the mistakes?</H3>
      <p>
        Now look at who the mistakes land on. This alarm measures two things: how fast a body drops and how low it ends up. Some
        residents use a walking frame. In this made-up example, their falls are slower: more of a slide down while still holding on.
        Read the overall number first, then split it.
      </p>
      <WhoPays />
      <p>
        The overall number looked fine because walking-frame users are a small share of the clips. A group can be failed almost
        completely and barely dent the average. The model had never been shown them, so it learned that a fall is fast. A model
        copies what it is shown, including what nobody intended.
      </p>
      <p>
        Adding examples helped a great deal here, at the price of a false alarm elsewhere, and one fall is still missed. We made these
        clips up to show the gap clearly, and real cases are rarely this tidy. Those test clips have now been used to compare two models, so lesson 05 says to check the new one on
        fresh ones.
      </p>

      <H3>Bad examples, and more than examples</H3>
      <p>Examples can be bad in several ways:</p>
      <ul>
        <li>
          <b>Wrong labels.</b> Someone marks a quick sit-down as a fall, and the model learns that too.
        </li>
        <li>
          <b>Missing groups.</b> Nobody with a walking frame, nobody filmed at night.
        </li>
        <li>
          <b>Old habits.</b> Labels copied from past decisions carry whatever was unfair in them.
        </li>
      </ul>
      <p>
        Bias is not only a data problem. It can also come from what is measured (speed alone would never suit a slow fall), from
        what the model is told to get right (the overall count, which hardly notices a small group), from the cut-off, and from where
        the system is used (a room it was never tested in). More data alone does not fix a poor choice in any of those.
      </p>

      <H3>Beyond falls</H3>
      <p>
        A spam filter faces the same choice: let junk through, or hide a message you needed. So does a medical screening test.
      </p>
      <DatedBox date="December 2026">
        <p>
          The US National Cancer Institute describes both kinds of mistake in cancer screening: a “false-positive” result shows
          cancer when there is none, and a “false-negative” result shows none when there is. Source:{' '}
          <a href="https://www.cancer.gov/about-cancer/screening/patient-screening-overview-pdq">NCI, cancer screening overview</a>.
        </p>
      </DatedBox>

      <H3>What to trust</H3>
      <Trust
        can={[
          'A report that shows misses and false alarms separately, counted on hidden examples like the ones in real use.',
          'The same counts for each group of people the system will affect.',
        ]}
        careful={[
          'One accuracy number is offered, above all when the thing being looked for is rare.',
          'Nobody can say who chose the cut-off, or why.',
          'Some people who will be affected were hardly in the examples or the test.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend says their fall alarm is 95% accurate. What would you ask?"
        answer="How many falls does it miss, and how many false alarms does it raise? Then: is that the same for everyone, and who decided where the cut-off goes?"
      />

      <Peek>
        <p>
          Engineers call the share of real falls caught “recall”, and the share of alarms that were real falls “precision”. In the
          first play, at a cut-off of 20, recall is 10 of 10 and precision is 10 of 260.
        </p>
        <p>
          The second model has three dials: how much speed counts, how much lowness counts and a head start. It is trained by lesson
          04’s nudging, and the alarm sounds on the fall side of its line.
        </p>
      </Peek>

      <H3>What the seven lessons add up to</H3>
      <p>
        You can now follow the whole path. We show examples instead of writing rules (01) and turn each thing into numbers (02). A
        line separates the groups (03), and nudging dials to lower a wrongness score finds a good one (04). Hidden examples tell
        learning from memorizing (05). Layers of simple steps draw shapes one line cannot (06). And a single score never says who
        pays for the mistakes (07).
      </p>
      <p>
        Two tracks carry on from here: computer vision, where the examples are pictures, and language models, where they are text.
        Both are built on these seven ideas.
      </p>
    </>
  )
}
