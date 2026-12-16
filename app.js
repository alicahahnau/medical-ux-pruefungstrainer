
const app = document.getElementById("app");

const multipleChoice = document.getElementById("multiple-choice");
const oralExam = document.getElementById("oral-exam");
const mistakes = document.getElementById("mistakes");
const learning = document.getElementById("learning");

let currentQuestion = 0;
let score = 0;
let activeQuestions = [];
let activeMode = "multiple-choice";
let activeCategory = "all";

// Fragen und Antworten zufällig mischen
function shuffleArray(array) {
    const shuffled = [...array];
  
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
  
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
  
    return shuffled;
  }

// Gespeicherte Fehler laden
function loadMistakes() {
  try {
    const saved = JSON.parse(localStorage.getItem("medicalUxMistakes"));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

let mistakeIds = loadMistakes();

// Fehlerliste speichern
function saveMistakes() {
  localStorage.setItem("medicalUxMistakes", JSON.stringify(mistakeIds));
}

// Frage als Fehler speichern
function addMistake(id) {
  if (!mistakeIds.includes(id)) {
    mistakeIds.push(id);
    saveMistakes();
  }
}

// Frage aus Fehlerliste entfernen
function removeMistake(id) {
  mistakeIds = mistakeIds.filter(savedId => savedId !== id);
  saveMistakes();
}

// Lernmodi auswählen
multipleChoice.addEventListener("click", () => {
  startGame("multiple-choice");
});

oralExam.addEventListener("click", () => {
  startGame("oral-exam");
});

mistakes.addEventListener("click", () => {
  startGame("mistakes");
});

learning.addEventListener("click", () => {
  showLearning();
});

// Einheitlicher Zurück-Button
function backButton() {
  return `
    <button class="back-button" onclick="goHome()">
      ← Zurück zur Startseite
    </button>
  `;
}

function progressBar() {
    const total = activeQuestions.length;
    const current = currentQuestion + 1;
    const progress = (current / total) * 100;
  
    return `
      <div class="quiz-progress">
        <div class="progress-info">
          <span>Frage ${current} von ${total}</span>
          <span>${Math.round(progress)} %</span>
        </div>
  
        <div class="progress-track">
          <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
      </div>
    `;
  }
  

function goHome() {
  location.reload();
}

// Spielmodus starten
function startGame(mode) {
  activeMode = mode;
  currentQuestion = 0;
  score = 0;

  if (mode === "multiple-choice") {
    showCategorySelection();
  }

  if (mode === "oral-exam") {
    activeQuestions = shuffleArray(questions);
    showOralQuestion();
  }

  if (mode === "mistakes") {
    activeQuestions = shuffleArray(
        questions.filter(q => mistakeIds.includes(q.id))
      );

    if (activeQuestions.length === 0) {
      showEmptyMistakes();
    } else {
      showQuestion();
    }
  }
}

// Themenauswahl
function showCategorySelection() {
  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      <h2>Wähle ein Themengebiet</h2>
      <p>Was möchtest du heute üben?</p>

      <div class="answers">
        <button class="answer" data-category="all">
          Alle Themen
        </button>

        <button class="answer" data-category="evaluation">
          Evaluation
        </button>

        <button class="answer" data-category="prototyping">
          Prototyping
        </button>
      </div>
    </section>
  `;

  document.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      startQuiz(button.dataset.category);
    });
  });
}

// Quiz mit ausgewähltem Thema starten
function startQuiz(category) {
  activeMode = "multiple-choice";
  activeCategory = category;

  activeQuestions = shuffleArray(
    category === "all"
      ? questions
      : questions.filter(q => q.category === category)
  );
  currentQuestion = 0;
  score = 0;

  if (activeQuestions.length === 0) {
    app.innerHTML = `
      <section class="quiz">
        ${backButton()}
        <h2>Keine Fragen vorhanden</h2>
        <p>Für dieses Thema gibt es noch keine Fragen.</p>
      </section>
    `;
    return;
  }

  showQuestion();
}

// Multiple-Choice-Frage anzeigen
function showQuestion() {
  const q = activeQuestions[currentQuestion];

  const shuffledAnswers = shuffleArray(
    q.answers.map((answer, index) => ({
      text: answer,
      originalIndex: index
    }))
  );
  
  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      ${progressBar()}
      <h2>${q.question}</h2>
      
      <div class="answers">
      ${shuffledAnswers.map(answer => `
      <button class="answer" data-index="${answer.originalIndex}">
        ${answer.text}
      </button>
    `).join("")}
    
      </div>

      <div id="feedback"></div>
    </section>
  `;

  document.querySelectorAll(".answer").forEach(button => {
    button.addEventListener("click", () => {
      checkAnswer(Number(button.dataset.index));
    });
  });
}

// Antwort prüfen
function checkAnswer(selected) {
  const q = activeQuestions[currentQuestion];
  const info = lerninhalte[q.topic];
  const feedback = document.getElementById("feedback");

  const isCorrect = selected === q.correct;

  if (isCorrect) {
    score++;

    // Im Fehlertraining richtig beantwortet:
    // Fehler aus der Liste entfernen
    if (activeMode === "mistakes") {
      removeMistake(q.id);
    }
  } else {
    addMistake(q.id);
  }

  document.querySelectorAll(".answer").forEach(button => {
    button.disabled = true;

    const index = Number(button.dataset.index);

    if (index === q.correct) {
      button.classList.add("correct");
    } else if (index === selected) {
      button.classList.add("incorrect");
    }
  });

  feedback.innerHTML = `
    <p>
      <strong>${isCorrect ? "Richtig!" : "Leider falsch."}</strong>
    </p>

    ${!isCorrect ? `
      <p><strong>Richtige Antwort:</strong> ${q.answers[q.correct]}</p>
    ` : ""}

    <div class="learning-info">
      <h3>${info.titel}</h3>
      <p>${info.definition}</p>
      <p><strong>Merksatz:</strong> ${info.merksatz}</p>
      <p><strong>Beispiel:</strong> ${info.beispiel}</p>
    </div>

    <button id="next-question">Weiter</button>
  `;

  document.getElementById("next-question").addEventListener("click", () => {
    currentQuestion++;

    if (currentQuestion < activeQuestions.length) {
      showQuestion();
    } else {
      showResult();
    }
  });
}

// Quiz-Ergebnis
function showResult() {
  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      <h2>Quiz abgeschlossen!</h2>
      <p>Du hast ${score} von ${activeQuestions.length}
      Fragen richtig beantwortet.</p>

      <button id="restart">Erneut spielen</button>
    </section>
  `;

  document.getElementById("restart").addEventListener("click", () => {
    if (activeMode === "mistakes") {
      startGame("mistakes");
    } else {
      startQuiz(activeCategory);
    }
  });
}

// Ansicht, wenn keine Fehler gespeichert sind
function showEmptyMistakes() {
  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      <h2>Keine Fehler vorhanden!</h2>
      <p>Du hast aktuell keine Fragen im Fehlertraining.</p>
      <p>Beantworte Fragen im Multiple-Choice-Quiz oder
      in der mündlichen Prüfung, um hier gezielt zu üben.</p>
    </section>
  `;
}

// Lernskript
function showLearning() {
  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      <h2>Lernskript</h2>
      <p>Hier findest du die wichtigsten Medical-UX-Begriffe.</p>

      ${Object.values(lerninhalte).map(info => `
        <div class="learning-info">
          <h3>${info.titel}</h3>
          <p>${info.definition}</p>
          <p><strong>Merksatz:</strong> ${info.merksatz}</p>
          <p><strong>Beispiel:</strong> ${info.beispiel}</p>
        </div>
      `).join("")}
    </section>
  `;
}

// Mündliche Prüfung
function showOralQuestion() {
  const q = activeQuestions[currentQuestion];

  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      ${progressBar()}
      <h2>${q.question}</h2>
      
      <p>Beantworte die Frage laut in eigenen Worten.</p>

      <button id="show-answer">Musterantwort anzeigen</button>
      <div id="oral-feedback"></div>
    </section>
  `;

  document.getElementById("show-answer").addEventListener("click", () => {
    showOralAnswer();
  });
}

// Musterantwort anzeigen
function showOralAnswer() {
  const q = activeQuestions[currentQuestion];
  const info = lerninhalte[q.topic];

  document.getElementById("show-answer").remove();

  document.getElementById("oral-feedback").innerHTML = `
    <div class="learning-info">
      <h3>${info.titel}</h3>
      <p>${info.definition}</p>
      <p><strong>Merksatz:</strong> ${info.merksatz}</p>
      <p><strong>Beispiel:</strong> ${info.beispiel}</p>
    </div>

    <p>Konntest du die Frage beantworten?</p>

    <div class="oral-buttons">
      <button id="not-known">Nicht gewusst</button>
      <button id="known">Gewusst</button>
    </div>
  `;

  document.getElementById("known").addEventListener("click", () => {
    score++;
    nextOralQuestion();
  });

  document.getElementById("not-known").addEventListener("click", () => {
    addMistake(q.id);
    nextOralQuestion();
  });
}

// Nächste mündliche Frage
function nextOralQuestion() {
  currentQuestion++;

  if (currentQuestion < activeQuestions.length) {
    showOralQuestion();
  } else {
    app.innerHTML = `
      <section class="quiz">
        ${backButton()}

        <h2>Mündliche Prüfung abgeschlossen!</h2>
        <p>Du hast ${score} von ${activeQuestions.length}
        Fragen gewusst.</p>

        <button id="restart">Erneut üben</button>
      </section>
    `;

    document.getElementById("restart").addEventListener("click", () => {
      startGame("oral-exam");
    });
  }
}
