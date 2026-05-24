'use client';

import { createContext } from 'react';

import type { StarshipContextValue } from '../types';

export const StarshipContext = createContext<StarshipContextValue | null>(null);
