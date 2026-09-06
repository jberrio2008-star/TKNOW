import React from 'react';
import '../../styles/gamification.css';

const StreakCounter = ({ days, milestone }) => {
  return (
    <div className="streak-container">
      <div className="streak-card">
        <div className="flame">🔥</div>
        <div className="streak-info">
          <h3>{days} DÍAS</h3>
          <p>Racha Actual</p>
        </div>
      </div>

      {milestone && (
        <div className="milestone-badge">
          <span>🏆 HITO: {milestone} DÍAS</span>
        </div>
      )}

      <div className="streak-message">
        ¡Sigue así! Mantén tu racha visitando todos los días.
      </div>
    </div>
  );
};

export default StreakCounter;
