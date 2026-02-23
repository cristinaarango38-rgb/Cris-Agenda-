
import React, { useState, useEffect, useMemo } from 'react';
import { TaskInput } from './components/TaskInput';
import { TaskItem } from './components/TaskItem';
import { VoiceAssistant } from './components/VoiceAssistant';
import { CalendarView } from './components/CalendarView';
import { ProjectDashboard } from './components/ProjectDashboard';
import { SmartPlanView } from './components/SmartPlanView';
import { SyncManager } from './components/SyncManager';
import { Task, Priority } from './types';
import { requestNotificationPermission, showNotification } from './services/notificationService';
import { optimizeDailyPlan, OptimizedDay } from './services/geminiService';

type Tab = 'pending' | 'dashboard' | 'sync' | 'calendar' | 'completed';
type SortOption = 'date' | 'priority';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('smart-tasks');
    return saved ? JSON.parse(saved) : [];
  });

  const [projects, setProjects] = useState<string[]>(() => {
    const saved = localStorage.getItem('smart-projects');
    return saved ? JSON.parse(saved) : ['Casa', 'Trabajo', 'Familia', 'Personal'];
  });

  const [activeTab, setActiveTab] = useState<Tab>('pending');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [isSyncing, setIsSyncing] = useState(false);
  const [smartPlan, setSmartPlan] = useState<OptimizedDay | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    localStorage.setItem('smart-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('smart-projects', JSON.stringify(projects));
  }, [projects]);

  const addTask = (taskData: Omit<Task, 'id' | 'completed' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: Date.now(),
      syncStatus: 'pending'
    };
    setTasks(prev => [newTask, ...prev]);
    setActiveTab('pending');
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    await new Promise(r => setTimeout(r, 1500));
    setTasks(prev => prev.map(t => ({ ...t, syncStatus: 'synced' as const, lastSynced: Date.now() })));
    setIsSyncing(false);
    alert("Sincronización de asistente completada.");
  };

  const handleOptimize = async () => {
    if (tasks.filter(t => !t.completed).length === 0) {
      alert("Cuéntale al asistente tus tareas primero.");
      return;
    }
    setIsOptimizing(true);
    try {
      const plan = await optimizeDailyPlan(tasks);
      setSmartPlan(plan);
    } catch (e) {
      alert("Error en el análisis de estrategia.");
    } finally {
      setIsOptimizing(false);
    }
  };

  const toggleTask = (id: string) => setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed, syncStatus: 'pending' } : t));
  const updateTask = (id: string, updates: Partial<Task>) => setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates, syncStatus: 'pending' } : t));
  const deleteTask = (id: string) => window.confirm('¿Eliminar?') && setTasks(prev => prev.filter(t => t.id !== id));
  const applySmartPriorities = (updates: { id: string, priority: Priority }[]) => {
    setTasks(prev => prev.map(t => {
      const up = updates.find(u => u.id === t.id);
      return up ? { ...t, priority: up.priority, syncStatus: 'pending' } : t;
    }));
  };

  const pendingTasks = useMemo(() => {
    let filtered = tasks.filter(t => !t.completed);
    if (selectedCategory) filtered = filtered.filter(t => t.category === selectedCategory);
    return filtered.sort((a, b) => b.createdAt - a.createdAt);
  }, [tasks, selectedCategory]);

  const completedTasks = useMemo(() => tasks.filter(t => t.completed), [tasks]);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Assistant Header */}
        <header className="mb-12 text-center">
          <div className="mb-6 flex flex-col items-center">
             <VoiceAssistant onAddTask={addTask} />
             <div className="mt-2 text-indigo-600 font-black text-[10px] uppercase tracking-[0.3em]">
               Smart Virtual Assistant
             </div>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Tu Día, Organizado.</h1>
          <p className="mt-2 text-slate-500 text-sm">Gestiona tus tareas con la voz o el teclado.</p>
        </header>

        {smartPlan && <SmartPlanView plan={smartPlan} tasks={tasks} onClose={() => setSmartPlan(null)} onApplyPriorities={applySmartPriorities} />}
        
        {isOptimizing && (
          <div className="fixed inset-0 z-[100] bg-indigo-900/10 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in">
             <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
             <p className="text-indigo-900 font-bold text-sm">Diseñando tu estrategia diaria...</p>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex bg-slate-200/50 p-1 rounded-2xl mb-8">
          {[
            { id: 'pending', label: 'Lista', icon: 'M4 6h16M4 12h16M4 18h16' },
            { id: 'dashboard', label: 'Métricas', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
            { id: 'calendar', label: 'Agenda', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
            { id: 'sync', label: 'Sincro', icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${activeTab === tab.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} /></svg>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'pending' ? (
          <div className="animate-in fade-in duration-500">
            <TaskInput onAddTask={addTask} availableProjects={projects} />
            
            <button 
              onClick={handleOptimize}
              className="w-full mb-8 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              Optimizar mi agenda hoy con IA
            </button>

            <div className="space-y-4">
              {pendingTasks.map(task => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onToggle={toggleTask} 
                  onDelete={deleteTask} 
                  onUpdate={updateTask} 
                  availableProjects={projects} 
                />
              ))}
              {pendingTasks.length === 0 && (
                <div className="py-20 text-center border-2 border-dashed border-slate-200 rounded-3xl">
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">No hay tareas pendientes</p>
                  <p className="text-slate-300 text-[10px] mt-1">Díctale algo al asistente para empezar</p>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'dashboard' ? (
          <ProjectDashboard tasks={tasks} projects={projects} onSelectProject={(n) => { setSelectedCategory(n); setActiveTab('pending'); }} />
        ) : activeTab === 'calendar' ? (
          <CalendarView tasks={tasks} onToggleTask={toggleTask} onUpdateTask={updateTask} onDeleteTask={deleteTask} />
        ) : (
          <SyncManager onSync={handleManualSync} isSyncing={isSyncing} />
        )}
      </div>
    </div>
  );
};

export default App;
