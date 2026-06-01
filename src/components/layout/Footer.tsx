import { NavLink } from 'react-router-dom';
import { institutionalContact } from '../../lib/config';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h2>{institutionalContact.libraryName}</h2>
            <p style={{ marginTop: 12 }}>La biblioteca pública es un espacio de lectura, aprendizaje, encuentro y memoria local para Minas y Lavalleja.</p>
          </div>
          <div>
            <h3>Contacto</h3>
            <ul>
              <li>{institutionalContact.address}</li>
              <li>{institutionalContact.phone}</li>
              <li>{institutionalContact.email}</li>
              <li>{institutionalContact.hours}</li>
            </ul>
          </div>
          <div>
            <h3>Enlaces</h3>
            <ul>
              <li><NavLink to="/catalogo">Catálogo</NavLink></li>
              <li><NavLink to="/actividades">Actividades</NavLink></li>
              <li><NavLink to="/servicios">Servicios</NavLink></li>
              <li><NavLink to="/prestamos">Préstamos</NavLink></li>
              <li><NavLink to="/contacto">Contacto</NavLink></li>
            </ul>
          </div>
          <div>
            <h3>Institucional</h3>
            <ul>
              <li>{institutionalContact.institution}</li>
              <li>Accesibilidad</li>
              <li>Políticas de uso</li>
              <li>Redes sociales</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">© {year} {institutionalContact.institution}. Plataforma de biblioteca pública municipal.</div>
      </div>
    </footer>
  );
}