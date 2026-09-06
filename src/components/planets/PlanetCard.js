import React from 'react';
import '../../styles/planets.css';

const PlanetCard = ({ planet, onClick }) => {
  const planetEmojis = {
    terra: '🌍',
    nova: '🔬',
    chronos: '⏳',
    gaia: '🌱',
    mathion: '➗',
    lingua: '🗣️',
    atlas: '🗺️'
  };

  return (
    <div className="planet-card" onClick={onClick}>
      <div className="planet-emoji">{planetEmojis[planet.id]}</div>
      <h3>{planet.name}</h3>
      <p className="planet-description">{planet.description}</p>
      <div className="planet-progress">
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${planet.progress}%` }}
          ></div>
        </div>
        <span>{planet.progress}%</span>
      </div>
    </div>
  );
};

export default PlanetCard;
