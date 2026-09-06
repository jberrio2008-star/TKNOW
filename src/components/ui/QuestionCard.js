import React, { useState } from 'react';
import '../../styles/ui.css';

const QuestionCard = ({ question, onAnswer }) => {
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);

  const handleAnswer = (option) => {
    if (!answered) {
      setSelected(option);
      setAnswered(true);
      onAnswer(option === question.correct);
    }
  };

  return (
    <div className="question-card">
      <div className="question-header">
        <span className="planet-badge">{question.planet}</span>
        <span className="difficulty">Dificultad: {question.difficulty}</span>
      </div>

      <div className="question-body">
        <h2>{question.text}</h2>
        
        <div className="options">
          {question.options.map((option, index) => (
            <button
              key={index}
              className={`option ${
                selected === option ? 'selected' : ''
              } ${
                answered && option === question.correct ? 'correct' : ''
              } ${
                answered && option !== question.correct && selected === option ? 'incorrect' : ''
              }`}
              onClick={() => handleAnswer(option)}
              disabled={answered}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {answered && (
        <div className={`answer-feedback ${selected === question.correct ? 'correct' : 'incorrect'}`}>
          {selected === question.correct ? (
            <>
              <span className="feedback-icon">✓</span>
              <span className="feedback-text">¡RESPUESTA CORRECTA!</span>
              <span className="reward">+50 XP</span>
            </>
          ) : (
            <>
              <span className="feedback-icon">✗</span>
              <span className="feedback-text">Respuesta incorrecta</span>
              <span className="correct-answer">Respuesta: {question.correct}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionCard;
