const app = document.getElementById("app");

const multipleChoice = document.getElementById("multiple-choice");
const oralExam = document.getElementById("oral-exam");
const mistakes = document.getElementById("mistakes");
const learning = document.getElementById("learning");

let currentQuestion = 0;
let score = 0;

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

// Spiel starten
function startGame(mode) {
  if (mode === "multiple-choice") {
    currentQuestion = 0;
    score = 0;
    showQuestion();
  } else {
    alert("Diesen Lernmodus entwickeln wir als Nächstes.");
  }
}

// Frage anzeigen
function showQuestion() {
  const q = questions[currentQuestion];

  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      <p>Frage ${currentQuestion + 1} von ${questions.length}</p>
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

// Antwort prüfen
function checkAnswer(selected) {
  const q = questions[currentQuestion];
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

    if (currentQuestion < questions.length) {
      showQuestion();
    } else {
      showResult();
    }
  });
}

// Ergebnis anzeigen
function showResult() {
  app.innerHTML = `
    <section class="quiz">
      ${backButton()}

      <h2>Quiz abgeschlossen!</h2>
      <p>Du hast ${score} von ${questions.length} Fragen richtig beantwortet.</p>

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
