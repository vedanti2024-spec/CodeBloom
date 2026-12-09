import type { LessonSeed } from './lessonTypes.ts';

export const ADVANCED_EXTRA_LESSONS: LessonSeed[] = [
  {
    slug: 'package-management',
    moduleSlug: 'advanced-architecture',
    moduleTitle: 'Advanced Python Architecture',
    title: 'Package Management (pip, venv, pyproject.toml)',
    topicCategory: 'tooling',
    orderIndex: 20,
    durationMinutes: 18,
    xpReward: 50,
    explanation:
      'Modern Python package management isolates project dependencies inside virtual environments (`venv`), installs packages cleanly via `pip`, and declares reproducible metadata in `pyproject.toml` or `requirements.txt`.',
    realLifeExample:
      'Keeping each kitchen recipe’s exact spice jars in its own labeled box (`venv`) instead of mixing every dish’s spices into one giant drawer (`global Python`).',
    codeExample: `import sys\nfrom importlib import metadata\n\nprint("Python:", sys.version.split()[0])\nprint("Executable isolated:", sys.prefix != sys.base_prefix)\nprint("Installed distributions:", len(list(metadata.distributions())))`,
    expectedOutput: `Python: 3.x\nExecutable isolated: False\nInstalled distributions: ...`,
    stepByStep: [
      'sys.prefix != sys.base_prefix checks whether Python runs inside an isolated virtual environment.',
      'importlib.metadata inspects installed packages at runtime.',
    ],
    practicePrompt:
      'Inspect `importlib.metadata` and print the version of `pip` if installed, or `"pip check complete"` safely using `try / except`.',
    practiceStarterCode: `from importlib import metadata\n`,
    practiceSolution: `from importlib import metadata\ntry:\n    print("pip:", metadata.version("pip"))\nexcept metadata.PackageNotFoundError:\n    print("pip check complete")`,
    richContent: {
      learningObjectives: [
        'Isolate project dependencies cleanly inside per-project virtual environments (`python -m venv .venv`).',
        'Declare project metadata and reproducible version constraints inside `pyproject.toml`.',
        'Inspect installed package distributions programmatically with `importlib.metadata`.',
      ],
      whyImportant:
        'Clean packaging and dependency pinning stop "works on my machine" failures across teammates, Docker builds, and cloud deployments.',
      detailedOverview: [
        'What is package management? Package management covers installing third-party libraries (`requests`, `pandas`, `fastapi`), pinning exact compatible versions, and isolating dependencies per project.',
        'Why do we need it? Project A might require `flask==2.3` while Project B uses `flask==3.1`. Installing globally causes version conflicts; virtual environments (`python -m venv .venv`) give each project a clean dependency tree.',
        'How does modern Python configure packages? `pyproject.toml` (PEP 621 / PEP 517) is the standard manifest declaring `[project]`, dependencies, build backend, and tooling settings, complemented by lockfiles or `requirements.txt`.',
      ],
      syntaxGuide: {
        syntax: `# Create & activate virtual environment\npython -m venv .venv\npip install -r requirements.txt\npip freeze > requirements.txt`,
        structureNotes: 'Always activate `.venv` before running `pip install` so packages never pollute system Python.',
        breakdown: [
          { token: 'python -m venv .venv', meaning: 'Creates an isolated Python environment folder.' },
          { token: 'pip install pkg', meaning: 'Installs packages from PyPI into the active environment.' },
          { token: 'pyproject.toml', meaning: 'Modern unified project configuration & dependency manifest.' },
        ],
        variations: ['Modern tools like `uv` and `poetry` manage virtualenvs and lockfiles even faster around `pyproject.toml`.'],
      },
      examples: [
        {
          title: 'Example 1: Sample pyproject.toml Structure Printed in Python',
          levelLabel: 'Basic Understanding',
          code: `pyproject = """[project]\nname = "codebloom-app"\nversion = "1.0.0"\nrequires-python = ">=3.11"\ndependencies = ["fastapi>=0.110", "pydantic>=2.0"]"""\nprint(pyproject)`,
          expectedOutput: `[project]\nname = "codebloom-app"\nversion = "1.0.0"\nrequires-python = ">=3.11"\ndependencies = ["fastapi>=0.110", "pydantic>=2.0"]`,
          lineByLine: [
            'Declares package name, semantic version, minimum Python version, and dependencies.',
          ],
        },
        {
          title: 'Example 2: Checking Virtual Environment Isolation & Executable Path',
          levelLabel: 'Practical Application',
          code: `import sys\nfrom pathlib import Path\n\nis_isolated = sys.prefix != sys.base_prefix\nprint("Python version:", sys.version.split()[0])\nprint("Executable:", Path(sys.executable).name)\nprint("Virtualenv active?", is_isolated)`,
          expectedOutput: `Python version: 3.14.x\nExecutable: python\nVirtualenv active? False`,
          lineByLine: [
            'When running inside `.venv`, `sys.prefix` differs from the system `sys.base_prefix`.',
          ],
        },
        {
          title: 'Example 3: Parsing and Validating requirements.txt Entries',
          levelLabel: 'Real-World Scenario',
          code: `raw_reqs = """\n# Production dependencies\nfastapi==0.115.0\npydantic>=2.9.0\nuvicorn[standard]==0.30.6\n""".strip().splitlines()\n\npkg_lines = [line.strip() for line in raw_reqs if line.strip() and not line.strip().startswith("#")]\nfor dep in pkg_lines:\n    print("Pinned dependency:", dep)`,
          expectedOutput: `Pinned dependency: fastapi==0.115.0\nPinned dependency: pydantic>=2.9.0\nPinned dependency: uvicorn[standard]==0.30.6`,
          lineByLine: [
            'Filters out comments and blank lines cleanly.',
            'Demonstrates exact pinning (`==`), minimum compatible version (`>=`), and extras (`[standard]`).',
          ],
        },
      ],
      realWorldApplications: [
        { title: 'CI/CD Reproducibility', description: 'Deploying identical package versions from laptop to cloud containers.' },
      ],
      commonMistakes: [
        {
          title: 'Installing Packages Globally Without venv',
          errorType: 'Environment Conflict',
          incorrectCode: `# Running pip install outside any venv`,
          whyIncorrect: 'Upgrading a library for one project silently breaks older projects on the same machine.',
          correctedCode: `# python -m venv .venv && .venv/Scripts/activate && pip install requests`,
          explanation: 'Use one virtual environment per project.',
        },
      ],
      bestPractices: [
        'Add `.venv/` to `.gitignore` and commit `pyproject.toml` / `requirements.txt`.',
        'Use `python -m pip install ...` so packages install into the exact active interpreter.',
      ],
      tipsAndTricks: [
        'Tools like `uv` (`uv venv`, `uv pip sync`) install lockfiles significantly faster while following PEP 621 `pyproject.toml`.',
      ],
      warningsAndLimitations: [
        'Avoid unpinned bare package names (`requests` with zero version constraint) in production builds—major releases can introduce breaking changes.',
      ],
      exercises: [
        {
          type: 'Understanding',
          difficulty: 'Easy',
          question: 'Which standard file unifies Python build metadata and dependencies?',
          hint: 'Standardized under PEP 621 in TOML format.',
          solution: `pyproject.toml`,
          explanation: 'PEP 621 standardized pyproject.toml as Python’s modern manifest.',
        },
        {
          type: 'MCQ',
          difficulty: 'Medium',
          question: 'Which operator inside `requirements.txt` allows patch updates while preventing incompatible major upgrades (e.g. `2.4` -> `2.9`, NOT `3.0`)?',
          options: ['==', '~=', '!=', '<'],
          correctOptionIndex: 1,
          hint: 'Called the compatible-release operator.',
          solution: '~=',
          explanation: '`~=2.4.0` allows `>=2.4.0, <2.5.0` (or `~=2.4` allows `>=2.4, <3.0`).',
        },
      ],
      summary: {
        revisionNotes: [
          'Always isolate each project inside `.venv` (`python -m venv .venv`).',
          'Declare package metadata and constraints in `pyproject.toml` (PEP 621) and lock files.',
          'Check `sys.prefix != sys.base_prefix` or `importlib.metadata` to inspect environments cleanly.',
        ],
        keySyntax: ['python -m venv .venv', 'python -m pip install -r requirements.txt'],
      },
    },
    quiz: [
      {
        prompt: 'Which command creates a built-in Python virtual environment named `.venv`?',
        options: ['pip create .venv', 'python -m venv .venv', 'venv --init', 'python install venv'],
        correctOptionIndex: 1,
        explanation: '`python -m venv .venv` invokes Python’s built-in virtual environment module.',
      },
      {
        prompt: 'Which file is the PEP 621 standard for declaring modern Python project metadata and dependencies?',
        options: ['setup.cfg only', 'pyproject.toml', 'package.json', 'manifest.xml'],
        correctOptionIndex: 1,
        explanation: '`pyproject.toml` is Python’s modern unified packaging configuration.',
      },
    ],
  },
];
