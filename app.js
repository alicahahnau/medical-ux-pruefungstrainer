
const app = document.getElementById("app");

const multipleChoice = document.getElementById("multiple-choice");
const oralExam = document.getElementById("oral-exam");
const mistakes = document.getElementById("mistakes");
const learning = document.getElementById("learning");

let currentQuestion = 0;
let score = 0;
let activeQuestions = [];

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

// Zurück zur Startseite
function goHome() {
  location.reload();
}

// Spielmodus starten
function startGame(mode) {
  if (mode === "multiple-choice") {
    showCategorySelection();
  } else if (mode === "oral-exam") {
    activeQuestions = [...questions];
    currentQuestion = 0;
    score = 0;
    showOralQuestion();
  } else {
    alert("Diesen Lernmodus entwickeln wir als Nächstes.");
  }
}

// Themenauswahl für Multiple Choice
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
  activeQuestions = category === "all"
    ? [...questions]
    : questions.filter(q => q.category === category);

  currentQuestion = 0;
  score = 0;

  if (activeQuestions.length === 0) {
    app.innerHTML = `
      <section class="quiz">
        ${backButton()}
        <h2>Keine Fragen vorhanden</h2>
        <p>Für dieses Thema gibt es noch keine Fragen.</p>
        <button id="restart">Thema wechseln</button>
      </section>
    `;

    document.getElementById("restart").addEventListener("click", () => {
      showCategorySelection();
    });

    return;
  }

  showQuestion();
}

// Multiple-Choice-Frage anzeigen
function showQuestion() {
  const q = activeQuestions[currentQuestion];

  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      <p>Frage ${currentQuestion + 1} von ${activeQuestions.length}</p>
      <h2>${q.question}</h2>

      <div class="answers">
        ${q.answers.map((answer, index) => `
          <button class="answer" data-index="${index}">
            ${answer}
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

// Multiple-Choice-Antwort prüfen
function checkAnswer(selected) {
  const q = activeQuestions[currentQuestion];
  const feedback = document.getElementById("feedback");
  const info = lerninhalte[q.topic];

  const isCorrect = selected === q.correct;

  if (isCorrect) {
    score++;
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
      <p>
        <strong>Richtige Antwort:</strong>
        ${q.answers[q.correct]}
      </p>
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

// Multiple-Choice-Ergebnis anzeigen
function showResult() {
  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      <h2>Quiz abgeschlossen!</h2>

      <p>
        Du hast ${score} von ${activeQuestions.length}
        Fragen richtig beantwortet.
      </p>

      <button id="restart">Erneut spielen</button>
    </section>
  `;

  document.getElementById("restart").addEventListener("click", () => {
    currentQuestion = 0;
    score = 0;
    showQuestion();
  });
}

// Lernskript anzeigen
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

// Mündliche Prüfungsfrage anzeigen
function showOralQuestion() {
  const q = activeQuestions[currentQuestion];

  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      <p>Frage ${currentQuestion + 1} von ${activeQuestions.length}</p>
      <h2>${q.question}</h2>

      <p>Beantworte die Frage laut in eigenen Worten.</p>

      <button id="show-answer">
        Musterantwort anzeigen
      </button>

      <div id="oral-feedback"></div>
    </section>
  `;

  document.getElementById("show-answer").addEventListener("click", () => {
    showOralAnswer();
  });
}

// Musterantwort der mündlichen Prüfung anzeigen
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
    nextOralQuestion();
  });
}

// Nächste mündliche Frage oder Ergebnis anzeigen
function nextOralQuestion() {
  currentQuestion++;

  if (currentQuestion < activeQuestions.length) {
    showOralQuestion();
  } else {
    app.innerHTML = `
      <section class="quiz">
        ${backButton()}

        <h2>Mündliche Prüfung abgeschlossen!</h2>

        <p>
          Du hast ${score} von ${activeQuestions.length}
          Fragen gewusst.
        </p>

        <button id="restart">Erneut üben</button>
      </section>
    `;

    document.getElementById("restart").addEventListener("click", () => {
      startGame("oral-exam");
    });
  }
}
