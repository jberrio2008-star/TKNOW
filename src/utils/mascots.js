// Datos de mascotas espaciales
export const MASCOTS = [
  {
    id: 'calculon',
    name: 'CALCULON',
    specialty: 'Especialista en Matemáticas',
    planet: 'mathion',
    emoji: '🤖',
    skills: ['Cálculo Rápido', 'Resolución de Problemas', 'Lógica'],
    power: 85,
    defense: 70,
    baseXP: 0
  },
  {
    id: 'scientia',
    name: 'SCIENTIA',
    specialty: 'Experta en Ciencia',
    planet: 'nova',
    emoji: '🧪',
    skills: ['Análisis', 'Experimentación', 'Hipótesis'],
    power: 78,
    defense: 68,
    baseXP: 0
  },
  {
    id: 'tempus',
    name: 'TEMPUS',
    specialty: 'Guardián de la Historia',
    planet: 'chronos',
    emoji: '⚔️',
    skills: ['Memoria Histórica', 'Cronología', 'Contexto'],
    power: 82,
    defense: 75,
    baseXP: 0
  },
  {
    id: 'vitalia',
    name: 'VITALIA',
    specialty: 'Maestra de la Biología',
    planet: 'gaia',
    emoji: '🦋',
    skills: ['Conocimiento Biológico', 'Ecología', 'Evolución'],
    power: 76,
    defense: 72,
    baseXP: 0
  },
  {
    id: 'polyglot',
    name: 'POLYGLOT',
    specialty: 'Maestro de Idiomas',
    planet: 'lingua',
    emoji: '🦜',
    skills: ['Vocabulario', 'Gramática', 'Pronunciación'],
    power: 70,
    defense: 65,
    baseXP: 0
  },
  {
    id: 'navigator',
    name: 'NAVIGATOR',
    specialty: 'Explorador de Mundos',
    planet: 'atlas',
    emoji: '🧭',
    skills: ['Navegación', 'Mapas', 'Orientación'],
    power: 80,
    defense: 71,
    baseXP: 0
  },
  {
    id: 'cosmos',
    name: 'COSMOS',
    specialty: 'Sabio del Conocimiento General',
    planet: 'terra',
    emoji: '👾',
    skills: ['Erudición', 'Cultura', 'Sabiduría'],
    power: 75,
    defense: 70,
    baseXP: 0
  }
];

export const getMascotById = (id) => {
  return MASCOTS.find(mascot => mascot.id === id);
};

export const getMascotsByPlanet = (planetId) => {
  return MASCOTS.filter(mascot => mascot.planet === planetId);
};
