// src/app/api/devices/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { Client } from 'pg';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || ''; // 取得前端傳來的輸入關鍵字

  const client = new Client({ connectionString: process.env.NEON_DB_URL });
  await client.connect();

  try {
    // 核心 SQL：查詢不重複的 device_id，且符合模糊搜尋條件，限制最多回傳 10 筆避免效能過載
    const query = `
      SELECT DISTINCT device_id 
      FROM telemetry_data 
      WHERE device_id ILIKE $1
      ORDER BY device_id ASC
      LIMIT 10;
    `;
    
    const searchPattern = `%${q}%`;
    const result = await client.query(query, [searchPattern]);
    
    // 將結果扁平化為字串陣列，例如：["MOCK_SENSOR_01", "SENSOR_ROOM_A"]
    const devices = result.rows.map(row => row.device_id);
    
    return NextResponse.json(devices);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  } finally {
    await client.end();
  }
}