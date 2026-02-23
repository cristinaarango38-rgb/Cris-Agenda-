
import React, { useState } from 'react';
import { Task, Priority } from '../types';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete?: (id: string) => void;
  onUpdate?: (id: string, updates: Partial<Task>) => void;
  availableProjects?: string[];
}

const PriorityBadge: React.FC<{ priority: Priority; muted?: boolean }> = ({ priority, muted }) => {
  const configs = {
    [Priority.LOW]: {
      classes: muted ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-blue-500 text-white border-blue-600 shadow-sm shadow-blue-100',
      icon: (
        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
        </svg>
      )
    },
    [Priority.MEDIUM]: {
      classes: muted ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-amber-500 text-white border-amber-600 shadow-sm shadow-amber-100',
      icon: (
        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
        </svg>
      )
    },
    [Priority.HIGH]: {
      classes: muted ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-rose-600 text-white border-rose-700 shadow-md shadow-rose-200 animate-pulse-subtle',
      icon: (
        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      )
    },
  };

  const config = configs[priority];

  return (
    <span className={`flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider border transition-all ${config.classes}`}>
      {config.icon}
      {priority}
      <style>{`
        @keyframes pulse-subtle {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.85; }
        }
        .animate-pulse-subtle {
          animation: pulse-subtle 2s ease-in-out infinite;
        }
      `}</style>
    </span>
  );
};

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete, onUpdate, availableProjects = [] }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editCategory, setEditCategory] = useState(task.category);
  const [editPriority, setEditPriority] = useState(task.priority);
  const [editReminder, setEditReminder] = useState(task.reminder ? new Date(task.reminder).toISOString().slice(0, 16) : '');

  const handleSave = () => {
    if (onUpdate && editTitle.trim()) {
      onUpdate(task.id, {
        title: editTitle,
        category: editCategory,
        priority: editPriority,
        reminder: editReminder ? new Date(editReminder).getTime() : undefined
      });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditPriority(task.priority);
    setEditReminder(task.reminder ? new Date(task.reminder).toISOString().slice(0, 16) : '');
    setIsEditing(false);
  };

  const formatReminder = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  if (isEditing) {
    return (
      <div className="p-4 bg-indigo-50 border-2 border-indigo-200 rounded-2xl animate-in fade-in zoom-in-95 duration-200 shadow-sm">
        <div className="space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full px-4 py-2.5 bg-white border border-indigo-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner"
            placeholder="¿Qué hay que hacer?"
            autoFocus
          />
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-1">Proyecto</label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-xl text-xs font-bold text-slate-700"
              >
                {availableProjects.length > 0 ? (
                  availableProjects.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))
                ) : (
                  <option value={task.category}>{task.category}</option>
                )}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-1">Prioridad</label>
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-xl text-xs font-bold text-slate-700"
              >
                {Object.values(Priority).map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-1">Recordatorio</label>
            <input
              type="datetime-local"
              value={editReminder}
              onChange={(e) => setEditReminder(e.target.value)}
              className="w-full px-4 py-2 bg-white border border-indigo-200 rounded-xl text-xs font-medium"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={handleCancel} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors">Cancelar</button>
            <button onClick={handleSave} className="px-6 py-2 text-xs font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100">Actualizar</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`group flex items-center justify-between p-4 bg-white border-2 rounded-2xl transition-all duration-300 hover:shadow-xl ${task.completed ? 'border-slate-50 opacity-60' : 'border-slate-100 hover:border-indigo-100'}`}>
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <button
          onClick={() => onToggle(task.id)}
          className={`w-7 h-7 rounded-xl border-2 flex-shrink-0 flex items-center justify-center transition-all duration-300 ${
            task.completed 
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-inner scale-95' 
              : 'border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 hover:rotate-12'
          }`}
        >
          {task.completed ? (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
          ) : (
            <div className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-indigo-400 transition-colors" />
          )}
        </button>
        
        <div className="flex-1 min-w-0">
          <h3 className={`text-sm font-bold leading-tight truncate transition-all ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
            {task.title}
          </h3>
          <div className="flex items-center flex-wrap gap-2 mt-2">
            <span className={`text-[8px] uppercase tracking-[0.15em] font-black px-2 py-0.5 rounded-lg border ${task.completed ? 'bg-slate-50 text-slate-300 border-slate-100' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
              {task.category}
            </span>
            <PriorityBadge priority={task.priority} muted={task.completed} />
            {task.reminder && !task.completed && (
              <div className="flex items-center gap-1 text-[9px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {formatReminder(task.reminder)}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 ml-4">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
          {!task.completed && (
            <button 
              onClick={() => setIsEditing(true)} 
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
              title="Editar"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
            </button>
          )}
          {onDelete && (
            <button 
              onClick={() => onDelete(task.id)} 
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              title="Eliminar"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
