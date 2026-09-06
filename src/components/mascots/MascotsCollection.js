import React from 'react';
import MascotCard from './MascotCard';
import '../../styles/mascots.css';

const MascotsCollection = () => {
  const mascots = [
    {
      id: 'mathion',
      name: 'CALCULON',
      specialty: 'Especialista en Matemáticas',
      level: 12,
      experience: 75,
      power: 85,
      defense: 70
    },
    {
      id: 'nova',
      name: 'SCIENTIA',
      specialty: 'Experta en Ciencia',
      level: 8,
      experience: 45,
      power: 78,
      defense: 68
    },
    {
      id: 'chronos',
      name: 'TEMPUS',
      specialty: 'Guardián de la Historia',
      level: 15,
      experience: 90,
      power: 82,
      defense: 75
    },
    {
      id: 'gaia',
      name: 'VITALIA',
      specialty: 'Maestra de la Biología',
      level: 10,
      experience: 55,
      power: 76,
      defense: 72
    },
    {
      id: 'lingua',
      name: 'POLYGLOT',
      specialty: 'Maestro de Idiomas',
      level: 5,
      experience: 20,
      power: 70,
      defense: 65
    },
    {
      id: 'atlas',
      name: 'NAVIGATOR',
      specialty: 'Explorador de Mundos',
      level: 11,
      experience: 68,
      power: 80,
      defense: 71
    }
  ];

  return (
    <div className="mascots-collection">
      <div className="collection-header">
        <h2>👽 MIS MASCOTAS ESPACIALES</h2>
        <p>Mis compañeras de aventura en el universo del conocimiento</p>
      </div>

      <div className="mascots-grid">
        {mascots.map(mascot => (
          <MascotCard key={mascot.id} mascot={mascot} />
        ))}
      </div>

      <div className="collection-stats">
        <div className="stat-box">
          <h3>6/7</h3>
          <p>Mascotas Desbloqueadas</p>
        </div>
        <div className="stat-box">
          <h3>61</h3>
          <p>Nivel Promedio</p>
        </div>
        <div className="stat-box">
          <h3>🏆</h3>
          <p>Maestra de Mascotas</p>
        </div>
      </div>
    </div>
  );
};

export default MascotsCollection;
