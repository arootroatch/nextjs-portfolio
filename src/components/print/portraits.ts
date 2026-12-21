/*
 * The cutout photos for the card front. Each was cut out of its photo, color
 * graded toward the card's plum (the -graded file; the other is ungraded),
 * and given a sticker-style outline traced from the cutout at its framed size:
 * retrace the outline if the cutout or its width here changes much.
 */
import type { ImageMetadata } from 'astro';
import type { photos } from '../../data/card-fronts.mjs';
import smiling from '../../assets/print/alex-cutout-smiling-graded.png';
import smilingOutline from '../../assets/print/alex-outline-smiling.json';
import laptop from '../../assets/print/alex-cutout-laptop-graded.png';
import laptopOutline from '../../assets/print/alex-outline-laptop.json';
import laptopPlum from '../../assets/print/alex-cutout-laptop-plum-graded.png';
import field from '../../assets/print/alex-cutout-field-graded.png';
import fieldOutline from '../../assets/print/alex-outline-field.json';
import standing from '../../assets/print/alex-cutout-standing-graded.png';
import standingOutline from '../../assets/print/alex-outline-standing.json';
import standing2 from '../../assets/print/alex-cutout-standing2-graded.png';
import standing2Outline from '../../assets/print/alex-outline-standing2.json';

export type Photo = (typeof photos)[number];

interface Portrait {
  image: ImageMetadata;
  outline: { viewBox: string; d: string };
  // Framing in inches: how wide the cutout is drawn (larger = closer in), and
  // where its top-left corner sits from the sheet's corner, bleed included.
  width: number;
  left: number;
  top: number;
}

export const portraits: Record<Photo, Portrait> = {
  // public/img/hero-portrait.jpg
  smiling: { image: smiling, outline: smilingOutline, width: 2.35, left: 1.69, top: 0.125 },
  // At the picnic table with coffee and the stickered laptop
  // (biz card prospects/AfterlightImage 4.JPG), framed shoulders-up: the left
  // shoulder just clears the email line, and the hair just reaches the safe line.
  laptop: { image: laptop, outline: laptopOutline, width: 2.4, left: 1.97, top: 0.14 },
  // The same photo with only the jacket and sweater recoloured plum brown, so
  // the orange leather stops fighting the plum card. Same shape, so it shares
  // the laptop outline and framing.
  'laptop-plum': { image: laptopPlum, outline: laptopOutline, width: 2.4, left: 1.97, top: 0.14 },
  // Crouching in the field (biz card prospects/AfterlightImage 18.jpg). The photo's bottom edge
  // must stay past the bleed.
  field: { image: field, outline: fieldOutline, width: 2.05, left: 2.16, top: 0.46 },
  // Standing straight on: the smiling photo's pose straightened in Gemini
  // (biz card prospects/Gemini_Generated_Image_2a1f4a37f59fabfe.jpeg), about 450 dpi
  // here. The photo's bottom edge must stay past the bleed.
  standing: { image: standing, outline: standingOutline, width: 2.15, left: 1.92, top: -0.02 },
  // The same pose with the jacket straightened too, also from Gemini
  // (biz card prospects/Gemini_Generated_Image_2a08b57563d8cb93.jpeg).
  standing2: { image: standing2, outline: standing2Outline, width: 2.15, left: 1.91, top: -0.02 },
};
