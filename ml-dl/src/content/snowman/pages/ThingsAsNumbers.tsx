import { H3 } from '../../../components/H3'
import { Math } from '../../../components/Math'
import { Analogy, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { ChooseMeasurements } from '../widgets/l02/ChooseMeasurements'
import { MeasureFruit } from '../widgets/l02/MeasureFruit'
import './lesson03.css'
import './lesson02.css'

export default function ThingsAsNumbers() {
  return (
    <>
      <p>
        You can tell an apple from a banana at a glance. A computer gets no glance. It never sees “a fruit”. What it can work with is
        numbers, so before it can compare two fruit, something has to turn each one into numbers.
      </p>
      <p>
        The way to do that is surprisingly plain. Pick a few things you can measure. Measure the same things, in the same way, on every
        fruit. Then put each fruit where its numbers say it goes.
      </p>

      <H3>Measure the fruit</H3>
      <p>
        Here you are the measuring tool. Each fruit lies on a ruler with one end at zero, and a color strip goes from no yellow to
        all yellow. Measure three by hand. Before each one drops, guess where it will land.
      </p>
      <MeasureFruit />

      <H3>What you just did</H3>
      <p>
        Each fruit went in as a picture and came out as two numbers: how long it is and how yellow it is. Those two numbers are all
        that reached the map. The shine, the smell, the stem and the taste were left behind. If something was not measured, then as far
        as the program is concerned it does not exist.
      </p>
      <NewWord id="measurement" />
      <p>
        Two numbers are handy because they give a dot a place on a flat page. One number says how far across, the other says how far
        up. Fruit with similar numbers end up side by side, and fruit with very different numbers end up far apart. That is the whole
        trick: <b>“these two are alike” has turned into “these two dots are close”</b>, and closeness is something a program can
        calculate.
      </p>
      <p>
        It matters that every fruit is measured the same way. If one banana were measured along its curve and another straight from tip
        to tip, their dots would differ for a reason that has nothing to do with the bananas.
      </p>
      <Analogy
        breaks={
          <ul>
            <li>
              On a street map, near means near whatever you do. Here, “close” depends entirely on which measurements you picked. Pick
              others and every fruit gets a new address, with new neighbors.
            </li>
            <li>
              The scale matters too. If a program compares raw numbers, writing length in millimeters instead of centimeters makes
              length count far more than color, and the nearest neighbor can change. Programs usually rescale the numbers to prevent
              that.
            </li>
            <li>
              A flat map has room for two directions. Real systems use many more numbers for each thing, often hundreds. The idea of
              close and far still works, but nobody can draw it.
            </li>
            <li>
              A person chose length and color here. For photos and text, models usually work out their own numbers, and those often
              have no simple name.
            </li>
          </ul>
        }
      >
        <p>
          Think of a map where a fruit’s address is its measurements. “Ten centimeters along, seven up” is a place, the way a street
          number is. Fruit that measure alike live on the same block, so to find out what a new fruit is like, you can go to its address
          and look at who lives next door.
        </p>
      </Analogy>

      <H3>Choose your measurements</H3>
      <p>
        Length and color were a choice. A shop could also have written down each fruit’s weight, or the number on its price sticker.
        Here the sticker number is only a running count, handed out in the order the stickers were put on. Change which two numbers
        make the map, and guess what will happen before you look.
      </p>
      <p>
        Then try the two mystery fruit. Each one has been measured all four ways, but nobody has told you what it is. Ask which three
        fruit sit closest to it, then switch maps and ask again.
      </p>
      <ChooseMeasurements />
      <p>
        The mystery fruit did not change at all. Its neighbors did. A program that judges a new fruit by its neighbors could call it a
        banana on one map and an apple on another, with the same confidence both times. Choosing what to measure is part of the answer,
        and it usually happens before any learning starts.
      </p>
      <p>
        Notice also that nothing on the screen warned you when the measurements were useless. The sticker map drew just as neatly as
        the others, and every fruit on it still had three closest neighbors. A program will happily report neighbors that mean
        nothing. To find out whether closeness means something, you have to check it against fruit whose names you already know, the
        labels from the last lesson.
      </p>
      <p>
        More measurements are not automatically better either. A number that has nothing to do with the question adds distance between
        fruit that are really alike, and can drown out the numbers that do help.
      </p>
      <p>
        <b>A clothing size chart does this.</b> It takes a couple of body measurements, such as chest and waist, and points you to a
        size. People with similar measurements get the same size. It works because those numbers have to do with how a shirt fits.
        A chart built on your phone number would be just as tidy and no use at all. And two people with the same two measurements can
        still differ in arm length, which the chart never asked about.
      </p>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Comparing many things fairly, when each one is measured the same way.',
          'Finding the most similar past cases, when the measurements have to do with the question.',
          'Giving the same neighbors every time for the same numbers, so you can check them.',
        ]}
        careful={[
          'What matters was never measured. The program cannot miss what it never had.',
          'Some measurement has nothing to do with the question. It still moves the dots.',
          'Things were measured differently: another camera, other lighting, other units.',
          '“Most similar” is read as “the same kind”. It only means close in the chosen numbers.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend asks what it means that a computer finds two fruit “similar”. Explain it in three sentences."
        answer="The computer does not see the fruit, it only gets a few numbers about each one, such as length and yellowness. Those numbers place each fruit on a kind of map, and fruit that sit close together count as similar. If you measure the wrong things, fruit that are close on the map may have nothing to do with each other."
      />

      <p>
        On the map of length and yellowness you could point to where a new apple would probably land. The next question is how a
        program does that pointing. How does it decide where apple country ends and banana country begins?
      </p>

      <Peek>
        <p>
          “Close” can be worked out with the rule for the long side of a right triangle. Take the gap across and the gap up between two
          dots, square both, add them, and take the square root:
        </p>
        <Math>{String.raw`\text{distance} = \sqrt{(\text{gap across})^2 + (\text{gap up})^2}`}</Math>
        <p>
          The maps on this page first stretch each measurement to fill the square, so a gap is a share of the map’s width or height and
          not a number of centimeters or grams. With more measurements you square every gap, add them all up and take the square root,
          just as before. The sum is as easy for three hundred as for two, even though the picture is gone.
        </p>
      </Peek>
    </>
  )
}
