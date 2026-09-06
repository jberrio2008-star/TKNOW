import React, { useState } from 'react';
import PlanetsExplorer from '../components/planets/PlanetsExplorer';
import MascotsCollection from '../components/mascots/MascotsCollection';
import AmuletInventory from '../components/amulets/AmuletInventory';
import XPBar from '../components/gamification/XPBar';
import StreakCounter from '../components/gamification/StreakCounter';
import Achievement from '../components/gamification/Achievement';
import QuestionCard from '../components/ui/QuestionCard';
import TournamentRanking from '../components/ui/TournamentRanking';
import Avatar from '../components/ui/Avatar';
import '../styles/index.css';

const HomePage = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [userLevel, setUserLevel] = useState(12);
  const [userXP, setUserXP] = useState(750);
  const [userCoins, setUserCoins] = useState(3450);
  const [streakDays, setStreakDays] = useState(30);

  const achievements = [
    {
      name: 'Primeros Pasos',
      description: 'Responde tu primera pregunta correctamente',
      icon: '🎯',
      xpReward: 10
    },
    {
      name: 'Matemático',
      description: 'Completa 10 preguntas de MATHION',
      icon: '➗',
      xpReward: 50
    },
    {
      name: 'Racha Semanal',
      description: 'Mantén una racha de 7 días',
      icon: '🔥',
      xpReward: 100
    },
    {
      name: 'Coleccionista',
      description: 'Desbloquea todas las mascotas',
      icon: '👽',
      xpReward: 200
    }
  ];

  const question = {
    text: '¿Cuál es la capital de Francia?',
    planet: 'ATLAS',
    difficulty: 'Fácil',
    options: ['París', 'Lyon', 'Marsella', 'Nice'],
    correct: 'París'
  };

  return (
    <div className="home-page">
      <nav className="navbar">
        <div className="navbar-brand">
          <h1>🚀 TKNOW</h1>
          <span className="tagline">El Universo del Conocimiento</span>
        </div>
        
        <div className="navbar-menu">
          <button 
            className={currentPage === 'home' ? 'active' : ''}
            onClick={() => setCurrentPage('home')}
          >
            🏠 Inicio
          </button>
          <button 
            className={currentPage === 'planets' ? 'active' : ''}
            onClick={() => setCurrentPage('planets')}
          >
            🌌 Planetas
          </button>
          <button 
            className={currentPage === 'mascots' ? 'active' : ''}
            onClick={() => setCurrentPage('mascots')}
          >
            👽 Mascotas
          </button>
          <button 
            className={currentPage === 'amulets' ? 'active' : ''}
            onClick={() => setCurrentPage('amulets')}
          >
            💎 Amuletos
          </button>
        </div>
      </nav>

      <main className="main-content">
        {currentPage === 'home' && (
          <div className="home-section">
            <div className="hero-banner">
              <div className="hero-content">
                <h2>Bienvenido a TKNOW</h2>
                <p>Tu aventura educativa comienza aquí. Explora el universo, aprende nuevas cosas y conviértete en un maestro del conocimiento.</p>
                <button 
                  className="cta-button"
                  onClick={() => setCurrentPage('planets')}
                >
                  Comienza tu Aventura
                </button>
              </div>
              <div className="hero-graphic">
                <div className="floating-planet">🌍</div>
                <div className="floating-mascot">👽</div>
                <div className="floating-star">⭐</div>
              </div>
            </div>

            <div className="stats-section">
              <Avatar 
                name="Alex Studio"
                level={userLevel}
                currentXP={userXP}
                coinsBalance={userCoins}
              />
              
              <XPBar 
                currentXP={userXP}
                requiredXP={1000}
                level={userLevel}
              />

              <StreakCounter 
                days={streakDays}
                milestone={30}
              />
            </div>

            <div className="achievements-section">
              <h2>🏆 Logros Desbloqueados</h2>
              <div className="achievements-list">
                {achievements.map((achievement, index) => (
                  <Achievement
                    key={index}
                    achievement={achievement}
                    unlocked={index < 2}
                  />
                ))}
              </div>
            </div>

            <div className="tournament-section">
              <TournamentRanking />
            </div>
          </div>
        )}

        {currentPage === 'planets' && <PlanetsExplorer />}
        {currentPage === 'mascots' && <MascotsCollection />}
        {currentPage === 'amulets' && <AmuletInventory />}
      </main>

      <footer className="footer">
        <p>© 2024 TKNOW - Juega. Aprende. Explora.</p>
      </footer>
    </div>
  );
};

export default HomePage;
