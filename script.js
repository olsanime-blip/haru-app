const chat = document.getElementById("chat");
const input = document.getElementById("input");
const send = document.getElementById("send");
const mic = document.getElementById("mic");
const voiceToggle = document.getElementById("voice-toggle");
const statusEl = document.getElementById("status");
const charBox = document.getElementById("char-box");

let ttsEnabled = true;

const replies = {
  music: [
    "Струны помнят то, что люди боятся сказать вслух... какой звук сейчас в голове?",
    "Между тишиной и дисторшном всегда есть один лишний удар. Что играешь?"
  ],
  night: [
    "Ночь не отвечает прямо — она только отражает то, с чем ты пришёл.",
    "Холодный воздух и свет экрана... будто мы в одном кадре."
  ],
  games: [
    "Правила придуманы, чтобы их обходить. Или хотя бы понимать, кто держит карту.",
    "В любой партии важнее не скорость, а момент, когда ты не дрогнул."
  ],
  default: [
    "Хм... звучит так, будто за этим стоит ещё одна страница.",
    "Я слушаю. Не обязательно объяснять всё сразу.",
    "Интересно. И что ты чувствуешь, когда говоришь это вслух?"
  ]
};

function pickReply(text) {
  const t = text.toLowerCase();
  if (/гитар|музык|аккорд|песн|рок|шум/.test(t)) return pick(replies.music);
  if (/ночь|снег|зима|море|сон|темн/.test(t)) return pick(replies.night);
  if (/игр|ранг|катка|босс|квест/.test(t)) return pick(replies.games);
  return pick(replies.default);
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function addMsg(text, role) {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

function speak(text) {
  if (!ttsEnabled || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "ru-RU";
  utter.pitch = 1.15;
  utter.rate = 0.96;
  utter.onstart = () => {
    charBox.classList.add("speaking");
    statusEl.textContent = "говорит...";
  };
  utter.onend = utter.onerror = () => {
    charBox.classList.remove("speaking");
    statusEl.textContent = "тишина · ждёт слово";
  };
  window.speechSynthesis.speak(utter);
}

function submitMsg(overrideText) {
  const text = (overrideText ?? input.value).trim();
  if (!text) return;
  addMsg(text, "user");
  if (!overrideText) input.value = "";
  statusEl.textContent = "обдумывает...";

  setTimeout(() => {
    const answer = pickReply(text);
    addMsg(answer, "bot");
    statusEl.textContent = "тишина · ждёт слово";
    speak(answer);
  }, 450);
}

send.addEventListener("click", () => submitMsg());
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") submitMsg();
});

voiceToggle.addEventListener("click", () => {
  ttsEnabled = !ttsEnabled;
  voiceToggle.textContent = ttsEnabled ? "🔊" : "🔇";
  if (!ttsEnabled && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    charBox.classList.remove("speaking");
  }
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition && mic) {
  const rec = new SpeechRecognition();
  rec.lang = "ru-RU";
  rec.interimResults = false;

  mic.addEventListener("click", () => {
    mic.classList.add("listening");
    statusEl.textContent = "слушает голос...";
    rec.start();
  });

  rec.onresult = (event) => {
    const spoken = event.results[0][0].transcript;
    submitMsg(spoken);
  };

  rec.onend = rec.onerror = () => {
    mic.classList.remove("listening");
    statusEl.textContent = "тишина · ждёт слово";
  };
} else if (mic) {
  mic.addEventListener("click", () => {
    addMsg("В этом браузере голосовой ввод недоступен — напиши текстом.", "bot");
  });
}
