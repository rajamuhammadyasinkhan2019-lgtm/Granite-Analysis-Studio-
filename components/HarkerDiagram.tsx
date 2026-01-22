
import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Label } from 'recharts';
// Import GeochemicalData to correctly type the axis keys
import { GraniteSample, GeochemicalData } from '../types';

interface HarkerDiagramProps {
  samples: GraniteSample[];
  // Fix: Interfaces do not have a prototype. Use keyof GeochemicalData for type-safe property access.
  xAxis: keyof GeochemicalData;
  yAxis: keyof GeochemicalData;
}

const HarkerDiagram: React.FC<HarkerDiagramProps> = ({ samples, xAxis, yAxis }) => {
  const data = samples.map(s => ({
    // Simplified access using the correctly typed keys
    x: s.geochemistry[xAxis],
    y: s.geochemistry[yAxis],
    name: s.name
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" dataKey="x" name={xAxis.toString()}>
            <Label value={xAxis.toString().toUpperCase()} offset={-10} position="insideBottom" />
          </XAxis>
          <YAxis type="number" dataKey="y" name={yAxis.toString()}>
            <Label value={yAxis.toString().toUpperCase()} angle={-90} position="insideLeft" />
          </YAxis>
          <Tooltip cursor={{ strokeDasharray: '3 3' }} />
          <Scatter name="Granite Samples" data={data} fill="#8884d8" />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HarkerDiagram;
