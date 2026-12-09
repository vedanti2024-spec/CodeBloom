export interface ProjectTestSpec {
  label: string;
  assertCode: string;
}

export interface ProjectUpgradeSpec {
  starterCode: string;
  exampleInput: string;
  exampleOutput: string;
  hints: string[];
  evaluationCriteria: string[];
  testCases: ProjectTestSpec[];
}

export const PROJECT_SPECS_BY_SLUG: Record<string, ProjectUpgradeSpec> = {
  // ===== BEGINNER (10) =====
  calculator: {
    starterCode: `def operate(a, op, b):
    """Support +, -, *, / operations and return round(result, 2) or 'Cannot divide by zero'."""
    # TODO: Handle +, -, *, / and return round(value, 2)
    pass
`,
    exampleInput: 'operate(10, "/", 3)',
    exampleOutput: '3.33',
    hints: [
      'Use if/elif/else to branch on "+", "-", "*", and "/".',
      'Check if b == 0 before dividing and return the string "Cannot divide by zero".',
    ],
    evaluationCriteria: ['Supports +, -, *, /', 'Handles zero division cleanly', 'Rounds results to 2 decimals'],
    testCases: [
      { label: 'Addition & subtraction', assertCode: 'assert operate(12, "+", 8) == 20 and operate(12, "-", 5) == 7' },
      { label: 'Multiplication & division rounding', assertCode: 'assert operate(3, "*", 4) == 12 and operate(10, "/", 3) == 3.33' },
      { label: 'Division by zero guard', assertCode: 'assert operate(10, "/", 0) == "Cannot divide by zero"' },
    ],
  },
  'number-guessing-game': {
    starterCode: `def evaluate_guesses(secret, guesses):
    """Return 'Won in <N> tries!' on match, else 'Out of guesses'."""
    # TODO: Loop through guesses with attempt index starting at 1
    pass
`,
    exampleInput: 'evaluate_guesses(42, [25, 60, 42])',
    exampleOutput: '"Won in 3 tries!"',
    hints: [
      'Use enumerate(guesses, 1) to track attempt numbers cleanly.',
      'Return f"Won in {attempt} tries!" as soon as guess == secret.',
    ],
    evaluationCriteria: ['Counts attempts from 1', 'Stops on first exact match', 'Returns "Out of guesses" if missing'],
    testCases: [
      { label: 'Wins on matching guess', assertCode: 'assert evaluate_guesses(42, [25, 60, 42]) == "Won in 3 tries!"' },
      { label: 'Wins on first try', assertCode: 'assert evaluate_guesses(7, [7]) == "Won in 1 tries!"' },
      { label: 'Handles no matching guess', assertCode: 'assert evaluate_guesses(10, [1, 2, 3]) == "Out of guesses"' },
    ],
  },
  'quiz-application': {
    starterCode: `def grade_quiz(questions, user_answers):
    """Return {'score': int, 'total': int, 'percentage': float}."""
    # TODO: Compare each question['ans'] with user_answers cleanly
    pass
`,
    exampleInput: 'grade_quiz([{"q": "Keyword?", "ans": "def"}], ["def"])',
    exampleOutput: "{'score': 1, 'total': 1, 'percentage': 100.0}",
    hints: [
      'Use zip(questions, user_answers) to pair each question with the user answer.',
      'Handle empty questions safely so total == 0 returns percentage 0.0.',
    ],
    evaluationCriteria: ['Accurately compares answers', 'Computes percentage rounded to 1 decimal', 'Returns dict summary'],
    testCases: [
      {
        label: 'Grades mixed correct/wrong answers',
        assertCode:
          'qs = [{"q": "Fn?", "ans": "def"}, {"q": "Tuple?", "ans": "tuple"}]\nres = grade_quiz(qs, ["def", "list"])\nassert res["score"] == 1 and res["total"] == 2 and res["percentage"] == 50.0',
      },
      {
        label: '100% score calculation',
        assertCode: 'res = grade_quiz([{"q": "A", "ans": "1"}], ["1"])\nassert res["score"] == 1 and res["percentage"] == 100.0',
      },
    ],
  },
  'todo-list': {
    starterCode: `def create_todo_manager():
    """Return a dict or helper set, OR implement create_task(tasks, title) and complete_task(tasks, index)."""
    # Keep starter helper signature simple: implement add_task(tasks, title) & complete_task(tasks, idx) & pending_count(tasks)
    pass

def add_task(tasks, title):
    # TODO: Append {"title": title, "done": False} and return tasks
    pass

def complete_task(tasks, idx):
    # TODO: Mark tasks[idx]["done"] = True when idx is valid
    pass

def pending_count(tasks):
    # TODO: Return number of tasks where done is False
    pass
`,
    exampleInput: 'tasks=[]; add_task(tasks, "Study"); complete_task(tasks, 0)',
    exampleOutput: 'pending_count(tasks) == 0',
    hints: [
      'Append {"title": title, "done": False} inside add_task.',
      'Sum 1 for each task where not task["done"] inside pending_count.',
    ],
    evaluationCriteria: ['Adds tasks with title and done flag', 'Marks task done by index', 'Counts pending items accurately'],
    testCases: [
      { label: 'Add tasks increases list', assertCode: 't = []\nadd_task(t, "A")\nadd_task(t, "B")\nassert len(t) == 2 and pending_count(t) == 2' },
      { label: 'Complete task updates status', assertCode: 't = []\nadd_task(t, "A")\ncomplete_task(t, 0)\nassert t[0]["done"] is True and pending_count(t) == 0' },
    ],
  },
  'password-generator': {
    starterCode: `import secrets, string

def generate_password(length=12):
    """Return a random password of at least 8 chars containing letters and digits."""
    # TODO: Enforce length >= 8 (raise ValueError if < 8) and build with secrets.choice
    pass
`,
    exampleInput: 'generate_password(14)',
    exampleOutput: '14-character strong password string',
    hints: [
      'Validate if length < 8 and raise ValueError("Password length must be >= 8").',
      'Guarantee at least one uppercase, lowercase, digit, and symbol before shuffling/filling.',
    ],
    evaluationCriteria: ['Enforces minimum length >= 8', 'Uses secrets module', 'Includes letters, digits, symbols'],
    testCases: [
      { label: 'Exact requested length', assertCode: 'pw = generate_password(14)\nassert isinstance(pw, str) and len(pw) == 14' },
      { label: 'Contains letters & digits', assertCode: 'pw = generate_password(12)\nassert any(c.isalpha() for c in pw) and any(c.isdigit() for c in pw)' },
      { label: 'Rejects length < 8', assertCode: 'try:\n    generate_password(4)\n    assert False, "Should reject length < 8"\nexcept ValueError:\n    pass' },
    ],
  },
  'temperature-converter': {
    starterCode: `def c_to_f(celsius):
    """Convert Celsius to Fahrenheit rounded to 2 decimals. Reject < -273.15."""
    # TODO: Implement (c * 9 / 5) + 32
    pass

def f_to_c(fahrenheit):
    """Convert Fahrenheit to Celsius rounded to 2 decimals."""
    # TODO: Implement (f - 32) * 5 / 9
    pass
`,
    exampleInput: 'c_to_f(100), f_to_c(32)',
    exampleOutput: '(212.0, 0.0)',
    hints: [
      'Check if celsius < -273.15 and raise ValueError("Below absolute zero").',
      'Round both conversion outputs with round(value, 2).',
    ],
    evaluationCriteria: ['Accurate C -> F conversion', 'Accurate F -> C conversion', 'Rejects sub-absolute-zero input'],
    testCases: [
      { label: 'Boiling & freezing C to F', assertCode: 'assert c_to_f(100) == 212.0 and c_to_f(0) == 32.0' },
      { label: 'F to C conversion', assertCode: 'assert f_to_c(32) == 0.0 and f_to_c(98.6) == 37.0' },
      { label: 'Absolute zero guard', assertCode: 'try:\n    c_to_f(-300)\n    assert False\nexcept ValueError:\n    pass' },
    ],
  },
  'dice-rolling-simulator': {
    starterCode: `import random

def roll_dice(n=5, seed=42):
    """Roll n 6-sided dice deterministically with seed and return {'rolls': list, 'sum': int, 'avg': float}."""
    # TODO: Seed random, roll n ints in 1..6, compute sum and rounded average
    pass
`,
    exampleInput: 'roll_dice(3, seed=7)',
    exampleOutput: "{'rolls': [...], 'sum': ..., 'avg': ...}",
    hints: [
      'Call random.seed(seed) first when seed is provided.',
      'Use [random.randint(1, 6) for _ in range(n)] to generate rolls.',
    ],
    evaluationCriteria: ['Supports configurable roll count & seed', 'Rolls always in 1..6', 'Returns rolls, sum, and avg'],
    testCases: [
      { label: 'Generates valid range rolls', assertCode: 'r = roll_dice(5, seed=42)\nassert len(r["rolls"]) == 5 and all(1 <= x <= 6 for x in r["rolls"])' },
      { label: 'Sum and deterministic seed', assertCode: 'a = roll_dice(4, seed=10)\nb = roll_dice(4, seed=10)\nassert a == b and a["sum"] == sum(a["rolls"])' },
    ],
  },
  'rock-paper-scissors': {
    starterCode: `def play_round(player1, player2):
    """Compare moves ('rock', 'paper', 'scissors') case-insensitively and return 'p1', 'p2', or 'draw'. Raise ValueError on invalid move."""
    # TODO: Normalize strings with .strip().lower() and determine winner
    pass
`,
    exampleInput: 'play_round("Rock", "scissors")',
    exampleOutput: '"p1"',
    hints: [
      'Normalize inputs with .strip().lower().',
      'Store valid moves in {"rock", "paper", "scissors"} and raise ValueError for unknown moves.',
    ],
    evaluationCriteria: ['Handles rock/paper/scissors rules', 'Case-insensitive matching', 'Rejects invalid move strings'],
    testCases: [
      { label: 'Winning combinations', assertCode: 'assert play_round("rock", "scissors") == "p1" and play_round("scissors", "rock") == "p2"' },
      { label: 'Draw & case insensitivity', assertCode: 'assert play_round("Paper", "paper") == "draw"' },
      { label: 'Rejects invalid move', assertCode: 'try:\n    play_round("lizard", "rock")\n    assert False\nexcept ValueError:\n    pass' },
    ],
  },
  'word-counter-cli': {
    starterCode: `def analyze_text(text):
    """Return {'words': int, 'chars_no_space': int, 'longest': str} for input text."""
    # TODO: Split words, strip trailing punctuation . , ! ?, find longest word
    pass
`,
    exampleInput: 'analyze_text("Python makes coding fun!")',
    exampleOutput: "{'words': 4, 'chars_no_space': 21, 'longest': 'coding'}",
    hints: [
      'Clean tokens with w.strip(".,!?;:") after splitting on whitespace.',
      'Handle empty text safely so longest is "" and words is 0.',
    ],
    evaluationCriteria: ['Counts words accurately', 'Excludes spaces from char count', 'Finds longest cleaned word'],
    testCases: [
      { label: 'Counts words and longest word', assertCode: 'r = analyze_text("Python makes coding fun!")\nassert r["words"] == 4 and r["longest"] in ("Python", "coding")' },
      { label: 'Handles empty text', assertCode: 'r = analyze_text("   ")\nassert r["words"] == 0 and r["chars_no_space"] == 0 and r["longest"] == ""' },
    ],
  },
  'grade-calculator': {
    starterCode: `def evaluate_report(marks):
    """Accept dict of {subject: score (0..100)}. Return {'average': float, 'grade': str, 'passed': bool}."""
    # TODO: Validate 0 <= score <= 100 (raise ValueError if invalid), calculate avg & letter grade (A>=90, B>=75, C>=60, D>=40, F<40)
    pass
`,
    exampleInput: 'evaluate_report({"Math": 92, "Python": 96})',
    exampleOutput: "{'average': 94.0, 'grade': 'A', 'passed': True}",
    hints: [
      'Check every value v in marks.values(): if v < 0 or v > 100 raise ValueError.',
      'Grade threshold order: A >= 90, B >= 75, C >= 60, D >= 40, else F.',
    ],
    evaluationCriteria: ['Validates 0..100 score range', 'Computes rounded average', 'Maps grade A-F & pass status'],
    testCases: [
      { label: 'Grade A and pass', assertCode: 'r = evaluate_report({"Math": 92, "Python": 96})\nassert r["average"] == 94.0 and r["grade"] == "A" and r["passed"] is True' },
      { label: 'Failing report check', assertCode: 'r = evaluate_report({"Quiz": 30})\nassert r["grade"] == "F" and r["passed"] is False' },
      { label: 'Invalid mark guard', assertCode: 'try:\n    evaluate_report({"X": 120})\n    assert False\nexcept ValueError:\n    pass' },
    ],
  },

  // ===== INTERMEDIATE (10) =====
  'expense-tracker': {
    starterCode: `class ExpenseTracker:
    def __init__(self, budget=1000):
        # TODO: Initialize budget and entries list
        pass

    def add(self, title, category, amount):
        # TODO: Reject amount <= 0 with ValueError, otherwise append entry dict
        pass

    def summary(self):
        # TODO: Return {'total': float/int, 'by_category': dict, 'over_budget': bool}
        pass
`,
    exampleInput: 't = ExpenseTracker(500); t.add("Course", "Edu", 300); t.summary()',
    exampleOutput: "{'total': 300, 'by_category': {'Edu': 300}, 'over_budget': False}",
    hints: [
      'Validate amount > 0 inside add() and raise ValueError for <= 0.',
      'Aggregate totals per category using a dict inside summary().',
    ],
    evaluationCriteria: ['Rejects non-positive amounts', 'Totals expenses by category', 'Flags over-budget status'],
    testCases: [
      { label: 'Tracks totals and budget flag', assertCode: 't = ExpenseTracker(500)\nt.add("Course", "Edu", 300)\nt.add("Book", "Edu", 250)\ns = t.summary()\nassert s["total"] == 550 and s["by_category"]["Edu"] == 550 and s["over_budget"] is True' },
      { label: 'Rejects negative expense', assertCode: 't = ExpenseTracker(500)\ntry:\n    t.add("Bad", "Misc", -10)\n    assert False\nexcept ValueError:\n    pass' },
    ],
  },
  'contact-management-system': {
    starterCode: `import re

class ContactBook:
    def __init__(self):
        # TODO: Store contacts cleanly
        pass

    def add(self, name, email, phone=""):
        # TODO: Validate email format via regex, raise ValueError if invalid
        pass

    def search(self, query):
        # TODO: Return list of matching contact names case-insensitively
        pass
`,
    exampleInput: 'cb = ContactBook(); cb.add("Riya", "riya@codebloom.dev"); cb.search("riy")',
    exampleOutput: '["Riya"]',
    hints: [
      'Match email with re.match(r"^[\\w.-]+@[\\w.-]+\\.\\w+$", email).',
      'Compare query.lower() in name.lower() inside search().',
    ],
    evaluationCriteria: ['Regex email validation', 'Duplicate-safe contact storage', 'Case-insensitive lookup'],
    testCases: [
      { label: 'Adds valid contact and searches', assertCode: 'cb = ContactBook()\ncb.add("Riya Sharma", "riya@codebloom.dev")\nassert "Riya Sharma" in cb.search("riya")' },
      { label: 'Rejects malformed email', assertCode: 'cb = ContactBook()\ntry:\n    cb.add("Bad", "not-an-email")\n    assert False\nexcept ValueError:\n    pass' },
    ],
  },
  'weather-application-api': {
    starterCode: `import json

def parse_weather(raw_json):
    """Parse JSON string containing city, temp_c, condition and return formatted string '<city>: <temp_c>C, <condition>'."""
    # TODO: Parse JSON and format summary; raise ValueError if required fields missing or JSON invalid
    pass
`,
    exampleInput: 'parse_weather(\'{"city": "Bengaluru", "temp_c": 24, "condition": "Clear"}\')',
    exampleOutput: '"Bengaluru: 24C, Clear"',
    hints: [
      'Catch json.JSONDecodeError or KeyError and raise ValueError("Invalid weather payload").',
      'Return f"{data[\'city\']}: {data[\'temp_c\']}C, {data[\'condition\']}".',
    ],
    evaluationCriteria: ['Parses valid JSON cleanly', 'Formats forecast string', 'Rejects missing keys cleanly'],
    testCases: [
      { label: 'Formats JSON forecast', assertCode: 'assert parse_weather(\'{"city": "Bengaluru", "temp_c": 24, "condition": "Clear"}\') == "Bengaluru: 24C, Clear"' },
      { label: 'Rejects invalid payload', assertCode: 'try:\n    parse_weather("{bad")\n    assert False\nexcept (ValueError, Exception):\n    pass' },
    ],
  },
  'file-organizer': {
    starterCode: `from pathlib import Path

def plan_organization(filenames):
    """Map filenames into buckets: Images (.png/.jpg), Docs (.pdf/.txt), Python (.py), or Other."""
    # TODO: Use Path(name).suffix.lower() and group into dict[bucket, list[filename]]
    pass
`,
    exampleInput: 'plan_organization(["app.py", "notes.pdf", "photo.jpg"])',
    exampleOutput: "{'Python': ['app.py'], 'Docs': ['notes.pdf'], 'Images': ['photo.jpg'], 'Other': []}",
    hints: [
      'Use Path(f).suffix.lower() to inspect file extensions uniformly.',
      'Ensure all 4 buckets exist or return clean grouped lists by bucket name.',
    ],
    evaluationCriteria: ['Uses pathlib extensions', 'Handles unknown extensions in Other', 'Groups multiple files cleanly'],
    testCases: [
      { label: 'Classifies known and unknown files', assertCode: 'res = plan_organization(["app.py", "notes.pdf", "pic.png", "data.xyz"])\nassert "app.py" in res["Python"] and "notes.pdf" in res["Docs"] and "pic.png" in res["Images"] and "data.xyz" in res["Other"]' },
    ],
  },
  'student-management-system': {
    starterCode: `import sqlite3

def build_student_roster(records):
    """Accept list of (name, gpa) tuples, store in in-memory SQLite, and return sorted descending by GPA."""
    # TODO: Create table students(name TEXT, gpa REAL), insert via parameterized query, SELECT ORDER BY gpa DESC
    pass
`,
    exampleInput: 'build_student_roster([("Dev", 3.7), ("Asha", 3.9)])',
    exampleOutput: '[("Asha", 3.9), ("Dev", 3.7)]',
    hints: [
      'Use with sqlite3.connect(":memory:") as db: for automatic connection handling.',
      'Always use db.executemany("INSERT INTO students VALUES (?, ?)", records) to prevent SQL injection.',
    ],
    evaluationCriteria: ['Creates SQLite schema', 'Uses parameterized queries', 'Returns sorted leaderboard'],
    testCases: [
      { label: 'Inserts and sorts by GPA descending', assertCode: 'rows = build_student_roster([("Dev", 3.7), ("Asha", 3.95), ("Kiran", 3.8)])\nassert rows[0][0] == "Asha" and rows[-1][0] == "Dev"' },
    ],
  },
  'bank-account-oop': {
    starterCode: `class BankAccount:
    def __init__(self, owner, balance=0):
        # TODO: Store owner, _balance, and empty ledger list
        pass

    def deposit(self, amount):
        # TODO: Validate amount > 0, update _balance, append ("deposit", amount)
        pass

    def withdraw(self, amount):
        # TODO: Reject insufficient balance or amount <= 0 with ValueError
        pass

    @property
    def balance(self):
        # TODO: Return current balance
        pass
`,
    exampleInput: 'acc = BankAccount("Vedanti", 500); acc.deposit(200); acc.withdraw(150); acc.balance',
    exampleOutput: '550',
    hints: [
      'Store balance in self._balance and expose a @property def balance(self).',
      'Raise ValueError if amount > self._balance or amount <= 0.',
    ],
    evaluationCriteria: ['Uses encapsulation & property', 'Blocks overdrafts with ValueError', 'Logs ledger transactions'],
    testCases: [
      { label: 'Deposit and withdrawal updates balance', assertCode: 'a = BankAccount("Vedanti", 500)\na.deposit(200)\na.withdraw(150)\nassert a.balance == 550 and len(a.ledger) == 2' },
      { label: 'Blocks overdraft cleanly', assertCode: 'a = BankAccount("Test", 100)\ntry:\n    a.withdraw(200)\n    assert False\nexcept ValueError:\n    pass' },
    ],
  },
  'markdown-report-generator': {
    starterCode: `def render_markdown_table(headers, rows):
    """Render an aligned Markdown table string from headers list and list of row dicts."""
    # TODO: Escape '|' if present, join header, separator '---', and row lines with '\\n'
    pass
`,
    exampleInput: 'render_markdown_table(["Topic", "Score"], [{"Topic": "OOP", "Score": 90}])',
    exampleOutput: '"| Topic | Score |\\n| --- | --- |\\n| OOP | 90 |"',
    hints: [
      'Header line: "| " + " | ".join(headers) + " |"',
      'Separator line: "| " + " | ".join("---" for _ in headers) + " |"',
    ],
    evaluationCriteria: ['Valid Markdown header & separator', 'Escapes pipe characters safely', 'Formats every row cleanly'],
    testCases: [
      { label: 'Produces valid Markdown table', assertCode: 'md = render_markdown_table(["Topic", "Score"], [{"Topic": "OOP", "Score": 90}])\nlines = md.strip().splitlines()\nassert len(lines) == 3 and "OOP" in lines[2] and "---" in lines[1]' },
    ],
  },
  'library-inventory-manager': {
    starterCode: `from datetime import date, timedelta

class Library:
    def __init__(self, stock):
        # TODO: Store copy of stock dict ({title: count})
        pass

    def borrow(self, title, borrow_date=None):
        # TODO: If count > 0, decrement and return due date ISO string (+14 days); else return 'Unavailable'
        pass

    def return_book(self, title):
        # TODO: Increment copy count in stock
        pass
`,
    exampleInput: 'lib = Library({"Python 101": 1}); lib.borrow("Python 101", date(2026, 5, 1))',
    exampleOutput: '"2026-05-15"',
    hints: [
      'Compute due date using (borrow_date or date.today()) + timedelta(days=14).',
      'Return due.isoformat() when available, and "Unavailable" when copies == 0.',
    ],
    evaluationCriteria: ['Tracks available copy count', 'Computes 14-day due date', 'Supports borrowing and returning'],
    testCases: [
      { label: 'Borrow computes due date and updates stock', assertCode: 'from datetime import date\nlib = Library({"Python 101": 1})\ndue = lib.borrow("Python 101", date(2026, 5, 1))\nassert due == "2026-05-15"\nassert lib.borrow("Python 101") == "Unavailable"' },
      { label: 'Return restores stock', assertCode: 'lib = Library({"Book": 0})\nlib.return_book("Book")\nassert lib.borrow("Book") != "Unavailable"' },
    ],
  },
  'log-parser-cli': {
    starterCode: `import re
from collections import Counter

def summarize_logs(lines):
    """Return {'counts': dict_of_status_str_to_int, 'errors_5xx': int} using regex + Counter."""
    # TODO: Extract 3-digit HTTP status code per line and count frequency
    pass
`,
    exampleInput: 'summarize_logs(["GET / 200", "GET /api 500"])',
    exampleOutput: "{'counts': {'200': 1, '500': 1}, 'errors_5xx': 1}",
    hints: [
      'Use re.findall(r"\\b(\\d{3})\\b", line) to grab the HTTP status code.',
      'Count all codes starting with "5" for errors_5xx.',
    ],
    evaluationCriteria: ['Extracts status codes via regex', 'Uses collections.Counter', 'Counts 5xx server errors'],
    testCases: [
      { label: 'Summarizes status codes & 5xx errors', assertCode: 'res = summarize_logs(["GET / 200", "POST /login 401", "GET /api 500", "GET /db 503"])\nassert res["counts"]["200"] == 1 and res["errors_5xx"] == 2' },
    ],
  },
  'csv-data-cleaner': {
    starterCode: `import csv, io

def clean_csv(raw_csv):
    """Parse raw CSV string (name,email,score), trim whitespace, deduplicate by lowercased email, default blank score to 0."""
    # TODO: Use csv.DictReader(io.StringIO(raw_csv)) and return list of cleaned dicts
    pass
`,
    exampleInput: 'clean_csv("name,email,score\\n Aarav ,AARAV@x.com,\\nAarav,aarav@x.com,90")',
    exampleOutput: "[{'name': 'Aarav', 'email': 'aarav@x.com', 'score': 0}]",
    hints: [
      'Track seen lowercase emails in a set() to drop duplicate entries.',
      'Convert score with int(row["score"].strip() or 0).',
    ],
    evaluationCriteria: ['Uses csv.DictReader cleanly', 'Deduplicates normalized emails', 'Handles missing numeric scores'],
    testCases: [
      { label: 'Cleans whitespace, defaults, duplicates', assertCode: 'raw = "name,email,score\\n Aarav ,AARAV@x.com, \\nAarav,aarav@x.com,90\\nRiya,riya@x.com,95"\nres = clean_csv(raw)\nassert len(res) == 2 and res[0]["name"] == "Aarav" and res[0]["score"] == 0 and res[1]["score"] == 95' },
    ],
  },

  // ===== ADVANCED (10) =====
  'flask-web-application': {
    starterCode: `def handle_note_request(payload):
    """Validate note JSON payload: require title >= 3 chars & non-empty body. Return (status_code, response_dict)."""
    # TODO: Return (400, {"error": ...}) on invalid payload else (201, {"title": ..., "body": ...})
    pass
`,
    exampleInput: 'handle_note_request({"title": "Hi", "body": "x"})',
    exampleOutput: '(400, {"error": "Title must be at least 3 characters"})',
    hints: [
      'Check if payload is a dict and validate isinstance(title, str) and len(title.strip()) >= 3.',
      'Return status 201 with trimmed title & body on valid request.',
    ],
    evaluationCriteria: ['Validates payload fields', 'Returns HTTP status tuple cleanly', 'Rejects invalid titles with 400'],
    testCases: [
      { label: 'Valid note creation returns 201', assertCode: 'code, body = handle_note_request({"title": "Python API", "body": "Clean architecture"})\nassert code == 201 and body["title"] == "Python API"' },
      { label: 'Short title returns 400 error', assertCode: 'code, body = handle_note_request({"title": "ab", "body": "test"})\nassert code == 400 and "error" in body' },
    ],
  },
  'django-project': {
    starterCode: `class CourseModel:
    VALID_LEVELS = {"beginner", "intermediate", "advanced", "libraries"}

    def __init__(self, title, level):
        # TODO: Validate title non-empty and level in VALID_LEVELS (raise ValueError otherwise)
        pass

    def to_dict(self):
        # TODO: Return {'title': ..., 'level': ...}
        pass
`,
    exampleInput: 'CourseModel("Django Pro", "advanced").to_dict()',
    exampleOutput: "{'title': 'Django Pro', 'level': 'advanced'}",
    hints: [
      'Raise ValueError if not title.strip() or level not in self.VALID_LEVELS.',
      'Serialize cleaned attributes in to_dict().',
    ],
    evaluationCriteria: ['Enforces domain model validation', 'Exposes clean serializer dict', 'Rejects unknown level'],
    testCases: [
      { label: 'Creates valid course schema', assertCode: 'c = CourseModel("Django Pro", "advanced")\nassert c.to_dict() == {"title": "Django Pro", "level": "advanced"}' },
      { label: 'Rejects invalid course level', assertCode: 'try:\n    CourseModel("Bad", "expert")\n    assert False\nexcept ValueError:\n    pass' },
    ],
  },
  'data-analysis-dashboard': {
    starterCode: `import statistics

def summarize_cohort(scores):
    """Filter valid scores (0..100) and return {'count': int, 'mean': float, 'median': float, 'max': int/float}."""
    # TODO: Filter out outliers < 0 or > 100 and compute rounded mean/median
    pass
`,
    exampleInput: 'summarize_cohort([60, 80, 95, -5, 105])',
    exampleOutput: "{'count': 3, 'mean': 78.33, 'median': 80, 'max': 95}",
    hints: [
      'Clean input via [s for s in scores if 0 <= s <= 100].',
      'Raise ValueError if zero valid scores remain.',
    ],
    evaluationCriteria: ['Filters invalid outlier scores', 'Uses statistics.mean/median', 'Rounds mean to 2 decimals'],
    testCases: [
      { label: 'Removes outliers and computes stats', assertCode: 'r = summarize_cohort([60, 80, 95, -5, 120])\nassert r["count"] == 3 and r["mean"] == 78.33 and r["median"] == 80 and r["max"] == 95' },
    ],
  },
  'ml-prediction-project': {
    starterCode: `def evaluate_predictions(y_true, y_pred):
    """Compute Mean Absolute Error (MAE) and Mean Squared Error (MSE) rounded to 3 decimals."""
    # TODO: Validate equal non-empty lengths, compute MAE and MSE
    pass
`,
    exampleInput: 'evaluate_predictions([90, 100], [92, 98])',
    exampleOutput: "{'mae': 2.0, 'mse': 4.0}",
    hints: [
      'Raise ValueError if len(y_true) != len(y_pred) or len(y_true) == 0.',
      'MAE = sum(abs(a - b)) / n, MSE = sum((a - b) ** 2) / n.',
    ],
    evaluationCriteria: ['Validates target/pred length alignment', 'Accurate MAE & MSE calculation', 'Rounds cleanly'],
    testCases: [
      { label: 'Computes MAE and MSE cleanly', assertCode: 'm = evaluate_predictions([90, 100], [92, 98])\nassert m["mae"] == 2.0 and m["mse"] == 4.0' },
    ],
  },
  'advanced-api-application': {
    starterCode: `import asyncio

async def run_batch(tasks):
    """Run an iterable of async callables concurrently using asyncio.gather and return their results."""
    # TODO: Invoke each task callable and gather results concurrently
    pass
`,
    exampleInput: 'asyncio.run(run_batch([fn1, fn2]))',
    exampleOutput: '[res1, res2]',
    hints: [
      'Use await asyncio.gather(*(t() for t in tasks)).',
      'Preserve result order matching the input tasks list.',
    ],
    evaluationCriteria: ['Uses async/await & asyncio.gather', 'Preserves order across concurrent tasks', 'Returns collected list'],
    testCases: [
      { label: 'Executes async jobs concurrently', assertCode: 'import asyncio\nasync def j1(): await asyncio.sleep(0.01); return "a"\nasync def j2(): await asyncio.sleep(0.01); return "b"\nout = asyncio.run(run_batch([j1, j2]))\nassert out == ["a", "b"]' },
    ],
  },
  'lru-cache-decorator': {
    starterCode: `from collections import OrderedDict
from functools import wraps

def smart_cache(max_size=3):
    """LRU memoization decorator keeping wrapped metadata via @wraps and evicting oldest entry past max_size."""
    # TODO: Use OrderedDict inside closure to track recent keys and wrapper.hits attribute
    pass
`,
    exampleInput: '@smart_cache(2)\ndef sq(x): return x * x',
    exampleOutput: 'Cached return values + sq.__name__ == "sq"',
    hints: [
      'Call cache.move_to_end(args) on cache hit.',
      'Call cache.popitem(last=False) when len(cache) > max_size.',
    ],
    evaluationCriteria: ['Preserves __name__ with @wraps', 'Enforces max_size LRU eviction', 'Returns cached output'],
    testCases: [
      { label: 'Caches values & preserves metadata', assertCode: 'calls = 0\n@smart_cache(2)\ndef f(x):\n    global calls\n    calls += 1\n    return x * 2\nassert f(3) == 6 and f(3) == 6 and calls == 1 and f.__name__ == "f"' },
    ],
  },
  'fastapi-pydantic-service': {
    starterCode: `from dataclasses import dataclass, asdict

@dataclass
class LessonPayload:
    title: str
    xp_reward: int

    def validate(self):
        # TODO: Raise ValueError if title < 3 chars or xp_reward not in 5..500
        pass

    def serialize(self):
        # TODO: Call validate() and return asdict(self)
        pass
`,
    exampleInput: 'LessonPayload("Generators", 45).serialize()',
    exampleOutput: "{'title': 'Generators', 'xp_reward': 45}",
    hints: [
      'Check len(self.title.strip()) < 3 and not (5 <= self.xp_reward <= 500).',
      'Call self.validate() before asdict(self).',
    ],
    evaluationCriteria: ['Uses dataclass & type hints', 'Validates boundaries strictly', 'Serializes clean JSON dict'],
    testCases: [
      { label: 'Serializes valid typed payload', assertCode: 'p = LessonPayload("Generators", 45)\nassert p.serialize() == {"title": "Generators", "xp_reward": 45}' },
      { label: 'Rejects out-of-range XP', assertCode: 'try:\n    LessonPayload("Valid", 9999).validate()\n    assert False\nexcept ValueError:\n    pass' },
    ],
  },
  'sqlite-repository-layer': {
    starterCode: `import sqlite3

def safe_batch_insert(items):
    """Insert unique names inside an atomic SQLite transaction; rollback all if any duplicate raises IntegrityError."""
    # TODO: Use sqlite3.connect(":memory:"), create UNIQUE table, roll back cleanly on failure, return saved names list
    pass
`,
    exampleInput: 'safe_batch_insert(["maya", "maya"])',
    exampleOutput: '[] (rolled back atomically)',
    hints: [
      'Wrap inserts inside with conn: block and catch sqlite3.IntegrityError.',
      'Return [row[0] for row in conn.execute("SELECT name FROM users").fetchall()].',
    ],
    evaluationCriteria: ['Uses atomic SQLite transaction', 'Rolls back on constraint violation', 'Returns committed rows'],
    testCases: [
      { label: 'Commits valid unique batch', assertCode: 'assert safe_batch_insert(["asha", "dev"]) == ["asha", "dev"]' },
      { label: 'Rolls back entire batch on duplicate', assertCode: 'assert safe_batch_insert(["maya", "maya"]) == []' },
    ],
  },
  'streaming-log-pipeline': {
    starterCode: `def filter_error_events(lines):
    """Generator yielding cleaned ERROR log strings lazily without building full list up front."""
    # TODO: Use yield for lines containing 'ERROR' after .strip()
    pass
`,
    exampleInput: 'list(filter_error_events(["INFO ok", " ERROR timeout "]))',
    exampleOutput: '["ERROR timeout"]',
    hints: [
      'Iterate over lines, strip whitespace, check if "ERROR" in clean_line, and yield clean_line.',
      'Verify function returns a generator (use inspect.isgenerator or next()).',
    ],
    evaluationCriteria: ['Uses lazy yield generator', 'Filters ERROR records cleanly', 'Strips line whitespace'],
    testCases: [
      { label: 'Returns generator yielding ERROR lines', assertCode: 'import inspect\ng = filter_error_events(["INFO ok", "  ERROR db  ", "ERROR auth"])\nassert inspect.isgenerator(g) and list(g) == ["ERROR db", "ERROR auth"]' },
    ],
  },
  'automated-test-suite-runner': {
    starterCode: `def run_test_functions(funcs):
    """Execute iterable of zero-arg test functions and return {'passed': int, 'failed': int, 'errors': list[str]}."""
    # TODO: Call each fn inside try/except AssertionError/Exception and track passed & failed counts
    pass
`,
    exampleInput: 'run_test_functions([t_ok, t_fail])',
    exampleOutput: "{'passed': 1, 'failed': 1, 'errors': [...]}",
    hints: [
      'Increment passed when fn() returns without raising.',
      'Catch Exception as exc to append fn.__name__ error info and increment failed.',
    ],
    evaluationCriteria: ['Discovers & runs test callables', 'Catches assertions cleanly', 'Reports passed/failed summary'],
    testCases: [
      { label: 'Counts passing and failing unit functions', assertCode: 'def t1(): assert 1 + 1 == 2\ndef t2(): assert 2 * 2 == 5, "math mismatch"\nres = run_test_functions([t1, t2])\nassert res["passed"] == 1 and res["failed"] == 1 and len(res["errors"]) == 1' },
    ],
  },
};

export const LIBRARIES_PROJECTS_SEED = [
  {
    slug: 'statistics-cohort-metrics',
    title: 'Data Distribution Analyzer (statistics)',
    level: 'libraries',
    librarySlug: 'numpy',
    overview: 'Build a statistical profiler using Python `statistics` to compute mean, median, standard deviation, and variance.',
    requirements: ['Handle arbitrary numeric dataset', 'Compute mean, median, and stdev', 'Handle single-item edge case cleanly'],
    learningObjectives: ['statistics module', 'Descriptive Analytics', 'Edge Cases'],
    instructions: ['Implement profile_dataset(values)', 'Return dict with mean, median, stdev rounded to 2 decimals'],
    starterCode: `import statistics

def profile_dataset(values):
    """Return {'mean': float, 'median': float, 'stdev': float} rounded to 2 decimals."""
    # TODO: Reject empty values with ValueError; stdev is 0.0 when len(values) == 1
    pass
`,
    exampleInput: 'profile_dataset([10, 20, 30, 40])',
    exampleOutput: "{'mean': 25.0, 'median': 25.0, 'stdev': 12.91}",
    hints: ['Check len(values) == 1 to return 0.0 for stdev instead of StatisticsError.'],
    evaluationCriteria: ['Uses statistics module', 'Handles n=1 cleanly', 'Rounds outputs to 2 decimals'],
    testCases: [
      { label: 'Computes summary stats', assertCode: 'r = profile_dataset([10, 20, 30, 40])\nassert r["mean"] == 25.0 and r["median"] == 25.0 and r["stdev"] == 12.91' },
      { label: 'Handles single value safely', assertCode: 'assert profile_dataset([42])["stdev"] == 0.0' },
    ],
    xpReward: 170,
    estimatedMinutes: 40,
  },
  {
    slug: 'tabular-sales-aggregator',
    title: 'Sales Aggregation Engine (collections)',
    level: 'libraries',
    librarySlug: 'pandas',
    overview: 'Group raw sales records by product category using `collections.defaultdict` like a DataFrame groupby operation.',
    requirements: ['Aggregate revenue per category', 'Find top-selling category', 'Return rounded totals'],
    learningObjectives: ['collections.defaultdict', 'Aggregation', 'Sorting'],
    instructions: ['Write aggregate_sales(records)', 'Return totals dict + top_category'],
    starterCode: `from collections import defaultdict

def aggregate_sales(records):
    """Accept [{'category': str, 'amount': float}, ...]. Return {'totals': dict, 'top_category': str}."""
    # TODO: Group amounts by category with defaultdict(float) and pick highest category
    pass
`,
    exampleInput: 'aggregate_sales([{"category": "Books", "amount": 50}, {"category": "Courses", "amount": 120}])',
    exampleOutput: "{'totals': {'Books': 50.0, 'Courses': 120.0}, 'top_category': 'Courses'}",
    hints: ['Use defaultdict(float) and max(totals.items(), key=lambda kv: kv[1])[0].'],
    evaluationCriteria: ['Groups records cleanly', 'Identifies highest category', 'Uses collections.defaultdict'],
    testCases: [
      { label: 'Groups categories and picks winner', assertCode: 'r = aggregate_sales([{"category": "Books", "amount": 40}, {"category": "Courses", "amount": 120}, {"category": "Books", "amount": 30}])\nassert r["totals"]["Books"] == 70 and r["top_category"] == "Courses"' },
    ],
    xpReward: 170,
    estimatedMinutes: 40,
  },
  {
    slug: 'ascii-chart-visualizer',
    title: 'Histogram & Chart Binning Builder',
    level: 'libraries',
    librarySlug: 'matplotlib',
    overview: 'Prepare normalized series bins and ASCII bar-chart strings for visual metric dashboards.',
    requirements: ['Scale bars cleanly to max width', 'Label every category clearly', 'Handle zero max gracefully'],
    learningObjectives: ['Data Visualization Prep', 'Scaling Math', 'Formatting'],
    instructions: ['Implement build_bar_chart(series, width=10)', 'Return list of formatted lines'],
    starterCode: `def build_bar_chart(series, width=10):
    """Accept {label: value}. Return dict {label: '#' * scaled_len} where max value has length == width."""
    # TODO: Scale proportionally; if all values <= 0 return '' bars
    pass
`,
    exampleInput: 'build_bar_chart({"A": 5, "B": 10}, width=10)',
    exampleOutput: "{'A': '#####', 'B': '##########'}",
    hints: ['Compute top = max(series.values()) if series else 0; scale with round((val / top) * width).'],
    evaluationCriteria: ['Proportional scaling', 'Handles zero max cleanly', 'Accurate bar lengths'],
    testCases: [
      { label: 'Scales chart bars proportionally', assertCode: 'bars = build_bar_chart({"A": 5, "B": 10}, width=10)\nassert bars["A"] == "#####" and bars["B"] == "##########"' },
    ],
    xpReward: 170,
    estimatedMinutes: 35,
  },
  {
    slug: 'url-query-api-builder',
    title: 'REST Query Builder & Parser (urllib)',
    level: 'libraries',
    librarySlug: 'requests',
    overview: 'Construct safe URL-encoded API endpoints and parse query strings cleanly using Python `urllib.parse`.',
    requirements: ['Percent-encode spaces & special chars', 'Append sorted query parameters', 'Extract query params cleanly'],
    learningObjectives: ['urllib.parse', 'API Clients', 'URL Encoding'],
    instructions: ['Implement build_api_url(base, params)', 'Use urllib.parse.urlencode cleanly'],
    starterCode: `from urllib.parse import urlencode

def build_api_url(base_url, params):
    """Build URL with encoded query string from sorted params (ignore None values)."""
    # TODO: Strip None values, sort keys, append '?' + urlencode(clean)
    pass
`,
    exampleInput: 'build_api_url("https://api.example.com/search", {"q": "python 3", "page": 1})',
    exampleOutput: '"https://api.example.com/search?page=1&q=python+3"',
    hints: ['Filter {k: v for k, v in sorted(params.items()) if v is not None}.'],
    evaluationCriteria: ['Skips None parameters', 'Deterministic sorted encoding', 'Uses urllib.parse.urlencode'],
    testCases: [
      { label: 'Encodes params & drops None', assertCode: 'u = build_api_url("https://api.test/v1", {"q": "python web", "skip": None, "limit": 10})\nassert u == "https://api.test/v1?limit=10&q=python+web"' },
    ],
    xpReward: 175,
    estimatedMinutes: 40,
  },
  {
    slug: 'json-schema-config-loader',
    title: 'JSON Config Validator (json)',
    level: 'libraries',
    librarySlug: 'fastapi',
    overview: 'Deserialize JSON configuration strings, apply default keys, and reject invalid types strictly.',
    requirements: ['Parse JSON safely', 'Merge default config keys', 'Validate required keys and types'],
    learningObjectives: ['json module', 'Config Validation', 'Error Handling'],
    instructions: ['Write parse_config(raw_json)', 'Require app_name (str) and port (int 1..65535)'],
    starterCode: `import json

def parse_config(raw_json):
    """Parse JSON string requiring app_name (non-empty str) and port (int in 1..65535). Default debug=False."""
    # TODO: Parse JSON, validate types cleanly, inject debug=False if missing
    pass
`,
    exampleInput: 'parse_config(\'{"app_name": "CodeBloom", "port": 3000}\')',
    exampleOutput: "{'app_name': 'CodeBloom', 'port': 3000, 'debug': False}",
    hints: ['Check type(port) is int (not bool!) and 1 <= port <= 65535.'],
    evaluationCriteria: ['Strict type checks', 'Default key injection', 'Clear ValueError on invalid JSON'],
    testCases: [
      { label: 'Loads valid config with defaults', assertCode: 'c = parse_config(\'{"app_name": "Bloom", "port": 8080}\')\nassert c["app_name"] == "Bloom" and c["port"] == 8080 and c["debug"] is False' },
      { label: 'Rejects invalid port', assertCode: 'try:\n    parse_config(\'{"app_name": "Bloom", "port": 99999}\')\n    assert False\nexcept ValueError:\n    pass' },
    ],
    xpReward: 175,
    estimatedMinutes: 40,
  },
  {
    slug: 'sqlite-cohort-metrics',
    title: 'SQLite Course Progress Query Engine',
    level: 'libraries',
    librarySlug: 'sqlite3',
    overview: 'Execute parameterized SQL aggregations in `sqlite3` to compute completion counts per student.',
    requirements: ['Create progress table', 'Aggregate completed counts via GROUP BY', 'Order leaderboard descending'],
    learningObjectives: ['sqlite3', 'SQL Aggregation', 'Parameterized Queries'],
    instructions: ['Implement top_students(events)', 'Count status == "completed" per username'],
    starterCode: `import sqlite3

def top_students(events):
    """Accept [(username, status), ...]. Use in-memory sqlite3 to return [(username, completed_count), ...] ordered descending."""
    # TODO: Create table, insert events, query completed counts with GROUP BY username ORDER BY cnt DESC
    pass
`,
    exampleInput: 'top_students([("a", "completed"), ("b", "started"), ("a", "completed")])',
    exampleOutput: '[("a", 2)]',
    hints: ["SELECT username, COUNT(*) as cnt FROM events WHERE status = 'completed' GROUP BY username ORDER BY cnt DESC, username ASC"],
    evaluationCriteria: ['SQL GROUP BY aggregation', 'Filters only completed status', 'Ordered descending'],
    testCases: [
      { label: 'Aggregates completed lessons via SQL', assertCode: 'res = top_students([("maya", "completed"), ("rohan", "completed"), ("maya", "completed"), ("dev", "in_progress")])\nassert res[0] == ("maya", 2) and res[1] == ("rohan", 1) and len(res) == 2' },
    ],
    xpReward: 185,
    estimatedMinutes: 45,
  },
  {
    slug: 'regex-pii-redactor',
    title: 'Regex Entity Extractor & Redactor (re)',
    level: 'libraries',
    librarySlug: 're',
    overview: 'Extract email addresses and phone numbers from raw support tickets and mask them cleanly.',
    requirements: ['Match email patterns via regex', 'Extract unique sorted emails', 'Mask emails as [REDACTED_EMAIL]'],
    learningObjectives: ['re.findall', 're.sub', 'Security Hygiene'],
    instructions: ['Write redact_emails(text)', 'Return {"cleaned": str, "emails": list[str]}'],
    starterCode: `import re

def redact_emails(text):
    """Extract all emails and replace them with '[REDACTED_EMAIL]'. Return {'cleaned': str, 'emails': list[str]}."""
    # TODO: Use compiled regex for emails, re.findall + re.sub
    pass
`,
    exampleInput: 'redact_emails("Contact a@b.com or c@d.org")',
    exampleOutput: "{'cleaned': 'Contact [REDACTED_EMAIL] or [REDACTED_EMAIL]', 'emails': ['a@b.com', 'c@d.org']}",
    hints: ['Pattern: r"[\\w.-]+@[\\w.-]+\\.\\w+" works well across standard addresses.'],
    evaluationCriteria: ['Extracts all email matches', 'Replaces every occurrence safely', 'Preserves surrounding text'],
    testCases: [
      { label: 'Extracts & masks all emails', assertCode: 'r = redact_emails("Email help@codebloom.dev and dev@site.org")\nassert "[REDACTED_EMAIL]" in r["cleaned"] and "help@codebloom.dev" in r["emails"] and "dev@site.org" in r["emails"] and "help@codebloom.dev" not in r["cleaned"]' },
    ],
    xpReward: 180,
    estimatedMinutes: 40,
  },
  {
    slug: 'datetime-streak-calculator',
    title: 'Activity Streak Engine (datetime)',
    level: 'libraries',
    librarySlug: 'datetime',
    overview: 'Compute current & longest consecutive daily streaks from ISO date strings (`YYYY-MM-DD`).',
    requirements: ['Parse YYYY-MM-DD dates with date.fromisoformat', 'Deduplicate multiple logins per day', 'Compute longest consecutive streak'],
    learningObjectives: ['datetime.date', 'timedelta', 'Set Deduplication'],
    instructions: ['Implement compute_longest_streak(iso_dates)', 'Return max consecutive days integer'],
    starterCode: `from datetime import date, timedelta

def compute_longest_streak(iso_dates):
    """Accept list of 'YYYY-MM-DD' strings. Return integer count of longest consecutive-day run."""
    # TODO: Parse unique sorted dates with date.fromisoformat and count longest +1 day chain
    pass
`,
    exampleInput: 'compute_longest_streak(["2026-05-01", "2026-05-02", "2026-05-05"])',
    exampleOutput: '2',
    hints: ['Sort set(date.fromisoformat(d) for d in iso_dates) and compare curr - prev == timedelta(days=1).'],
    evaluationCriteria: ['Deduplicates same-day logs', 'Handles empty list -> 0', 'Tracks consecutive days cleanly'],
    testCases: [
      { label: 'Computes longest consecutive streak', assertCode: 'assert compute_longest_streak(["2026-05-01", "2026-05-02", "2026-05-03", "2026-05-03", "2026-05-08"]) == 3' },
      { label: 'Empty input returns 0', assertCode: 'assert compute_longest_streak([]) == 0' },
    ],
    xpReward: 185,
    estimatedMinutes: 45,
  },
  {
    slug: 'pathlib-manifest-builder',
    title: 'Pathlib Project Manifest Builder (pathlib)',
    level: 'libraries',
    librarySlug: 'os',
    overview: 'Normalize relative asset paths with `pathlib.PurePosixPath` and generate deterministic SHA-256 checksum manifests.',
    requirements: ['Normalize Windows/POSIX paths uniformly', 'Group files by extension', 'Compute SHA-256 content hashes'],
    learningObjectives: ['pathlib.PurePosixPath', 'hashlib.sha256', 'Manifests'],
    instructions: ['Write build_manifest(files_dict)', 'Return sorted list of {path, ext, sha256} dicts'],
    starterCode: `import hashlib
from pathlib import PurePosixPath

def build_manifest(files_map):
    """Accept {path_str: text_content}. Return sorted list of {'path': posix_str, 'ext': suffix, 'sha256': hex}."""
    # TODO: Normalize backslash -> '/', compute sha256 of UTF-8 content, sort by 'path'
    pass
`,
    exampleInput: 'build_manifest({"src\\\\app.py": "print(1)"})',
    exampleOutput: "[{'path': 'src/app.py', 'ext': '.py', 'sha256': '...'}]",
    hints: ['Replace "\\\\" with "/" before wrapping in PurePosixPath, then extract .as_posix() and .suffix.'],
    evaluationCriteria: ['Cross-platform path normalization', 'Accurate SHA-256 hex digest', 'Deterministic sorted manifest'],
    testCases: [
      { label: 'Normalizes paths and computes SHA-256', assertCode: 'import hashlib\nm = build_manifest({"src\\\\main.py": "hello"})\nassert m[0]["path"] == "src/main.py" and m[0]["ext"] == ".py" and m[0]["sha256"] == hashlib.sha256(b"hello").hexdigest()' },
    ],
    xpReward: 185,
    estimatedMinutes: 45,
  },
  {
    slug: 'itertools-pagination-batcher',
    title: 'Batch Paginator Utility (itertools)',
    level: 'libraries',
    librarySlug: 'asyncio',
    overview: 'Chunk large iterable streams cleanly into fixed-size pages using Python `itertools` without loading everything at once.',
    requirements: ['Reject batch size <= 0', 'Yield fixed-size tuples/lists', 'Handle uneven trailing batch cleanly'],
    learningObjectives: ['itertools.islice', 'Lazy Batching', 'Generators'],
    instructions: ['Implement chunk_iterable(items, size)', 'Return list of lists (each length <= size)'],
    starterCode: `from itertools import islice

def chunk_iterable(items, size):
    """Split iterable into batches of length size (raise ValueError if size <= 0). Return list of chunks."""
    # TODO: Use iter(items) + islice(it, size) inside a while loop
    pass
`,
    exampleInput: 'chunk_iterable([1, 2, 3, 4, 5], 2)',
    exampleOutput: '[[1, 2], [3, 4], [5]]',
    hints: ['Check if size <= 0 first. In loop: batch = list(islice(it, size)); if not batch: break.'],
    evaluationCriteria: ['Uses itertools.islice', 'Handles trailing remainder chunk', 'Validates batch size > 0'],
    testCases: [
      { label: 'Batches iterable cleanly', assertCode: 'assert chunk_iterable(range(5), 2) == [[0, 1], [2, 3], [4]]' },
      { label: 'Rejects non-positive chunk size', assertCode: 'try:\n    chunk_iterable([1, 2], 0)\n    assert False\nexcept ValueError:\n    pass' },
    ],
    xpReward: 185,
    estimatedMinutes: 40,
  },
];
