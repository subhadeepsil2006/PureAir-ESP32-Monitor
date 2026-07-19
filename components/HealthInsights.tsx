
import React from 'react';
import { AIInsight } from '../types';
// Fix: Import BrainCircuit which was used but not imported
import { CheckCircle2, AlertTriangle, ShieldAlert, Loader2, Sparkles, BrainCircuit } from 'lucide-react';

interface Props {
  insight: AIInsight | null;
  isLoading: boolean;
}

const HealthInsights: React.FC<Props> = ({ insight, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <div className="relative">
            <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
            <Sparkles className="w-5 h-5 text-yellow-400 absolute -top-2 -right-2 animate-bounce" />
        </div>
        <div className="text-center">
            <p className="text-sm font-medium text-slate-300">Gemini is analyzing patterns...</p>
            <p className="text-xs text-slate-500 mt-1">Reviewing CO2 concentration trends</p>
        </div>
      </div>
    );
  }

  if (!insight) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Sparkles className="w-10 h-10 text-slate-700 mb-4" />
        <p className="text-sm text-slate-500">Connect your sensor to receive <br/> personalized AI health insights.</p>
      </div>
    );
  }

  const getStatusConfig = (status: AIInsight['status']) => {
    switch (status) {
      case 'Healthy': return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: <CheckCircle2 className="w-6 h-6" /> };
      case 'Moderate': return { color: 'text-yellow-400', bg: 'bg-yellow-500/10', icon: <AlertTriangle className="w-6 h-6" /> };
      case 'Unhealthy': return { color: 'text-orange-400', bg: 'bg-orange-500/10', icon: <ShieldAlert className="w-6 h-6" /> };
      case 'Hazardous': return { color: 'text-rose-500', bg: 'bg-rose-500/10', icon: <ShieldAlert className="w-6 h-6" /> };
    }
  };

  const config = getStatusConfig(insight.status);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className={`${config.bg} p-4 rounded-2xl flex items-center space-x-4 border border-white/5`}>
        <div className={config.color}>{config.icon}</div>
        <div>
          <h4 className={`text-sm font-bold uppercase tracking-widest ${config.color}`}>{insight.status}</h4>
          <p className="text-xs text-slate-400">Environment Rating</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Summary</h5>
          <p className="text-sm leading-relaxed text-slate-300">{insight.summary}</p>
        </div>

        <div>
          <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Recommendations</h5>
          <ul className="space-y-2">
            {insight.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start space-x-2 text-sm text-slate-300">
                <span className="text-emerald-500 mt-1">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-900/50 p-4 rounded-2xl">
          <h5 className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-2 flex items-center">
            <BrainCircuit className="w-3 h-3 mr-1" /> AI Explanation
          </h5>
          <p className="text-xs italic text-slate-500 leading-relaxed">{insight.explanation}</p>
        </div>
      </div>
    </div>
  );
};

export default HealthInsights;
