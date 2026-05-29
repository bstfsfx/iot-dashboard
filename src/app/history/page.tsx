'use client';

import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface HistoryData {
  minute_bucket: string;
  avg_temp: string;
  avg_hum: string;
}

export default function HistoryPage() {
  const [startDate, setStartDate] = useState('2026-05-25');
  const [startTime, setStartTime] = useState('00:00');
  const [endDate, setEndDate] = useState('2026-05-25');
  const [endTime, setEndTime] = useState('23:59');
  
  // 設備名稱搜尋狀態
  const [deviceIdInput, setDeviceIdInput] = useState('');
  // ✨ 改為動態狀態：儲存從資料庫動態撈回來的設備清單
  const [deviceSuggestions, setDeviceSuggestions] = useState<string[]>([]);

  const [limits] = useState({
    tempUpper: 40.0,
    tempLower: 10.0,
    humUpper: 80.0,
    humLower: 30.0
  });

  const [dbData, setDbData] = useState<HistoryData[]>([]);
  const [loading, setLoading] = useState(false);

  // ✨ 新增：實時模糊查詢設備名稱的 useEffect (含 Debounce 防抖機制)
  useEffect(() => {
    // 建立防抖定時器
    const delayDebounceFn = setTimeout(async () => {
      // 即使沒輸入字，也預設撈取前 10 筆不重複的設備名稱供選擇
      try {
        const res = await fetch(`/api/devices?q=${encodeURIComponent(deviceIdInput)}`);
        if (res.ok) {
          const data = await res.json();
          setDeviceSuggestions(data);
        }
      } catch (err) {
        console.error('無法取得設備建議清單:', err);
      }
    }, 300); // ⏱️ 停止打字 300ms 後才呼叫資料庫

    // 清除定時器（如果使用者在 300ms 內繼續打字，舊的請求會被取消）
    return () => clearTimeout(delayDebounceFn);
  }, [deviceIdInput]);

  const formatToParam = (dateStr: string, timeStr: string) => {
    const cleanDate = dateStr.replace(/-/g, '');
    const cleanTime = timeStr.replace(/:/g, '');
    return `${cleanDate} ${cleanTime}`;
  };

  const handleQuery = async () => {
    setLoading(true);
    const startParam = formatToParam(startDate, startTime);
    const endParam = formatToParam(endDate, endTime);

    let url = `/api/history?start=${encodeURIComponent(startParam)}&end=${encodeURIComponent(endParam)}`;
    if (deviceIdInput.trim()) {
      url += `&deviceId=${encodeURIComponent(deviceIdInput.trim())}`;
    }

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('撈取資料失敗');
      const data = await res.json();
      setDbData(data);
    } catch (err) {
      alert('查詢失敗，請檢查 API 或資料庫連線');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 整理 X 軸標籤
  const labels = dbData.map(item => {
    const d = new Date(item.minute_bucket);
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });

  const chartData = {
    labels,
    datasets: [
      {
        label: '平均溫度 (°C)',
        data: dbData.map(item => parseFloat(item.avg_temp)),
        borderColor: '#10b981',
        backgroundColor: '#10b981',
        tension: 0.4,
        yAxisID: 'y-temp',
      },
      {
        label: '溫度上限 (40°C)',
        data: new Array(dbData.length).fill(limits.tempUpper),
        borderColor: '#ef4444', 
        borderDash: [5, 5],
        pointRadius: 0,
        yAxisID: 'y-temp',
      },
      {
        label: '溫度下限 (10°C)',
        data: new Array(dbData.length).fill(limits.tempLower),
        borderColor: '#3b82f6', 
        borderDash: [5, 5],
        pointRadius: 0,
        yAxisID: 'y-temp',
      },
      {
        label: '平均濕度 (%)',
        data: dbData.map(item => parseFloat(item.avg_hum)),
        borderColor: '#06b6d4',
        backgroundColor: '#06b6d4',
        tension: 0.4,
        yAxisID: 'y-hum',
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { 
        position: 'top' as const,
        labels: {
          filter: (legendItem: any) => !legendItem.text.includes('上限') && !legendItem.text.includes('下限')
        }
      },
    },
    scales: {
      'y-temp': {
        type: 'linear' as const,
        position: 'left' as const,
        min: 0,
        max: 50,
        title: { display: true, text: '溫度 (°C)', color: '#10b981' },
        grid: { color: '#374151' }
      },
      'y-hum': {
        type: 'linear' as const,
        position: 'right' as const,
        min: 20,
        max: 90,
        title: { display: true, text: '濕度 (%)', color: '#06b6d4' },
        grid: { drawOnChartArea: false } 
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* 查詢條件區塊 */}
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
        <h2 className="text-lg font-semibold text-gray-200 mb-4">歷史趨勢條件查詢</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          
          {/* 實時動態下拉式選單 */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">設備名稱 (動態搜尋)</label>
            <input 
              type="text" 
              list="devices"
              value={deviceIdInput}
              onChange={e => setDeviceIdInput(e.target.value)}
              placeholder="全部設備 / 輸入自動篩選..."
              className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 text-sm" 
            />
            {/* 這裡的 option 會動態綁定資料庫撈出來的 suggestions */}
            <datalist id="devices">
              {deviceSuggestions.map((id, index) => (
                <option key={index} value={id} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">開始日期</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">開始時間</label>
            <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">結束日期</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white text-sm" />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">結束時間</label>
            <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white text-sm" />
          </div>
          <div>
            <button 
              onClick={handleQuery} 
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-600 text-gray-900 font-bold py-2 rounded transition text-sm h-[38px]"
            >
              {loading ? '聚合運算中...' : '執行查詢'}
            </button>
          </div>
        </div>
      </div>

      {/* 圖表呈現區塊 */}
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
        <h3 className="text-md font-medium text-gray-400 mb-4">
          數據走勢圖 (監控對象：{deviceIdInput.trim() || '全部設備'} / 5分鐘級別平均聚合)
        </h3>
        
        {dbData.length > 0 ? (
          <div className="w-full bg-gray-900 p-4 rounded border border-gray-700">
            <Line data={chartData} options={chartOptions} />
          </div>
        ) : (
          <div className="text-center text-gray-500 py-24 border border-dashed border-gray-700 rounded">
            {loading ? '正在從雲端資料庫計算 5-Min 聚合趨勢...' : '暫無數據，請調整篩選條件並點擊執行查詢'}
          </div>
        )}
      </div>
    </div>
  );
}