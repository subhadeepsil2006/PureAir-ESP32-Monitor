
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SensorData, ConnectionStatus, AIInsight } from './types';
import SerialConnector from './components/SerialConnector';
import Dashboard from './components/Dashboard';
import HealthInsights from './components/HealthInsights';
import CodeSnippet from './components/CodeSnippet';
import { analyzeAirQuality } from './services/gemini';
import { Activity, ShieldAlert, Cpu, BookOpen, BrainCircuit } from 'lucide-react';

const App: React.FC = () => {
  const [dataHistory, setDataHistory] = useState<SensorData[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [aiInsight, setAiInsight] = useState<AIInsight | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'code'>('dashboard');
  
  const maxHistoryLength = 50;

  const handleNewData = useCallback((data: SensorData) => {
    setDataHistory(prev => {
      const updated = [...prev, data];
      if (updated.length > maxHistoryLength) {
        return updated.slice(updated.length - maxHistoryLength);
      }
      return updated;
    });
  }, []);

  const triggerAIAnalysis = async () => {
    if (dataHistory.length === 0) return;
    setIsAnalyzing(true);
    try {
      const insight = await analyzeAirQuality(dataHistory);
      setAiInsight(insight);
    } catch (err) {
      console.error("AI Analysis failed:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Auto-analyze every 30 seconds if connected
  useEffect(() => {
    if (connectionStatus === ConnectionStatus.CONNECTED && dataHistory.length > 5) {
      const interval = setInterval(triggerAIAnalysis, 30000);
      return () => clearInterval(interval);
    }
  }, [connectionStatus, dataHistory.length]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 glass-card px-6 py-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center space-x-3">
          <div className="bg-emerald-500/20 p-2 rounded-lg">
            <Activity className="text-emerald-400 w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">PureAir <span className="text-emerald-400">ESP32</span></h1>
        </div>
        
        <div className="flex items-center space-x-4">
          <nav className="hidden md:flex items-center bg-slate-800/50 p-1 rounded-xl">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Monitor
            </button>
            <button 
              onClick={() => setActiveTab('code')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'code' ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              ESP32 Code
            </button>
          </nav>
          
          <SerialConnector 
            onDataReceived={handleNewData} 
            onStatusChange={setConnectionStatus}
            status={connectionStatus}
          />
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {activeTab === 'dashboard' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Main Stats and Charts */}
            <div className="lg:col-span-8 space-y-8">
              {connectionStatus !== ConnectionStatus.CONNECTED && dataHistory.length === 0 ? (
                <div className="glass-card rounded-3xl p-12 flex flex-col items-center text-center space-y-6">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center animate-pulse">
                    <Cpu className="w-10 h-10 text-emerald-500" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Connect Your Hardware</h2>
                    <p className="text-slate-400 max-w-md mx-auto">
                      Plug in your ESP32 module via USB and click the connect button above to start real-time monitoring.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full pt-8">
                    {['CO2', 'TVOC', 'PM2.5', 'Temp'].map((s) => (
                      <div key={s} className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{s}</p>
                        <p className="text-lg font-mono text-slate-300">--</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <Dashboard data={dataHistory} />
              )}
            </div>

            {/* AI Insights Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <div className="glass-card rounded-3xl p-6 flex flex-col h-full">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-2">
                    <BrainCircuit className="text-purple-400 w-5 h-5" />
                    <h3 className="font-bold text-lg">AI Health Scan</h3>
                  </div>
                  <button 
                    onClick={triggerAIAnalysis}
                    disabled={isAnalyzing || dataHistory.length < 2}
                    className="text-xs bg-purple-500/20 text-purple-400 px-3 py-1 rounded-full hover:bg-purple-500/30 disabled:opacity-50 transition-colors"
                  >
                    {isAnalyzing ? 'Analyzing...' : 'Refresh'}
                  </button>
                </div>
                
                <HealthInsights insight={aiInsight} isLoading={isAnalyzing} />
                
                <div className="mt-auto pt-6 border-t border-white/5">
                  <div className="flex items-center space-x-2 text-xs text-slate-500">
                    <ShieldAlert className="w-4 h-4" />
                    <p>AI suggestions are for informational purposes.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
             <CodeSnippet />
          </div>
        )}
      </main>

      {/* Footer Status */}
      <footer className="glass-card py-3 px-6 text-xs text-slate-500 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <span className="flex items-center">
            <span className={`w-2 h-2 rounded-full mr-2 ${connectionStatus === ConnectionStatus.CONNECTED ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
            Hardware: {connectionStatus}
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline">Data Points: {dataHistory.length}</span>
        </div>
        <div>
          Gemini 3.0 Pro Insights Active
        </div>
      </footer>
    </div>
  );
};

export default App;
