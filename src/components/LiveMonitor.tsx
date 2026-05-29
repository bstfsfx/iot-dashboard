'use client';
import Gauge from './Gauge';

interface LiveData {
  t: number;
  h: number;
  time: string;
}

interface LiveMonitorProps {
  liveData: LiveData[];
}

export default function LiveMonitor({ liveData }: LiveMonitorProps) {
  const latest = liveData[liveData.length - 1];
  const temp = latest?.t ?? null;
  const humidity = latest?.h ?? null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Temperature Gauge */}
      <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-300 text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
            </svg>
            溫度監控
          </h3>
          <span className="text-xs text-gray-500">Temperature</span>
        </div>
        
        <div className="flex justify-center py-4">
          <Gauge 
            value={temp !== null ? temp : 0} 
            min={0} 
            max={60} 
            label="°C"
            unit="°C"
            size={200}
            thresholds={{ low: 10, high: 40 }}
            normalColor="#22c55e"
          />
        </div>
        
        {temp !== null ? (
          <div className="text-center">
            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">最新讀取</p>
            <p className="text-gray-300 text-sm font-mono">{latest.time}</p>
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="w-8 h-8 mx-auto border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-gray-500 text-sm">等待MQTT連線...</p>
          </div>
        )}
      </div>

      {/* Humidity Gauge */}
      <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-300 text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
            濕度監控
          </h3>
          <span className="text-xs text-gray-500">Humidity</span>
        </div>
        
        <div className="flex justify-center py-4">
          <Gauge 
            value={humidity !== null ? humidity : 0} 
            min={0} 
            max={100} 
            label="%RH"
            unit="%"
            size={200}
            thresholds={{ low: 30, high: 80 }}
            normalColor="#06b6d4"
          />
        </div>
        
        {humidity !== null ? (
          <div className="text-center">
            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">最新讀取</p>
            <p className="text-gray-300 text-sm font-mono">{latest.time}</p>
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="w-8 h-8 mx-auto border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-gray-500 text-sm">等待MQTT連線...</p>
          </div>
        )}
      </div>
    </div>
  );
}
