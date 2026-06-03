import { institutionalContact } from '../../lib/config';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { libraryAccents } from '../../styles/theme';

const contactInfo = [
  { label: 'Biblioteca', value: institutionalContact.libraryName, accent: 'lime' as const },
  { label: 'Institución', value: institutionalContact.institution, accent: 'cyan' as const },
  { label: 'Dirección', value: institutionalContact.address, accent: 'orange' as const },
  { label: 'Teléfono', value: institutionalContact.phone, accent: 'yellow' as const },
  { label: 'Email', value: institutionalContact.email, accent: 'magenta' as const },
  { label: 'Horarios', value: institutionalContact.hours, accent: 'cyan' as const },
];

export function ContactPage() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          kicker="Hablemos"
          accent="cyan"
          as="h1"
          title="Contacto y canales de la biblioteca"
          description="Comunicate con la biblioteca para consultas sobre catálogo, préstamos, actividades o accesibilidad. Estamos para ayudarte."
        />

        <div className="grid grid--3">
          {contactInfo.map((item) => (
            <article
              key={item.label}
              className="feature-card"
              style={{ ['--card-accent' as string]: libraryAccents[item.accent] }}
            >
              <span className="service-card__icon">{item.label.slice(0, 2).toUpperCase()}</span>
              <h3
                style={{
                  fontFamily: 'var(--bk-font-mono)',
                  fontSize: 11,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--bk-text-3)',
                }}
              >
                {item.label}
              </h3>
              <p className="feature-card__text">{item.value}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
