export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  impact?: number; // Momentum impact (e.g., +15% momentum)
}

export interface StarterDoc {
  title: string;
  content: string;
}

export interface StudyPlanItem {
  phase: string;
  description: string;
  duration: number; // in minutes
}

export interface ResearchResource {
  title: string;
  url?: string;
  description?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  deadline: string; // ISO or date string
  priority: 'low' | 'medium' | 'high' | 'critical';
  duration: number; // estimated duration in minutes
  resources?: string[];
  category?: string;
  tags?: string[];
  completed: boolean;
  progress: number; // 0 to 100 (Momentum Score)
  riskScore: number; // 0 to 100 (Predictive Risk Score)
  whyThisRecommendation?: string; // Feature 12: AI Reasoning
  predictionExplanation?: string; // Feature 13: AI Confidence Explanation
  subtasks?: SubTask[];
  starterDocs?: StarterDoc[];
  studyPlan?: StudyPlanItem[];
  researchResources?: ResearchResource[];
  focusTimerDuration?: number; // focus timer in minutes
  createdAt: string;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  startTime: string; // "09:30 AM" or "09:30"
  endTime: string; // "11:00 AM" or "11:00"
  type: 'focus_session' | 'break' | 'buffer' | 'task';
  taskId?: string; // reference to associated task if any
  completed: boolean;
}

export interface Forecast {
  focusScore: number; // e.g. 82%
  stressLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  freeTimeHours: number; // e.g. 4
  mostImportantTask: string; // e.g. "Hackathon Prototype"
  deepWorkSession: string; // e.g. "9:30 AM – 11:00 AM"
  recommendedBreak: string; // e.g. "11:00 AM"
  riskAlertsCount: number; // e.g. 2
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface InsightsData {
  mostProductiveTime: string;
  mostDelayedTaskType: string;
  averageCompletionRate: number; // e.g., 85
  weeklyMomentum: { day: string; score: number }[];
  focusStreak: number; // in days
  deadlineSuccessRate: number; // percentage
  motivationLevel: string; // "Inspired", "Focused", etc.
  personalizedAdvice: string[];
}
