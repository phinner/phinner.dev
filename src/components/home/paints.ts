import type { Paint } from "./sky/draw";

// Custom properties from Home.module.css, grouped the way the drawings want them.

export const nearCloud: Paint = {
  top: "--near-top",
  base: "--near-base",
  edge: "--near-edge",
  light: "--near-light",
  outline: 8,
};

export const midCloud: Paint = {
  top: "--mid-top",
  base: "--mid-base",
  edge: "--mid-edge",
  light: "--mid-light",
};

export const softCloud: Paint = {
  top: "--soft-top",
  base: "--soft-base",
  light: "--soft-light",
};

export const backBank: Paint = { top: "--bank-back-top", base: "--bank-back-base" };

export const midBank: Paint = {
  top: "--bank-mid-top",
  base: "--bank-mid-base",
  edge: "--bank-mid-edge",
  light: "--bank-mid-light",
  outline: 8,
};

export const frontBank: Paint = {
  top: "--bank-front-top",
  base: "--cloudland",
  edge: "--bank-front-edge",
  light: "--bank-front-light",
  outline: 8,
};

export const horizonBank: Paint = { top: "--horizon-top", base: "--horizon-base" };
