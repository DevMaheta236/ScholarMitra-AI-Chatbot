const form = document.querySelector("#chat-form");
const input = document.querySelector("#message-input");
const messagesElement = document.querySelector("#messages");
const sendButton = document.querySelector("#send-button");
const suggestions = document.querySelectorAll(".suggestion");

const conversation = [];

function addMessage(role, text, extraClass = "") {
  const row = document.createElement("div");
  row.className = `message ${role === "user" ? "user-message" : "assistant-message"}`;

  const bubble = document.createElement("div");
  bubble.className = `bubble ${extraClass}`;
  bubble.textContent = text;

  row.appendChild(bubble);
  messagesElement.appendChild(row);
  messagesElement.scrollTop = messagesElement.scrollHeight;
  return row;
}

async function sendMessage(text) {
  const cleanText = text.trim();
  if (!cleanText) return;

  addMessage("user", cleanText);
  conversation.push({ role: "user", content: cleanText });
  input.value = "";
  input.style.height = "auto";
  sendButton.disabled = true;

  const typingRow = addMessage("assistant", "ScholarMitra is thinking…", "typing");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversation })
    });

    const data = await response.json();
    typingRow.remove();

    if (!response.ok) {
      throw new Error(data.error || "Could not get a response.");
    }

    addMessage("assistant", data.reply);
    conversation.push({ role: "assistant", content: data.reply });
  } catch (error) {
    typingRow.remove();
    addMessage("assistant", error.message || "Something went wrong. Please try again.");
  } finally {
    sendButton.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 110)}px`;
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

suggestions.forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.textContent));
});