// Datos de logros
export const ACHIEVEMENTS = [
  {
    id: 'first_step',
    name: 'Primeros Pasos',
    description: 'Responde tu primera pregunta correctamente',
    icon: '🎯',
    xpReward: 10,
    condition: { type: 'questions_correct', count: 1 }
  },
  {
    id: 'mathematician',
    name: 'Matemático',
    description: 'Completa 10 preguntas de MATHION',
    icon: '➗',
    xpReward: 50,
    condition: { type: 'planet_questions', planet: 'mathion', count: 10 }
  },
  {
    id: 'scientist',
    name: 'Científico',
    description: 'Completa 10 preguntas de NOVA',
    icon: '🔬',
    xpReward: 50,
    condition: { type: 'planet_questions', planet: 'nova', count: 10 }
  },
  {
    id: 'historian',
    name: 'Historiador',
    description: 'Completa 10 preguntas de CHRONOS',
    icon: '⚔️',
    xpReward: 50,
    condition: { type: 'planet_questions', planet: 'chronos', count: 10 }
  },
  {
    id: 'biologist',
    name: 'Biólogo',
    description: 'Completa 10 preguntas de GAIA',
    icon: '🌿',
    xpReward: 50,
    condition: { type: 'planet_questions', planet: 'gaia', count: 10 }
  },
  {
    id: 'linguist',
    name: 'Lingüista',
    description: 'Completa 10 preguntas de LINGUA',
    icon: '🗣️',
    xpReward: 50,
    condition: { type: 'planet_questions', planet: 'lingua', count: 10 }
  },
  {
    id: 'geographer',
    name: 'Geógrafo',
    description: 'Completa 10 preguntas de ATLAS',
    icon: '🗺️',
    xpReward: 50,
    condition: { type: 'planet_questions', planet: 'atlas', count: 10 }
  },
  {
    id: 'week_streak',
    name: 'Racha Semanal',
    description: 'Mantén una racha de 7 días',
    icon: '🔥',
    xpReward: 100,
    condition: { type: 'streak', days: 7 }
  },
  {
    id: 'month_streak',
    name: 'Racha Mensual',
    description: 'Mantén una racha de 30 días',
    icon: '🌟',
    xpReward: 250,
    condition: { type: 'streak', days: 30 }
  },
  {
    id: 'collector',
    name: 'Coleccionista',
    description: 'Desbloquea todas las mascotas',
    icon: '👽',
    xpReward: 200,
    condition: { type: 'mascots_collected', count: 7 }
  },
  {
    id: 'all_planets',
    name: 'Explorador del Universo',
    description: 'Completa desafíos en todos los planetas',
    icon: '🌌',
    xpReward: 500,
    condition: { type: 'all_planets' }
  },
  {
    id: 'level_10',
    name: 'Nivel 10',
    description: 'Alcanza el nivel 10',
    icon: '⭐',
    xpReward: 150,
    condition: { type: 'level', level: 10 }
  },
  {
    id: 'level_25',
    name: 'Nivel 25',
    description: 'Alcanza el nivel 25',
    icon: '✨',
    xpReward: 300,
    condition: { type: 'level', level: 25 }
  },
  {
    id: 'tournament_winner',
    name: 'Campeón de Torneos',
    description: 'Gana un torneo educativo',
    icon: '🏆',
    xpReward: 400,
    condition: { type: 'tournament_won' }
  }
];

export const getAchievementById = (id) => {
  return ACHIEVEMENTS.find(achievement => achievement.id === id);
};

export const getAchievementsByCategory = (category) => {
  const categoryMap = {
    planets: ['mathematician', 'scientist', 'historian', 'biologist', 'linguist', 'geographer'],
    streaks: ['week_streak', 'month_streak'],
    milestones: ['level_10', 'level_25', 'collector']
  };
  
  return ACHIEVEMENTS.filter(achievement => 
    categoryMap[category]?.includes(achievement.id)
  );
};
