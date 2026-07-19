
import React from 'react';
import { SensorData } from '../types';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
// Fix: Import Activity which was used but not imported
import { Wind, Thermometer, Droplets, Zap, Activity } from 'lucide-react';

interface Props {
  data: SensorData[];
}

const Dashboard: React.FC<Props> = ({ data }) => {
  const latest = data[data.length - 1] || { co2: 0, tvoc: 0, pm25: 0, temp: 0, humidity: 0 };

  const getAqiColor = (co2: number) => {
    if (co2 < 600) return 'text-emerald-400';
    if (co2 < 1000) return 'text-yellow-400';
    if (co2 < 2000) return 'text-orange-400';
    return 'text-rose-500';
  };

  return (
    <div className="space-y-6">
      {/* Primary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Carbon Dioxide" 
          value={latest.co2} 
          unit="ppm" 
          icon={<Wind className="text-emerald-400" />} 
          colorClass={getAqiColor(latest.co2)}
          subtext={latest.co2 > 1000 ? "High Concentration" : "Excellent"}
        />
        <StatCard 
          label="VOC Index" 
          value={latest.tvoc} 
          unit="ppb" 
          icon={<Zap className="text-purple-400" />} 
          colorClass="text-purple-400"
          subtext="Total Organics"
        />
        <StatCard 
          label="Particulate (2.5)" 
          value={latest.pm25} 
          unit="µg/m³" 
          icon={<Activity className="text-blue-400" />} 
          colorClass="text-blue-400"
          subtext="Airborne Dust"
        />
        <div className="glass-card rounded-3xl p-6 flex flex-col justify-between">
           <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Environment</span>
              <div className="flex space-x-2">
                <Thermometer className="w-4 h-4 text-orange-400" />
                <Droplets className="w-4 h-4 text-cyan-400" />
              </div>
           </div>
           <div className="grid grid-cols-2 gap-2">
             <div>
               <p className="text-2xl font-mono text-white">{latest.temp}°</p>
               <p className="text-[10px] text-slate-500">Temp</p>
             </div>
             <div>
               <p className="text-2xl font-mono text-white">{latest.humidity}%</p>
               <p className="text-[10px] text-slate-500">Humidity</p>
             </div>
           </div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ChartContainer title="CO2 Trend Over Time">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
              <XAxis hide dataKey="timestamp" />
              <YAxis domain={['auto', 'auto']} stroke="#64748b" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', fontSize: '12px' }}
                itemStyle={{ color: '#10b981' }}
              />
              <Area type="monotone" dataKey="co2" stroke="#10b981" fillOpacity={1} fill="url(#colorCo2)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="PM2.5 vs TVOC Metrics">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
              <XAxis hide dataKey="timestamp" />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', fontSize: '12px' }}
              />
              <Line type="step" dataKey="pm25" stroke="#3b82f6" strokeWidth={2} dot={false} name="PM 2.5" />
              <Line type="monotone" dataKey="tvoc" stroke="#a855f7" strokeWidth={2} dot={false} name="VOC" />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string, value: number, unit: string, icon: React.ReactNode, colorClass: string, subtext: string }> = ({ label, value, unit, icon, colorClass, subtext }) => (
  <div className="glass-card rounded-3xl p-6 transition-all hover:translate-y-[-2px] hover:border-white/20">
    <div className="flex justify-between items-start mb-2">
      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</span>
      <div className="p-2 bg-slate-800/80 rounded-xl">{icon}</div>
    </div>
    <div className="flex items-baseline space-x-1">
      <span className={`text-4xl font-mono font-bold ${colorClass}`}>{value}</span>
      <span className="text-slate-500 text-sm font-medium">{unit}</span>
    </div>
    <p className="text-[10px] text-slate-600 font-semibold uppercase mt-2">{subtext}</p>
  </div>
);

const ChartContainer: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
  <div className="glass-card rounded-3xl p-6">
    <h4 className="text-sm font-bold text-white mb-6 flex items-center">
      <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></div>
      {title}
    </h4>
    {children}
  </div>
);

export default Dashboard;
