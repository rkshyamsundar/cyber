import { useEffect, useRef, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { Button } from '../../components/ui/kit'
import { QUIZ, badgeFor } from './learnContent'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

/**
 * Section D — the five-question knowledge check.
 *
 * Same five questions, same answers and the same scoring as before; only
 * the presentation changed. An answered question locks the options and
 * hands focus to the next step, so the whole quiz works from the keyboard.
 */
export default function LearnQuiz() {
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const nextRef = useRef(null)

  const step = QUIZ[idx]
  const badge = badgeFor(score, QUIZ.length)
  const pct = ((idx + (picked !== null ? 1 : 0)) / QUIZ.length) * 100
  const last = idx + 1 >= QUIZ.length

  // Move focus to the next action once an answer is in, so a keyboard
  // user is never stranded on a disabled option.
  useEffect(() => {
    if (picked !== null) nextRef.current?.focus()
  }, [picked, idx])

  function choose(i) {
    if (picked !== null) return
    setPicked(i)
    if (i === step.answer) setScore((v) => v + 1)
  }

  function next() {
    if (last) {
      setDone(true)
    } else {
      setIdx(idx + 1)
      setPicked(null)
    }
  }

  function restart() {
    setIdx(0)
    setPicked(null)
    setScore(0)
    setDone(false)
  }

  if (done) {
    return (
      <div className="learn-result">
        <p className="meta">Result</p>
        <p className="learn-result__score">
          {score}
          <span className="learn-result__total">/{QUIZ.length}</span>
        </p>
        <p className="learn-result__badge">{badge.title}</p>
        <p className="learn-result__note">{badge.note}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={restart}>Retake the quiz</Button>
          <Button variant="outline" href="#phishing">
            Back to the guides
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="learn-quiz">
      <div className="learn-quiz__head">
        <p className="learn-quiz__count">
          Question <span className="learn-quiz__count-now">{idx + 1}</span> of {QUIZ.length}
        </p>
        <p className="learn-quiz__score">
          Score <span className="learn-quiz__score-now">{score}</span>
        </p>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        aria-label="Quiz progress"
        className="learn-quiz__track"
      >
        <div className="learn-quiz__fill" style={{ width: `${pct}%` }} />
      </div>

      <h3 className="learn-quiz__question" id="quiz-question">
        {step.q}
      </h3>

      <ul className="learn-choices" aria-labelledby="quiz-question">
        {step.options.map((o, i) => {
          const state =
            picked === null
              ? ''
              : i === picked
                ? i === step.answer
                  ? 'choice-correct'
                  : 'choice-wrong'
                : i === step.answer
                  ? 'choice-correct'
                  : 'choice-dim'

          return (
            <li key={o}>
              <button
                type="button"
                className={`choice learn-choice ${state}`}
                disabled={picked !== null}
                onClick={() => choose(i)}
              >
                <span className="learn-choice__letter" aria-hidden="true">
                  {LETTERS[i]}
                </span>
                <span className="learn-choice__text">
                  {o}
                  {picked !== null ? (
                    <span className="sr-only">
                      {i === step.answer
                        ? ' — correct answer'
                        : i === picked
                          ? ' — your answer, not correct'
                          : ''}
                    </span>
                  ) : null}
                </span>
                {picked === i ? (
                  <span className="learn-choice__mark" aria-hidden="true">
                    <Icon name={i === step.answer ? 'check' : 'close'} size={16} strokeWidth={2.6} />
                  </span>
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>

      {picked !== null ? (
        <div className="learn-quiz__feedback" role="status">
          <p className="learn-quiz__verdict" data-correct={picked === step.answer ? 'yes' : 'no'}>
            <Icon name={picked === step.answer ? 'check' : 'alert'} size={16} strokeWidth={2.4} />
            {picked === step.answer ? 'Correct.' : 'Not quite.'}
          </p>
          <p className="learn-quiz__why">{step.why}</p>
          <button ref={nextRef} type="button" className="btn btn-primary" onClick={next}>
            {last ? 'See result' : 'Next question'}
            <Icon name="arrowRight" size={16} />
          </button>
        </div>
      ) : null}
    </div>
  )
}
