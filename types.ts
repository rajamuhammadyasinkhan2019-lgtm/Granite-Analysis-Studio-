
export enum AppMode {
  DASHBOARD = 'DASHBOARD',
  EXPLORER = 'EXPLORER',
  ANALYSIS = 'ANALYSIS',
  FIELD_WORK = 'FIELD_WORK',
  AI_INSIGHTS = 'AI_INSIGHTS'
}

export interface GraniteSample {
  id: string;
  name: string;
  location: {
    lat: number;
    lng: number;
  };
  formation: string;
  age: number; // Ma
  collector: string;
  geochemistry: GeochemicalData;
  mineralogy: MineralogicalData;
  texture: string;
}

export interface GeochemicalData {
  sio2: number;
  tio2: number;
  al2o3: number;
  fe2o3: number;
  mgo: number;
  cao: number;
  na2o: number;
  k2o: number;
  p2o5: number;
  rb?: number;
  sr?: number;
  y?: number;
  zr?: number;
  ba?: number;
}

export interface MineralogicalData {
  quartz: number;
  alkali_feldspar: number;
  plagioclase: number;
  biotite: number;
  amphibole: number;
}

export interface AnalysisResult {
  id: string;
  timestamp: string;
  type: string;
  summary: string;
}
