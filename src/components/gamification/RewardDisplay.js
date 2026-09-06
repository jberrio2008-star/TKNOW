import React, { useState } from 'react';
import '../../styles/gamification.css';

const RewardDisplay = ({ reward, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  const handleClose = () => {
    setIsVisible(false);
    onClose?.();
  };

  if (!isVisible) return null;

  return (
    <div className="reward-popup">
      <div className="reward-content">
        <button className="reward-close" onClick={handleClose}>✕</button>
        
        <div className="reward-icon">
          {reward.type === 'xp' && '⭐'}
          {reward.type === 'coins' && '💰'}
          {reward.type === 'amulet' && '💎'}
          {reward.type === 'mascot' && '👽'}
        </div>

        <h2 className="reward-title">
          {reward.type === 'xp' && `+${reward.amount} XP`}
          {reward.type === 'coins' && `+${reward.amount} MONEDAS`}
          {reward.type === 'amulet' && `¡NUEVO AMULETO!`}
          {reward.type === 'mascot' && `¡NUEVA MASCOTA!`}
        </h2>

        <p className="reward-message">{reward.message}</p>

        <button className="reward-btn" onClick={handleClose}>
          ¡GENIAL!
        </button>
      </div>
    </div>
  );
};

export default RewardDisplay;
