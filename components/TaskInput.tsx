
import React, { useState } from 'react';
import { analyzeTask } from '../services/geminiService';
import { Task, Priority } from '../types';

interface TaskInputProps {
  onAddTask: (task: Omit<Task, 'id' | 'completed' | 'createdAt'>) => void;
  availableProjects: string[];
}

export const TaskInput: React.FC<TaskInputProps> = ({ onAddTask, availableProjects }) => {
  const [title, setTitle] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isAnalyzing) return;

    setIsAnalyzing(true);
    try {
      const analysis = await analyzeTask(title, availableProjects);
      
      onAddTask({
        title,
        category: analysis.category,
        priority: analysis.priority,
        reminder: analysis.reminder
      });
      
      setTitle('');
    } catch (error) {
      console.error("Error al procesar tarea:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full mb-6">
      <div className={`relative transition-all duration-500 ${isAnalyzing ? 'scale-[0.98]' : ''}`}>
        <div className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${isAnalyzing ? 'bg-indigo-500/5 opacity-100' : 'opacity-0'}`} />
        
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={isAnalyzing ? "Analizando intención..." : "Ej: 'Comprar café el lunes a las 9am'"}
          className={`w-full pl-6 pr-32 py-5 bg-white border-2 rounded-2xl focus:outline-none transition-all text-sm font-medium ${
            isAnalyzing 
              ? 'border-indigo-300 text-slate-400 cursor-wait' 
              : 'border-slate-100 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 text-slate-700'
          }`}
          disabled={isAnalyzing}
        />

        <button
          type="submit"
          disabled={isAnalyzing || !title.trim()}
          className={`absolute right-2 top-2 bottom-2 px-6 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all overflow-hidden flex items-center justify-center min-w-[100px] ${
            isAnalyzing 
              ? 'bg-indigo-500 text-white shadow-none' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'
          }`}
        >
          {isAnalyzing ? (
            <div className="flex items-center gap-2">
              <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="animate-pulse">Análisis</span>
            </div>
          ) : (
            <span>Añadir</span>
          )}
        </button>

        {/* Efecto de escaneo de IA */}
        {isAnalyzing && (
          <div className="absolute bottom-0 left-0 h-1 bg-indigo-500 rounded-full animate-scan-width shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
        )}
      </div>

      <style>{`
        @keyframes scan-width {
          0% { width: 0%; left: 0; }
          50% { width: 100%; left: 0; }
          100% { width: 0%; left: 100%; }
        }
        .animate-scan-width {
          animation: scan-width 2s ease-in-out infinite;
        }
      `}</style>
    </form>
  );
};
