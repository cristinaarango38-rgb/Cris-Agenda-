
import React, { useState } from 'react';

interface SyncManagerProps {
  onSync: () => Promise<void>;
  isSyncing: boolean;
}

export const SyncManager: React.FC<SyncManagerProps> = ({ onSync, isSyncing }) => {
  const [connections, setConnections] = useState({
    google: false,
    outlook: false
  });

  const toggleConnection = (provider: 'google' | 'outlook') => {
    // Simulación de flujo OAuth
    const isConnecting = !connections[provider];
    if (isConnecting) {
      const confirm = window.confirm(`¿Deseas vincular tu cuenta de ${provider === 'google' ? 'Google Calendar' : 'Outlook'}?`);
      if (confirm) {
        setConnections(prev => ({ ...prev, [provider]: true }));
      }
    } else {
      setConnections(prev => ({ ...prev, [provider]: false }));
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Sincronización Externa</h2>
        <p className="text-sm text-slate-500 mb-8">Conecta tus calendarios para que tus recordatorios aparezcan en todas partes.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Google Calendar */}
          <div className={`p-6 rounded-2xl border-2 transition-all ${connections.google ? 'border-indigo-500 bg-indigo-50/30' : 'border-slate-100 bg-slate-50'}`}>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center">
                <svg className="w-6 h-6" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-800">Google Calendar</h3>
                <span className={`text-[10px] font-bold uppercase ${connections.google ? 'text-indigo-600' : 'text-slate-400'}`}>
                  {connections.google ? 'Conectado' : 'Desconectado'}
                </span>
              </div>
            </div>
            <button 
              onClick={() => toggleConnection('google')}
              className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${connections.google ? 'bg-white text-red-500 border border-red-100 hover:bg-red-50' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'}`}
            >
              {connections.google ? 'Desconectar' : 'Vincular cuenta'}
            </button>
          </div>

          {/* Outlook */}
          <div className={`p-6 rounded-2xl border-2 transition-all ${connections.outlook ? 'border-blue-500 bg-blue-50/30' : 'border-slate-100 bg-slate-50'}`}>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-blue-600">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 2.18l7 3.12v4.7c0 4.41-3 8.62-7 9.77-4-1.15-7-5.36-7-9.77v-4.7l7-3.12z"/></svg>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-800">Outlook</h3>
                <span className={`text-[10px] font-bold uppercase ${connections.outlook ? 'text-blue-600' : 'text-slate-400'}`}>
                  {connections.outlook ? 'Conectado' : 'Desconectado'}
                </span>
              </div>
            </div>
            <button 
              onClick={() => toggleConnection('outlook')}
              className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${connections.outlook ? 'bg-white text-red-500 border border-red-100 hover:bg-red-50' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md'}`}
            >
              {connections.outlook ? 'Desconectar' : 'Vincular cuenta'}
            </button>
          </div>
        </div>

        {(connections.google || connections.outlook) && (
          <div className="mt-10 p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
              <svg className={`w-6 h-6 ${isSyncing ? 'text-indigo-600 animate-spin' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <h4 className="text-sm font-bold text-slate-800">Sincronización Bidireccional Activa</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">Tus cambios locales se envían a la nube y los eventos externos se importan automáticamente.</p>
            <button 
              onClick={onSync}
              disabled={isSyncing}
              className="mt-4 px-6 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2"
            >
              {isSyncing ? 'Sincronizando...' : 'Sincronizar ahora'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
