import {
  webDarkTheme,
  webLightTheme,
  type BrandVariants,
  createDarkTheme,
  createLightTheme,
} from '@fluentui/react-components';

// Paleta institucional: verde profundo, petróleo y acentos cálidos.
const idlBrand: BrandVariants = {
  10: '#071310',
  20: '#0B211C',
  30: '#10342C',
  40: '#16473C',
  50: '#1C5C4E',
  60: '#23715F',
  70: '#2F8671',
  80: '#3D9B84',
  90: '#53AF97',
  100: '#6AC3AA',
  110: '#82D3BC',
  120: '#9BE1CE',
  130: '#B6EDDD',
  140: '#D0F5EA',
  150: '#E5FAF3',
  160: '#F4FDFA',
};

export const idlLightTheme = createLightTheme(idlBrand);
export const idlDarkTheme = createDarkTheme(idlBrand);

export { webLightTheme, webDarkTheme };
