import { Link } from 'react-router-dom';
import { institutionalContact } from '../../lib/config';
import { libraryAccents } from '../../styles/theme';

const linkColumns = [
  {
    title: 'Catálogo y lectura',
    accent: 'lime' as const,
    items: [
      { to: '/catalogo', label: 'Catálogo público' },
      { to: '/prestamos', label: 'Solicitar préstamo' },
      { to: '/actividades', label: 'Actividades culturales' },
      { to: '/servicios', label: 'Servicios' },
    ],
  },
  {
    title: 'Espacios',
    accent: 'cyan' as const,
    items: [
      { to: '/ubicaciones', label: 'Ubicaciones' },
      { to: '/contacto', label: 'Contacto' },
      { to: '/servicios', label: 'Consulta en sala' },
      { to: '/servicios', label: 'Espacio infantil' },
    ],
  },
  {
    title: 'Institucional',
    accent: 'magenta' as const,
    items: [
      { to: '/contacto', label: 'Accesibilidad' },
      { to: '/contacto', label: 'Políticas de uso' },
      { to: '/contacto', label: 'Protección de datos' },
      { to: '/contacto', label: 'Redes y comunidad' },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div>
            <h2 className="footer__title">
              Una <em>biblioteca</em> pública, cultural y viva.
            </h2>
            <p className="footer__lede">
              {institutionalContact.libraryName}. Un espacio de lectura,
              aprendizaje, encuentro y memoria local para Minas y Lavalleja.
            </p>
            <div className="footer__tag-row">
              <span className="badge badge--lime">Lectura pública</span>
              <span className="badge badge--cyan">Patrimonio</span>
              <span className="badge badge--magenta">Cultura viva</span>
            </div>
          </div>
          <div style={{ minWidth: 240 }}>
            <span
              className="section-heading__kicker"
              style={{ color: 'var(--bk-text-3)' }}
            >
              Suscribite a la agenda
            </span>
            <p
              style={{
                color: 'var(--bk-text-2)',
                fontSize: 13,
                marginTop: 8,
                marginBottom: 12,
                maxWidth: '32ch',
              }}
            >
              Recibí semanalmente las actividades y novedades de la biblioteca.
            </p>
            <Link
              to="/actividades"
              className="hero__cta"
              style={{
                ['--cta-accent' as string]: libraryAccents.lime,
                padding: '10px 18px',
                fontSize: 12,
              }}
            >
              Ver agenda
            </Link>
          </div>
        </div>

        <div className="footer__grid">
          <div className="footer__col footer__col-brand">
            <div className="footer__col-brand-mark">
              <span aria-hidden>◼</span>
              <strong>{institutionalContact.libraryName}</strong>
            </div>
            <p>{institutionalContact.institution}</p>
            <p style={{ marginTop: 12, color: 'var(--bk-text-3)', fontSize: 12 }}>
              Plataforma digital de la biblioteca pública municipal.
            </p>
          </div>
          {linkColumns.map((column) => (
            <div
              key={column.title}
              className="footer__col"
              style={{ ['--col-accent' as string]: libraryAccents[column.accent] }}
            >
              <h3>{column.title}</h3>
              <ul>
                {column.items.map((item, index) => (
                  <li key={`${item.label}-${index}`}>
                    <Link to={item.to}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer__bottom">
          <span>© {year} {institutionalContact.institution}</span>
          <span className="footer__bottom-meta">
            Plataforma cultural · construida con software libre
          </span>
          <span>
            <Link to="/contacto" style={{ color: 'var(--bk-text-2)' }}>
              Contacto
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
