import { Link } from 'react-router-dom';
import { libraryAccents } from '../../styles/theme';

const items = [
  {
    to: '/catalogo',
    title: 'Catálogo',
    text: 'Explorá libros, autores, categorías y colecciones de la biblioteca.',
    accent: 'lime' as const,
  },
  {
    to: '/prestamos',
    title: 'Préstamos',
    text: 'Conocé cómo solicitar, renovar y devolver libros en la Casa de la Cultura.',
    accent: 'yellow' as const,
  },
  {
    to: '/actividades',
    title: 'Actividades',
    text: 'Talleres, charlas, clubes de lectura y propuestas culturales vivas.',
    accent: 'magenta' as const,
  },
  {
    to: '/ubicaciones',
    title: 'Ubicaciones',
    text: 'Encontrá las salas, sectores y puntos de retiro de ejemplares.',
    accent: 'orange' as const,
  },
];

export function QuickAccessGrid() {
  return (
    <div className="grid grid--4">
      {items.map((item, index) => (
        <Link
          className="quick-card"
          key={item.to}
          to={item.to}
          style={{ ['--card-accent' as string]: libraryAccents[item.accent] }}
        >
          <span className="quick-card__index">
            0{index + 1} / Acceso
          </span>
          <span className="quick-card__title">{item.title}</span>
          <span className="quick-card__text">{item.text}</span>
          <span className="quick-card__arrow">Entrar →</span>
        </Link>
      ))}
    </div>
  );
}
