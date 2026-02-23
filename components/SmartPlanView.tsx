
import React from 'react';
import { Task, Priority } from '../types';
import { OptimizedDay } from '../services/geminiService';

interface SmartPlanViewProps {
  plan: OptimizedDay;
  tasks: Task[];
  onApplyPriorities: (updates: { id: string, priority: Priority }[]) => void;
  onClose: () => void;
}

export const SmartPlanView: React.FC<SmartPlanViewProps> = ({ plan, tasks, onApplyPriorities, onClose }) => {
  const getTask = (id: string) => tasks.find(t => t.id === id);

  const handleApply = () => {
    const updates = plan.schedule.map(s => ({
      id: s.taskId,
      priority: s.suggestedPriority as Priority
    }));
    onApplyPriorities(updates);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">Plan Inteligente del Día</h2>
            <p className="text-indigo-100 text-xs mt-1 font-medium opacity-90">Diseñado por SmartTask AI</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl italic text-slate-700 text-sm leading-relaxed relative">
            <span className="absolute -top-3 left-4 bg-white px-2 text-[10px] font-black text-indigo-500 uppercase tracking-widest border border-indigo-100 rounded">Estrategia</span>
            "{plan.summary}"
          </div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-slate-100" />

            <div className="space-y-6">
              {plan.schedule.map((item, idx) => {
                const task = getTask(item.taskId);
                if (!task) return null;

                return (
                  <div key={idx} className="relative pl-10">
                    {/* Timeline Dot */}
                    <div className="absolute left-0 top-1 w-8 h-8 rounded-full bg-white border-4 border-indigo-500 shadow-sm z-10 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    </div>

                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 hover:border-indigo-200 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-tighter bg-indigo-50 px-2 py-0.5 rounded">
                          {item.timeSlot}
                        </span>
                        <div className="flex items-center gap-2">
                           <span className="text-[9px] font-bold text-slate-400 uppercase">Prioridad IA:</span>
                           <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                             item.suggestedPriority === Priority.HIGH ? 'bg-red-100 text-red-600' :
                             item.suggestedPriority === Priority.MEDIUM ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
                           }`}>
                             {item.suggestedPriority}
                           </span>
                        </div>
                      </div>
                      <h4 className="font-bold text-slate-800 text-sm">{task.title}</h4>
                      <p className="text-xs text-slate-500 mt-2 flex items-start gap-1">
                        <svg className="w-3 h-3 mt-0.5 text-indigo-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        {item.reason}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition-colors"
          >
            Solo leer
          </button>
          <button 
            onClick={handleApply}
            className="flex-1 py-3 bg-indigo-600 text-white rounded-2xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all transform hover:-translate-y-0.5"
          >
            Aplicar Prioridades
          </button>
        </div>
      </div>
    </div>
  );
};
