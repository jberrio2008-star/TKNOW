import React from 'react';
import '../../styles/gamification.css';

const Achievement = ({ achievement, unlocked }) => {
  return (
    <div className={`achievement-card ${unlocked ? 'unlocked' : 'locked'}`}>
      <div className="achievement-icon">
        {unlocked ? achievement.icon : '🔒'}
      </div>
      
      <div className="achievement-info">
        <h4>{achievement.name}</h4>
        <p>{achievement.description}</p>
      </div>

      <div className="achievement-reward">
        <span>+{achievement.xpReward} XP</span>
      </div>
    </div>
  );
};

export default Achievement;
