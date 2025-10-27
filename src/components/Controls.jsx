import React from "react";
import { calculateSpeedKmH, calculateElapsedTime } from "../utils/calculations";

const Controls = ({
  currentPosition,
  currentIndex,
  routeData,
  isPlaying,
  onPlayPause,
  onReset,
  progress,
}) => {
  return (
    <div className="absolute top-4 right-4 z-[1000] p-4 bg-white shadow-xl rounded-lg w-full max-w-xs md:max-w-sm">
      <h2 className="text-lg font-bold mb-3 text-gray-800">Vehicle Status</h2>

      <div className="space-y-2 text-sm mb-4">
        <div className="flex justify-between">
          <span className="text-gray-600">Coordinates:</span>
          <span className="font-mono text-blue-600">
            {currentPosition.lat?.toFixed(6)}, {currentPosition.lng?.toFixed(6)}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Timestamp:</span>
          <span className="font-medium text-gray-700">
            {currentPosition.timestamp
              ? new Date(currentPosition.timestamp).toLocaleTimeString()
              : "N/A"}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Speed:</span>
          <span className="font-medium text-gray-700">
            {calculateSpeedKmH(currentIndex, routeData)} km/h
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Elapsed Time:</span>
          <span className="font-medium text-gray-700">
            {calculateElapsedTime(0, currentIndex, routeData)}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-600">Progress:</span>
          <span className="font-medium text-gray-700">
            {currentIndex + 1} / {routeData.length}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
        <div
          className="bg-green-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onPlayPause}
          className="flex-1 px-4 py-2 text-white font-semibold rounded-lg transition hover:opacity-90"
          style={{ backgroundColor: isPlaying ? "#ef4444" : "#22c55e" }}
        >
          {isPlaying ? "⏸️ Pause" : "▶️ Play"}
        </button>
        <button
          onClick={onReset}
          className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition"
        >
          🔄 Reset
        </button>
      </div>
    </div>
  );
};

export default Controls;
