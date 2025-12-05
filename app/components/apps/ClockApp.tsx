'use client';

import { useEffect, useState } from 'react';

export default function ClockApp() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    // Initialize time immediately
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setTime(`${hours}:${minutes}:${seconds}`);
    };

    // Set initial time
    updateTime();

    // Update time every second
    const interval = setInterval(updateTime, 1000);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 bg-white gap-4">
      <div className="text-7xl font-light text-gray-900 font-mono tracking-tight">
        {time || '00:00:00'}
      </div>
      <div className="text-sm text-gray-500 font-medium">
        {new Date().toLocaleDateString('en-US', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}
      </div>
    </div>
  );
}
