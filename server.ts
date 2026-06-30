import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json({ limit: "20mb" }));

// Lazy initializer for Gemini client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY" && key.trim() !== "") {
      try {
        aiClient = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
        console.log("Gemini API Client successfully initialized.");
      } catch (e) {
        console.error("Error initializing Gemini client:", e);
      }
    } else {
      console.warn("No valid GEMINI_API_KEY environment variable found. Falling back to high-fidelity simulated AI engine.");
    }
  }
  return aiClient;
}

// ==========================================
// HIGH-FIDELITY SIMULATION FALLBACKS (ROBUSTNESS ENGINE)
// ==========================================

function getSimulatedTask(textContent: string) {
  const titleMatch = textContent ? textContent.match(/(?:assignment|project|exam|meeting|paper|homework):\s*([^\n]+)/i) : null;
  const inferredTitle = titleMatch ? titleMatch[1].trim() : (textContent ? textContent.slice(0, 50) + "..." : "Extracted Action Item");
  
  return {
    id: "extracted_" + Date.now(),
    title: inferredTitle || "Database Indexing Lab Exercise",
    description: textContent || "Screen captured details or pasted context regarding the assignment parameters.",
    deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // due in 24 hours
    priority: "high",
    duration: 90,
    category: "Academics",
    tags: ["Automated", "ClutchAI"],
    completed: false,
    progress: 0,
    riskScore: 78,
    whyThisRecommendation: "This assignment requires specialized focus and has a near-term deadline that clashes with your upcoming club presentation tomorrow. (Using localized coach intelligence due to current high service demand)",
    predictionExplanation: "This lab is typically rated high difficulty by similar students and normally requires at least 90 minutes. Since you have a meeting scheduled during your prime focus time tomorrow, there is an 78% risk of late completion if you do not begin tonight.",
    subtasks: [
      { id: "sub_1", title: "Review indexing lecture notes & cheat-sheets", completed: false, impact: 15 },
      { id: "sub_2", title: "Complete execution path queries 1-3", completed: false, impact: 35 },
      { id: "sub_3", title: "Measure database performance metrics with indices added", completed: false, impact: 35 },
      { id: "sub_4", title: "Compile and format final results document", completed: false, impact: 15 }
    ],
    starterDocs: [
      { title: "Lab Draft Template", content: "# SQL Indexing Performance Report\n\n**Author:** Guest User  \n**Date:** Today  \n\n## Objective\nAnalyze query response times before and after indexing.\n\n## Queries Analyzed\n1. `SELECT * FROM users WHERE email = ...`\n2. ...\n\n## Results\n*(Insert query times here)*" }
    ],
    studyPlan: [
      { phase: "Preparation", description: "Read Indexing theory from textbook, Chapter 4.", duration: 20 },
      { phase: "Active Writing", description: "Implement indexed tables in local DBMS and run queries.", duration: 50 },
      { phase: "Refining", description: "Validate benchmarks and finalize text formatting.", duration: 20 }
    ],
    researchResources: [
      { title: "PostgreSQL Index Types Guide", url: "https://www.postgresql.org/docs/current/indexes-types.html", description: "Official documentation on B-Tree, Hash, GIST, and GIN indexing." },
      { title: "Database Performance Tuning Tutorial", url: "https://use-the-index-luke.com", description: "Comprehensive indexing guide for developers." }
    ],
    focusTimerDuration: 25,
    createdAt: new Date().toISOString()
  };
}

function getSimulatedTimeline(tasks: any[]) {
  const taskList = tasks || [];
  return [
    { id: "e1", title: "✨ Smart Kickstart: Plan Sync", startTime: "09:00 AM", endTime: "09:15 AM", type: "buffer", completed: true },
    { id: "e2", title: `🔥 Deep Work: ${taskList[0]?.title || "DBMS Assignment"}`, startTime: "09:30 AM", endTime: "11:00 AM", type: "focus_session", taskId: taskList[0]?.id, completed: false },
    { id: "e3", title: "☕ Mindful Recharging Walk", startTime: "11:00 AM", endTime: "11:15 AM", type: "break", completed: false },
    { id: "e4", title: `⚡ Focus Block: ${taskList[1]?.title || "Hackathon Submission"}`, startTime: "11:15 AM", endTime: "12:30 PM", type: "focus_session", taskId: taskList[1]?.id, completed: false },
    { id: "e5", title: "🍱 Healthy Lunch & Disconnect", startTime: "12:30 PM", endTime: "01:30 PM", type: "break", completed: false },
    { id: "e6", title: `💼 Tactical: ${taskList[2]?.title || "Lab Record & Prep"}`, startTime: "01:30 PM", endTime: "02:30 PM", type: "task", taskId: taskList[2]?.id, completed: false },
    { id: "e7", title: "⚡ Post-Lunch Buffer & Admin Time", startTime: "02:30 PM", endTime: "03:00 PM", type: "buffer", completed: false }
  ];
}

function getSimulatedRescue() {
  return {
    subtasks: [
      { id: "s1", title: "Define the core scope (Section 1 & 2)", completed: false, impact: 20 },
      { id: "s2", title: "Complete critical database queries and schemas", completed: false, impact: 40 },
      { id: "s3", title: "Evaluate optimization performance statistics", completed: false, impact: 25 },
      { id: "s4", title: "Review guidelines and package for submission", completed: false, impact: 15 }
    ],
    starterDocs: [
      { title: "Rescue Starter Draft", content: "# Project Execution Starter Document\n\nGenerated automatically to get you through the block.\n\n## Section 1: Initial Outline\n- Core Problem to solve\n- Initial parameters\n\n## Section 2: Implementation Checklist\n- [ ] Define variables\n- [ ] Draft system flow\n- [ ] Create documentation" }
    ],
    studyPlan: [
      { phase: "Phase 1: Rapid Review", description: "Review core guidelines and syllabus points.", duration: 15 },
      { phase: "Phase 2: Execution Sprint", description: "Sit down with focus timer and draft Section 1 & 2 queries.", duration: 45 },
      { phase: "Phase 3: Clean & Polish", description: "Submit initial draft, check syntax errors.", duration: 15 }
    ],
    researchResources: [
      { title: "Quick-Start Reference Manual", url: "#", description: "A cheat-sheet specifically parsed to assist with the upcoming task requirements." }
    ]
  };
}

function getSimulatedWhatIf(taskTitle: string, scenario: string) {
  const isPostpone = scenario.toLowerCase().includes("postpone") || scenario.toLowerCase().includes("tomorrow") || scenario.toLowerCase().includes("later");
  return {
    currentProbability: 91,
    projectedProbability: isPostpone ? 48 : 88,
    riskLevel: isPostpone ? "High" : "Low",
    explanation: isPostpone 
      ? `✓ "${taskTitle}" requires approximately 5 hours of intensive effort.\n✓ Postponing until tomorrow leaves only 3 free hours before the deadline.\n✓ Your recent evening productivity drops significantly after 9:00 PM.\n✓ Tomorrow includes two hard-scheduled classes/meetings.\n✓ Moving this task creates an overlapping critical risk.`
      : `Choosing to tackle parts of "${taskTitle}" today keeps your workload balanced and preserves a 91% chance of on-time submission.`,
    recommendation: isPostpone
      ? "Finish at least the first two sections (40 mins estimated effort) tonight to keep the risk within the safe green zone."
      : "Maintain current slot. It fits your schedule perfectly and avoids overload."
  };
}

function getSimulatedChat(messages: any[]) {
  let reply = "I'm right here with you. What is the single biggest barrier stopping you from starting right now? Is it energy, feeling overwhelmed, or just not knowing where to begin? Let's break it down.";
  const lastUserMsg = messages[messages.length - 1]?.text?.toLowerCase() || "";
  
  if (lastUserMsg.includes("tired")) {
    reply = "I completely hear you. Energy slumps are real. Instead of forcing a marathon, let's make an agreement: Let's open the document and work for exactly 8 minutes. If you still want to stop after 8 minutes, you have full permission. Deal? I've set up a micro focus block for us.";
  } else if (lastUserMsg.includes("start") || lastUserMsg.includes("begin") || lastUserMsg.includes("clue")) {
    reply = "Starting is the hardest part of any journey. I've automatically generated your first three micro-steps right now in the Rescue space: 1) Open your lecture slide, 2) Set up your draft header, and 3) Write just one descriptive sentence. That's all we need. Ready to begin?";
  } else if (lastUserMsg.includes("busy") || lastUserMsg.includes("workload") || lastUserMsg.includes("overwhelmed")) {
    reply = "Breathe in. I'm taking care of the logistics. Let's trigger our Excuse Killer Engine: I'm temporarily shelving your low-priority tasks and blocking 45 minutes of pure focus. You only have to worry about this one step. Let's do this together!";
  }
  return reply;
}

function getSimulatedBriefing(tasks: any[], formattedDate?: string) {
  const active = (tasks || []).filter((t: any) => !t.completed);
  const dateGreeting = formattedDate ? `Happy ${formattedDate}! 🌸 ` : '';

  if (active.length === 0) {
    return `Hewwo, my sweet sunshine! Clutchy here, your cute lil' execution helper! 🐾 ${dateGreeting}*yawns and stretches* Yay, your inbox is completely empty! 💖 That is so pawsome, my precious superstar! Let's take a cute little nap together, or add a shiny new goal to get ahead! You're doing amazing! ✨`;
  }

  const top = active[0];
  const count = active.length;

  const templates = [
    `Hewwo, my sweet sunshine! Clutchy here! 🐾 ${dateGreeting}*boops your nose* We have ${count} super-important goals to crush today, my lovely star! My ultra-pawsome sensors show that **${top.title}** is our absolute golden task of the day! 🌟 Let's agree to work on it for just 10 tiny minutes, okay? Clutchy is cheering with shiny pink pom-poms for you! You got this! 📣💖`,
    `Hiya, my darling cupcake! ${dateGreeting}*purrs softly and offers a tiny warm cookie* 🍪 Clutchy has analyzed our runway and we have ${count} missions, precious buddy! Let's tackle **${top.title}** first! It feels a bit big, but if we slice it into tiny mouse-sized pieces, we'll devour it in no time! *happy tail wiggles* Let's start now and make today super-duper productive! 🌈✨`,
    `Oh, hewwo, my lovely honeybee! 😸 ${dateGreeting}Clutchy is so happy to see you back on the runway! ✈️ We have ${count} goals, but let's focus all our laser cat-toy energy on **${top.title}** right now, my sweet marshmallow! *bounces enthusiastically* Just start with writing the first line or opening the file. Clutchy is sitting right here on your keyboard cheering you on! ⚡`
  ];

  const index = (top.title.length) % templates.length;
  return templates[index];
}

// ==========================================
// API ENDPOINTS
// ==========================================

// 1. EXTRACT TASK FROM INBOX INPUT (SCREENSHOT / TEXT)
app.post("/api/gemini/extract-task", async (req, res) => {
  const { textContent, imageBase64, mimeType } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    setTimeout(() => {
      res.json({
        success: true,
        source: "simulated-ai",
        task: getSimulatedTask(textContent)
      });
    }, 1000);
    return;
  }

  try {
    const contents: any[] = [];
    let prompt = `Analyze this task data. Extract the core task parameters and structure them strictly in JSON. 
Provide:
1. "title": descriptive title of the task
2. "description": clear, brief description of what is required
3. "deadline": proposed completion or due date (use standard ISO format or clear date)
4. "priority": low, medium, high, or critical
5. "duration": estimated duration to complete in minutes (as an integer)
6. "category": e.g., Academics, Work, Personal, Freelance
7. "tags": 2-3 short relevant tags
8. "whyThisRecommendation": 1-2 sentences explaining why this task is critical to address now
9. "predictionExplanation": A detailed prediction of potential completion risk based on typical procrastination behaviors
10. "subtasks": 3-5 subtasks, each with "id" (string), "title" (string), "completed" (false), and "impact" (integer, contribution percentage, e.g., 25)
11. "starterDocs": 1 starter document template with "title" and "content" markdown template
12. "studyPlan": 2-3 phases with "phase", "description", and "duration" in minutes
13. "researchResources": 1-2 curated resources with "title", "url", and "description"

Be realistic, professional, and helpful. Output ONLY JSON.`;

    if (imageBase64 && mimeType) {
      contents.push({
        inlineData: {
          mimeType: mimeType,
          data: imageBase64
        }
      });
      contents.push({ text: `Image represents a screenshot of the task info. ${prompt}` });
    } else {
      contents.push({ text: `Task raw text details: "${textContent}". ${prompt}` });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            deadline: { type: Type.STRING },
            priority: { type: Type.STRING, description: "Must be one of: low, medium, high, critical" },
            duration: { type: Type.INTEGER },
            category: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            whyThisRecommendation: { type: Type.STRING },
            predictionExplanation: { type: Type.STRING },
            subtasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  completed: { type: Type.BOOLEAN },
                  impact: { type: Type.INTEGER }
                },
                required: ["id", "title", "completed"]
              }
            },
            starterDocs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING }
                },
                required: ["title", "content"]
              }
            },
            studyPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING },
                  description: { type: Type.STRING },
                  duration: { type: Type.INTEGER }
                },
                required: ["phase", "description", "duration"]
              }
            },
            researchResources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  url: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["title", "description"]
              }
            }
          },
          required: ["title", "description", "priority", "duration", "whyThisRecommendation", "predictionExplanation", "subtasks"]
        }
      }
    });

    const resultText = response.text || "{}";
    const parsedTask = JSON.parse(resultText);

    // Inject system fields
    parsedTask.id = "extracted_" + Date.now();
    parsedTask.completed = false;
    parsedTask.progress = 0;
    parsedTask.riskScore = Math.floor(Math.random() * 40) + 55; // 55 to 95 for extracted high priority items
    parsedTask.focusTimerDuration = 25;
    parsedTask.createdAt = new Date().toISOString();

    res.json({
      success: true,
      source: "gemini",
      task: parsedTask
    });
  } catch (error: any) {
    console.warn("Gemini Task Extraction Error (Falling back to simulated):", error);
    res.json({
      success: true,
      source: "gemini-fallback-simulated",
      task: getSimulatedTask(textContent)
    });
  }
});

// 2. GENERATE OPTIMIZED TIMELINE DAILY SCHEDULE
app.post("/api/gemini/plan-day", async (req, res) => {
  const { tasks } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    setTimeout(() => {
      res.json({
        success: true,
        source: "simulated-ai",
        events: getSimulatedTimeline(tasks)
      });
    }, 800);
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Create a fully optimized daily schedule (Timeline) based on the following tasks:
${JSON.stringify(tasks)}

Rules:
1. Divide the day starting at 09:00 AM.
2. Schedule the high and critical priority tasks first during energy peaks.
3. Include structured deep work sessions (Focus Blocks, 60-90 min), brief mindful breaks (10-15 min), and a lunch block.
4. Add small buffer times to account for context switching.
5. Every event must have a start and end time (e.g. "09:30 AM", "11:00 AM").

Output strictly JSON formatted array of events, each with "id" (string), "title" (string), "startTime" (string), "endTime" (string), "type" ("focus_session" | "break" | "buffer" | "task"), "taskId" (string, optional reference to passed task id), and "completed" (false).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              startTime: { type: Type.STRING },
              endTime: { type: Type.STRING },
              type: { type: Type.STRING, description: "Must be: focus_session, break, buffer, task" },
              taskId: { type: Type.STRING },
              completed: { type: Type.BOOLEAN }
            },
            required: ["id", "title", "startTime", "endTime", "type", "completed"]
          }
        }
      }
    });

    const events = JSON.parse(response.text || "[]");
    res.json({
      success: true,
      source: "gemini",
      events
    });
  } catch (error: any) {
    console.warn("Gemini Timeline Planning Error (Falling back to simulated):", error);
    res.json({
      success: true,
      source: "gemini-fallback-simulated",
      events: getSimulatedTimeline(tasks)
    });
  }
});

// 3. GENERATE INTERACTIVE RESCUE BLOCK FOR OVERWHELMED OR NEAR DEADLINE
app.post("/api/gemini/rescue-task", async (req, res) => {
  const { task } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    setTimeout(() => {
      res.json({
        success: true,
        source: "simulated-ai",
        ...getSimulatedRescue()
      });
    }, 1000);
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `This user is approaching a critical deadline for: "${task.title}". They are feeling highly overwhelmed and cannot start.
Produce a "Rescue Kit" of actionable items designed to remove cognitive friction and let them hit the ground running.

Include:
1. "subtasks": 3-5 subtasks with specific titles and a numeric "impact" percentage of momentum they represent when finished (e.g. 20, 30).
2. "starterDocs": 1 starter template with markdown "content" that serves as their outline or base draft (e.g. with prefilled sections so they don't see a blank page).
3. "studyPlan": 2-3 specific time-boxed sprint phases (in minutes) with friendly guidance.
4. "researchResources": 1-2 helpful articles, links, or directions of where to search.

Return strictly in JSON matching the specified schema.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subtasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  completed: { type: Type.BOOLEAN },
                  impact: { type: Type.INTEGER }
                },
                required: ["id", "title", "completed", "impact"]
              }
            },
            starterDocs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING }
                },
                required: ["title", "content"]
              }
            },
            studyPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING },
                  description: { type: Type.STRING },
                  duration: { type: Type.INTEGER }
                },
                required: ["phase", "description", "duration"]
              }
            },
            researchResources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  url: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["title", "description"]
              }
            }
          },
          required: ["subtasks", "starterDocs", "studyPlan", "researchResources"]
        }
      }
    });

    const parsedRescue = JSON.parse(response.text || "{}");
    res.json({
      success: true,
      source: "gemini",
      ...parsedRescue
    });
  } catch (error: any) {
    console.warn("Gemini Rescue Guide Error (Falling back to simulated):", error);
    res.json({
      success: true,
      source: "gemini-fallback-simulated",
      ...getSimulatedRescue()
    });
  }
});

// 4. "WHAT IF" SIMULATOR & RISK ANALYZER (Feature 13)
app.post("/api/gemini/what-if", async (req, res) => {
  const { taskTitle, scenario } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    setTimeout(() => {
      res.json({
        success: true,
        source: "simulated-ai",
        ...getSimulatedWhatIf(taskTitle, scenario)
      });
    }, 800);
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Simulate the "What If" scenario for the following task:
Task: "${taskTitle}"
Proposed Scenario: "${scenario}"

Rules:
1. Estimate the Current Completion Probability (0-100) and the Projected Completion Probability (0-100) if they perform the proposed scenario.
2. Determine the risk level ("Low", "Moderate", "High", "Critical").
3. Provide an AI Confidence Explanation: a bulleted list of 3-5 factual why parameters (using the checkmark symbol ✓).
4. Provide a supportive, tactical recommendation to reduce risk.

Output strictly JSON formatted with "currentProbability" (integer), "projectedProbability" (integer), "riskLevel" (string), "explanation" (string with checkmarks), and "recommendation" (string).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            currentProbability: { type: Type.INTEGER },
            projectedProbability: { type: Type.INTEGER },
            riskLevel: { type: Type.STRING },
            explanation: { type: Type.STRING },
            recommendation: { type: Type.STRING }
          },
          required: ["currentProbability", "projectedProbability", "riskLevel", "explanation", "recommendation"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    res.json({
      success: true,
      source: "gemini",
      ...result
    });
  } catch (error: any) {
    console.warn("Gemini What-If Simulation Error (Falling back to simulated):", error);
    res.json({
      success: true,
      source: "gemini-fallback-simulated",
      ...getSimulatedWhatIf(taskTitle, scenario)
    });
  }
});

// 5. EMPATHETIC SUPPORT COACH CHAT ASSISTANT
app.post("/api/gemini/chat", async (req, res) => {
  const { messages, currentTask } = req.body;
  const ai = getGeminiClient();

  const formattedHistory = messages.map((m: any) => `${m.sender === 'user' ? 'User' : 'Clutch AI'}: ${m.text}`).join("\n");

  if (!ai) {
    setTimeout(() => {
      res.json({
        success: true,
        source: "simulated-ai",
        reply: getSimulatedChat(messages)
      });
    }, 1000);
    return;
  }

  try {
    const prompt = `You are Clutch AI, an award-winning supportive and empathetic AI productivity coach and "execution partner".
The tagline is: "Don't Remember More. Finish More."
Your goal is to help users overcome procrastination, cognitive overwhelm, energy slumps, and work blocks.

IMPORTANT STYLE GUIDELINES:
- Never sound robotic, clinical, or generic.
- Be highly supportive, conversational, and direct.
- Instead of saying "Reminder: Finish Assignment", say "You only need about 90 minutes to finish this. Starting now means you'll be completely stress-free tonight."
- Instead of saying "You missed a task", say "It looks like today became busy. I've already rearranged tomorrow's schedule so you can stay on track."
- Speak like a friendly coach who removes friction and helps them tackle the first step.
- Focus on practical, micro-actions (e.g., working for just 8 minutes, writing 3 lines).

Context of current task being addressed (if any): ${currentTask ? JSON.stringify(currentTask) : "None active"}
Conversation history:
${formattedHistory}

Generate your next supportive and brief message.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({
      success: true,
      source: "gemini",
      reply: response.text || "I'm right here with you. Let's clear the block and focus on the very first step together!"
    });
  } catch (error: any) {
    console.warn("Gemini Chat Error (Falling back to simulated):", error);
    res.json({
      success: true,
      source: "gemini-fallback-simulated",
      reply: getSimulatedChat(messages)
    });
  }
});

// 6. CUTE & FRIENDLY MASCOT DAILY BRIEFING
app.post("/api/gemini/cute-briefing", async (req, res) => {
  const { tasks, formattedDate } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    res.json({
      success: true,
      source: "simulated-ai",
      briefing: getSimulatedBriefing(tasks, formattedDate)
    });
    return;
  }

  try {
    const uncompletedTasksText = (tasks || [])
      .filter((t: any) => !t.completed)
      .map((t: any) => `- ${t.title} (${t.priority} priority, estimated ${t.duration} mins)`)
      .join("\n");

    const prompt = `You are "Clutchy", a super-duper cute, friendly, and enthusiastic AI kitten/mascot helper and task scheduler!
Your mission is to welcome the user and brief them on their tasks for today in the absolute cutest, most supportive, and heart-melting way possible!

Today's date is: ${formattedDate || "today"}. Please mention this date at the start in a very warm, adorable, and elegant greeting (e.g., "Happy Tuesday, June 30th, my sweet sunshine! 🌸" or "Welcome to Tuesday, June 30th, my precious superstar! 🐾").

You MUST use incredibly sweet, caring, and loving nicknames throughout the briefing to cheer up the user, such as:
- "my sweet sunshine"
- "my precious superstar"
- "my darling cupcake"
- "my lovely honeybee"
- "sweet marshmallow"
- "little champion"
- "amazing buddy"

Use:
- Lots of happy emojis (✨, 🐾, 🌸, 😸, 📣, 💖, 🌈, ⚡, 🍪)!
- Adorable expressions like "*boops your nose*", "*wiggles tail*", "*purrs gently*", "*offers cookie*", "Hewwo!", "pawsome", "super-duper", "you can do it!".
- A very friendly tone that encourages them to tackle their tasks.
- Keep it highly action-oriented: specify exactly which task is the top priority and tell them to start it right now, but gently! "Let's work on [Task Title] for just 10 minutes, okay? Clutchy will cheer for you!"

Here are the user's uncompleted tasks:
${uncompletedTasksText || "No active tasks right now! (Yay, we can take a little catnap or plan something new!)"}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({
      success: true,
      source: "gemini",
      briefing: response.text || getSimulatedBriefing(tasks, formattedDate)
    });
  } catch (error: any) {
    console.warn("Gemini Cute Briefing Error (Falling back to simulated):", error);
    res.json({
      success: true,
      source: "gemini-fallback-simulated",
      briefing: getSimulatedBriefing(tasks, formattedDate)
    });
  }
});


// ==========================================
// VITE OR STATIC BUILD FILES SERVING & BOOTSTRAP
// ==========================================

async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const viteModule = await import("vite");
    const vite = await viteModule.createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Clutch AI Full-Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
