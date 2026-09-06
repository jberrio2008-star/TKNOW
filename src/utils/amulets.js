// Datos de amuletos
export const AMULETS = [
  {
    id: 'xp_multiplier',
    name: 'Multiplicador de XP',
    effect: 'Aumenta 2x la experiencia obtenida en el próximo desafío',
    rarity: 'legendario',
    icon: '✨',
    duration: 1,
    quantity: 0
  },
  {
    id: 'streak_shield',
    name: 'Escudo de Racha',
    effect: 'Protege tu racha si fallas una pregunta',
    rarity: 'épico',
    icon: '🛡️',
    duration: 1,
    quantity: 0
  },
  {
    id: 'second_chance',
    name: 'Segunda Oportunidad',
    effect: 'Te da una respuesta adicional en la pregunta',
    rarity: 'raro',
    icon: '🔄',
    duration: 1,
    quantity: 0
  },
  {
    id: 'magic_hint',
    name: 'Pista Mágica',
    effect: 'Revela una pista para la pregunta actual',
    rarity: 'común',
    icon: '💡',
    duration: 1,
    quantity: 0
  },
  {
    id: 'coin_rain',
    name: 'Lluvia de Monedas',
    effect: 'Duplica las recompensas de monedas en el próximo desafío',
    rarity: 'épico',
    icon: '💰',
    duration: 1,
    quantity: 0
  },
  {
    id: 'mission_detector',
    name: 'Detector de Misiones',
    effect: 'Desbloquea misiones ocultas del día',
    rarity: 'legendario',
    icon: '🔍',
    duration: 24,
    quantity: 0
  },
  {
    id: 'experience_boost',
    name: 'Impulso de Experiencia',
    effect: 'Aumenta 50% la experiencia por 24 horas',
    rarity: 'épico',
    icon: '⚡',
    duration: 24,
    quantity: 0
  },
  {
    id: 'lucky_charm',
    name: 'Amuleto de la Suerte',
    effect: 'Aumenta la probabilidad de obtener recompensas raras',
    rarity: 'raro',
    icon: '🍀',
    duration: 1,
    quantity: 0
  }
];

export const getAmuletById = (id) => {
  return AMULETS.find(amulet => amulet.id === id);
};

export const getAmuletsByRarity = (rarity) => {
  return AMULETS.filter(amulet => amulet.rarity === rarity);
};
