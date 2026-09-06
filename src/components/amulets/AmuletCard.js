import React from 'react';
import '../../styles/amulets.css';

const AmuletCard = ({ amulet, quantity }) => {
  return (
    <div className="amulet-card">
      <div className="amulet-visual">
        <span className="amulet-icon">💎</span>
        <span className="amulet-quantity">{quantity}</span>
      </div>

      <div className="amulet-details">
        <h4>{amulet.name}</h4>
        <p className="amulet-effect">{amulet.effect}</p>
        <div className="amulet-rarity">
          <span className={`rarity ${amulet.rarity}`}>
            {amulet.rarity.toUpperCase()}
          </span>
        </div>
      </div>

      <button className="use-amulet-btn">Usar</button>
    </div>
  );
};

export default AmuletCard;
