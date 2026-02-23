
import { GoogleGenAI, Type } from "@google/genai";
import { Priority, SmartTaskAnalysis, Task } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeTask = async (taskTitle: string, availableProjects: string[]): Promise<SmartTaskAnalysis> => {
  try {
    const now = new Date().toLocaleString('es-ES');
    const projectsList = availableProjects.join(', ');

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analiza esta tarea: "${taskTitle}". Fecha actual: ${now}. Proyectos disponibles: [${projectsList}]`,
      config: {
        systemInstruction: `Eres un asistente de productividad. Tu tarea es analizar una descripción y devolver un JSON.
        - category: Elige el proyecto que mejor encaje de la lista proporcionada: [${projectsList}]. Si ninguno encaja perfectamente, elige el más cercano o 'General'.
        - priority: 'Baja', 'Media', 'Alta'.
        - reminder: Si el usuario menciona un tiempo, calcula el timestamp en milisegundos. De lo contrario, null.
        Responde exclusivamente con el JSON.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            priority: { 
              type: Type.STRING,
              enum: ['Baja', 'Media', 'Alta']
            },
            reminder: { type: Type.NUMBER, nullable: true }
          },
          required: ["category", "priority"]
        }
      },
    });

    const result = JSON.parse(response.text || '{"category": "General", "priority": "Media"}');
    return {
      category: result.category,
      priority: result.priority as Priority,
      reminder: result.reminder || undefined
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      category: availableProjects[0] || "General",
      priority: Priority.MEDIUM
    };
  }
};

export interface OptimizedDay {
  schedule: {
    timeSlot: string;
    taskId: string;
    reason: string;
    suggestedPriority: Priority;
  }[];
  summary: string;
}

export const optimizeDailyPlan = async (tasks: Task[]): Promise<OptimizedDay> => {
  const pendingTasks = tasks.filter(t => !t.completed);
  const tasksContext = pendingTasks.map(t => ({
    id: t.id,
    title: t.title,
    category: t.category,
    priority: t.priority,
    reminder: t.reminder ? new Date(t.reminder).toLocaleTimeString() : 'No definido'
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Optimiza mi día. Aquí están mis tareas pendientes: ${JSON.stringify(tasksContext)}. 
    Dime en qué orden debo hacerlas hoy para ser más eficiente y si debo cambiar alguna prioridad.`,
    config: {
      systemInstruction: `Eres un coach de productividad experto. 
      Analiza las tareas y organiza un plan diario lógico (Mañana, Tarde, Noche).
      Devuelve un JSON con:
      - schedule: Array de objetos con timeSlot (ej: "09:00 - 10:30"), taskId (ID de la tarea original), reason (por qué ahora), suggestedPriority (ajuste si es necesario).
      - summary: Un breve párrafo motivador y estratégico para el día.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          schedule: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timeSlot: { type: Type.STRING },
                taskId: { type: Type.STRING },
                reason: { type: Type.STRING },
                suggestedPriority: { type: Type.STRING, enum: ['Baja', 'Media', 'Alta'] }
              },
              required: ["timeSlot", "taskId", "reason", "suggestedPriority"]
            }
          },
          summary: { type: Type.STRING }
        },
        required: ["schedule", "summary"]
      }
    }
  });

  return JSON.parse(response.text || '{"schedule": [], "summary": "No se pudo generar el plan."}');
};
