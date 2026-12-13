/* =========================================
   Student Result Calculator - JavaScript
   ========================================= */

// Configuration constants matching confirmed contest rules
const MAX_MARK_PER_SUBJECT = 100;
const MIN_MARK_PER_SUBJECT = 0;
const PASS_MARK_PER_SUBJECT = 33;
const SUBJECT_COUNT = 5;
const MAX_TOTAL_MARKS = MAX_MARK_PER_SUBJECT * SUBJECT_COUNT; // 500

// Subject definitions for clean iteration and error reporting
const SUBJECTS = [
  { id: "bangla", name: "Bangla" },
  { id: "english", name: "English" },
  { id: "mathematics", name: "Mathematics" },
  { id: "science", name: "Science" },
  { id: "ict", name: "ICT" }
];

// DOM element references
const resultForm = document.getElementById("resultForm");
const clearBtn = document.getElementById("clearBtn");
const feedbackMessage = document.getElementById("feedbackMessage");

const totalMarksEl = document.getElementById("totalMarks");
const averageMarksEl = document.getElementById("averageMarks");
const percentageEl = document.getElementById("percentage");
const finalGradeEl = document.getElementById("finalGrade");
const gradeNoteEl = document.getElementById("gradeNote");
const gradeCardEl = document.getElementById("gradeCard");
const resultStatusBadge = document.getElementById("resultStatusBadge");

/**
 * Format numbers cleanly to at most 2 decimal places without trailing zeros.
 */
function formatNumber(value) {
  return String(Number(value.toFixed(2)));
}

/**
 * Display a banner message (type: "error" | "success") above the form.
 */
function showFeedback(message, type) {
  feedbackMessage.textContent = message;
  feedbackMessage.className = `feedback-banner ${type}`;
}

/**
 * Hide the top feedback banner.
 */
function clearFeedback() {
  feedbackMessage.textContent = "";
  feedbackMessage.className = "feedback-banner hidden";
}

/**
 * Set or clear an error message on a single subject input group.
 */
function setFieldError(subjectId, message) {
  const inputGroup = document.querySelector(`[data-subject-group="${subjectId}"]`);
  const errorEl = document.getElementById(`${subjectId}-error`);

  if (message) {
    inputGroup.classList.add("has-error");
    errorEl.textContent = message;
  } else {
    inputGroup.classList.remove("has-error");
    errorEl.textContent = "";
  }
}

/**
 * Validate all five subject inputs and return either valid marks or error details.
 */
function validateAndReadMarks() {
  const validatedEntries = [];
  const invalidSubjects = [];

  for (const subject of SUBJECTS) {
    const inputEl = document.getElementById(subject.id);
    const rawValue = inputEl.value.trim();

    // Check for browser-rejected numeric input (e.g. non-numeric characters)
    if (inputEl.validity && inputEl.validity.badInput) {
      setFieldError(subject.id, "Please enter a valid number.");
      invalidSubjects.push(subject.name);
      continue;
    }

    // Check for empty field
    if (rawValue === "") {
      setFieldError(subject.id, `${subject.name} marks cannot be empty.`);
      invalidSubjects.push(subject.name);
      continue;
    }

    const numericMark = Number(rawValue);

    // Check for valid finite number
    if (!Number.isFinite(numericMark)) {
      setFieldError(subject.id, "Please enter a valid numerical value.");
      invalidSubjects.push(subject.name);
      continue;
    }

    // Check for negative marks
    if (numericMark < MIN_MARK_PER_SUBJECT) {
      setFieldError(subject.id, "Marks cannot be negative.");
      invalidSubjects.push(subject.name);
      continue;
    }

    // Check for marks exceeding the maximum limit (100)
    if (numericMark > MAX_MARK_PER_SUBJECT) {
      setFieldError(subject.id, `Marks cannot exceed ${MAX_MARK_PER_SUBJECT}.`);
      invalidSubjects.push(subject.name);
      continue;
    }

    // Valid mark
    setFieldError(subject.id, "");
    validatedEntries.push({ name: subject.name, mark: numericMark });
  }

  if (invalidSubjects.length > 0) {
    return {
      isValid: false,
      invalidSubjects,
      entries: []
    };
  }

  return {
    isValid: true,
    invalidSubjects: [],
    entries: validatedEntries
  };
}

/**
 * Determine the Final Grade from percentage and individual subject marks.
 * Rule: If any subject score is below 33, the Overall Final Grade is F (Fail).
 */
function determineFinalGrade(percentage, entries) {
  const failedSubjects = entries
    .filter((entry) => entry.mark < PASS_MARK_PER_SUBJECT)
    .map((entry) => entry.name);

  if (failedSubjects.length > 0) {
    return {
      grade: "F",
      passed: false,
      failedSubjects
    };
  }

  let grade = "F";
  if (percentage >= 80) {
    grade = "A+";
  } else if (percentage >= 70) {
    grade = "A";
  } else if (percentage >= 60) {
    grade = "A-";
  } else if (percentage >= 50) {
    grade = "B";
  } else if (percentage >= 40) {
    grade = "C";
  } else if (percentage >= 33) {
    grade = "D";
  }

  return {
    grade,
    passed: grade !== "F",
    failedSubjects: []
  };
}

/**
 * Update the four result cards and status badge in the DOM.
 */
function displayResults(total, average, percentage, gradeResult) {
  totalMarksEl.textContent = `${formatNumber(total)} / ${MAX_TOTAL_MARKS}`;
  averageMarksEl.textContent = formatNumber(average);
  percentageEl.textContent = `${formatNumber(percentage)}%`;
  finalGradeEl.textContent = gradeResult.grade;

  // Reset highlight state before applying pass/fail styling
  gradeCardEl.classList.remove("grade-pass", "grade-fail");
  resultStatusBadge.classList.remove("status-idle", "status-pass", "status-fail");

  if (gradeResult.passed) {
    gradeCardEl.classList.add("grade-pass");
    resultStatusBadge.classList.add("status-pass");
    resultStatusBadge.textContent = "Passed";
    gradeNoteEl.textContent = "All subjects passed";
  } else {
    gradeCardEl.classList.add("grade-fail");
    resultStatusBadge.classList.add("status-fail");
    resultStatusBadge.textContent = "Failed";
    gradeNoteEl.textContent = `Below 33 in: ${gradeResult.failedSubjects.join(", ")}`;
  }
}

/**
 * Reset the result cards and status badge back to their initial idle state.
 */
function resetResultCards() {
  totalMarksEl.textContent = "--";
  averageMarksEl.textContent = "--";
  percentageEl.textContent = "--";
  finalGradeEl.textContent = "--";
  gradeNoteEl.textContent = `Pass mark: ${PASS_MARK_PER_SUBJECT} per subject`;

  gradeCardEl.classList.remove("grade-pass", "grade-fail");
  resultStatusBadge.classList.remove("status-pass", "status-fail");
  resultStatusBadge.classList.add("status-idle");
  resultStatusBadge.textContent = "Awaiting Marks";
}

/**
 * Handle Calculate Result form submission without reloading the page.
 */
function handleCalculateResult(event) {
  event.preventDefault();

  const validation = validateAndReadMarks();

  if (!validation.isValid) {
    resetResultCards();
    showFeedback(
      `Please fix the invalid input(s) for: ${validation.invalidSubjects.join(", ")}. Marks must be between 0 and ${MAX_MARK_PER_SUBJECT}.`,
      "error"
    );
    return;
  }

  // Core calculations
  const totalMarks = validation.entries.reduce((sum, entry) => sum + entry.mark, 0);
  const averageMarks = totalMarks / SUBJECT_COUNT;
  const percentage = (totalMarks / MAX_TOTAL_MARKS) * 100;
  const gradeResult = determineFinalGrade(percentage, validation.entries);

  // Render calculated results
  displayResults(totalMarks, averageMarks, percentage, gradeResult);

  if (gradeResult.passed) {
    showFeedback(
      `Result calculated successfully! Final Grade: ${gradeResult.grade} (${formatNumber(percentage)}%).`,
      "success"
    );
  } else {
    showFeedback(
      `Result calculated successfully. Overall Final Grade is F because marks are below ${PASS_MARK_PER_SUBJECT} in: ${gradeResult.failedSubjects.join(", ")}.`,
      "success"
    );
  }
}

/**
 * Reset all inputs, errors, feedback messages, and result cards to their initial state.
 */
function handleClearAll() {
  resultForm.reset();
  clearFeedback();

  for (const subject of SUBJECTS) {
    setFieldError(subject.id, "");
  }

  resetResultCards();

  // Return focus to the first subject input for quick re-entry
  document.getElementById(SUBJECTS[0].id).focus();
}

// Event Listeners
resultForm.addEventListener("submit", handleCalculateResult);
clearBtn.addEventListener("click", handleClearAll);

// Clear individual field errors immediately as the user edits an input
for (const subject of SUBJECTS) {
  const inputEl = document.getElementById(subject.id);
  inputEl.addEventListener("input", () => {
    setFieldError(subject.id, "");
  });
}
