// Utilidades para gamificación

export const calculateXP = (difficulty) => {
  const xpMap = {
    'Muy Fácil': 10,
    'Fácil': 25,
    'Medio': 50,
    'Difícil': 100,
    'Muy Difícil': 150
  };
  return xpMap[difficulty] || 25;
};

export const calculateCoins = (difficulty) => {
  const coinsMap = {
    'Muy Fácil': 5,
    'Fácil': 12,
    'Medio': 25,
    'Difícil': 50,
    'Muy Difícil': 75
  };
  return coinsMap[difficulty] || 12;
};

export const getNextLevelXP = (level) => {
  return level * 1000 + Math.pow(level, 2) * 100;
};

export const calculateLevel = (totalXP) => {
  let level = 1;
  let xpRequired = 0;
  
  while (xpRequired + getNextLevelXP(level) < totalXP) {
    xpRequired += getNextLevelXP(level);
    level++;
  }
  
  return level;
};

export const getMilestones = (days) => {
  if (days >= 365) return '🏆 Maestro Eterno';
  if (days >= 100) return '💎 Leyenda';
  if (days >= 30) return '⭐ Campeón';
  if (days >= 7) return '🔥 Guerrero';
  return null;
};
