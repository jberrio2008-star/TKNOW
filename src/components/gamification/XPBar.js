import React from 'react';
import '../../styles/gamification.css';

const XPBar = ({ currentXP, requiredXP, level }) => {
  const percentage = (currentXP / requiredXP) * 100;

  return (
    <div className="xp-bar-container">
      <div className="xp-info">
        <h3>NIVEL {level}</h3>
        <span className="xp-text">{currentXP} / {requiredXP} XP</span>
      </div>
      
      <div className="xp-bar">
        <div 
          className="xp-fill" 
          style={{ width: `${percentage}%` }}
        >
          <span className="xp-percentage">{Math.round(percentage)}%</span>
        </div>
      </div>

      <div className="next-level">
        {Math.round((requiredXP - currentXP) / 10)} preguntas para el siguiente nivel
      </div>
    </div>
  );
};

export default XPBar;
