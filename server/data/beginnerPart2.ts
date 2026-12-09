import type { LessonSeed } from './lessonTypes.ts';

export const BEGINNER_PART_2: LessonSeed[] = [
  {
    slug: 'for-loops',
    moduleSlug: 'control-flow',
    moduleTitle: 'Control Flow',
    title: 'For Loops',
    topicCategory: 'loops',
    orderIndex: 11,
    durationMinutes: 18,
    xpReward: 30,
    explanation:
      'A `for` loop repeats a block of code once for each item in a sequence (such as a `range()`, `list`, or `str`), eliminating repetitive copy-pasted lines.',
    realLifeExample:
      'Think of a teacher calling attendance down a roster: for each student name on the list, check them in once until the end of the roster.',
    codeExample: `total = 0\nfor num in range(1, 6):\n    total += num\n    print(f"Added {num}, total = {total}")`,
    expectedOutput: `Added 1, total = 1\nAdded 2, total = 3\nAdded 3, total = 6\nAdded 4, total = 10\nAdded 5, total = 15`,
    stepByStep: [
      '`range(1, 6)` produces `1, 2, 3, 4, 5` (stop is excluded).',
      'On each pass, `num` holds the next number and adds it into `total`.',
    ],
    practicePrompt: 'Use a `for` loop with `range()` to print even numbers from 2 to 10.',
    practiceStarterCode: `# Print 2, 4, 6, 8, 10\n`,
    practiceSolution: `for n in range(2, 11, 2):\n    print(n)`,
    richContent: {
      learningObjectives: [
        'Iterate cleanly over `range()`, lists, and strings with `for`.',
        'Pair indices and items together cleanly using `enumerate()`.',
        'Use accumulator variables properly before loops instead of resetting inside.',
      ],
      whyImportant:
        '`for` loops let one short block process 10 or 10 million items accurately without copy-pasted code.',
      detailedOverview: [
        'What is a `for` loop? A `for` loop is a definite iteration tool that walks through a collection or sequence one element at a time and runs an indented block of code for each element.',
        'Why do we need loops? Imagine printing a receipt for 500 items or sending certificates to 1,000 students. Writing 1,000 separate lines is impossible—a 2-line `for` loop handles 10 items or 10 million items effortlessly.',
        'How does Python’s `for` loop work internally? Unlike C-style index loops (`for (i=0; i<n; i++)`), Python’s `for` loop requests an iterator from the sequence and automatically fetches the next item into your loop variable on every turn until `StopIteration` ends the loop.',
        'What are the important rules? Always end the `for ... in ...:` header with a colon, indent the loop body 4 spaces, and remember `range(start, stop)` includes `start` but stops BEFORE `stop` (`range(1, 5)` yields `1, 2, 3, 4`).',
        'When should you use a `for` loop? Use `for` whenever you know what collection or count you are iterating over (`range()`, lists, strings, dictionary items).',
      ],
      syntaxGuide: {
        syntax: `for item in sequence:\n    # runs once per item\n\nfor i in range(start, stop, step):\n    # runs across numeric range`,
        structureNotes:
          'The loop variable (`item` or `i`) is automatically reassigned on each cycle until the sequence is exhausted.',
        breakdown: [
          { token: 'for', meaning: 'Starts a definite iteration loop.' },
          { token: 'item', meaning: 'Loop variable receiving one element per iteration.' },
          { token: 'in', meaning: 'Connects the loop variable to the iterable sequence.' },
          { token: 'range(a, b, step)', meaning: 'Generates integers from `a` up to `b - 1`, advancing by `step`.' },
        ],
        variations: [
          '`range(5)` starts at 0: `0, 1, 2, 3, 4`.',
          '`enumerate(items, start=1)` yields `(index, value)` pairs cleanly.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Iterating Over range() and Strings',
          levelLabel: 'Basic Understanding',
          code: `for i in range(1, 4):\n    print("Attempt", i)\n\nfor ch in "PY":\n    print("Letter:", ch)`,
          expectedOutput: `Attempt 1\nAttempt 2\nAttempt 3\nLetter: P\nLetter: Y`,
          lineByLine: [
            '`range(1, 4)` produces `1`, `2`, `3`.',
            'Strings are sequences too, so `for ch in "PY"` visits `"P"` then `"Y"`.',
          ],
        },
        {
          title: 'Example 2: Accumulating a Sum and Using enumerate()',
          levelLabel: 'Practical Application',
          code: `prices = [120, 80, 50]\ntotal = 0\nfor idx, p in enumerate(prices, 1):\n    total += p\n    print(f"Item {idx}: {p}")\nprint("Grand Total:", total)`,
          expectedOutput: `Item 1: 120\nItem 2: 80\nItem 3: 50\nGrand Total: 250`,
          lineByLine: [
            '`enumerate(prices, 1)` gives both a 1-based item number and the price.',
            '`total += p` accumulates the running bill across every item.',
          ],
        },
        {
          title: 'Example 3: Class Marks Report & Pass Counter',
          levelLabel: 'Real-World Scenario',
          code: `scores = [91, 45, 78, 62, 39]\npassed = 0\nfor s in scores:\n    if s >= 50:\n        passed += 1\nprint(f"{passed} out of {len(scores)} students passed")`,
          expectedOutput: `3 out of 5 students passed`,
          lineByLine: [
            'Combines a `for` loop with an `if` check inside the loop body.',
            'Only scores `>= 50` increment `passed`, giving `3 out of 5`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Batch Email/Report Generation', description: 'Looping over every student or customer record to generate summaries.' },
        { title: 'Shopping Cart Totals', description: 'Summing item prices and counting discounts across a cart.' },
      ],
      commonMistakes: [
        {
          title: 'Off-by-One Mistake with range()',
          errorType: 'Logic Bug',
          incorrectCode: `for n in range(1, 5):\n    print(n)  # student expected 5 too`,
          whyIncorrect: '`range(1, 5)` stops BEFORE `5`, printing `1, 2, 3, 4`.',
          correctedCode: `for n in range(1, 6):\n    print(n)`,
          explanation: 'Set the stop argument to `target + 1` when you want the upper bound included.',
        },
        {
          title: 'Resetting an Accumulator Inside the Loop',
          errorType: 'Logic Bug',
          incorrectCode: `for x in [10, 20, 30]:\n    total = 0\n    total += x\nprint(total)`,
          whyIncorrect: 'Setting `total = 0` inside the loop erases the previous sum on every pass, printing `30` instead of `60`.',
          correctedCode: `total = 0\nfor x in [10, 20, 30]:\n    total += x\nprint(total)`,
          explanation: 'Initialize accumulator variables BEFORE the `for` loop starts.',
        },
      ],
      bestPractices: [
        'Use meaningful loop variable names (`for student in students:` instead of `for x in students:`).',
        'Prefer direct iteration (`for item in items:`) over index loops (`range(len(items))`) unless you need the index.',
        'Use `enumerate()` when you need both index and item.',
      ],
      tipsAndTricks: [
        'Use `zip(names, scores)` when looping across two parallel lists simultaneously.',
      ],
      warningsAndLimitations: [
        'Never append to or remove elements from a list while iterating directly over it—iterate over a slice copy `items[:]` or build a new list.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `for x in range(10, 0, -3): print(x)` output?',
          hint: 'Subtract 3 each step starting from 10 while `x > 0`.',
          solution: `10\n7\n4\n1`,
          explanation: 'Starts at 10, steps by -3 down toward 0 (excluding 0): 10, 7, 4, 1.',
        },
        {
          type: 'Find Error',
          difficulty: 'Easy',
          question: 'Why does this code print `5` instead of `15`?',
          codeSnippet: `for i in range(1, 6):\n    s = 0\n    s += i\nprint(s)`,
          hint: 'Look where `s = 0` is placed.',
          solution: `s = 0\nfor i in range(1, 6):\n    s += i\nprint(s)`,
          explanation: 'Move `s = 0` above the `for` loop so it is not reset on each iteration.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which built-in function gives both the index and the item inside a `for` loop?',
          options: ['index()', 'enumerate()', 'items()', 'counter()'],
          correctOptionIndex: 1,
          hint: 'Pass `start=1` if you want 1-based numbering.',
          solution: 'enumerate()',
          explanation: '`for idx, val in enumerate(seq):` yields `(index, value)` tuples cleanly.',
        },
      ],
      summary: {
        revisionNotes: [
          '`for item in seq:` iterates directly over any sequence or iterable.',
          '`range(start, stop, step)` generates numbers up to `stop - 1`.',
          'Initialize sums and counters BEFORE the loop starts.',
        ],
        keySyntax: ['for i in range(1, 6):', 'for idx, val in enumerate(items, 1):'],
      },
    },
    quiz: [
      {
        prompt: 'What numbers does `range(3, 7)` generate?',
        options: ['3, 4, 5, 6, 7', '3, 4, 5, 6', '4, 5, 6, 7', '0, 1, 2, 3'],
        correctOptionIndex: 1,
        explanation: 'range(start, stop) includes start and excludes stop.',
      },
      {
        prompt: 'Which helper iterates over two lists side-by-side cleanly?',
        options: ['range()', 'zip()', 'len()', 'slice()'],
        correctOptionIndex: 1,
        explanation: '`for a, b in zip(list1, list2):` pairs items by position.',
      },
    ],
  },
  {
    slug: 'while-loops',
    moduleSlug: 'control-flow',
    moduleTitle: 'Control Flow',
    title: 'While Loops',
    topicCategory: 'loops',
    orderIndex: 12,
    durationMinutes: 16,
    xpReward: 30,
    explanation:
      'A `while` loop repeats an indented block as long as a boolean condition stays `True`. Unlike a `for` loop that runs over a fixed sequence, `while` is ideal when you do not know upfront how many repetitions will be needed.',
    realLifeExample:
      'Filling a water bottle: you keep pouring `while bottle_not_full:` and stop the moment the condition becomes false.',
    codeExample: `countdown = 3\nwhile countdown > 0:\n    print("T-minus", countdown)\n    countdown -= 1\nprint("Liftoff!")`,
    expectedOutput: `T-minus 3\nT-minus 2\nT-minus 1\nLiftoff!`,
    stepByStep: [
      '`countdown` starts at `3`, which satisfies `countdown > 0`.',
      'Each pass prints and decrements `countdown` by `1` until it reaches `0`.',
    ],
    practicePrompt: 'Use a `while` loop to print powers of 2 (`1, 2, 4, 8, 16`) while value <= 16.',
    practiceStarterCode: `val = 1\n`,
    practiceSolution: `val = 1\nwhile val <= 16:\n    print(val)\n    val *= 2`,
    richContent: {
      learningObjectives: [
        'Write condition-controlled repetition using `while condition:`.',
        'Prevent infinite loops by ensuring state progresses toward the exit condition.',
        'Decide cleanly between `for` (known count/sequence) and `while` (open-ended condition).',
      ],
      whyImportant:
        '`while` loops power retry logic, convergence algorithms, timers, and interactive games where repetition count is unknown ahead of time.',
      detailedOverview: [
        'What is a `while` loop? A `while` loop checks a condition before every pass and keeps repeating its body for as long as that condition remains `True`.',
        'Why do we need `while` when we already have `for`? Sometimes the number of iterations depends on dynamic progress—such as retrying a failed login until the user succeeds, halving a number until it falls below 1, or waiting for a sensor reading to stabilize.',
        'How does it work internally? Python evaluates the `while condition:`. If `True`, it executes the entire indented block, then jumps back up to re-test the condition. The moment the condition evaluates to `False`, Python skips the body and continues below the loop.',
        'What is the critical rule? Something inside the loop MUST move the condition closer to `False` (for instance, `count += 1` or reading a new input). If the condition stays `True` forever, you create an infinite loop that hangs the program.',
        'When should you choose `while` over `for`? Use `for` when iterating over a known collection or range; use `while` when looping until an open-ended condition changes.',
      ],
      syntaxGuide: {
        syntax: `while condition:\n    # statements\n    # update state toward stopping condition`,
        structureNotes:
          'Initialize any state variables before `while`, test them in the header, and update them inside the body.',
        breakdown: [
          { token: 'while', meaning: 'Repeats the block as long as condition is truthy.' },
          { token: 'condition', meaning: 'Boolean expression checked before each iteration.' },
        ],
        variations: [
          '`while True:` paired with an internal `if ...: break` is common for retry/menu loops.',
          'Optional `while ... else:` runs its `else` block only if the loop finished normally without `break`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Simple Counter Loop',
          levelLabel: 'Basic Understanding',
          code: `step = 1\nwhile step <= 4:\n    print("Step", step)\n    step += 1`,
          expectedOutput: `Step 1\nStep 2\nStep 3\nStep 4`,
          lineByLine: [
            'Line 1 initializes `step = 1`.',
            'Line 2 keeps running while `step <= 4`.',
            'Line 4 increments `step` so the loop eventually terminates at `step == 5`.',
          ],
        },
        {
          title: 'Example 2: Halving Until Threshold',
          levelLabel: 'Practical Application',
          code: `amount = 100.0\ndays = 0\nwhile amount >= 10:\n    amount /= 2\n    days += 1\nprint(f"Fell below 10 after {days} halvings ({amount:.2f})")`,
          expectedOutput: `Fell below 10 after 4 halvings (6.25)`,
          lineByLine: [
            'We do not specify 4 upfront—the `while` loop stops naturally once `amount` drops below `10`.',
            'Each iteration divides `amount` by 2 and counts one day.',
          ],
        },
        {
          title: 'Example 3: Savings Goal Simulator',
          levelLabel: 'Real-World Scenario',
          code: `saved = 200\ngoal = 1000\nweekly_deposit = 250\nweeks = 0\nwhile saved < goal:\n    saved += weekly_deposit\n    weeks += 1\nprint(f"Goal reached in {weeks} weeks with {saved} saved!")`,
          expectedOutput: `Goal reached in 4 weeks with 1200 saved!`,
          lineByLine: [
            'Simulates weekly savings starting at `200` toward a `1000` target.',
            'Stops as soon as `saved >= goal` (`1200 >= 1000`), reporting `4 weeks`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'PIN / Password Retry Limits', description: 'Allowing up to 3 login attempts (`while attempts < 3 and not authenticated:`).' },
        { title: 'Game Loops & Timers', description: 'Running gameplay frames `while player_alive and time_left > 0:`.' },
      ],
      commonMistakes: [
        {
          title: 'Forgetting to Update the Loop Variable (Infinite Loop)',
          errorType: 'Logic Bug',
          incorrectCode: `i = 1\nwhile i <= 5:\n    print(i)  # i never increases!`,
          whyIncorrect: '`i` stays `1` forever, so `i <= 5` is always `True`.',
          correctedCode: `i = 1\nwhile i <= 5:\n    print(i)\n    i += 1`,
          explanation: 'Increment `i += 1` inside the loop body.',
        },
        {
          title: 'Using Uninitialized Variable in Condition',
          errorType: 'NameError',
          incorrectCode: `while count < 3:\n    count += 1`,
          whyIncorrect: 'Python evaluates `count < 3` on line 1 before `count` exists.',
          correctedCode: `count = 0\nwhile count < 3:\n    count += 1\nprint(count)`,
          explanation: 'Always initialize `count = 0` before entering the `while` loop.',
        },
      ],
      bestPractices: [
        'Double-check your stopping condition and state update on every `while` loop to guarantee termination.',
        'Prefer `for` over `while` when iterating over lists or fixed integer ranges.',
      ],
      tipsAndTricks: [
        'Keep loop update lines clearly visible right before the end of the body or top of the loop.',
      ],
      warningsAndLimitations: [
        'Missing `step += 1` inside a `while` loop causes an infinite hang until interrupted.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does this snippet print?',
          codeSnippet: `x = 10\nwhile x > 4:\n    x -= 3\n    print(x)`,
          hint: 'Trace `x` step-by-step: 10 -> 7 -> 4.',
          solution: `7\n4`,
          explanation: 'Pass 1: `10 > 4` -> `x=7`, prints `7`. Pass 2: `7 > 4` -> `x=4`, prints `4`. Pass 3: `4 > 4` is False -> stops.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'When should you prefer a `while` loop over a `for` loop?',
          options: ['Looping over characters of a string', 'Looping from 1 to 10', 'Repeating until a user enters valid input or a balance hits 0', 'Iterating a dictionary'],
          correctOptionIndex: 2,
          hint: 'Think of unknown iteration counts.',
          solution: 'Repeating until a user enters valid input or a balance hits 0',
          explanation: '`while` fits open-ended condition-based repetition best.',
        },
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Sum integers starting from 1 using a `while` loop until `total >= 20`, then print `total`.',
          codeTemplate: `total = 0\nn = 1\nwhile total < 20:\n    total += n\n    n += 1\nprint(total)`,
          hint: 'Add `n` and increment `n += 1` on each step.',
          solution: `total = 0\nn = 1\nwhile total < 20:\n    total += n\n    n += 1\nprint(total)`,
          explanation: 'Stops at `1+2+3+4+5+6 = 21`, which is the first sum `>= 20`.',
        },
      ],
      summary: {
        revisionNotes: [
          '`while` checks a condition before each iteration and repeats while it stays truthy.',
          'Always initialize loop variables before `while` and update them inside the body.',
          'Prefer `for` loops for finite collections and `range()`.',
        ],
        keySyntax: ['count = 0\nwhile count < 5:\n    count += 1'],
      },
    },
    quiz: [
      {
        prompt: 'What causes an infinite `while` loop?',
        options: [
          'Using a condition that never becomes False',
          'Using `print()` inside the loop',
          'Starting the counter at 0',
          'Having fewer than 5 iterations',
        ],
        correctOptionIndex: 0,
        explanation: 'If the loop condition never evaluates to False (and no break runs), it loops forever.',
      },
      {
        prompt: 'When does a `while ... else:` block execute its `else` branch?',
        options: ['Always before the loop', 'Only when the while condition becomes False naturally without break', 'Only on SyntaxError', 'Every single iteration'],
        correctOptionIndex: 1,
        explanation: 'Loop `else:` runs only on normal termination (skipped if `break` ran).',
      },
    ],
  },
  {
    slug: 'break-and-continue',
    moduleSlug: 'control-flow',
    moduleTitle: 'Control Flow',
    title: 'Break and Continue',
    topicCategory: 'loops',
    orderIndex: 13,
    durationMinutes: 15,
    xpReward: 30,
    explanation:
      '`break` and `continue` give you fine-grained control inside `for` and `while` loops: `break` stops the loop immediately, whereas `continue` skips the rest of the current turn and jumps straight to the next iteration.',
    realLifeExample:
      'Searching for your phone in 5 pockets: you `continue` past empty pockets and `break` out of the search the instant you find it.',
    codeExample: `for n in range(1, 8):\n    if n == 3:\n        continue\n    if n == 6:\n        break\n    print(n)`,
    expectedOutput: `1\n2\n4\n5`,
    stepByStep: [
      'When `n == 3`, `continue` skips `print(n)` and jumps to `4`.',
      'When `n == 6`, `break` exits the entire `for` loop immediately.',
    ],
    practicePrompt: 'Loop over `[4, -1, 7, 0, 9]`, skip negative numbers with `continue`, and stop at `0` with `break`.',
    practiceStarterCode: `nums = [4, -1, 7, 0, 9]\n`,
    practiceSolution: `nums = [4, -1, 7, 0, 9]\nfor x in nums:\n    if x < 0:\n        continue\n    if x == 0:\n        break\n    print(x)`,
    richContent: {
      learningObjectives: [
        'Stop loop execution early once a target is reached using `break`.',
        'Skip invalid or irrelevant items cleanly on the current turn using `continue`.',
        'Avoid infinite loops caused by placing `continue` before counter increments in `while` loops.',
      ],
      whyImportant:
        'Loop control statements make searches faster and prevent deeply nested `if` blocks inside data-processing loops.',
      detailedOverview: [
        'What are `break` and `continue`? Both are loop-control keywords used inside `for` and `while` loops to alter normal step-by-step iteration when special conditions occur.',
        'Why do we need them? Without `break`, a search loop over 1,000,000 items would waste time checking the remaining 999,999 items even after finding the match on item #1. Without `continue`, filtering out invalid or blank entries forces deeply nested `if` blocks.',
        'How do they behave internally? `break` exits ONLY the innermost loop containing it and resumes execution on the first line after that loop. `continue` aborts only the current pass and jumps back to the loop header (`for` advances to next item; `while` re-tests its condition).',
        'What are the important rules? Both keywords are ONLY valid inside a `for` or `while` loop—using them outside raises `SyntaxError`. In nested loops, `break` exits only the inner loop.',
        'When should you use them? Use `break` to stop searching once a target is found or an error threshold hits; use `continue` as a clean guard clause to skip invalid items early.',
      ],
      syntaxGuide: {
        syntax: `for item in items:\n    if should_skip(item):\n        continue\n    if should_stop(item):\n        break\n    process(item)`,
        structureNotes:
          'Placing `continue` and `break` guards at the top of a loop keeps the main processing logic flat and readable.',
        breakdown: [
          { token: 'break', meaning: 'Immediately exits the enclosing loop.' },
          { token: 'continue', meaning: 'Skips remaining lines in this iteration and moves to the next iteration.' },
        ],
        variations: [
          '`for ... else:` runs the `else` block ONLY if the loop finished without hitting `break`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Skipping Invalid Scores with continue',
          levelLabel: 'Basic Understanding',
          code: `scores = [80, -1, 95, -5, 70]\nfor s in scores:\n    if s < 0:\n        continue\n    print("Valid score:", s)`,
          expectedOutput: `Valid score: 80\nValid score: 95\nValid score: 70`,
          lineByLine: [
            'Negative sentinel values (`-1`, `-5`) trigger `continue`, skipping `print()`.',
            'Valid scores reach line 5 normally.',
          ],
        },
        {
          title: 'Example 2: Early Exit Search with break + for/else',
          levelLabel: 'Practical Application',
          code: `users = ["asha", "dev", "meera"]\ntarget = "dev"\nfor idx, u in enumerate(users):\n    if u == target:\n        print(f"Found {target} at index {idx}")\n        break\nelse:\n    print("User not found")`,
          expectedOutput: `Found dev at index 1`,
          lineByLine: [
            'Finds `"dev"` at index 1, prints the message, and `break` exits before checking `"meera"`.',
            'Because `break` ran, the `else:` block is skipped.',
          ],
        },
        {
          title: 'Example 3: Processing Transactions Until Daily Limit',
          levelLabel: 'Real-World Scenario',
          code: `txns = [200, 0, 450, 500, 100]\nspent = 0\nfor amt in txns:\n    if amt <= 0:\n        continue\n    if spent + amt > 1000:\n        print("Limit reached! Stopping before", amt)\n        break\n    spent += amt\nprint("Total approved:", spent)`,
          expectedOutput: `Limit reached! Stopping before 500\nTotal approved: 650`,
          lineByLine: [
            'Skips `0` using `continue`.',
            'Adds `200` and `450` (`spent = 650`), then sees `650 + 500 > 1000` and stops cleanly with `break`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Search Algorithms', description: 'Stopping linear scans immediately once the matching record is found.' },
        { title: 'Log & Data Cleaning', description: 'Using `continue` to skip blank lines and `# comment` lines when reading files.' },
      ],
      commonMistakes: [
        {
          title: 'Using continue in a while Loop Before Incrementing Counter',
          errorType: 'Logic Bug',
          incorrectCode: `i = 0\nwhile i < 5:\n    if i == 2:\n        continue  # i stays 2 forever!\n    print(i)\n    i += 1`,
          whyIncorrect: '`continue` jumps past `i += 1`, trapping `i` at `2` in an infinite loop.',
          correctedCode: `i = 0\nwhile i < 5:\n    i += 1\n    if i == 3:\n        continue\n    print(i)`,
          explanation: 'Update the `while` counter BEFORE `continue` runs.',
        },
        {
          title: 'Using break Outside Any Loop',
          errorType: 'SyntaxError',
          incorrectCode: `x = 10\nif x > 5:\n    break`,
          whyIncorrect: '`break` only works inside `for` or `while`, not standalone `if` blocks.',
          correctedCode: `for x in [10]:\n    if x > 5:\n        break`,
          explanation: 'Place `break` only inside a loop body.',
        },
      ],
      bestPractices: [
        'Use `continue` early inside loops to avoid wrapping the rest of the loop in deep `if` blocks.',
        'In `while` loops, always update counters before any `continue` statement.',
      ],
      tipsAndTricks: [
        'Use `for ... else:` when you want a "Not Found" fallback that runs only if `break` was never hit.',
      ],
      warningsAndLimitations: [
        'In nested loops, `break` exits only the innermost loop containing it.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does this snippet output?',
          codeSnippet: `for ch in "CODEBLOOM":\n    if ch == "O":\n        continue\n    if ch == "B":\n        break\n    print(ch, end="")`,
          hint: 'Trace letter by letter: skip `"O"`, stop at `"B"`.',
          solution: `CDE`,
          explanation: 'Prints `C`, skips `O`, prints `D` and `E`, then stops at `B` before printing `B`.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          question: 'Skip negative numbers and exit immediately when encountering `0`.',
          codeTemplate: `for n in [3, -2, 5, 0, 8]:\n    if n < 0:\n        ____\n    if n == 0:\n        break\n    print(n)`,
          hint: 'Which keyword skips the rest of the current iteration?',
          solution: 'continue',
          explanation: '`continue` jumps to the next element while `break` terminates the loop.',
        },
      ],
      summary: {
        revisionNotes: [
          '`break` exits the enclosing loop immediately.',
          '`continue` skips remaining lines of the current turn and starts the next iteration.',
          'Always increment `while` counters before `continue` to prevent infinite loops.',
        ],
        keySyntax: ['if found: break', 'if skip_cond: continue'],
      },
    },
    quiz: [
      {
        prompt: 'What is the difference between `break` and `continue`?',
        options: [
          'break exits the loop; continue skips to the next iteration',
          'continue exits the program; break restarts the loop',
          'They do the exact same thing',
          'break only works in while loops',
        ],
        correctOptionIndex: 0,
        explanation: 'break terminates the loop; continue advances to the next cycle.',
      },
      {
        prompt: 'If a `for` loop exits via `break`, does its `else:` clause run?',
        options: ['Yes, always', 'No, the else block is skipped', 'Only in Python 3.12+', 'Raises SyntaxError'],
        correctOptionIndex: 1,
        explanation: '`for ... else:` runs its `else:` only when the loop finishes naturally without `break`.',
      },
    ],
  },
  {
    slug: 'strings',
    moduleSlug: 'strings-lists',
    moduleTitle: 'Strings & Collections',
    title: 'Strings',
    topicCategory: 'strings',
    orderIndex: 14,
    durationMinutes: 18,
    xpReward: 30,
    explanation:
      'A string (`str`) is an ordered, immutable sequence of Unicode characters used to represent text. Python gives you zero-based indexing (`s[0]`), slicing (`s[1:4]`, `s[::-1]`), and rich built-in methods like `.strip()`, `.lower()`, `.replace()`, and `.split()`.',
    realLifeExample:
      'Normalizing a messy user email `"  Alex@Example.COM  "` with `.strip().lower()` ensures logins match cleanly regardless of extra spaces or capital letters.',
    codeExample: `text = "  Python Programming  "\nclean = text.strip()\nprint(clean.upper())\nprint("Sliced:", clean[0:6])\nprint("Reversed:", clean[::-1])\nprint("Words:", clean.split())`,
    expectedOutput: `PYTHON PROGRAMMING\nSliced: Python\nReversed: gnimmargorP nohtyP\nWords: ['Python', 'Programming']`,
    stepByStep: [
      '`.strip()` removes leading and trailing spaces.',
      '`clean[0:6]` slices indices 0 through 5 (`"Python"`).',
      '`clean[::-1]` reverses the string using step `-1`.',
    ],
    practicePrompt: 'Given `s = "CodeBloom"`, print it in lowercase and also print it reversed.',
    practiceStarterCode: `s = "CodeBloom"\n`,
    practiceSolution: `s = "CodeBloom"\nprint(s.lower())\nprint(s[::-1])`,
    richContent: {
      learningObjectives: [
        'Access characters with positive and negative indexing and extract substrings with slicing.',
        'Format clean strings using f-strings and escape characters (`\\n`, `\\t`, `\\"`).',
        'Explain why Python strings are immutable and chain methods cleanly.',
      ],
      whyImportant:
        'Text processing appears in almost every program—from form validation and URL parsing to formatting AI prompts and CSV logs.',
      detailedOverview: [
        'What is a string? A string (`str`) is text stored as an ordered sequence of characters—letters, digits, spaces, punctuation, and emojis—enclosed in single (`\'...\'`), double (`"..."`), or triple (`"""..."""`) quotes.',
        'Why are strings important? Almost every user-facing program handles text: usernames, search queries, file paths, CSV rows, and AI prompts. Mastering string slicing and methods eliminates tedious character-by-character loops.',
        'How do strings work internally? Each character sits at a 0-based index (`0, 1, 2...`) from the left and a negative index (`-1, -2...`) from the right. Crucially, Python strings are IMMUTABLE: methods like `.upper()` or `.replace()` never edit the original string in place—they return a brand-new string.',
        'What are the important rules? Indexing past the end (`s[99]`) raises `IndexError`, whereas slicing (`s[0:99]`) safely stops at the end. You cannot reassign a character (`s[0] = "J"` raises `TypeError`).',
        'When should you use string methods? Use `.strip()` to clean whitespace, `.lower()` for case-insensitive comparisons, `.split()` to break sentences into word lists, and `"sep".join(words)` to assemble lists back into strings.',
      ],
      syntaxGuide: {
        syntax: `s = "CodeBloom"\ns[0]          # 'C' (first char)\ns[-1]         # 'm' (last char)\ns[start:stop:step]\ns.strip().lower().replace("a", "b")`,
        structureNotes:
          'Slicing `s[start:stop]` includes `start` and excludes `stop`. Omitting `start` starts from 0; omitting `stop` goes to the end.',
        breakdown: [
          { token: 's[0] / s[-1]', meaning: 'Index first character (`0`) or last character (`-1`).' },
          { token: 's[a:b]', meaning: 'Slice characters from index `a` up to `b - 1`.' },
          { token: 's[::-1]', meaning: 'Reverse slice stepping backward by `-1`.' },
          { token: '.strip() / .split()', meaning: 'Trim outer whitespace / split into a list of substrings.' },
          { token: '"sep".join(list)', meaning: 'Joins a list of strings with `sep` in between.' },
        ],
        variations: [
          'Multiline strings use triple quotes `"""line 1\\nline 2"""`.',
          'Raw strings `r"C:\\Users\\name"` ignore backslash escapes (great for Windows paths and regex).',
        ],
      },
      examples: [
        {
          title: 'Example 1: Indexing and Slicing',
          levelLabel: 'Basic Understanding',
          code: `word = "Python"\nprint("First:", word[0], "| Last:", word[-1])\nprint("First 3:", word[:3])\nprint("Last 3:", word[-3:])`,
          expectedOutput: `First: P | Last: n\nFirst 3: Pyt\nLast 3: hon`,
          lineByLine: [
            '`word[0]` is `"P"` and `word[-1]` is `"n"`.',
            '`word[:3]` takes indices 0, 1, 2 (`"Pyt"`).',
            '`word[-3:]` takes the last 3 characters (`"hon"`).',
          ],
        },
        {
          title: 'Example 2: Cleaning, Splitting, and Rejoining',
          levelLabel: 'Practical Application',
          code: `raw = "  learn, code, grow  "\nitems = [part.strip().title() for part in raw.split(",")]\nprint("List:", items)\nprint("Joined:", " • ".join(items))`,
          expectedOutput: `List: ['Learn', 'Code', 'Grow']\nJoined: Learn • Code • Grow`,
          lineByLine: [
            '`.split(",")` breaks the string at commas.',
            '`.strip().title()` trims spaces and capitalizes each word.',
            '`" • ".join(items)` builds `"Learn • Code • Grow"`.',
          ],
        },
        {
          title: 'Example 3: Palindrome & Email Domain Extractor',
          levelLabel: 'Real-World Scenario',
          code: `email = "  Riya.Sharma@CodeBloom.dev "\nclean_email = email.strip().lower()\nuser, domain = clean_email.split("@")\nprint(f"User: {user} | Domain: {domain}")\nword = "Level"\nprint("Is palindrome?", word.lower() == word.lower()[::-1])`,
          expectedOutput: `User: riya.sharma | Domain: codebloom.dev\nIs palindrome? True`,
          lineByLine: [
            '`.strip().lower()` standardizes the email before splitting on `"@"`.',
            'Unpacks username and domain into `user` and `domain`.',
            'Compares lowercase `word` to its reverse `[::-1]` to detect palindromes.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Form Input Sanitization', description: 'Trimming whitespace and normalizing emails/usernames before DB lookup.' },
        { title: 'CSV & Log Parsing', description: 'Splitting lines on commas or tabs to extract structured fields.' },
      ],
      commonMistakes: [
        {
          title: 'Trying to Mutate a Character In Place',
          errorType: 'TypeError',
          incorrectCode: `s = "cat"\ns[0] = "b"`,
          whyIncorrect: 'Strings are immutable in Python; item assignment is forbidden.',
          correctedCode: `s = "cat"\ns = "b" + s[1:]\nprint(s)`,
          explanation: 'Build a new string with slicing (`"b" + s[1:]`) or `.replace()`.',
        },
        {
          title: 'Forgetting That String Methods Return a New String',
          errorType: 'Logic Bug',
          incorrectCode: `name = "  asha  "\nname.strip()\nprint(len(name))`,
          whyIncorrect: '`name.strip()` returns a trimmed copy, leaving `name` unchanged unless reassigned.',
          correctedCode: `name = "  asha  ".strip()\nprint(len(name))`,
          explanation: 'Assign the returned string back (`name = name.strip()`).',
        },
      ],
      bestPractices: [
        'Use `"py" in text.lower()` for readable substring checks instead of `.find() != -1`.',
        'Use `"".join(parts)` instead of `+=` inside a loop when building large strings.',
      ],
      subtopics: [
        {
          title: '1. Positive & Negative Indexing',
          explanation: 'Characters live at 0-based positions from the left (`0, 1, 2...`) and negative positions from the right (`-1` is the last char).',
          syntax: 's[0], s[2], s[-1]',
          code: `word = "CodeBloom"\nprint("First:", word[0], "| 5th:", word[4], "| Last:", word[-1])`,
          expectedOutput: `First: C | 5th: B | Last: m`,
          whenToUse: 'Use indexing when inspecting a single character at a known position.',
        },
        {
          title: '2. Slicing (`[start:stop:step]`)',
          explanation: 'Extract substrings cleanly without loops. `stop` is excluded; negative `step` reverses text.',
          syntax: 's[start:stop:step]',
          code: `s = "CodeBloom"\nprint("First 4:", s[:4])\nprint("Last 5:", s[-5:])\nprint("Every 2nd:", s[::2])\nprint("Reverse:", s[::-1])`,
          expectedOutput: `First 4: Code\nLast 5: Bloom\nEvery 2nd: CdBom\nReverse: moolBedoC`,
          whenToUse: 'Use slicing to grab prefixes, suffixes, chunks, or reversed strings safely.',
        },
        {
          title: '3. String Formatting (f-strings) & Escape Characters',
          explanation: 'Embed expressions cleanly with `f"{var:.2f}"`, and represent newlines (`\\n`), tabs (`\\t`), or quotes (`\\"`) with escapes.',
          syntax: 'f"Hello {name}" | "\\n" | r"raw\\path"',
          code: `name = "Riya"\nscore = 94.567\nprint(f"Student:\\t{name}\\nScore:\\t{score:.1f}%")`,
          expectedOutput: `Student:\tRiya\nScore:\t94.6%`,
          whenToUse: 'Prefer f-strings for readable formatting and `r"..."` raw strings for file paths or regex.',
        },
        {
          title: '4. String Immutability & Core Methods',
          explanation: 'Strings cannot be mutated in place (`s[0] = "X"` fails). Methods like `.strip()`, `.lower()`, `.replace()`, `.split()`, and `.join()` always return a new string.',
          syntax: 'clean = s.strip().lower()',
          code: `raw = "  py,sql,api  "\nparts = raw.strip().upper().split(",")\nprint(parts)\nprint(" | ".join(parts))`,
          expectedOutput: `['PY', 'SQL', 'API']\nPY | SQL | API`,
          whenToUse: 'Reassign or store the returned value whenever transforming strings.',
        },
      ],
      tipsAndTricks: [
        'Slicing never raises `IndexError` even if `stop` exceeds the string length (`"abc"[0:99] == "abc"`).',
      ],
      warningsAndLimitations: [
        'Calling `s.strip()` without saving `s = s.strip()` leaves `s` unchanged because strings are immutable.',
      ],
      performanceNotes: [
        'Use `"sep".join(list_of_strings)` instead of `+` inside loops (`O(n)` vs `O(n^2)` allocations).',
      ],
      exercises: [
        {
          type: 'MCQ',
          difficulty: 'Easy',
          hint: 'Negative slice step `-1` walks backward.',
          question: 'Which expression reverses any string `s`?',
          options: ['s.reverse()', 's[-1:0]', 's[::-1]', 's[0::-1]'],
          correctOptionIndex: 2,
          solution: 's[::-1]',
          explanation: 'Step `-1` iterates from the end to the start of the string.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          hint: 'Put an f before the opening quote to evaluate `{name}`.',
          question: 'Complete the f-string syntax to print `Hello Maya`:',
          codeTemplate: `name = "Maya"\nprint(____"Hello {name}")`,
          solution: `f`,
          explanation: 'Prefixing a string literal with `f` evaluates `{expressions}` inside it.',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          hint: 'Indices 4..8 stop right before 9.',
          question: 'What does `print("CodeBloom"[4:9])` output?',
          solution: `Bloom`,
          explanation: 'Indices 4, 5, 6, 7, 8 are `B, l, o, o, m`.',
        },
        {
          type: 'Find Error',
          difficulty: 'Easy',
          hint: 'Positive indices for length 5 run 0 through 4.',
          question: 'Why does `"hello"[5]` fail, and how do you safely get the last character?',
          solution: `"hello"[-1]`,
          explanation: 'Valid positive indices for a 5-char string are `0..4`; index `5` raises `IndexError`. Use `-1` for the last character.',
        },
        {
          type: 'Write Code',
          difficulty: 'Medium',
          hint: 'Chain `.title()` and `.replace(...)`.',
          question: 'Given `sentence = "python is fun"`, capitalize the first letter of each word and replace spaces with underscores.',
          solution: `sentence = "python is fun"\nprint(sentence.title().replace(" ", "_"))`,
          explanation: '`.title()` capitalizes each word and `.replace(" ", "_")` swaps spaces for underscores (`Python_Is_Fun`).',
        },
      ],
      summary: {
        revisionNotes: [
          'Strings are ordered, zero-indexed, immutable sequences of characters.',
          'Slicing `s[start:stop:step]` extracts substrings and `s[::-1]` reverses text.',
          'F-strings (`f"{x:.2f}"`) format variables cleanly inside output.',
        ],
        keyDefinitions: [
          { term: 'Immutable', definition: 'Cannot change characters in place; methods return a new string.' },
          { term: 'Slicing', definition: 'Extracting a substring range `[start:stop:step]`.' },
        ],
        keySyntax: ['s[0], s[-1]', 's[start:stop:step]', 's[::-1]', 'f"Value: {x}"'],
        mainConcepts: ['Indexing & slicing', 'Immutability', 'Escape characters', 'f-strings', 'String methods'],
      },
    },
    quiz: [
      {
        questionType: 'output_prediction',
        prompt: 'What does `"python"[1:4]` evaluate to?',
        options: ['"pyt"', '"yth"', '"ytho"', '"tho"'],
        correctOptionIndex: 1,
        explanation: 'Index 1 is y, 2 is t, 3 is h (index 4 is excluded) -> "yth".',
      },
      {
        questionType: 'mcq',
        prompt: 'What happens if you run `s = "cat"; s[0] = "b"`?',
        options: ['Changes s to "bat"', 'Raises TypeError because strings are immutable', 'Returns None', 'Inserts "b" before "c"'],
        correctOptionIndex: 1,
        explanation: 'Strings are immutable in Python and reject item assignment.',
      },
    ],
  },
  {
    slug: 'lists',
    moduleSlug: 'strings-lists',
    moduleTitle: 'Strings & Collections',
    title: 'Lists',
    topicCategory: 'data_structures',
    orderIndex: 15,
    durationMinutes: 18,
    xpReward: 30,
    explanation:
      'A `list` is an ordered, mutable collection written with square brackets `[]`. Lists can hold any sequence of items, grow or shrink dynamically with `.append()`, `.insert()`, `.pop()`, and `.remove()`, and support slicing and sorting.',
    realLifeExample:
      'Think of a shopping cart or music playlist: items stay in the exact order you added them, and you can add new items, replace an item, or remove one anytime.',
    codeExample: `tasks = ["Variables", "Loops"]\ntasks.append("Functions")\ntasks.insert(1, "Conditionals")\nprint("Count:", len(tasks))\nprint("Tasks:", tasks)\ndone = tasks.pop(0)\nprint("Completed:", done)`,
    expectedOutput: `Count: 4\nTasks: ['Variables', 'Conditionals', 'Loops', 'Functions']\nCompleted: Variables`,
    stepByStep: [
      '`.append()` adds an item to the end of the list.',
      '`.insert(1, ...)` inserts an item at index 1, shifting later items right.',
      '`.pop(0)` removes and returns the first element.',
    ],
    practicePrompt: 'Create a list `[5, 2, 9, 1]`, append `7`, sort it ascending, and print it.',
    practiceStarterCode: `nums = [5, 2, 9, 1]\n`,
    practiceSolution: `nums = [5, 2, 9, 1]\nnums.append(7)\nnums.sort()\nprint(nums)`,
    richContent: {
      learningObjectives: [
        'Create, index, slice, and modify Python lists in place.',
        'Iterate safely over lists, copy them cleanly with `.copy()` vs `b = a`, and navigate 2D nested lists.',
        'Distinguish in-place `.sort()` vs non-mutating `sorted()`.',
      ],
      whyImportant:
        'Lists are Python’s most versatile ordered collection—powering queues, leaderboards, matrices, and filtered records.',
      detailedOverview: [
        'What is a list? A `list` is Python’s primary ordered, changeable (mutable) sequence container. Written with square brackets `[item1, item2, ...]`, it lets you group related values under one variable name.',
        'Why do we need lists? Without lists, storing 50 student marks would require 50 separate variables (`s1`, `s2`, ..., `s50`), making sorting or averaging nearly impossible. With a single `scores` list, `sum(scores) / len(scores)` works for 5 or 50,000 students.',
        'How do lists work internally? Python lists store an array of object references in contiguous memory, which makes looking up `items[i]` instant (`O(1)`) and `.append()` fast amortized `O(1)`. Because lists are mutable, methods like `.append()` and `.sort()` modify the existing list in place and return `None`.',
        'What are the important rules? Indices start at `0` (`-1` is last). Accessing an index `>= len(items)` raises `IndexError`. Assigning `b = a` makes `b` point to the SAME list—use `b = a.copy()` when you want an independent copy.',
        'When should you use a list? Use a list whenever item order matters, duplicates are allowed, or you expect to add, remove, or reorder items.',
      ],
      syntaxGuide: {
        syntax: `items = ["a", "b", "c"]\nitems.append("d")      # add to end\nitems[1] = "B"         # modify in place\nval = items.pop()      # remove & return last\nitems.sort()           # sort in place`,
        structureNotes:
          'Unlike string methods, in-place list methods (`.append()`, `.sort()`, `.reverse()`) return `None` and mutate the list directly.',
        breakdown: [
          { token: '[]', meaning: 'Creates an empty or populated list literal.' },
          { token: '.append(x)', meaning: 'Adds `x` as a single element at the end.' },
          { token: '.extend(seq)', meaning: 'Appends every element from another iterable.' },
          { token: '.pop(i)', meaning: 'Removes and returns item at index `i` (default last).' },
          { token: 'sorted(lst)', meaning: 'Built-in function returning a NEW sorted list without modifying `lst`.' },
        ],
        variations: [
          'Slice assignment: `nums[1:3] = [20, 30]`.',
          'Checking membership: `if "milk" in cart:`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Adding, Updating, and Removing Items',
          levelLabel: 'Basic Understanding',
          code: `cart = ["Milk", "Bread"]\ncart.append("Eggs")\ncart[1] = "Brown Bread"\ncart.remove("Milk")\nprint("Cart:", cart, "| Items:", len(cart))`,
          expectedOutput: `Cart: ['Brown Bread', 'Eggs'] | Items: 2`,
          lineByLine: [
            '`.append("Eggs")` adds `"Eggs"` at index 2.',
            '`cart[1] = "Brown Bread"` replaces `"Bread"` in place.',
            '`.remove("Milk")` deletes the first matching value `"Milk"`.',
          ],
        },
        {
          title: 'Example 2: Sorting vs sorted() and Safe Copying',
          levelLabel: 'Practical Application',
          code: `original = [40, 10, 30, 20]\nranked = sorted(original, reverse=True)\ncopy_list = original.copy()\ncopy_list.append(99)\nprint("Original:", original)\nprint("Ranked:", ranked)\nprint("Copy:", copy_list)`,
          expectedOutput: `Original: [40, 10, 30, 20]\nRanked: [40, 30, 20, 10]\nCopy: [40, 10, 30, 20, 99]`,
          lineByLine: [
            '`sorted(..., reverse=True)` returns a new descending list while leaving `original` untouched.',
            '`.copy()` creates an independent list so appending `99` does not mutate `original`.',
          ],
        },
        {
          title: 'Example 3: Leaderboard Top-3 Filter',
          levelLabel: 'Real-World Scenario',
          code: `scores = [65, 92, 78, 88, 95, 71]\ntop_three = sorted(scores, reverse=True)[:3]\navg_top = round(sum(top_three) / len(top_three), 1)\nprint("Top 3:", top_three, "| Avg:", avg_top)`,
          expectedOutput: `Top 3: [95, 92, 88] | Avg: 91.7`,
          lineByLine: [
            'Sorts descending and slices `[:3]` to extract the top 3 scores.',
            'Computes their average using built-in `sum()` and `len()`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'To-Do & Shopping Carts', description: 'Adding, toggling, reordering, and deleting items.' },
        { title: 'Data Pipelines & Logs', description: 'Collecting filtered records before computing averages or min/max.' },
      ],
      commonMistakes: [
        {
          title: 'Assigning the Return Value of .sort() or .append()',
          errorType: 'Logic Bug',
          incorrectCode: `nums = [3, 1, 2]\nsorted_nums = nums.sort()\nprint(sorted_nums)`,
          whyIncorrect: '`.sort()` mutates `nums` in place and returns `None`!',
          correctedCode: `nums = [3, 1, 2]\nsorted_nums = sorted(nums)\nprint(sorted_nums)`,
          explanation: 'Either call `nums.sort()` alone and print `nums`, or use `sorted(nums)` to get a new list.',
        },
        {
          title: 'Aliasing Instead of Copying',
          errorType: 'Logic Bug',
          incorrectCode: `a = [1, 2]\nb = a\nb.append(3)\nprint(a)  # unexpectedly [1, 2, 3]!`,
          whyIncorrect: '`b = a` shares the exact same list object in memory.',
          correctedCode: `a = [1, 2]\nb = a.copy()\nb.append(3)\nprint(a, b)`,
          explanation: 'Use `a.copy()` or `a[:]` when you want an independent list.',
        },
      ],
      bestPractices: [
        'Use `sorted(lst)` when you need the original order preserved.',
        'Never mutate (`.remove()`, `.pop()`) a list while iterating directly over it with `for x in lst:`—iterate over `lst.copy()` or build a new list.',
      ],
      subtopics: [
        {
          title: '1. Creation, Indexing & Slicing',
          explanation: 'Create lists with `[...]` or `list(...)`. Access single items with `[i]`/`[-1]` and sublists with `[start:stop:step]`.',
          syntax: 'items = [10, 20, 30]; items[1:3]',
          code: `nums = [10, 20, 30, 40, 50]\nprint("First:", nums[0], "| Last:", nums[-1])\nprint("Middle:", nums[1:4])`,
          expectedOutput: `First: 10 | Last: 50\nMiddle: [20, 30, 40]`,
          whenToUse: 'Use indexing for positional reads and slicing for contiguous sublists.',
        },
        {
          title: '2. Modification, Methods & Iteration',
          explanation: 'Unlike strings/tuples, lists allow changing slots (`nums[0] = 99`), appending/popping elements, and iterating cleanly with `for` or `enumerate()`.',
          syntax: 'lst[i] = val | lst.append(x) | for idx, val in enumerate(lst):',
          code: `langs = ["Python", "SQL"]\nlangs[1] = "JavaScript"\nlangs.append("Go")\nfor idx, name in enumerate(langs, 1):\n    print(f"{idx}. {name}")`,
          expectedOutput: `1. Python\n2. JavaScript\n3. Go`,
          whenToUse: 'Use `enumerate()` whenever loops need both index and item.',
        },
        {
          title: '3. Shallow Copy vs Aliasing',
          explanation: '`b = a` binds two names to ONE list (mutations affect both). Use `a.copy()` or `a[:]` to create a separate list.',
          syntax: 'b = a.copy()  # separate list',
          code: `a = [1, 2]\nb = a\nc = a.copy()\nb.append(3)\nprint("a:", a, "| b:", b, "| c:", c)`,
          expectedOutput: `a: [1, 2, 3] | b: [1, 2, 3] | c: [1, 2]`,
          whenToUse: 'Always `.copy()` before mutating a list received from elsewhere.',
        },
        {
          title: '4. Nested Lists (2D Grids & Matrices)',
          explanation: 'Lists can contain inner lists to represent tables, boards, or pixel grids accessed via `grid[row][col]`.',
          syntax: 'grid[row][col]',
          code: `grid = [\n    [1, 2, 3],\n    [4, 5, 6]\n]\nprint("Row 1, Col 2:", grid[1][2])\nfor row in grid:\n    print("Row sum:", sum(row))`,
          expectedOutput: `Row 1, Col 2: 6\nRow sum: 6\nRow sum: 15`,
          whenToUse: 'Use nested lists for 2D boards, tabular rows, and matrix data.',
        },
      ],
      tipsAndTricks: [
        'Use `sum(nums)`, `min(nums)`, and `max(nums)` instead of writing manual accumulator loops.',
      ],
      warningsAndLimitations: [
        'For nested 2D lists, use `[[0] * 3 for _ in range(3)]` rather than `[[0] * 3] * 3`, which aliases all 3 rows to the same inner list!',
      ],
      performanceNotes: [
        '`.append()` / `.pop()` at the end are `O(1)`; `.insert(0, x)` or `.pop(0)` shifts every element (`O(n)`).',
      ],
      exercises: [
        {
          type: 'MCQ',
          difficulty: 'Easy',
          hint: 'One of these creates a copy instead of sharing the reference.',
          question: 'Which statement creates a separate copy of `nums = [1, 2, 3]`?',
          options: ['copy = nums', 'copy = nums.copy()', 'copy = nums.sort()', 'copy = nums.append(4)'],
          correctOptionIndex: 1,
          solution: 'copy = nums.copy()',
          explanation: '`nums.copy()` allocates a new independent list.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          hint: 'Use the 2D row and column brackets.',
          question: 'Access `9` from `matrix = [[1, 2], [8, 9]]`:',
          codeTemplate: `matrix = [[1, 2], [8, 9]]\nprint(matrix[____][____])`,
          solution: `1, 1 (matrix[1][1])`,
          explanation: 'Row index `1` is `[8, 9]`, column index `1` is `9`.',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          hint: '`.pop(1)` removes index 1.',
          question: 'What does this print?',
          codeSnippet: `x = [10, 20, 30]\ny = x.pop(1)\nprint(x, y)`,
          solution: `[10, 30] 20`,
          explanation: '`.pop(1)` removes and returns index 1 (`20`), leaving `[10, 30]`.',
        },
        {
          type: 'Write Code',
          difficulty: 'Medium',
          hint: 'Use built-in `min()`, `max()`, `sum()`, and `len()`.',
          question: 'Given `nums = [12, 5, 19, 8]`, print the minimum, maximum, and average using built-in list functions.',
          solution: `nums = [12, 5, 19, 8]\nprint(min(nums), max(nums), sum(nums) / len(nums))`,
          explanation: '`min()`, `max()`, `sum()`, and `len()` work out of the box on numeric lists.',
        },
      ],
      summary: {
        revisionNotes: [
          'Lists (`[...]`) are ordered, mutable sequences supporting indexing, slicing, and nesting.',
          'Mutating methods (`.append`, `.sort`, `.reverse`) modify in place and return `None`.',
          'Use `.copy()` to avoid aliasing bugs and `grid[r][c]` for 2D nested lists.',
        ],
        keyDefinitions: [
          { term: 'Mutable', definition: 'Can be changed in place without creating a new object.' },
          { term: 'Aliasing', definition: 'Two variables referencing the exact same list object in memory.' },
        ],
        keySyntax: ['lst[start:stop]', 'lst.append(x)', 'lst.copy()', 'sorted(lst)'],
        mainConcepts: ['Indexing & slicing', 'List mutation & methods', 'Iteration', 'Copying vs aliasing', 'Nested lists'],
      },
    },
    quiz: [
      {
        questionType: 'mcq',
        prompt: 'Which list method adds an element to the end of a list in place?',
        options: ['.add()', '.push()', '.append()', '.extend_one()'],
        correctOptionIndex: 2,
        explanation: 'list.append(item) adds a single item to the end of a list.',
      },
      {
        questionType: 'output_prediction',
        prompt: 'What does `a = [1, 2]; b = a.copy(); b.append(3); print(len(a), len(b))` print?',
        options: ['3 3', '2 3', '3 2', '2 2'],
        correctOptionIndex: 1,
        explanation: '`.copy()` creates a separate list, so appending to `b` leaves `a` at length 2.',
      },
    ],
  },
  {
    slug: 'tuples',
    moduleSlug: 'strings-lists',
    moduleTitle: 'Strings & Collections',
    title: 'Tuples',
    topicCategory: 'data_structures',
    orderIndex: 16,
    durationMinutes: 15,
    xpReward: 25,
    explanation:
      'A `tuple` is an ordered, IMMUTABLE collection created with parentheses `()`. Once created, its elements cannot be added, removed, or replaced—making tuples ideal for fixed records, coordinates, and safe unpacking.',
    realLifeExample:
      'GPS coordinates `(28.6139, 77.2090)` or an RGB color `(107, 92, 231)` represent fixed multi-part values that should never accidentally lose an element.',
    codeExample: `rgb = (107, 92, 231)\nr, g, b = rgb\nprint(f"Red={r}, Green={g}, Blue={b}")\nsingle = (42,)\nprint("Single tuple type:", type(single).__name__)`,
    expectedOutput: `Red=107, Green=92, Blue=231\nSingle tuple type: tuple`,
    stepByStep: [
      '`r, g, b = rgb` unpacks all 3 tuple items into separate variables.',
      'A 1-item tuple requires a trailing comma `(42,)` so Python does not treat it as `(42)` integer.',
    ],
    practicePrompt: 'Unpack `coords = (10, 25)` into `x` and `y` and print `x + y`.',
    practiceStarterCode: `coords = (10, 25)\n`,
    practiceSolution: `coords = (10, 25)\nx, y = coords\nprint(x + y)`,
    richContent: {
      learningObjectives: [
        'Create immutable ordered tuples including single-element tuples `(val,)`.',
        'Unpack tuples cleanly into variables—including starred unpacking `first, *rest = t`.',
        'Explain when tuples are safer or usable where lists are forbidden (dict keys, set items).',
      ],
      whyImportant:
        'Tuples protect fixed records from accidental edits and power Python’s multi-value returns and unpacking syntax.',
      detailedOverview: [
        'What is a tuple? A `tuple` is an ordered sequence very similar to a list, except it is immutable—once created, you cannot append, delete, or overwrite its items.',
        'Why do we need tuples if we already have lists? Immutability communicates intent ("this record is fixed") and prevents accidental bugs. Tuples also use slightly less memory than lists and—because they are hashable when containing immutable items—can be used as dictionary keys or stored inside sets.',
        'Where are tuples used? Functions returning multiple values (`return min_val, max_val`), database rows, `(x, y)` coordinates, dates `(2026, 12, 4)`, and `enumerate()` / `dict.items()` pairs.',
        'What are the important rules? Indexing (`t[0]`) and slicing (`t[:2]`) work identically to lists, but `t[0] = 9` raises `TypeError`. A single-element tuple MUST include a trailing comma `(42,)`—without the comma, `(42)` is just the integer `42`.',
        'When should you choose a tuple vs a list? Use a tuple for heterogeneous, fixed-structure records (like `(name, age, role)`); use a list for homogeneous, growable collections (like a list of student names).',
      ],
      syntaxGuide: {
        syntax: `point = (10, 20)\nx, y = point        # unpacking\nsingle = ("only",)  # 1-element tuple needs comma\nempty = ()`,
        structureNotes:
          'Parentheses are optional in packing/unpacking (`t = 1, 2, 3`), though writing `(...)` makes tuples clearer.',
        breakdown: [
          { token: '(a, b)', meaning: 'Creates a 2-element tuple.' },
          { token: '(a,)', meaning: 'Creates a 1-element tuple (comma is mandatory!).' },
          { token: 'x, y = t', meaning: 'Unpacks tuple elements into matching variables.' },
        ],
        variations: [
          'Extended unpacking: `first, *rest = (1, 2, 3, 4)` sets `first = 1` and `rest = [2, 3, 4]`.',
          'Read-only `count()` and `index()` are the only two tuple methods.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Creating and Unpacking Tuples',
          levelLabel: 'Basic Understanding',
          code: `student = ("Ananya", 94, "A")\nname, score, grade = student\nprint(f"{name} scored {score} (Grade {grade})")`,
          expectedOutput: `Ananya scored 94 (Grade A)`,
          lineByLine: [
            'Line 1 packs three heterogeneous fields into one `student` tuple.',
            'Line 2 unpacks all three values cleanly by position.',
          ],
        },
        {
          title: 'Example 2: Returning Multiple Values from a Function',
          levelLabel: 'Practical Application',
          code: `def min_max(numbers):\n    return min(numbers), max(numbers)\n\nlow, high = min_max([14, 7, 29, 3])\nprint(f"Low: {low}, High: {high}")`,
          expectedOutput: `Low: 3, High: 29`,
          lineByLine: [
            '`return min(numbers), max(numbers)` automatically packs a 2-item tuple.',
            'Caller unpacks directly into `low` and `high`.',
          ],
        },
        {
          title: 'Example 3: Tuples as Dictionary Keys (Grid Map)',
          levelLabel: 'Real-World Scenario',
          code: `board = {(0, 0): "Start", (2, 3): "Treasure"}\npos = (2, 3)\nprint("At", pos, "->", board.get(pos, "Empty"))`,
          expectedOutput: `At (2, 3) -> Treasure`,
          lineByLine: [
            'Lists cannot be dictionary keys (unhashable), whereas `(0, 0)` and `(2, 3)` tuples work seamlessly.',
            'Looks up `(2, 3)` in the map dictionary.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Coordinate & Map Grids', description: 'Representing `(lat, lon)` or `(row, col)` cells safely.' },
        { title: 'Multiple Return Values', description: 'Functions returning `(status_code, payload)` or `(quotient, remainder)`.' },
      ],
      commonMistakes: [
        {
          title: 'Forgetting the Trailing Comma on a 1-Item Tuple',
          errorType: 'TypeError',
          incorrectCode: `t = ("hello")\nprint(type(t).__name__)  # prints str, not tuple!`,
          whyIncorrect: 'Without a comma, Python treats parentheses as grouping around a string.',
          correctedCode: `t = ("hello",)\nprint(type(t).__name__)`,
          explanation: 'Always add a trailing comma `("hello",)` for single-element tuples.',
        },
        {
          title: 'Trying to Modify a Tuple Element',
          errorType: 'TypeError',
          incorrectCode: `dims = (800, 600)\ndims[0] = 1024`,
          whyIncorrect: 'Tuples are immutable.',
          correctedCode: `dims = (800, 600)\ndims = (1024, dims[1])\nprint(dims)`,
          explanation: 'Create a new tuple instead of mutating an existing one.',
        },
      ],
      bestPractices: [
        'Use tuple unpacking (`for k, v in data.items():`) for clean readable code.',
        'Prefer tuples over lists when storing constant lookup tables or fixed records.',
      ],
      tipsAndTricks: [
        'Remember: it is the comma that makes a 1-item tuple `(5,)`, not the parentheses.',
      ],
      warningsAndLimitations: [
        'A tuple containing a mutable list inside it (`t = ([1, 2], 3)`) still lets `t[0].append(9)` run, so avoid mutables if hashability is needed.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `a, *b = (10, 20, 30, 40); print(a, b)` print?',
          hint: '`*b` absorbs all remaining elements as a list.',
          solution: `10 [20, 30, 40]`,
          explanation: 'Starred `*b` captures all remaining items as a list.',
        },
        {
          type: 'Find Error',
          difficulty: 'Easy',
          question: 'Why does `len((5))` raise `TypeError`?',
          hint: 'Is `(5)` a tuple or an integer?',
          solution: `len((5,))`,
          explanation: '`(5)` is an `int`, which has no `len()`. Adding a comma `(5,)` makes it a 1-element tuple.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which literal correctly creates a 1-element tuple?',
          options: ['(42)', '[42]', '(42,)', '{42}'],
          correctOptionIndex: 2,
          hint: 'Look for the trailing comma.',
          solution: '(42,)',
          explanation: 'A single-element tuple requires a trailing comma `(42,)`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Tuples are ordered and immutable (`t[0] = 9` raises `TypeError`).',
          'Single-item tuples require a trailing comma: `(42,)`.',
          'Tuples can be unpacked (`x, y = coords`) and used as dictionary keys.',
        ],
        keySyntax: ['point = (10, 20)', 'single = (42,)', 'head, *tail = (1, 2, 3)'],
      },
    },
    quiz: [
      {
        prompt: 'What happens if you try `t = (1, 2); t[0] = 9`?',
        options: ['t becomes (9, 2)', 'Raises TypeError', 'Raises IndexError', 'Creates a list'],
        correctOptionIndex: 1,
        explanation: 'Tuples are immutable; item assignment raises a TypeError.',
      },
      {
        prompt: 'What is `type(("Python"))` in Python?',
        options: ['tuple', 'str', 'list', 'set'],
        correctOptionIndex: 1,
        explanation: 'Without a trailing comma, `("Python")` is simply grouped string `"Python"`. Use `("Python",)` for a 1-item tuple.',
      },
    ],
  },
  {
    slug: 'sets',
    moduleSlug: 'strings-lists',
    moduleTitle: 'Strings & Collections',
    title: 'Sets',
    topicCategory: 'data_structures',
    orderIndex: 17,
    durationMinutes: 16,
    xpReward: 25,
    explanation:
      'A `set` is an unordered collection of UNIQUE elements. Sets automatically remove duplicates, check membership (`x in my_set`) in instant `O(1)` average time, and support mathematical union (`|`), intersection (`&`), and difference (`-`).',
    realLifeExample:
      'Counting unique website visitors or finding students enrolled in BOTH the Python Club and the Math Club uses sets naturally.',
    codeExample: `python_club = {"Asha", "Ben", "Cara", "Asha"}\nmath_club = {"Ben", "Dev", "Cara"}\nprint("Unique Python members:", sorted(python_club))\nprint("In both clubs:", sorted(python_club & math_club))\nprint("Only Python:", sorted(python_club - math_club))`,
    expectedOutput: `Unique Python members: ['Asha', 'Ben', 'Cara']\nIn both clubs: ['Ben', 'Cara']\nOnly Python: ['Asha']`,
    stepByStep: [
      'Duplicate `"Asha"` is dropped automatically.',
      '`&` keeps items present in BOTH sets.',
      '`-` keeps items in `python_club` that are NOT in `math_club`.',
    ],
    practicePrompt: 'Remove duplicates from `[1, 2, 2, 3, 4, 4, 5]` using `set()` and print the count of unique items.',
    practiceStarterCode: `items = [1, 2, 2, 3, 4, 4, 5]\n`,
    practiceSolution: `items = [1, 2, 2, 3, 4, 4, 5]\nprint(len(set(items)))`,
    richContent: {
      learningObjectives: [
        'Create sets cleanly and avoid `{}` (empty dict) by using `set()`.',
        'Compute union (`|`), intersection (`&`), difference (`-`), and symmetric difference (`^`).',
        'Use `.add()` and safe `.discard()` for unique membership tracking in `O(1)` time.',
      ],
      whyImportant:
        'Sets eliminate slow duplicate loops and give instant membership lookups (`x in seen`) needed across data cleaning and algorithms.',
      detailedOverview: [
        'What is a set? A `set` is an unordered, mutable collection where every element is strictly unique. Adding an element that already exists in the set has no effect.',
        'Why do we need sets? Checking whether an ID exists inside a 100,000-item `list` requires scanning items one by one, whereas checking `x in my_set` uses a hash table to find the answer almost instantaneously. Sets also eliminate boilerplate loops for deduplication and Venn-diagram comparisons.',
        'How do sets work internally? Python computes a hash value for each element (just like dictionary keys) and places it in a hash bucket. Because of hashing, sets have no fixed positional index (`s[0]` is invalid) and can only hold immutable (hashable) elements like `int`, `str`, and `tuple`—never `list`.',
        'What are the important rules? Empty curly braces `{}` create an empty DICTIONARY, NOT an empty set! Always use `set()` to create an empty set. Use `.discard(x)` instead of `.remove(x)` when `x` might not be present.',
        'When should you use a set? Use a set for deduplicating data, tracking "already visited" items, testing fast membership, or comparing overlaps between groups.',
      ],
      syntaxGuide: {
        syntax: `s = {1, 2, 3}\nempty = set()       # NOT {}\ns.add(4)\ns.discard(2)        # safe remove (no error if missing)\na | b               # union\na & b               # intersection\na - b               # difference`,
        structureNotes:
          'Sets are unordered: never rely on index positions (`s[0]` raises `TypeError`); sort with `sorted(s)` if you need ordered output.',
        breakdown: [
          { token: 'set()', meaning: 'Creates an empty set or converts a list/string into unique elements.' },
          { token: '.add(x)', meaning: 'Adds `x` if not already present.' },
          { token: '.discard(x)', meaning: 'Removes `x` if present without raising `KeyError`.' },
          { token: '|  &  -', meaning: 'Union (either), Intersection (both), Difference (in first only).' },
        ],
        variations: [
          'Symmetric difference `a ^ b`: elements in `a` or `b` but NOT both.',
          '`frozenset([1, 2])`: immutable set that can be stored inside another set or dict key.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Deduplicating Lists & Fast Membership',
          levelLabel: 'Basic Understanding',
          code: `tags = ["python", "web", "python", "ai", "web"]\nunique_tags = set(tags)\nprint("Unique count:", len(unique_tags))\nprint("Has 'ai'?", "ai" in unique_tags)`,
          expectedOutput: `Unique count: 3\nHas 'ai'? True`,
          lineByLine: [
            '`set(tags)` discards duplicate `"python"` and `"web"`.',
            '`"ai" in unique_tags` performs an `O(1)` hash lookup.',
          ],
        },
        {
          title: 'Example 2: Set Operations (Union, Intersection, Difference)',
          levelLabel: 'Practical Application',
          code: `a = {1, 2, 3, 4}\nb = {3, 4, 5, 6}\nprint("Union:", sorted(a | b))\nprint("Both:", sorted(a & b))\nprint("Symmetric diff:", sorted(a ^ b))`,
          expectedOutput: `Union: [1, 2, 3, 4, 5, 6]\nBoth: [3, 4]\nSymmetric diff: [1, 2, 5, 6]`,
          lineByLine: [
            '`a | b` merges all unique elements from both sets.',
            '`a & b` finds shared elements (`3, 4`).',
            '`a ^ b` finds elements appearing in exactly one set.',
          ],
        },
        {
          title: 'Example 3: Checking Required Skills Against Candidate Skills',
          levelLabel: 'Real-World Scenario',
          code: `required = {"python", "sql", "git"}\ncandidate = {"python", "html", "git"}\nmissing = required - candidate\nprint("Ready to hire?", len(missing) == 0)\nprint("Missing skills:", sorted(missing))`,
          expectedOutput: `Ready to hire? False\nMissing skills: ['sql']`,
          lineByLine: [
            'Difference `required - candidate` immediately reveals missing skills (`{"sql"}`).',
            'Clean, declarative set math replaces nested loops.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Permission & Role Checks', description: 'Verifying `required_perms <= user_perms` (subset check).' },
        { title: 'Unique Visitor / Tag Analytics', description: 'Counting distinct users or hashtags cleanly.' },
      ],
      commonMistakes: [
        {
          title: 'Writing {} Expecting an Empty Set',
          errorType: 'AttributeError',
          incorrectCode: `s = {}\ns.add(10)`,
          whyIncorrect: '`{}` creates an empty `dict`, which has no `.add()` method.',
          correctedCode: `s = set()\ns.add(10)\nprint(s)`,
          explanation: 'Always use `set()` for an empty set.',
        },
        {
          title: 'Indexing a Set Like a List',
          errorType: 'TypeError',
          incorrectCode: `s = {10, 20}\nprint(s[0])`,
          whyIncorrect: 'Sets are unordered and do not support `[index]` access.',
          correctedCode: `s = {10, 20}\nprint(sorted(s)[0])`,
          explanation: 'Convert to a list or `sorted(s)` if you need positional indexing.',
        },
      ],
      bestPractices: [
        'Use `set()` whenever you repeatedly check `if item in collection:` on large collections.',
        'Prefer `.discard(x)` over `.remove(x)` unless a missing element should raise an error.',
      ],
      tipsAndTricks: [
        '`len(my_list) != len(set(my_list))` checks in one line whether a list contains any duplicates.',
      ],
      warningsAndLimitations: [
        'Sets cannot hold mutable elements like lists (`{[1, 2]}` raises `TypeError: unhashable type: \'list\'`).',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `print(len(set("banana")))` print?',
          hint: 'Count only distinct characters.',
          solution: `3`,
          explanation: 'Unique characters in `"banana"` are `{\'b\', \'a\', \'n\'}`, so length is `3`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which method removes an element from a set WITHOUT raising `KeyError` if absent?',
          options: ['.pop()', '.remove()', '.discard()', '.delete()'],
          correctOptionIndex: 2,
          hint: 'Compare `.remove(x)` vs the safer alternative.',
          solution: '.discard()',
          explanation: '`.discard(x)` leaves the set unchanged if `x` is not present.',
        },
      ],
      summary: {
        revisionNotes: [
          'Sets hold unordered unique hashable elements and allow `O(1)` average membership lookup.',
          'Always write `set()` for an empty set because `{}` creates a dictionary.',
          'Use `|`, `&`, `-`, and `^` for set algebra without manual loops.',
        ],
        keySyntax: ['empty = set()', 'a | b', 'a & b', 'a - b', 's.discard(x)'],
      },
    },
    quiz: [
      {
        prompt: 'How do you create an empty set in Python?',
        options: ['{}', 'set()', '[]', 'empty_set()'],
        correctOptionIndex: 1,
        explanation: '{} creates an empty dictionary; set() creates an empty set.',
      },
      {
        prompt: 'What does `{1, 2, 3} & {2, 3, 4}` evaluate to?',
        options: ['{1, 4}', '{2, 3}', '{1, 2, 3, 4}', '{1}'],
        correctOptionIndex: 1,
        explanation: 'The `&` intersection operator keeps elements present in BOTH sets.',
      },
    ],
  },
  {
    slug: 'dictionaries',
    moduleSlug: 'strings-lists',
    moduleTitle: 'Strings & Collections',
    title: 'Dictionaries',
    topicCategory: 'data_structures',
    orderIndex: 18,
    durationMinutes: 18,
    xpReward: 30,
    explanation:
      'A `dict` (dictionary) stores `key: value` pairs so you can look up, insert, or update values instantly by a meaningful key instead of a numeric index. Dictionaries preserve insertion order and power JSON, APIs, and structured records in Python.',
    realLifeExample:
      'Think of a contacts app: you look up a friend by their name (key) to get their phone number (value) immediately, rather than guessing whether they are contact #14 or #89.',
    codeExample: `student = {"name": "Kabir", "level": 5, "xp": 650}\nstudent["xp"] += 50\nprint(student.get("name"), "has", student["xp"], "XP")\nprint("Streak:", student.get("streak", 0))\nfor k, v in student.items():\n    print(f"  {k}: {v}")`,
    expectedOutput: `Kabir has 700 XP\nStreak: 0\n  name: Kabir\n  level: 5\n  xp: 700`,
    stepByStep: [
      '`student["xp"] += 50` updates the existing `"xp"` key.',
      '`.get("streak", 0)` safely returns `0` instead of crashing when `"streak"` is missing.',
      '`.items()` loops over `(key, value)` pairs cleanly.',
    ],
    practicePrompt: 'Create a dict `prices = {"apple": 30, "banana": 10}`, add `"mango": 50`, and print the total sum of prices.',
    practiceStarterCode: `prices = {"apple": 30, "banana": 10}\n`,
    practiceSolution: `prices = {"apple": 30, "banana": 10}\nprices["mango"] = 50\nprint(sum(prices.values()))`,
    richContent: {
      learningObjectives: [
        'Store and update `key: value` pairs using Python dictionaries.',
        'Safely read optional keys with `.get(key, default)` to prevent `KeyError`.',
        'Choose properly among Python’s four built-in collections (`list`, `tuple`, `set`, `dict`).',
      ],
      whyImportant:
        'Dictionaries power frequency counters, user profiles, caches, and every parsed JSON API payload in modern Python.',
      detailedOverview: [
        'What is a dictionary? A `dict` is a mutable mapping of unique keys to values, written with curly braces `{key: value}`. Instead of accessing data by position (`row[2]`), you access it by clear name (`student["grade"]`).',
        'Why do we need dictionaries? Real-world entities—a student profile, a product catalog, word frequencies, or an API JSON response—have named fields or need instant key-based lookup. Dictionaries deliver `O(1)` average lookup speed even with millions of entries.',
        'How do dictionaries work internally? Python hashes each key (so keys must be immutable types like `str`, `int`, or `tuple`) to jump directly to its slot in memory. Since Python 3.7+, dictionaries also preserve the exact insertion order of keys.',
        'What are the important rules? Duplicate keys overwrite earlier values. Reading `d["missing"]` raises `KeyError`, whereas `d.get("missing", default)` returns the fallback safely. Values can be ANY Python type, including lists or nested dictionaries.',
        'When should you use a dictionary? Use a dictionary whenever you map identifiers to values, count frequencies, cache results, or represent structured JSON-like records.',
      ],
      syntaxGuide: {
        syntax: `user = {"name": "Asha", "xp": 100}\nuser["xp"] = 150             # add or update\nxp = user.get("xp", 0)      # safe lookup\nfor k, v in user.items():   # iterate key & value\n    print(k, v)`,
        structureNotes:
          'Keys must be unique and immutable; values can be anything and can repeat.',
        breakdown: [
          { token: '{k: v}', meaning: 'Creates a dictionary mapping key `k` to value `v`.' },
          { token: '.get(k, default)', meaning: 'Returns value for `k`, or `default` (`None`) if missing.' },
          { token: '.keys() / .values() / .items()', meaning: 'Views of keys, values, or `(key, value)` pairs.' },
          { token: '.pop(k)', meaning: 'Removes key `k` and returns its value.' },
        ],
        variations: [
          'Merge two dicts in Python 3.9+: `merged = defaults | overrides`.',
          'Frequency counting: `counts[w] = counts.get(w, 0) + 1`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Creating, Updating, and Safe Lookup',
          levelLabel: 'Basic Understanding',
          code: `profile = {"username": "maya_py", "level": 2}\nprofile["xp"] = 250\nprint("User:", profile["username"])\nprint("Bio:", profile.get("bio", "No bio yet"))`,
          expectedOutput: `User: maya_py\nBio: No bio yet`,
          lineByLine: [
            'Line 2 inserts a new key `"xp"`.',
            'Line 4 uses `.get("bio", ...)` so a missing key returns a clean default instead of crashing.',
          ],
        },
        {
          title: 'Example 2: Word Frequency Counter',
          levelLabel: 'Practical Application',
          code: `words = ["python", "code", "python", "bloom", "code", "python"]\ncounts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1\nprint(counts)`,
          expectedOutput: `{'python': 3, 'code': 2, 'bloom': 1}`,
          lineByLine: [
            '`counts.get(w, 0)` starts any unseen word at `0`, then adds `1`.',
            'Cleanly counts occurrences in a single pass.',
          ],
        },
        {
          title: 'Example 3: Nested Student Directory',
          levelLabel: 'Real-World Scenario',
          code: `students = {\n    "S101": {"name": "Aarav", "scores": [88, 92]},\n    "S102": {"name": "Diya", "scores": [95, 91]},\n}\nfor sid, info in students.items():\n    avg = sum(info["scores"]) / len(info["scores"])\n    print(f"{sid} ({info['name']}): Avg = {avg:.1f}")`,
          expectedOutput: `S101 (Aarav): Avg = 90.0\nS102 (Diya): Avg = 93.0`,
          lineByLine: [
            'Maps student IDs to nested dictionaries containing name and a list of scores.',
            'Iterates `.items()` and computes each student’s average cleanly.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'JSON API Payloads', description: 'Every REST API request/response parses directly into Python dicts.' },
        { title: 'Caching & Lookup Tables', description: 'Mapping country codes (`"IN": "India"`) or config settings.' },
      ],
      comparisonTable: {
        title: 'Python Built-In Collections Compared',
        headers: ['Collection', 'Ordered', 'Mutable', 'Allows Duplicates', 'Best For'],
        rows: [
          ['list ([1, 2])', 'Yes', 'Yes', 'Yes', 'Growable sequences & ordered items'],
          ['tuple ((1, 2))', 'Yes', 'No', 'Yes', 'Fixed records, coordinates, dict keys'],
          ['set ({1, 2})', 'No', 'Yes', 'No', 'Deduplication & fast membership check'],
          ['dict ({"a": 1})', 'Yes (3.7+)', 'Yes', 'Keys: No / Vals: Yes', 'Key-value lookups & JSON data'],
        ],
      },
      commonMistakes: [
        {
          title: 'Using Bracket Lookup on a Potentially Missing Key',
          errorType: 'KeyError',
          incorrectCode: `cfg = {"theme": "dark"}\nprint(cfg["font"])`,
          whyIncorrect: '`"font"` does not exist in `cfg`, causing `KeyError`.',
          correctedCode: `cfg = {"theme": "dark"}\nprint(cfg.get("font", "Inter"))`,
          explanation: 'Use `.get(key, default)` or `if "font" in cfg:`.',
        },
        {
          title: 'Using a List as a Dictionary Key',
          errorType: 'TypeError',
          incorrectCode: `d = {[1, 2]: "point"}`,
          whyIncorrect: 'Lists are mutable (`unhashable`), so they cannot be dict keys.',
          correctedCode: `d = {(1, 2): "point"}\nprint(d[(1, 2)])`,
          explanation: 'Use an immutable `tuple` `(1, 2)` as the key instead.',
        },
      ],
      bestPractices: [
        'Use `.get(key, default)` whenever a key might be absent.',
        'Check key presence with `if key in my_dict:` (do not use `key in my_dict.keys()`—it is redundant).',
      ],
      tipsAndTricks: [
        'Merge or apply override settings cleanly in Python 3.9+: `config = base_cfg | user_cfg`.',
      ],
      warningsAndLimitations: [
        'Keys in a dictionary must be immutable/hashable (`str`, `int`, `tuple` without lists).',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `d = {"a": 1}; print(d.get("b", 5), "a" in d)` print?',
          hint: '`.get("b", 5)` uses 5 when `"b"` is absent.',
          solution: `5 True`,
          explanation: '`"b"` is missing so `.get` returns `5`; `"a"` is a key so `"a" in d` is `True`.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Medium',
          question: 'Safely increment a word frequency count without `KeyError`.',
          codeTemplate: `counts[word] = counts.____(word, 0) + 1`,
          hint: 'Which safe dictionary method takes `(key, default)`?',
          solution: 'get',
          explanation: '`counts.get(word, 0)` returns `0` the first time `word` is seen.',
        },
      ],
      summary: {
        revisionNotes: [
          'Dictionaries map unique hashable keys to arbitrary values in `O(1)` average time.',
          'Always use `.get(key, default)` when missing keys are possible.',
          'Iterate keys, values, and pairs cleanly with `.items()`.',
        ],
        keySyntax: ['d = {"xp": 100}', 'd.get("rank", "Bronze")', 'for k, v in d.items():'],
      },
    },
    quiz: [
      {
        prompt: 'Which method avoids raising KeyError when a key might not exist?',
        options: ['dict.find(k)', 'dict.get(k, default)', 'dict[k]', 'dict.fetch(k)'],
        correctOptionIndex: 1,
        explanation: 'dict.get(key, default) returns the default value if the key is missing.',
      },
      {
        prompt: 'Which of these CANNOT be used as a dictionary key?',
        options: ['"username"', '42', '(0, 1)', '[1, 2]'],
        correctOptionIndex: 3,
        explanation: 'Lists are mutable (unhashable), so `[1, 2]` cannot be used as a dictionary key.',
      },
    ],
  },
  {
    slug: 'functions',
    moduleSlug: 'functions-basics',
    moduleTitle: 'Functions & Problem Solving',
    title: 'Functions',
    topicCategory: 'functions',
    orderIndex: 19,
    durationMinutes: 20,
    xpReward: 35,
    explanation:
      'A function is a named, reusable block of code defined with `def`. Functions accept input parameters, perform a focused task, and send a result back to the caller using `return`—keeping programs modular, testable, and free of duplicated logic.',
    realLifeExample:
      'Think of a vending machine or coffee maker: you provide inputs (selection, money) and it executes a repeatable process inside and returns the output without rebuilding the machine each time.',
    codeExample: `def greet(name, role="Coder"):\n    return f"Hello {name}! Keep growing as a {role}."\n\ndef area_rectangle(width, height):\n    return width * height\n\nprint(greet("Ananya"))\nprint("Area:", area_rectangle(6, 4))`,
    expectedOutput: `Hello Ananya! Keep growing as a Coder.\nArea: 24`,
    stepByStep: [
      '`def` defines the function name and parameters.',
      '`role="Coder"` sets a default value when the second argument is omitted.',
      '`return` sends the result back to the caller.',
    ],
    practicePrompt: 'Write a function `is_palindrome(word)` that returns `True` if `word` reads the same backward.',
    practiceStarterCode: `def is_palindrome(word):\n    # return True or False\n    pass\n\nprint(is_palindrome("radar"), is_palindrome("python"))`,
    practiceSolution: `def is_palindrome(word):\n    cleaned = word.lower()\n    return cleaned == cleaned[::-1]\n\nprint(is_palindrome("radar"), is_palindrome("python"))`,
    richContent: {
      learningObjectives: [
        'Define reusable functions with `def`, positional parameters, default values, and `return`.',
        'Pass arguments cleanly by position or keyword and understand local vs global scope.',
        'Preview compact `lambda` expressions and recursive self-calling functions.',
      ],
      whyImportant:
        'Functions turn repeated scripts into clean, testable, modular building blocks across every real Python application.',
      detailedOverview: [
        'What is a function? A function is a self-contained, named unit of code designed to perform one clear task. You define it once with `def my_func(params):` and call it as many times as needed using `my_func(args)`.',
        'Why do we need functions? Repeating the same 10 lines in five places makes bugs five times harder to fix. Functions follow the DRY principle ("Don’t Repeat Yourself"): fix or improve a calculation in one function, and every caller benefits automatically.',
        'How do functions work internally? When you call `area(6, 4)`, Python pauses the caller, creates a new local scope (stack frame) where `width = 6` and `height = 4`, runs the function body, and when it hits `return`, destroys those local variables and hands the returned value back to the caller.',
        'What is the critical difference between `print()` and `return`? `print()` only displays text on screen and leaves no reusable value; `return` hands back an actual Python value that can be stored in a variable (`x = add(2, 3)`), passed to another function, or checked in tests. A function with no `return` returns `None`.',
        'What are the important rules? Define a function BEFORE calling it, match positional/keyword arguments properly, and place any default-valued parameters AFTER required parameters.',
      ],
      syntaxGuide: {
        syntax: `def function_name(param1, param2="default"):\n    """Optional docstring explaining what it does."""\n    result = param1\n    return result`,
        structureNotes:
          'Parameters are the variable names in the `def` header; arguments are the actual values passed when calling `function_name(...)`.',
        breakdown: [
          { token: 'def', meaning: 'Keyword defining a new function.' },
          { token: 'param1, param2="default"', meaning: 'Input parameters; optional defaults follow required ones.' },
          { token: 'return value', meaning: 'Exits the function immediately and sends `value` back to the caller.' },
        ],
        variations: [
          'Keyword arguments let callers pass out of order clearly: `area(height=4, width=6)`.',
          'Returning multiple values returns a tuple: `return total, avg`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Defining, Calling, and Reusing return Values',
          levelLabel: 'Basic Understanding',
          code: `def square(n):\n    return n * n\n\na = square(5)\nb = square(10)\nprint("Squares:", a, b, "| Sum:", a + b)`,
          expectedOutput: `Squares: 25 100 | Sum: 125`,
          lineByLine: [
            '`square(n)` returns `n * n` rather than only printing it.',
            'Because it uses `return`, we can store `a`, `b`, and compute `a + b`.',
          ],
        },
        {
          title: 'Example 2: Default Parameters & Keyword Arguments',
          levelLabel: 'Practical Application',
          code: `def apply_discount(price, pct=10):\n    return round(price * (1 - pct / 100), 2)\n\nprint("Default 10%:", apply_discount(500))\nprint("VIP 25%:", apply_discount(price=500, pct=25))`,
          expectedOutput: `Default 10%: 450.0\nVIP 25%: 375.0`,
          lineByLine: [
            '`pct=10` is used automatically when only `price` is passed.',
            'Keyword syntax `price=500, pct=25` makes call sites self-documenting.',
          ],
        },
        {
          title: 'Example 3: Modular Grade Helper',
          levelLabel: 'Real-World Scenario',
          code: `def letter_grade(score):\n    if score >= 90: return "A"\n    if score >= 75: return "B"\n    if score >= 50: return "C"\n    return "F"\n\nfor name, s in [("Asha", 92), ("Dev", 68), ("Maya", 45)]:\n    print(f"{name}: {letter_grade(s)}")`,
          expectedOutput: `Asha: A\nDev: C\nMaya: F`,
          lineByLine: [
            'Early `return` inside `letter_grade()` keeps grading rules clean and flat.',
            'The loop calls `letter_grade(s)` cleanly for every student.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Reusable Business Rules', description: 'Tax, shipping, and eligibility formulas written once and shared across pages.' },
        { title: 'Testable Code Units', description: 'Small functions with clear inputs and `return` outputs are easy to verify automatically.' },
      ],
      commonMistakes: [
        {
          title: 'Printing Inside a Function Instead of Returning',
          errorType: 'TypeError',
          incorrectCode: `def add(a, b):\n    print(a + b)\n\nx = add(2, 3)\nprint(x + 10)  # x is None!`,
          whyIncorrect: 'Without `return`, `add(2, 3)` returns `None`, so `None + 10` crashes.',
          correctedCode: `def add(a, b):\n    return a + b\n\nx = add(2, 3)\nprint(x + 10)`,
          explanation: 'Use `return` whenever the caller needs the computed result.',
        },
        {
          title: 'Forgetting Parentheses When Calling a Function',
          errorType: 'Logic Bug',
          incorrectCode: `def hi(): return "Hello"\nprint(hi)  # prints <function hi ...>`,
          whyIncorrect: 'Referencing `hi` without `()` refers to the function object itself rather than calling it.',
          correctedCode: `def hi(): return "Hello"\nprint(hi())`,
          explanation: 'Always add `()` to invoke a function.',
        },
      ],
      bestPractices: [
        'Give functions verb-based `snake_case` names (`calculate_tax`, `is_valid_email`).',
        'Keep each function focused on one responsibility.',
        'Avoid modifying global variables inside functions; pass inputs in and `return` outputs out.',
      ],
      subtopics: [
        {
          title: '1. Parameters, Positional & Keyword Arguments',
          explanation: 'Parameters are names in `def`; arguments are values passed at call time positionally or explicitly by keyword (`name="Asha"`).',
          syntax: 'def greet(name, city): ... | greet(city="Pune", name="Asha")',
          code: `def badge(name, level):\n    return f"{name} -> {level}"\n\nprint(badge("Asha", "Beginner"))\nprint(badge(level="Intermediate", name="Dev"))`,
          expectedOutput: `Asha -> Beginner\nDev -> Intermediate`,
          whenToUse: 'Use keyword arguments when a function takes several parameters so call sites stay crystal clear.',
        },
        {
          title: '2. Return Values & Default Arguments',
          explanation: '`return` exits a function and hands data back to the caller. Default parameters (`pct=10`) act as fallbacks when omitted.',
          syntax: 'def final_price(cost, tax=0.18): return cost * (1 + tax)',
          code: `def discount(price, pct=10):\n    return round(price * (1 - pct / 100), 2)\n\nprint("Default:", discount(200), "| Custom:", discount(200, 25))`,
          expectedOutput: `Default: 180.0 | Custom: 150.0`,
          whenToUse: 'Always prefer `return` over `print()` when results will be reused or tested.',
        },
        {
          title: '3. Local vs Global Scope',
          explanation: 'Variables created inside a function are local to that call frame and disappear once the function returns, preventing accidental interference.',
          syntax: 'global_x = 10; def f(): local_y = 5',
          code: `rate = 5\ndef compute(val):\n    bonus = 2\n    return val * rate + bonus\n\nprint(compute(10))`,
          expectedOutput: `52`,
          whenToUse: 'Keep state local and pass inputs/outputs explicitly via parameters and `return`.',
        },
        {
          title: '4. Lambda Functions & Recursion Preview',
          explanation: '`lambda` writes short one-line anonymous functions (`lambda x: x * x`), while recursion lets a function solve smaller versions of itself until a base case.',
          syntax: 'sq = lambda x: x * x\ndef countdown(n): ...',
          code: `nums = [4, 1, 3, 2]\nprint("Squared:", list(map(lambda x: x * x, nums)))\n\ndef fact(n):\n    return 1 if n <= 1 else n * fact(n - 1)\n\nprint("4! =", fact(4))`,
          expectedOutput: `Squared: [16, 1, 9, 4]\n4! = 24`,
          whenToUse: 'Use `lambda` for short `sorted(..., key=...)` rules; use recursion on trees/nested structures with a clear base case.',
        },
      ],
      tipsAndTricks: [
        'Default parameters must always follow required parameters (`def f(a, b=1):` is valid; `def f(a=1, b):` is a SyntaxError).',
      ],
      warningsAndLimitations: [
        'Never use a mutable literal like `items=[]` as a default argument — use `items=None` instead.',
      ],
      performanceNotes: [
        'Small single-purpose functions are easier for Python developers and pytest suites to verify reliably.',
      ],
      exercises: [
        {
          type: 'MCQ',
          difficulty: 'Easy',
          hint: 'Look at parameter order rules for defaults.',
          question: 'Which Python function signature is valid?',
          options: ['def f(a=1, b):', 'def f(a, b=1):', 'function f(a, b):', 'def f[a, b]:'],
          correctOptionIndex: 1,
          solution: 'def f(a, b=1):',
          explanation: 'Required parameters must precede parameters with default values.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          hint: 'Which keyword sends a computed value back to the caller?',
          question: 'Complete `double(n)` so `x = double(6)` equals `12`:',
          codeTemplate: `def double(n):\n    ____ n * 2`,
          solution: `return`,
          explanation: '`return` sends `n * 2` back to the caller.',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          hint: 'First call uses `y=2`; second overrides `y=3`.',
          question: 'What does this print?',
          codeSnippet: `def calc(x, y=2):\n    return x ** y\nprint(calc(3), calc(3, 3))`,
          solution: `9 27`,
          explanation: '`calc(3)` uses default `y=2` (`3**2=9`); `calc(3, 3)` computes `3**3=27`.',
        },
        {
          type: 'Write Code',
          difficulty: 'Medium',
          hint: 'Convert Celsius using `(c * 9 / 5) + 32` inside `return`.',
          question: 'Write `celsius_to_fahrenheit(c)` returning `(c * 9 / 5) + 32` and print it for `25`.',
          solution: `def celsius_to_fahrenheit(c):\n    return (c * 9 / 5) + 32\nprint(celsius_to_fahrenheit(25))`,
          explanation: 'Returns `77.0`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Define functions with `def name(params):` and send values back with `return`.',
          'Functions without `return` return `None`.',
          'Supports positional, keyword, and default arguments (`param=default`).',
          'Variables inside a function live in local scope.',
        ],
        keyDefinitions: [
          { term: 'Parameter vs Argument', definition: 'Parameter is the name in `def`; argument is the value passed when calling.' },
          { term: 'Local Scope', definition: 'Variables defined inside a function exist only during that call.' },
        ],
        keySyntax: ['def fn(a, b=0): return a + b', 'fn(b=5, a=2)', 'lambda x: x * 2'],
        mainConcepts: ['Parameters & arguments', 'return vs print', 'Default & keyword args', 'Scope', 'Lambda & recursion'],
      },
    },
    quiz: [
      {
        questionType: 'mcq',
        prompt: 'What does a Python function return if it has no `return` statement?',
        options: ['0', 'False', 'None', 'Empty string'],
        correctOptionIndex: 2,
        explanation: 'Functions without an explicit return statement implicitly return None.',
      },
      {
        questionType: 'output_prediction',
        prompt: 'What does `def f(x, y=10): return x + y; print(f(5))` print?',
        options: ['5', '10', '15', 'TypeError'],
        correctOptionIndex: 2,
        explanation: 'Since `y` defaults to `10`, `f(5)` returns `5 + 10 = 15`.',
      },
    ],
  },
  {
    slug: 'basic-problem-solving',
    moduleSlug: 'functions-basics',
    moduleTitle: 'Functions & Problem Solving',
    title: 'Basic Problem-Solving',
    topicCategory: 'problem_solving',
    orderIndex: 20,
    durationMinutes: 22,
    xpReward: 40,
    explanation:
      'Programming problem-solving combines variables, conditionals, loops, collections, and functions into a repeatable 4-step workflow: understand inputs/outputs, plan edge cases, write clean modular code, and test against real inputs.',
    realLifeExample:
      'Building a student grade report or checkout calculator: break the big goal into small steps—validate empty lists first, aggregate totals with a loop, then format a clean summary.',
    codeExample: `def analyze_scores(scores):\n    if not scores:\n        return {"count": 0, "avg": 0, "highest": None}\n    return {\n        "count": len(scores),\n        "avg": round(sum(scores) / len(scores), 2),\n        "highest": max(scores),\n    }\n\nprint(analyze_scores([78, 92, 85, 88]))`,
    expectedOutput: `{'count': 4, 'avg': 85.75, 'highest': 92}`,
    stepByStep: [
      'Guard edge cases first (`if not scores:` prevents dividing by 0).',
      'Combine `len()`, `sum()`, and `max()` inside one cohesive summary dictionary.',
    ],
    practicePrompt: 'Write `count_vowels(text)` that counts `a, e, i, o, u` (case-insensitive) and test it on `"CodeBloom"`.',
    practiceStarterCode: `def count_vowels(text):\n    # count vowels\n    pass\n\nprint(count_vowels("CodeBloom"))`,
    practiceSolution: `def count_vowels(text):\n    return sum(1 for ch in text.lower() if ch in "aeiou")\n\nprint(count_vowels("CodeBloom"))`,
    richContent: {
      learningObjectives: [
        'Break multi-step coding tasks down before writing Python: trace inputs, guard edge cases, build steps, test.',
        'Handle empty lists, duplicate values, and zero-division guards safely.',
        'Combine loops, sets, dictionaries, and functions to solve real problems cleanly.',
      ],
      whyImportant:
        'Real engineering is rarely about remembering one keyword—it is about breaking unfamiliar problems into reliable small functions.',
      detailedOverview: [
        'What is programming problem-solving? Knowing individual Python keywords (`if`, `for`, `list`, `def`) is like knowing how a hammer and saw work; problem-solving is designing the blueprint to build a chair out of them.',
        'Why do beginners freeze on blank editors? Jumping straight to code before understanding the exact input types, expected output format, and edge cases leads to tangled logic. A simple 4-step habit solves this: 1) Restate the problem & trace an example by hand, 2) Identify edge cases (empty list, negative numbers, ties), 3) Write small helper steps, 4) Test with normal AND edge inputs.',
        'How do core Python tools fit together? Loops scan items, conditionals filter or branch, dictionaries count or group, lists collect results, and functions wrap the solution cleanly.',
        'When are you ready for Intermediate Python? Once you can break down a problem like "find the second largest number", "count word frequencies", or "group students by pass/fail" into clean Python functions without guessing, you have mastered Beginner Python!',
      ],
      syntaxGuide: {
        syntax: `def solve(data):\n    # 1. Edge-case guard\n    if not data:\n        return default_value\n    # 2. Core loop / aggregation\n    # 3. Return structured result`,
        structureNotes:
          'Guarding empty or invalid inputs at the top of a function keeps the main algorithm simple and bug-free.',
        breakdown: [
          { token: 'if not data:', meaning: 'Early guard handling empty lists, strings, or `None`.' },
          { token: 'assert solve(...) == ...', meaning: 'Quick self-checks verifying your function works on multiple cases.' },
        ],
        variations: [
          'Two-pointer / frequency-dict / accumulator patterns cover most beginner & intermediate interview tasks.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Finding the Second Largest Unique Number',
          levelLabel: 'Basic Understanding',
          code: `def second_largest(nums):\n    unique = sorted(set(nums))\n    if len(unique) < 2:\n        return None\n    return unique[-2]\n\nprint(second_largest([10, 40, 40, 25]))\nprint(second_largest([5, 5]))`,
          expectedOutput: `25\nNone`,
          lineByLine: [
            '`set(nums)` removes duplicate `40` so `[10, 25, 40]` gives `25` rather than `40`.',
            '`len(unique) < 2` guards against `[5, 5]` crashing on `unique[-2]`.',
          ],
        },
        {
          title: 'Example 2: Grouping Words by First Letter',
          levelLabel: 'Practical Application',
          code: `def group_by_initial(words):\n    groups = {}\n    for w in words:\n        key = w[0].upper()\n        groups.setdefault(key, []).append(w)\n    return groups\n\nprint(group_by_initial(["apple", "apricot", "banana", "blueberry"]))`,
          expectedOutput: `{'A': ['apple', 'apricot'], 'B': ['banana', 'blueberry']}`,
          lineByLine: [
            'Combines `for` loop, string indexing/casing, dictionary, and `.setdefault()`.',
            'Automatically creates a new list the first time an initial letter appears.',
          ],
        },
        {
          title: 'Example 3: Mini Shopping Cart Checkout Engine',
          levelLabel: 'Real-World Scenario',
          code: `def checkout(cart, tax_rate=0.05):\n    if not cart:\n        return 0.0\n    subtotal = sum(item["price"] * item["qty"] for item in cart)\n    discount = subtotal * 0.10 if subtotal >= 500 else 0\n    after_discount = subtotal - discount\n    return round(after_discount * (1 + tax_rate), 2)\n\nbag = [{"name": "Book", "price": 300, "qty": 2}, {"name": "Pen", "price": 20, "qty": 5}]\nprint("Final total:", checkout(bag))`,
          expectedOutput: `Final total: 661.5`,
          lineByLine: [
            'Handles empty cart edge case cleanly.',
            'Computes `subtotal = 600 + 100 = 700`, applies 10% discount (`630`), then adds 5% tax (`661.5`).',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'E-Commerce Pricing Pipelines', description: 'Combining loops, discounts, tax, and rounding.' },
        { title: 'Data Summaries & Leaderboards', description: 'Grouping, deduplicating, and ranking student records.' },
      ],
      commonMistakes: [
        {
          title: 'Not Testing Empty or Single-Item Inputs',
          errorType: 'ZeroDivisionError',
          incorrectCode: `def avg(nums):\n    return sum(nums) / len(nums)\nprint(avg([]))`,
          whyIncorrect: 'Empty list `[]` has length `0`, crashing with `ZeroDivisionError`.',
          correctedCode: `def avg(nums):\n    return sum(nums) / len(nums) if nums else 0\nprint(avg([]))`,
          explanation: 'Always check `if not nums:` before dividing or indexing.',
        },
      ],
      bestPractices: [
        'Trace your logic on paper with 2–3 small inputs before writing code.',
        'Verify your solution against an empty input, a 1-item input, and duplicate values.',
        'Add quick `assert` checks under your function to catch regressions immediately.',
      ],
      tipsAndTricks: [
        'Write `assert fn(sample) == expected` right below your function to test edge cases automatically in 1 second.',
      ],
      warningsAndLimitations: [
        'Never assume input lists are non-empty or already deduplicated—guard early at the top of your helper.',
      ],
      exercises: [
        {
          type: 'Problem Solving',
          difficulty: 'Medium',
          question: 'Write `fizzbuzz_list(n)` returning a list from `1` to `n` where multiples of 3 are `"Fizz"`, 5 are `"Buzz"`, and both are `"FizzBuzz"`.',
          hint: 'Check `% 15 == 0` BEFORE `% 3` or `% 5`.',
          solution: `def fizzbuzz_list(n):\n    out = []\n    for i in range(1, n + 1):\n        if i % 15 == 0: out.append("FizzBuzz")\n        elif i % 3 == 0: out.append("Fizz")\n        elif i % 5 == 0: out.append("Buzz")\n        else: out.append(i)\n    return out\nprint(fizzbuzz_list(5))`,
          explanation: 'Check divisibility by both (`15`) before `3` or `5` individually.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which edge case is MOST important to guard first in a function returning the average of a list `nums`?',
          options: ['Negative numbers', 'Floating point numbers', 'An empty list `[]` (`len == 0`)', 'Odd numbers'],
          correctOptionIndex: 2,
          hint: 'Dividing by zero crashes immediately.',
          solution: 'An empty list `[]` (`len == 0`)',
          explanation: '`sum(nums) / len(nums)` raises `ZeroDivisionError` if `nums` is empty unless guarded first.',
        },
      ],
      summary: {
        revisionNotes: [
          'Always plan inputs, outputs, and edge cases before coding.',
          'Guard empty or invalid inputs cleanly at the start of functions.',
          'Verify normal, single-item, duplicate, and empty cases with `assert`.',
        ],
        keySyntax: ['if not data: return default', 'assert second_largest([10, 40, 25]) == 25'],
      },
    },
    quiz: [
      {
        prompt: 'Why should `analyze_scores([])` check `if not scores:` before dividing by `len(scores)`?',
        options: [
          'To avoid ZeroDivisionError on an empty list',
          'Because len() only works on strings',
          'Because sum() returns None',
          'To sort the list faster',
        ],
        correctOptionIndex: 0,
        explanation: 'Dividing by len([]) = 0 would raise ZeroDivisionError without an edge-case guard.',
      },
      {
        prompt: 'Which step helps verify edge cases like duplicates or empty inputs right after writing a helper function?',
        options: ['Deleting comments', 'Running assert checks on edge inputs', 'Renaming the file', 'Removing all spaces'],
        correctOptionIndex: 1,
        explanation: 'Small `assert` statements catch regressions on empty, duplicate, and boundary cases immediately.',
      },
    ],
  },
];
