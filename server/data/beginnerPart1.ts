import type { LessonSeed } from './lessonTypes.ts';

export const BEGINNER_PART_1: LessonSeed[] = [
  {
    slug: 'installing-understanding-python',
    moduleSlug: 'python-basics',
    moduleTitle: 'Python Basics',
    title: 'Installing and Understanding Python',
    topicCategory: 'basics',
    orderIndex: 2,
    durationMinutes: 15,
    xpReward: 25,
    explanation:
      'To run Python on your own computer, you install the Python interpreter (CPython), which reads `.py` script files or interactive REPL commands and executes them on the Python Virtual Machine (PVM).',
    realLifeExample:
      'Think of the Python interpreter like a movie projector: your `.py` file is the film reel, and Python reads each frame (instruction) in sequence so it comes alive on screen.',
    codeExample: `import sys\nimport platform\n\nprint("Python version:", sys.version.split()[0])\nprint("Operating system:", platform.system())`,
    expectedOutput: `Python version: 3.14.2\nOperating system: Windows`,
    stepByStep: [
      '`import sys` loads Python’s built-in system module.',
      '`sys.version.split()[0]` extracts the clean version number.',
      '`platform.system()` reports your operating system.',
    ],
    practicePrompt: 'Import `sys` and `os`, then print `sys.version_info.major` and `os.name`.',
    practiceStarterCode: `import sys\nimport os\n`,
    practiceSolution: `import sys\nimport os\nprint("Major version:", sys.version_info.major)\nprint("OS family:", os.name)`,
    richContent: {
      learningObjectives: [
        'Explain how CPython compiles `.py` source files into bytecode executed by the PVM.',
        'Inspect your Python version and platform safely using built-in `sys` and `platform` modules.',
        'Distinguish interactive REPL experiments from saved `.py` scripts.',
      ],
      whyImportant:
        'Understanding how Python runs your script helps you avoid installation errors, wrong interpreter versions, and file-naming surprises right from day one.',
      detailedOverview: [
        'What does installing and understanding Python mean? Writing Python code is only half the story—your computer needs a special program called the Python interpreter to understand and run that code. When you install Python from python.org (or run it inside CodeBloom), you are installing CPython, the official reference interpreter along with Python’s built-in Standard Library.',
        'Why do we need to understand how Python runs? Beginners often wonder why saving a file as `notes.txt` does not behave like `notes.py`, or why interactive mode differs from script mode. Understanding how the interpreter reads files, loads modules, and reports errors makes troubleshooting installation and path issues effortless.',
        'Where is this used? Every Python developer relies on the interpreter CLI (`python script.py`), the interactive REPL (`>>>`) for quick experiments, and built-in inspection modules like `sys` and `platform` to check environment compatibility.',
        'How does Python work internally? When you run `python app.py`, CPython first parses your `.py` text into an Abstract Syntax Tree, compiles it into platform-independent bytecode (`.pyc`), and executes that bytecode step-by-step on the Python Virtual Machine (PVM).',
        'How do we use it and what are the rules? Always install Python 3 (Python 2 is retired), check "Add Python to PATH" on Windows during installation, save files with the `.py` extension, and run `python --version` in your terminal to confirm setup. Use REPL mode for 1–3 line quick tests and `.py` files for real programs.',
      ],
      syntaxGuide: {
        syntax: `# Terminal commands (not Python code):\npython --version\npython my_program.py\n\n# Inside Python script:\nimport module_name\nprint(module_name.attribute)`,
        structureNotes:
          'Terminal commands run in PowerShell, Command Prompt, or Bash, whereas `import` statements live at the top of `.py` files to unlock built-in tools.',
        breakdown: [
          { token: 'python', meaning: 'Starts the Python interpreter from your terminal.' },
          { token: '.py', meaning: 'Standard file extension for Python source code files.' },
          { token: 'import sys', meaning: 'Loads Python’s built-in `sys` module for interpreter details.' },
          { token: '>>>', meaning: 'Prompt shown in Python’s interactive REPL (Read-Eval-Print Loop) shell.' },
        ],
        variations: [
          'On Windows, `py my_script.py` or `python my_script.py` launches Python 3.',
          'On macOS/Linux, `python3 my_script.py` explicitly invokes Python 3.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Checking Python Version in Code',
          levelLabel: 'Basic Understanding',
          code: `import sys\nprint("Major version:", sys.version_info.major)\nprint("Minor version:", sys.version_info.minor)`,
          expectedOutput: `Major version: 3\nMinor version: 14`,
          lineByLine: [
            '`import sys` brings in system-level interpreter information.',
            '`sys.version_info.major` returns the main release number (`3`).',
            '`sys.version_info.minor` returns the feature release number.',
          ],
        },
        {
          title: 'Example 2: Inspecting Built-in Module Capabilities',
          levelLabel: 'Practical Application',
          code: `import math\nimport datetime\n\nprint("Pi constant:", round(math.pi, 4))\nprint("Year:", datetime.date(2026, 12, 4).year)`,
          expectedOutput: `Pi constant: 3.1416\nYear: 2026`,
          lineByLine: [
            '`math` and `datetime` come bundled with every Python installation ("batteries included").',
            '`round(math.pi, 4)` displays pi rounded to 4 decimal places.',
            '`datetime.date(2026, 12, 4).year` creates a date object and reads its `.year` attribute.',
          ],
        },
        {
          title: 'Example 3: Environment Diagnostics Helper',
          levelLabel: 'Real-World Scenario',
          code: `import sys\n\ndef check_ready():\n    if sys.version_info >= (3, 10):\n        return "Environment ready for modern Python!"\n    return "Please upgrade Python to 3.10+"\n\nprint(check_ready())`,
          expectedOutput: `Environment ready for modern Python!`,
          lineByLine: [
            'Defines a reusable check function `check_ready()`.',
            'Compares `sys.version_info` tuple against `(3, 10)` to ensure modern syntax compatibility.',
            'Prints the diagnostic status cleanly.',
          ],
        },
      ],
      realWorldApplications: [
        {
          title: 'Automated Setup Scripts',
          description: 'Installers inspect `sys.version_info` and `platform.system()` before configuring packages.',
        },
        {
          title: 'Quick REPL Calculations',
          description: 'Developers keep an interactive Python shell open as a programmable calculator and string tester.',
        },
      ],
      commonMistakes: [
        {
          title: 'Typing Terminal Commands Inside Python Code',
          errorType: 'SyntaxError',
          incorrectCode: `python --version`,
          whyIncorrect: '`python --version` is a shell command, not valid Python code inside a `.py` file.',
          correctedCode: `import sys\nprint(sys.version)`,
          explanation: 'Run `python --version` in your terminal, or use `import sys` inside Python scripts.',
        },
        {
          title: 'Using a Module Without Importing It',
          errorType: 'NameError',
          incorrectCode: `print(math.sqrt(25))`,
          whyIncorrect: 'Python does not load every standard library module automatically into memory.',
          correctedCode: `import math\nprint(math.sqrt(25))`,
          explanation: 'Always add `import math` before referencing `math.sqrt`.',
        },
      ],
      bestPractices: [
        'Always verify you are using Python 3 (`sys.version_info.major == 3`).',
        'Keep `import` statements grouped cleanly at the top of your Python file.',
        'Save every script with lowercase names and `.py` extension (e.g., `budget_calc.py`).',
      ],
      tipsAndTricks: [
        'Run `python -m site` or `sys.executable` in any script when you want to verify which Python binary is running.',
      ],
      warningsAndLimitations: [
        'Never name your script `math.py` or `sys.py`—it shadows Python’s standard library module of the same name!',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'What is the difference between Python source code (`.py`) and bytecode executed by the PVM?',
          hint: 'Source is human-readable; bytecode is an intermediate compact format.',
          solution: 'Source code is human-readable text you write; CPython compiles it into compact bytecode instructions executed by the Python Virtual Machine.',
          explanation: 'Bytecode lets Python execute scripts faster without requiring you to write low-level machine code.',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does this code print?',
          codeSnippet: `import math\nprint(int(math.sqrt(49)))`,
          hint: 'Take the square root first, then cast to int.',
          solution: `7`,
          explanation: '`math.sqrt(49)` returns `7.0`, and `int(7.0)` converts it to integer `7`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which standard library module exposes `version_info` and `platform` details about the interpreter?',
          options: ['html', 'sys', 'csv', 'urllib'],
          correctOptionIndex: 1,
          hint: 'Short for "system".',
          solution: 'sys',
          explanation: '`import sys` provides interpreter metadata such as `sys.version_info` and `sys.executable`.',
        },
      ],
      summary: {
        revisionNotes: [
          'CPython reads `.py` files, compiles them into bytecode, and executes them on the PVM.',
          'Always import built-in modules (`import sys`, `import math`) before accessing them.',
          'Use lowercase `.py` filenames and avoid shadowing standard module names.',
        ],
        keySyntax: ['python --version', 'import sys', 'print(sys.version_info.major)'],
      },
    },
    quiz: [
      {
        prompt: 'What is the standard file extension for Python source files?',
        options: ['.pt', '.py', '.pyt', '.pyc'],
        correctOptionIndex: 1,
        explanation: 'Python source files use the .py extension.',
      },
      {
        prompt: 'What does the Python interpreter do when running a script?',
        options: [
          'Translates code into bytecode and runs it on the PVM',
          'Converts code directly into HTML',
          'Requires a C compiler every time',
          'Deletes comments from disk permanently',
        ],
        correctOptionIndex: 0,
        explanation: 'CPython compiles .py files to bytecode and executes them on the Python Virtual Machine.',
      },
    ],
  },
  {
    slug: 'python-syntax',
    moduleSlug: 'python-basics',
    moduleTitle: 'Python Basics',
    title: 'Python Syntax',
    topicCategory: 'basics',
    orderIndex: 3,
    durationMinutes: 15,
    xpReward: 25,
    explanation:
      'Syntax is the grammar of a programming language. Python replaces curly braces `{}` and semicolons `;` with clean line breaks, colons `:`, and consistent indentation (4 spaces) to define blocks of code.',
    realLifeExample:
      'Think of indentation like a bulleted outline: main points sit on the left margin, while sub-points belonging to a heading are indented underneath it.',
    codeExample: `score = 85\nif score >= 50:\n    print("Passed!")\n    print("Great effort.")\nprint("Evaluation complete.")`,
    expectedOutput: `Passed!\nGreat effort.\nEvaluation complete.`,
    stepByStep: [
      'A colon `:` marks the start of an indented block.',
      'Both `print` lines indented by 4 spaces belong to the `if` block.',
      'The unindented final `print` always runs after the `if` block finishes.',
    ],
    practicePrompt: 'Fix the indentation so both lines inside `if active:` execute together, and print `"Done"` outside the block.',
    practiceStarterCode: `active = True\nif active:\nprint("Session active")\n    print("Ready to learn")`,
    practiceSolution: `active = True\nif active:\n    print("Session active")\n    print("Ready to learn")\nprint("Done")`,
    richContent: {
      learningObjectives: [
        'Group statements into blocks consistently using colons `:` and 4-space indentation.',
        'Recognize `IndentationError` and `SyntaxError` before running code.',
        'Write clean multi-line expressions using parentheses and PEP 8 spacing.',
      ],
      whyImportant:
        'Because Python uses indentation as grammar instead of curly braces, clean alignment directly determines which lines belong inside loops and conditions.',
      detailedOverview: [
        'What is Python syntax? Just as English follows grammar rules—capital letters, periods, and word order—Python follows syntax rules that tell the interpreter how statements are grouped and executed.',
        'Why does Python use indentation instead of braces? In languages like C or Java, programmers often use `{ }` to group blocks AND indent their code visually anyway. Python creator Guido van Rossum removed `{ }` so indentation itself defines the structure, making every Python codebase clean and uniform.',
        'Where is syntax checked? Before running a single line of your program, Python scans the entire file for grammar mistakes (`SyntaxError` or `IndentationError`). If any line breaks the rules, execution stops immediately and points to the exact line.',
        'How does indentation work logically? Whenever a header line ends with a colon `:` (such as `if`, `for`, `while`, or `def`), all statements indented by the same amount (4 spaces by PEP 8 standard) underneath belong to that block. As soon as indentation returns to the previous level, the block ends.',
        'What are the important rules? Never mix tabs and spaces in the same file, always indent 4 spaces after a colon `:`, keep top-level statements flush against the left edge (0 leading spaces), and remember Python is case-sensitive.',
      ],
      syntaxGuide: {
        syntax: `header_statement:\n    indented_statement_1\n    indented_statement_2\nnext_outer_statement`,
        structureNotes:
          'A colon `:` introduces a child block; consistent indentation (4 spaces) keeps statements inside that block; dedenting exits the block.',
        breakdown: [
          { token: ':', meaning: 'Colon at the end of a header line signals an indented block follows.' },
          { token: '4 spaces', meaning: 'Standard indentation width for statements inside a block.' },
          { token: '\\n (newline)', meaning: 'Ends a normal Python statement—no semicolon needed.' },
          { token: '\\ (or parentheses)', meaning: 'Lets long expressions span multiple lines cleanly.' },
        ],
        variations: [
          'Parentheses `(...)`, brackets `[...]`, and braces `{...}` allow multi-line expressions without backslashes.',
          'Inline single statements exist (`if ok: print("Yes")`) but multi-line 4-space blocks are strongly preferred for readability.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Indented Block vs Outer Code',
          levelLabel: 'Basic Understanding',
          code: `logged_in = True\nif logged_in:\n    print("Dashboard unlocked")\n    print("Loading lessons...")\nprint("Navigation ready")`,
          expectedOutput: `Dashboard unlocked\nLoading lessons...\nNavigation ready`,
          lineByLine: [
            'Line 1 sets `logged_in` to `True`.',
            'Line 2 ends with `:`, opening a conditional block.',
            'Lines 3 and 4 are indented 4 spaces, so both run only when `logged_in` is true.',
            'Line 5 has 0 indentation, so it runs unconditionally after the block.',
          ],
        },
        {
          title: 'Example 2: Nested Indentation Levels',
          levelLabel: 'Practical Application',
          code: `has_ticket = True\nage = 16\nif has_ticket:\n    print("Ticket valid")\n    if age >= 13:\n        print("PG-13 entry allowed")`,
          expectedOutput: `Ticket valid\nPG-13 entry allowed`,
          lineByLine: [
            'First block is indented 4 spaces under `if has_ticket:`.',
            'Second `if age >= 13:` opens an inner block indented 8 spaces (`4 + 4`).',
            'Each nested block adds one more 4-space level.',
          ],
        },
        {
          title: 'Example 3: Clean Multi-Line Expressions',
          levelLabel: 'Real-World Scenario',
          code: `total_cost = (\n    120  # course book\n    + 45 # notebook\n    + 35 # pens\n)\nprint("Total cost:", total_cost)`,
          expectedOutput: `Total cost: 200`,
          lineByLine: [
            'Wrapping an arithmetic expression inside `(...)` allows clean multi-line formatting.',
            'Each line inside parentheses can even carry an inline `# comment`.',
            'Line 6 prints the computed total `200`.',
          ],
        },
      ],
      realWorldApplications: [
        {
          title: 'Readable Team Codebases',
          description: 'Consistent 4-space indentation lets any developer read nested business rules at a glance.',
        },
        {
          title: 'Multi-Line Configuration & Data',
          description: 'Parentheses and brackets let teams format long API payloads and math formulas cleanly.',
        },
      ],
      commonMistakes: [
        {
          title: 'Missing Indentation After Colon',
          errorType: 'IndentationError',
          incorrectCode: `if True:\nprint("Hello")`,
          whyIncorrect: 'Python expects at least one indented line immediately after `:`.',
          correctedCode: `if True:\n    print("Hello")`,
          explanation: 'Indent `print("Hello")` by 4 spaces.',
        },
        {
          title: 'Unexpected Extra Leading Space',
          errorType: 'IndentationError',
          incorrectCode: `x = 10\n x = 20\nprint(x)`,
          whyIncorrect: 'Line 2 has 1 extra space even though no block was opened.',
          correctedCode: `x = 10\nx = 20\nprint(x)`,
          explanation: 'Align top-level statements evenly at column 0.',
        },
        {
          title: 'Forgetting the Trailing Colon',
          errorType: 'SyntaxError',
          incorrectCode: `if 5 > 2\n    print("Five is bigger")`,
          whyIncorrect: 'Header statements (`if`, `for`, `def`) must end with `:`.',
          correctedCode: `if 5 > 2:\n    print("Five is bigger")`,
          explanation: 'Adding `:` completes the `if` header syntax.',
        },
      ],
      bestPractices: [
        'Always use 4 spaces per indentation level (never mix Tab and Space).',
        'Follow PEP 8: keep lines under ~79–100 characters using parentheses for wrapping.',
        'Use blank lines between unrelated sections of logic to improve visual clarity.',
      ],
      tipsAndTricks: [
        'Pressing Tab in modern code editors inserts 4 spaces automatically—keep it uniform everywhere.',
      ],
      warningsAndLimitations: [
        'Python is strictly case-sensitive: `True`, `true`, and `TRUE` are completely different tokens.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does this code print when `ready = False`?',
          codeSnippet: `ready = False\nif ready:\n    print("A")\nprint("B")`,
          hint: 'Only line 3 is indented under `if ready:`.',
          solution: `B`,
          explanation: '`"A"` is indented inside the `if` block so it is skipped; `"B"` is unindented outside so it always prints.',
        },
        {
          type: 'Find Error',
          difficulty: 'Easy',
          question: 'Identify and fix both syntax issues:',
          codeSnippet: `score = 90\nif score > 80\nprint("Great!")`,
          hint: 'Check line 2 ending and line 3 indentation.',
          solution: `score = 90\nif score > 80:\n    print("Great!")`,
          explanation: 'Added missing colon `:` on line 2 and 4-space indentation on line 3.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          question: 'Add the missing character at the end of the `if` header.',
          codeTemplate: `if 50 > 25____\n    print("Yes")`,
          hint: 'Header statements always end with this punctuation.',
          solution: ':',
          explanation: 'Python header statements (`if`, `for`, `def`) require a trailing colon `:`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Python defines code blocks by consistent 4-space indentation after a colon `:`.',
          'Dedenting back to the outer column closes the block automatically.',
          'Statements end at newlines; long expressions can wrap inside `(...)`, `[...]`, or `{...}`.',
        ],
        keySyntax: ['if condition:\n    indented_body()', 'total = (10 + 20\n         + 30)'],
      },
    },
    quiz: [
      {
        prompt: 'How does Python define blocks of code inside loops or conditionals?',
        options: ['Curly braces { }', 'begin / end keywords', 'Consistent indentation', 'Semicolons ;'],
        correctOptionIndex: 2,
        explanation: 'Python enforces block structure through indentation (PEP 8 recommends 4 spaces).',
      },
      {
        prompt: 'Which error occurs if indentation is missing after a colon?',
        options: ['ValueError', 'IndentationError', 'TypeError', 'NameError'],
        correctOptionIndex: 1,
        explanation: 'Missing or inconsistent indentation raises an IndentationError.',
      },
    ],
  },
  {
    slug: 'variables',
    moduleSlug: 'python-basics',
    moduleTitle: 'Python Basics',
    title: 'Variables',
    topicCategory: 'variables',
    orderIndex: 4,
    durationMinutes: 15,
    xpReward: 25,
    explanation:
      'A variable is a named label pointing to a value stored in computer memory. You create and update variables using `=`, allowing your program to remember, reuse, and update information dynamically.',
    realLifeExample:
      'Think of a variable like a labeled jar in a kitchen: the sticker `sugar_grams` tells you what is inside, and you can refill or empty the jar without changing its label.',
    codeExample: `student_name = "Aarav"\nlessons_done = 4\nlessons_done = lessons_done + 1\nprint(student_name, "completed", lessons_done, "lessons")`,
    expectedOutput: `Aarav completed 5 lessons`,
    stepByStep: [
      '`student_name` binds the label to `"Aarav"`.',
      '`lessons_done` starts at `4`, then updates to `5`.',
      '`print()` displays the current values held by both variables.',
    ],
    practicePrompt: 'Create variables `course = "Python"` and `xp = 100`, add 50 to `xp`, and print both.',
    practiceStarterCode: `# Define course and xp below\n`,
    practiceSolution: `course = "Python"\nxp = 100\nxp = xp + 50\nprint(course, xp)`,
    richContent: {
      learningObjectives: [
        'Create and reassign variables dynamically using `=`.',
        'Follow Python’s identifier rules and PEP 8 `snake_case` naming conventions.',
        'Use tuple unpacking (`a, b = 10, 20`) and in-place swapping (`a, b = b, a`).',
      ],
      whyImportant:
        'Variables let programs store, update, and reuse data across calculations, user sessions, and loops.',
      detailedOverview: [
        'What is a variable? A variable is a human-readable name attached to a piece of data in memory. Instead of repeating the number `87.5` or the text `"Ananya"` across ten lines of code, you store it once in a variable like `score = 87.5` or `student = "Ananya"` and refer to that name everywhere.',
        'Why do we need variables? Real programs work with changing inputs—user scores, bank balances, shopping cart totals, and game lives. Without variables, programs could only print fixed static messages and could never remember or update state.',
        'Where are variables used? Every single Python program uses variables: storing a logged-in username, counting loop steps, holding configuration URLs, or storing intermediate math results.',
        'How do variables work internally in Python? Unlike languages where a variable is a fixed-size box of a single type, a Python variable is a reference (pointer) to an object in memory. When you run `x = 10` and later `x = "ten"`, the name `x` simply moves to point at the new string object `"ten"`.',
        'What are the important naming rules? Names may contain letters (`a-z`, `A-Z`), digits (`0-9`), and underscores (`_`), cannot start with a digit (`2score` is invalid), cannot contain spaces or hyphens, and cannot be a Python keyword (`if`, `for`, `class`). By convention, use lowercase `snake_case` like `total_marks`.',
      ],
      syntaxGuide: {
        syntax: `variable_name = value\na, b = 10, 20  # multiple assignment`,
        structureNotes:
          'The variable name always goes on the LEFT of `=`, and the value or expression goes on the RIGHT. Remember `=` means "assign", NOT mathematical equality.',
        breakdown: [
          { token: 'variable_name', meaning: 'Valid identifier following snake_case naming rules.' },
          { token: '=', meaning: 'Assignment operator: evaluates the right side and binds it to the name on the left.' },
          { token: 'value', meaning: 'Any literal (`42`, `"hi"`), expression (`x + 5`), or function result.' },
        ],
        variations: [
          'Tuple unpacking assignment: `x, y = 5, 10` assigns both in one line.',
          'Swapping variables cleanly: `a, b = b, a` swaps values without a temporary variable.',
          'Chained assignment: `score = attempts = 0` starts both at `0`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Creating and Reassigning Variables',
          levelLabel: 'Basic Understanding',
          code: `player = "Maya"\nlives = 3\nprint(player, "starts with", lives, "lives")\nlives = lives - 1\nprint(player, "now has", lives, "lives")`,
          expectedOutput: `Maya starts with 3 lives\nMaya now has 2 lives`,
          lineByLine: [
            'Line 1 assigns the text `"Maya"` to `player`.',
            'Line 2 assigns integer `3` to `lives`.',
            'Line 4 reads current `lives` (`3`), subtracts `1`, and stores `2` back into `lives`.',
          ],
        },
        {
          title: 'Example 2: Multiple Assignment & Swapping',
          levelLabel: 'Practical Application',
          code: `first_place, second_place = "Rohan", "Neha"\nprint("Before:", first_place, second_place)\nfirst_place, second_place = second_place, first_place\nprint("After:", first_place, second_place)`,
          expectedOutput: `Before: Rohan Neha\nAfter: Neha Rohan`,
          lineByLine: [
            'Line 1 assigns two variables in a single readable statement.',
            'Line 3 swaps both values simultaneously on the right before binding on the left.',
          ],
        },
        {
          title: 'Example 3: Student Marks & Percentage Calculator',
          levelLabel: 'Real-World Scenario',
          code: `student = "Kabir"\nmath_marks = 88\nscience_marks = 92\nenglish_marks = 85\ntotal = math_marks + science_marks + english_marks\npercentage = total / 3\nprint(student, "Total:", total, "| Avg:", round(percentage, 2))`,
          expectedOutput: `Kabir Total: 265 | Avg: 88.33`,
          lineByLine: [
            'Lines 1–4 store meaningful domain values with descriptive `snake_case` names.',
            'Line 5 sums the three subject variables into `total`.',
            'Line 6 calculates average and `round(..., 2)` displays 2 decimal places.',
          ],
        },
      ],
      realWorldApplications: [
        {
          title: 'E-Commerce Checkout',
          description: 'Variables store `item_price`, `quantity`, `discount_code`, and `final_total`.',
        },
        {
          title: 'Student Gradebooks',
          description: 'Schools store `student_name`, `attendance_pct`, and `gpa` in variables for calculation.',
        },
      ],
      commonMistakes: [
        {
          title: 'Starting a Variable Name With a Digit',
          errorType: 'SyntaxError',
          incorrectCode: `1st_user = "Asha"`,
          whyIncorrect: 'Python identifiers cannot begin with digits `0–9`.',
          correctedCode: `first_user = "Asha"`,
          explanation: 'Start names with a letter or underscore (`first_user` or `user_1`).',
        },
        {
          title: 'Using a Variable Before Assigning It',
          errorType: 'NameError',
          incorrectCode: `print(total_xp)\ntotal_xp = 100`,
          whyIncorrect: 'Python runs top-to-bottom, so `total_xp` does not exist yet on line 1.',
          correctedCode: `total_xp = 100\nprint(total_xp)`,
          explanation: 'Always define/assign a variable before reading it.',
        },
        {
          title: 'Putting the Expression on the Left of =',
          errorType: 'SyntaxError',
          incorrectCode: `x = 5\nx + 1 = x`,
          whyIncorrect: 'The left side of `=` must be a variable name, not a math expression.',
          correctedCode: `x = 5\nx = x + 1`,
          explanation: 'Write the target variable on the left and the formula `x + 1` on the right.',
        },
      ],
      bestPractices: [
        'Use descriptive `snake_case` names (`student_age` instead of `a` or `sa`).',
        'Write constants that should never change in `ALL_CAPS` (e.g., `MAX_ATTEMPTS = 3`).',
        'Never shadow built-in names like `list`, `str`, `sum`, or `print` as variable names.',
      ],
      tipsAndTricks: [
        'Swap two variables cleanly in one statement: `left, right = right, left`.',
      ],
      warningsAndLimitations: [
        'Unlike math equations, `x = x + 1` means "compute `x + 1` and rebind `x` to the new value".',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'Which of these variable names are invalid in Python: `user_2`, `2user`, `my-var`, `_score`, `for`?',
          hint: 'Check digits at the start, hyphens, and keywords.',
          solution: '`2user` (starts with digit), `my-var` (contains hyphen), and `for` (reserved keyword) are invalid.',
          explanation: 'Valid names use letters, digits (not first), and underscores only, and avoid Python keywords.',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does this code print?',
          codeSnippet: `a = 10\nb = a\na = 25\nprint(a, b)`,
          hint: 'Numbers are immutable; rebinding `a` leaves `b` pointing at `10`.',
          solution: `25 10`,
          explanation: 'Reassigning `a` to `25` moves `a` to a new integer without changing `b`, which still points to `10`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which assignment swaps `x` and `y` cleanly without a temporary variable?',
          options: ['x = y = x', 'x, y = y, x', 'swap(x, y)', 'x <-> y'],
          correctOptionIndex: 1,
          hint: 'Python packs the right side into a tuple first.',
          solution: 'x, y = y, x',
          explanation: 'Tuple unpacking evaluates `(y, x)` before rebinding `x` and `y`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Variables bind names on the left of `=` to objects on the right.',
          'Identifiers start with a letter or `_` and cannot be reserved Python keywords.',
          'Use `snake_case` for variables and `ALL_CAPS` for constants.',
        ],
        keySyntax: ['student_xp = 100', 'x, y = 5, 10', 'a, b = b, a'],
      },
    },
    quiz: [
      {
        prompt: 'Which variable name is valid and follows Python PEP 8 style?',
        options: ['2nd_score', 'student-name', 'total_xp', 'class'],
        correctOptionIndex: 2,
        explanation: '`total_xp` uses snake_case, does not start with a digit, and is not a reserved keyword.',
      },
      {
        prompt: 'What does `x = 10; x = "hi"` demonstrate in Python?',
        options: ['Static typing', 'Dynamic typing', 'Compilation error', 'Constant binding'],
        correctOptionIndex: 1,
        explanation: 'Python variables can be rebound to values of different types at runtime.',
      },
    ],
  },
  {
    slug: 'data-types',
    moduleSlug: 'python-basics',
    moduleTitle: 'Python Basics',
    title: 'Data Types',
    topicCategory: 'data_types',
    orderIndex: 5,
    durationMinutes: 16,
    xpReward: 25,
    explanation:
      'Every value in Python belongs to a specific data type that determines what operations can be performed on it. The fundamental scalar types are `int` (whole numbers), `float` (decimals), `str` (text), `bool` (`True`/`False`), and `NoneType` (`None`).',
    realLifeExample:
      'On a student ID card, your roll number is an integer (`104`), your GPA is a float (`3.85`), your name is a string (`"Meera"`), and active enrollment is a boolean (`True`).',
    codeExample: `age = 19\ngpa = 3.85\nname = "Meera"\nis_enrolled = True\nmiddle_name = None\n\nfor val in (age, gpa, name, is_enrolled, middle_name):\n    print(val, "->", type(val).__name__)`,
    expectedOutput: `19 -> int\n3.85 -> float\nMeera -> str\nTrue -> bool\nNone -> NoneType`,
    stepByStep: [
      '`19` has no decimal point, so it is an `int`.',
      '`3.85` has a decimal point, so it is a `float`.',
      '`type(val).__name__` reveals each object’s exact data type.',
    ],
    practicePrompt: 'Create one `int`, one `float`, one `str`, and one `bool`, then print their types.',
    practiceStarterCode: `count = 7\nprice = 19.99\nlabel = "Book"\nin_stock = True\nprint(type(count), type(price), type(label), type(in_stock))`,
    practiceSolution: `count = 7\nprice = 19.99\nlabel = "Book"\nin_stock = True\nprint(type(count), type(price), type(label), type(in_stock))`,
    richContent: {
      learningObjectives: [
        'Distinguish Python’s 5 fundamental scalar types (`int`, `float`, `str`, `bool`, `NoneType`).',
        'Inspect runtime types cleanly with `type()` and `isinstance()`.',
        'Choose the right numeric, text, or placeholder type based on real data constraints.',
      ],
      whyImportant:
        'Choosing the right data type prevents silent bugs like dropping leading zeros on postal codes or concatenating strings with numbers.',
      detailedOverview: [
        'What are data types? Data types classify values so Python knows how to store them and which operations make sense. For example, adding two numbers (`10 + 5 = 15`) is arithmetic, whereas adding two strings (`"Py" + "thon" = "Python"`) joins text.',
        'Why do we need data types? Without types, a computer would not know whether `"100"` should be treated as printable text or a number to divide by `2`. Data types prevent nonsense operations—like dividing a word by a boolean—by raising clear errors.',
        'Where are core types used? Integers (`int`) count items and ages; floats (`float`) measure prices, weights, and percentages; strings (`str`) hold names, emails, and messages; booleans (`bool`) drive `if/else` decisions; `None` represents missing or uninitialized fields.',
        'How does Python handle types internally? Python is dynamically typed and strongly typed: values carry their type on the object itself (`type(val)`), and Python refuses to silently mix incompatible types (e.g., `"5" + 2` raises `TypeError` instead of guessing).',
        'When should you choose each type? Use `int` for exact counts, `float` for measurements with fractions, `str` for any text (including phone numbers or postal codes you will not do math on), `bool` for yes/no flags, and `None` as an intentional "no value yet" placeholder.',
      ],
      syntaxGuide: {
        syntax: `whole = 42          # int\ndecimal = 3.14      # float\ntext = "Python"     # str\nflag = True         # bool (True or False)\nempty = None        # NoneType\ntype(value)         # inspect type`,
        structureNotes:
          'Python infers the data type automatically from how you write the literal value. Booleans `True`/`False` and `None` must begin with capital letters.',
        breakdown: [
          { token: 'int', meaning: 'Whole numbers of unlimited precision (`-5`, `0`, `1000000`).' },
          { token: 'float', meaning: 'Numbers containing a decimal point or scientific notation (`3.0`, `1.5e2`).' },
          { token: 'str', meaning: 'Text enclosed in single, double, or triple quotes.' },
          { token: 'bool', meaning: 'Logical truth value: strictly `True` or `False`.' },
          { token: 'None', meaning: 'Special singleton object indicating "nothing / not set".' },
        ],
        variations: [
          'Large readable numbers can use underscores: `population = 1_400_000` (still an `int`).',
          'Division with `/` always returns a `float` even when exact (`8 / 2 == 4.0`).',
          'Use `isinstance(val, int)` to check types safely in real programs.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Inspecting Basic Types with type()',
          levelLabel: 'Basic Understanding',
          code: `items = 5\nweight = 2.5\ntitle = "Python"\npassed = True\nprint(type(items), type(weight), type(title), type(passed))`,
          expectedOutput: `<class 'int'> <class 'float'> <class 'str'> <class 'bool'>`,
          lineByLine: [
            'Lines 1–4 create four variables of distinct core types.',
            'Line 5 calls `type(...)` on each and prints the Python class representation.',
          ],
        },
        {
          title: 'Example 2: How Operators Behave Differently by Type',
          levelLabel: 'Practical Application',
          code: `print(4 + 5)       # int addition\nprint("4" + "5")   # string concatenation\nprint("Hi! " * 3)  # string repetition`,
          expectedOutput: `9\n45\nHi! Hi! Hi!`,
          lineByLine: [
            'Line 1 adds two integers numerically (`9`).',
            'Line 2 joins two strings end-to-end (`"45"`), not math!',
            'Line 3 multiplies a string by an integer, repeating it 3 times.',
          ],
        },
        {
          title: 'Example 3: Product Record With None Placeholder',
          levelLabel: 'Real-World Scenario',
          code: `product = "Wireless Mouse"\nprice = 799.50\nin_stock = True\ndiscount_note = None\n\nprint(product, "| Price:", price, "| Available:", in_stock)\nprint("Has discount note?", discount_note is not None)`,
          expectedOutput: `Wireless Mouse | Price: 799.5 | Available: True\nHas discount note? False`,
          lineByLine: [
            'Combines `str`, `float`, `bool`, and `None` in one realistic product record.',
            'Checks `discount_note is not None` (the Pythonic way to test for `None`).',
          ],
        },
      ],
      realWorldApplications: [
        {
          title: 'User Profiles & Forms',
          description: 'Name (`str`), age (`int`), account balance (`float`), email verified (`bool`), deleted_at (`None`).',
        },
        {
          title: 'Sensor & IoT Telemetry',
          description: 'Device ID (`str`), temperature (`float`), alert triggered (`bool`).',
        },
      ],
      commonMistakes: [
        {
          title: 'Adding a String and a Number Directly',
          errorType: 'TypeError',
          incorrectCode: `age = 20\nprint("Age: " + age)`,
          whyIncorrect: 'Python refuses to guess whether `"Age: " + 20` should be math or text.',
          correctedCode: `age = 20\nprint("Age:", age)`,
          explanation: 'Pass comma-separated arguments to `print()`, or convert with `str(age)` / f-strings.',
        },
        {
          title: 'Writing Lowercase true or none',
          errorType: 'NameError',
          incorrectCode: `is_ready = true`,
          whyIncorrect: 'Boolean literals in Python must be capitalized (`True`, `False`, `None`).',
          correctedCode: `is_ready = True`,
          explanation: 'Capitalize `True`, `False`, and `None`.',
        },
      ],
      bestPractices: [
        'Always check `val is None` or `val is not None` instead of `== None`.',
        'Store phone numbers, zip codes, and IDs with leading zeros as `str`, not `int`.',
        'Remember `type(5.0)` is `float` even though `.0` looks like a whole number.',
      ],
      subtopics: [
        {
          title: '1. Integers (`int`) & Floats (`float`)',
          explanation: '`int` stores arbitrary-precision whole numbers (`-10`, `0`, `1_000_000`), while `float` stores decimal or scientific numbers (`3.14`, `2.5e3`).',
          syntax: 'count = 42\nprice = 19.95',
          code: `items = 1_000\nratio = 7 / 2\nprint(type(items).__name__, items)\nprint(type(ratio).__name__, ratio)`,
          expectedOutput: `int 1000\nfloat 3.5`,
          whenToUse: 'Use `int` for exact counts and indices; use `float` for measurements, weights, and `/` division results.',
        },
        {
          title: '2. Strings (`str`) & Booleans (`bool`)',
          explanation: '`str` represents immutable Unicode text in quotes, and `bool` represents logical truth values (`True` or `False`).',
          syntax: 'name = "Ada"\nis_active = True',
          code: `name = "Ada"\nis_verified = True\nprint(type(name).__name__, len(name))\nprint(type(is_verified).__name__, isinstance(True, int))`,
          expectedOutput: `str 3\nbool True`,
          whenToUse: 'Use `str` for names, messages, and formatted IDs; use `bool` for flags and conditions.',
        },
        {
          title: '3. The `NoneType` Placeholder (`None`)',
          explanation: '`None` is Python’s dedicated object meaning "no value assigned yet" — distinct from `0`, `""`, or `False`.',
          syntax: 'discount = None\nif discount is None: ...',
          code: `middle_name = None\nprint(type(middle_name).__name__)\nprint("Missing?", middle_name is None)`,
          expectedOutput: `NoneType\nMissing? True`,
          whenToUse: 'Use `None` as a default return value, optional field, or uninitialized variable marker.',
        },
        {
          title: '4. Preview of Collection Types (`list`, `tuple`, `set`, `dict`)',
          explanation: 'Beyond single values, Python bundles multiple values into ordered mutable lists, immutable tuples, unique sets, and key-value dictionaries.',
          syntax: 'nums = [1, 2]\ncoords = (10, 20)\ntags = {"py"}\nuser = {"role": "student"}',
          code: `for obj in ([1, 2], (1, 2), {1, 2}, {"k": 1}):\n    print(type(obj).__name__, "->", obj)`,
          expectedOutput: `list -> [1, 2]\ntuple -> (1, 2)\nset -> {1, 2}\ndict -> {'k': 1}`,
          whenToUse: 'Use collections whenever a variable must hold multiple related items.',
        },
      ],
      comparisonTable: {
        title: 'Core Python Data Types Overview',
        headers: ['Type', 'Category', 'Mutable?', 'Example Literal'],
        rows: [
          ['`int`', 'Numeric', 'No', '`42`, `-7`, `1_000`'],
          ['`float`', 'Numeric', 'No', '`3.14`, `5.0`, `1e-3`'],
          ['`str`', 'Text Sequence', 'No', '`"CodeBloom"`, `\'py\'`'],
          ['`bool`', 'Boolean', 'No', '`True`, `False`'],
          ['`NoneType`', 'Null Marker', 'No', '`None`'],
        ],
      },
      tipsAndTricks: [
        'Underscores inside numeric literals (`1_000_000`) improve readability without changing the number.',
        'Check types safely using `isinstance(val, (int, float))` instead of comparing type names as strings.',
      ],
      warningsAndLimitations: [
        'Floats use binary floating-point representation, so `0.1 + 0.2` prints `0.30000000000000004` — use `round(..., 2)` for currency display.',
      ],
      performanceNotes: [
        'Python integers never overflow into negative wrap-around like 32-bit C ints; they expand dynamically as needed.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          hint: 'Think about what happens to `"00412"` if you run `int("00412")`.',
          question: 'Why should a postal code like `"00412"` be stored as a `str` instead of an `int`?',
          solution: 'Integers drop leading zeros (`00412` becomes `412`) and you never perform arithmetic on postal codes.',
          explanation: 'Use `str` for identifiers whose exact characters and leading zeros matter.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          hint: 'Single-slash division `/` always produces a decimal number.',
          question: 'What is `type(12 / 4).__name__` in Python 3?',
          options: ['int', 'float', 'bool', 'NoneType'],
          correctOptionIndex: 1,
          solution: 'float',
          explanation: 'True division `/` always evaluates to a `float` (`3.0`), even when exact.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          hint: 'Use Python’s built-in type-inspection function.',
          question: 'Fill in the function name to print `<class \'bool\'>`:',
          codeTemplate: `flag = False\nprint(____(flag))`,
          solution: `type`,
          explanation: '`type(flag)` returns `<class \'bool\'>`.',
        },
        {
          type: 'Find Error',
          difficulty: 'Easy',
          hint: 'Check capitalization on line 1 and operator types on line 2.',
          question: 'Fix the two errors in this snippet:',
          codeSnippet: `ready = false\nprint("Status: " + 100)`,
          solution: `ready = False\nprint("Status:", 100)`,
          explanation: '`false` must be `False`, and `"Status: " + 100` raised `TypeError`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Core scalar types in Python are `int`, `float`, `str`, `bool`, and `NoneType`.',
          'Python is dynamically typed (no manual type keywords) yet strongly typed (no silent `"5" + 2`).',
          'Compare against `None` using `is None` / `is not None`.',
        ],
        keyDefinitions: [
          { term: 'Dynamic Typing', definition: 'Variables bind to objects at runtime without pre-declaring type names.' },
          { term: 'None', definition: 'Python’s singleton placeholder indicating an absent value.' },
        ],
        keySyntax: ['type(x)', 'isinstance(x, int)', 'val is None'],
        mainConcepts: ['int & float', 'str', 'bool', 'NoneType', 'type() inspection'],
      },
    },
    quiz: [
      {
        questionType: 'mcq',
        prompt: 'What is the output of `print(type(5.0))`?',
        options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'decimal'>"],
        correctOptionIndex: 1,
        explanation: 'Any numeric literal with a decimal point is a float in Python.',
      },
      {
        questionType: 'mcq',
        prompt: 'Which value represents the absence of a value in Python?',
        options: ['null', 'undefined', 'None', 'nil'],
        correctOptionIndex: 2,
        explanation: 'Python uses `None` (capital N) to represent no value.',
      },
      {
        questionType: 'output_prediction',
        prompt: 'What does `print(type("42").__name__, "4" + "2")` display?',
        options: ['int 6', 'str 42', 'str 6', 'TypeError'],
        correctOptionIndex: 1,
        explanation: '`"42"` is a `str`, and `"4" + "2"` concatenates two strings into `"42"`.',
      },
    ],
  },
  {
    slug: 'type-conversion',
    moduleSlug: 'python-basics',
    moduleTitle: 'Python Basics',
    title: 'Type Conversion',
    topicCategory: 'data_types',
    orderIndex: 6,
    durationMinutes: 15,
    xpReward: 25,
    explanation:
      'Type conversion (casting) transforms a value from one data type into another. Python performs safe implicit conversion in mixed numeric math (`int + float -> float`) and provides explicit functions `int()`, `float()`, `str()`, and `bool()` for deliberate conversion.',
    realLifeExample:
      'When a customer types `"3"` into a website quantity box, the browser sends it as text `"3"`. Before multiplying by the unit price, you explicitly convert `"3"` into the integer `3` using `int()`.',
    codeExample: `raw_price = "49.50"\nqty = "3"\n\ntotal = float(raw_price) * int(qty)\nprint("Total: $" + str(total))\nprint("Whole dollars:", int(total))`,
    expectedOutput: `Total: $148.5\nWhole dollars: 148`,
    stepByStep: [
      '`float("49.50")` converts the text `"49.50"` to `49.5`.',
      '`int("3")` converts `"3"` to integer `3`.',
      '`int(148.5)` truncates the decimal toward zero, giving `148`.',
    ],
    practicePrompt: 'Convert `a = "15"` and `b = "27"` to integers, add them, and print the sum.',
    practiceStarterCode: `a = "15"\nb = "27"\n# Convert and print sum\n`,
    practiceSolution: `a = "15"\nb = "27"\nprint(int(a) + int(b))`,
    richContent: {
      learningObjectives: [
        'Distinguish implicit numeric widening (`int + float`) from explicit type casting.',
        'Convert between `int()`, `float()`, `str()`, and `bool()` safely.',
        'Avoid `ValueError` when casting decimal strings like `"12.5"` to `int`.',
      ],
      whyImportant:
        'Text from user input, CSV rows, and web APIs arrives as strings—converting cleanly unlocks math and validation.',
      detailedOverview: [
        'What is type conversion? Type conversion is the process of turning a value of one data type into another—for instance, converting the string `"25"` into the integer `25`, or the integer `99` into the string `"99"`.',
        'Why do we need it? User inputs (`input()`), CSV files, and web APIs frequently give us numbers as strings (`"42"`), while printing messages or building URLs often requires turning numbers back into text (`str(42)`).',
        'How does it work in Python? Python supports two kinds of conversion: 1) Implicit conversion, where Python automatically widens `int` + `float` to `float` (`3 + 2.5 -> 5.5`) without losing precision; and 2) Explicit conversion (type casting), where you call `int()`, `float()`, `str()`, or `bool()`.',
        'What are the important rules? `int("42")` works, but `int("4.8")` raises `ValueError` because `"4.8"` is not a whole-number string—use `int(float("4.8"))` instead. Also note that `int(3.99)` truncates to `3` rather than rounding to `4` (use `round(3.99)` to round).',
        'When should you convert types? Convert user input right when you receive it, validate or catch `ValueError` if text might be non-numeric, and avoid concatenating numbers to strings with `+` when f-strings can format them cleanly.',
      ],
      syntaxGuide: {
        syntax: `int(value)    # convert to whole number\nfloat(value)  # convert to decimal\nstr(value)    # convert to text\nbool(value)   # convert to True or False`,
        structureNotes:
          'Casting functions create and return a new converted value; they do not mutate the original variable unless you reassign it.',
        breakdown: [
          { token: 'int(x)', meaning: 'Converts numeric strings (`"7"`) or floats (`7.9 -> 7`) to integer.' },
          { token: 'float(x)', meaning: 'Converts integers (`7 -> 7.0`) or decimal strings (`"7.25"`) to float.' },
          { token: 'str(x)', meaning: 'Converts any Python value into its readable string representation.' },
          { token: 'bool(x)', meaning: 'Returns `False` for `0`, `0.0`, `""`, `None`, empty collections; `True` for everything else.' },
        ],
        variations: [
          'Convert decimal strings safely to int: `int(float("19.8"))` -> `19`.',
          'Base conversion with `int("1010", 2)` parses binary `"1010"` into `10`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Implicit vs Explicit Numeric Conversion',
          levelLabel: 'Basic Understanding',
          code: `whole = 5\ndecimal = 2.5\nmixed = whole + decimal  # implicit int -> float\nprint("Mixed:", mixed, type(mixed).__name__)\nprint("Truncated int:", int(mixed))`,
          expectedOutput: `Mixed: 7.5 float\nTruncated int: 7`,
          lineByLine: [
            'Line 3 adds `int` and `float`; Python implicitly promotes `5` to `5.0` so `.5` is not lost.',
            'Line 5 explicitly casts `7.5` with `int()`, dropping the `.5` fractional part.',
          ],
        },
        {
          title: 'Example 2: Truthy and Falsy Conversion with bool()',
          levelLabel: 'Practical Application',
          code: `print(bool(0), bool(42))\nprint(bool(""), bool("CodeBloom"))\nprint(bool([]), bool([1]))`,
          expectedOutput: `False True\nFalse True\nFalse True`,
          lineByLine: [
            'Zero (`0`) and empty values (`""`, `[]`) are "falsy" and convert to `False`.',
            'Any non-zero number or non-empty string/list is "truthy" and converts to `True`.',
          ],
        },
        {
          title: 'Example 3: Parsing Form Inputs into a Discounted Order',
          levelLabel: 'Real-World Scenario',
          code: `unit_price_text = "199.99"\nqty_text = "2"\nhas_coupon = bool("SAVE10")\n\nsubtotal = float(unit_price_text) * int(qty_text)\ndiscount = 50.0 if has_coupon else 0.0\nfinal_amount = round(subtotal - discount, 2)\nprint("Final Payable: $" + str(final_amount))`,
          expectedOutput: `Final Payable: $349.98`,
          lineByLine: [
            'Lines 1–2 simulate text values received from an HTML form.',
            'Line 5 converts text to `float` and `int` before multiplying.',
            'Line 7 converts the rounded float back to `str` for concatenation.',
          ],
        },
      ],
      realWorldApplications: [
        {
          title: 'Form & CSV Data Ingestion',
          description: 'Data read from CSV files arrives as strings and must be cast to `int`/`float` before averaging.',
        },
        {
          title: 'Input Truthiness Checks',
          description: 'Checking `if bool(username):` (or simply `if username:`) detects blank form submissions.',
        },
      ],
      commonMistakes: [
        {
          title: 'Passing a Decimal String Directly to int()',
          errorType: 'ValueError',
          incorrectCode: `num = int("12.5")`,
          whyIncorrect: '`int()` only accepts whole-number digits when given a string.',
          correctedCode: `num = int(float("12.5"))`,
          explanation: 'Parse `"12.5"` as `float` first, then convert to `int` (or `round()`).',
        },
        {
          title: 'Passing Non-Numeric Text to int()',
          errorType: 'ValueError',
          incorrectCode: `score = int("ninety")`,
          whyIncorrect: '`"ninety"` has no numeric digits for `int()` to parse.',
          correctedCode: `score = int("90")`,
          explanation: 'Ensure strings contain valid numeric digits (or validate with `.isdigit()` / `try-except`).',
        },
      ],
      bestPractices: [
        'Use `round(x)` when you want nearest rounding, not `int(x)` which always chops toward zero.',
        'Keep original raw strings if you need to display them later, or convert once at the boundary.',
        'Prefer f-strings `f"{total}"` over manual `"Total: " + str(total)` concatenation.',
      ],
      tipsAndTricks: [
        'Convert decimal text cleanly to integer in two steps: `int(float("19.8"))` -> `19`.',
      ],
      warningsAndLimitations: [
        '`bool("False")` returns `True` because `"False"` is a non-empty string!',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What is printed by `print(int("8") + float("2.5"))`?',
          hint: '`int + float` widens automatically to `float`.',
          solution: `10.5`,
          explanation: '`int("8")` is `8`, `float("2.5")` is `2.5`, and `8 + 2.5` implicitly becomes `float` `10.5`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'What does `int(3.99)` return in Python?',
          options: ['4', '3', '3.0', 'ValueError'],
          correctOptionIndex: 1,
          hint: '`int()` chops decimals toward zero rather than rounding.',
          solution: '3',
          explanation: '`int(3.99)` truncates the `.99` fraction and returns `3`.',
        },
        {
          type: 'Write Code',
          difficulty: 'Medium',
          question: 'Given `a = "25"` and `b = "4"`, print their division result and their string concatenation side by side.',
          codeTemplate: `a = "25"\nb = "4"\nprint(int(a) / int(b), a + b)`,
          hint: 'Cast for division, keep strings for `+`.',
          solution: `a = "25"\nb = "4"\nprint(int(a) / int(b), a + b)`,
          explanation: '`int("25") / int("4")` gives `6.25`, while `"25" + "4"` gives `"254"`.',
        },
      ],
      summary: {
        revisionNotes: [
          'Implicit conversion widens `int + float` automatically to `float`.',
          'Explicit casting uses `int()`, `float()`, `str()`, and `bool()`.',
          '`int("3.14")` fails—cast with `float()` first when decimal points are present.',
        ],
        keySyntax: ['int("42")', 'float("3.5")', 'str(100)', 'bool("")  # False'],
      },
    },
    quiz: [
      {
        prompt: 'What happens when you run `int("4.8")` directly?',
        options: ['Returns 4', 'Returns 5', 'Raises ValueError', 'Returns 4.8'],
        correctOptionIndex: 2,
        explanation: 'int() cannot directly parse a string with a decimal point; use int(float("4.8")).',
      },
      {
        prompt: 'What is `bool("")` in Python?',
        options: ['True', 'False', 'None', 'TypeError'],
        correctOptionIndex: 1,
        explanation: 'An empty string is falsy, so bool("") evaluates to False.',
      },
    ],
  },
  {
    slug: 'operators',
    moduleSlug: 'python-basics',
    moduleTitle: 'Python Basics',
    title: 'Operators',
    topicCategory: 'operators',
    orderIndex: 7,
    durationMinutes: 16,
    xpReward: 25,
    explanation:
      'Operators are special symbols and keywords (`+`, `-`, `*`, `/`, `//`, `%`, `**`, `==`, `!=`, `and`, `or`, `not`, `in`) that combine or compare values to produce new results.',
    realLifeExample:
      'Splitting 17 pizza slices equally among 5 friends uses floor division (`17 // 5 = 3` slices each) and modulo (`17 % 5 = 2` slices left over).',
    codeExample: `slices = 17\nfriends = 5\nprint("Each gets:", slices // friends)\nprint("Leftover:", slices % friends)\nprint("2 to the 5th:", 2 ** 5)\nprint("Eligible:", slices >= 10 and friends > 0)`,
    expectedOutput: `Each gets: 3\nLeftover: 2\n2 to the 5th: 32\nEligible: True`,
    stepByStep: [
      '`//` performs integer floor division, dropping the remainder.',
      '`%` computes the remainder after division.',
      '`and` evaluates to `True` only when both conditions hold.',
    ],
    practicePrompt: 'Check if `num = 42` is even AND between 10 and 100 (inclusive), printing `True` or `False`.',
    practiceStarterCode: `num = 42\n# Print True if num is even and in 10..100\n`,
    practiceSolution: `num = 42\nprint(num % 2 == 0 and 10 <= num <= 100)`,
    richContent: {
      learningObjectives: [
        'Use all 7 categories of Python operators: Arithmetic, Assignment, Comparison, Logical, Identity, Membership, and Bitwise.',
        'Predict exact results using Python operator precedence and short-circuit boolean rules.',
        'Distinguish `/` vs `//`, `==` vs `is`, and `=` vs `==` in practical expressions.',
      ],
      whyImportant:
        'Operators power every calculation, eligibility check, search membership test, and loop counter across real Python software.',
      detailedOverview: [
        'What are operators? Operators are the action symbols of Python: they take one or two values (called operands) and compute a new value—such as arithmetic sums, comparisons, or logical combinations.',
        'Why do we need different categories of operators? Programs do more than just add numbers. They must check equality (`score == 100`), test multiple conditions together (`is_logged_in and has_badge`), update counters concisely (`xp += 25`), and check membership (`"py" in "python"`).',
        'How does Python evaluate operators? Python follows strict operator precedence (similar to PEMDAS in math): parentheses `()` first, then exponents `**`, then `*`, `/`, `//`, `%`, then `+` and `-`, then comparisons (`==`, `<`, `>`), then `not`, `and`, and finally `or`.',
        'What makes Python operators special? Python provides `//` for exact floor division alongside `/` for float division, `**` for exponentiation, and clean chained comparisons like `10 <= age <= 18` that read like natural math.',
        'When should you use each? Use `%` for divisibility/even-odd checks (`n % 2 == 0`), `+=` for clean counter increments, `and`/`or` to combine booleans, and `()` whenever precedence might look ambiguous to a human reader.',
      ],
      syntaxGuide: {
        syntax: `# Arithmetic: +  -  *  /  //  %  **\n# Comparison: ==  !=  <  >  <=  >=\n# Logical:    and  or  not\n# Assignment: =  +=  -=  *=  /=\n# Membership: in  not in`,
        structureNotes:
          'Arithmetic operators return numbers; comparison, logical, and membership operators return `True` or `False` (booleans).',
        breakdown: [
          { token: '/ vs //', meaning: '`/` always gives a float (`7 / 2 == 3.5`); `//` floors toward negative infinity (`7 // 2 == 3`).' },
          { token: '%', meaning: 'Modulo returns the division remainder (`7 % 2 == 1`).' },
          { token: '**', meaning: 'Exponentiation (`3 ** 2 == 9`).' },
          { token: '== vs =', meaning: '`=` assigns a variable; `==` tests whether two values are equal.' },
          { token: 'and / or / not', meaning: 'Combines or flips boolean conditions using short-circuit evaluation.' },
        ],
        variations: [
          'Chained comparisons: `0 <= score <= 100` is equivalent to `score >= 0 and score <= 100`.',
          'Short-circuiting: in `A and B`, if `A` is `False`, Python skips evaluating `B`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Arithmetic & Assignment Shortcuts',
          levelLabel: 'Basic Understanding',
          code: `xp = 100\nxp += 50\nprint("XP:", xp)\nprint("Division:", 10 / 4, "| Floor:", 10 // 4, "| Rem:", 10 % 4)`,
          expectedOutput: `XP: 150\nDivision: 2.5 | Floor: 2 | Rem: 2`,
          lineByLine: [
            '`xp += 50` is shorthand for `xp = xp + 50`.',
            '`10 / 4` gives `2.5`, `10 // 4` gives `2`, and `10 % 4` gives remainder `2`.',
          ],
        },
        {
          title: 'Example 2: Logical & Membership Operators',
          levelLabel: 'Practical Application',
          code: `age = 21\nhas_id = True\nallowed_roles = ["student", "mentor"]\nrole = "student"\n\ncan_enter = age >= 18 and has_id and (role in allowed_roles)\nprint("Entry allowed:", can_enter)`,
          expectedOutput: `Entry allowed: True`,
          lineByLine: [
            '`age >= 18` is `True` and `has_id` is `True`.',
            '`role in allowed_roles` checks list membership (`True`).',
            '`and` combines all three checks into a single boolean.',
          ],
        },
        {
          title: 'Example 3: Converting Total Seconds to Hours, Minutes, Seconds',
          levelLabel: 'Real-World Scenario',
          code: `total_seconds = 3725\nhours = total_seconds // 3600\nremaining = total_seconds % 3600\nminutes = remaining // 60\nseconds = remaining % 60\nprint(f"{hours}h {minutes}m {seconds}s")`,
          expectedOutput: `1h 2m 5s`,
          lineByLine: [
            '`3725 // 3600` extracts `1` full hour.',
            '`3725 % 3600` keeps the leftover `125` seconds.',
            '`125 // 60` gives `2` minutes and `125 % 60` gives `5` seconds.',
          ],
        },
      ],
      realWorldApplications: [
        {
          title: 'Pagination & Grids',
          description: 'Calculating page counts (`(total + per_page - 1) // per_page`) and alternating row colors (`i % 2 == 0`).',
        },
        {
          title: 'Access & Eligibility Rules',
          description: 'Combining conditions like `is_verified and not is_banned`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Using = Instead of == in a Comparison',
          errorType: 'SyntaxError',
          incorrectCode: `x = 10\nif x = 10:\n    print("Equal")`,
          whyIncorrect: '`=` is assignment, which cannot sit inside an `if` condition.',
          correctedCode: `x = 10\nif x == 10:\n    print("Equal")`,
          explanation: 'Always use double equals `==` to compare values.',
        },
        {
          title: 'Dividing by Zero',
          errorType: 'ZeroDivisionError',
          incorrectCode: `print(100 / 0)`,
          whyIncorrect: 'Division or modulo by `0` is mathematically undefined.',
          correctedCode: `divisor = 4\nif divisor != 0:\n    print(100 / divisor)`,
          explanation: 'Guard division when the denominator might be `0`.',
        },
      ],
      bestPractices: [
        'Use parentheses `(...)` in complex math or boolean expressions so intent is unmistakable.',
        'Prefer `not is_empty` over `is_empty == False` for clean Python style.',
        'Use `//` whenever you specifically need an integer quotient (e.g., array midpoints).',
      ],
      subtopics: [
        {
          title: '1. Arithmetic Operators (`+`, `-`, `*`, `/`, `//`, `%`, `**`)',
          explanation: 'Perform numerical calculations on `int` and `float` values. Python includes `/` (float division), `//` (floor integer division), `%` (remainder), and `**` (power).',
          syntax: 'a + b, a - b, a * b, a / b, a // b, a % b, a ** b',
          code: `print("17 / 5 =", 17 / 5)\nprint("17 // 5 =", 17 // 5)\nprint("17 % 5 =", 17 % 5)\nprint("2 ** 4 =", 2 ** 4)`,
          expectedOutput: `17 / 5 = 3.4\n17 // 5 = 3\n17 % 5 = 2\n2 ** 4 = 16`,
          whenToUse: 'Use `%` for even/odd checks (`n % 2 == 0`), `//` for whole quotients/pagination, and `**` for powers.',
        },
        {
          title: '2. Assignment Operators (`=`, `+=`, `-=`, `*=`, `/=`, `//=`, `%=`, `**=`)',
          explanation: 'Store or update variable values in place concisely (`xp += 25` means `xp = xp + 25`).',
          syntax: 'x = 10; x += 5; x *= 2',
          code: `score = 50\nscore += 20\nscore *= 2\nscore //= 3\nprint("Updated score:", score)`,
          expectedOutput: `Updated score: 46`,
          whenToUse: 'Use compound assignments inside loops and accumulators to keep updates clean and readable.',
        },
        {
          title: '3. Comparison Operators (`==`, `!=`, `>`, `<`, `>=`, `<=`)',
          explanation: 'Compare two values and always evaluate to `True` or `False`. Supports natural Python chaining like `10 <= age <= 18`.',
          syntax: 'a == b, a != b, a > b, low <= x <= high',
          code: `age = 16\nprint("Is 16?", age == 16)\nprint("Not 18?", age != 18)\nprint("Teenager?", 13 <= age <= 19)`,
          expectedOutput: `Is 16? True\nNot 18? True\nTeenager? True`,
          whenToUse: 'Use inside `if`, `elif`, and `while` conditions to branch execution.',
        },
        {
          title: '4. Logical Operators (`and`, `or`, `not`)',
          explanation: 'Combine or invert boolean conditions using short-circuit evaluation.',
          syntax: 'cond1 and cond2 | cond1 or cond2 | not cond',
          code: `has_ticket = True\nis_vip = False\nprint("Can board:", has_ticket or is_vip)\nprint("VIP lounge:", has_ticket and is_vip)\nprint("Denied:", not has_ticket)`,
          expectedOutput: `Can board: True\nVIP lounge: False\nDenied: False`,
          whenToUse: 'Use `and` when ALL checks must hold, `or` when ANY check suffices, and `not` to flip truth values.',
        },
        {
          title: '5. Identity Operators (`is`, `is not`)',
          explanation: 'Check whether two variables point to the exact SAME object in memory — unlike `==` which compares values.',
          syntax: 'x is y | x is not None',
          code: `a = [1, 2]\nb = a\nc = [1, 2]\nprint("a == c:", a == c, "| a is c:", a is c)\nprint("a is b:", a is b)\nprint("is None:", None is None)`,
          expectedOutput: `a == c: True | a is c: False\na is b: True\nis None: True`,
          whenToUse: 'Use `is` / `is not` when checking `None` (`val is None`) or aliasing; use `==` for normal value equality.',
          differencesNote: '`a == c` is `True` because contents match, while `a is c` is `False` because they are two separate list objects.',
        },
        {
          title: '6. Membership Operators (`in`, `not in`)',
          explanation: 'Test whether an element or substring exists inside a string, list, tuple, set, or dictionary keys.',
          syntax: 'item in collection | sub not in text',
          code: `skills = ["python", "sql", "git"]\nprint("python in skills:", "python" in skills)\nprint("rust not in skills:", "rust" not in skills)\nprint("Bloom in CodeBloom:", "Bloom" in "CodeBloom")`,
          expectedOutput: `python in skills: True\nrust not in skills: True\nBloom in CodeBloom: True`,
          whenToUse: 'Use `in` / `not in` for readable keyword search, whitelist checks, and filtering.',
        },
        {
          title: '7. Bitwise Operators (`&`, `|`, `^`, `~`, `<<`, `>>`)',
          explanation: 'Operate directly on the binary bits (`0` and `1`) of integers: AND `&`, OR `|`, XOR `^`, NOT `~`, left shift `<<`, right shift `>>`.',
          syntax: 'a & b, a | b, a ^ b, a << 1, a >> 1',
          code: `x = 6   # binary 110\ny = 3   # binary 011\nprint("x & y (AND):", x & y)\nprint("x | y (OR):", x | y)\nprint("x ^ y (XOR):", x ^ y)\nprint("x << 1 (*2):", x << 1)`,
          expectedOutput: `x & y (AND): 2\nx | y (OR): 7\nx ^ y (XOR): 5\nx << 1 (*2): 12`,
          whenToUse: 'Use in binary flags/permissions, networking masks, compression, and low-level competitive algorithms.',
          differencesNote: 'Bitwise `&` and `|` act bit-by-bit on integers; logical `and` and `or` combine truthy conditions.',
        },
      ],
      comparisonTable: {
        title: 'All 7 Python Operator Categories Quick Reference',
        headers: ['Category', 'Operators', 'Example', 'Result Type'],
        rows: [
          ['Arithmetic', '`+`, `-`, `*`, `/`, `//`, `%`, `**`', '`7 // 2`', 'Number (`3`)'],
          ['Assignment', '`=`, `+=`, `-=`, `*=`, `//=`, `%=`', '`x += 4`', 'Updates variable'],
          ['Comparison', '`==`, `!=`, `>`, `<`, `>=`, `<=`', '`5 != 3`', '`bool` (`True`)'],
          ['Logical', '`and`, `or`, `not`', '`True and False`', '`bool` (`False`)'],
          ['Identity', '`is`, `is not`', '`val is None`', '`bool` (`True`/`False`)'],
          ['Membership', '`in`, `not in`', '`"py" in "python"`', '`bool` (`True`)'],
          ['Bitwise', '`&`, `|`, `^`, `~`, `<<`, `>>`', '`6 & 3`', '`int` (`2`)'],
        ],
      },
      tipsAndTricks: [
        'Use Python chained comparisons (`10 <= x <= 20`) instead of `x >= 10 and x <= 20`.',
        'Combine assignment + arithmetic with `+=` and `-=` for cleaner counter loops.',
      ],
      warningsAndLimitations: [
        'Never use `is` to compare numbers or user strings (`x is 1000`); always use `==` for value equality.',
        'Do not confuse bitwise `&` / `|` with boolean `and` / `or` inside `if` conditions.',
      ],
      performanceNotes: [
        'Membership checks (`x in my_set`) are near-instant O(1) on sets/dicts vs linear O(n) on lists.',
      ],
      exercises: [
        {
          type: 'MCQ',
          difficulty: 'Easy',
          hint: 'Think about identity (`is`) vs membership (`in`).',
          question: 'Which operator checks whether `"a"` exists inside `["a", "b", "c"]`?',
          options: ['is', 'in', '==', '&'],
          correctOptionIndex: 1,
          solution: 'in',
          explanation: 'The membership operator `in` tests if an element belongs to a collection.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Easy',
          hint: 'Use Python’s exponent operator.',
          question: 'Complete the operator so `3 ____ 2` equals `9`:',
          codeTemplate: `print(3 ____ 2)`,
          solution: `**`,
          explanation: '`**` computes powers (`3 ** 2 == 9`).',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          hint: 'Apply exponentiation before multiplication, then addition.',
          question: 'What does `print(2 + 3 * 4 ** 2)` print?',
          solution: `50`,
          explanation: 'Precedence: `4 ** 2 = 16`, then `3 * 16 = 48`, then `2 + 48 = 50`.',
        },
        {
          type: 'Find Error',
          difficulty: 'Easy',
          hint: 'Look at how equality is written on line 2.',
          question: 'Fix the comparison bug:',
          codeSnippet: `marks = 75\nprint(marks = 75)`,
          solution: `marks = 75\nprint(marks == 75)`,
          explanation: 'Equality testing requires `==`, whereas `=` attempts a keyword argument in `print()`.',
        },
        {
          type: 'Problem Solving',
          difficulty: 'Medium',
          hint: 'Combine `//` and `%` for integer quotient and remainder.',
          question: 'Given `coins = 28` and `players = 6`, print how many coins each player receives equally and how many remain.',
          solution: `coins = 28\nplayers = 6\nprint("Each:", coins // players, "| Left:", coins % players)`,
          explanation: '`28 // 6` is `4` coins each, and `28 % 6` leaves `4` coins.',
        },
      ],
      summary: {
        revisionNotes: [
          'Python offers 7 operator groups: Arithmetic, Assignment, Comparison, Logical, Identity, Membership, Bitwise.',
          'Precedence order: `()` > `**` > `* / // %` > `+ -` > comparisons/`in`/`is` > `not` > `and` > `or`.',
          'Use `==` for value equality and `is` only for `None` or object identity checks.',
        ],
        keyDefinitions: [
          { term: 'Short-Circuiting', definition: 'Skipping the right side of `and`/`or` once the left side already determines the result.' },
          { term: 'Modulo (%)', definition: 'Returns the division remainder (`17 % 5 == 2`).' },
        ],
        keySyntax: ['a // b, a % b, a ** b', 'low <= x <= high', 'x in items', 'x is None'],
        mainConcepts: ['7 operator categories', 'Operator precedence', 'Short-circuit logic', '== vs is'],
      },
    },
    quiz: [
      {
        questionType: 'mcq',
        prompt: 'What is the result of `15 // 4` in Python?',
        options: ['3.75', '3', '4', '3.0'],
        correctOptionIndex: 1,
        explanation: 'Floor division // discards the fractional remainder and returns 3.',
      },
      {
        questionType: 'mcq',
        prompt: 'Which operator checks value equality in Python?',
        options: ['=', '===', '==', 'eq'],
        correctOptionIndex: 2,
        explanation: '= is assignment while == checks equality.',
      },
      {
        questionType: 'output_prediction',
        prompt: 'What does `print("py" in "python", [1] is [1])` display?',
        options: ['True True', 'True False', 'False False', 'TypeError'],
        correctOptionIndex: 1,
        explanation: '`"py"` is a substring of `"python"` (`True`), while two separate list literals `[1]` are distinct objects (`is` returns `False`).',
      },
    ],
  },
  {
    slug: 'input-and-output',
    moduleSlug: 'python-basics',
    moduleTitle: 'Python Basics',
    title: 'Input and Output',
    topicCategory: 'basics',
    orderIndex: 8,
    durationMinutes: 15,
    xpReward: 25,
    explanation:
      'Input and Output (I/O) let your program communicate with users: `input()` reads text typed by the user, while `print()` and f-strings (`f"..."`) display clean, formatted results.',
    realLifeExample:
      'An ATM asks for your PIN or withdrawal amount (`input()`) and prints a neat receipt (`f"Balance: {balance:.2f}"`) showing exact decimals.',
    codeExample: `name = "Priya"\nbalance = 1250.5\nprint(f"Hello {name}, your balance is {balance:.2f} USD")\nprint("2026", "12", "03", sep="-")`,
    expectedOutput: `Hello Priya, your balance is 1250.50 USD\n2026-12-03`,
    stepByStep: [
      'f-strings embed variable values directly inside `{...}`.',
      '`:.2f` formats numbers to exactly 2 decimal places.',
      '`sep="-"` joins multiple arguments with hyphens instead of spaces.',
    ],
    practicePrompt: 'Use an f-string to print `"Student: Riya | Score: 95%"` from variables `student` and `score`.',
    practiceStarterCode: `student = "Riya"\nscore = 95\n`,
    practiceSolution: `student = "Riya"\nscore = 95\nprint(f"Student: {student} | Score: {score}%")`,
    richContent: {
      learningObjectives: [
        'Read user input cleanly using `input()` and cast numeric text immediately.',
        'Format variables, expressions, and decimals cleanly with f-strings (`f"{val:.2f}"`).',
        'Control spacing and line endings in `print()` using `sep` and `end`.',
      ],
      whyImportant:
        'Clear input parsing and well-formatted output turn raw scripts into readable, user-friendly CLI tools and reports.',
      detailedOverview: [
        'What are Input and Output? Input is data entering your program (such as text typed by a user via `input()`), and Output is information sent back out to the user (such as console text displayed via `print()`).',
        'Why do we need formatted output? Raw numbers like `88.333333333` or messy unspaced text look unprofessional and hard to read. Python’s f-strings (`f"..."`) and `print()` options (`sep`, `end`) let you build clear reports, tables, and user prompts effortlessly.',
        'How does `input()` work internally? When Python reaches `input("Enter name: ")`, it prints the prompt, pauses the program, waits for the user to press Enter, and ALWAYS returns what they typed as a `str`—even if they typed digits like `25`.',
        'How does `print()` work? `print(*objects, sep=" ", end="\\n")` accepts any number of values, converts each to string, inserts `sep` between them, and finishes with `end` (which defaults to a newline).',
        'What are the important rules? Always cast `input()` with `int()` or `float()` when expecting numbers, never forget the `f` before quotes when using `{variable}` inside strings, and escape literal braces if needed.',
      ],
      syntaxGuide: {
        syntax: `user_text = input("Prompt: ")\nnum = int(input("Enter number: "))\nprint(f"Result: {num:.2f}", sep=" | ", end="\\n")`,
        structureNotes:
          'Place `f` immediately before the opening quote of an f-string; expressions inside `{...}` are evaluated and inserted automatically.',
        breakdown: [
          { token: 'input(prompt)', meaning: 'Displays prompt and returns typed line as a `str`.' },
          { token: 'f"...{expr}..."', meaning: 'Formatted string literal; evaluates `expr` inside curly braces.' },
          { token: ':.2f', meaning: 'Format specifier inside `{val:.2f}` for 2 decimal digits.' },
          { token: 'sep="..."', meaning: 'Separator inserted between multiple `print()` arguments (default `" "`).' },
          { token: 'end="..."', meaning: 'Character printed at the end (default `"\\n"` newline).' },
        ],
        variations: [
          'Debug printing in Python 3.8+: `print(f"{score=}")` prints `score=95`.',
          'Alignment formatting: `f"{name:<10}"` pads left-aligned to 10 characters.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Formatting with f-Strings',
          levelLabel: 'Basic Understanding',
          code: `course = "Python Basics"\nlesson_num = 8\nprint(f"Welcome to {course} - Lesson #{lesson_num}")`,
          expectedOutput: `Welcome to Python Basics - Lesson #8`,
          lineByLine: [
            'Lines 1–2 store string and integer variables.',
            'Line 3 embeds both directly inside `{course}` and `{lesson_num}` without needing `+ str(...)`.',
          ],
        },
        {
          title: 'Example 2: Customizing print() with sep and end',
          levelLabel: 'Practical Application',
          code: `print("Loading", end="... ")\nprint("Ready!")\nprint("2026", "12", "04", sep="/")`,
          expectedOutput: `Loading... Ready!\n2026/12/04`,
          lineByLine: [
            '`end="... "` keeps the cursor on the same line instead of starting a new line.',
            'Line 2 prints `"Ready!"` right after `Loading... `.',
            'Line 3 joins the three date strings using `/` as the separator.',
          ],
        },
        {
          title: 'Example 3: Formatted Invoice Line Items',
          levelLabel: 'Real-World Scenario',
          code: `item = "USB-C Cable"\nprice = 299.5\nqty = 3\ntotal = price * qty\nprint(f"{item:<14} | Qty: {qty} | Total: INR {total:.2f}")`,
          expectedOutput: `USB-C Cable    | Qty: 3 | Total: INR 898.50`,
          lineByLine: [
            '`:<14` pads `item` to 14 characters so columns stay neatly aligned.',
            '`:.2f` ensures `898.5` prints as currency `898.50`.',
          ],
        },
      ],
      realWorldApplications: [
        {
          title: 'Interactive CLI Utilities',
          description: 'Collecting user choices via `input()` and printing clean progress updates.',
        },
        {
          title: 'Financial & Grade Reports',
          description: 'Formatting decimals and aligned columns with f-strings.',
        },
      ],
      commonMistakes: [
        {
          title: 'Forgetting to Cast input() to int/float',
          errorType: 'TypeError',
          incorrectCode: `age = "20"  # simulating input()\nprint(age + 5)`,
          whyIncorrect: '`input()` returns a `str`, and you cannot add an `int` to a `str`.',
          correctedCode: `age = int("20")\nprint(age + 5)`,
          explanation: 'Wrap numeric `input()` calls in `int(...)` or `float(...)`.',
        },
        {
          title: 'Missing the f Prefix on an f-String',
          errorType: 'Logic Bug',
          incorrectCode: `name = "Asha"\nprint("Hello {name}")`,
          whyIncorrect: 'Without `f` before the quotes, Python prints the literal characters `{name}`.',
          correctedCode: `name = "Asha"\nprint(f"Hello {name}")`,
          explanation: 'Prefix the string with `f` so `{name}` evaluates to `"Asha"`.',
        },
      ],
      bestPractices: [
        'Prefer f-strings over `+` concatenation or older `%` formatting for clarity and speed.',
        'Strip accidental extra spaces from user text with `input().strip()`.',
        'Use `:.2f` whenever printing currency or percentage averages.',
      ],
      tipsAndTricks: [
        'Use debug f-strings (`print(f"{score=}")`) to print both variable name and value while debugging.',
      ],
      warningsAndLimitations: [
        'Forgetting `int()` around `input()` makes `"2" + "3"` produce `"23"` instead of `5`!',
      ],
      exercises: [
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'If a user types `42` at `val = input("Number: ")`, what is `type(val)`?',
          options: ['int', 'float', 'str', 'bool'],
          correctOptionIndex: 2,
          hint: '`input()` does not auto-convert digits.',
          solution: 'str',
          explanation: '`input()` always returns a string regardless of what characters the user typed.',
        },
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does this print?',
          codeSnippet: `print("A", "B", "C", sep="-", end="!")`,
          hint: '`sep` sits between items; `end` sits at the end.',
          solution: `A-B-C!`,
          explanation: '`sep="-"` separates items with hyphens and `end="!"` ends the line with `!`.',
        },
        {
          type: 'Fill in the Blank',
          difficulty: 'Medium',
          question: 'Format `pi = 3.14159` to 3 decimal places inside an f-string.',
          codeTemplate: `pi = 3.14159\nprint(f"Pi approx {pi:____}")`,
          hint: 'Dot followed by 3 and f.',
          solution: '.3f',
          explanation: '`:.3f` rounds and formats the float to 3 decimal digits.',
        },
      ],
      summary: {
        revisionNotes: [
          '`input()` pauses for user text and always returns a `str`.',
          'Wrap numeric inputs in `int()` or `float()` before math.',
          'Use f-strings (`f"{name}: {val:.2f}"`) for fast, readable output formatting.',
        ],
        keySyntax: ['name = input("Name: ").strip()', 'print(f"Total: {total:.2f}")'],
      },
    },
    quiz: [
      {
        prompt: 'What data type does `input()` ALWAYS return?',
        options: ['int', 'str', 'bool', 'Depends on what the user types'],
        correctOptionIndex: 1,
        explanation: 'input() always returns a string (str); cast it with int() or float() for math.',
      },
    ],
  },
  {
    slug: 'conditional-statements',
    moduleSlug: 'control-flow',
    moduleTitle: 'Control Flow',
    title: 'Conditional Statements',
    topicCategory: 'conditionals',
    orderIndex: 9,
    durationMinutes: 16,
    xpReward: 25,
    explanation:
      'Conditional statements allow a program to choose different actions depending on whether a condition evaluates to `True` or `False`. Using `if` and `else`, your code can respond intelligently to data instead of running the exact same path every time.',
    realLifeExample:
      'A smart thermostat checks `if temperature < 20:` to turn the heater ON; `else:` it turns the heater OFF.',
    codeExample: `temperature = 17\nif temperature < 20:\n    print("Heater ON")\nelse:\n    print("Heater OFF")`,
    expectedOutput: `Heater ON`,
    stepByStep: [
      'Python evaluates `temperature < 20`, which is `True` for `17`.',
      'Because the condition is `True`, the `if` block runs and `else` is skipped.',
    ],
    practicePrompt: 'Write an `if/else` checking if `age >= 18`: print `"Adult"` or `"Minor"`.',
    practiceStarterCode: `age = 20\n`,
    practiceSolution: `age = 20\nif age >= 18:\n    print("Adult")\nelse:\n    print("Minor")`,
    richContent: {
      learningObjectives: [
        'Write single-branch `if` and dual-branch `if / else` statements cleanly.',
        'Distinguish assignment `=` from equality comparison `==` inside conditions.',
        'Apply one-line ternary conditional expressions (`a if cond else b`) for concise assignments.',
      ],
      whyImportant:
        'Conditionals allow code to react dynamically to user state, thresholds, and edge cases instead of running one static path.',
      detailedOverview: [
        'What are conditional statements? Conditionals are decision gates in your program. They evaluate a boolean expression (`True` or `False`) and execute a specific block of code only when that condition holds.',
        'Why do we need them? Every interactive application makes decisions: Is the password correct? Is the cart empty? Did the student pass the exam? Without `if` and `else`, programs would run blindly from top to bottom with zero decision-making.',
        'How does `if / else` work logically? Python evaluates the expression after `if`. If it is truthy (`True`), Python runs the indented `if` block and skips `else`. If it is falsy (`False`), Python skips the `if` block and runs the `else` block instead. Exactly one of the two runs.',
        'What are the important rules? End both `if <condition>:` and `else:` with colons `:`, indent their bodies by 4 spaces, and remember `else:` NEVER takes a condition of its own.',
        'When should you use `if` vs `if/else`? Use a standalone `if` when an extra action should happen optionally (e.g., applying a bonus), and `if/else` when there are two mutually exclusive outcomes (Pass vs Fail).',
      ],
      syntaxGuide: {
        syntax: `if condition:\n    # runs when condition is True\nelse:\n    # runs when condition is False`,
        structureNotes:
          '`else` aligns vertically with `if` and handles everything that did not match the `if` condition.',
        breakdown: [
          { token: 'if', meaning: 'Keyword starting a conditional decision.' },
          { token: 'condition', meaning: 'Any expression yielding `True` or `False` (e.g., `x >= 10`).' },
          { token: ':', meaning: 'Opens the indented body block.' },
          { token: 'else:', meaning: 'Optional fallback block executed when `if` was `False`.' },
        ],
        variations: [
          'Standalone `if` without `else` when nothing needs to happen in the false case.',
          'Ternary conditional expression for short assignments: `status = "Pass" if score >= 50 else "Fail"`.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Simple Standalone if Check',
          levelLabel: 'Basic Understanding',
          code: `battery = 15\nif battery < 20:\n    print("Low battery warning!")\nprint("Phone active.")`,
          expectedOutput: `Low battery warning!\nPhone active.`,
          lineByLine: [
            '`battery < 20` evaluates to `True`.',
            'Line 3 runs because it is indented under `if`.',
            'Line 4 runs either way because it is outside the `if` block.',
          ],
        },
        {
          title: 'Example 2: Two-Way Exam Pass Check',
          levelLabel: 'Practical Application',
          code: `marks = 44\npassing_marks = 50\nif marks >= passing_marks:\n    print("Result: Passed")\nelse:\n    print("Result: Needs Retake")`,
          expectedOutput: `Result: Needs Retake`,
          lineByLine: [
            '`44 >= 50` is `False`, so Python skips the `if` branch.',
            'Execution jumps to `else:` and prints `"Result: Needs Retake"`.',
          ],
        },
        {
          title: 'Example 3: Shipping Fee Waiver at Checkout',
          levelLabel: 'Real-World Scenario',
          code: `cart_total = 620\nif cart_total >= 500:\n    shipping = 0\n    print("Free shipping unlocked!")\nelse:\n    shipping = 50\n    print("Standard shipping added.")\nprint("Payable:", cart_total + shipping)`,
          expectedOutput: `Free shipping unlocked!\nPayable: 620`,
          lineByLine: [
            'Checks whether the order qualifies for free shipping (`>= 500`).',
            'Sets `shipping` in the matching branch and prints the final payable amount afterward.',
          ],
        },
      ],
      realWorldApplications: [
        {
          title: 'Login Verification',
          description: 'Granting dashboard access if `password_valid` is `True`, else showing an error.',
        },
        {
          title: 'E-Commerce Promotions',
          description: 'Applying free shipping or coupon discounts once cart total passes a threshold.',
        },
      ],
      commonMistakes: [
        {
          title: 'Putting a Condition on else',
          errorType: 'SyntaxError',
          incorrectCode: `x = 5\nif x > 10:\n    print("Big")\nelse x <= 10:\n    print("Small")`,
          whyIncorrect: '`else` cannot have a condition—it already means "otherwise".',
          correctedCode: `x = 5\nif x > 10:\n    print("Big")\nelse:\n    print("Small")`,
          explanation: 'Remove the condition after `else` (or use `elif` if you need another condition).',
        },
        {
          title: 'Using = Instead of == in if',
          errorType: 'SyntaxError',
          incorrectCode: `role = "admin"\nif role = "admin":\n    print("Welcome")`,
          whyIncorrect: 'Single `=` is assignment, not equality comparison.',
          correctedCode: `role = "admin"\nif role == "admin":\n    print("Welcome")`,
          explanation: 'Use `==` inside conditions.',
        },
      ],
      bestPractices: [
        'Write positive, clear conditions (`if is_active:` instead of `if is_active == True:`).',
        'Keep the logic inside each branch concise and readable.',
        'Test both the `True` path and the `False` path (and boundary values like exact `50`).',
      ],
      tipsAndTricks: [
        'Use ternary expressions (`tag = "Adult" if age >= 18 else "Minor"`) only when simple—never nest ternaries.',
      ],
      warningsAndLimitations: [
        'Using `=` inside `if x = 5:` is a `SyntaxError` in Python (use `==`).',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What does this print?',
          codeSnippet: `n = 10\nif n > 10:\n    print("Above")\nelse:\n    print("Not above")`,
          hint: '`10 > 10` is strictly greater, so check carefully.',
          solution: `Not above`,
          explanation: '`10 > 10` is `False` (strictly greater), so the `else` branch executes.',
        },
        {
          type: 'Find Error',
          difficulty: 'Easy',
          question: 'Fix the syntax errors:',
          codeSnippet: `temp = 35\nif temp > 30\n    print("Hot")\nelse temp <= 30:\n    print("Mild")`,
          hint: '`else:` never carries a condition.',
          solution: `temp = 35\nif temp > 30:\n    print("Hot")\nelse:\n    print("Mild")`,
          explanation: 'Added `:` after `if temp > 30` and removed the illegal condition on `else:`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which Python ternary expression sets `fee = 0` when `is_vip` is True, else `50`?',
          options: ['fee = is_vip ? 0 : 50', 'fee = 0 if is_vip else 50', 'fee = if is_vip: 0 else 50', 'fee = 50 if is_vip else 0'],
          correctOptionIndex: 1,
          hint: 'Python reads like English: value-if-true `if` condition `else` value-if-false.',
          solution: 'fee = 0 if is_vip else 50',
          explanation: 'Python’s conditional expression syntax is `<true_val> if <cond> else <false_val>`.',
        },
      ],
      summary: {
        revisionNotes: [
          '`if condition:` runs an indented block only when `condition` is truthy.',
          '`else:` handles all remaining cases without repeating a condition.',
          'Short value assignments can use `<true_val> if <cond> else <false_val>`.',
        ],
        keySyntax: ['if score >= 50:\n    print("Pass")\nelse:\n    print("Retry")', 'label = "VIP" if xp >= 500 else "Member"'],
      },
    },
    quiz: [
      {
        prompt: 'What is printed if `x = 5` and we run `if x > 10: print("A") else: print("B")` (properly indented)?',
        options: ['A', 'B', 'AB', 'Nothing'],
        correctOptionIndex: 1,
        explanation: 'Since 5 > 10 is False, the else branch executes and prints B.',
      },
      {
        prompt: 'Can an `else:` clause take its own boolean condition in Python?',
        options: ['Yes, e.g. else x < 5:', 'No, use elif for another condition', 'Only inside functions', 'Only with integers'],
        correctOptionIndex: 1,
        explanation: '`else:` is an unconditional catch-all fallback; add `elif` whenever another condition is needed.',
      },
    ],
  },
  {
    slug: 'if-elif-else',
    moduleSlug: 'control-flow',
    moduleTitle: 'Control Flow',
    title: 'If, Elif and Else',
    topicCategory: 'conditionals',
    orderIndex: 10,
    durationMinutes: 18,
    xpReward: 30,
    explanation:
      'When a decision has three or more possible outcomes, Python lets you chain conditions with `elif` ("else if"). Python evaluates each branch strictly from top to bottom and executes ONLY the first branch that evaluates to `True`.',
    realLifeExample:
      'University grading: 90+ earns A, 75–89 earns B, 50–74 earns C, and anything below 50 requires a retake.',
    codeExample: `marks = 82\nif marks >= 90:\n    grade = "A"\nelif marks >= 75:\n    grade = "B"\nelif marks >= 50:\n    grade = "C"\nelse:\n    grade = "Needs Practice"\nprint("Grade:", grade)`,
    expectedOutput: `Grade: B`,
    stepByStep: [
      '`marks >= 90` is `False` (`82 < 90`).',
      '`marks >= 75` is `True`, so `grade = "B"` runs and remaining branches are skipped.',
    ],
    practicePrompt: 'Classify `speed = 65`: >80 `"Fast"`, 40–80 `"Normal"`, <40 `"Slow"`.',
    practiceStarterCode: `speed = 65\n`,
    practiceSolution: `speed = 65\nif speed > 80:\n    print("Fast")\nelif speed >= 40:\n    print("Normal")\nelse:\n    print("Slow")`,
    richContent: {
      learningObjectives: [
        'Chain multiple mutually exclusive decisions with `if / elif / else`.',
        'Order numeric threshold conditions cleanly so higher rules are not shadowed.',
        'Contrast `if / elif / else` ladders with multiple independent `if` statements.',
      ],
      whyImportant:
        'Ordering `elif` ladders properly prevents subtle tiering bugs in grading systems, pricing discounts, and routing logic.',
      detailedOverview: [
        'What is `if / elif / else`? `elif` (short for "else if") lets you build an ordered ladder of conditions when there are more than two possibilities. Instead of nesting multiple `if/else` blocks deeper and deeper to the right, `elif` keeps every branch aligned cleanly at the same indentation level.',
        'Why do we need `elif` instead of separate `if` statements? If you write three separate `if` statements (`if marks >= 90`, `if marks >= 75`, `if marks >= 50`), a score of `95` would trigger ALL three! An `if / elif / else` chain guarantees at most ONE branch runs.',
        'How does Python evaluate an `elif` chain internally? Python checks the top `if`. If `True`, it executes that block and immediately skips the entire rest of the chain. If `False`, it moves down to the first `elif`, and so on, falling back to `else` only if every single condition above was `False`.',
        'What are the important rules? Order matters! When checking numeric ranges (like grades `>= 90`, `>= 75`, `>= 50`), always order from strictest/highest threshold down to lowest (or vice versa with `<`). Otherwise an earlier broad condition will swallow later specific ones.',
        'When should you use it? Use `if / elif / else` for multi-tier pricing, grade bands, menu choices, HTTP status categories, or BMI/temperature ranges.',
      ],
      syntaxGuide: {
        syntax: `if condition_1:\n    # branch 1\nelif condition_2:\n    # branch 2\nelif condition_3:\n    # branch 3\nelse:\n    # fallback branch`,
        structureNotes:
          'You may have zero or many `elif` clauses, and at most one `else` clause at the very end.',
        breakdown: [
          { token: 'if', meaning: 'Tests the first condition.' },
          { token: 'elif', meaning: 'Tested ONLY if all preceding `if` / `elif` conditions were `False`.' },
          { token: 'else', meaning: 'Runs only when every preceding condition failed.' },
        ],
        variations: [
          'Combining compound checks inside `elif`: `elif 13 <= age <= 19:`.',
          'In Python 3.10+, `match / case` offers structural pattern matching for exact value dispatching.',
        ],
      },
      examples: [
        {
          title: 'Example 1: Traffic Light Action',
          levelLabel: 'Basic Understanding',
          code: `signal = "yellow"\nif signal == "green":\n    print("Go")\nelif signal == "yellow":\n    print("Slow down")\nelif signal == "red":\n    print("Stop")\nelse:\n    print("Invalid signal")`,
          expectedOutput: `Slow down`,
          lineByLine: [
            '`signal == "green"` is `False`.',
            '`signal == "yellow"` is `True`, so `"Slow down"` prints and `"red"`/`else` are skipped.',
          ],
        },
        {
          title: 'Example 2: Correct Ordering in Score Tiers',
          levelLabel: 'Practical Application',
          code: `xp = 720\nif xp >= 1000:\n    tier = "Gold"\nelif xp >= 500:\n    tier = "Silver"\nelif xp >= 200:\n    tier = "Bronze"\nelse:\n    tier = "Starter"\nprint("Badge tier:", tier)`,
          expectedOutput: `Badge tier: Silver`,
          lineByLine: [
            'Thresholds go strictly descending: `1000 -> 500 -> 200`.',
            '`720 >= 1000` is False, `720 >= 500` is True -> `tier = "Silver"`.',
          ],
        },
        {
          title: 'Example 3: Movie Ticket Pricing by Age',
          levelLabel: 'Real-World Scenario',
          code: `age = 67\nis_member = True\n\nif age < 5:\n    price = 0\nelif age <= 17:\n    price = 120\nelif age >= 60:\n    price = 140\nelse:\n    price = 200\n\nif is_member and price > 0:\n    price -= 20\nprint("Final ticket price:", price)`,
          expectedOutput: `Final ticket price: 120`,
          lineByLine: [
            'First chain picks base ticket price (`140` for senior `age >= 60`).',
            'Second independent `if` subtracts a `20` member discount.',
          ],
        },
      ],
      realWorldApplications: [
        {
          title: 'Tax Brackets & Shipping Tiers',
          description: 'Computing progressive rates depending on income or parcel weight.',
        },
        {
          title: 'Command Routing in Chatbots',
          description: 'Responding differently to `"help"`, `"status"`, `"quit"`, or unknown input.',
        },
      ],
      commonMistakes: [
        {
          title: 'Wrong Condition Order Swallowing Later Branches',
          errorType: 'Logic Bug',
          incorrectCode: `marks = 95\nif marks >= 50:\n    print("C")\nelif marks >= 90:\n    print("A")`,
          whyIncorrect: '`95 >= 50` is `True` first, so it prints `"C"` and never checks `>= 90`!',
          correctedCode: `marks = 95\nif marks >= 90:\n    print("A")\nelif marks >= 50:\n    print("C")`,
          explanation: 'Put the strictest/highest threshold (`>= 90`) first.',
        },
        {
          title: 'Writing "else if" Instead of "elif"',
          errorType: 'SyntaxError',
          incorrectCode: `x = 2\nif x == 1:\n    print("One")\nelse if x == 2:\n    print("Two")`,
          whyIncorrect: 'Python uses the single keyword `elif`, not two words `else if`.',
          correctedCode: `x = 2\nif x == 1:\n    print("One")\nelif x == 2:\n    print("Two")`,
          explanation: 'Replace `else if` with `elif`.',
        },
      ],
      bestPractices: [
        'Always include a final `else:` when an unexpected value should be caught safely.',
        'Order numeric range checks cleanly from highest to lowest (or lowest to highest).',
        'Avoid deeply nested `if` blocks when a flat `if / elif / else` chain is clearer.',
      ],
      tipsAndTricks: [
        'Python stops testing the rest of an `if/elif/else` chain as soon as the first `True` branch matches.',
      ],
      warningsAndLimitations: [
        'Never write two words `else if`—Python requires `elif` and rejects `else if` with `SyntaxError`.',
      ],
      exercises: [
        {
          type: 'Predict Output',
          difficulty: 'Easy',
          question: 'What is printed for `n = 15`?',
          codeSnippet: `n = 15\nif n % 3 == 0 and n % 5 == 0:\n    print("FizzBuzz")\nelif n % 3 == 0:\n    print("Fizz")\nelse:\n    print(n)`,
          hint: 'Check the first branch (`and`) first.',
          solution: `FizzBuzz`,
          explanation: '15 is divisible by both 3 and 5, so the first branch matches and exits the chain.',
        },
        {
          type: 'Find Error',
          difficulty: 'Medium',
          question: 'Why does a score of 92 print `"Pass"` instead of `"Distinction"` below?',
          codeSnippet: `score = 92\nif score >= 40:\n    print("Pass")\nelif score >= 85:\n    print("Distinction")`,
          hint: 'Which threshold evaluates True first for 92?',
          solution: `score = 92\nif score >= 85:\n    print("Distinction")\nelif score >= 40:\n    print("Pass")`,
          explanation: 'Check `score >= 85` before `score >= 40`.',
        },
        {
          type: 'MCQ',
          difficulty: 'Easy',
          question: 'Which keyword is valid in Python when adding extra conditional branches?',
          options: ['else if', 'elseif', 'elif', 'otherwise'],
          correctOptionIndex: 2,
          hint: 'Four letters combining `el` and `if`.',
          solution: 'elif',
          explanation: 'Python uses `elif` rather than `else if` or `elseif`.',
        },
      ],
      summary: {
        revisionNotes: [
          '`if / elif / else` evaluates branches top-to-bottom and runs at most ONE matching branch.',
          'Place strictest thresholds first when ordering numeric ranges.',
          'Use `else:` at the end as a safe default catch-all.',
        ],
        keySyntax: ['if cond1:\n    ...\nelif cond2:\n    ...\nelse:\n    ...'],
      },
    },
    quiz: [
      {
        prompt: 'How many branches of an if/elif/else chain can execute in a single pass?',
        options: ['All matching branches', 'At most one branch', 'Always two', 'None'],
        correctOptionIndex: 1,
        explanation: 'Python stops checking as soon as the first True branch executes.',
      },
      {
        prompt: 'Why should `if score >= 90` come BEFORE `if score >= 60` in an `if/elif` chain?',
        options: ['90 comes later alphabetically', 'Otherwise 95 would match `>= 60` first and skip `>= 90`', 'Python only checks even numbers first', 'It saves memory'],
        correctOptionIndex: 1,
        explanation: 'Because the chain stops at the first True condition, broader thresholds placed too early shadow stricter ones.',
      },
    ],
  },
];
