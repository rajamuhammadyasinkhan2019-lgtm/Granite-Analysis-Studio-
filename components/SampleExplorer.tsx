
import React, { useState } from 'react';
import { GraniteSample } from '../types';

interface SampleExplorerProps {
  samples: GraniteSample[];
  onSelect: (sample: GraniteSample) => void;
}

const SampleExplorer: React.FC<SampleExplorerProps> = ({ samples, onSelect }) => {
  const [filter, setFilter] = useState('');

  const filtered = samples.filter(s => 
    s.name.toLowerCase().includes(filter.toLowerCase()) || 
    s.formation.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="bg-white p-4 rounded shadow-sm border border-gray-200">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Sample Explorer</h2>
        <input 
          type="text" 
          placeholder="Filter samples..." 
          className="px-3 py-1 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="text-left py-2 px-3">ID</th>
              <th className="text-left py-2 px-3">Name</th>
              <th className="text-left py-2 px-3">Formation</th>
              <th className="text-left py-2 px-3">SiO2%</th>
              <th className="text-left py-2 px-3">Age (Ma)</th>
              <th className="text-right py-2 px-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id} className="border-b hover:bg-gray-50 transition-colors">
                <td className="py-2 px-3 font-mono">{s.id}</td>
                <td className="py-2 px-3 font-medium">{s.name}</td>
                <td className="py-2 px-3 text-gray-600">{s.formation}</td>
                <td className="py-2 px-3">{s.geochemistry.sio2}</td>
                <td className="py-2 px-3">{s.age}</td>
                <td className="py-2 px-3 text-right">
                  <button 
                    onClick={() => onSelect(s)}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SampleExplorer;
