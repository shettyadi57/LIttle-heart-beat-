import React from 'react';
import { useAppStore } from '../store/useAppStore';

interface WaterTrackerProps {
  compact?: boolean;
}

const TARGET_GLASSES = 8;

export default function WaterTracker({ compact = false }: WaterTrackerProps) {
  const { setWaterGlasses, getTodayWater } = useAppStore();
  const today = new Date().toISOString().split('T')[0];
  const glasses = getTodayWater();

  const addGlass = () => {
    if (glasses < 12) setWaterGlasses(today, glasses + 1);
  };

  const removeGlass = () => {
    if (glasses > 0) setWaterGlasses(today, glasses - 1);
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-blue-500">💧</span>
        <span className="text-sm font-bold text-blue-700">{glasses}/{TARGET_GLASSES}</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[28px] p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">💧</span>
          <div>
            <h3 className="text-sm font-bold text-gray-800">Water Intake</h3>
            <p className="text-xs text-gray-400">Goal: {TARGET_GLASSES} glasses/day</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={removeGlass}
            className="w-8 h-8 bg-gray-100 rounded-full text-gray-500 font-bold text-lg flex items-center justify-center"
          >
            −
          </button>
          <span className="text-xl font-black text-blue-600 w-8 text-center">{glasses}</span>
          <button
            onClick={addGlass}
            className="w-8 h-8 bg-blue-500 rounded-full text-white font-bold text-lg flex items-center justify-center shadow-sm"
          >
            +
          </button>
        </div>
      </div>

      {/* Glass grid */}
      <div className="grid grid-cols-8 gap-1.5">
        {Array.from({ length: TARGET_GLASSES }, (_, i) => (
          <button
            key={i}
            onClick={() => setWaterGlasses(today, i < glasses ? i : i + 1)}
            className={`aspect-square rounded-lg flex items-center justify-center text-base transition-all ${
              i < glasses
                ? 'bg-blue-100 text-blue-500 scale-95'
                : 'bg-gray-50 text-gray-200'
            }`}
          >
            🥤
          </button>
        ))}
      </div>

      {glasses >= TARGET_GLASSES && (
        <p className="text-center text-green-600 text-xs font-bold mt-3">
          🎉 Goal achieved! Great job staying hydrated!
        </p>
      )}

      {glasses > 0 && glasses < TARGET_GLASSES && (
        <div className="mt-3">
          <div className="progress-bar">
            <div
              className="progress-fill bg-gradient-to-r from-blue-400 to-cyan-400"
              style={{ width: `${(glasses / TARGET_GLASSES) * 100}%` }}
            />
          </div>
          <p className="text-center text-blue-500 text-xs font-medium mt-1.5">
            {TARGET_GLASSES - glasses} more glass{TARGET_GLASSES - glasses !== 1 ? 'es' : ''} to go!
          </p>
        </div>
      )}
    </div>
  );
}
