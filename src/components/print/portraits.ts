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
import field from '../../assets/print/alex-cutout-field-graded.png';
import fieldOutline from '../../assets/print/alex-outline-field.json';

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
  // Crouching in the field (biz card prospects/AfterlightImage 18.jpg). The photo's bottom edge
  // must stay past the bleed.
  field: { image: field, outline: fieldOutline, width: 2.05, left: 2.16, top: 0.46 },
};
