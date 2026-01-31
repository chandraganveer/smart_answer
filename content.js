(function () {
  /*********************************
   * TAG CATEGORIES → SYSTEM PROMPTS
   *********************************/
  const TAG_CATEGORIES = {
        General: {
      short: `.Instruction:Give a very concise answer in maximum 2 lines.`,
      medium:`.Instruction:Give a very good anwser in maximum 200 words`,
      long: `.Instruction:Please explain in detail and first breif then step by step.Use simple language.`,
      "with video": `.Instruction:give breif then images (fetch from internet) then summary then playable video.`
    },
   "Learning": {
     explain: ".instruction:Explain the topic clearly for a beginner.Use examples and analogies.Include relevant images or diagrams and give playable video.",
     deepDive: ".instruction:Provide an in-depth explanation.Include theory, use cases, and limitations.Include relevant images or diagrams to aid understanding.and give playable video",
     compare: ".instruction:Compare concepts or approaches in a table.Highlight pros and cons.",
      faq: ".instruction:Create FAQs with clear, concise answers."
},

    
    "pdf doc image Analysis": {
      summarize: ".instruction:Analyze the uploaded file and provide a clear summary.Highlight key insights and important sections and main ideas .",
      insight: ".instruction:Analyze the uploaded file and extract key insights, patterns, and trends.Explain findings in simple language",
      "KeyPoints": ".instruction:Analyze the uploaded file.Extract the most important points.Present them as bullet points."
    },
    "csv excel Analysis": {
      Summary: ".instruction:Provide a statistical summary of the uploaded Excel/CSV file.Include mean, median, min, max, and standard deviation where applicable.Explain what the statistics indicate.",
      anomaly: ".instruction:Analyze the uploaded Excel/CSV file.Detect unusual values or patterns.Explain why they may be anomalies.",
      overview: ".instruction:Analyze the uploaded Excel/CSV file and describe structure and purpose",
      insight: ".instruction:Analyze the uploaded Excel/CSV file.Identify key insights and noteworthy findings.Explain what stands out and why it matters.Use simple language and bullet points.",
      trend: ".instruction:Analyze the uploaded Excel/CSV file.Identify trends, patterns, and changes over time or across categories.Highlight increasing, decreasing, or seasonal behavior.Explain trends clearly."
    },
    "Vibe Coding": {
      java: ".instruction:write complete java code and explain the code and also give dependency list and invoke your tool to save script as .java file  and give download file .",
      python: ".instruction:write complete python code and explain the code and also give dependency list and create .py file and invoke your tool to save file as .py file and give download file .",
      "cpp": ".instruction:write complete c++ code and explain the code and also give dependency list and create .cpp file and invoke your tool to save file as .cpp file and give download file .."
    },
     "Vibe app": {
      windows: `.instruction:write batch script and invoke your tool to save script as .bat file and give download file.`,
      mac: `.instruction:write shell script and invoke your tool to save script as .sh file and give download file.`,
      linux: `.instruction:write shell script and invoke your tool to save script as .sh file and give download file.`
    },
"Message": {
  email: ".instruction:Compose a professional and clear email. Include greeting, body, and closing. Make it concise and polite.",
  whatsapp: ".instruction:Write a friendly and concise WhatsApp message. Keep it informal and easy to read.",
  sms: ".instruction:Write a short SMS message. Keep it under 160 characters, clear and to the point."
},
"Social Media": {
  twitter: ".instruction:Write a concise and engaging tweet. Include hashtags if relevant, make it catchy, and suitable for Twitter audience.",
  instagram: ".instruction:Write an Instagram caption. Make it visually appealing, engaging, and encourage likes/comments. Suggest emojis if suitable.",
  linkedin: ".instruction:Write a professional LinkedIn post. Keep it informative, clear, and suitable for professional networking.",
  
}
  };

  const TAG_STORAGE_KEY = "prompt_enhancer_last_tag";
  let bypassNextSend = false;

  /*********************************
   * HELPERS
   *********************************/
  const getSavedTag = () =>
    localStorage.getItem(TAG_STORAGE_KEY) || "long";

  const saveTag = (tag) =>
    localStorage.setItem(TAG_STORAGE_KEY, tag);

  const getInputBox = () =>
    document.querySelector('[contenteditable="true"]');

  const getSendButton = () =>
    document.querySelector('button[data-testid="send-button"]');

  const getInstructionByTag = (tag) => {
    for (const category of Object.values(TAG_CATEGORIES)) {
      if (category[tag]) return category[tag];
    }
    return "";
  };

  const buildEnhancedPrompt = (original, tag) => {
    const instruction = getInstructionByTag(tag);
    if (!instruction || original.includes(instruction.trim())) return original;
    return `${original}\n\n${instruction}`.trim();
  };

  /*********************************
   * MODAL
   *********************************/
  function showPreviewModal(originalText) {
    document.getElementById("prompt-enhancer-modal")?.remove();

    const modal = document.createElement("div");
    modal.id = "prompt-enhancer-modal";
    modal.style = `
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.45);
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    modal.innerHTML = `
      <div style="
        background:#fff;
        width:700px;
        max-width:95%;
        border-radius:10px;
        padding:16px;
        font-family: system-ui;
      ">
        <h3 style="margin:0 0 8px;">Smart Answer</h3>

        <div style="
          display:grid;
          grid-template-columns:repeat(2,1fr);
          gap:12px;
        ">
          ${Object.entries(TAG_CATEGORIES).map(
            ([category, tags]) => `
            <div style="border:1px solid #ddd;border-radius:6px;padding:8px;">
              <div style="font-size:12px;font-weight:600;margin-bottom:6px;">
                ${category}
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                ${Object.keys(tags).map(tag => `
                  <button data-tag="${tag}" style="
                    font-size:11px;
                    padding:3px 8px;
                    border-radius:999px;
                    border:1px solid #ccc;
                    cursor:pointer;
                    background:#f3f3f3;
                  ">
                    ${tag.toUpperCase()}
                  </button>
                `).join("")}
              </div>
            </div>
          `).join("")}
        </div>

        <div style="text-align:right;margin-top:10px;">
          <button id="pe-cancel" style="
            padding:5px 10px;
            border:none;
            background:#dc3545;
            color:#fff;
            border-radius:4px;
            cursor:pointer;
          ">Cancel</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    /* 🔥 ONE-CLICK SEND LOGIC */
    modal.querySelectorAll("button[data-tag]").forEach(btn => {
      btn.onclick = () => {
        const tag = btn.dataset.tag;
        saveTag(tag);

        const finalText = buildEnhancedPrompt(originalText, tag);
        modal.remove();

        const inputBox = getInputBox();
        const sendBtn = getSendButton();

        inputBox.innerText = finalText;
        inputBox.dispatchEvent(new Event("input", { bubbles: true }));

        bypassNextSend = true;
        setTimeout(() => sendBtn.click(), 50);
      };
    });

    modal.querySelector("#pe-cancel").onclick = () => modal.remove();
  }

  /*********************************
   * INTERCEPT SEND
   *********************************/
  function interceptSend() {
    const inputBox = getInputBox();
    const sendBtn = getSendButton();
    if (!inputBox || !sendBtn || sendBtn.dataset.bound) return;

    sendBtn.dataset.bound = "true";

    sendBtn.addEventListener("click", (e) => {
      if (bypassNextSend) {
        bypassNextSend = false;
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const originalText = inputBox.innerText.trim();
      if (!originalText) return;

      showPreviewModal(originalText);
    }, true);
  }

  const observer = new MutationObserver(interceptSend);
  observer.observe(document.body, { childList: true, subtree: true });
})();
