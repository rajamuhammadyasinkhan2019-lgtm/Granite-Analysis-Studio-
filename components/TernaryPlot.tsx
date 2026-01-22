
import React from 'react';
import { GraniteSample } from '../types';

interface TernaryPlotProps {
  samples: GraniteSample[];
  width?: number;
  height?: number;
}

const TernaryPlot: React.FC<TernaryPlotProps> = ({ samples, width = 400, height = 350 }) => {
  const padding = 40;
  const triWidth = width - padding * 2;
  const triHeight = height - padding * 2;
  
  // Coordinates for triangle vertices
  const Q = { x: width / 2, y: padding }; // Top
  const A = { x: padding, y: height - padding }; // Bottom Left
  const P = { x: width - padding, y: height - padding }; // Bottom Right

  const getCoordinates = (q: number, a: number, p: number) => {
    const sum = q + a + p;
    const nQ = q / sum;
    const nA = a / sum;
    const nP = p / sum;

    // x = 0.5 * (2*P + Q) / (Q + A + P) ... roughly
    // Simple Barycentric to Cartesian
    const x = nA * A.x + nP * P.x + nQ * Q.x;
    const y = nA * A.y + nP * P.y + nQ * Q.y;
    return { x, y };
  };

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-sm font-bold mb-2">QAPF Modal Classification</h3>
      <svg width={width} height={height} className="bg-white rounded shadow-inner">
        {/* Triangle Base */}
        <polygon 
          points={`${Q.x},${Q.y} ${A.x},${A.y} ${P.x},${P.y}`} 
          fill="none" 
          stroke="#ccc" 
          strokeWidth="2" 
        />
        
        {/* Grid lines - simplified */}
        <line x1={Q.x} y1={Q.y} x2={width/2} y2={height-padding} stroke="#eee" strokeDasharray="4" />

        {/* Labels */}
        <text x={Q.x} y={Q.y - 10} textAnchor="middle" className="text-xs font-bold fill-gray-700">Q (Quartz)</text>
        <text x={A.x - 5} y={A.y + 20} textAnchor="middle" className="text-xs font-bold fill-gray-700">A (Alkali-Feld)</text>
        <text x={P.x + 5} y={P.y + 20} textAnchor="middle" className="text-xs font-bold fill-gray-700">P (Plagioclase)</text>

        {/* Data Points */}
        {samples.map((s, idx) => {
          const { x, y } = getCoordinates(s.mineralogy.quartz, s.mineralogy.alkali_feldspar, s.mineralogy.plagioclase);
          return (
            <g key={s.id}>
              <circle cx={x} cy={y} r="5" fill="#3b82f6" className="hover:fill-blue-600 cursor-pointer">
                <title>{s.name}: Q={s.mineralogy.quartz} A={s.mineralogy.alkali_feldspar} P={s.mineralogy.plagioclase}</title>
              </circle>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default TernaryPlot;
