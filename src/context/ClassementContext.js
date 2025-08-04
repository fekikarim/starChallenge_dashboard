import React, { createContext, useContext, useState, useCallback } from 'react';

const ClassementContext = createContext();

export const useClassement = () => {
  const context = useContext(ClassementContext);
  if (!context) {
    throw new Error('useClassement must be used within a ClassementProvider');
  }
  return context;
};

export const ClassementProvider = ({ children }) => {
  const [updateTrigger, setUpdateTrigger] = useState(0);
  const [lastUpdate, setLastUpdate] = useState(null);

  // Fonction pour déclencher une mise à jour du classement
  const triggerClassementUpdate = useCallback((challengeId, reason = 'performance_change') => {
    console.log(`[ClassementContext] Déclenchement de la mise à jour du classement pour le challenge ${challengeId}, raison: ${reason}`);
    setUpdateTrigger(prev => prev + 1);
    setLastUpdate({
      timestamp: new Date(),
      challengeId,
      reason
    });
  }, []);

  // Fonction pour notifier qu'une performance a été modifiée
  const notifyPerformanceChange = useCallback((participantId, action = 'update') => {
    console.log(`[ClassementContext] Performance ${action} pour le participant ${participantId}`);
    // On peut ajouter ici une logique pour identifier le challenge du participant
    // Pour l'instant, on déclenche une mise à jour générale
    triggerClassementUpdate('all', `performance_${action}`);
  }, [triggerClassementUpdate]);

  const value = {
    updateTrigger,
    lastUpdate,
    triggerClassementUpdate,
    notifyPerformanceChange
  };

  return (
    <ClassementContext.Provider value={value}>
      {children}
    </ClassementContext.Provider>
  );
};

export default ClassementContext;
