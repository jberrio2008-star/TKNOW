import React from 'react';
import AmuletCard from './AmuletCard';
import '../../styles/amulets.css';

const AmuletInventory = () => {
  const amulets = [
    {
      id: 1,
      name: 'Multiplicador de XP',
      effect: 'Aumenta 2x la experiencia obtenida',
      rarity: 'legendario',
      icon: '✨'
    },
    {
      id: 2,
      name: 'Escudo de Racha',
      effect: 'Protege tu racha si fallas una pregunta',
      rarity: 'épico',
      icon: '🛡️'
    },
    {
      id: 3,
      name: 'Segunda Oportunidad',
      effect: 'Te da una respuesta adicional',
      rarity: 'raro',
      icon: '🔄'
    },
    {
      id: 4,
      name: 'Pista Mágica',
      effect: 'Revela una pista para la pregunta',
      rarity: 'común',
      icon: '💡'
    },
    {
      id: 5,
      name: 'Lluvia de Monedas',
      effect: 'Duplica las recompensas de monedas',
      rarity: 'épico',
      icon: '💰'
    },
    {
      id: 6,
      name: 'Detector de Misiones',
      effect: 'Desbloquea misiones ocultas',
      rarity: 'legendario',
      icon: '🔍'
    }
  ];

  const amuletQuantities = {
    1: 2,
    2: 1,
    3: 5,
    4: 12,
    5: 1,
    6: 0
  };

  return (
    <div className="amulet-inventory">
      <div className="inventory-header">
        <h2>💎 INVENTARIO DE AMULETOS</h2>
        <p>Objetos mágicos para ayudarte en tu aventura</p>
      </div>

      <div className="amulets-grid">
        {amulets.map(amulet => (
          <AmuletCard
            key={amulet.id}
            amulet={amulet}
            quantity={amuletQuantities[amulet.id]}
          />
        ))}
      </div>
    </div>
  );
};

export default AmuletInventory;
