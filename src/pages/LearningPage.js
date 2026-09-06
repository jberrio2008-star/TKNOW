import React, { useState } from 'react';
import QuestionCard from '../components/ui/QuestionCard';
import RewardDisplay from '../components/gamification/RewardDisplay';
import '../styles/learning.css';

const LearningPage = ({ planetId }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [reward, setReward] = useState(null);
  const [stats, setStats] = useState({
    correct: 0,
    incorrect: 0,
    xpGained: 0,
    coinsGained: 0
  });

  const questions = [
    {
      text: '¿Cuál es el resultado de 15 × 8?',
      planet: 'MATHION',
      difficulty: 'Medio',
      options: ['100', '110', '120', '130'],
      correct: '120'
    },
    {
      text: '¿Qué es la fotosíntesis?',
      planet: 'GAIA',
      difficulty: 'Fácil',
      options: [
        'Proceso de respiración',
        'Proceso donde las plantas convierten luz en energía',
        'Tipo de movimiento',
        'Proceso de reproducción'
      ],
      correct: 'Proceso donde las plantas convierten luz en energía'
    },
    {
      text: '¿En qué año cayó el Muro de Berlín?',
      planet: 'CHRONOS',
      difficulty: 'Fácil',
      options: ['1987', '1988', '1989', '1990'],
      correct: '1989'
    },
    {
      text: '¿Cuál es la unidad de medida de la fuerza?',
      planet: 'NOVA',
      difficulty: 'Medio',
      options: ['Watts', 'Newton', 'Joules', 'Pascales'],
      correct: 'Newton'
    },
    {
      text: '¿Cuál es la palabra en inglés para "gato"?',
      planet: 'LINGUA',
      difficulty: 'Muy Fácil',
      options: ['Dog', 'Cat', 'Bird', 'Fish'],
      correct: 'Cat'
    }
  ];

  const handleAnswer = (isCorrect) => {
    setTimeout(() => {
      let xpGain = isCorrect ? 50 : 10;
      let coinsGain = isCorrect ? 25 : 5;

      setStats(prev => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        incorrect: prev.incorrect + (isCorrect ? 0 : 1),
        xpGained: prev.xpGained + xpGain,
        coinsGained: prev.coinsGained + coinsGain
      }));

      if (isCorrect) {
        setReward({
          type: 'xp',
          amount: xpGain,
          message: '¡Respuesta correcta! ¡Excelente trabajo!'
        });
      }

      setTimeout(() => {
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
      }, 1000);
    }, 1000);
  };

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="learning-page">
      <div className="learning-header">
        <button className="back-btn">← Volver</button>
        <h1>🌌 Desafío Educativo</h1>
        <div className="learning-stats">
          <span>✓ {stats.correct}</span>
          <span>✗ {stats.incorrect}</span>
        </div>
      </div>

      <div className="progress-section">
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <span className="progress-text">
          Pregunta {currentQuestionIndex + 1} de {questions.length}
        </span>
      </div>

      <QuestionCard 
        question={currentQuestion}
        onAnswer={handleAnswer}
      />

      {reward && (
        <RewardDisplay 
          reward={reward}
          onClose={() => setReward(null)}
        />
      )}

      {currentQuestionIndex === questions.length - 1 && stats.correct > 0 && (
        <div className="completion-card">
          <h2>¡Desafío Completado!</h2>
          <div className="completion-stats">
            <div className="stat">
              <h3>{stats.correct}</h3>
              <p>Correctas</p>
            </div>
            <div className="stat">
              <h3>{stats.xpGained}</h3>
              <p>XP Ganados</p>
            </div>
            <div className="stat">
              <h3>{stats.coinsGained}</h3>
              <p>Monedas</p>
            </div>
          </div>
          <button className="next-btn">Siguiente Desafío</button>
        </div>
      )}
    </div>
  );
};

export default LearningPage;
