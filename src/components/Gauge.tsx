'use client';
import { useEffect, useState } from 'react';

interface GaugeProps {
  value: number;
  min: number;
  max: number;
  label: string;
  unit: string;
  size?: number;
  thresholds?: { low: number; high: number; color?: string };
  normalColor?: string;
}

export default function Gauge({ 
  value, 
  min, 
  max, 
  label, 
  unit, 
  size = 180,
  thresholds,
  normalColor = '#22c55e'
}: GaugeProps) {
  const [animatedValue, setAnimatedValue] = useState(0);
  
  const getColor = (val: number) => {
    if (!thresholds) return normalColor;
    if (val <= thresholds.low) return '#3b82f6';
    if (val >= thresholds.high) return '#ef4444';
    return normalColor;
  };

  const color = getColor(value);
  
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcAngle = 270;
  const startAngle = 135;
  const arcLength = (arcAngle / 360) * circumference;
  const normalizedValue = Math.max(min, Math.min(max, value));
  const percentage = (normalizedValue - min) / (max - min);
  const valueArcLength = percentage * arcLength;
  const gapLength = circumference - arcLength;
  const gap1Length = gapLength / 2;
  const valueArcOffset = gap1Length + valueArcLength;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(value), 100);
    return () => clearTimeout(timer);
  }, [value]);

  const ticks = [];
  const numTicks = 9;
  for (let i = 0; i <= numTicks; i++) {
    const tickAngle = startAngle + (i / numTicks) * arcAngle;
    const tickRad = (tickAngle * Math.PI) / 180;
    const innerRadius = radius - strokeWidth / 2 - 8;
    const outerRadius = radius - strokeWidth / 2 - 2;
    const x1 = size / 2 + innerRadius * Math.cos(tickRad);
    const y1 = size / 2 + innerRadius * Math.sin(tickRad);
    const x2 = size / 2 + outerRadius * Math.cos(tickRad);
    const y2 = size / 2 + outerRadius * Math.sin(tickRad);
    const labelRadius = radius - strokeWidth / 2 + 20;
    const labelX = size / 2 + labelRadius * Math.cos(tickRad);
    const labelY = size / 2 + labelRadius * Math.sin(tickRad);
    const tickValue = min + (i / numTicks) * (max - min);
    
    ticks.push(
      <g key={i}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#6b7280" strokeWidth={i % 2 === 0 ? 2 : 1} />
        {i % 2 === 0 && (
          <text x={labelX} y={labelY} fill="#9ca3af" fontSize="10" textAnchor="middle" dominantBaseline="middle">
            {Math.round(tickValue)}
          </text>
        )}
      </g>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1f2937"
          strokeWidth={strokeWidth}
          strokeDasharray={`${arcLength} ${gapLength}`}
          strokeDashoffset={-arcLength / 2}
          strokeLinecap="round"
          transform={`rotate(${startAngle - 90} ${size / 2} ${size / 2})`}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${valueArcLength} ${circumference - valueArcLength}`}
          strokeDashoffset={-valueArcOffset}
          strokeLinecap="round"
          transform={`rotate(${startAngle - 90} ${size / 2} ${size / 2})`}
          style={{ filter: `drop-shadow(0 0 8px ${color}40)`, transition: 'stroke-dasharray 0.5s ease-out, stroke 0.3s ease' }}
        />
        {ticks}
        <text x={size / 2} y={size / 2 - 12} fill={color} fontSize="32" fontWeight="bold" textAnchor="middle" style={{ filter: `drop-shadow(0 0 10px ${color}60)` }}>
          {animatedValue.toFixed(1)}
        </text>
        <text x={size / 2} y={size / 2 + 12} fill="#9ca3af" fontSize="14" textAnchor="middle">{unit}</text>
        <text x={size / 2} y={size / 2 + 32} fill="#6b7280" fontSize="11" textAnchor="middle" fontWeight="500">{label}</text>
      </svg>
      <div className="flex items-center gap-2 mt-2">
        <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }} />
        <span className="text-xs text-gray-400 uppercase tracking-wider">
          {value <= (thresholds?.low ?? 0) ? 'LOW' : value >= (thresholds?.high ?? 100) ? 'HIGH' : 'NORMAL'}
        </span>
      </div>
    </div>
  );
}
