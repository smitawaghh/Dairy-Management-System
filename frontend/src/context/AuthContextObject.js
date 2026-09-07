import { createContext } from 'react';

/* Split out of AuthContext.jsx so that file exports only the AuthProvider
   component (react-refresh/only-export-components requires component files
   to export components only, or Fast Refresh falls back to a full reload). */
export const AuthContext = createContext(null);
