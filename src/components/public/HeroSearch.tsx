import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SearchRegular, ArrowRightRegular } from '@fluentui/react-icons';

interface HeroSearchProps {
  defaultValue?: string;
  compact?: boolean;
}

export function HeroSearch({ defaultValue = '', compact = false }: HeroSearchProps) {
  const [query, setQuery] = useState(defaultValue);
  const navigate = useNavigate();

  const submit = (event?: React.FormEvent) => {
    event?.preventDefault();
    const params = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
    navigate(`/catalogo${params}`);
  };

  return (
    <section className="hero" aria-label="Búsqueda principal">
      <div className="hero__blocks" aria-hidden>
        <div className="hero__block hero__block--a" />
        <div className="hero__block hero__block--b" />
        <div className="hero__block hero__block--c" />
        <div className="hero__block hero__block--d" />
        <div className="hero__block hero__block--e" />
      </div>

      <div className="hero__content">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{ display: 'grid', gap: 'var(--bk-space-6)' }}
        >
          <span className="hero__eyebrow">Casa de la Cultura · Minas</span>

          <h1 className="hero__title">
            Libros, memoria <em>local</em> y cultura <em>viva</em> para una nueva generación de lectores.
          </h1>

          <p className="hero__lede">
            {compact
              ? 'Explorá el catálogo y encontrá tu próxima lectura.'
              : 'Biblioteca Casa de la Cultura de Minas. Buscá por título, autor, ISBN o tema, descubrí actividades culturales y encontrá ejemplares disponibles en los espacios de Lavalleja.'}
          </p>

          <form
            className="hero-search"
            role="search"
            aria-label="Buscar en el catálogo"
            onSubmit={submit}
          >
            <label className="hero-search__input">
              <span className="hero-search__input-icon" aria-hidden>
                <SearchRegular fontSize={20} />
              </span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') submit();
                }}
                placeholder="Título, autor, ISBN o tema…"
                aria-label="Buscar en el catálogo"
              />
            </label>
            <button type="submit" className="hero-search__submit">
              Buscar libro
              <ArrowRightRegular fontSize={16} />
            </button>
          </form>

          <div className="hero__ctas">
            <button
              type="button"
              className="hero__cta hero__cta--primary"
              onClick={() => navigate('/catalogo')}
              style={{ ['--cta-accent' as string]: 'var(--bk-text-invert)' }}
            >
              Explorar catálogo
            </button>
            <button
              type="button"
              className="hero__cta"
              onClick={() => navigate('/actividades')}
              style={{ ['--cta-accent' as string]: 'var(--accent-magenta)' }}
            >
              Ver actividades
            </button>
          </div>

          <div className="hero__meta" aria-hidden>
            <span className="hero__meta-item">Lectura pública</span>
            <span className="hero__meta-item">Patrimonio</span>
            <span className="hero__meta-item">Cultura abierta</span>
            <span className="hero__meta-item">Minas · Uruguay</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
