import { institutionalContact } from '../../lib/config';

export function ContactPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="page-title" style={{ marginBottom: 24 }}><h1>Contacto</h1><p>Comunicate con la biblioteca para consultas sobre catálogo, préstamos, actividades o accesibilidad.</p></div>
        <div className="panel-card">
          <p><strong>Biblioteca:</strong> {institutionalContact.libraryName}</p>
          <p><strong>Institución:</strong> {institutionalContact.institution}</p>
          <p><strong>Dirección:</strong> {institutionalContact.address}</p>
          <p><strong>Teléfono:</strong> {institutionalContact.phone}</p>
          <p><strong>Email:</strong> {institutionalContact.email}</p>
          <p><strong>Horarios:</strong> {institutionalContact.hours}</p>
        </div>
      </div>
    </section>
  );
}