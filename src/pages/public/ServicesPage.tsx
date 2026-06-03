import { ServiceCard } from '../../components/public/ServiceCard';
import { SectionHeader } from '../../components/ui/SectionHeader';
import { libraryAccents } from '../../styles/theme';

const services = [
  { title: 'Consulta en sala', text: 'Lectura y consulta de materiales en espacios cómodos y accesibles.', accent: 'cyan' as const, index: '01' },
  { title: 'Préstamo domiciliario', text: 'Retirá libros por un plazo definido y renová cuando corresponda.', accent: 'lime' as const, index: '02' },
  { title: 'Reserva de libros', text: 'Solicitá una reserva si el ejemplar está prestado o requiere coordinación.', accent: 'yellow' as const, index: '03' },
  { title: 'Actividades culturales', text: 'Participá en talleres, clubes, charlas y exposiciones.', accent: 'magenta' as const, index: '04' },
  { title: 'Clubes de lectura', text: 'Encuentros para conversar, descubrir autores y compartir miradas.', accent: 'orange' as const, index: '05' },
  { title: 'Espacio infantil', text: 'Propuestas de lectura y creación para niñas, niños y familias.', accent: 'lime' as const, index: '06' },
  { title: 'Apoyo a estudiantes', text: 'Orientación para buscar información y materiales de estudio.', accent: 'cyan' as const, index: '07' },
  { title: 'Patrimonio local', text: 'Materiales para conocer y cuidar la memoria de Minas y Lavalleja.', accent: 'orange' as const, index: '08' },
  { title: 'Recursos digitales futuros', text: 'Base preparada para incorporar servicios digitales municipales.', accent: 'magenta' as const, index: '09' },
];

export function ServicesPage() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          kicker="Servicios"
          accent="cyan"
          as="h1"
          title="La biblioteca como infraestructura cultural"
          description="La biblioteca pública es un espacio de lectura, aprendizaje, encuentro y memoria local. Estos son los servicios que ofrece a la comunidad."
        />

        <div
          className="grid grid--3"
          style={{
            ['--feature-1' as string]: libraryAccents.lime,
          }}
        >
          {services.map((service) => (
            <ServiceCard
              key={service.title}
              title={service.title}
              text={service.text}
              index={service.index}
              accent={service.accent}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
