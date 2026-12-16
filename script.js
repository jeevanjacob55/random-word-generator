const WORDS_FILE = "words.txt";

const countSlider = document.getElementById("word-count");
const countValue = document.getElementById("count-value");
const countMax = document.getElementById("count-max");
const availableCount = document.getElementById("available-count");
const generateBtn = document.getElementById("generate-btn");
const againBtn = document.getElementById("again-btn");
const copyBtn = document.getElementById("copy-btn");
const downloadBtn = document.getElementById("download-btn");
const wordList = document.getElementById("word-list");
const resultTotal = document.getElementById("result-total");
const message = document.getElementById("message");
const selectionHint = document.getElementById("selection-hint");

let allWords = [];
let selectedWords = [];

function setMessage(text, type = "") {
  message.textContent = text;
  message.className = `message ${type}`.trim();
}

function updateSliderBackground() {
  const min = Number(countSlider.min);
  const max = Number(countSlider.max);
  const value = Number(countSlider.value);
  const percentage = max > min ? ((value - min) / (max - min)) * 100 : 0;
  countSlider.style.background =
    `linear-gradient(to right, var(--accent) 0%, var(--accent) ${percentage}%, #39465b ${percentage}%, #39465b 100%)`;
}

function updateCount() {
  countValue.value = countSlider.value;
  updateSliderBackground();
}

function setCountMax(max) {
  countSlider.max = countValue.max = String(max);
  countMax.textContent = max === 1 ? "1 word" : `${max.toLocaleString()} words`;
  updateCount();
}

function commitCount() {
  const value = countValue.valueAsNumber;
  if (Number.isFinite(value)) {
    countSlider.value = String(Math.round(value));
  }
  updateCount();
}

function renderWords(words) {
  wordList.replaceChildren();

  if (words.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "Your words will appear here.";
    wordList.appendChild(empty);
  } else {
    words.forEach((word) => {
      const item = document.createElement("li");
      item.textContent = word;
      wordList.appendChild(item);
    });
  }

  resultTotal.textContent = `(${words.length})`;
  const hasResults = words.length > 0;
  copyBtn.disabled = !hasResults;
  downloadBtn.disabled = !hasResults;
  againBtn.disabled = allWords.length === 0;
  selectionHint.textContent = hasResults
    ? `${words.length} unique word${words.length === 1 ? "" : "s"} selected`
    : "No words generated yet";
}

function generateWords() {
  commitCount();
  if (allWords.length === 0) {
    setMessage("No words found. Add your vocabulary to words.txt, one word per line.", "error");
    return;
  }

  const requestedCount = Number(countSlider.value);
  if (requestedCount > allWords.length) {
    setMessage(`Your list contains only ${allWords.length} words. Choose a smaller number.`, "error");
    return;
  }

  // Fisher–Yates shuffle: selects unique words without changing the source list.
  const shuffled = [...allWords];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  selectedWords = shuffled.slice(0, requestedCount);
  renderWords(selectedWords);
  setMessage("Fresh words, just for you. Keep exploring!", "success");
  clearSentenceBox();
}

async function copyWords() {
  if (!selectedWords.length) return;

  const text = selectedWords.join("\n");
  try {
    await navigator.clipboard.writeText(text);
    setMessage("Your words have been copied to the clipboard.", "success");
  } catch {
    // Fallback for browsers that do not allow Clipboard API access.
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    const copied = document.execCommand("copy");
    textArea.remove();
    setMessage(copied ? "Your words have been copied." : "Copy failed. Please select and copy the words manually.", copied ? "success" : "error");
  }
}

function downloadWords() {
  if (!selectedWords.length) return;

  const file = new Blob([selectedWords.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "my-random-words.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function loadWords() {
  try {
    const response = await fetch(WORDS_FILE, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Could not load ${WORDS_FILE} (HTTP ${response.status}).`);
    }

    const content = await response.text();
    // One word per line. Blank lines are ignored; duplicates are removed.
    const parsed = content
      .split(/\r?\n/)
      .map((word) => word.trim())
      .filter(Boolean);

    allWords = [...new Set(parsed)];

    if (allWords.length === 0) {
      availableCount.textContent = "0 words loaded";
      setCountMax(1);
      setMessage("Your words.txt file is empty. Add one word per line, then refresh this page.", "error");
      return;
    }

    availableCount.textContent = `${allWords.length.toLocaleString()} words available`;
    setCountMax(Math.min(allWords.length, 3000));
    setMessage(`Ready! ${allWords.length.toLocaleString()} unique words loaded.`, "success");
    generateWords();
  } catch (error) {
    availableCount.textContent = "Word list not found";
    setMessage(`${error.message} Make sure words.txt is in the same folder as index.html.`, "error");
  }
}

countSlider.addEventListener("input", updateCount);
countValue.addEventListener("input", () => {
  if (countValue.value !== "" && countValue.validity.valid) {
    countSlider.value = countValue.value;
    updateSliderBackground();
  }
});
countValue.addEventListener("blur", commitCount);
countValue.addEventListener("keydown", (event) => {
  if (event.key === "Enter") countValue.blur();
});
generateBtn.addEventListener("click", generateWords);
againBtn.addEventListener("click", generateWords);
copyBtn.addEventListener("click", copyWords);
downloadBtn.addEventListener("click", downloadWords);

updateCount();
loadWords();


// Sentence Practice

const sentenceInput = document.getElementById("sentence-input");
const clearTextBtn = document.getElementById("clear-text-btn");
const writingWordCount = document.getElementById("writing-word-count");

// Update word count while typing
sentenceInput.addEventListener("input", () => {
  const text = sentenceInput.value.trim();

  const count = text === "" ? 0 : text.split(/\s+/).length;

  writingWordCount.textContent =
    `${count} ${count === 1 ? "word" : "words"}`;
});

// Clear button
clearTextBtn.addEventListener("click", () => {
  clearSentenceBox();
  sentenceInput.focus();
});

// Function to reset writing area
function clearSentenceBox() {
  sentenceInput.value = "";
  writingWordCount.textContent = "0 words";
}
