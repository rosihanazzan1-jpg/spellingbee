let currentSet = null;
let letters = ["a","b","c","d","e","f","g"];
let centerLetter = "a";
let score = 0;
let studentScores = JSON.parse(localStorage.getItem("studentScores")) || {};
let foundWords = [];
let currentDifficulty = "easy";

const gameSets = {
  easy: [
    {
      center: "e",
      letters: ["n","e","t","w","o","r","k"],
      pangram: "network",
      words: ["network","rent","newt","went","tent","nett","rent","tone","note","token","tower","rower"]
    },
    {
      center: "e",
      letters: ["p","i","c","t","u","r","e"],
      pangram: "picture",
      words: ["picture","pure","cure","cute","tier","tire","rite","price","pier","rice","recut","cuter"]
    },
    {
      center: "a",
      letters: ["c","a","p","t","u","r","e"],
      pangram: "capture",
      words: ["capture","crate","care","race","tape","cape","pace","acre","rapt","trap","tear","rate","cater","cart","part","parc"]
    },
    {
      center: "o",
      letters: ["c","o","u","n","t","r","y"],
      pangram: "country",
      words: ["country","court","count","tour","root","torn","corn","tone","note","tory"],
    },
    {
      center: "o",
      letters: ["p","r","o","d","u","c","t"],
      pangram: "product",
      words: ["product","root","port","cord","trod","dour","troop","drop","prod","crop","court"]
    }
  ],

  medium: [
    {
      center: "a",
      letters: ["b","l","a","n","k","e","t"],
      pangram: "blanket",
      words: ["blanket","bank","tank","lane","late","belt","talk","able","tale","beak","take","bake",]
    },
    {
      center: "u",
      letters: ["j","o","u","r","n","e","y"],
      pangram: "journey",
      words: ["journey","your","euro","rune","journ",]
    },
    {
      center: "a",
      letters: ["p","l","a","y","e","r","s"],
      pangram: "players",
      words: ["players","play","pear","layer","relay","sale","real","slay","slayer"]
    },
    {
      center: "e",
      letters: ["t","h","u","n","d","e","r"],
      pangram: "thunder",
      words: ["thunder","true","under","dune","rune","deer","reed","tree"]
    },
    {
      center: "a",
      letters: ["c","h","a","m","b","e","r"],
      pangram: "chamber",
      words: ["chamber","march","bear","bare","care","harm","beam","came","charm"]
    }
  ],

  hard: [
    {
      center: "a",
      letters: ["m","a","r","c","h","e","d"],
      pangram: "marched",
      words: ["marched","march","card","hard","char","arch","dream","made","cream","mach","dear","read"]
    },
    {
      center: "e",
      letters: ["s","i","l","e","n","c","e"],
      pangram: "silence",
      words: ["silence","slice","nice","line","seen","lens","lice","else","cell","sell","sells","nile"]
    },
    {
      center: "a",
      letters: ["l","a","n","t","e","r","n"],
      pangram: "lantern",
      words: ["lantern","later","learn","near","lane","tear","earn"]
    },
    {
      center: "a",
      letters: ["l","i","b","r","a","r","y"],
      pangram: "library",
      words: ["library","liar","rail","braid","airy"]
    },
    {
      center: "i",
      letters: ["v","i","n","t","a","g","e"],
      pangram: "vintage",
      words: ["vintage","giant","vein","vine","tint","vain","naive","gain","taint"]
    }
  ]
};

function getRandomSet(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/* =========================
   DIFFICULTY
========================= */
function setDifficulty(level) {
  localStorage.removeItem("answerSession");

  currentDifficulty = level;

  currentSet = getRandomSet(gameSets[level]);
  localStorage.setItem("currentSet", JSON.stringify(currentSet));

  letters = currentSet.letters;
  centerLetter = currentSet.center;

  score = 0;
  foundWords = [];
  localStorage.setItem("foundWords", JSON.stringify([]));

  document.getElementById("wordList").innerHTML = "";
  document.getElementById("score").innerText = "Score: 0";

  displayLetters();
  showMessage(level + " mode");
}

/* =========================
   SHUFFLE
========================= */
function shuffleLetters() {
  const pool = gameSets[currentDifficulty];

  let newSet = getRandomSet(pool);

  while (
    pool.length > 1 &&
    JSON.stringify(newSet.letters) === JSON.stringify(letters)
  ) {
    newSet = getRandomSet(pool);
  }

  currentSet = newSet;
  letters = newSet.letters;
  centerLetter = newSet.center;

  localStorage.setItem("currentSet", JSON.stringify(currentSet));

  displayLetters();
  showMessage("Shuffled!");
}

function displayLeaderboard() {
  let list = document.getElementById("leaderboard");

  if (!list) return;

  // always reload latest data from storage
  studentScores = JSON.parse(localStorage.getItem("studentScores")) || {};

  list.innerHTML = "";

  let sorted = Object.entries(studentScores)
    .sort((a, b) => b[1] - a[1]);

  if (sorted.length === 0) {
    list.innerHTML = "<li>No scores yet</li>";
    return;
  }

  for (let [name, score] of sorted) {
    let li = document.createElement("li");
    li.textContent = `${name} - ${score}`;
    list.appendChild(li);
  }
}
function awardPoints() {
  let name = document.getElementById("studentName").value.trim();
  let points = parseInt(document.getElementById("studentPoints").value);

  if (!name) {
    alert("Enter student name");
    return;
  }

  if (isNaN(points)) {
    alert("Enter valid points");
    return;
  }

  studentScores = JSON.parse(localStorage.getItem("studentScores")) || {};

  if (!studentScores[name]) {
    studentScores[name] = 0;
  }

  studentScores[name] += points;

  localStorage.setItem("studentScores", JSON.stringify(studentScores));

  displayLeaderboard();

  document.getElementById("studentName").value = "";
  document.getElementById("studentPoints").value = "";
}
function resetLeaderboard() {
  // clear storage first
  localStorage.removeItem("studentScores");

  // reset memory variable
  studentScores = {};

  // force UI refresh
  displayLeaderboard();

  // optional feedback
  showMessage?.("Leaderboard reset!");
}

/* =========================
   INIT
========================= */
function initGame() {
  let saved = JSON.parse(localStorage.getItem("currentSet"));

  if (!saved || !saved.letters || !saved.center) {
    saved = getRandomSet(gameSets.easy);
    localStorage.setItem("currentSet", JSON.stringify(saved));
  }

  currentSet = saved;
  letters = saved.letters;
  centerLetter = saved.center;

  foundWords = [];
  localStorage.setItem("foundWords", JSON.stringify([]));

  displayLetters();
  displayLeaderboard();
}

/* =========================
   DISPLAY
========================= */
function displayLetters() {
  document.getElementById("l0").innerText = centerLetter.toUpperCase();

  document.getElementById("l0").onclick = () => addLetter(centerLetter);

  let index = 1;
  letters.forEach(letter => {
    if (letter !== centerLetter) {
      let el = document.getElementById("l" + index);
      el.innerText = letter.toUpperCase();
      el.onclick = () => addLetter(letter);
      index++;
    }
  });
}

/* =========================
   SUBMIT WORD
========================= */
function submitWord() {
  let input = document.getElementById("wordInput");
  let word = input.value.toLowerCase();

  if (!currentSet.words.includes(word)) {
    showMessage("Wrong word!");
    playWrongSound();
    return;
  }

  if (word.length < 4) {
    showMessage("Too short!");
    playWrongSound();
    return;
  }

  if (!word.includes(centerLetter)) {
    showMessage("Must include center letter!");
    playWrongSound();
    return;
  }

  if (foundWords.includes(word)) {
    showMessage("Already used!");
    playWrongSound();
    return;
  }

  foundWords.push(word);
  localStorage.setItem("foundWords", JSON.stringify(foundWords));

  score += word.length;

  updateUI(word);
  playCorrectSound();
  spawnFloatingWord(word);
  showMessage("Good word!");

  input.value = "";
}

function goToSentencePage() {
  window.open("words.html", "_blank", "noopener,noreferrer");
}

/* =========================
   ANSWER SHEET
========================= */
function openAnswerSheet() {
  if (!currentSet) return;

  const session = {
    set: currentSet,
    foundWords: foundWords
  };

  localStorage.setItem("answerSession", JSON.stringify(session));

  window.open("answers.html", "_blank");
}

/* =========================
   UI HELPERS
========================= */
function updateUI(word) {
  document.getElementById("score").innerText = "Score: " + score;

  let li = document.createElement("li");
  li.innerText = word;
  document.getElementById("wordList").appendChild(li);
}

function showMessage(msg) {
  document.getElementById("message").innerText = msg;
}

function addLetter(letter) {
  document.getElementById("wordInput").value += letter;
}

function resetGame() {
  score = 0;
  foundWords = [];

  document.getElementById("wordList").innerHTML = "";
  document.getElementById("score").innerText = "Score: 0";
  document.getElementById("wordInput").value = "";

  showMessage("Reset!");
}

/* =========================
   INIT CALL
========================= */
initGame();