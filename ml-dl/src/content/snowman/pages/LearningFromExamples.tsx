import { H3 } from '../../../components/H3'
import { Analogy, DatedBox, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { SortOnly } from '../widgets/l01/SortOnly'
import { WriteTheRule } from '../widgets/l01/WriteTheRule'
import './lesson01.css'

export default function LearningFromExamples() {
  return (
    <>
      <p>
        You can tell an apple from a banana without thinking. Now try to explain how, so exactly that someone who has never seen either
        one could do it by following your words. A computer is that someone. The traditional way to get it to do a job is to write down
        the rules, step by step. So here is your job: write the rule for bananas. It looks like an easy one.
      </p>

      <H3>Write the rule yourself</H3>
      <p>
        Bananas are long and yellow, so your rule has two limits to set, one for length and one for how yellow. Yellowness runs from 0,
        no yellow at all, to 10, bright yellow. Slide the limits, then send some fruit through and see what your rule
        calls each one.
      </p>
      <WriteTheRule />

      <H3>Show it examples instead</H3>
      <p>
        Your rule was sensible. Bananas usually are longer and yellower than apples. The trouble is the word <em>usually</em>. A banana
        can be green or tiny, and an apple can be golden.
      </p>
      <p>
        You could patch the rule. “Unless it is very yellow, in which case it may be short.” Then the next crate brings a bruised
        banana, a squat one, a pear-shaped apple, and each needs another patch. Every patch can also break a fruit that used to come out
        right. And fruit is the easy case. Try writing the rule for recognizing a friend’s face, or for reading a stranger’s
        handwriting. People know these things and cannot fully say how they know them.
      </p>
      <p>
        So there is a second way. Do not tell the computer what makes a banana. Show it many fruit, tell it which each one is, and leave
        it to work out how to answer for a fruit it has not seen.
      </p>
      <NewWord id="example" />
      <NewWord id="label" />
      <p>
        A green banana handed over with the word “banana” is one example with its label. Notice what you no longer have to do: you never
        explain why it counts as a banana. You only need to know that it is one.
      </p>
      <NewWord id="model" />
      <p>
        That is what people usually mean when they say a computer “learned” something. It was given labeled examples, and out came a
        model that answers new cases. Rules still have their place. A ticket machine that charges children half price needs no
        examples, because someone can simply write the rule. Learning from examples earns its keep where nobody can.
      </p>

      <Analogy
        breaks={
          <ul>
            <li>
              The new worker arrives already knowing what fruit is, and can often learn the job from a few crates. The program starts
              with nothing except what it is given about each fruit, here only length and yellowness.
            </li>
            <li>It usually needs far more examples than a person would, especially for harder things than fruit.</li>
            <li>It never knows that a banana is food, or anything else about it. It only connects measurements to labels.</li>
            <li>
              A worker might stop and say “this crate looks wrong.” A simple program copies the sorter’s mistakes as faithfully as the
              good choices.
            </li>
          </ul>
        }
      >
        <p>
          Picture a new worker at a fruit packing shed. Nobody hands them a rulebook. Instead they get crates that someone else has
          already sorted, one marked apples and one marked bananas. They look through them, and then the unsorted fruit starts coming
          down the belt.
        </p>
      </Analogy>

      <H3>Now only sort</H3>
      <p>
        This time you write no rule at all. You are the one who sorted the crates. The program does something very plain with them: for
        each new fruit, it finds the fruit you sorted that is most similar in length and yellowness, and copies its label. The next
        lesson shows how “most similar” can be measured.
      </p>
      <SortOnly />
      <p>
        Look at the yellow apple that helped sink your rule. It is among the new fruit, third column, middle row, along with the green
        banana and the tiny one. With your four sorted correctly, all three come out right, although you never wrote a word about them.
        The yellow apple is safe only because one of your four was a fairly yellow apple too. Without that example it would be called a
        banana. A model handles odd cases only as well as its examples cover them, and we picked these four to cover them well.
      </p>
      <p>
        Then there is the mistake you made on purpose. One wrong label did not stay on one fruit. Every new fruit that resembled it
        inherited the error, and the program answered just as firmly as before. Nothing in its answer says “my teacher may have
        slipped.”
      </p>
      <p>
        Copying the most similar example is only one method. Many others boil the examples down into something much smaller and then put
        them away. With thousands of examples, a single wrong label usually matters much less than it did among four. But a mistake that
        is repeated, such as a sorter who always puts green bananas with the apples, is learned like any other pattern.
      </p>

      <H3>You may already do this</H3>
      <DatedBox date="December 2026">
        <p>
          <b>Reporting spam.</b> Google’s help page for Gmail says that as you report more spam, Gmail identifies similar emails as spam
          more efficiently. In this lesson’s words, each report hands over an example with a label: this one is spam. Nobody has to write
          down what makes it spam.
        </p>
      </DatedBox>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Jobs that are easy to recognize and hard to put into rules.',
          'New cases that closely resemble examples it was shown.',
          'Getting better when it is given more examples that are varied and correctly labeled.',
        ]}
        careful={[
          'Some of the labels are wrong. The model copies them.',
          'A kind of case was never among the examples, such as green bananas.',
          'Something unlike any example turns up. It may still get a confident-sounding name.',
          'Nobody can say who chose the examples or who labeled them.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend asks how a computer can learn something nobody wrote down. Explain it in three sentences."
        answer="Instead of writing rules, people show it examples with the right answers, such as fruit marked apple or banana. From those it builds a model that gives an answer for something new. It is only as good as the examples, so wrong or missing ones lead to wrong answers."
      />

      <Peek>
        <p>The program in the second game fits in three lines of plain English. For each new fruit:</p>
        <ol>
          <li>Work out how different it is from each sorted fruit, counting both length and yellowness.</li>
          <li>Pick the sorted fruit that differs least.</li>
          <li>Answer with that fruit’s label.</li>
        </ol>
        <p>
          Engineers call this the <em>nearest neighbor</em> method. Here the sorted fruit themselves, together with these three steps,
          are the model.
        </p>
      </Peek>
    </>
  )
}
