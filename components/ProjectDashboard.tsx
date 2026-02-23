
import React, { useMemo } from 'react';
import { Task } from '../types';

interface ProjectDashboardProps {
  tasks: Task[];
  projects: string[];
  onSelectProject: (projectName: string) => void;
}

export const ProjectDashboard: React.FC<ProjectDashboardProps> = ({ tasks, projects, onSelectProject }) => {
  const projectStats = useMemo(() => {
    return projects.map(project => {
      const projectTasks = tasks.filter(t => t.category === project);
      const completed = projectTasks.filter(t => t.completed).length;
      const total = projectTasks.length;
      const pending = total - completed;
      const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

      return {
        name: project,
        completed,
        pending,
        total,
        percentage
      };
    });
  }, [tasks, projects]);

  const globalStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, percentage };
  }, [tasks]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Resumen Global */}
      <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] opacity-80 mb-2">Progreso General</h2>
          <div className="flex items-end gap-4 mb-6">
            <span className="text-6xl font-black">{globalStats.percentage}%</span>
            <span className="text-indigo-100 font-medium mb-2 pb-1 border-b border-indigo-400">Objetivos alcanzados</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-3 mb-2">
            <div 
              className="bg-white h-full rounded-full transition-all duration-1000 ease-out" 
              style={{ width: `${globalStats.percentage}%` }}
            />
          </div>
          <p className="text-xs font-bold text-indigo-100 opacity-80 uppercase tracking-widest">
            {globalStats.completed} completadas de {globalStats.total} tareas totales
          </p>
        </div>
        {/* Decoración */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-32 h-32 bg-indigo-400/20 rounded-full blur-2xl" />
      </div>

      {/* Grid de Proyectos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projectStats.map((stat) => (
          <div 
            key={stat.name}
            onClick={() => onSelectProject(stat.name)}
            className="group bg-white p-6 rounded-3xl border border-slate-200 hover:border-indigo-300 transition-all hover:shadow-lg cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{stat.name}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                    {stat.total} {stat.total === 1 ? 'Tarea' : 'Tareas'}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                  <span className="text-xs font-black text-slate-400 group-hover:text-indigo-600">{stat.percentage}%</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                  <span className="text-emerald-500">{stat.completed} Hechas</span>
                  <span className="text-amber-500">{stat.pending} Pendientes</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-indigo-500 h-full rounded-full transition-all duration-700" 
                    style={{ width: `${stat.percentage}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end">
              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Ver tareas →
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
