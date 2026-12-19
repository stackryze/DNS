import { createContext, useContext } from 'react';

export const AppUserContext = createContext(null);

export const useAppUser = () => useContext(AppUserContext);
