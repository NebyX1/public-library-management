export const appConfig = {
  appName: import.meta.env.VITE_APP_NAME ?? 'Biblioteca Casa de la Cultura de Minas',
  apiUrl: import.meta.env.VITE_API_URL ?? '',
  defaultMapLat: Number(import.meta.env.VITE_DEFAULT_MAP_LAT ?? -34.3759),
  defaultMapLng: Number(import.meta.env.VITE_DEFAULT_MAP_LNG ?? -55.2377),
  defaultMapZoom: Number(import.meta.env.VITE_DEFAULT_MAP_ZOOM ?? 14),
};

export const institutionalContact = {
  libraryName: 'Biblioteca Casa de la Cultura de Minas',
  institution: 'Intendencia Departamental de Lavalleja',
  address: 'Casa de la Cultura de Minas, Lavalleja, Uruguay',
  phone: 'Teléfono a confirmar',
  email: 'biblioteca@lavalleja.gub.uy',
  hours: 'Lunes a viernes, horario a confirmar',
};