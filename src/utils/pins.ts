export const ALL_PINS = 0b1111111111; // 1023

export const toMask = (pins: number[]) =>
  pins.reduce((mask, pin) => mask | (1 << (pin - 1)), 0);

export const fromMask = (mask: number) =>
  Array.from({ length: 10 }, (_, i) => i + 1).filter(
    (pin) => mask & (1 << (pin - 1)),
  );
