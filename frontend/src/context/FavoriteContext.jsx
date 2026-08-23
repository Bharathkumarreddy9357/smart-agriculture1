import React, { createContext, useState, useEffect, useContext } from 'react';

const FavoriteContext = createContext(null);

export const FavoriteProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('gpcu_favorites');
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (err) {
        console.error('Error parsing favorites:', err);
      }
    }
  }, []);

  const addFavorite = (equipmentId) => {
    if (!favorites.includes(equipmentId)) {
      const updated = [...favorites, equipmentId];
      setFavorites(updated);
      localStorage.setItem('gpcu_favorites', JSON.stringify(updated));
    }
  };

  const removeFavorite = (equipmentId) => {
    const updated = favorites.filter((id) => id !== equipmentId);
    setFavorites(updated);
    localStorage.setItem('gpcu_favorites', JSON.stringify(updated));
  };

  const isFavorite = (equipmentId) => {
    return favorites.includes(equipmentId);
  };

  return (
    <FavoriteContext.Provider
      value={{
        favorites,
        addFavorite,
        removeFavorite,
        isFavorite,
      }}
    >
      {children}
    </FavoriteContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoriteContext);
export default FavoriteContext;
