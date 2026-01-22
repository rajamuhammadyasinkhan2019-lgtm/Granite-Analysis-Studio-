
import { GraniteSample } from './types';

export const SAMPLE_DATA: GraniteSample[] = [
  {
    id: 'GR-001',
    name: 'El Capitan Pluton',
    location: { lat: 37.734, lng: -119.637 },
    formation: 'Sierra Nevada Batholith',
    age: 103,
    collector: 'Dr. J. Doe',
    texture: 'Porphyritic',
    geochemistry: {
      sio2: 72.4, tio2: 0.2, al2o3: 14.5, fe2o3: 1.8, mgo: 0.5,
      cao: 1.9, na2o: 3.8, k2o: 4.2, p2o5: 0.05,
      rb: 150, sr: 300, y: 15, zr: 120, ba: 600
    },
    mineralogy: {
      quartz: 35, alkali_feldspar: 30, plagioclase: 25, biotite: 8, amphibole: 2
    }
  },
  {
    id: 'GR-002',
    name: 'Stone Mountain',
    location: { lat: 33.806, lng: -84.145 },
    formation: 'Piedmont Province',
    age: 300,
    collector: 'Prof. Granite',
    texture: 'Equigranular',
    geochemistry: {
      sio2: 75.1, tio2: 0.1, al2o3: 13.2, fe2o3: 1.2, mgo: 0.3,
      cao: 1.1, na2o: 3.5, k2o: 4.8, p2o5: 0.03,
      rb: 210, sr: 150, y: 22, zr: 90, ba: 450
    },
    mineralogy: {
      quartz: 40, alkali_feldspar: 45, plagioclase: 10, biotite: 4, amphibole: 1
    }
  },
  {
    id: 'GR-003',
    name: 'Cornubian Granite',
    location: { lat: 50.150, lng: -5.050 },
    formation: 'Variscan Orogeny',
    age: 280,
    collector: 'Dr. Smith',
    texture: 'Megacrystic',
    geochemistry: {
      sio2: 68.5, tio2: 0.4, al2o3: 15.8, fe2o3: 3.2, mgo: 1.1,
      cao: 2.5, na2o: 3.2, k2o: 4.5, p2o5: 0.15,
      rb: 180, sr: 420, y: 18, zr: 150, ba: 800
    },
    mineralogy: {
      quartz: 25, alkali_feldspar: 35, plagioclase: 30, biotite: 7, amphibole: 3
    }
  }
];

export const GEO_MARKERS = [
  'SiO2', 'TiO2', 'Al2O3', 'Fe2O3', 'MgO', 'CaO', 'Na2O', 'K2O', 'P2O5'
];
