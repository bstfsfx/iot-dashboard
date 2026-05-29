import { NextRequest, NextResponse } from 'next/server';
import { Client } from 'pg';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const start = searchParams.get('start');     // yyyyMMdd HHmm
  const end = searchParams.get('end');         // yyyyMMdd HHmm
  const deviceId = searchParams.get('deviceId'); // 選填參數

  // 核心變更：移除對 deviceId 的強制檢查，只檢查時間
  if (!start || !end) {
    return NextResponse.json({ error: '缺少必要參數 (start, end)' }, { status: 400 });
  }

  const parseTime = (str: string) => {
    const y = str.substring(0, 4), m = str.substring(4, 6), d = str.substring(6, 8);
    const hr = str.substring(9, 11), min = str.substring(11, 13);
    return `${y}-${m}-${d} ${hr}:${min}:00`;
  };

  const client = new Client({ connectionString: process.env.NEON_DB_URL });
  await client.connect();

  try {
    let query = '';
    let queryParams = [parseTime(start), parseTime(end)];

    // 動態根據有沒有 deviceId 來決定 SQL 語法
    if (deviceId && deviceId.trim() !== '') {
      query = `
        SELECT 
          to_timestamp(floor(extract(epoch FROM created_at) / 300) * 300) AS minute_bucket,
          AVG(temperature) as avg_temp,
          AVG(humidity) as avg_hum
        FROM telemetry_data
        WHERE 
          created_at BETWEEN $1 AND $2
          AND device_id ILIKE $3
        GROUP BY minute_bucket
        ORDER BY minute_bucket ASC;
      `;
      queryParams.push(`%${deviceId}%`);
    } else {
      // 沒傳 deviceId 時，直接聚合該時段內的所有數據
      query = `
        SELECT 
          to_timestamp(floor(extract(epoch FROM created_at) / 300) * 300) AS minute_bucket,
          AVG(temperature) as avg_temp,
          AVG(humidity) as avg_hum
        FROM telemetry_data
        WHERE 
          created_at BETWEEN $1 AND $2
        GROUP BY minute_bucket
        ORDER BY minute_bucket ASC;
      `;
    }
    
    const result = await client.query(query, queryParams);
    return NextResponse.json(result.rows);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  } finally {
    await client.end();
  }
}