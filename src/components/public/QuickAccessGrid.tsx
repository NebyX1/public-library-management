import { Link } from 'react-router-dom';

const items = [
  { to: '/catalogo', title: 'Catálogo', text: 'Explorá libros, autores y colecciones.' },
  { to: '/prestamos', title: 'Préstamos', text: 'Conocé cómo solicitar y renovar libros.' },
  { to: '/actividades', title: 'Actividades', text: 'Talleres, charlas y encuentros culturales.' },
  { to: '/ubicaciones', title: 'Ubicación y horarios', text: 'Encontrá dónde retirar o consultar ejemplares.' },
];

export function QuickAccessGrid() {
  return (
    <div className="quick-grid">
      {items.map((item) => (
        <Link className="quick-card" key={item.to} to={item.to}>
          <strong>{item.title}</strong>
          <p>{item.text}</p>
        </Link>
      ))}
    </div>
  );
}