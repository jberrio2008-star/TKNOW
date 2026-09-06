import React from 'react';
import '../../styles/mascots.css';

const MascotCard = ({ mascot }) => {
  const mascotEmojis = {
    mathion: '🤖',
    nova: '🧪',
    chronos: '⚔️',
    gaia: '🦋',
    lingua: '🦜',
    atlas: '🧭',
    terra: '👾'
  };

  return (
    <div className="mascot-card">
      <div className="mascot-avatar">
        <span className="mascot-emoji">{mascotEmojis[mascot.id]}</span>
      </div>
      
      <div className="mascot-info">
        <h3>{mascot.name}</h3>
        <p className="mascot-specialty">{mascot.specialty}</p>
        
        <div className="mascot-level">
          <span>Nivel {mascot.level}</span>
          <div className="level-bar">
            <div 
              className="level-fill" 
              style={{ width: `${mascot.experience}%` }}
            ></div>
          </div>
        </div>

        <div className="mascot-stats">
          <div className="stat">
            <span>⭐ {mascot.power}</span>
          </div>
          <div className="stat">
            <span>💪 {mascot.defense}</span>
          </div>
        </div>

        <button className="mascot-btn">Ver Detalles</button>
      </div>
    </div>
  );
};

export default MascotCard;
