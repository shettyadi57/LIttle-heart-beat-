import React from 'react';

interface Reading {
  timestamp: number;
  value: number;
}

interface HealthChartProps {
  readings: Reading[];
  color?: string;
  label?: string;
  unit?: string;
}

export default function HealthChart({ readings, color = '#F06292', label = 'Trend', unit = '' }: HealthChartProps) {
  if (readings.length < 2) {
    return (
      <div className="h-40 flex items-center justify-center bg-gray-50 rounded-2xl border border-dashed border-gray-100 p-4">
        <p className="text-gray-400 text-xs font-semibold text-center">
          📈 Log at least 2 readings to see your weekly trend chart
        </p>
      </div>
    );
  }

  // Sort by timestamp
  const sorted = [...readings].sort((a, b) => a.timestamp - b.timestamp).slice(-7);

  // Chart dimensions
  const width = 300;
  const height = 120;
  const padding = 20;

  const xRange = width - padding * 2;
  const yRange = height - padding * 2;

  // Min and Max values
  const values = sorted.map(r => r.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const valRange = maxVal - minVal || 10;

  // Map coordinates
  const points = sorted.map((r, i) => {
    const x = padding + (i / (sorted.length - 1)) * xRange;
    // Invert Y coordinate so higher values are higher up
    const y = padding + yRange - ((r.value - minVal) / valRange) * yRange;
    return { x, y, value: r.value, date: new Date(r.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) };
  });

  // SVG Path definition
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    pathD += ` L ${points[i].x} ${points[i].y}`;
  }

  return (
    <div className="bg-white rounded-[24px] p-4 shadow-sm border border-gray-50">
      <div className="flex justify-between items-baseline mb-2">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</span>
        <span className="text-sm font-black" style={{ color }}>
          Latest: {values[values.length - 1]} {unit}
        </span>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          {/* Grid lines */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#F9FAFB" strokeWidth="1" />
          <line x1={padding} y1={padding + yRange / 2} x2={width - padding} y2={padding + yRange / 2} stroke="#F9FAFB" strokeWidth="1" />
          <line x1={padding} y1={padding + yRange} x2={width - padding} y2={padding + yRange} stroke="#F9FAFB" strokeWidth="1" />

          {/* Area under curve */}
          <path
            d={`${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`}
            fill={`${color}10`}
          />

          {/* Trend line */}
          <path
            d={pathD}
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points */}
          {points.map((p, i) => (
            <g key={i} className="group">
              <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill={color}
                stroke="white"
                strokeWidth="1.5"
                className="transition-all hover:r-6 cursor-pointer"
              />
              {/* Tooltip on hover */}
              <text
                x={p.x}
                y={p.y - 8}
                textAnchor="middle"
                fontSize="8"
                fontWeight="bold"
                fill={color}
                className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity"
              >
                {p.value}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="flex justify-between mt-2 px-2">
        <span className="text-[9px] text-gray-400 font-bold">{points[0].date}</span>
        <span className="text-[9px] text-gray-400 font-bold">{points[points.length - 1].date}</span>
      </div>
    </div>
  );
}
