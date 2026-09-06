import { useState, useCallback } from 'react';

const useUserProgress = (initialData = {}) => {
  const [userData, setUserData] = useState({
    level: initialData.level || 1,
    totalXP: initialData.totalXP || 0,
    coins: initialData.coins || 0,
    streakDays: initialData.streakDays || 0,
    lastActivityDate: initialData.lastActivityDate || new Date(),
    mascots: initialData.mascots || [],
    amulets: initialData.amulets || {},
    achievements: initialData.achievements || [],
    planetsProgress: initialData.planetsProgress || {},
    questionsSolved: initialData.questionsSolved || 0,
    correctAnswers: initialData.correctAnswers || 0,
    totalTime: initialData.totalTime || 0,
    ...initialData
  });

  const addXP = useCallback((amount) => {
    setUserData(prev => ({
      ...prev,
      totalXP: prev.totalXP + amount
    }));
  }, []);

  const addCoins = useCallback((amount) => {
    setUserData(prev => ({
      ...prev,
      coins: prev.coins + amount
    }));
  }, []);

  const unlockMascot = useCallback((mascotId) => {
    setUserData(prev => ({
      ...prev,
      mascots: [...new Set([...prev.mascots, mascotId])]
    }));
  }, []);

  const addAmulet = useCallback((amuletId, quantity = 1) => {
    setUserData(prev => ({
      ...prev,
      amulets: {
        ...prev.amulets,
        [amuletId]: (prev.amulets[amuletId] || 0) + quantity
      }
    }));
  }, []);

  const unlockAchievement = useCallback((achievementId) => {
    setUserData(prev => ({
      ...prev,
      achievements: [...new Set([...prev.achievements, achievementId])]
    }));
  }, []);

  const updateStreakDays = useCallback((days) => {
    setUserData(prev => ({
      ...prev,
      streakDays: days
    }));
  }, []);

  const updatePlanetProgress = useCallback((planetId, progress) => {
    setUserData(prev => ({
      ...prev,
      planetsProgress: {
        ...prev.planetsProgress,
        [planetId]: progress
      }
    }));
  }, []);

  const recordAnswer = useCallback((isCorrect) => {
    setUserData(prev => ({
      ...prev,
      questionsSolved: prev.questionsSolved + 1,
      correctAnswers: isCorrect ? prev.correctAnswers + 1 : prev.correctAnswers
    }));
  }, []);

  return {
    userData,
    setUserData,
    addXP,
    addCoins,
    unlockMascot,
    addAmulet,
    unlockAchievement,
    updateStreakDays,
    updatePlanetProgress,
    recordAnswer
  };
};

export default useUserProgress;
