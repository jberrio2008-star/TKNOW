import React from 'react';
import '../../styles/ui.css';

const TournamentRanking = () => {
  const ranking = [
    {
      rank: 1,
      name: 'Alex Studio',
      score: 4850,
      avatar: '🧑‍🚀',
      isYou: true
    },
    {
      rank: 2,
      name: 'Luna Explorer',
      score: 4720,
      avatar: '👩‍🚀'
    },
    {
      rank: 3,
      name: 'Nova Genius',
      score: 4680,
      avatar: '👨‍🔬'
    },
    {
      rank: 4,
      name: 'Cosmos Scholar',
      score: 4510,
      avatar: '👩‍🎓'
    },
    {
      rank: 5,
      name: 'Galaxy Master',
      score: 4390,
      avatar: '🧑‍💼'
    }
  ];

  return (
    <div className="tournament-ranking">
      <div className="ranking-header">
        <h2>🏆 TORNEO EDUCATIVO</h2>
        <span className="tournament-period">Esta Semana</span>
      </div>

      <div className="ranking-list">
        {ranking.map((player) => (
          <div 
            key={player.rank} 
            className={`ranking-item ${player.isYou ? 'you' : ''}`}
          >
            <div className="rank-badge">{player.rank}</div>
            <div className="player-info">
              <span className="player-avatar">{player.avatar}</span>
              <span className="player-name">{player.name}</span>
            </div>
            <div className="player-score">{player.score} pts</div>
            {player.isYou && <span className="you-badge">TÚ</span>}
          </div>
        ))}
      </div>

      <button className="tournament-btn">Ver Reglas del Torneo</button>
    </div>
  );
};

export default TournamentRanking;
