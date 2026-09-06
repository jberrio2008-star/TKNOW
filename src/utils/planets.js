// Datos de planetas
export const PLANETS = [
  {
    id: 'terra',
    name: 'TERRA',
    description: 'Cultura y conocimiento general',
    emoji: '🌍',
    color: '#4CAF50',
    topics: ['Historia', 'Cultura', 'Sociedad', 'Tradiciones']
  },
  {
    id: 'nova',
    name: 'NOVA',
    description: 'Ciencia y experimentos',
    emoji: '🔬',
    color: '#2196F3',
    topics: ['Física', 'Química', 'Biología', 'Astronomía']
  },
  {
    id: 'chronos',
    name: 'CHRONOS',
    description: 'Historia y civilizaciones',
    emoji: '⏳',
    color: '#FF9800',
    topics: ['Historia Antigua', 'Medieval', 'Moderna', 'Contemporánea']
  },
  {
    id: 'gaia',
    name: 'GAIA',
    description: 'Biología y naturaleza',
    emoji: '🌱',
    color: '#8BC34A',
    topics: ['Biología', 'Ecología', 'Botánica', 'Zoología']
  },
  {
    id: 'mathion',
    name: 'MATHION',
    description: 'Matemáticas y lógica',
    emoji: '➗',
    color: '#9C27B0',
    topics: ['Aritmética', 'Álgebra', 'Geometría', 'Estadística']
  },
  {
    id: 'lingua',
    name: 'LINGUA',
    description: 'Inglés y lenguajes',
    emoji: '🗣️',
    color: '#F44336',
    topics: ['Vocabulario', 'Gramática', 'Conversación', 'Pronunciación']
  },
  {
    id: 'atlas',
    name: 'ATLAS',
    description: 'Geografía y mapas',
    emoji: '🗺️',
    color: '#00BCD4',
    topics: ['Geografía Física', 'Política', 'Clima', 'Continentes']
  }
];

export const getPlanetById = (id) => {
  return PLANETS.find(planet => planet.id === id);
};

export const getAllPlanets = () => {
  return PLANETS;
};
