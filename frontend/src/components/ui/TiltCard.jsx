import React, { useState } from "react";

export default function TiltCard({ children, className = "", style = {}, onClick }) {
  const [transform, setTransform] = useState("perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)");
  const [glow, setGlow] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 9;
    const rotateX = (0.5 - y) * 9;
    setTransform(
      `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.018,1.018,1.018)`
    );
    setGlow({ x: Math.round(x * 100), y: Math.round(y * 100), opacity: 1 });
  };

  const handleMouseLeave = () => {
    setTransform("perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)");
    setGlow((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      className={`tilt-card ${className}`}
      style={{ ...style, transform }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      <span
        className="tilt-sheen"
        style={{
          opacity: glow.opacity,
          background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.38), transparent 60%)`,
        }}
      />
      {children}
    </div>
  );
}
