import React, { useState } from 'react';
import PlanetCard from './PlanetCard';
import '../../styles/planets.css';

const PlanetsExplorer = () => {
  const [selectedPlanet, setSelectedPlanet] = useState(null);

  const planets = [
    {
      id: 'terra',
      name: 'TERRA',
      description: 'Cultura y conocimiento general',
      progress: 65,
      color: '#4CAF50'
    },
    {
      id: 'nova',
      name: 'NOVA',
      description: 'Ciencia y experimentos',
      progress: 45,
      color: '#2196F3'
    },
    {
      id: 'chronos',
      name: 'CHRONOS',
      description: 'Historia y civilizaciones',
      progress: 78,
      color: '#FF9800'
    },
    {
      id: 'gaia',
      name: 'GAIA',
      description: 'Biología y naturaleza',
      progress: 52,
      color: '#8BC34A'
    },
    {
      id: 'mathion',
      name: 'MATHION',
      description: 'Matemáticas y lógica',
      progress: 88,
      color: '#9C27B0'
    },
    {
      id: 'lingua',
      name: 'LINGUA',
      description: 'Inglés y lenguajes',
      progress: 34,
      color: '#F44336'
    },
    {
      id: 'atlas',
      name: 'ATLAS',
      description: 'Geografía y mapas',
      progress: 61,
      color: '#00BCD4'
    }
  ];

  return (
    <div className="planets-explorer">
      <div className="planets-header">
        <h2>🌌 UNIVERSO DEL CONOCIMIENTO</h2>
        <p>Explora los 7 planetas y domina todas las materias</p>
      </div>
      
      <div className="planets-grid">
        {planets.map(planet => (
          <PlanetCard
            key={planet.id}
            planet={planet}
            onClick={() => setSelectedPlanet(planet)}
          />
        ))}
      </div>

      {selectedPlanet && (
        <div className="planet-detail-modal">
          <div className="modal-content">
            <button 
              className="close-btn" 
              onClick={() => setSelectedPlanet(null)}
            >
              ✕
            </button>
            <h2>{selectedPlanet.name}</h2>
            <p>{selectedPlanet.description}</p>
            <button className="explore-btn">Explorar Planeta</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanetsExplorer;
