import { createContext, useContext } from 'react';
import type { PaperController } from '../index.js';
export const Context = createContext<PaperController | null>(null);
export const usePaper = () => useContext(Context);
