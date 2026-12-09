import type { LessonSeed } from './lessonTypes.ts';

export const BEGINNER_EXTRA_LESSONS: LessonSeed[] = [
  {
    slug: 'first-python-program',
    moduleSlug: 'python-basics',
    moduleTitle: 'Python Basics',
    title: 'Your First Python Program',
    topicCategory: 'basics',
    orderIndex: 3,
    durationMinutes: 14,
    xpReward: 25,
    explanation:
      'Writing and running your very first Python program teaches how code goes from human-readable instructions inside a script to visible output on screen using print().',
    realLifeExample:
      'Think of your first program like testing a microphone on stage: saying "Hello, World!" confirms the computer hears your instructions and responds properly.',
    codeExample: `print("Hello, CodeBloom!")\nprint("Python Version:", 3)\nprint("2 + 3 =", 2 + 3)`,
    expectedOutput: `Hello, CodeBloom!\nPython Version: 3\n2 + 3 = 5`,
    stepByStep: [
      'Line 1 outputs the greeting string Hello, CodeBloom!.',
      'Line 2 passes a string and an integer separated by a comma to print().',
      'Line 3 evaluates 2 + 3 first and prints 2 + 3 = 5.',
    ],
    practicePrompt:
      'Write a program that prints your name on the first line, `"I am learning Python"` on the second line, and `10 * 5` on the third line.',
    practiceStarterCode: `print("My name is Coder")\n`,
    practiceSolution: `print("My name is Coder")\nprint("I am learning Python")\nprint(10 * 5)`,
    richContent: {
      learningObjectives: [
        'Write and execute your first Python program using `print()`.',
        'Pass multiple arguments and format output with `sep` and `end`.',
        'Recognize valid string quotes vs syntax errors when printing text.',
      ],
      whyImportant:
        '`print()` is the fastest window into what your program is doing—mastering it early helps you inspect variables, debug logic, and display clear results.',
      detailedOverview: [
        'What is this concept? Your first Python program is a minimal executable script—traditionally printing a greeting—that proves your coding environment works and introduces how Python reads and runs instructions sequentially.',
        'Why do we need it? Before building apps or solving algorithms, beginners need to understand the edit-run-inspect feedback loop: write a statement, run the interpreter, and observe the console output.',
        'Where is it used? Every tutorial, software diagnostic check, CLI tool startup message, and automated test begins by confirming basic output execution.',
        'How does it work internally? Python reads line 1, creates any string or numeric objects needed, invokes the built-in print() function to write characters to standard output (stdout) followed by a newline, and then moves to line 2.',
        'Important rules & when to use it: Text must be enclosed in matching single or double quotes. Function names like print are strictly lowercase. Opening parentheses must always have matching closing parentheses.',
      ],
      syntaxGuide: {
        syntax: `print("Text inside quotes")\nprint(expression)`,
        structureNotes:
          'Each statement sits on its own line. Python runs statements top to bottom.',
        breakdown: [
          { token: 'print', meaning: 'Built-in output function.' },
          { token: '()', meaning: 'Encloses the values sent to print.' },
          { token: '"..."', meaning: 'String literal delimiters around text.' },
        ],
        variations: [
          'print("A", "B", sep="-") prints A-B.',
          'print("Hello", end=" ") keeps the next print on the same line.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Classic Hello World',
          levelLabel: 'Basic Understanding',
          code: `print("Hello, World!")\nprint("Welcome to Python!")`,
          expectedOutput: `Hello, World!\nWelcome to Python!`,
          lineByLine: [
            'Prints Hello, World! and moves to a new line.',
            'Prints Welcome to Python! on the second line.',
          ],
        },
        {
          title: 'Example 2: Printing Calculations Alongside Labels',
          levelLabel: 'Practical Application',
          code: `print("Monthly allowance:", 500)\nprint("After saving 150:", 500 - 150)`,
          expectedOutput: `Monthly allowance: 500\nAfter saving 150: 350`,
          lineByLine: [
            'Combines descriptive text and an integer.',
            'Python computes 500 - 150 before printing 350.',
          ],
        },
        {
          title: 'Example 3: Formatting a Receipt Banner',
          levelLabel: 'Real-World Scenario',
          code: `print("=" * 20)\nprint("CODEBLOOM CAFE")\nprint("=" * 20)\nprint("Coffee:", 120, "INR")`,
          expectedOutput: `====================\nCODEBLOOM CAFE\n====================\nCoffee: 120 INR`,
          lineByLine: [
            '"=" * 20 repeats the character 20 times to create a divider.',
            'Prints title and itemized receipt line.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'CLI Status Banners', description: 'Tools display startup headers and progress summaries using print().' },
        { title: 'Quick Debugging', description: 'Inspecting intermediate values while testing a small script.' },
      ],
      commonMistakes: [
        {
          title: 'Missing Quotes Around Text',
          errorType: 'NameError / SyntaxError',
          incorrectCode: `print(Hello)`,
          whyIncorrect: 'Without quotes, Python thinks Hello is a variable name.',
          correctedCode: `print("Hello")`,
          explanation: 'Wrap literal text in single or double quotes.',
        },
        {
          title: 'Capitalizing Print',
          errorType: 'NameError',
          incorrectCode: `Print("Hello")`,
          whyIncorrect: 'Python is case-sensitive; Print is undefined.',
          correctedCode: `print("Hello")`,
          explanation: 'Always spell built-in print in lowercase.',
        },
      ],
      bestPractices: [
        'Use descriptive labels when printing numeric output.',
        'Keep one clear instruction per line.',
      ],
      tipsAndTricks: [
        'Use `sep=" | "` to align multiple values cleanly in terminal logs.',
        'Pass `end=" "` when you want multiple `print()` calls on the same line.',
      ],
      warningsAndLimitations: [
        'Avoid naming any variable `print` (e.g., `print = 5`), which shadows the built-in function.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `print("Hi", 2 + 4)` print?',
          codeSnippet: `print("Hi", 2 + 4)`,
          hint: 'Commas separate arguments with a single space.',
          solution: `Hi 6`,
          explanation: 'Commas insert a space and 2 + 4 evaluates to 6.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which parameter controls what `print()` prints at the very end of the line?',
          options: ['sep', 'end', 'tail', 'newline'],
          correctOptionIndex: 1,
          hint: 'Its default value is `"\\n"`.',
          solution: 'end',
          explanation: '`end` defaults to a newline `"\\n"` and can be overridden with `end=" "`.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          question: 'Complete the code to print `A-B-C`.',
          codeTemplate: `print("A", "B", "C", ____="-")`,
          hint: 'Think of the short word for separator.',
          solution: 'sep',
          explanation: '`sep="-"` joins multiple positional arguments using a hyphen.',
        },
      ],
      summary: {
        revisionNotes: [
          '`print()` displays text, numbers, and expressions separated by commas.',
          'Always wrap literal text in single or double quotes.',
          'Use `sep` to customize spacing between items and `end` to control line endings.',
        ],
        keySyntax: ['print("Hello")', 'print("A", "B", sep="-")', 'print("Loading...", end=" ")'],
      },
    },
    quiz: [
      {
        prompt: 'Which line correctly prints Hello in Python?',
        options: ['Print("Hello")', 'print("Hello")', 'echo "Hello"', 'print(Hello)'],
        correctOptionIndex: 1,
        explanation: 'print must be lowercase and text must be wrapped in quotes.',
      },
      {
        prompt: 'What does `print("A", "B", sep="-")` output?',
        options: ['A B', 'A-B', 'AB', 'SyntaxError'],
        correctOptionIndex: 1,
        explanation: 'sep="-" replaces the default space separator with a hyphen.',
      },
    ],
  },
  {
    slug: 'comments',
    moduleSlug: 'python-basics',
    moduleTitle: 'Python Basics',
    title: 'Comments in Python',
    topicCategory: 'basics',
    orderIndex: 5,
    durationMinutes: 12,
    xpReward: 25,
    explanation:
      'Comments are human-readable notes written inside Python code using # (or triple-quoted docstrings for functions/modules). Python completely ignores # comments at runtime.',
    realLifeExample:
      'Comments are like sticky notes on pages of a textbook explaining WHY a formula was chosen without changing the formula itself.',
    codeExample: `# Calculate total bill with 5% tax\nsubtotal = 200\ntax = subtotal * 0.05  # 5% GST\nprint("Total:", subtotal + tax)`,
    expectedOutput: `Total: 210.0`,
    stepByStep: [
      'Line 1 is a full-line comment skipped by Python.',
      'Line 3 uses an inline comment after two spaces.',
      'Line 4 prints the computed total 210.0.',
    ],
    practicePrompt:
      'Add a `#` comment explaining the calculation and compute the perimeter `2 * (width + height)` for `width = 8`, `height = 5`.',
    practiceStarterCode: `width = 8\nheight = 5\nperimeter = 2 * (width + height)\nprint(perimeter)\n`,
    practiceSolution: `# Compute rectangle perimeter\nwidth = 8\nheight = 5\nperimeter = 2 * (width + height)\nprint(perimeter)`,
    richContent: {
      learningObjectives: [
        'Write single-line and inline `#` comments using PEP 8 spacing.',
        'Distinguish `#` inside strings from real Python comments.',
        'Recognize multiline docstrings `"""..."""` used to document functions and modules.',
      ],
      whyImportant:
        'Clean comments make your code easy for teammates—and your future self months later—to understand without guessing why rules exist.',
      detailedOverview: [
        'What are comments? Comments are annotations inside source code written for programmers, future maintainers, and teammates. The Python interpreter skips `#` comments when running code.',
        'Why do we need comments? Code shows HOW a computer performs a task, whereas good comments explain WHY a rule, formula, or workaround exists.',
        'Where are they used? In production codebases, algorithm explanations, TODO notes, API docstrings, and temporarily disabling lines while debugging.',
        'How does Python handle them internally? During lexical analysis (tokenizing), whenever Python sees an unquoted `#`, it discards every character from `#` until the end of that line.',
        'Rules & when to use: Place `#` at the start of a line for block notes or after two spaces for short inline notes. Avoid stating the obvious (`x = 5  # set x to 5`); explain business intent instead.',
      ],
      syntaxGuide: {
        syntax: `# Full-line comment\nx = 10  # Inline comment\n"""Multiline docstring note"""`,
        structureNotes: 'Single-line comments always start with `#` outside quotes.',
        breakdown: [
          { token: '#', meaning: 'Starts a comment until the end of the line.' },
          { token: '"""..."""', meaning: 'Multiline string often used as a docstring inside modules or functions.' },
        ],
        variations: ['Hashes inside strings (`"Room #4"`) are NOT comments—they are ordinary text.'],
      },
      examples: [
        {
          title: 'Example 1: Basic Single-Line and Inline Comments',
          levelLabel: 'Basic Understanding',
          code: `# Store student score\nscore = 88  # Out of 100\nprint("Score:", score)`,
          expectedOutput: `Score: 88`,
          lineByLine: [
            '# Store student score is ignored.',
            'Inline # Out of 100 clarifies the scale without affecting score = 88.',
          ],
        },
        {
          title: 'Example 2: Hash Inside a String Is Not a Comment',
          levelLabel: 'Practical Application',
          code: `tag = "#PythonBeginner"\nprint(tag)  # Prints the hashtag normally`,
          expectedOutput: `#PythonBeginner`,
          lineByLine: [
            'Because # is inside quotes, Python keeps it as part of the string.',
            'The trailing # outside quotes is ignored.',
          ],
        },
        {
          title: 'Example 3: Using Docstrings to Document a Function',
          levelLabel: 'Real-World Scenario',
          code: `def circle_area(radius):\n    """Return the area of a circle given its radius."""\n    pi = 3.14159  # Approximate constant\n    return pi * radius * radius\n\nprint(round(circle_area(5), 2))`,
          expectedOutput: `78.54`,
          lineByLine: [
            'Triple-quoted string right under `def` serves as the function docstring.',
            'Inline `#` comment uses two spaces before `#`.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Documenting Business Rules', description: 'Explaining discount thresholds or tax rates in e-commerce code.' },
        { title: 'Debugging Toggle', description: 'Commenting out a line temporarily to isolate bugs.' },
      ],
      commonMistakes: [
        {
          title: 'Forgetting # Before Plain Notes',
          errorType: 'SyntaxError',
          incorrectCode: `Calculate area\narea = 5 * 5`,
          whyIncorrect: 'Plain English without # is treated as invalid Python syntax.',
          correctedCode: `# Calculate area\narea = 5 * 5`,
          explanation: 'Prefix explanatory notes with #.',
        },
      ],
      bestPractices: [
        'Comment WHY something happens, not what `x += 1` literally means.',
        'Keep comments updated when you change code.',
      ],
      tipsAndTricks: [
        'PEP 8 recommends at least two spaces before an inline comment: `x = 5  # count`.',
        'Tools and IDEs display a function docstring automatically when you hover over a function name.',
      ],
      warningsAndLimitations: [
        'Outdated comments that contradict the code are worse than no comments at all.',
      ],
      exercises: [
        {
          type: 'Find Error',
          difficulty: 'Easy',
          question: 'Why does `print("Code") // note` fail in Python?',
          hint: 'Python uses a different symbol from C++/Java.',
          solution: `Python uses # for comments, not // (which is integer floor division).`,
          explanation: 'Use `# note` instead of `// note`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'What does Python output for `print("Room #7")  # lobby`?',
          options: ['Nothing', 'Room', 'Room #7', 'SyntaxError'],
          correctOptionIndex: 2,
          hint: 'Check whether the first `#` is inside quotes.',
          solution: 'Room #7',
          explanation: 'The first `#` is inside quotes so it prints literally; the second `#` starts the ignored comment.',
        },
      ],
      summary: {
        revisionNotes: [
          'Single-line and inline comments start with `#` outside strings.',
          'Python ignores `#` comments at execution time.',
          'Triple-quoted strings `"""..."""` inside definitions act as docstrings.',
        ],
        keySyntax: ['# full line comment', 'x = 10  # inline note', '"""Docstring"""'],
      },
    },
    quiz: [
      {
        prompt: 'Which symbol starts a single-line comment in Python?',
        options: ['//', '/*', '#', '--'],
        correctOptionIndex: 2,
        explanation: 'Python uses the hash symbol `#` for comments.',
      },
      {
        prompt: 'What does `print("#1 Coder")` output?',
        options: ['Nothing', '#1 Coder', 'Coder', 'SyntaxError'],
        correctOptionIndex: 1,
        explanation: '# inside quotes is literal text, not a comment.',
      },
    ],
  },
  {
    slug: 'nested-conditions',
    moduleSlug: 'control-flow',
    moduleTitle: 'Control Flow',
    title: 'Nested Conditions',
    topicCategory: 'control_flow',
    orderIndex: 13,
    durationMinutes: 16,
    xpReward: 35,
    explanation:
      'Nested conditions place an if/elif/else block inside another if or else branch so your program can check multi-step decisions where the second question only matters if the first passes.',
    realLifeExample:
      'Entering an exam hall: first check if you have your ID card; ONLY if yes, then check whether your seat number matches the room.',
    codeExample: `has_ticket = True\nage = 15\nif has_ticket:\n    if age >= 12:\n        print("Entry granted to Youth Zone")\n    else:\n        print("Needs guardian supervision")\nelse:\n    print("Please buy a ticket first")`,
    expectedOutput: `Entry granted to Youth Zone`,
    stepByStep: [
      'Outer `if has_ticket:` evaluates to True.',
      'Execution enters the indented block and tests `age >= 12`.',
      '15 >= 12 is True, so it prints Entry granted to Youth Zone.',
    ],
    practicePrompt:
      'Check `is_member = True` and `cart_total = 1200`. If member, check if `cart_total >= 1000` to print `"20% VIP discount"`, else `"10% member discount"`. If not a member, print `"Standard pricing"`.',
    practiceStarterCode: `is_member = True\ncart_total = 1200\n`,
    practiceSolution: `is_member = True\ncart_total = 1200\nif is_member:\n    if cart_total >= 1000:\n        print("20% VIP discount")\n    else:\n        print("10% member discount")\nelse:\n    print("Standard pricing")`,
    richContent: {
      learningObjectives: [
        'Write multi-stage decisions by placing an `if/else` block inside another `if` block.',
        'Trace how Python indentation binds each inner `else` to its matching `if`.',
        'Choose cleanly between nested `if` statements and combined `and` conditions.',
      ],
      whyImportant:
        'Real-world workflows depend on dependent checks—such as checking stock availability before applying a coupon code.',
      detailedOverview: [
        'What are nested conditions? Putting an entire `if/elif/else` decision structure inside the indented body of an outer `if`, `elif`, or `else` block.',
        'Why do we need them? Real-world decisions often form decision trees: step 2 only makes sense when step 1 is already True (e.g., validating a user exists before checking their password).',
        'Where are they used? Login checks, bank withdrawal verification (sufficient balance + PIN match), game level unlocks, and form validation.',
        'How does Python execute them? Python uses indentation levels (4 spaces per level) to tell which inner `else` belongs to which `if`.',
        'Rules & best practices: Keep nesting shallow (at most 2–3 levels). When conditions are independent, prefer `and` or early returns to keep code readable.',
      ],
      syntaxGuide: {
        syntax: `if condition_1:\n    if condition_2:\n        print("Both True")\n    else:\n        print("Only 1 True")\nelse:\n    print("1 False")`,
        structureNotes: 'Each nested block must be indented consistently by 4 spaces deeper than its parent.',
        breakdown: [
          { token: 'Outer if', meaning: 'Primary gate tested first.' },
          { token: 'Inner if/else', meaning: 'Tested only when outer condition holds.' },
        ],
        variations: ['Many 2-level checks can be flattened with `if cond1 and cond2:`.'],
      },
      examples: [
        {
          title: 'Example 1: ATM PIN & Balance Check',
          levelLabel: 'Basic Understanding',
          code: `pin_ok = True\nbalance = 500\nif pin_ok:\n    if balance >= 300:\n        print("Withdrawal approved")\n    else:\n        print("Insufficient funds")\nelse:\n    print("Wrong PIN")`,
          expectedOutput: `Withdrawal approved`,
          lineByLine: [
            'First checks PIN validity.',
            'Only checks balance after PIN is verified.',
          ],
        },
        {
          title: 'Example 2: Grade Classification with Attendance Gate',
          levelLabel: 'Practical Application',
          code: `attendance = 82\nmarks = 91\nif attendance >= 75:\n    if marks >= 90:\n        print("Distinction")\n    else:\n        print("Pass")\nelse:\n    print("Detained due to low attendance")`,
          expectedOutput: `Distinction`,
          lineByLine: [
            'Attendance >= 75 unlocks grade evaluation.',
            'Marks >= 90 yields Distinction.',
          ],
        },
        {
          title: 'Example 3: Flattening Deep Nesting with Guard Clauses',
          levelLabel: 'Real-World Scenario',
          code: `in_stock = True\nhas_coupon = True\nif in_stock:\n    if has_coupon:\n        print("Order placed with 15% off!")\n    else:\n        print("Order placed at full price.")\nelse:\n    print("Item currently sold out.")`,
          expectedOutput: `Order placed with 15% off!`,
          lineByLine: [
            'Outer branch handles out-of-stock cleanly.',
            'Inner branch handles coupon pricing only when stock is available.',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'Authentication Flows', description: 'Check account active status before checking role permissions.' },
        { title: 'E-commerce Checkout', description: 'Verify shipping region before calculating express delivery.' },
      ],
      commonMistakes: [
        {
          title: 'Wrong Indentation Alignment',
          errorType: 'Logic Error / IndentationError',
          incorrectCode: `x = 10\nif x > 0:\n    if x > 20:\n        print("Big")\nelse:\n    print("Non-positive")`,
          whyIncorrect: 'In this example `else` pairs with outer `if`, which works, whereas mis-indenting `else` by 2 spaces triggers IndentationError.',
          correctedCode: `x = 10\nif x > 0:\n    if x > 20:\n        print("Big")\n    else:\n        print("Between 1 and 20")`,
          explanation: 'Align every `else` exactly with its matching `if`.',
        },
      ],
      bestPractices: [
        'Use `and` when you do not need a separate message for why the outer check failed.',
        'Limit nesting depth to keep logic crystal clear.',
      ],
      tipsAndTricks: [
        'Keeping nesting to 2 levels max makes your logic easier to read and debug.',
      ],
      warningsAndLimitations: [
        'Never mix tabs and spaces in nested blocks—always indent consistently with 4 spaces.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What prints when `a = 5` and `b = 2`?',
          codeSnippet: `a, b = 5, 2\nif a > 3:\n    if b > 5:\n        print("X")\n    else:\n        print("Y")`,
          hint: 'Outer `a > 3` is True; now evaluate `b > 5`.',
          solution: `Y`,
          explanation: 'Outer condition 5 > 3 is True; inner 2 > 5 is False so inner else prints Y.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'How does Python know which `if` an `else` belongs to in nested conditions?',
          options: ['Curly braces `{}`', 'The indentation level', 'Semicolons `;`', 'Alphabetical order'],
          correctOptionIndex: 1,
          hint: 'Python uses whitespace rather than braces.',
          solution: 'The indentation level',
          explanation: 'Python pairs each `else` with the `if`/`elif` sharing its exact column indentation.',
        },
      ],
      summary: {
        revisionNotes: [
          'Nested conditions check dependent rules inside an outer `if` branch.',
          'Each inner level adds 4 spaces of indentation.',
          'Flatten independent checks using `and` when separate failure messages are unnecessary.',
        ],
        keySyntax: ['if outer:\n    if inner:\n        ...\n    else:\n        ...'],
      },
    },
    quiz: [
      {
        prompt: 'When does an inner `if` statement execute?',
        options: ['Always before the outer if', 'Only if the outer condition passes', 'Only if the outer fails', 'At the same time randomly'],
        correctOptionIndex: 1,
        explanation: 'Control enters the indented inner block only when the outer condition is True.',
      },
      {
        prompt: 'What happens if an inner `else` is indented inconsistently with its matching `if`?',
        options: ['It auto-fixes at runtime', 'IndentationError', 'It prints None', 'It runs both branches'],
        correctOptionIndex: 1,
        explanation: 'Mismatched indentation raises IndentationError before execution.',
      },
    ],
  },
  {
    slug: 'function-arguments-return',
    moduleSlug: 'functions-basics',
    moduleTitle: 'Functions & Problem Solving',
    title: 'Function Arguments & Return Values',
    topicCategory: 'functions',
    orderIndex: 22,
    durationMinutes: 18,
    xpReward: 40,
    explanation:
      'Parameters accept input data into a function, arguments supply the values when calling it, and `return` sends a computed result back to the caller so it can be stored or reused.',
    realLifeExample:
      'A coffee vending machine takes inputs (drink choice, sugar level) and returns a finished cup (`return`) instead of just shouting the recipe on a screen (`print`).',
    codeExample: `def discounted_price(price, discount_pct=10):\n    final_amt = price - (price * discount_pct / 100)\n    return final_amt\n\nbill = discounted_price(500, 20)\nprint("Payable:", bill)\nprint("Default discount:", discounted_price(500))`,
    expectedOutput: `Payable: 400.0\nDefault discount: 450.0`,
    stepByStep: [
      'price and discount_pct are parameters; discount_pct defaults to 10.',
      'return final_amt hands the result back to the caller and ends the function.',
      'bill captures 400.0 for further use.',
    ],
    practicePrompt:
      'Write a function `calculate_bmi(weight, height)` that returns `round(weight / (height ** 2), 2)`. Call it with `weight=65, height=1.7` and print the returned value.',
    practiceStarterCode: `def calculate_bmi(weight, height):\n    # return BMI\n`,
    practiceSolution: `def calculate_bmi(weight, height):\n    return round(weight / (height ** 2), 2)\n\nprint(calculate_bmi(65, 1.7))`,
    richContent: {
      learningObjectives: [
        'Pass positional, keyword, and default arguments cleanly to functions.',
        'Return single or multiple values from functions instead of only printing.',
        'Avoid Python’s mutable default argument trap using `None`.',
      ],
      whyImportant:
        'Clean arguments and return values turn isolated scripts into reusable building blocks that can be tested and composed.',
      detailedOverview: [
        'What are arguments and return values? Arguments are the concrete values passed into a function call (`add(3, 5)`), while `return` passes a value back out of the function into the surrounding program.',
        'Why do we need `return` instead of only `print()`? `print()` merely displays text on screen—you cannot multiply or save printed text into a variable. `return` produces reusable data.',
        'Where are they used? Every calculation helper, API response builder, sorting key, and validation function returns values.',
        'How does Python handle them? Python supports positional arguments, keyword arguments (`price=500, discount_pct=15`), and default parameter values. When `return` executes, Python exits the function immediately.',
        'Rules to remember: Parameters with default values must always come AFTER parameters without defaults. A function without `return` implicitly returns `None`.',
      ],
      syntaxGuide: {
        syntax: `def func_name(required_param, default_param=10):\n    result = required_param + default_param\n    return result`,
        structureNotes: 'Use keyword arguments for clarity when calling functions with multiple parameters.',
        breakdown: [
          { token: 'required_param', meaning: 'Must be provided by caller.' },
          { token: 'default_param=10', meaning: 'Optional; defaults to 10 if omitted.' },
          { token: 'return', meaning: 'Exits function and hands back result.' },
        ],
        variations: ['Functions can return multiple values as a tuple: `return min_val, max_val`.'],
      },
      examples: [
        {
          title: 'Example 1: Positional vs Keyword Arguments',
          levelLabel: 'Basic Understanding',
          code: `def greet(name, role="Student"):\n    return f"Hello {name} ({role})"\n\nprint(greet("Aarav"))\nprint(greet(role="Mentor", name="Priya"))`,
          expectedOutput: `Hello Aarav (Student)\nHello Priya (Mentor)`,
          lineByLine: [
            'First call uses the default role="Student".',
            'Second call uses keyword arguments in any order.',
          ],
        },
        {
          title: 'Example 2: Returning Multiple Values',
          levelLabel: 'Practical Application',
          code: `def min_max(nums):\n    return min(nums), max(nums)\n\nlow, high = min_max([12, 4, 29, 8])\nprint(f"Min={low}, Max={high}")`,
          expectedOutput: `Min=4, Max=29`,
          lineByLine: [
            'Returning two comma-separated values packs them into a tuple.',
            'Unpacking assigns them cleanly to low and high.',
          ],
        },
        {
          title: 'Example 3: Avoiding Mutable Default Trap Safely',
          levelLabel: 'Real-World Scenario',
          code: `def add_tag(tag, tags=None):\n    if tags is None:\n        tags = []\n    tags.append(tag)\n    return tags\n\nprint(add_tag("python"))\nprint(add_tag("beginner"))`,
          expectedOutput: `['python']\n['beginner']`,
          lineByLine: [
            'Using `tags=None` creates a fresh list on every call instead of sharing one list across calls.',
            'Each call returns an independent list.',
          ],
        },
      ],
      subtopics: [
        {
          title: 'Positional Arguments',
          explanation: 'Matched strictly by parameter order left to right.',
          syntax: 'power(2, 3)',
          code: `def power(base, exp):\n    return base ** exp\n\nprint(power(2, 3))`,
          expectedOutput: '8',
          whenToUse: 'Use for 1–3 obvious ordered parameters.',
        },
        {
          title: 'Keyword & Default Arguments',
          explanation: 'Passed by `name=value`, allowing custom order and optional fallback values.',
          syntax: 'def greet(name, role="Learner"):',
          code: `def greet(name, role="Learner"):\n    return f"{name}: {role}"\n\nprint(greet(role="Mentor", name="Kiran"))`,
          expectedOutput: 'Kiran: Mentor',
          whenToUse: 'Use for optional settings or multi-parameter clarity.',
        },
        {
          title: 'Multiple Return Values',
          explanation: 'Returning comma-separated expressions packs a tuple you can unpack immediately.',
          syntax: 'return low, high',
          code: `def stats(nums):\n    return sum(nums), len(nums)\n\ntotal, count = stats([10, 20, 30])\nprint(total, count)`,
          expectedOutput: '60 3',
          whenToUse: 'Use when returning 2–3 closely related computed values.',
        },
      ],
      realWorldApplications: [
        { title: 'Reusable Calculators', description: 'Return tax, shipping, and discount totals cleanly.' },
        { title: 'Form Validators', description: 'Return True/False along with error messages.' },
      ],
      commonMistakes: [
        {
          title: 'Printing Instead of Returning',
          errorType: 'TypeError',
          incorrectCode: `def double(x):\n    print(x * 2)\n\ntotal = double(5) + 1`,
          whyIncorrect: 'double(5) prints 10 and returns None; None + 1 raises TypeError.',
          correctedCode: `def double(x):\n    return x * 2\n\ntotal = double(5) + 1\nprint(total)`,
          explanation: 'Use return whenever the caller needs the computed value.',
        },
      ],
      bestPractices: [
        'Use default values only with immutable defaults (`None`, `0`, `""`), not `[]`.',
        'Use descriptive parameter names so keyword calls read like English.',
      ],
      tipsAndTricks: [
        'Any code placed AFTER a `return` statement inside the same branch will never run.',
      ],
      warningsAndLimitations: [
        'Writing `def fn(items=[]):` reuses the exact same list across every call—always use `items=None` instead.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `def f(x): return x + 1` evaluate to for `f(4) * 2`?',
          hint: 'Compute `f(4)` first, then multiply by 2.',
          solution: `10`,
          explanation: 'f(4) returns 5; 5 * 2 equals 10.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Medium',
          question: 'Complete the safe default parameter for `items` so each call gets a new list.',
          codeTemplate: `def add_item(val, items=____):\n    if items is None:\n        items = []\n    items.append(val)\n    return items`,
          hint: 'Use Python’s empty value placeholder.',
          solution: 'None',
          explanation: 'Using `items=None` avoids sharing one mutable list across calls.',
        },
      ],
      summary: {
        revisionNotes: [
          'Parameters receive values; `return` sends results back to the caller.',
          'Positional arguments come before keyword arguments in calls.',
          'Functions without `return` automatically return `None`.',
        ],
        keySyntax: ['def fn(a, b=10): return a + b', 'low, high = min_max(data)'],
      },
    },
    quiz: [
      {
        prompt: 'What does a Python function return if it has no `return` statement?',
        options: ['0', 'False', 'None', 'SyntaxError'],
        correctOptionIndex: 2,
        explanation: 'Every Python function implicitly returns `None` when reaching the end without `return`.',
      },
      {
        prompt: 'Why should `def add(item, bucket=[])` be avoided?',
        options: ['SyntaxError', 'The list is created once and shared across calls', 'Lists cannot be passed to functions', 'It is slower than print'],
        correctOptionIndex: 1,
        explanation: 'Default argument objects are evaluated once at function definition time, causing shared mutations across calls.',
      },
    ],
  },
  {
    slug: 'basic-exception-handling',
    moduleSlug: 'functions-basics',
    moduleTitle: 'Functions & Problem Solving',
    title: 'Basic Exception Handling (try / except)',
    topicCategory: 'basics',
    orderIndex: 23,
    durationMinutes: 16,
    xpReward: 40,
    explanation:
      'Basic exception handling uses `try` and `except` blocks so your Python program can catch common runtime errors (like converting `"abc"` to an integer or dividing by zero) cleanly instead of crashing.',
    realLifeExample:
      'Think of `try / except` like an airbag in a car: when an unexpected crash happens (`ZeroDivisionError` or `ValueError`), your program recovers safely instead of halting completely.',
    codeExample: `try:\n    num = int("25")\n    print(100 / num)\nexcept ZeroDivisionError:\n    print("Cannot divide by zero!")\nexcept ValueError:\n    print("Please enter a valid number!")`,
    expectedOutput: `4.0`,
    stepByStep: [
      'Code inside `try:` runs first.',
      'If no exception occurs, `except` blocks are skipped.',
      'If ValueError or ZeroDivisionError occurs, matching `except` runs safely.',
    ],
    practicePrompt:
      'Write a `try / except ZeroDivisionError:` block that divides `10` by `divisor = 0` and prints `"Division by zero blocked"` instead of crashing.',
    practiceStarterCode: `divisor = 0\n`,
    practiceSolution: `divisor = 0\ntry:\n    print(10 / divisor)\nexcept ZeroDivisionError:\n    print("Division by zero blocked")`,
    richContent: {
      learningObjectives: [
        'Prevent program crashes from invalid input or zero division using `try / except`.',
        'Handle specific exception types like `ValueError`, `ZeroDivisionError`, and `TypeError`.',
        'Use `else` and `finally` clauses for success paths and cleanup actions.',
      ],
      whyImportant:
        'Programs rarely run in a perfect lab—graceful error handling stops one bad input from crashing your whole script.',
      detailedOverview: [
        'What is exception handling? A mechanism to intercept runtime errors ("exceptions") with `try` and `except` so your script handles unexpected input gracefully.',
        'Why do we need it? Beginners frequently ask users for numbers (`int(input())`) or divide values dynamically. One bad input crashes the whole script unless handled.',
        'Where is it used? Input validation, reading files, dividing metrics when totals might be 0, and parsing external API responses.',
        'How does Python execute it? Python runs statements in `try:`. The moment an error raises, Python jumps out of `try` and scans `except` clauses from top to bottom for a matching exception type.',
        'Rules to remember: Catch specific exceptions (`ValueError`, `ZeroDivisionError`) rather than bare `except:`, which can hide real bugs.',
      ],
      syntaxGuide: {
        syntax: `try:\n    # risky code\nexcept ValueError:\n    # recovery code`,
        structureNotes: 'Always catch the narrowest exception type expected.',
        breakdown: [
          { token: 'try:', meaning: 'Guards statements that may fail.' },
          { token: 'except ErrorType:', meaning: 'Runs only if ErrorType is raised inside try.' },
        ],
        variations: ['Add `finally:` at the end for cleanup code that always runs.'],
      },
      examples: [
        {
          title: 'Example 1: Preventing Crash on Non-Numeric Input',
          levelLabel: 'Basic Understanding',
          code: `raw = "forty"\ntry:\n    age = int(raw)\n    print("Age:", age)\nexcept ValueError:\n    print("Invalid input: numbers only!")`,
          expectedOutput: `Invalid input: numbers only!`,
          lineByLine: [
            'int("forty") raises ValueError.',
            'except ValueError catches it and prints a friendly message.',
          ],
        },
        {
          title: 'Example 2: Safe Division Helper',
          levelLabel: 'Practical Application',
          code: `def safe_divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return 0\n\nprint(safe_divide(20, 4))\nprint(safe_divide(20, 0))`,
          expectedOutput: `5.0\n0`,
          lineByLine: [
            '20 / 4 returns 5.0 normally.',
            '20 / 0 catches ZeroDivisionError and returns 0.',
          ],
        },
        {
          title: 'Example 3: Using else and finally with try/except',
          levelLabel: 'Real-World Scenario',
          code: `try:\n    value = int("42")\nexcept ValueError:\n    print("Conversion failed")\nelse:\n    print("Parsed successfully:", value)\nfinally:\n    print("Done checking input")`,
          expectedOutput: `Parsed successfully: 42\nDone checking input`,
          lineByLine: [
            '`else` executes only when no exception occurred inside `try`.',
            '`finally` always runs whether an error happened or not.',
          ],
        },
      ],
      subtopics: [
        {
          title: 'ValueError',
          explanation: 'Raised when a value has the right type (e.g., string) but invalid content (`int("abc")`).',
          syntax: 'except ValueError:',
          code: `try:\n    n = int("abc")\nexcept ValueError:\n    print("Digits expected!")`,
          expectedOutput: 'Digits expected!',
          whenToUse: 'Catch when parsing user text into numbers or dates.',
        },
        {
          title: 'ZeroDivisionError',
          explanation: 'Raised when dividing by `0` or using `% 0`.',
          syntax: 'except ZeroDivisionError:',
          code: `try:\n    print(10 // 0)\nexcept ZeroDivisionError:\n    print("Denominator cannot be 0")`,
          expectedOutput: 'Denominator cannot be 0',
          whenToUse: 'Catch when denominator may be dynamic or zero.',
        },
      ],
      realWorldApplications: [
        { title: 'Safe User Input', description: 'Convert form or CLI inputs without crashing on typos.' },
      ],
      commonMistakes: [
        {
          title: 'Catching Everything with Bare except:',
          errorType: 'Anti-pattern',
          incorrectCode: `try:\n    print(x)\nexcept:\n    print("Oops")`,
          whyIncorrect: 'Bare `except:` swallows KeyboardInterrupt and hides unrelated typos like NameError.',
          correctedCode: `try:\n    int("abc")\nexcept ValueError:\n    print("Enter digits only")`,
          explanation: 'Always name the specific exception type you intend to handle.',
        },
      ],
      bestPractices: [
        'Keep the `try` block small—wrap only the lines that could fail.',
        'Always catch specific exceptions like `ValueError` or `ZeroDivisionError`.',
      ],
      tipsAndTricks: [
        'You can catch multiple expected errors in one line: `except (ValueError, ZeroDivisionError) as err:`.',
      ],
      warningsAndLimitations: [
        'Never use `except Exception: pass` to silently ignore errors without logging or handling them.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What prints when running `try: print(5 / 0) except ZeroDivisionError: print("Safe")`?',
          hint: '5 / 0 triggers ZeroDivisionError.',
          solution: `Safe`,
          explanation: 'ZeroDivisionError is caught and "Safe" is printed.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which block runs unconditionally whether an exception was raised or not?',
          options: ['try', 'except', 'else', 'finally'],
          correctOptionIndex: 3,
          hint: 'Think of closing resources at the very end.',
          solution: 'finally',
          explanation: '`finally:` runs every time—on success and after catching or raising an error.',
        },
      ],
      summary: {
        revisionNotes: [
          '`try:` runs risky code; `except ErrorType:` catches specific runtime failures.',
          '`else:` runs only if `try:` succeeded without raising an error.',
          '`finally:` runs every time for cleanup.',
        ],
        keySyntax: ['try:\n    ...\nexcept ValueError:\n    ...\nfinally:\n    ...'],
      },
    },
    quiz: [
      {
        prompt: 'Which exception is raised by `int("hello")`?',
        options: ['TypeError', 'ValueError', 'ZeroDivisionError', 'NameError'],
        correctOptionIndex: 1,
        explanation: 'Passing an unparseable string to int() raises ValueError.',
      },
      {
        prompt: 'Why should you avoid writing bare `except:`?',
        options: ['It causes SyntaxError', 'It hides unexpected bugs like NameError or KeyboardInterrupt', 'It runs slower than for loops', 'Python 3 removed except'],
        correctOptionIndex: 1,
        explanation: 'Catching specific exceptions avoids masking typos and system interrupts.',
      },
    ],
  },
  {
    slug: 'string-methods',
    moduleSlug: 'strings-lists',
    moduleTitle: 'Strings & Collections',
    title: 'String Methods in Python',
    topicCategory: 'strings',
    orderIndex: 26,
    durationMinutes: 16,
    xpReward: 35,
    explanation:
      'Python strings come with rich built-in methods such as `.strip()`, `.lower()`, `.upper()`, `.replace()`, `.split()`, and `.join()` that transform text without mutating the original immutable string.',
    realLifeExample:
      'Cleaning a user-entered email like `"  Vedanti@GMAIL.com "` with `.strip().lower()` turns messy input into consistent `"vedanti@gmail.com"`.',
    codeExample: `raw = "  Python Programming  "\nclean = raw.strip().lower().replace("programming", "basics")\nwords = clean.split()\nprint("Clean:", clean)\nprint("Words:", words)\nprint("Joined:", "-".join(words))`,
    expectedOutput: `Clean: python basics\nWords: ['python', 'basics']\nJoined: python-basics`,
    stepByStep: [
      'strip() removes leading and trailing spaces.',
      'lower() normalizes characters to lowercase; replace() swaps substrings.',
      'split() breaks text into a list of words; join() stitches a list back into text.',
    ],
    practicePrompt:
      'Take `raw = "  code,bloom,python  "`, remove surrounding spaces, replace commas with `" | "`, and print the title-cased result.',
    practiceStarterCode: `raw = "  code,bloom,python  "\n`,
    practiceSolution: `raw = "  code,bloom,python  "\nprint(raw.strip().replace(",", " | ").title())`,
    richContent: {
      detailedOverview: [
        'What are string methods? Built-in actions attached directly to every string (`str`) object that search, format, clean, split, or join text.',
        'Why do we need them? Real-world text arrives from forms, CSV files, and APIs with extra spaces, mixed uppercase/lowercase letters, and punctuation. String methods clean and structure text in one readable line.',
        'How do they work internally? Because Python strings are immutable, every string method creates and returns a brand-new string—the original string never changes unless you reassign it.',
        'Important rules: Always assign the result (`s = s.strip()`) if you want to keep the transformed string. Remember `.join()` is called on the separator (`", ".join(items)`), not on the list.',
      ],
      syntaxGuide: {
        syntax: `text.strip()\ntext.lower()\ntext.replace(old, new)\ntext.split(sep)\nsep.join(iterable)`,
        structureNotes: 'Chain methods left to right: `s.strip().lower()`.',
        breakdown: [
          { token: '.strip()', meaning: 'Removes leading/trailing whitespace or specified characters.' },
          { token: '.split(sep)', meaning: 'Splits string into a list of substrings.' },
          { token: 'sep.join(list)', meaning: 'Joins list of strings using sep between elements.' },
        ],
        variations: ['Use `.startswith("pre")` and `.endswith(".py")` for safe prefix/suffix checks.'],
      },
      examples: [
        {
          title: 'Example 1: Cleaning User Input',
          levelLabel: 'Basic Understanding',
          code: `email = "  Student@CodeBloom.DEV  "\nprint(email.strip().lower())`,
          expectedOutput: `student@codebloom.dev`,
          lineByLine: ['strip() removes outer spaces and lower() lowercases every letter.'],
        },
        {
          title: 'Example 2: Splitting CSV & Re-Joining',
          levelLabel: 'Practical Application',
          code: `row = "loops,lists,dicts"\ntags = row.split(",")\nprint("Count:", len(tags))\nprint(" | ".join(tags))`,
          expectedOutput: `Count: 3\nloops | lists | dicts`,
          lineByLine: ['split(",") produces a 3-element list; " | ".join(tags) joins them cleanly.'],
        },
        {
          title: 'Example 3: Searching & Checking Prefixes/Suffixes',
          levelLabel: 'Real-World Scenario',
          code: `filename = "lesson_01_basics.py"\nprint("Python file?", filename.endswith(".py"))\nprint("Starts with lesson?", filename.startswith("lesson"))\nprint("Index of basics:", filename.find("basics"))`,
          expectedOutput: `Python file? True\nStarts with lesson? True\nIndex of basics: 10`,
          lineByLine: [
            '`.endswith(".py")` safely checks file extensions.',
            '`.find("basics")` returns index `10` (or `-1` if absent, without crashing).',
          ],
        },
      ],
      learningObjectives: [
        'Clean and normalize messy user text with `.strip()`, `.lower()`, `.upper()`, and `.title()`.',
        'Break strings into word lists with `.split()` and stitch them back with `.join()`.',
        'Search and validate strings safely using `.find()`, `.startswith()`, and `.endswith()`.',
      ],
      whyImportant:
        'Almost all real-world text from user forms, APIs, and CSV files needs cleaning and splitting before processing.',
      subtopics: [
        {
          title: 'Case & Whitespace Cleaning (`.strip`, `.lower`, `.upper`)',
          explanation: 'Remove stray outer whitespace and standardize letter casing for comparisons.',
          syntax: 's.strip().lower()',
          code: `raw = "  Vedanti@CodeBloom.DEV  "\nprint(raw.strip().lower())`,
          expectedOutput: `vedanti@codebloom.dev`,
          whenToUse: 'Use before saving usernames, emails, or comparing search terms.',
        },
        {
          title: 'Splitting & Joining (`.split`, `.join`)',
          explanation: 'Convert between string text and lists of strings cleanly.',
          syntax: 'words = text.split(" ") | ", ".join(words)',
          code: `words = "learn code grow".split()\nprint(words, "=>", "-".join(words))`,
          expectedOutput: `['learn', 'code', 'grow'] => learn-code-grow`,
          whenToUse: 'Use `.split()` to tokenize CSV/sentences and `.join()` to build slugs/output lines.',
        },
      ],
      tipsAndTricks: ['Use `s.isdigit()` before `int(s)` to avoid `ValueError` on non-numeric user input.'],
      warningsAndLimitations: ['Calling `" ".join([1, 2])` raises `TypeError` — convert numbers with `str()` first.'],
      realWorldApplications: [
        { title: 'Form & Email Normalization', description: 'Trimming whitespace before validating emails or usernames.' },
        { title: 'URL Slugs', description: 'Converting `"Learn Python Basics"` into `"learn-python-basics"`. ' },
      ],
      commonMistakes: [
        {
          title: 'Forgetting Strings Are Immutable',
          errorType: 'Logic Error',
          incorrectCode: `name = "  asha  "\nname.strip()\nprint(repr(name))`,
          whyIncorrect: 'name.strip() returns a new string and discards it unless reassigned.',
          correctedCode: `name = "  asha  ".strip()\nprint(repr(name))`,
          explanation: 'Always store the returned transformed string.',
        },
      ],
      bestPractices: ['Always `.strip()` user input before checking `.isdigit()` or empty strings.'],
      exercises: [
        {
          type: 'MCQ',
          difficulty: 'Easy',
          hint: 'Think about what `.split(",")` returns.',
          question: 'What does `"a,b,c".split(",")` return?',
          options: ['("a", "b", "c")', '["a", "b", "c"]', '"abc"', '3'],
          correctOptionIndex: 1,
          solution: '["a", "b", "c"]',
          explanation: '`.split()` always returns a `list` of substrings.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          hint: '`.join()` is called on the separator string.',
          question: 'Complete the code to print `"a-b-c"`:',
          codeTemplate: `print(____.join(["a", "b", "c"]))`,
          solution: `"-"`,
          explanation: '`"-".join(items)` inserts `"-"` between elements.',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `"-".join(["a", "b", "c"])` return?',
          solution: `'a-b-c'`,
          explanation: 'join() places the separator between list items.',
        },
      ],
      summary: {
        revisionNotes: [
          'String methods never mutate in place — always save or return the result.',
          '`.strip()`, `.lower()`, `.replace()`, `.split()`, and `.join()` cover 90% of text cleaning tasks.',
        ],
        keyDefinitions: [
          { term: 'Delimiter', definition: 'Separator character passed to `.split(sep)` or `sep.join(...)`.' },
        ],
        keySyntax: ['s.strip().lower()', 's.split(",")', '",".join(parts)', 's.replace(old, new)'],
        mainConcepts: ['Whitespace trimming', 'Case normalization', 'Tokenizing & joining', 'Prefix/suffix checks'],
      },
    },
    quiz: [
      {
        questionType: 'output_prediction',
        prompt: 'What does `"  hi ".strip().upper()` return?',
        options: ['"  HI "', '"HI"', '"hi"', 'None'],
        correctOptionIndex: 1,
        explanation: 'strip() removes whitespace and upper() converts to uppercase.',
      },
      {
        questionType: 'mcq',
        prompt: 'Which method tests if a string starts with `"https://"`?',
        options: ['.prefix()', '.beginswith()', '.startswith()', '.head()'],
        correctOptionIndex: 2,
        explanation: '`.startswith(prefix)` returns `True` if the string starts with that prefix.',
      },
    ],
  },
  {
    slug: 'list-methods',
    moduleSlug: 'strings-lists',
    moduleTitle: 'Strings & Collections',
    title: 'List Methods in Python',
    topicCategory: 'data_structures',
    orderIndex: 27,
    durationMinutes: 16,
    xpReward: 35,
    explanation:
      'Python lists are mutable sequences with built-in methods like `.append()`, `.extend()`, `.insert()`, `.pop()`, `.remove()`, `.sort()`, and `.reverse()` to dynamically update ordered collections.',
    realLifeExample:
      'Managing a playlist: `.append()` adds a song at the end, `.insert(0, ...)` puts a favorite next, and `.pop()` plays and removes the last track.',
    codeExample: `tasks = ["syntax", "loops"]\ntasks.append("functions")\ntasks.insert(1, "variables")\ntasks.sort()\nlast = tasks.pop()\nprint("Remaining:", tasks)\nprint("Popped:", last)`,
    expectedOutput: `Remaining: ['functions', 'loops', 'syntax']\nPopped: variables`,
    stepByStep: [
      'append() adds one element to the end.',
      'insert(1, ...) inserts at index 1.',
      'sort() orders elements in-place alphabetically and returns None; pop() removes & returns the last item.',
    ],
    practicePrompt:
      'Start with `nums = [5, 2, 9]`, append `1`, sort the list ascending in place, and print `nums`.',
    practiceStarterCode: `nums = [5, 2, 9]\n`,
    practiceSolution: `nums = [5, 2, 9]\nnums.append(1)\nnums.sort()\nprint(nums)`,
    richContent: {
      detailedOverview: [
        'What are list methods? In-place operations and lookup helpers built into every Python `list` object.',
        'Why do we need them? Real programs constantly add new items, merge batches (`.extend`), remove completed items (`.pop` / `.remove`), and sort scores.',
        'Crucial distinction: Mutating methods (`append`, `sort`, `reverse`, `clear`) modify the list IN PLACE and return `None`. Never write `items = items.sort()`!',
      ],
      syntaxGuide: {
        syntax: `lst.append(item)\nlst.extend(other_list)\nlst.insert(index, item)\nlst.pop(index=-1)\nlst.sort(reverse=False)`,
        structureNotes: 'Use `sorted(lst)` if you want a new sorted copy without mutating `lst`.',
        breakdown: [
          { token: '.append(x)', meaning: 'Adds single item x to end of list.' },
          { token: '.extend(iter)', meaning: 'Appends every element from another iterable.' },
          { token: '.pop(i)', meaning: 'Removes and returns item at index i (default last).' },
        ],
        variations: ['`lst.count(val)` counts matches; `lst.index(val)` finds first position.'],
      },
      learningObjectives: [
        'Add, insert, and merge list items cleanly with `.append()`, `.insert()`, and `.extend()`.',
        'Remove elements by index (`.pop()`) or by value (`.remove()`).',
        'Sort safely using `.sort()` vs `sorted()` without losing data to `None`.',
      ],
      whyImportant:
        'Dynamic lists power playlists, queues, leaderboards, and batch data transformations across Python apps.',
      examples: [
        {
          title: 'Example 1: append() vs extend()',
          levelLabel: 'Basic Understanding',
          code: `a = [1, 2]\na.append([3, 4])\nb = [1, 2]\nb.extend([3, 4])\nprint("append:", a)\nprint("extend:", b)`,
          expectedOutput: `append: [1, 2, [3, 4]]\nextend: [1, 2, 3, 4]`,
          lineByLine: ['append nests the list as 1 element; extend merges each element flatly.'],
        },
        {
          title: 'Example 2: insert(), pop() and remove()',
          levelLabel: 'Practical Application',
          code: `queue = ["Alice", "Bob", "Cara"]\nqueue.insert(1, "Zed")\nfirst = queue.pop(0)\nqueue.remove("Bob")\nprint("Served:", first, "| Waiting:", queue)`,
          expectedOutput: `Served: Alice | Waiting: ['Zed', 'Cara']`,
          lineByLine: [
            '`.insert(1, "Zed")` inserts `"Zed"` at index 1.',
            '`.pop(0)` removes and returns index 0; `.remove("Bob")` deletes by value.',
          ],
        },
        {
          title: 'Example 3: Leaderboard Top-N Sorting',
          levelLabel: 'Real-World Scenario',
          code: `scores = [72, 95, 84, 91]\ntop_desc = sorted(scores, reverse=True)\nscores.sort()\nprint("Original sorted ascending:", scores)\nprint("Descending copy:", top_desc)`,
          expectedOutput: `Original sorted ascending: [72, 84, 91, 95]\nDescending copy: [95, 91, 84, 72]`,
          lineByLine: [
            '`sorted(scores, reverse=True)` creates a sorted copy.',
            '`scores.sort()` mutates `scores` in place.',
          ],
        },
      ],
      tipsAndTricks: ['Pass `key=len` or `key=str.lower` to `.sort()` / `sorted()` for custom sorting!'],
      warningsAndLimitations: ['`.remove(x)` raises `ValueError` if `x` is absent — check `if x in lst:` first.'],
      realWorldApplications: [
        { title: 'Leaderboard Sorting', description: 'Sort scores descending via `scores.sort(reverse=True)`.' },
        { title: 'Task Queue Management', description: 'Use `.append()` and `.pop()` to process tasks sequentially.' },
      ],
      commonMistakes: [
        {
          title: 'Assigning None from list.sort()',
          errorType: 'TypeError / None Bug',
          incorrectCode: `nums = [3, 1, 2].sort()\nprint(nums[0])`,
          whyIncorrect: '.sort() modifies the list in place and returns None.',
          correctedCode: `nums = [3, 1, 2]\nnums.sort()\nprint(nums[0])`,
          explanation: 'Call nums.sort() on its own line or use sorted([3, 1, 2]).',
        },
      ],
      bestPractices: ['Use `sorted()` when you need to preserve the original list order.'],
      exercises: [
        {
          type: 'MCQ',
          difficulty: 'Easy',
          hint: 'Which method appends every item individually instead of nesting?',
          question: 'Which call turns `a = [1]` into `[1, 2, 3]`?',
          options: ['a.append([2, 3])', 'a.extend([2, 3])', 'a.insert([2, 3])', 'a.sort([2, 3])'],
          correctOptionIndex: 1,
          solution: 'a.extend([2, 3])',
          explanation: '`.extend()` iterates `[2, 3]` and appends each element individually.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          hint: 'Which built-in returns a NEW sorted list?',
          question: 'Complete line 2 without mutating `nums`:',
          codeTemplate: `nums = [4, 1, 3]\nout = ____(nums)\nprint(out)`,
          solution: `sorted`,
          explanation: '`sorted(nums)` returns `[1, 3, 4]` cleanly without altering `nums`.',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What is `items` after `items = [1, 2]; items.extend([3, 4])`?',
          solution: `[1, 2, 3, 4]`,
          explanation: 'extend unpacks iterable elements into the list.',
        },
      ],
      summary: {
        revisionNotes: [
          '`.append(x)` adds 1 item; `.extend(iter)` unpacks items; `.insert(i, x)` inserts at index `i`.',
          '`.pop(i)` removes by index and returns the value; `.remove(val)` removes by matching value.',
          '`.sort()` mutates in place returning `None`; `sorted()` returns a new sorted list.',
        ],
        keyDefinitions: [
          { term: 'In-Place Method', definition: 'Mutates the target object directly and returns `None`.' },
        ],
        keySyntax: ['lst.append(x)', 'lst.extend(seq)', 'lst.pop(i)', 'lst.sort() vs sorted(lst)'],
        mainConcepts: ['Mutation methods', 'append vs extend', 'pop vs remove', 'In-place sort'],
      },
    },
    quiz: [
      {
        questionType: 'output_prediction',
        prompt: 'What does `x = [3, 1, 2].sort()` store in `x`?',
        options: ['[1, 2, 3]', '[3, 2, 1]', 'None', 'SyntaxError'],
        correctOptionIndex: 2,
        explanation: 'list.sort() sorts in place and returns None.',
      },
      {
        questionType: 'mcq',
        prompt: 'Which method removes AND returns the last item of a list?',
        options: ['.remove()', '.delete()', '.pop()', '.clear()'],
        correctOptionIndex: 2,
        explanation: '`.pop()` removes the last element (or index `i`) and returns it.',
      },
    ],
  },
  {
    slug: 'dictionary-methods',
    moduleSlug: 'strings-lists',
    moduleTitle: 'Strings & Collections',
    title: 'Dictionary Methods in Python',
    topicCategory: 'data_structures',
    orderIndex: 28,
    durationMinutes: 16,
    xpReward: 35,
    explanation:
      'Python dictionaries provide essential methods—`.get()`, `.keys()`, `.values()`, `.items()`, `.update()`, `.pop()`, and `.setdefault()`—for safe key lookups, merging configs, and clean key-value iteration.',
    realLifeExample:
      'Reading optional student profile fields: `student.get("bio", "No bio yet")` safely returns a default instead of crashing with `KeyError`.',
    codeExample: `profile = {"name": "Vedanti", "xp": 120}\nprint("Streak:", profile.get("streak", 0))\nprofile.update({"xp": 150, "level": 2})\nfor k, v in profile.items():\n    print(k, "->", v)`,
    expectedOutput: `Streak: 0\nname -> Vedanti\nxp -> 150\nlevel -> 2`,
    stepByStep: [
      'profile.get("streak", 0) avoids KeyError and returns 0.',
      'profile.update(...) merges/updates multiple keys in one call.',
      'profile.items() yields (key, value) pairs for iteration.',
    ],
    practicePrompt:
      'Given `scores = {"Alice": 85}`, safely look up `"Bob"` with default `0` using `.get()`, then add `"Bob": 90` with `.update()` and print `scores`.',
    practiceStarterCode: `scores = {"Alice": 85}\n`,
    practiceSolution: `scores = {"Alice": 85}\nprint(scores.get("Bob", 0))\nscores.update({"Bob": 90})\nprint(scores)`,
    richContent: {
      detailedOverview: [
        'What are dictionary methods? Helper methods on `dict` objects for safe lookup, iteration, updating, and removing key-value entries.',
        'Why do we need them? Accessing `d["missing"]` with square brackets crashes with `KeyError`. Using `.get()` prevents crashes and keeps lookups clean.',
        'Rules: Keys must be immutable (strings, ints, tuples). `.keys()`, `.values()`, and `.items()` return live dynamic views.',
      ],
      syntaxGuide: {
        syntax: `d.get(key, default)\nd.items()\nd.update(other_dict)\nd.pop(key, default)`,
        structureNotes: 'Prefer `.get()` when a key might be absent.',
        breakdown: [
          { token: '.get(k, default)', meaning: 'Returns value for k or default without raising KeyError.' },
          { token: '.items()', meaning: 'Returns (key, value) pairs for loops.' },
          { token: '.update({...})', meaning: 'Inserts/overwrites keys in place.' },
        ],
        variations: ['`counts[w] = counts.get(w, 0) + 1` is the classic Python frequency pattern.'],
      },
      learningObjectives: [
        'Look up keys safely without `KeyError` using `.get(key, default)`.',
        'Iterate over keys, values, and `(key, value)` pairs via `.keys()`, `.values()`, and `.items()`.',
        'Update, merge, and safely pop entries using `.update()`, `.setdefault()`, and `.pop()`.',
      ],
      whyImportant:
        'Dictionaries represent JSON API payloads, user records, and fast lookup caches everywhere in Python.',
      examples: [
        {
          title: 'Example 1: Safe Frequency Counter with .get()',
          levelLabel: 'Basic Understanding',
          code: `votes = {}\nfor lang in ["py", "py", "sql"]:\n    votes[lang] = votes.get(lang, 0) + 1\nprint(votes)`,
          expectedOutput: `{'py': 2, 'sql': 1}`,
          lineByLine: ['votes.get(lang, 0) starts at 0 on first encounter and increments cleanly.'],
        },
        {
          title: 'Example 2: Merging Profiles with .update() and .pop()',
          levelLabel: 'Practical Application',
          code: `user = {"name": "Asha", "xp": 100, "temp": True}\nuser.update({"xp": 150, "level": 2})\nremoved = user.pop("temp", False)\nprint("Removed:", removed, "| User:", user)`,
          expectedOutput: `Removed: True | User: {'name': 'Asha', 'xp': 150, 'level': 2}`,
          lineByLine: [
            '`.update()` overwrites `"xp"` and inserts `"level"` cleanly.',
            '`.pop("temp", False)` removes and returns the flag without risking `KeyError`.',
          ],
        },
        {
          title: 'Example 3: Iterating .keys(), .values(), and .items()',
          levelLabel: 'Real-World Scenario',
          code: `prices = {"Notebook": 60, "Pen": 20, "Bag": 450}\nprint("Keys:", list(prices.keys()))\nprint("Total cost:", sum(prices.values()))\nfor item, price in prices.items():\n    print(f"- {item}: {price} INR")`,
          expectedOutput: `Keys: ['Notebook', 'Pen', 'Bag']\nTotal cost: 530\n- Notebook: 60 INR\n- Pen: 20 INR\n- Bag: 450 INR`,
          lineByLine: [
            '`.values()` exposes numbers directly to `sum()`.',
            '`.items()` unpacks each `(item, price)` pair cleanly in a single loop.',
          ],
        },
      ],
      tipsAndTricks: ['Use `merged = defaults | overrides` in Python 3.9+ for non-mutating dictionary merging!'],
      warningsAndLimitations: ['Dictionary keys must be hashable (strings, ints, tuples) — lists cannot be dict keys (`TypeError`).'],
      realWorldApplications: [
        { title: 'Configuration Merging', description: 'Combining user settings with defaults via `defaults.update(user_prefs)`.' },
        { title: 'Word & Analytics Counters', description: 'Counting occurrences in one `O(n)` pass using `.get(key, 0) + 1`.' },
      ],
      commonMistakes: [
        {
          title: 'Direct Bracket Access on Optional Key',
          errorType: 'KeyError',
          incorrectCode: `cfg = {"theme": "light"}\nprint(cfg["font_size"])`,
          whyIncorrect: 'font_size does not exist, triggering KeyError.',
          correctedCode: `cfg = {"theme": "light"}\nprint(cfg.get("font_size", 14))`,
          explanation: 'Use .get() whenever a key is optional.',
        },
      ],
      bestPractices: ['Iterate with `for key, val in my_dict.items():` instead of indexing repeatedly inside a loop.'],
      exercises: [
        {
          type: 'MCQ',
          difficulty: 'Easy',
          hint: 'Look for the method returning `(key, value)` tuples.',
          question: 'Which dictionary method gives both keys and values inside a `for k, v in ...` loop?',
          options: ['.entries()', '.pairs()', '.items()', '.keys()'],
          correctOptionIndex: 2,
          solution: '.items()',
          explanation: '`d.items()` yields `(key, value)` pairs for clean unpacking.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          hint: 'Use `.get()` with fallback `0`.',
          question: 'Safely fetch `"streak"` or `0` if missing:',
          codeTemplate: `stats = {"xp": 50}\nprint(stats.____("streak", 0))`,
          solution: `get`,
          explanation: '`stats.get("streak", 0)` returns `0` without raising `KeyError`.',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does `{"a": 1}.get("b", 99)` return?',
          solution: `99`,
          explanation: 'Since "b" is missing, .get() returns the default 99.',
        },
      ],
      summary: {
        revisionNotes: [
          'Use `.get(key, default)` and `.pop(key, default)` to prevent `KeyError`.',
          'Use `.items()`, `.keys()`, and `.values()` to inspect and iterate dictionaries cleanly.',
          'Merge updates in place via `.update({...})` or create merged dicts with `d1 | d2`.',
        ],
        keyDefinitions: [
          { term: 'KeyError', definition: 'Runtime error raised when indexing a non-existent key with `d[key]`.' },
        ],
        keySyntax: ['d.get(k, fallback)', 'for k, v in d.items():', 'd.update(other)', 'd.pop(k, None)'],
        mainConcepts: ['Safe lookup', 'View objects', 'Merging & updating', 'Frequency counting'],
      },
    },
    quiz: [
      {
        questionType: 'mcq',
        prompt: 'Which method avoids raising KeyError if a dictionary key does not exist?',
        options: ['.fetch()', '.get()', '.find()', '.popitem()'],
        correctOptionIndex: 1,
        explanation: 'dict.get(key, default) returns None or the supplied default instead of raising KeyError.',
      },
      {
        questionType: 'output_prediction',
        prompt: 'What does `d = {"a": 1}; d.update({"b": 2}); print(len(d))` output?',
        options: ['1', '2', '3', 'KeyError'],
        correctOptionIndex: 1,
        explanation: '`.update()` adds key `"b"`, making the dictionary length 2.',
      },
    ],
  },
];
