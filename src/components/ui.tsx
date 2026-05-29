'use client';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'stable';
  color?: string;
}

export function StatCard({ label, value, unit, icon, trend, color = '#22c55e' }: StatCardProps) {
  return (
    <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
              {icon}
            </div>
          )}
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">{label}</p>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-white">{value}</span>
              {unit && <span className="text-gray-500 text-sm">{unit}</span>}
            </div>
          </div>
        </div>
        {trend && (
          <div className={`text-xs px-2 py-1 rounded-full ${
            trend === 'up' ? 'bg-green-500/20 text-green-400' :
            trend === 'down' ? 'bg-red-500/20 text-red-400' :
            'bg-gray-500/20 text-gray-400'
          }`}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
          </div>
        )}
      </div>
    </div>
  );
}

interface ControlCardProps {
  title: string;
  children: React.ReactNode;
}

export function ControlCard({ title, children }: ControlCardProps) {
  return (
    <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700/50 backdrop-blur-sm">
      <h3 className="text-gray-300 text-sm font-semibold uppercase tracking-wider mb-4 flex items-center gap-2">
        <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
        {title}
      </h3>
      {children}
    </div>
  );
}

interface ToggleButtonProps {
  label: string;
  enabled: boolean;
  onClick: () => void;
  enabledColor?: string;
  disabledColor?: string;
}

export function ToggleButton({ label, enabled, onClick, enabledColor = '#ef4444' }: ToggleButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-between ${
        enabled ? 'text-white' : 'text-gray-400 bg-gray-700/50'
      }`}
      style={{ 
        backgroundColor: enabled ? `${enabledColor}20` : '#374151',
        border: `2px solid ${enabled ? enabledColor : '#4b5563'}`
      }}
    >
      <span>{label}</span>
      <div 
        className="w-4 h-4 rounded-full transition-all duration-200"
        style={{ 
          backgroundColor: enabled ? enabledColor : '#6b7280',
          boxShadow: enabled ? `0 0 10px ${enabledColor}` : 'none'
        }}
      />
    </button>
  );
}

interface ActionButtonProps {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}

export function ActionButton({ label, onClick, icon, variant = 'primary', disabled }: ActionButtonProps) {
  const colors = {
    primary: { bg: '#f59e0b', hover: '#d97706', glow: 'rgba(245, 158, 11, 0.3)' },
    secondary: { bg: '#6b7280', hover: '#4b5563', glow: 'rgba(107, 114, 128, 0.3)' },
    danger: { bg: '#dc2626', hover: '#b91c1c', glow: 'rgba(220, 38, 38, 0.3)' }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
      style={{ 
        backgroundColor: colors[variant].bg,
        boxShadow: disabled ? 'none' : `0 0 20px ${colors[variant].glow}`
      }}
      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors[variant].hover}
      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors[variant].bg}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

interface RangeSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  color?: string;
}

export function RangeSlider({ label, value, min, max, step = 1, unit = '', color = '#3b82f6' }: RangeSliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-gray-400 text-xs uppercase tracking-wider">{label}</label>
        <span className="text-white font-mono text-sm" style={{ color }}>
          {value}{unit}
        </span>
      </div>
      <div className="relative h-2 bg-gray-700 rounded-full overflow-hidden">
        <div 
          className="absolute h-full rounded-full transition-all duration-200"
          style={{ 
            width: `${percentage}%`, 
            backgroundColor: color,
            boxShadow: `0 0 10px ${color}`
          }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}
