/** Dimensões da folha A4 em px de layout (210×297mm). */
export const PAGE_WIDTH = 750;
export const PAGE_HEIGHT = Math.round((PAGE_WIDTH * 297) / 210);
export const PAGE_PADDING = 48;

/** Folga para arredondamentos de sub-pixel na medição. */
export const MARGEM_SEGURANCA = 4;

/** Id da linha-sonda usada para medir trechos de descrição. */
export const SONDA_ID = "__sonda__";

/** Espaço não separável: faz campos vazios medirem uma linha de altura. */
export const VAZIO = "\u00a0";
