'use client';
import { useEffect, useState } from 'react';
import mqtt from 'mqtt';

export default function Dashboard() {
  const [liveData, setLiveData] = useState<{t: number; h: number; time: string}[]>([]);
  const [config, setConfig] = useState({ tempUpper: 40, tempLower: 10, buzzer: true });

  useEffect(() => {
    // MQTT broker URL is public, but credentials come from server-side env
    // For production, consider using a backend-for-frontend pattern
    const client = mqtt.connect(process.env.NEXT_PUBLIC_MQTT_WS_URL!, {
      username: process.env.NEXT_PUBLIC_MQTT_USER,
      password: process.env.NEXT_PUBLIC_MQTT_PSW,
    });

    client.on('connect', () => client.subscribe('getdata'));
    client.on('message', (topic, message) => {
      if (topic === 'getdata') {
        const payload = JSON.parse(message.toString());
        const newPoint = {
          t: payload.temperature,
          h: payload.humidity,
          time: new Date().toLocaleTimeString()
        };
        setLiveData(prev => [...prev.slice(-10), newPoint]);
      }
    });

    return () => { client.end(); };
  }, []);

  const handleAlarmAck = async () => {
    await fetch('/api/mqtt/push', {
      method: 'POST',
      body: JSON.stringify({ action: 'ALARM_ACK', value: '10S_MUTE', device_id: 'SENSOR_01' })
    });
    alert('已發送暫停警報指令 (10秒)');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg">
        <h2 className="text-lg font-semibold mb-4 text-gray-300">即時溫濕度數據監控</h2>
        <div className="text-center text-gray-500 py-12 border border-dashed border-gray-700 rounded">
          [圖表展示區：目前溫度: {liveData[liveData.length - 1]?.t ?? '--'} °C / 濕度: {liveData[liveData.length - 1]?.h ?? '--'} %]
        </div>
      </div>

      
      <div className="bg-gray-800 p-6 rounded-lg space-y-6">
        <h2 className="text-lg font-semibold text-gray-300">裝置控制與參數設定</h2>
        
        <div className="space-y-2">
          <label className="block text-sm text-gray-400">蜂鳴器警報開關</label>
          <button 
            onClick={() => setConfig(p => ({ ...p, buzzer: !p.buzzer }))}
            className={`w-full py-2 rounded font-bold ${config.buzzer ? 'bg-red-600 text-white' : 'bg-gray-600 text-gray-300'}`}
          >
            {config.buzzer ? '警報功能：開啟中' : '警報功能：已關閉'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400">溫度上限</label>
            <input type="number" value={config.tempUpper} className="w-full bg-gray-700 p-2 rounded text-white" readOnly/>
          </div>
          <div>
            <label className="block text-xs text-gray-400">溫度下限</label>
            <input type="number" value={config.tempLower} className="w-full bg-gray-700 p-2 rounded text-white" readOnly/>
          </div>
        </div>

        <button onClick={handleAlarmAck} className="w-full bg-amber-500 hover:bg-amber-600 text-gray-900 font-bold py-3 rounded transition">
          Alarm Ack (暫停警報 10 秒)
        </button>
      </div>
    </div>
  );
}
