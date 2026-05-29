'use client';
import { useEffect, useState } from 'react';
import mqtt from 'mqtt';
import LiveMonitor from '@/components/LiveMonitor';
import { ControlCard, ToggleButton, ActionButton, RangeSlider, StatCard } from '@/components/ui';

interface LiveData {
  t: number;
  h: number;
  time: string;
}

export default function Dashboard() {
  const [liveData, setLiveData] = useState<LiveData[]>([]);
  const [config, setConfig] = useState({ 
    tempUpper: 40, 
    tempLower: 10, 
    buzzer: true,
    humUpper: 80,
    humLower: 30
  });
  const [mqttStatus, setMqttStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');

  useEffect(() => {
    const client = mqtt.connect(process.env.NEXT_PUBLIC_MQTT_WS_URL!, {
      username: process.env.NEXT_PUBLIC_MQTT_USER,
      password: process.env.NEXT_PUBLIC_MQTT_PSW,
      reconnectPeriod: 5000,
      connectTimeout: 10000,
    });

    setMqttStatus('connecting');

    client.on('connect', () => {
      setMqttStatus('connected');
      client.subscribe('getdata', (err) => {
        if (!err) console.log('Subscribed to getdata');
      });
    });

    client.on('reconnect', () => {
      setMqttStatus('connecting');
    });

    client.on('disconnect', () => {
      setMqttStatus('disconnected');
    });

    client.on('error', (err) => {
      console.error('MQTT error:', err);
      setMqttStatus('disconnected');
    });

    client.on('message', (topic, message) => {
      if (topic === 'getdata') {
        try {
          const payload = JSON.parse(message.toString());
          const newPoint = {
            t: payload.temperature,
            h: payload.humidity,
            time: new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          };
          setLiveData(prev => [...prev.slice(-19), newPoint]);
        } catch (err) {
          console.error('Failed to parse MQTT message:', err);
        }
      }
    });

    return () => { 
      client.end(); 
      setMqttStatus('disconnected');
    };
  }, []);

  const handleAlarmAck = async () => {
    try {
      const response = await fetch('/api/mqtt/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ALARM_ACK', value: '10S_MUTE', device_id: 'SENSOR_01' })
      });
      const result = await response.json();
      if (result.success) {
        alert('✅ 警報暫停指令已發送 (10秒)');
      } else {
        alert('❌ 發送失敗: ' + result.error);
      }
    } catch (err) {
      alert('❌ 網路錯誤，發送失敗');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <header className="bg-gray-800/80 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
              </div>
              <div>
                <h1 className="text-white font-bold text-lg">{process.env.NEXT_PUBLIC_SYSTEM_NAME}</h1>
                <p className="text-gray-400 text-xs">IoT Dashboard v1.0</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${
                  mqttStatus === 'connected' ? 'bg-green-500 animate-pulse shadow-lg shadow-green-500/50' :
                  mqttStatus === 'connecting' ? 'bg-yellow-500 animate-pulse shadow-lg shadow-yellow-500/50' :
                  'bg-red-500 shadow-lg shadow-red-500/50'
                }`} />
                <span className={`text-xs font-mono uppercase tracking-wider ${
                  mqttStatus === 'connected' ? 'text-green-400' :
                  mqttStatus === 'connecting' ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  MQTT {mqttStatus}
                </span>
              </div>
              <div className="text-xs text-gray-500">
                {new Date().toLocaleDateString('zh-TW')}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <LiveMonitor liveData={liveData} />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard 
            label="設備數量" 
            value="7" 
            icon={<svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" /></svg>}
            color="#3b82f6"
          />
          <StatCard 
            label="數據點數" 
            value={liveData.length} 
            icon={<svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>}
            color="#22c55e"
          />
          <StatCard 
            label="平均溫度" 
            value={liveData.length > 0 ? (liveData.reduce((sum, d) => sum + d.t, 0) / liveData.length).toFixed(1) : '--'} 
            unit="°C"
            icon={<svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /></svg>}
            color="#f59e0b"
          />
          <StatCard 
            label="平均濕度" 
            value={liveData.length > 0 ? (liveData.reduce((sum, d) => sum + d.h, 0) / liveData.length).toFixed(1) : '--'} 
            unit="%"
            icon={<svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" /></svg>}
            color="#06b6d4"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ControlCard title="警報設定">
            <div className="space-y-4">
              <ToggleButton 
                label="蜂鳴器警報" 
                enabled={config.buzzer}
                onClick={() => setConfig(p => ({ ...p, buzzer: !p.buzzer }))}
                enabledColor="#ef4444"
              />
              <ActionButton 
                label="測試警報 (10秒)"
                onClick={handleAlarmAck}
                variant="danger"
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
              />
            </div>
          </ControlCard>

          <ControlCard title="溫度閾值">
            <div className="space-y-5">
              <RangeSlider label="溫度上限" value={config.tempUpper} min={20} max={60} unit="°C" color="#ef4444" />
              <RangeSlider label="溫度下限" value={config.tempLower} min={0} max={30} unit="°C" color="#3b82f6" />
            </div>
          </ControlCard>

          <ControlCard title="濕度閾值">
            <div className="space-y-5">
              <RangeSlider label="濕度上限" value={config.humUpper} min={50} max={100} unit="%" color="#06b6d4" />
              <RangeSlider label="濕度下限" value={config.humLower} min={0} max={50} unit="%" color="#22c55e" />
            </div>
          </ControlCard>
        </div>

        <div className="bg-gray-800/50 rounded-2xl border border-gray-700/50 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-700/50 flex items-center justify-between">
            <h3 className="text-gray-300 text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
              <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
              最近數據記錄
            </h3>
            <span className="text-xs text-gray-500">{liveData.length} 筆</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700/30">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">時間</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">溫度 (°C)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">濕度 (%)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">狀態</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/30">
                {liveData.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                      暫無數據，等待MQTT連線...
                    </td>
                  </tr>
                ) : (
                  liveData.slice().reverse().map((data, idx) => {
                    const isHighTemp = data.t >= config.tempUpper;
                    const isLowTemp = data.t <= config.tempLower;
                    const isHighHum = data.h >= config.humUpper;
                    const isLowHum = data.h <= config.humLower;
                    const status = isHighTemp || isHighHum ? 'high' : isLowTemp || isLowHum ? 'low' : 'normal';
                    
                    return (
                      <tr key={idx} className="hover:bg-gray-700/20 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 font-mono">{data.time}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`font-mono font-semibold ${
                            isHighTemp ? 'text-red-400' : isLowTemp ? 'text-blue-400' : 'text-green-400'
                          }`}>
                            {data.t.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`font-mono font-semibold ${
                            isHighHum ? 'text-cyan-400' : isLowHum ? 'text-blue-400' : 'text-cyan-300'
                          }`}>
                            {data.h.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            status === 'high' ? 'bg-red-500/20 text-red-400' :
                            status === 'low' ? 'bg-blue-500/20 text-blue-400' :
                            'bg-green-500/20 text-green-400'
                          }`}>
                            {status === 'high' ? '⚠ 高' : status === 'low' ? '⚡ 低' : '✓ 正常'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="text-center text-gray-500 text-xs py-4 space-y-1">
          <p>物聯網溫濕度監控系統 | 資料更新頻率：每秒</p>
          <p>MQTT Broker: {process.env.NEXT_PUBLIC_MQTT_WS_URL?.replace('wss://', '').split(':')[0] || 'N/A'}</p>
        </div>
      </main>
    </div>
  );
}
