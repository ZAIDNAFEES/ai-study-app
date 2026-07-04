/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload size for scanned image questions/PDFs
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy initializer for Gemini API client
let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("⚠️ GEMINI_API_KEY is not configured or using placeholder. AI features will run in high-fidelity sandbox mode.");
    throw new Error("GEMINI_API_KEY_MISSING");
  }

  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// OpenRouter integration helpers
function isUsingOpenRouter(): boolean {
  const apiKey = process.env.OPENROUTER_API_KEY;
  return !!apiKey && apiKey !== "YOUR_OPENROUTER_API_KEY" && apiKey.startsWith("sk-");
}

async function callOpenRouter(payload: {
  messages: any[];
  responseMimeType?: string;
  responseSchema?: any;
  maxTokens?: number;
}): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY_MISSING");

  const body: any = {
    model: "google/gemini-2.5-flash",
    messages: payload.messages,
    max_tokens: payload.maxTokens || 4000,
  };

  if (payload.responseMimeType === "application/json") {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://ai.studio/build",
      "X-Title": "StudyVerse AI",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

// ----------------- API ROUTES -----------------

// API 1: Health & AI Key Status Checks
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
  const hasOpenRouterKey = isUsingOpenRouter();
  res.json({
    status: "ok",
    aiConfigured: hasKey || hasOpenRouterKey,
    usingOpenRouter: hasOpenRouterKey,
    timestamp: new Date().toISOString(),
  });
});

// API 2: General Tutor & Doubt Solver (AI Teacher)
app.post("/api/ai/chat", async (req, res) => {
  const { messages, language, explainMode } = req.body;
  
  const currentLang = language || "English";
  const mode = explainMode || "standard"; // 'standard' | 'l5' | 'code' | 'maths' | 'hindi' | 'hinglish'

  let systemPrompt = `You are StudyVerse AI Teacher, an elite tutor. You help with standard subjects, math derivations, and software engineering.
Keep answers engaging, highly pedagogical, and formatted in clear Markdown.`;

  if (mode === "l5") {
    systemPrompt += "\nExplain the topic like I am 5 years old. Use intuitive real-world metaphors and simple vocabulary.";
  } else if (mode === "code") {
    systemPrompt += "\nFocus on software engineering, provide clean code blocks, highlight syntax, and explain runtime complexity.";
  } else if (mode === "maths") {
    systemPrompt += "\nProvide step-by-step mathematical proofs or equations. Use LaTeX or clear markdown equation formatting.";
  }

  if (currentLang === "Hindi" || mode === "hindi") {
    systemPrompt += "\nRespond entirely in clear Hindi (Devanagari script).";
  } else if (currentLang === "Hinglish" || mode === "hinglish") {
    systemPrompt += "\nRespond in Hinglish (Hindi written in Roman/English alphabet - e.g. 'Aapka topic yeh hai...').";
  } else {
    systemPrompt += "\nRespond in standard English.";
  }

  try {
    if (isUsingOpenRouter()) {
      const openrouterMessages = [];
      if (systemPrompt) {
        openrouterMessages.push({ role: "system", content: systemPrompt });
      }
      openrouterMessages.push(...messages);
      const text = await callOpenRouter({ messages: openrouterMessages });
      return res.json({ content: text });
    }

    const ai = getGeminiClient();
    
    // Construct contents from conversational history
    // Mapping client message structure to Gemini API content parts
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({ content: response.text });
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    
    // Fallback sandbox simulation if API key is not configured
    if (error.message === "GEMINI_API_KEY_MISSING" || error.message === "OPENROUTER_API_KEY_MISSING") {
      const lastUserMsg = messages[messages.length - 1]?.content || "";
      const fallbackReply = generateSandboxReply(lastUserMsg, currentLang, mode);
      return res.json({ content: fallbackReply });
    }
    
    res.status(500).json({ error: "Failed to generate AI response" });
  }
});

// API 3: MCQ Generator (Timed Quiz Maker)
app.post("/api/ai/generate-mcqs", async (req, res) => {
  const { topic, difficulty, count } = req.body;
  const numQs = Math.min(Math.max(count || 5, 2), 10);
  const diff = difficulty || "Medium";

  try {
    const prompt = `Generate exactly ${numQs} high-quality, multiple-choice questions on the topic: "${topic}".
Difficulty level: ${diff}.
Provide unique options for each question, mark the exact string of the correct answer, and include an educational explanation.`;

    if (isUsingOpenRouter()) {
      const openrouterMessages = [
        {
          role: "user",
          content: `${prompt}\nRespond with a valid JSON array matching this structure: Each question object must have "question" (string), "options" (array of 4 strings), "answer" (string matching one option exactly), and "explanation" (string).`
        }
      ];
      const text = await callOpenRouter({
        messages: openrouterMessages,
        responseMimeType: "application/json",
      });
      const quizData = JSON.parse(text || "[]");
      return res.json(quizData);
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of generated MCQs",
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Four plausible, distinct options",
              },
              answer: { type: Type.STRING, description: "Must match one of the items in the options array exactly" },
              explanation: { type: Type.STRING, description: "Detailed explanation of why this answer is correct" },
            },
            required: ["question", "options", "answer", "explanation"],
          },
        },
      },
    });

    const quizData = JSON.parse(response.text || "[]");
    res.json(quizData);
  } catch (error: any) {
    console.error("MCQ Generation Error:", error);
    if (error.message === "GEMINI_API_KEY_MISSING") {
      const mockQs = generateSandboxMCQs(topic, diff, numQs);
      return res.json(mockQs);
    }
    res.status(500).json({ error: "Failed to generate interactive quiz" });
  }
});

// API 4: Flashcard Generator
app.post("/api/ai/generate-flashcards", async (req, res) => {
  const { topic, count } = req.body;
  const numCards = Math.min(Math.max(count || 5, 2), 10);

  try {
    const prompt = `Generate exactly ${numCards} educational flashcards for study on the topic: "${topic}".
Create concise, memorable summaries on the back. Keep questions punchy on the front.`;

    if (isUsingOpenRouter()) {
      const openrouterMessages = [
        {
          role: "user",
          content: `${prompt}\nRespond with a valid JSON array matching this structure: Each object must have "front" (string) and "back" (string).`
        }
      ];
      const text = await callOpenRouter({
        messages: openrouterMessages,
        responseMimeType: "application/json",
      });
      const cards = JSON.parse(text || "[]");
      return res.json(cards);
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of generated flashcards",
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING, description: "Question, word, or challenge concept" },
              back: { type: Type.STRING, description: "Short explanation, formula, translation or answer" },
            },
            required: ["front", "back"],
          },
        },
      },
    });

    const cards = JSON.parse(response.text || "[]");
    res.json(cards);
  } catch (error: any) {
    console.error("Flashcard Generation Error:", error);
    if (error.message === "GEMINI_API_KEY_MISSING" || error.message === "OPENROUTER_API_KEY_MISSING") {
      const mockCards = generateSandboxFlashcards(topic, numCards);
      return res.json(mockCards);
    }
    res.status(500).json({ error: "Failed to generate flashcards" });
  }
});

// API 5: OCR Document & Handwriting Scanner
app.post("/api/ai/scanner", async (req, res) => {
  const { base64Image, extractOnly } = req.body;
  if (!base64Image) {
    return res.status(400).json({ error: "No image payload provided" });
  }

  try {
    const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");
    const systemInstruction = extractOnly
      ? "Extract all written text and handwritings in this image verbatim. Do not add comments or summaries, just output the clean text."
      : "Extract all text from this image and provide a highly organized study note summary. Identify main headings, vocabulary, formulas, and key points in neat bullet points.";

    if (isUsingOpenRouter()) {
      const openrouterMessages = [
        {
          role: "user",
          content: [
            { type: "text", text: systemInstruction },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${cleanBase64}`
              }
            }
          ]
        }
      ];

      const text = await callOpenRouter({ messages: openrouterMessages });
      return res.json({
        text,
        extractedAt: new Date().toISOString(),
      });
    }

    const ai = getGeminiClient();

    const imagePart = {
      inlineData: {
        mimeType: "image/jpeg",
        data: cleanBase64,
      },
    };

    const textPart = {
      text: systemInstruction,
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
    });

    res.json({
      text: response.text,
      extractedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Scanner OCR Error:", error);
    if (error.message === "GEMINI_API_KEY_MISSING" || error.message === "OPENROUTER_API_KEY_MISSING") {
      return res.json({
        text: `### [SANDBOX SCANNER OCR RESULTS]
We scanned your page! Here is the simulated OCR text extraction:
1. **Introduction to Newton's Second Law**: $F = ma$ where $F$ is Force in Newtons (N), $m$ is mass in kilograms (kg), and $a$ is acceleration in $m/s^2$.
2. **Core Derivation**: Force is directly proportional to rate of change of momentum.
3. **Key Problem**: Solve for force when $m = 12$kg, $a = 9.8m/s^2$.
   - $F = 12 \\times 9.8 = 117.6$ N.
   
*(Provide a real GEMINI_API_KEY or OPENROUTER_API_KEY to test actual visual OCR on handwritings or complex diagrams!)*`,
        extractedAt: new Date().toISOString(),
      });
    }
    res.status(500).json({ error: "OCR extraction failed" });
  }
});

// API 6: PDF / Doc Intelligent Assistant Simulation
app.post("/api/ai/pdf-chat", async (req, res) => {
  const { fileName, fileSize, textContent, query, command } = req.body;
  const docText = textContent || `This document titled "${fileName}" details advanced general mechanics, machine learning paradigms, or student learning methods. It includes concepts like cognitive spaced repetition, active recall, mathematical scaling of neural networks, or deep study cycles.`;

  let prompt = "";
  
  if (command === "summarize") {
    prompt = `Read this document extract and generate a concise executive study summary with important themes and key highlights:\n\n${docText}`;
  } else if (command === "flashcards") {
    prompt = `Generate 5 flashcards (front/back questions) representing the core concepts of this document extract:\n\n${docText}`;
  } else {
    prompt = `Answer the following student question regarding this document. Rely strictly on facts in the text if relevant:\n\nDocument Extract:\n${docText}\n\nStudent Query: ${query}`;
  }

  try {
    if (isUsingOpenRouter()) {
      const openrouterMessages = [{ role: "user", content: prompt }];
      const text = await callOpenRouter({ messages: openrouterMessages });
      return res.json({ content: text });
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ content: response.text });
  } catch (error: any) {
    console.error("PDF Chat Error:", error);
    if (error.message === "GEMINI_API_KEY_MISSING" || error.message === "OPENROUTER_API_KEY_MISSING") {
      // Return high quality simulation
      if (command === "summarize") {
        return res.json({ content: `### 📄 Study Summary: ${fileName}
- **Overview**: This file outlines the primary methodologies of effective active recall, cognitive spacing intervals, and active note-taking logic.
- **Key Takeaways**:
  1. *Retention Curves*: Human memory retention declines exponentially unless reinforced.
  2. *Spaced Repetition*: Best intervals are 1 day, 3 days, 7 days, and 16 days.
  3. *Note Synthesis*: Synthesizing information into your own words yields a 2x retention increase over passive reading.
  
*(Enable real GEMINI_API_KEY or OPENROUTER_API_KEY to test instant, intelligent summary of full custom PDFs!)*` });
      }
      return res.json({ content: `### AI response (Sandbox)
Based on your document **${fileName}**, here is an insightful answer:
Active recall means testing your mind directly. To maximize results with this study material:
- Use the **StudyVerse MCQ tool** for this chapter.
- Set a **Pomodoro study countdown timer** to block distractions.
- Bookmark your previous questions to practice right before exams.` });
    }
    res.status(500).json({ error: "Failed to answer PDF query" });
  }
});

// ----------------- SANDBOX MOCK GENERATORS -----------------

function generateSandboxReply(userMsg: string, lang: string, mode: string): string {
  const lowered = userMsg.toLowerCase();
  let prefix = "";
  if (lang === "Hindi" || mode === "hindi") {
    prefix = `नमस्ते! मैं StudyVerse AI हूँ। (Sandbox Mode) \n\n`;
    if (lowered.includes("math") || lowered.includes("गणित")) {
      return prefix + `**गणित डाउट सॉल्वर (Math doubt solver)**:
अगर आप $x^2 - 5x + 6 = 0$ को हल करना चाहते हैं:
1. समीकरण को गुणनखंडित करें: $(x - 2)(x - 3) = 0$
2. तो $x = 2$ या $x = 3$ होगा।

क्या आप कोई और प्रश्न हल करना चाहते हैं?`;
    }
    return prefix + `आपने पूछा: "${userMsg}"
यह एक बहुत ही महत्वपूर्ण विषय है। इसे बेहतर ढंग से समझने के लिए आप नोट्स बना सकते हैं या MCQ प्रश्न हल कर सकते हैं। 
*(Gemini AI से वास्तविक उत्तर प्राप्त करने के लिए कृपया Secrets में GEMINI_API_KEY जोड़ें!)*`;
  }

  if (lang === "Hinglish" || mode === "hinglish") {
    prefix = `Hey there! Main StudyVerse AI Teacher hoon (Sandbox Mode). \n\n`;
    if (lowered.includes("code") || lowered.includes("program")) {
      return prefix + `Aapka code doubt solve karte hain. 
JavaScript mein array filter karne ka simple tareeqa:
\`\`\`javascript
const numbers = [1, 2, 3, 4, 5];
const evenNumbers = numbers.filter(num => num % 2 === 0);
console.log(evenNumbers); // [2, 4]
\`\`\`
Aap features explore kariye, and real API key configure karne par automatic code optimizations bhi milengi!`;
    }
    return prefix + `Aapne pucha: "${userMsg}". 
Yeh sach mein ek outstanding topic hai! Aap isse related flashcards banakar visual dynamic practice kar sakte hain.`;
  }

  // English fallback
  prefix = `### StudyVerse AI Assistant 🎓 (Sandbox Mode)\n\n`;
  if (lowered.includes("math") || lowered.includes("solve") || lowered.includes("calc")) {
    return prefix + `#### 🔢 Step-by-Step Mathematical Explanation
Let's explain the derivation of **Newton's Law of Gravitation**:
$$F = G \\frac{m_1 m_2}{r^2}$$
1. **Variables**: $F$ is gravitational force, $G$ is gravitational constant, $m_1, m_2$ are masses, $r$ is distance between their centers.
2. **Inverse Square**: Doubling the distance $r$ reduces the attractive force to $\\frac{1}{4}$ of its initial value.
3. **Application**: Essential for predicting orbits of satellites and planets.`;
  }
  
  if (lowered.includes("code") || lowered.includes("explain") || lowered.includes("js") || lowered.includes("python")) {
    return prefix + `#### 💻 Software Engineering Insights
Here's how to implement a **Binary Search Algorithm** in TypeScript:
\`\`\`typescript
function binarySearch(arr: number[], target: number): number {
  let left = 0;
  let right = arr.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1; // Target not found
}
\`\`\`
- **Time Complexity**: $O(\\log n)$
- **Space Complexity**: $O(1)$`;
  }

  return prefix + `Thank you for asking about **"${userMsg}"**. 
To help you master this concept, I suggest:
1. Converting this topic into a **Spaced Repetition Flashcard**.
2. Setting a **25-minute Pomodoro session** in Exam Mode to build focus.
3. Synthesizing this into your personal study notebooks.

*Tip: Please provide a valid \`GEMINI_API_KEY\` in the secrets drawer to activate real-time Gemini AI queries instantly!*`;
}

function generateSandboxMCQs(topic: string, diff: string, count: number): any[] {
  const pool = [
    {
      question: `What is the primary function of a mitochondria in eukaryotic cells?`,
      options: ["Synthesize lipid bilayers", "Generate Adenosine Triphosphate (ATP)", "Translate messenger RNA", "Facilitate cell division"],
      answer: "Generate Adenosine Triphosphate (ATP)",
      explanation: "Mitochondria are known as the powerhouses of the cell because they produce energy through aerobic cellular respiration.",
    },
    {
      question: `Which of the following sorting algorithms offers an O(n log n) worst-case time complexity?`,
      options: ["Bubble Sort", "Insertion Sort", "Merge Sort", "Quick Sort"],
      answer: "Merge Sort",
      explanation: "Merge Sort uses a divide-and-conquer approach that consistently operates in O(n log n) time regardless of input state, unlike Quick Sort which can degrade to O(n^2).",
    },
    {
      question: `In coordinate geometry, what is the slope of a line perpendicular to a line with slope 'm' (where m != 0)?`,
      options: ["m", "-m", "1/m", "-1/m"],
      answer: "-1/m",
      explanation: "Perpendicular lines have slopes that are negative reciprocals of each other, meaning their product is -1.",
    },
    {
      question: `Which organic compound is famously considered the primary source of cellular respiration?`,
      options: ["Glucose", "Sucrose", "Cellulose", "Fructose"],
      answer: "Glucose",
      explanation: "Glucose is metabolized during glycolysis and oxidative phosphorylation to produce energy inside cells.",
    },
    {
      question: `Under the Indian Constitution, which article guarantees the Right to Education as a Fundamental Right?`,
      options: ["Article 19", "Article 21A", "Article 32", "Article 45"],
      answer: "Article 21A",
      explanation: "Article 21A states that the State shall provide free and compulsory education to all children of the age of six to fourteen years.",
    },
  ];

  const results = [];
  for (let i = 0; i < count; i++) {
    const original = pool[i % pool.length];
    results.push({
      question: `[${topic}] - ${original.question} (${diff} diff)`,
      options: original.options,
      answer: original.answer,
      explanation: original.explanation,
    });
  }
  return results;
}

function generateSandboxFlashcards(topic: string, count: number): any[] {
  const questions = [
    { front: "What is the formulation for Newton's 2nd Law?", back: "F = ma (Force = mass x acceleration)" },
    { front: "Define 'Active Recall'", back: "Testing your brain on concepts directly from memory, rather than passively reading notes." },
    { front: "What is Spaced Repetition?", back: "Reviewing concepts at increasingly larger intervals (e.g., 1, 3, 7 days) to combat the forgetting curve." },
    { front: "What is the formula for Euler's Identity?", back: "e^(i * pi) + 1 = 0" },
    { front: "What does HTML stand for?", back: "HyperText Markup Language" },
  ];

  const results = [];
  for (let i = 0; i < count; i++) {
    const original = questions[i % questions.length];
    results.push({
      front: `[${topic}] ${original.front}`,
      back: original.back,
    });
  }
  return results;
}

// ----------------- VITE AND ASSETS ROUTING -----------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Configure Vite dev server middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    app.use(vite.middlewares);
  } else {
    // Serve production static assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 StudyVerse AI server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
