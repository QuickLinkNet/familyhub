import jonas from '../assets/jonas.webp';
import lina from '../assets/lina.webp';
import miriam from '../assets/miriam.webp';
import paul from '../assets/paul.webp';
import type { Who } from './looks';

/** Porträts der Figuren als kleine Bilder: so gibt es sie schon, bevor die 3D-Bahn geladen ist. */
export const FACES: Record<Who, string> = { miriam, jonas, paul, lina };
