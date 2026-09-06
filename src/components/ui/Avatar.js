import React from 'react';
import '../../styles/ui.css';

const Avatar = ({ name, level, currentXP, coinsBalance }) => {
  return (
    <div className="avatar-card">
      <div className="avatar-header">
        <div className="avatar-visual">
          <span className="avatar-emoji">🧑‍🚀</span>
          <span className="level-badge">{level}</span>
        </div>
        
        <div className="avatar-name">
          <h2>{name}</h2>
          <p>Explorador Espacial</p>
        </div>
      </div>

      <div className="avatar-stats">
        <div className="stat">
          <span className="stat-label">⭐ Experiencia</span>
          <span className="stat-value">{currentXP}</span>
        </div>
        <div className="stat">
          <span className="stat-label">💰 Monedas</span>
          <span className="stat-value">{coinsBalance}</span>
        </div>
      </div>

      <button className="customize-avatar-btn">Personalizar Avatar</button>
    </div>
  );
};

export default Avatar;
