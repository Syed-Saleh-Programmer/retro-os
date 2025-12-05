'use client';

export default function CRTEffects() {
  return (
    <div className="fixed inset-0 pointer-events-none z-[9999]">
      {/* Scanlines */}
      <div 
        className="absolute inset-0 scanlines"
        style={{
          background: `repeating-linear-gradient(
            0deg,
            rgba(0, 0, 0, 0.15),
            rgba(0, 0, 0, 0.15) 1px,
            transparent 1px,
            transparent 2px
          )`
        }}
      />
      
      {/* Flicker overlay */}
      <div className="absolute inset-0 flicker" />
    </div>
  );
}
