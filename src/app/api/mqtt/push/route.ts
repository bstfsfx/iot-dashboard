import { NextRequest, NextResponse } from 'next/server';
import mqtt from 'mqtt';

// MQTT credentials - kept server-side only
const MQTT_BROKER_URL = process.env.MQTT_BROKER_URL || process.env.NEXT_PUBLIC_MQTT_WS_URL;
const MQTT_USER = process.env.MQTT_USER;
const MQTT_PSW = process.env.MQTT_PSW;

export async function POST(request: NextRequest) {
  try {
    const { action, value, device_id, topic } = await request.json();

    if (!action) {
      return NextResponse.json({ error: 'Missing action parameter' }, { status: 400 });
    }

    // Connect to MQTT broker with server-side credentials
    const client = mqtt.connect(MQTT_BROKER_URL!, {
      username: MQTT_USER,
      password: MQTT_PSW,
      reconnectPeriod: 5000,
      connectTimeout: 10000,
    });

    // Wrap connection in promise to handle async
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('MQTT connection timeout')), 10000);
      
      client.on('connect', () => {
        clearTimeout(timeout);
        resolve();
      });
      client.on('error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });

    // Prepare message based on action
    let message = {};
    switch (action) {
      case 'ALARM_ACK':
        message = { action: 'ALARM_ACK', value: value || '10S_MUTE', device_id: device_id || 'SENSOR_01' };
        break;
      case 'SET_THRESHOLD':
        message = { action: 'SET_THRESHOLD', temp_upper: value?.tempUpper, temp_lower: value?.tempLower };
        break;
      case 'BUZZER_CTRL':
        message = { action: 'BUZZER_CTRL', value: value ? 'ON' : 'OFF' };
        break;
      default:
        message = { action, value, device_id };
    }

    // Publish to specified topic or default to 'control'
    const publishTopic = topic || 'control';
    
    await new Promise<void>((resolve, reject) => {
      client.publish(publishTopic, JSON.stringify(message), { qos: 1 }, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    client.end();

    return NextResponse.json({ success: true, action, message });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// GET to check MQTT connection status
export async function GET() {
  try {
    const client = mqtt.connect(MQTT_BROKER_URL!, {
      username: MQTT_USER,
      password: MQTT_PSW,
      reconnectPeriod: 0,
    });

    const connected = await new Promise<boolean>((resolve) => {
      const timeout = setTimeout(() => resolve(false), 5000);
      client.on('connect', () => {
        clearTimeout(timeout);
        resolve(true);
      });
      client.on('error', () => {
        clearTimeout(timeout);
        resolve(false);
      });
    });

    client.end();

    return NextResponse.json({ 
      status: connected ? 'connected' : 'disconnected',
      broker: MQTT_BROKER_URL ? 'configured' : 'missing'
    });
  } catch (err: any) {
    return NextResponse.json({ status: 'error', message: err.message }, { status: 500 });
  }
}