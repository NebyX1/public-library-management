import { ServiceCard } from '../../components/public/ServiceCard';

const services = [
  ['Consulta en sala', 'Lectura y consulta de materiales en espacios cómodos y accesibles.'],
  ['Préstamo domiciliario', 'Retirá libros por un plazo definido y renová cuando corresponda.'],
  ['Reserva de libros', 'Solicitá una reserva si el ejemplar está prestado o requiere coordinación.'],
  ['Actividades culturales', 'Participá en talleres, clubes, charlas y exposiciones.'],
  ['Clubes de lectura', 'Encuentros para conversar, descubrir autores y compartir miradas.'],
  ['Espacio infantil', 'Propuestas de lectura y creación para niñas, niños y familias.'],
  ['Apoyo a estudiantes', 'Orientación para buscar información y materiales de estudio.'],
  ['Patrimonio local', 'Materiales para conocer y cuidar la memoria de Minas y Lavalleja.'],
  ['Recursos digitales futuros', 'Base preparada para incorporar servicios digitales municipales.'],
];

export function ServicesPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="page-title" style={{ marginBottom: 24 }}><h1>Servicios</h1><p>La biblioteca pública es un espacio de lectura, aprendizaje, encuentro y memoria local.</p></div>
        <div className="service-grid">{services.map(([title, text]) => <ServiceCard key={title} title={title} text={text} />)}</div>
      </div>
    </section>
  );
}