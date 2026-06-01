import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from '@fluentui/react-components';
import { SearchRegular } from '@fluentui/react-icons';
import { motion } from 'framer-motion';

export function HeroSearch() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const submit = () => {
    const params = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
    navigate(`/catalogo${params}`);
  };

  return (
    <section className="hero">
      <motion.div className="hero__content" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <div className="hero__eyebrow">Casa de la Cultura de Minas</div>
        <h1>Biblioteca Casa de la Cultura de Minas</h1>
        <p>Buscá libros, descubrí actividades culturales y encontrá ejemplares disponibles en los espacios culturales de Lavalleja.</p>
        <div className="hero-search" role="search">
          <Input
            size="large"
            aria-label="Buscar en el catálogo"
            contentBefore={<SearchRegular />}
            placeholder="Título, autor, ISBN o tema"
            value={query}
            onChange={(_, data) => setQuery(data.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') submit(); }}
          />
          <Button appearance="primary" size="large" onClick={submit}>Buscar en catálogo</Button>
          <Button appearance="secondary" size="large" onClick={() => navigate('/actividades')}>Ver actividades</Button>
        </div>
      </motion.div>
    </section>
  );
}