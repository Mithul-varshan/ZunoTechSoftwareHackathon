import { useRef, useState } from 'react';
import './TiltCard.css';

export default function TiltCard({ children, className = '', maxTilt = 7 }) {
  const cardRef = useRef(null);
  const [transformStyle, setTransformStyle] = useState(
    'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
  );
  const [mousePos, setMousePos] = useState({ x: '50%', y: '50%' });

  function handleMouseMove(e) {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -maxTilt;
    const rotateY = ((x - centerX) / centerX) * maxTilt;

    setMousePos({ x: `${x}px`, y: `${y}px` });
    setTransformStyle(
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`
    );
  }

  function handleMouseLeave() {
    setTransformStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  }

  return (
    <div
      ref={cardRef}
      className={`tilt-card ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: transformStyle,
        '--mouse-x': mousePos.x,
        '--mouse-y': mousePos.y,
      }}
    >
      <div className="tilt-card__spotlight" aria-hidden="true" />
      <div className="tilt-card__inner">{children}</div>
    </div>
  );
}

