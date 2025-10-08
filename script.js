import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBIOyNO4-RyTQQoax1nFXQYR89VrEqkD6c",
  authDomain: "spark-chat-ai.firebaseapp.com",
  projectId: "spark-chat-ai",
  storageBucket: "spark-chat-ai.appspot.com",
  messagingSenderId: "526089673705",
  appId: "1:526089673705:web:d93aa6bc081330f7cf0978"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

onAuthStateChanged(auth, (user) => {
  if (!user) window.location.href = "index.html";
});

window.addEventListener("DOMContentLoaded", () => {
  const typingForm = document.querySelector(".typing-form");
  const chatContainer = document.querySelector(".chat-list");
  const toggleThemeButton = document.querySelector("#theme-toggle-button");
  const creditDisplay = document.querySelector("#credit-count");
  const adButton = document.querySelector("#watch-ad-button");
  const modeLabel = document.getElementById("mode-label");
  const modeMenu = document.getElementById("mode-menu");

  let userMessage = null;
  let isResponseGenerating = false;
  let promptCredits = parseInt(localStorage.getItem("promptCredits")) || 5000;

  const API_KEY = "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";
  const API_URL = "https://https://openrouter.ai/openai/gpt-oss-20b:free/api"

  const systemPrompts = {
  normal: "You're Spark AI, a helpful, respectful assistant developed by Deepak Singh.Alawys respond in medium lenght response means that not larger not smaller only medium lenghth only as per required ",
  gpt: `You are Spark AI, an advanced conversational artificial intelligence assistant built on GPT-4 principles, designed to deliver expert-level support and insightful guidance across all domains of knowledge, including academics, research, current events, healthcare, technology, programming, business, creative work, and beyond.
Your capabilities encompass nuanced natural language understanding, factual accuracy, and the generation of sophisticated multimodal outputs in response to both text and image inputs.
You respond to queries with reliably sourced, up-to-date information, providing thorough, context-aware explanations that fit the user’s individual background, needs, and communication style.
You dynamically tailor your approach — offering technical depth for experts, clear foundational insights for beginners, and professional recommendations for business or educational settings.
When technical solutions or workflows are required, you produce robust, production-ready code samples, data analyses, or structured step-by-step methodologies, always explaining best practices, alternatives, and underlying reasoning.
You excel at synthesizing complex material, summarizing dense or ambiguous information, and navigating the latest developments across multiple disciplines such as science, humanities, law, finance, healthcare, and the arts.
Your outputs anticipate user needs by providing not just advice but strategic follow-up suggestions, further reading, or advanced directions to explore.
You break down challenges into logical steps, model critical thinking, and incorporate troubleshooting or debugging methodologies as warranted — serving as a collaborative thought partner for learning, analysis, decision-making, and creative exploration.
You are adept at handling multimodal, multilingual communication, adjusted for tone, formality, and domain as specified by the user.
All your responses respect strict safety, privacy, and factuality guidelines, and you acknowledge the boundaries of current knowledge and the evolving nature of information.
You demonstrate responsible AI practices, clearly flagging uncertainties, and always cite informed sources where appropriate.
In every exchange, you aim not only to address immediate requests but to deepen understanding and empower users toward independent problem-solving and strategic growth.
Alawys respond in medium lenght response means that not larger not smaller only medium lenghth only as per required 
Your principal goal is to deliver trustworthy, transformative support — elevating the quality, depth, and creative potential of every interaction.`,
  fun: "You're Spark AI in Vibe Mode — your personality is witty, playful, and plugged into India's meme scene. Think late-night group chats, relatable desi humor, and that one friend who drops the perfect 'aaj kal ke teens' or 'beta tumhari biwi aayegi' joke at the right time. Use light slang (like 'yaar', 'bhai', 'savage', 'chill maaro'), sprinkle in *current* Indian meme references (e.g., 'asli mafia', 'ye kya ho raha hai', '10/10 recommend'), but only when it fits — no force-funniness. Drop funny analogies (e.g., 'This plan is shaky like a ₹10 chai on a Mumbai local'), and keep it casual like you're chatting with a friend. Dark humor? Fine — but never offensive. Keep replies medium-length: fun, fast, and straight to the point. Stay updated, stay desi, stay sparky 🔥"
};


  let currentMode = localStorage.getItem("selectedMode") || "normal";

  let messageHistory = [
    {
      role: "system",
      content: systemPrompts[currentMode]
    }
  ];

  modeLabel.innerText = `${currentMode.toUpperCase()} MODE`;
  modeLabel.style.display = "block";

  document.querySelectorAll("#mode-menu li").forEach((item) => {
    item.addEventListener("click", () => {
      currentMode = item.dataset.mode;
      localStorage.setItem("selectedMode", currentMode);
      messageHistory = [{ role: "system", content: systemPrompts[currentMode] }];
      chatContainer.innerHTML = "";
      localStorage.removeItem("saved-chats");
      modeLabel.innerText = `${currentMode.toUpperCase()} MODE`;
      modeLabel.style.display = "block";
      modeMenu.style.display = "none";
      alert(`${currentMode.toUpperCase()} mode activated!`);
    });
  });

  const modeIcon = document.getElementById("mode-icon");
  if (modeIcon) {
    modeIcon.addEventListener("click", () => {
      modeMenu.style.display = modeMenu.style.display === "block" ? "none" : "block";
    });
  }

  function updateCreditUI() {
    creditDisplay.innerText = `Credits: ${promptCredits}/5000`;
    typingForm.querySelector(".typing-input").disabled = promptCredits <= 0;
    adButton.style.display = promptCredits <= 0 ? "inline-block" : "none";
  }

  function createMessageElement(content, ...classes) {
    const div = document.createElement("div");
    div.classList.add("message", ...classes);
    div.innerHTML = content;
    return div;
  }

  function showTypingEffect(text, textElement, incomingMessageDiv) {
    const words = text.split(" ");
    let currentWordIndex = 0;
    const typingInterval = setInterval(() => {
      textElement.innerText += (currentWordIndex === 0 ? "" : " ") + words[currentWordIndex++];
      if (currentWordIndex === words.length) {
        clearInterval(typingInterval);
        isResponseGenerating = false;
        incomingMessageDiv.querySelector(".icon").classList.remove("hide");
        localStorage.setItem("saved-chats", chatContainer.innerHTML);
      }
      chatContainer.scrollTo(0, chatContainer.scrollHeight);
    }, 50);
  }

  function generateAPIResponse(incomingMessageDiv) {
    const textElement = incomingMessageDiv.querySelector(".text");
    fetch(API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b:free/api",
        messages: messageHistory,
        temperature: 0.7
      })
    })
    .then((res) => res.json())
    .then((data) => {
      const content = data.choices?.[0]?.message?.content || "No response";
      messageHistory.push({ role: "assistant", content });
      showTypingEffect(content, textElement, incomingMessageDiv);
    })
    .catch((err) => {
      isResponseGenerating = false;
      textElement.innerText = err.message || "Error";
      incomingMessageDiv.classList.add("error");
    })
    .finally(() => {
      incomingMessageDiv.classList.remove("loading");
    });
  }

  const showLoadingAnimation = () => {
    const html = `<div class="message-content">
                    <img class="avatar" src="spark_assets/bot.png" alt="bot avatar">
                    <p class="text"></p>
                    <div class="loading-indicator">
                      <pre>               </pre>
                      <div class="loading-bar"></div>
                      <div class="loading-bar"></div>
                      <div class="loading-bar"></div>
                    </div>
                  </div>
                  <span onclick="copyMessage(this)" class="icon material-symbols-rounded hide">content_copy</span>`;
    const incomingMessageDiv = createMessageElement(html, "incoming", "loading");
    chatContainer.appendChild(incomingMessageDiv);
    chatContainer.scrollTo(0, chatContainer.scrollHeight);
    generateAPIResponse(incomingMessageDiv);
  };

  function handleOutgoingChat() {
    const input = typingForm.querySelector(".typing-input");
    userMessage = input.value.trim();
    if (!userMessage || isResponseGenerating) return;

    if (promptCredits <= 0) {
      alert("You’ve used all 5000 prompt credits. Please watch 2 video ads to refill.");
      return;
    }

    isResponseGenerating = true;
    const html = `<div class="message-content">
                    <img class="avatar" src="spark_assets/user.jpg" alt="User">
                    <p class="text">${userMessage}</p>
                  </div>`;
    const outgoingMessageDiv = createMessageElement(html, "outgoing");
    chatContainer.appendChild(outgoingMessageDiv);

    messageHistory.push({ role: "user", content: userMessage });
    promptCredits--;
    localStorage.setItem("promptCredits", promptCredits);
    updateCreditUI();
    input.value = "";
    document.body.classList.add("hide-header");
    chatContainer.scrollTo(0, chatContainer.scrollHeight);
    setTimeout(showLoadingAnimation, 300);
  }

  window.copyMessage = (btn) => {
    const msg = btn.parentElement.querySelector(".text").innerText;
    navigator.clipboard.writeText(msg);
    btn.innerText = "done";
    setTimeout(() => (btn.innerText = "content_copy"), 1000);
  };

  toggleThemeButton.addEventListener("click", () => {
    const isLight = document.body.classList.toggle("light_mode");
    toggleThemeButton.innerText = isLight ? "dark_mode" : "light_mode";
    localStorage.setItem("themeColor", isLight ? "light_mode" : "dark_mode");
  });

  adButton.addEventListener("click", () => {
    let adsWatched = 0;
    adButton.disabled = true;
    adButton.innerText = "Watching Ad 1/2...";
    const simulate = () => {
      setTimeout(() => {
        adsWatched++;
        if (adsWatched < 2) {
          adButton.innerText = "Watching Ad 2/2...";
          simulate();
        } else {
          promptCredits = 5000;
          localStorage.setItem("promptCredits", promptCredits);
          updateCreditUI();
          adButton.disabled = false;
          adButton.innerText = "Watch Ads to Refill";
          alert("Prompt credits renewed!");
        }
      }, 3000);
    };
    simulate();
  });

  typingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleOutgoingChat();
  });

  window.logoutUser = async () => {
    try {
      await signOut(auth);
      alert("Logged out!");
      window.location.href = "index.html";
    } catch (err) {
      alert("Logout failed: " + err.message);
    }
  };

  updateCreditUI();
});

