import { createContext } from 'react';

/* Split out of LanguageContext.jsx so that file exports only the
   LanguageProvider component (react-refresh/only-export-components requires
   component files to export components only, or Fast Refresh falls back to
   a full page reload). */
export const LanguageContext = createContext(null);
