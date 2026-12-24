/** Effects that follow the pointer run only for a mouse or trackpad, and not
 *  when the visitor prefers less motion. */
export const canFollow = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
