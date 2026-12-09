import type { LibraryCourseSeed } from './lessonTypes.ts';
import { LIBRARIES_EXTRA_SEED } from './librariesExtra.ts';

export const LIBRARIES_SEED: LibraryCourseSeed[] = [
  {
    slug: 'numpy',
    name: 'NumPy',
    category: 'Data Analysis',
    difficulty: 'beginner',
    prerequisites: ['Lists', 'For Loops', 'Functions'],
    prerequisiteLessonSlugs: ['lists', 'for-loops', 'functions'],
    requiredLevel: 'beginner',
    introduction:
      'NumPy (Numerical Python) is the foundational library for scientific and numerical computing in Python, providing compact multidimensional arrays (`ndarray`) and vectorized C-speed math operations.',
    purposeAndUseCases:
      'Matrix algebra, statistical calculations, signal/image array transformations, simulations, and serving as the high-speed engine beneath Pandas and Scikit-learn.',
    installCommand: 'pip install numpy',
    runtimeNote:
      'Requires the third-party `numpy` C-extension package installed in your Python environment (`pip install numpy`). Standard sandboxes without `numpy` pre-installed support the pure-Python `statistics` comparison example.',
    importantFunctions: [
      { name: 'np.array()', signature: 'np.array(object, dtype=None)', summary: 'Create a contiguous ndarray from Python lists.' },
      { name: 'np.linspace()', signature: 'np.linspace(start, stop, num=50)', summary: 'Generate evenly spaced numeric points.' },
      { name: 'np.mean() / np.std()', signature: 'np.mean(arr, axis=None)', summary: 'Compute fast vectorized mean and standard deviation.' },
      { name: 'arr.reshape()', signature: 'arr.reshape(rows, cols)', summary: 'Reshape dimensions without copying underlying data.' },
    ],
    miniProjectTitle: 'Student Grade Matrix Analyzer',
    miniProjectBrief:
      'Compute per-student averages, per-exam averages (`axis=0`), and curved scores (+5 capped at 100) across a 2D exam matrix.',
    orderIndex: 1,
    richContent: {
      learningObjectives: [
        'Create 1D/2D `ndarray` matrices cleanly and understand vectorization speed over Python loops.',
        'Aggregate columns vs rows using `axis=0` and `axis=1`, and slice or filter with boolean masks.',
      ],
      whyUseful:
        'Standard Python lists store pointers to boxed Python integer/float objects scattered in memory, making loops over millions of numbers slow. NumPy stores homogeneous numbers in one contiguous C buffer and applies arithmetic across entire arrays without Python loops.',
      importStatements: ['import numpy as np'],
      importantFunctionsDetailed: [
        {
          name: 'np.array()',
          signature: 'np.array(object, dtype=None)',
          parameters: 'object (nested list/tuple), dtype (optional numeric type like np.float64 or np.int32)',
          returns: 'numpy.ndarray',
          summary: 'Converts Python sequences into a typed, contiguous multidimensional array.',
        },
        {
          name: 'np.linspace()',
          signature: 'np.linspace(start, stop, num=50)',
          parameters: 'start (float), stop (float), num (int number of samples)',
          returns: '1D numpy.ndarray of evenly spaced floats',
          summary: 'Ideal for generating smooth x-axis grids for plotting and simulations.',
        },
        {
          name: 'np.mean() / np.sum()',
          signature: 'np.mean(a, axis=None)',
          parameters: 'a (array_like), axis (None for global, 0 for columns, 1 for rows)',
          returns: 'Scalar float or reduced ndarray',
          summary: 'Computes fast vectorized aggregations across rows, columns, or whole tensors.',
        },
        {
          name: 'arr.reshape()',
          signature: 'arr.reshape(shape)',
          parameters: 'shape (tuple of ints; -1 infers one dimension automatically)',
          returns: 'Reshaped ndarray view',
          summary: 'Reorganizes 1D arrays into 2D matrices or 3D tensors without copying data.',
        },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Vectorized Scoring (Pure-Python Runnable Comparison)',
          code: `# Equivalent NumPy code:\n# import numpy as np\n# scores = np.array([78, 85, 92, 88])\n# print("Mean:", scores.mean(), "Curved:", np.clip(scores + 5, 0, 100))\n\nimport statistics\nscores = [78, 85, 92, 88]\nprint("Mean:", statistics.mean(scores))\nprint("Curved (+5):", [min(100, s + 5) for s in scores])`,
          expectedOutput: `Mean: 85.75\nCurved (+5): [83, 90, 97, 93]`,
          lineByLine: [
            'Vectorized `scores + 5` in NumPy replaces explicit list comprehensions.',
            'Pure Python `statistics.mean()` produces the exact same `85.75` average.',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: 2D Exam Matrix & Axis Aggregations (NumPy)',
          code: `import numpy as np\nmatrix = np.array([[80, 90], [70, 85], [95, 92]])\nprint("Shape:", matrix.shape)\nprint("Per-exam average (axis=0):", matrix.mean(axis=0))\nprint("Per-student average (axis=1):", matrix.mean(axis=1))`,
          expectedOutput: `Shape: (3, 2)\nPer-exam average (axis=0): [81.66666667 89.        ]\nPer-student average (axis=1): [85.  77.5 93.5]`,
          lineByLine: [
            '`axis=0` collapses rows to average each exam column.',
            '`axis=1` collapses columns to average each student row.',
          ],
          isExecutableInSandbox: false,
        },
      ],
      realWorldApplications: [
        'Machine Learning feature matrices and neural network weight tensors.',
        'Image processing where RGB photos are `(height, width, 3)` uint8 arrays.',
        'Quantitative finance portfolio risk and Monte Carlo simulations.',
      ],
      bestPractices: [
        'Vectorize arithmetic (`arr * 1.18`) instead of writing Python `for` loops over elements.',
        'Specify `dtype=np.float32` or `np.int32` on huge arrays to reduce memory usage.',
      ],
      editablePractice: {
        prompt: 'Compute mean, max, and +5 curved scores using Python `statistics` (same logic as NumPy vectorization).',
        starterCode: `import statistics\nscores = [64, 78, 91, 85]\nprint("Mean:", statistics.mean(scores), "| Curved:", [min(100, s + 5) for s in scores])`,
        solution: `import statistics\nscores = [64, 78, 91, 85]\nprint("Mean:", statistics.mean(scores), "| Curved:", [min(100, s + 5) for s in scores])`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'How do you create a 3x4 NumPy array filled with zeros?',
          hint: 'Pass a `(rows, cols)` tuple into `np.zeros(...)`.',
          solution: `import numpy as np\narr = np.zeros((3, 4))`,
          explanation: '`np.zeros(shape)` takes a `(rows, cols)` tuple and allocates a float64 zero matrix.',
        },
        {
          question: 'What does `arr[arr >= 50]` do on a 1D NumPy array `arr`?',
          hint: 'Think of boolean indexing.',
          solution: `Boolean mask filtering — returns only elements >= 50.`,
          explanation: '`arr >= 50` creates a boolean array used directly to index matching elements.',
        },
      ],
      summary: {
        revisionNotes: [
          'NumPy arrays (`ndarray`) store uniform numeric types contiguously for fast vectorized math.',
          'Use `axis=0` for column-wise reductions and `axis=1` for row-wise reductions.',
        ],
        keySyntax: ['np.array([1, 2, 3])', 'arr.mean(axis=0)', 'arr.reshape(2, -1)'],
      },
    },
    lessons: [
      {
        title: 'Creating & Vectorizing Arrays (NumPy Style)',
        explanation: 'NumPy arrays perform element-wise math in compiled C loops rather than slow Python `for` loops.',
        codeExample: `import statistics\nscores = [78, 85, 92, 88]\nprint("Mean:", statistics.mean(scores))\nprint("Curved (+5):", [min(100, s + 5) for s in scores])`,
        expectedOutput: `Mean: 85.75\nCurved (+5): [83, 90, 97, 93]`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Why are NumPy arrays much faster than Python lists for numerical math?',
        options: [
          'They store homogeneous typed values contiguously and execute vectorized C loops',
          'They skip floating-point precision',
          'They run inside the browser DOM',
          'They automatically convert numbers to strings',
        ],
        correctOptionIndex: 0,
        explanation: 'Contiguous memory and compiled C vectorization eliminate Python per-element boxing overhead.',
      },
      {
        prompt: 'In `matrix.mean(axis=0)`, which dimension is aggregated?',
        options: ['Column averages (collapsing across rows)', 'Only the diagonal', 'A scalar string', 'Only negative elements'],
        correctOptionIndex: 0,
        explanation: '`axis=0` runs downward across rows, yielding one average per column.',
      },
    ],
  },
  {
    slug: 'pandas',
    name: 'Pandas',
    category: 'Data Analysis',
    difficulty: 'intermediate',
    prerequisites: ['Dictionaries', 'Lists', 'NumPy'],
    prerequisiteLessonSlugs: ['dictionaries', 'lists', 'comprehensions'],
    requiredLevel: 'intermediate',
    introduction:
      'Pandas provides labeled 1D `Series` and 2D tabular `DataFrame` structures for loading, cleaning, filtering, grouping, and joining structured datasets effortlessly.',
    purposeAndUseCases:
      'CSV/Excel/SQL ingestion, missing-value cleanup, SQL-style `.groupby()` aggregations, time-series analysis, and preparing ML tables.',
    installCommand: 'pip install pandas',
    runtimeNote: 'Requires `pandas` (and `numpy`). Install via `pip install pandas` in your local virtualenv.',
    importantFunctions: [
      { name: 'pd.read_csv()', signature: 'pd.read_csv(filepath, encoding="utf-8")', summary: 'Load CSV files into a DataFrame.' },
      { name: 'df.groupby()', signature: 'df.groupby(col).agg(...)', summary: 'Split-apply-combine group aggregations.' },
      { name: 'df.fillna()', signature: 'df.fillna(value)', summary: 'Impute missing NaN values cleanly.' },
      { name: 'df.merge()', signature: 'df.merge(other, on="id", how="left")', summary: 'Perform SQL-style joins across tables.' },
    ],
    miniProjectTitle: 'Course Engagement CSV Analyzer',
    miniProjectBrief:
      'Load student completion records, fill missing scores, group by course level, and rank top modules.',
    orderIndex: 2,
    richContent: {
      learningObjectives: [
        'Load tabular CSV datasets cleanly into Pandas `Series` and `DataFrame` objects.',
        'Clean missing values (`fillna` / `dropna`) and aggregate groups using `.groupby()`.',
        'Combine multiple tables using SQL-style `pd.merge()` without mutating sliced copies.',
      ],
      whyUseful:
        'Working with raw CSV rows as nested lists of strings requires dozens of manual loops for filtering, joining, and handling missing cells (`NaN`). Pandas turns tabular analysis into readable, vectorized one-liners.',
      importStatements: ['import pandas as pd'],
      importantFunctionsDetailed: [
        {
          name: 'pd.read_csv()',
          signature: 'pd.read_csv(filepath, sep=",", usecols=None)',
          parameters: 'filepath (str/Path), sep (delimiter), usecols (optional subset of columns)',
          returns: 'pandas.DataFrame',
          summary: 'Parses delimited text files into typed columns automatically.',
        },
        {
          name: 'df.groupby()',
          signature: 'df.groupby(by)[col].agg(func)',
          parameters: 'by (column name or list of columns)',
          returns: 'DataFrameGroupBy -> aggregated Series or DataFrame',
          summary: 'Groups rows by category to compute `.mean()`, `.sum()`, `.count()`, or custom aggregations.',
        },
        {
          name: 'df.fillna() / df.dropna()',
          signature: 'df.fillna(value, inplace=False)',
          parameters: 'value (scalar or dict per column)',
          returns: 'New DataFrame with missing values filled',
          summary: 'Handles missing `NaN` cells safely before calculations or ML training.',
        },
        {
          name: 'df.merge()',
          signature: 'df.merge(right, on="id", how="inner")',
          parameters: 'right (DataFrame), on (join key), how ("inner"|"left"|"right"|"outer")',
          returns: 'Merged DataFrame',
          summary: 'Combines two tables cleanly just like SQL JOIN.',
        },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Tabular Grouping (Standard Library csv Comparison)',
          code: `import csv, io\n\ncsv_text = "student,course,score\\nAsha,Basics,92\\nDev,Basics,85\\nMaya,OOP,96"\nrows = list(csv.DictReader(io.StringIO(csv_text)))\nbasics = [int(r["score"]) for r in rows if r["course"] == "Basics"]\nprint("Basics avg:", sum(basics) / len(basics))`,
          expectedOutput: `Basics avg: 88.5`,
          lineByLine: [
            'Parses CSV rows cleanly and averages `"Basics"` scores (`(92 + 85) / 2 = 88.5`).',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Filtering & GroupBy Aggregation in Pandas',
          code: `import pandas as pd\ndf = pd.DataFrame({\n    "student": ["Asha", "Dev", "Maya", "Kabir"],\n    "course": ["Basics", "Basics", "OOP", "OOP"],\n    "score": [92, 85, 96, 84]\n})\ntop = df[df["score"] >= 85]\nprint(top.groupby("course")["score"].mean())`,
          expectedOutput: `course\nBasics    88.5\nOOP       96.0`,
          lineByLine: [
            '`df[df["score"] >= 85]` filters rows with boolean indexing.',
            '`.groupby("course")["score"].mean()` aggregates averages per course.',
          ],
          isExecutableInSandbox: false,
        },
      ],
      realWorldApplications: [
        'Cleaning messy sales/marketing spreadsheets and deduplicating customer exports.',
        'Cohort retention metrics and financial time-series reporting.',
      ],
      bestPractices: [
        'Always use `.loc[row_mask, "col"] = val` instead of chained `df[mask]["col"] = val` to avoid `SettingWithCopyWarning`.',
        'Inspect datasets first with `df.info()`, `df.isna().sum()`, and `df.describe()`.',
      ],
      editablePractice: {
        prompt: 'Simulate Pandas CSV grouping with `csv.DictReader` in the sandbox.',
        starterCode: `import csv, io\ntext = "level,score\\nBeginner,88\\nBeginner,92\\nIntermediate,85"\nrows = list(csv.DictReader(io.StringIO(text)))\nprint("Rows loaded:", len(rows), "| First:", rows[0])`,
        solution: `import csv, io\ntext = "level,score\\nBeginner,88\\nBeginner,92\\nIntermediate,85"\nrows = list(csv.DictReader(io.StringIO(text)))\nprint("Rows loaded:", len(rows), "| First:", rows[0])`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'How do you select rows in `df` where `age >= 18` AND `country == "IN"`?',
          hint: 'Wrap each condition in `(...)` and combine with `&`.',
          solution: `df[(df["age"] >= 18) & (df["country"] == "IN")]`,
          explanation: 'In Pandas boolean indexing, wrap each condition in `(...)` and combine with bitwise `&` (not `and`).',
        },
      ],
      summary: {
        revisionNotes: [
          'Pandas offers labeled 1D `Series` and 2D tabular `DataFrame` objects.',
          'Core pipeline: `read_csv` -> `isna`/`fillna` cleanup -> boolean filtering -> `groupby` -> `merge`.',
        ],
        keySyntax: ['df = pd.read_csv("data.csv")', 'df.groupby("track")["score"].mean()', 'df.fillna(0)'],
      },
    },
    lessons: [
      {
        title: 'Tabular DataFrames vs Standard csv Module',
        explanation: 'Compare standard library `csv.DictReader` against Pandas DataFrames.',
        codeExample: `import csv, io\ncsv_text = "student,course,score\\nAsha,Basics,92\\nDev,Basics,85"\nrows = list(csv.DictReader(io.StringIO(csv_text)))\nprint("Count:", len(rows))`,
        expectedOutput: `Count: 2`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'What are the two core data structures in Pandas?',
        options: ['Array and Tensor', 'Series and DataFrame', 'Tuple and Set', 'Cursor and Table'],
        correctOptionIndex: 1,
        explanation: 'Series (1D labeled) and DataFrame (2D tabular) are the core Pandas structures.',
      },
      {
        prompt: 'Which operator combines multiple row conditions inside Pandas `df[...]` filtering?',
        options: ['&&', 'and', '& (with parentheses)', 'or'],
        correctOptionIndex: 2,
        explanation: 'Bitwise `&` / `|` operate element-wise across Pandas boolean Series.',
      },
    ],
  },
  {
    slug: 'matplotlib',
    name: 'Matplotlib',
    category: 'Data Visualization',
    difficulty: 'beginner',
    prerequisites: ['Lists', 'Functions', 'For Loops'],
    prerequisiteLessonSlugs: ['lists', 'functions', 'for-loops'],
    requiredLevel: 'beginner',
    introduction:
      'Matplotlib is Python’s foundational 2D plotting library for generating line charts, bar graphs, scatter plots, histograms, and multi-panel publication figures.',
    purposeAndUseCases:
      'Visualizing trends over time, comparing category metrics, inspecting ML training curves, and exporting PNG/SVG/PDF reports.',
    installCommand: 'pip install matplotlib',
    runtimeNote: 'Requires `matplotlib` (`pip install matplotlib`) and a GUI or file backend (`plt.savefig(...)`).',
    importantFunctions: [
      { name: 'plt.subplots()', signature: 'fig, ax = plt.subplots(figsize=(8, 4))', summary: 'Create Figure and Axes objects cleanly.' },
      { name: 'ax.plot()', signature: 'ax.plot(x, y, marker="o", label=...) ', summary: 'Draw line series.' },
      { name: 'ax.bar()', signature: 'ax.bar(labels, heights, color=...)', summary: 'Create vertical bar charts.' },
      { name: 'fig.savefig()', signature: 'fig.savefig("out.png", dpi=150)', summary: 'Export high-resolution figures.' },
    ],
    miniProjectTitle: 'Weekly XP Progress Chart',
    miniProjectBrief: 'Plot daily XP earned over 7 days with clear axis titles, gridlines, and a target threshold line.',
    orderIndex: 3,
    richContent: {
      learningObjectives: [
        'Build clean plots using Matplotlib’s object-oriented `fig, ax = plt.subplots()` pattern.',
        'Customize titles, axis labels, colors, grids, and `fig.tight_layout()` before saving PNG/SVG charts.',
        'Choose properly between line, bar, scatter, and histogram visualizations.',
      ],
      whyUseful:
        'Numbers hidden inside long tables conceal spikes, trends, and outliers. Matplotlib turns arrays and lists into clear visual charts in 5 lines of code.',
      importStatements: ['import matplotlib.pyplot as plt'],
      importantFunctionsDetailed: [
        {
          name: 'plt.subplots()',
          signature: 'fig, ax = plt.subplots(nrows=1, ncols=1, figsize=(8, 4))',
          parameters: 'nrows, ncols (grid counts), figsize ((width, height) in inches)',
          returns: 'Tuple (Figure, Axes or array of Axes)',
          summary: 'Recommended object-oriented entry point for creating clean multi-panel plots.',
        },
        {
          name: 'ax.plot()',
          signature: 'ax.plot(x, y, marker="o", linewidth=2, label="Series")',
          parameters: 'x, y (sequences), marker, color, label',
          returns: 'List of Line2D artists',
          summary: 'Plots connected line charts.',
        },
        {
          name: 'ax.bar()',
          signature: 'ax.bar(x, height, color="#6B5CE7")',
          parameters: 'x (category labels), height (numeric values)',
          returns: 'BarContainer',
          summary: 'Draws categorical bar charts.',
        },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Console Bar Chart Preview (Runnable Anywhere)',
          code: `days = [("Mon", 40), ("Tue", 75), ("Wed", 50), ("Thu", 120), ("Fri", 95)]\nfor d, val in days:\n    print(f"{d}: " + "#" * (val // 10) + f" ({val} XP)")`,
          expectedOutput: `Mon: #### (40 XP)\nTue: ####### (75 XP)\nWed: ##### (50 XP)\nThu: ############ (120 XP)\nFri: ######### (95 XP)`,
          lineByLine: [
            'Demonstrates mapping numeric XP into proportional bar lengths cleanly.',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Object-Oriented Figure Export (Matplotlib)',
          code: `import matplotlib.pyplot as plt\n\ndays = ["Mon", "Tue", "Wed", "Thu", "Fri"]\nxp = [40, 75, 50, 120, 95]\nfig, ax = plt.subplots(figsize=(7, 4))\nax.bar(days, xp, color="#6B5CE7")\nax.set_title("Weekly CodeBloom XP")\nax.set_ylabel("XP Earned")\nfig.tight_layout()\nfig.savefig("weekly_xp.png", dpi=150)`,
          expectedOutput: `(Exports weekly_xp.png bar chart at 150 DPI)`,
          lineByLine: [
            'Uses `fig, ax = plt.subplots()` for crisp OO styling and `tight_layout()` so labels never clip.',
          ],
          isExecutableInSandbox: false,
        },
      ],
      realWorldApplications: [
        'Scientific papers, ML validation loss curves, and automated PDF report generation.',
      ],
      bestPractices: [
        'Use the object-oriented `fig, ax = plt.subplots()` API and always call `ax.set_title()`, `ax.set_xlabel()`, and `ax.set_ylabel()`.',
        'Call `fig.tight_layout()` before `fig.savefig(..., dpi=150)` so labels never clip.',
      ],
      editablePractice: {
        prompt: 'Customize the console XP bar chart below by adding `"Sat"` with `140` XP and computing total XP.',
        starterCode: `days = [("Mon", 40), ("Tue", 75), ("Wed", 50), ("Thu", 120), ("Fri", 95)]\nfor d, val in days:\n    print(f"{d}: " + "#" * (val // 10) + f" ({val} XP)")`,
        solution: `days = [("Mon", 40), ("Tue", 75), ("Wed", 50), ("Thu", 120), ("Fri", 95), ("Sat", 140)]\nfor d, val in days:\n    print(f"{d}: " + "#" * (val // 10) + f" ({val} XP)")\nprint("Total XP:", sum(v for _, v in days))`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'Why is `fig, ax = plt.subplots()` preferred over global `plt.plot()` for multi-chart dashboards?',
          hint: 'Think of targeting one specific subplot panel.',
          solution: 'Explicit `ax` objects prevent accidentally drawing onto the wrong subplot when managing multiple panels.',
          explanation: 'The OO interface scales cleanly to dashboards and reusable plotting helpers.',
        },
      ],
      summary: {
        revisionNotes: [
          'Matplotlib builds plots using `Figure` containers and `Axes` subplots (`fig, ax = plt.subplots()`).',
          'Always label titles and axes clearly and apply `tight_layout()` before exporting figures.',
        ],
        keySyntax: ['fig, ax = plt.subplots()', 'ax.plot(x, y)', 'fig.savefig("chart.png", dpi=150)'],
      },
    },
    lessons: [
      {
        title: 'Building Charts with Pyplot & ASCII Preview',
        explanation: 'Every Matplotlib figure consists of a `Figure` containing one or more `Axes`.',
        codeExample: `days = [("Mon", 40), ("Tue", 75), ("Wed", 50)]\nfor d, val in days:\n    print(f"{d}: " + "#" * (val // 10))`,
        expectedOutput: `Mon: ####\nTue: #######\nWed: #####`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Which Matplotlib call creates both a Figure and Axes object together?',
        options: ['plt.subplots()', 'plt.grid()', 'plt.legend()', 'plt.axis()'],
        correctOptionIndex: 0,
        explanation: 'fig, ax = plt.subplots() returns a Figure and Axes tuple.',
      },
    ],
  },
  {
    slug: 'seaborn',
    name: 'Seaborn',
    category: 'Data Visualization',
    difficulty: 'intermediate',
    prerequisites: ['Pandas', 'Matplotlib'],
    prerequisiteLessonSlugs: ['dictionaries', 'comprehensions'],
    requiredLevel: 'intermediate',
    introduction:
      'Seaborn is a high-level statistical data visualization library built on Matplotlib that integrates directly with Pandas DataFrames to create polished distribution, correlation, and categorical plots.',
    purposeAndUseCases:
      'Correlation heatmaps, histograms with KDE curves, box/violin plots comparing groups, and multi-variable pairplots.',
    installCommand: 'pip install seaborn',
    runtimeNote: 'Requires `seaborn`, `matplotlib`, `pandas`, and `numpy`.',
    importantFunctions: [
      { name: 'sns.heatmap()', signature: 'sns.heatmap(matrix, annot=True, cmap="viridis")', summary: 'Visualize 2D correlation matrices.' },
      { name: 'sns.histplot()', signature: 'sns.histplot(data=df, x="col", kde=True)', summary: 'Plot distributions and density curves.' },
      { name: 'sns.boxplot()', signature: 'sns.boxplot(data=df, x="cat", y="val")', summary: 'Compare medians, quartiles, and outliers.' },
      { name: 'sns.set_theme()', signature: 'sns.set_theme(style="whitegrid")', summary: 'Apply publication-ready defaults.' },
    ],
    miniProjectTitle: 'Quiz Score Distribution Heatmap',
    miniProjectBrief: 'Generate a correlation heatmap across topic scores and boxplots comparing difficulty levels.',
    orderIndex: 4,
    richContent: {
      learningObjectives: [
        'Visualize DataFrame distributions, correlations, and categories using `histplot`, `boxplot`, and `heatmap`.',
        'Split charts cleanly across subgroups using the `hue=` semantic mapping.',
        'Customize themes and integrate Seaborn `Axes` with Matplotlib layouts.',
      ],
      whyUseful:
        'Drawing grouped boxplots or annotated correlation heatmaps in raw Matplotlib requires tedious color-bar and tick math. Seaborn maps DataFrame column names (`x`, `y`, `hue`) straight to clean visual encodings in one call.',
      importStatements: ['import seaborn as sns', 'import matplotlib.pyplot as plt'],
      importantFunctionsDetailed: [
        {
          name: 'sns.heatmap()',
          signature: 'sns.heatmap(data, annot=False, fmt=".2f", cmap=None)',
          parameters: 'data (2D array/DataFrame), annot (show cell numbers), fmt (number format), cmap (color palette)',
          returns: 'matplotlib.axes.Axes',
          summary: 'Visualizes matrices such as feature correlations or confusion matrices.',
        },
        {
          name: 'sns.boxplot()',
          signature: 'sns.boxplot(data=df, x=None, y=None, hue=None)',
          parameters: 'data (DataFrame), x/y (column names), hue (grouping column)',
          returns: 'matplotlib.axes.Axes',
          summary: 'Shows median, interquartile range, and outliers across categories.',
        },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Grouped Boxplot with Hue',
          code: `import seaborn as sns\nimport matplotlib.pyplot as plt\n\nsns.set_theme(style="whitegrid")\ntips = sns.load_dataset("tips")\nsns.boxplot(data=tips, x="day", y="total_bill", hue="time")\nplt.title("Bill Distribution by Day & Meal")\nplt.savefig("tips_boxplot.png", dpi=150)`,
          expectedOutput: `(Saves grouped boxplot to tips_boxplot.png)`,
          lineByLine: [
            '`hue="time"` automatically splits Lunch vs Dinner side by side with a legend.',
          ],
          isExecutableInSandbox: false,
        },
        {
          title: 'Example 2: Summary Statistics Preview in Standard Python (Runnable)',
          code: `scores = [72, 78, 84, 88, 91, 95, 99]\nsorted_s = sorted(scores)\nmedian = sorted_s[len(sorted_s) // 2]\nprint(f"Min={min(scores)} Median={median} Max={max(scores)}")`,
          expectedOutput: `Min=72 Median=88 Max=99`,
          lineByLine: [
            'Computes the core boxplot landmarks (`min`, `median`, `max`) directly on scores.',
          ],
          isExecutableInSandbox: true,
        },
      ],
      realWorldApplications: [
        'Exploratory Data Analysis (EDA) before feature selection in ML pipelines.',
      ],
      bestPractices: [
        'Pair Seaborn plots (`ax = sns.boxplot(...)`) with Matplotlib `ax.set_title()` for polished figures.',
        'Apply `sns.set_theme(style="whitegrid")` consistently across dashboard charts.',
      ],
      editablePractice: {
        prompt: 'Compute min, median, and max summary values matching a Seaborn `boxplot` distribution.',
        starterCode: `scores = [65, 74, 80, 88, 94]\nprint("Median:", sorted(scores)[len(scores) // 2])`,
        solution: `scores = [65, 74, 80, 88, 94]\ns = sorted(scores)\nprint("Min:", s[0], "Median:", s[len(s) // 2], "Max:", s[-1])`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'Which Seaborn parameter adds a third categorical color grouping to `histplot` or `boxplot`?',
          hint: 'Three-letter parameter controlling color grouping.',
          solution: `hue="column_name"`,
          explanation: '`hue` maps a categorical column to distinct palette colors and builds a legend automatically.',
        },
      ],
      summary: {
        revisionNotes: [
          'Seaborn maps Pandas columns (`data=df, x=..., y=..., hue=...`) onto publication-ready statistical charts.',
          'Combine `sns.heatmap()`, `sns.histplot()`, and `sns.boxplot()` for fast EDA.',
        ],
        keySyntax: ['sns.heatmap(df.corr(), annot=True)', 'sns.boxplot(data=df, x="group", y="score", hue="track")'],
      },
    },
    lessons: [
      {
        title: 'Statistical Visualizations with Seaborn',
        explanation: 'Seaborn maps DataFrame column names directly to visual aesthetics (`x`, `y`, `hue`).',
        codeExample: `import seaborn as sns\nsns.set_theme(style="whitegrid")`,
        expectedOutput: `(Applies clean Seaborn whitegrid theme)`,
        isExecutableInSandbox: false,
      },
    ],
    quiz: [
      {
        prompt: 'Which library does Seaborn build on top of?',
        options: ['Django', 'Matplotlib', 'Flask', 'BeautifulSoup'],
        correctOptionIndex: 1,
        explanation: 'Seaborn is a high-level statistical visualization layer built on Matplotlib.',
      },
    ],
  },
  {
    slug: 'requests',
    name: 'Requests',
    category: 'Web & Internet',
    difficulty: 'beginner',
    prerequisites: ['Dictionaries', 'JSON Handling', 'Working with APIs'],
    prerequisiteLessonSlugs: ['dictionaries', 'json-handling', 'working-with-apis'],
    requiredLevel: 'intermediate',
    introduction:
      'Requests ("HTTP for Humans") is Python’s most popular HTTP client library for calling REST APIs, sending JSON payloads, passing query parameters, and reading responses cleanly.',
    purposeAndUseCases:
      'Consuming weather/finance/AI APIs, posting webhooks, downloading files, and authenticating with Bearer tokens or Sessions.',
    installCommand: 'pip install requests',
    runtimeNote: 'Requires `requests` (`pip install requests`) and outbound network access (blocked in offline sandboxes).',
    importantFunctions: [
      { name: 'requests.get()', signature: 'requests.get(url, params=..., timeout=10)', summary: 'Send an HTTP GET request.' },
      { name: 'requests.post()', signature: 'requests.post(url, json=payload, timeout=10)', summary: 'Send JSON data via HTTP POST.' },
      { name: 'resp.raise_for_status()', signature: 'resp.raise_for_status()', summary: 'Raise HTTPError on 4xx/5xx responses.' },
      { name: 'resp.json()', signature: 'resp.json()', summary: 'Decode JSON response body into Python dict/list.' },
    ],
    miniProjectTitle: 'GitHub Repo Stats Fetcher',
    miniProjectBrief: 'Query a public JSON API with timeouts and error handling, then summarize stars, forks, and open issues.',
    orderIndex: 5,
    richContent: {
      learningObjectives: [
        'Send `GET` and `POST` JSON requests safely using `requests.get`, `requests.post`, and `requests.Session()`.',
        'Pass query parameters via `params=` and prevent infinite waits using explicit `timeout=` bounds.',
        'Validate HTTP status with `resp.raise_for_status()` before decoding `resp.json()`.',
      ],
      whyUseful:
        'Python’s built-in `urllib.request` requires verbose boilerplate for JSON encoding, query parameters, headers, and connection pooling. `requests` handles all of those in clean, readable one-line calls.',
      importStatements: ['import requests'],
      importantFunctionsDetailed: [
        {
          name: 'requests.get()',
          signature: 'requests.get(url, params=None, headers=None, timeout=10)',
          parameters: 'url (str), params (dict of query args), headers (dict), timeout (float seconds)',
          returns: 'requests.Response object',
          summary: 'Fetches a resource over HTTP GET safely with automatic URL encoding.',
        },
        {
          name: 'requests.post()',
          signature: 'requests.post(url, json=None, headers=None, timeout=10)',
          parameters: 'url (str), json (Python dict/list serialized automatically), headers (dict), timeout (float)',
          returns: 'requests.Response object',
          summary: 'Posts JSON payloads with `Content-Type: application/json` automatically set.',
        },
        {
          name: 'resp.raise_for_status()',
          signature: 'resp.raise_for_status()',
          parameters: 'None',
          returns: 'None (or raises requests.HTTPError if status >= 400)',
          summary: 'Turns silent 404/500 HTTP failures into catchable Python exceptions.',
        },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Parsing JSON Payload (Runnable Offline)',
          code: `import json\nsample_json = '{"name": "cpython", "stars": 64000, "language": "Python"}'\ndata = json.loads(sample_json)\nprint(f"{data['name']} ({data['language']}): {data['stars']} stars")`,
          expectedOutput: `cpython (Python): 64000 stars`,
          lineByLine: [
            'Demonstrates decoding the JSON structure returned by `resp.json()`.',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Production-Safe GET Call with Session & Timeout',
          code: `import requests\n\nwith requests.Session() as session:\n    session.headers.update({"Accept": "application/json"})\n    resp = session.get("https://api.github.com/repos/python/cpython", timeout=10)\n    resp.raise_for_status()\n    data = resp.json()\n    print(data["full_name"], "Stars:", data["stargazers_count"])`,
          expectedOutput: `python/cpython Stars: 64000+`,
          lineByLine: [
            '`requests.Session()` reuses TCP/TLS connections across multiple calls for speed.',
            '`timeout=10` and `raise_for_status()` protect against hangs and HTTP errors.',
          ],
          isExecutableInSandbox: false,
        },
      ],
      realWorldApplications: [
        'Integrating Stripe, Slack webhooks, GitHub APIs, and internal microservices.',
      ],
      bestPractices: [
        'Always pass `timeout=10` and inspect `resp.raise_for_status()` before reading JSON.',
        'Reuse `requests.Session()` for multiple calls to the same host and load Bearer tokens from env vars.',
      ],
      editablePractice: {
        prompt: 'Inspect encoded URL parameters and JSON payload decoding cleanly in standard Python.',
        starterCode: `import json\nfrom urllib.parse import urlencode\nurl = "https://api.github.com/search/repositories?" + urlencode({"q": "python", "sort": "stars"})\npayload = json.loads('{"items": [{"name": "cpython", "stars": 64000}]}')\nprint(url)\nprint(payload["items"][0]["name"])`,
        solution: `import json\nfrom urllib.parse import urlencode\nurl = "https://api.github.com/search/repositories?" + urlencode({"q": "python", "sort": "stars"})\npayload = json.loads('{"items": [{"name": "cpython", "stars": 64000}]}')\nprint(url)\nprint(payload["items"][0]["name"])`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'Why should you pass `json=payload` instead of `data=payload` when sending JSON in `requests.post()`?',
          hint: 'Think of serialization and HTTP `Content-Type` header.',
          solution: '`json=payload` automatically serializes the dict to JSON AND sets the `Content-Type: application/json` header.',
          explanation: '`data=payload` sends form-encoded data unless manually serialized and header-tagged.',
        },
      ],
      summary: {
        revisionNotes: [
          'Use `requests.get(url, timeout=10)`, `resp.raise_for_status()`, and `resp.json()`.',
          'Reuse `requests.Session()` for shared headers and HTTP connection pooling.',
        ],
        keySyntax: ['resp = requests.get(url, params={...}, timeout=10)', 'resp.raise_for_status()', 'data = resp.json()'],
      },
    },
    lessons: [
      {
        title: 'Safe HTTP Requests & JSON Parsing',
        explanation: 'Always pass `timeout=` and call `raise_for_status()` when calling external APIs.',
        codeExample: `import json\ndata = json.loads('{"name": "cpython", "stars": 64000}')\nprint(data["name"], data["stars"])`,
        expectedOutput: `cpython 64000`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Why should you always pass `timeout=10` to `requests.get()`?',
        options: [
          'So your program does not hang indefinitely if a server stops responding',
          'To compress the JSON body',
          'To skip SSL certificates',
          'To bypass authentication',
        ],
        correctOptionIndex: 0,
        explanation: 'Without a timeout, a stalled TCP connection can hang your application forever.',
      },
    ],
  },
  {
    slug: 'beautifulsoup',
    name: 'BeautifulSoup',
    category: 'Web & Internet',
    difficulty: 'intermediate',
    prerequisites: ['Strings', 'Lists', 'Requests'],
    prerequisiteLessonSlugs: ['strings', 'lists', 'working-with-apis'],
    requiredLevel: 'intermediate',
    introduction:
      'BeautifulSoup (`bs4`) parses HTML and XML documents into a clean searchable tree so you can extract headings, tables, links, and structured data using CSS selectors or tag queries.',
    purposeAndUseCases:
      'Extracting structured content from public web pages, parsing HTML newsletters/reports, and cleaning legacy XML feeds.',
    installCommand: 'pip install beautifulsoup4',
    runtimeNote: 'Requires `beautifulsoup4` (`pip install beautifulsoup4`). Always respect `robots.txt` and website Terms of Service.',
    importantFunctions: [
      { name: 'BeautifulSoup()', signature: 'BeautifulSoup(html, "html.parser")', summary: 'Parse raw HTML string into a navigable tree.' },
      { name: 'soup.select()', signature: 'soup.select("div.card > a")', summary: 'Match elements with CSS selectors.' },
      { name: 'soup.find_all()', signature: 'soup.find_all("h2", class_="title")', summary: 'Find all tags matching filters.' },
      { name: 'tag.get_text()', signature: 'tag.get_text(strip=True)', summary: 'Extract clean inner text without HTML tags.' },
    ],
    miniProjectTitle: 'Documentation Headline Extractor',
    miniProjectBrief: 'Parse an HTML documentation snippet and extract all section titles and href links into JSON.',
    orderIndex: 6,
    richContent: {
      learningObjectives: [
        'Parse raw HTML markup cleanly into a navigable DOM tree with `BeautifulSoup(html, "html.parser")`.',
        'Query tags and attributes safely using CSS selectors (`soup.select()` / `select_one()`) and `.get()`.',
        'Clean extracted inner text reliably via `.get_text(strip=True)` instead of brittle regex.',
      ],
      whyUseful:
        'Using regular expressions to parse HTML fails quickly on nested tags, attributes, and broken markup. BeautifulSoup builds a resilient DOM tree so CSS selectors work cleanly even on messy real-world HTML.',
      importStatements: ['from bs4 import BeautifulSoup'],
      importantFunctionsDetailed: [
        {
          name: 'BeautifulSoup()',
          signature: 'BeautifulSoup(markup, features="html.parser")',
          parameters: 'markup (str/bytes HTML), features ("html.parser" built-in or "lxml")',
          returns: 'BeautifulSoup document tree',
          summary: 'Parses HTML into a queryable object tree.',
        },
        {
          name: 'soup.select() / select_one()',
          signature: 'soup.select(css_selector)',
          parameters: 'css_selector (str like "nav a.active")',
          returns: 'List of Tag objects (or single Tag / None for `select_one`)',
          summary: 'Queries matching DOM nodes using standard CSS selectors.',
        },
        {
          name: 'tag.get_text()',
          signature: 'tag.get_text(separator=" ", strip=True)',
          parameters: 'separator (str), strip (bool)',
          returns: 'Clean extracted str',
          summary: 'Strips HTML tags and returns readable text.',
        },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Extracting Links with Built-in html.parser (Runnable)',
          code: `from html.parser import HTMLParser\n\nclass LinkParser(HTMLParser):\n    def handle_starttag(self, tag, attrs):\n        if tag == "a":\n            print("Found link:", dict(attrs).get("href"))\n\nhtml = '<nav><a href="/courses">Courses</a><a href="/playground">Playground</a></nav>'\nLinkParser().feed(html)`,
          expectedOutput: `Found link: /courses\nFound link: /playground`,
          lineByLine: [
            'Shows Python’s built-in event-driven HTML parser before comparing with BeautifulSoup’s DOM query API.',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Querying Cards with BeautifulSoup CSS Selectors',
          code: `from bs4 import BeautifulSoup\n\nhtml = '<div class="course"><h2>Python</h2><a href="/py">Start</a></div>'\nsoup = BeautifulSoup(html, "html.parser")\ntitle = soup.select_one("div.course > h2").get_text(strip=True)\nlink = soup.select_one("div.course > a")["href"]\nprint(title, "->", link)`,
          expectedOutput: `Python -> /py`,
          lineByLine: [
            '`select_one` finds the first matching element; `["href"]` reads its attribute.',
          ],
          isExecutableInSandbox: false,
        },
      ],
      realWorldApplications: [
        'Price monitoring, public dataset aggregation, and automated broken-link checkers.',
      ],
      bestPractices: [
        'Prefer `soup.select()` CSS selectors and `.get_text(strip=True)` over fragile regex parsing on HTML.',
        'Respect website `robots.txt` and add polite delays or session headers when scraping.',
      ],
      editablePractice: {
        prompt: 'Extend the built-in `HTMLParser` below to collect link labels alongside `href` attributes.',
        starterCode: `from html.parser import HTMLParser\nclass LinkParser(HTMLParser):\n    def handle_starttag(self, tag, attrs):\n        if tag == "a": print("Found:", dict(attrs).get("href"))\nLinkParser().feed('<a href="/python">Python</a> <a href="/libraries">Libraries</a>')`,
        solution: `from html.parser import HTMLParser\nclass LinkParser(HTMLParser):\n    def handle_starttag(self, tag, attrs):\n        if tag == "a": print("Found:", dict(attrs).get("href"))\nLinkParser().feed('<a href="/python">Python</a> <a href="/libraries">Libraries</a>')`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'How do you safely read `href` from an `<a>` tag if `href` might be missing?',
          hint: 'Works just like a Python dictionary lookup.',
          solution: `tag.get("href")`,
          explanation: 'Using `tag.get("href")` returns `None` instead of raising `KeyError`.',
        },
      ],
      summary: {
        revisionNotes: [
          'BeautifulSoup converts raw HTML into a DOM tree searchable with `select()` and `find_all()`.',
          'Use `.get_text(strip=True)` and `.get("href")` for clean, crash-free scraping.',
        ],
        keySyntax: ['soup = BeautifulSoup(html, "html.parser")', 'soup.select("div.card a")', 'tag.get_text(strip=True)'],
      },
    },
    lessons: [
      {
        title: 'Parsing HTML with Standard html.parser vs BeautifulSoup',
        explanation: 'Compare standard `html.parser` with BeautifulSoup CSS selector queries.',
        codeExample: `from html.parser import HTMLParser\nclass P(HTMLParser):\n    def handle_starttag(self, t, a):\n        if t == "a": print(dict(a).get("href"))\nP().feed('<a href="/courses">Courses</a>')`,
        expectedOutput: `/courses`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Which BeautifulSoup method accepts standard CSS selectors like `.card > h3`?',
        options: ['soup.css_query()', 'soup.select()', 'soup.xpath()', 'soup.grep()'],
        correctOptionIndex: 1,
        explanation: 'soup.select() queries elements using CSS selector syntax.',
      },
    ],
  },
  {
    slug: 'flask',
    name: 'Flask',
    category: 'Web Development',
    difficulty: 'intermediate',
    prerequisites: ['Functions', 'Decorators', 'JSON Handling'],
    prerequisiteLessonSlugs: ['functions', 'decorators', 'json-handling'],
    requiredLevel: 'intermediate',
    introduction:
      'Flask is a lightweight, extensible Python web micro-framework for building REST APIs and server-rendered web apps with clean `@app.route` decorators and Jinja2 templates.',
    purposeAndUseCases:
      'RESTful JSON microservices, ML model serving endpoints, webhooks, and custom full-stack web apps.',
    installCommand: 'pip install flask',
    runtimeNote: 'Requires `flask` (`pip install flask`) and runs as a persistent WSGI web server (e.g., `gunicorn`).',
    importantFunctions: [
      { name: '@app.route()', signature: '@app.get("/api/items")', summary: 'Bind a URL route to a view function.' },
      { name: 'jsonify()', signature: 'jsonify({"ok": True})', summary: 'Create a JSON response with proper headers.' },
      { name: 'request.get_json()', signature: 'request.get_json(silent=True)', summary: 'Parse incoming JSON request body.' },
      { name: 'render_template()', signature: 'render_template("home.html", user=u)', summary: 'Render HTML using Jinja2 templates.' },
    ],
    miniProjectTitle: 'Python Study Tracker REST API',
    miniProjectBrief: 'Build GET/POST `/api/notes` endpoints with input validation and structured JSON responses.',
    orderIndex: 7,
    richContent: {
      learningObjectives: [
        'Define clean HTTP routes using `@app.get`, `@app.post`, and typed URL converters (`<int:id>`).',
        'Parse incoming JSON safely (`request.get_json(silent=True)`) and return validated JSON responses + status codes.',
        'Structure growing Flask backends cleanly using Blueprints and production WSGI servers (`gunicorn`).',
      ],
      whyUseful:
        'Flask gives you clean HTTP routing, request parsing, cookies, and templating in ~10 lines without locking you into a specific database or frontend.',
      importStatements: ['from flask import Flask, jsonify, request'],
      importantFunctionsDetailed: [
        {
          name: '@app.get / @app.post',
          signature: '@app.post("/api/notes")',
          parameters: 'rule (URL string with optional `<int:id>` converters)',
          returns: 'Decorator registering the view handler',
          summary: 'Maps HTTP method + URL path to a Python handler function.',
        },
        {
          name: 'request.get_json()',
          signature: 'request.get_json(silent=True)',
          parameters: 'silent (bool — return None instead of 400 on bad JSON)',
          returns: 'Parsed dict/list or None',
          summary: 'Safely reads JSON payloads sent by frontend clients.',
        },
        {
          name: 'jsonify()',
          signature: 'jsonify(data), status_code',
          parameters: 'data (JSON-serializable dict/list)',
          returns: 'Flask Response with `application/json`',
          summary: 'Serializes Python dicts into proper HTTP JSON responses.',
        },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Pure-Python HTTP Route Handler Simulation (Runnable)',
          code: `import json\ndef handle_add_note(body_json):\n    data = json.loads(body_json or "{}")\n    title = (data.get("title") or "").strip()\n    if not title:\n        return 400, json.dumps({"error": "title required"})\n    return 201, json.dumps({"id": 1, "title": title})\n\nprint(handle_add_note('{"title": "Learn Flask"}'))`,
          expectedOutput: `(201, '{"id": 1, "title": "Learn Flask"}')`,
          lineByLine: [
            'Simulates Flask request JSON validation and `(status_code, payload)` response formatting.',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: REST API with Validation & Status Codes (Flask)',
          code: `from flask import Flask, jsonify, request\n\napp = Flask(__name__)\nNOTES = []\n\n@app.get("/api/notes")\ndef list_notes():\n    return jsonify({"notes": NOTES})\n\n@app.post("/api/notes")\ndef add_note():\n    body = request.get_json(silent=True) or {}\n    title = (body.get("title") or "").strip()\n    if not title:\n        return jsonify({"error": "title is required"}), 400\n    NOTES.append({"id": len(NOTES) + 1, "title": title})\n    return jsonify(NOTES[-1]), 201`,
          expectedOutput: `POST /api/notes {"title":"Loops"} -> 201 {"id": 1, "title": "Loops"}`,
          lineByLine: [
            'Validates `title` and returns HTTP `400` on invalid input or `201 Created` on success.',
          ],
          isExecutableInSandbox: false,
        },
      ],
      realWorldApplications: [
        'Serving Scikit-learn / PyTorch predictions over HTTP REST endpoints.',
      ],
      bestPractices: [
        'Validate `request.get_json(silent=True) or {}` cleanly before reading keys.',
        'Organize larger Flask apps into Blueprints and serve in production with `gunicorn` (never `debug=True`).',
      ],
      editablePractice: {
        prompt: 'Extend the mini Flask handler check to reject titles shorter than 3 characters with HTTP 400.',
        starterCode: `def validate_note(title):\n    t = (title or "").strip()\n    return (201, {"title": t}) if len(t) >= 3 else (400, {"error": "too short"})\nprint(validate_note("Hi"))\nprint(validate_note("Flask API"))`,
        solution: `def validate_note(title):\n    t = (title or "").strip()\n    return (201, {"title": t}) if len(t) >= 3 else (400, {"error": "too short"})\nprint(validate_note("Hi"))\nprint(validate_note("Flask API"))`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'How do you capture an integer user ID from `/users/42` in a Flask route?',
          hint: 'Use angle-bracket type converter `<int:...>`.',
          solution: `@app.get("/users/<int:user_id>")\ndef get_user(user_id): ...`,
          explanation: '`<int:user_id>` parses and passes `42` as an `int` argument.',
        },
      ],
      summary: {
        revisionNotes: [
          'Flask maps routes with `@app.get` / `@app.post`, reads JSON via `request.get_json()`, and responds via `jsonify()`.',
          'Always return proper HTTP status codes (`201`, `400`, `404`) and split big apps with Blueprints.',
        ],
        keySyntax: ['@app.get("/api/items/<int:id>")', 'body = request.get_json(silent=True) or {}', 'return jsonify(data), 201'],
      },
    },
    lessons: [
      {
        title: 'Routing & JSON Responses in Flask',
        explanation: 'Flask maps HTTP routes to Python functions via decorators.',
        codeExample: `from flask import Flask, jsonify\napp = Flask(__name__)\n@app.get("/health")\ndef health(): return jsonify({"status": "ok"})`,
        expectedOutput: `GET /health -> {"status": "ok"}`,
        isExecutableInSandbox: false,
      },
    ],
    quiz: [
      {
        prompt: 'Why is Flask called a "micro-framework"?',
        options: [
          'It keeps the core minimal and lets you choose extensions for DB/auth as needed',
          'It only runs on microcontrollers',
          'It cannot return JSON',
          'It does not support routes',
        ],
        correctOptionIndex: 0,
        explanation: 'Flask provides routing, request/response, and templating out of the box without forcing an ORM or admin stack.',
      },
    ],
  },
  {
    slug: 'django',
    name: 'Django',
    category: 'Web Development',
    difficulty: 'advanced',
    prerequisites: ['OOP', 'Virtual Environments', 'Database Connectivity'],
    prerequisiteLessonSlugs: ['oop-overview', 'virtual-environments', 'database-connectivity'],
    requiredLevel: 'advanced',
    introduction:
      'Django is a full-featured, "batteries-included" Python web framework providing a built-in ORM, schema migrations, authentication, an auto-generated Admin panel, and strong CSRF/SQLi security protections.',
    purposeAndUseCases:
      'Full-stack SaaS web apps, content portals, e-commerce platforms, and enterprise REST backends (with Django REST Framework).',
    installCommand: 'pip install django',
    runtimeNote: 'Requires `django` and project scaffolding (`django-admin startproject`) in a persistent environment.',
    importantFunctions: [
      { name: 'models.Model', signature: 'class Course(models.Model): ...', summary: 'Define database tables as Python classes.' },
      { name: 'migrate', signature: 'python manage.py migrate', summary: 'Apply versioned DB schema migrations.' },
      { name: 'path()', signature: 'path("courses/", views.course_list)', summary: 'Route URLs cleanly.' },
      { name: 'objects.filter()', signature: 'Course.objects.filter(level="beginner")', summary: 'SQL-injection-safe ORM queries.' },
    ],
    miniProjectTitle: 'Django Learning Catalog App',
    miniProjectBrief: 'Model `Course` and `Lesson` tables with ForeignKey relations, register in Django Admin, and expose a list view.',
    orderIndex: 8,
    richContent: {
      learningObjectives: [
        'Model relational tables cleanly using Django ORM `models.Model` classes and `ForeignKey` relations.',
        'Generate and apply schema changes safely with `makemigrations` and `migrate`.',
        'Avoid N+1 query performance traps cleanly using `.select_related()` and `.prefetch_related()`.',
      ],
      whyUseful:
        'Instead of manually wiring an ORM, migration tool, password auth, CSRF middleware, and admin UI from scratch, Django provides all of them battle-tested out of the box.',
      importStatements: ['from django.db import models', 'from django.urls import path'],
      importantFunctionsDetailed: [
        {
          name: 'models.Model',
          signature: 'class Lesson(models.Model): course = models.ForeignKey(Course, on_delete=models.CASCADE)',
          parameters: 'Field definitions (`CharField`, `IntegerField`, `ForeignKey`)',
          returns: 'ORM Model class with `.objects` manager',
          summary: 'Generates PostgreSQL/SQLite tables and parameterized CRUD queries.',
        },
        {
          name: 'QuerySet.select_related()',
          signature: 'Lesson.objects.select_related("course").all()',
          parameters: 'Foreign-key field names',
          returns: 'Optimized QuerySet using SQL JOIN',
          summary: 'Prevents the N+1 query performance trap when rendering related records.',
        },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Relational Models & Optimized QuerySet (Django)',
          code: `from django.db import models\n\nclass Course(models.Model):\n    title = models.CharField(max_length=120)\n    level = models.CharField(max_length=20, default="beginner")\n\nclass Lesson(models.Model):\n    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="lessons")\n    title = models.CharField(max_length=150)\n\n# Optimized query fetching lessons + parent course in 1 SQL JOIN:\n# Lesson.objects.select_related("course").filter(course__level="beginner")`,
          expectedOutput: `(Defines 1-to-many Course -> Lesson tables with SQL JOIN optimization)`,
          lineByLine: [
            '`related_name="lessons"` lets you access `course.lessons.all()`.',
            '`select_related("course")` avoids firing extra SQL queries inside loops.',
          ],
          isExecutableInSandbox: false,
        },
        {
          title: 'Example 2: Simulating Foreign-Key JOIN Queries in SQLite (Runnable)',
          code: `import sqlite3\nwith sqlite3.connect(":memory:") as conn:\n    conn.execute("CREATE TABLE course (id INT, level TEXT)")\n    conn.execute("CREATE TABLE lesson (title TEXT, course_id INT)")\n    conn.execute("INSERT INTO course VALUES (1, 'beginner')")\n    conn.execute("INSERT INTO lesson VALUES ('Variables', 1)")\n    rows = conn.execute("SELECT l.title, c.level FROM lesson l JOIN course c ON l.course_id = c.id").fetchall()\n    print("ORM-equivalent JOIN:", rows)`,
          expectedOutput: `ORM-equivalent JOIN: [('Variables', 'beginner')]`,
          lineByLine: [
            'Shows the exact single SQL `JOIN` generated behind Django’s `.select_related("course")`.',
          ],
          isExecutableInSandbox: true,
        },
      ],
      realWorldApplications: [
        'Instagram, Disqus, Mozilla, and large CMS/SaaS backends.',
      ],
      bestPractices: [
        'Generate schema changes via `makemigrations` and apply with `migrate`.',
        'Use `select_related` / `prefetch_related` to avoid N+1 query cascades and keep `SECRET_KEY` in env vars.',
      ],
      editablePractice: {
        prompt: 'Practice the underlying SQL JOIN equivalent of Django `Lesson.objects.select_related("course")`.',
        starterCode: `import sqlite3\nwith sqlite3.connect(":memory:") as c:\n    c.execute("CREATE TABLE course (id INT, name TEXT)")\n    c.execute("INSERT INTO course VALUES (1, 'Python Basics')")\n    print(c.execute("SELECT * FROM course").fetchall())`,
        solution: `import sqlite3\nwith sqlite3.connect(":memory:") as c:\n    c.execute("CREATE TABLE course (id INT, name TEXT)")\n    c.execute("INSERT INTO course VALUES (1, 'Python Basics')")\n    print(c.execute("SELECT * FROM course WHERE id = ?", (1,)).fetchall())`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'Which two Django commands create and apply database schema changes after editing `models.py`?',
          hint: 'Two `manage.py` subcommands.',
          solution: `python manage.py makemigrations && python manage.py migrate`,
          explanation: '`makemigrations` records model diffs; `migrate` runs SQL DDL on the database.',
        },
      ],
      summary: {
        revisionNotes: [
          'Django is a full-stack MVT framework bundling ORM models, schema migrations, auth, and an Admin UI.',
          'Always use `select_related()` when rendering related ForeignKey fields in lists.',
        ],
        keySyntax: ['python manage.py makemigrations', 'python manage.py migrate', 'Course.objects.filter(...)'],
      },
    },
    lessons: [
      {
        title: 'Django MVT Architecture & ORM Models',
        explanation: 'Django follows Model-View-Template (MVT).',
        codeExample: `from django.db import models\nclass Course(models.Model):\n    title = models.CharField(max_length=120)`,
        expectedOutput: `(Defines Course table)`,
        isExecutableInSandbox: false,
      },
    ],
    quiz: [
      {
        prompt: 'Which Django CLI command applies pending model changes to the database?',
        options: ['python manage.py migrate', 'python manage.py compile', 'django-admin deploy', 'pip install migrate'],
        correctOptionIndex: 0,
        explanation: 'makemigrations generates migration files and migrate applies them to the database.',
      },
    ],
  },
  {
    slug: 'scikit-learn',
    name: 'Scikit-learn',
    category: 'Machine Learning Introduction',
    difficulty: 'advanced',
    prerequisites: ['NumPy', 'Pandas', 'Functions', 'Type Hints'],
    prerequisiteLessonSlugs: ['functions', 'comprehensions', 'performance-optimization'],
    requiredLevel: 'advanced',
    introduction:
      'Scikit-learn is Python’s industry-standard library for classical Machine Learning, offering a consistent `.fit()` / `.predict()` / `.score()` API for regression, classification, clustering, preprocessing, and `Pipeline` evaluation.',
    purposeAndUseCases:
      'Predicting numeric outcomes, classifying spam or student risk, customer clustering, and leakage-free cross-validation.',
    installCommand: 'pip install scikit-learn',
    runtimeNote: 'Requires `scikit-learn`, `numpy`, and `scipy` installed in your Python environment.',
    importantFunctions: [
      { name: 'train_test_split()', signature: 'train_test_split(X, y, test_size=0.2, random_state=42)', summary: 'Split held-out evaluation data cleanly.' },
      { name: 'Pipeline()', signature: 'Pipeline([("scaler", StandardScaler()), ("model", ...)])', summary: 'Bundle preprocessing + estimator without data leakage.' },
      { name: 'model.fit() / .predict()', signature: 'model.fit(X_train, y_train)', summary: 'Train and run predictions uniformly.' },
      { name: 'cross_val_score()', signature: 'cross_val_score(pipe, X, y, cv=5)', summary: 'Evaluate generalization across K folds.' },
    ],
    miniProjectTitle: 'Study Hours to Exam Score Predictor',
    miniProjectBrief: 'Split features into train/test sets, build a `StandardScaler + Ridge` Pipeline, and evaluate RMSE & R².',
    orderIndex: 9,
    richContent: {
      learningObjectives: [
        'Separate evaluation sets early with `train_test_split(..., random_state=42)` before touching feature statistics.',
        'Bundle scalers, encoders, and models inside `Pipeline` so preprocessing never leaks test data.',
        'Evaluate classifiers and regressors using consistent `.fit()`, `.predict()`, `.score()`, and `cross_val_score()`.',
      ],
      whyUseful:
        'Scikit-learn unifies dozens of algorithms (LinearRegression, RandomForest, LogisticRegression, KMeans) under one predictable API and prevents common ML leakage traps via `Pipeline`.',
      importStatements: [
        'from sklearn.model_selection import train_test_split',
        'from sklearn.pipeline import Pipeline',
        'from sklearn.preprocessing import StandardScaler',
      ],
      importantFunctionsDetailed: [
        {
          name: 'train_test_split()',
          signature: 'train_test_split(X, y, test_size=0.2, random_state=42, stratify=None)',
          parameters: 'X (2D features), y (1D targets), test_size (fraction), random_state (seed), stratify (for imbalanced classes)',
          returns: 'Tuple `(X_train, X_test, y_train, y_test)`',
          summary: 'Separates unseen evaluation data BEFORE scaling or fitting.',
        },
        {
          name: 'Pipeline()',
          signature: 'Pipeline(steps=[("name", transformer_or_model), ...])',
          parameters: 'steps (list of `(name, estimator)` tuples)',
          returns: 'Composite Estimator with `.fit()`, `.predict()`, `.score()`',
          summary: 'Ensures scalers/imputers fit ONLY on training folds during cross-validation.',
        },
      ],
      practicalExamples: [
        {
          title: 'Example 1: Pure-Python Least Squares Regression (Runnable)',
          code: `hours = [1, 2, 3, 4, 5]\nscores = [52, 61, 70, 81, 90]\nmx, my = sum(hours) / len(hours), sum(scores) / len(scores)\nslope = sum((x - mx) * (y - my) for x, y in zip(hours, scores)) / sum((x - mx) ** 2 for x in hours)\nintercept = my - slope * mx\nprint(f"Model: score = {slope:.2f}*hours + {intercept:.2f}")\nprint("Predicted for 6 hrs:", round(slope * 6 + intercept, 1))`,
          expectedOutput: `Model: score = 9.60*hours + 42.00\nPredicted for 6 hrs: 99.6`,
          lineByLine: [
            'Computes exact OLS slope and intercept in pure Python, matching Scikit-learn `LinearRegression`.',
          ],
          isExecutableInSandbox: true,
        },
        {
          title: 'Example 2: Leakage-Free Scikit-learn Pipeline',
          code: `from sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import Ridge\n\nX = [[1, 2], [2, 4], [3, 5], [4, 7], [5, 9]]\ny = [52, 61, 70, 81, 90]\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)\npipe = Pipeline([("scaler", StandardScaler()), ("reg", Ridge())])\npipe.fit(X_tr, y_tr)\nprint("Predictions:", pipe.predict(X_te))`,
          expectedOutput: `(Outputs Ridge predictions on X_te without scaling leakage)`,
          lineByLine: [
            '`Pipeline` fits `StandardScaler` exclusively on `X_tr`, then transforms `X_te` safely.',
          ],
          isExecutableInSandbox: false,
        },
      ],
      realWorldApplications: [
        'Customer churn prediction, credit risk scoring, recommendation ranking, and medical triage.',
      ],
      bestPractices: [
        'Always split data with `train_test_split` FIRST before fitting scalers, encoders, or imputers.',
        'Bundle preprocessing and estimators inside `sklearn.pipeline.Pipeline` to prevent data leakage.',
      ],
      editablePractice: {
        prompt: 'Experiment with pure-Python MSE and Linear Regression slope/intercept estimation.',
        starterCode: `hours = [1, 2, 3, 4, 5]\nscores = [52, 61, 70, 81, 90]\npred = [42.0 + 9.6 * h for h in hours]\nmse = sum((a - p) ** 2 for a, p in zip(scores, pred)) / len(scores)\nprint("Predictions:", pred)\nprint("MSE:", round(mse, 2))`,
        solution: `hours = [1, 2, 3, 4, 5]\nscores = [52, 61, 70, 81, 90]\npred = [42.0 + 9.6 * h for h in hours]\nmse = sum((a - p) ** 2 for a, p in zip(scores, pred)) / len(scores)\nprint("Predictions:", pred)\nprint("MSE:", round(mse, 2))`,
        isExecutableInSandbox: true,
      },
      miniExercises: [
        {
          question: 'Why must you NEVER run `scaler.fit_transform(X)` BEFORE calling `train_test_split`?',
          hint: 'Think about test data leaking into training mean and std.',
          solution: 'Fitting the scaler on all data leaks test-set mean/variance into training (data leakage). Put `StandardScaler` inside a `Pipeline` after splitting.',
          explanation: 'Preventing data leakage keeps evaluation scores honest.',
        },
      ],
      summary: {
        revisionNotes: [
          'Split first (`train_test_split`), wrap preprocessing + estimator in `Pipeline`, and evaluate with `cross_val_score`.',
          'All Scikit-learn estimators follow `.fit()`, `.predict()`, and `.score()`.',
        ],
        keySyntax: ['train_test_split(X, y, test_size=0.2, random_state=42)', 'Pipeline([("scaler", StandardScaler()), ("reg", Ridge())])'],
      },
    },
    lessons: [
      {
        title: 'Linear Prediction in Pure Python vs Scikit-learn',
        explanation: 'Every Scikit-learn model follows `.fit(X, y)` then `.predict(X_new)`.',
        codeExample: `hours = [1, 2, 3, 4, 5]\nscores = [52, 61, 70, 81, 90]\nprint("Avg score:", sum(scores) / len(scores))`,
        expectedOutput: `Avg score: 70.8`,
        isExecutableInSandbox: true,
      },
    ],
    quiz: [
      {
        prompt: 'Why do we split data with `train_test_split` before fitting a model?',
        options: [
          'To evaluate how well the model generalizes to unseen data',
          'To double the dataset size',
          'To delete missing columns',
          'To bypass feature scaling',
        ],
        correctOptionIndex: 0,
        explanation: 'Testing on held-out data detects overfitting and measures real generalization.',
      },
    ],
  },
  ...LIBRARIES_EXTRA_SEED,
];
