import type { LessonSeed } from './lessonTypes.ts';
import { BEGINNER_PART_1 } from './beginnerPart1.ts';
import { BEGINNER_PART_2 } from './beginnerPart2.ts';
import { BEGINNER_EXTRA_LESSONS } from './beginnerExtra.ts';
export type { LessonSeed } from './lessonTypes.ts';

export const BEGINNER_LESSONS: LessonSeed[] = (
  [
    {
    slug: 'intro-to-python',
    moduleSlug: 'python-basics',
    moduleTitle: 'Python Basics',
    title: 'Introduction to Python',
    topicCategory: 'basics',
    orderIndex: 1,
    durationMinutes: 15,
    xpReward: 25,
    explanation:
      'Python is a high-level, interpreted programming language created by Guido van Rossum and first released in 1991. It lets you give clear, readable instructions to a computer without fighting cryptic punctuation.',
    realLifeExample:
      'Think of Python like writing a recipe for a friend in clear English instead of shorthand codes: anyone reading `print("Boil water")` immediately understands what the computer will do.',
    codeExample: `# Your first Python program\nprint("Welcome to CodeBloom!")\nprint("Python makes coding clear and expressive.")\nprint(2026 - 1991, "years since Python began")`,
    expectedOutput: `Welcome to CodeBloom!\nPython makes coding clear and expressive.\n35 years since Python began`,
    stepByStep: [
      'Lines starting with # are comments ignored by Python.',
      'print(...) sends text or calculated values to the output console.',
      'Strings are wrapped in quotes, while numbers can be calculated directly.',
    ],
    practicePrompt: 'Write a 3-line Python program that prints a greeting, prints the result of `15 + 27`, and includes a `# comment` explaining your code.',
    practiceStarterCode: `# My first Python program\nprint("Hello, Python!")\n`,
    practiceSolution: `# Greet the user and compute a sum\nprint("Hello, Python!")\nprint(15 + 27)`,
    richContent: {
      learningObjectives: [
        'Explain what Python is, why it is readable, and how the CPython interpreter runs `.py` files.',
        'Write clean single-line `#` comments and display text or math expressions with `print()`.',
        'Apply Python top-to-bottom execution order and case-sensitivity rules accurately.',
      ],
      whyImportant:
        'Every web app, AI pipeline, and automation script starts with understanding how Python executes instructions and displays results.',
      detailedOverview: [
        'What is Python? A computer only understands electrical signals (1s and 0s), which are nearly impossible for humans to write directly. A programming language acts as a bridge between human ideas and machine instructions. Python is a high-level, general-purpose programming language designed to look as close to plain English as possible.',
        'Why do we need Python? Many older languages force beginners to memorize heavy boilerplate syntax—curly braces, semicolons, and manual memory declarations—before they can even display "Hello" on screen. Python removes that noise so you can focus on solving problems logically right from day one.',
        'Where is Python used? Today Python powers web servers (Instagram, Spotify, Dropbox), data analysis, artificial intelligence and machine learning (PyTorch, Scikit-learn), scientific research, cybersecurity scripts, and everyday task automation.',
        'How does Python work internally? When you run a `.py` file, the Python interpreter (most commonly CPython) reads your source code top-to-bottom, checks it for grammar mistakes, translates it into compact instructions called bytecode, and executes each instruction one by one inside the Python Virtual Machine (PVM).',
        'How do we use it and what are the rules? You write instructions one per line, use `#` for human comments, wrap text in quotes (`"..."` or `\'...\'`), and call built-in functions like `print()` to show results. Remember that Python is case-sensitive (`print` works, `Print` causes an error) and executes statements in order from top to bottom. Use Python whenever you want fast development, clean code, or strong data/automation libraries.',
      ],
      syntaxGuide: {
        syntax: `# This is a comment\nprint(value1, value2, ...)`,
        structureNotes:
          'A basic Python script executes line by line from top to bottom. Comments explain code to humans and are skipped by the interpreter. Function calls use the function name followed immediately by parentheses `()`.',
        breakdown: [
          { token: '#', meaning: 'Starts a single-line comment. Everything after # on that line is ignored by Python.' },
          { token: 'print', meaning: 'A built-in Python function that displays values on the screen.' },
          { token: '( )', meaning: 'Parentheses pass inputs (arguments) into a function.' },
          { token: '"..." or \'...\'', meaning: 'Quotes mark text data (called a string) so Python treats it as words rather than commands.' },
          { token: ',', meaning: 'Separates multiple items inside print() and automatically places a space between them.' },
        ],
        variations: [
          'Single quotes `\'Hello\'` and double quotes `"Hello"` work identically for strings.',
          'You can pass numbers directly without quotes (`print(42)`) to print numbers or math results (`print(10 + 5)`).',
          'Empty `print()` prints a blank line for visual spacing.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Your Very First Output & Comments',
          levelLabel: 'Basic Understanding',
          code: `# Display welcome messages to the screen\nprint("Welcome to CodeBloom!")\nprint("Let us learn Python together.")`,
          expectedOutput: `Welcome to CodeBloom!\nLet us learn Python together.`,
          lineByLine: [
            'Line 1 starts with `#`, so Python skips it—it is only a note for human readers.',
            'Line 2 calls `print()` with the string `"Welcome to CodeBloom!"`, displaying that text.',
            'Line 3 runs next (top-to-bottom order) and prints the second line of text.',
          ],
        },
        {
          title: 'Example 2: Combining Text and Calculations',
          levelLabel: 'Practical Application',
          code: `# Calculate total study minutes for 5 days\nprint("Daily goal:", 30, "minutes")\nprint("5-day total:", 30 * 5, "minutes")`,
          expectedOutput: `Daily goal: 30 minutes\n5-day total: 150 minutes`,
          lineByLine: [
            'Line 2 passes three comma-separated arguments to `print()`: a label, the number `30`, and `"minutes"`.',
            'Line 3 evaluates `30 * 5` first (giving `150`) before printing `"5-day total: 150 minutes"`.',
            'Notice how Python automatically inserts a single space between comma-separated arguments.',
          ],
        },
        {
          title: 'Example 3: Building a Simple Receipt Summary',
          levelLabel: 'Real-World Scenario',
          code: `# Mini bookstore bill calculator\nprint("=== CodeBloom Book Store ===")\nprint("Python Guide x 2 =", 250 * 2)\nprint("Notebook x 3 =", 60 * 3)\nprint("Total Bill:", 250 * 2 + 60 * 3, "INR")`,
          expectedOutput: `=== CodeBloom Book Store ===\nPython Guide x 2 = 500\nNotebook x 3 = 180\nTotal Bill: 680 INR`,
          lineByLine: [
            'Line 2 prints a formatted header line to make console output readable.',
            'Lines 3 and 4 compute individual item subtotals using `*` (multiplication).',
            'Line 5 follows math order of operations (`*` before `+`) to compute `500 + 180 = 680` and prints the final bill.',
          ],
        },
      ],
      realWorldApplications: [
        {
          title: 'Web Backends & APIs',
          description: 'Companies like Instagram and Spotify run Python services to authenticate users and serve data cleanly.',
        },
        {
          title: 'Data Science & AI',
          description: 'Analysts and AI engineers use Python to clean spreadsheets, train machine learning models, and plot insights.',
        },
        {
          title: 'Automation Scripts',
          description: 'Office workers write 10-line Python scripts to rename hundreds of files or generate daily PDF/CSV reports automatically.',
        },
      ],
      commonMistakes: [
        {
          title: 'Forgetting Quotes Around Text',
          errorType: 'NameError',
          incorrectCode: `print(Hello)`,
          whyIncorrect: 'Without quotes, Python assumes `Hello` is the name of a variable or command, which has not been created yet.',
          correctedCode: `print("Hello")`,
          explanation: 'Wrapping `Hello` in quotes tells Python it is text data (a string).',
        },
        {
          title: 'Using Capital P in Print',
          errorType: 'NameError',
          incorrectCode: `Print("Welcome")`,
          whyIncorrect: 'Python is strictly case-sensitive. The built-in function is lowercase `print`, not `Print`.',
          correctedCode: `print("Welcome")`,
          explanation: 'Always spell built-in keywords and function names in exact lowercase (`print`, `if`, `for`).',
        },
        {
          title: 'Missing Closing Parenthesis or Quote',
          errorType: 'SyntaxError',
          incorrectCode: `print("CodeBloom)`,
          whyIncorrect: 'Every opening quote `"` and opening parenthesis `(` must have a matching closing pair.',
          correctedCode: `print("CodeBloom")`,
          explanation: 'Adding the closing `"` ends the string cleanly before `)` closes the function call.',
        },
      ],
      bestPractices: [
        'Write short `# comments` explaining WHY a block of code exists, not just repeating what the line says.',
        'Always verify spelling and capitalization because Python treats `print`, `Print`, and `PRINT` as three different names.',
        'Keep one clear instruction per line so your programs stay easy to read and debug.',
        'Use `print()` statements strategically to inspect intermediate calculations while learning.',
      ],
      tipsAndTricks: [
        'Separate multiple items inside `print("A", "B", sep=" - ")` to customize spacing cleanly.',
        'Press up/down arrows in interactive terminals (`>>>`) to rerun previous experiments quickly.',
      ],
      warningsAndLimitations: [
        'Never name your local Python script `print.py` or `math.py` — it shadows built-in modules.',
      ],
      performanceNotes: [
        'CPython compiles `.py` files to bytecode automatically so repeated runs execute efficiently.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          hint: 'Think about the two stages CPython uses before showing output.',
          question: 'Why does Python need an interpreter (like CPython) when you run a `.py` file?',
          solution: 'The Python interpreter translates human-readable Python code into bytecode and executes it step by step on the Python Virtual Machine.',
          explanation: 'Computers cannot directly execute English-like text without translating it into machine-level instructions.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          hint: 'Python commands are strictly case-sensitive.',
          question: 'Which statement displays `"Ready"` without raising an error?',
          options: ['print("Ready")', 'Print("Ready")', 'echo("Ready")', 'print(Ready)'],
          correctOptionIndex: 0,
          solution: 'print("Ready")',
          explanation: '`print` must be lowercase and literal text `"Ready"` must be inside quotes.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          hint: 'Use Python’s single-line comment character before human notes.',
          question: 'Fill in the symbol to turn line 1 into a comment ignored by Python.',
          codeTemplate: `____ Greeting script\nprint("Welcome!")`,
          solution: `#`,
          explanation: 'Everything after `#` on that line is skipped by the Python interpreter.',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          hint: 'Multiplication runs before addition; `#` lines are ignored.',
          question: 'What exact output will this Python snippet print?',
          codeSnippet: `print("Score:", 10 + 5 * 2)\n# print("Hidden line")`,
          solution: `Score: 20`,
          explanation: 'Multiplication happens before addition (`5 * 2 = 10`, `10 + 10 = 20`). The second line starts with `#`, so Python ignores it.',
        },
        {
          type: 'Find Error',
          difficulty: 'Easy',
          hint: 'Check spelling case on line 1 and closing quotation marks.',
          question: 'Find and fix the two errors in this snippet:',
          codeSnippet: `Print("Learning Python)\nprint(100 - 25)`,
          solution: `print("Learning Python")\nprint(100 - 25)`,
          explanation: '1) `Print` must be lowercase `print`. 2) `"Learning Python` was missing its closing double quote `"` before `)`.',
        },
        {
          type: 'Write Code',
          difficulty: 'Easy',
          hint: 'Use two `print()` calls on separate lines.',
          question: 'Write a Python program that prints your favorite hobby on line 1 and prints how many minutes are in 3 hours (`3 * 60`) on line 2.',
          codeSnippet: `print("My hobby")\n`,
          solution: `print("Building Python apps")\nprint("Minutes in 3 hours:", 3 * 60)`,
          explanation: 'Using `print()` twice displays each item on its own line, and `3 * 60` evaluates to `180`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Python is a readable, high-level, interpreted language executed top to bottom.',
          '`#` marks comments for humans; `print(...)` sends output to the console.',
          'Strings require matching quotes (`"..."` or `\'...\'`), while numbers calculate directly.',
        ],
        keyDefinitions: [
          { term: 'Interpreter (CPython)', definition: 'Translates `.py` source code into bytecode and runs it step by step.' },
          { term: 'String Literal', definition: 'Text enclosed in single or double quotes, e.g., `"CodeBloom"`.' },
        ],
        keySyntax: ['# Single-line comment', 'print("Hello", 2 + 3)'],
        mainConcepts: ['Interpreted execution', 'print() output', 'Comments', 'Case sensitivity'],
      },
    },
    quiz: [
      {
        prompt: 'Why is Python considered beginner-friendly?',
        options: [
          'Its syntax is clean and readable like English',
          'It only runs inside web browsers',
          'It requires manual memory allocation',
          'It does not use functions',
        ],
        correctOptionIndex: 0,
        explanation: 'Python prioritizes readability and minimal boilerplate syntax.',
      },
      {
        prompt: 'Which symbol starts a single-line comment in Python?',
        options: ['//', '#', '/*', '--'],
        correctOptionIndex: 1,
        explanation: 'In Python, # starts a single-line comment.',
      },
    ],
  },
  ...BEGINNER_PART_1,
  ...BEGINNER_PART_2,
  ...BEGINNER_EXTRA_LESSONS,
] as LessonSeed[]
).sort((a, b) => a.orderIndex - b.orderIndex).map((lesson, idx) => ({
  ...lesson,
  orderIndex: idx + 1,
}));
