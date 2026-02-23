
import React, { useState, useMemo } from 'react';
import { Task, Priority } from '../types';
import { TaskItem } from './TaskItem';

interface CalendarViewProps {
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, onToggleTask, onUpdateTask, onDeleteTask }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayInfo, setSelectedDayInfo] = useState<{ day: number, month: number, year: number } | null>(null);

  const tasksWithReminders = useMemo(() => 
    tasks.filter(t => t.reminder && !t.completed), 
    [tasks]
  );

  const monthData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Ajuste para que la semana empiece en Lunes (0: Dom, 1: Lun...)
    const startingDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
    
    return { year, month, daysInMonth, startingDay };
  }, [currentDate]);

  const days = useMemo(() => {
    const arr = [];
    const { year, month, daysInMonth, startingDay } = monthData;
    
    // Días vacíos al principio
    for (let i = 0; i < startingDay; i++) {
      arr.push(null);
    }
    
    // Días del mes
    for (let d = 1; d <= daysInMonth; d++) {
      const dayTasks = tasksWithReminders.filter(t => {
        const rDate = new Date(t.reminder!);
        return rDate.getDate() === d && 
               rDate.getMonth() === month && 
               rDate.getFullYear() === year;
      });
      arr.push({ day: d, tasks: dayTasks });
    }
    return arr;
  }, [monthData, tasksWithReminders]);

  const selectedDayTasks = useMemo(() => {
    if (!selectedDayInfo) return [];
    return tasksWithReminders.filter(t => {
      const rDate = new Date(t.reminder!);
      return rDate.getDate() === selectedDayInfo.day && 
             rDate.getMonth() === selectedDayInfo.month && 
             rDate.getFullYear() === selectedDayInfo.year;
    });
  }, [selectedDayInfo, tasksWithReminders]);

  const nextMonth = () => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)));
  const prevMonth = () => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)));
  const goToToday = () => setCurrentDate(new Date());

  const monthNames = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case Priority.HIGH: return 'bg-red-500';
      case Priority.MEDIUM: return 'bg-yellow-500';
      case Priority.LOW: return 'bg-blue-500';
      default: return 'bg-slate-300';
    }
  };

  return (
    <div className="relative bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header del Calendario */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {monthNames[monthData.month]} <span className="text-slate-400 font-medium">{monthData.year}</span>
          </h2>
          <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 mt-1">Carga de trabajo programada</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={goToToday} className="px-3 py-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">Hoy</button>
          <div className="flex bg-white rounded-lg border border-slate-200 p-1 shadow-sm">
            <button onClick={prevMonth} className="p-1 hover:bg-slate-100 rounded transition-colors">
              <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button onClick={nextMonth} className="p-1 hover:bg-slate-100 rounded transition-colors">
              <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </div>

      {/* Grid del Calendario */}
      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/30">
        {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(day => (
          <div key={day} className="py-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest border-r border-slate-100 last:border-0">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 auto-rows-[100px] sm:auto-rows-[120px]">
        {days.map((item, index) => (
          <div 
            key={index} 
            onClick={() => item && setSelectedDayInfo({ day: item.day, month: monthData.month, year: monthData.year })}
            className={`p-2 border-r border-b border-slate-100 last:border-r-0 transition-all cursor-pointer ${
              !item ? 'bg-slate-50/50 cursor-default' : 'bg-white hover:bg-indigo-50/30'
            } ${item?.tasks && item.tasks.length > 0 ? 'bg-indigo-50/20' : ''} ${
              selectedDayInfo?.day === item?.day && selectedDayInfo?.month === monthData.month && selectedDayInfo?.year === monthData.year
              ? 'ring-2 ring-inset ring-indigo-500 bg-indigo-50/50'
              : ''
            }`}
          >
            {item && (
              <div className="h-full flex flex-col">
                <span className={`text-xs font-bold mb-1 ${
                  item.day === new Date().getDate() && 
                  monthData.month === new Date().getMonth() && 
                  monthData.year === new Date().getFullYear()
                    ? 'inline-flex items-center justify-center w-6 h-6 bg-indigo-600 text-white rounded-full'
                    : 'text-slate-400'
                }`}>
                  {item.day}
                </span>
                
                <div className="flex-1 overflow-y-hidden space-y-1 mt-1">
                  {item.tasks.slice(0, 3).map(t => (
                    <div 
                      key={t.id} 
                      className="flex items-center gap-1.5 p-1 bg-white border border-slate-100 rounded shadow-xs"
                    >
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${getPriorityColor(t.priority)}`} />
                      <span className="text-[8px] font-medium text-slate-600 truncate leading-none">
                        {t.title}
                      </span>
                    </div>
                  ))}
                  {item.tasks.length > 3 && (
                    <span className="text-[8px] font-bold text-indigo-500 mt-1 uppercase block text-center">
                      +{item.tasks.length - 3} más
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500" />
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Alta</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-yellow-500" />
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Media</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500" />
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Baja</span>
        </div>
      </div>

      {/* Panel de Detalle Diario */}
      {selectedDayInfo && (
        <div className="absolute inset-0 z-10 flex">
          {/* Backdrop */}
          <div 
            className="flex-1 bg-slate-900/10 backdrop-blur-[1px] transition-opacity cursor-pointer"
            onClick={() => setSelectedDayInfo(null)}
          />
          
          {/* Side Panel */}
          <div className="w-full sm:w-80 bg-white shadow-2xl border-l border-slate-100 flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  {selectedDayInfo.day} {monthNames[selectedDayInfo.month]}
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Tareas programadas</p>
              </div>
              <button 
                onClick={() => setSelectedDayInfo(null)}
                className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors text-slate-400"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {selectedDayTasks.length > 0 ? (
                selectedDayTasks.map(task => (
                  <TaskItem 
                    key={task.id} 
                    task={task} 
                    onToggle={onToggleTask} 
                    onUpdate={onUpdateTask}
                    onDelete={onDeleteTask}
                  />
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-slate-400 text-xs font-medium">No hay tareas pendientes para este día.</p>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-slate-50 border-t border-slate-100">
              <button 
                onClick={() => setSelectedDayInfo(null)}
                className="w-full py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Volver al Calendario
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
