import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Text, Button } from '@fluentui/react-components';
import { BookDismissRegular } from '@fluentui/react-icons';
import { libraryAccents } from '../styles/theme';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'var(--bk-ink)',
        position: 'relative',
        overflow: 'hidden',
        padding: 24,
        textAlign: 'center',
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, var(--bk-hairline-soft) 1px, transparent 1px), linear-gradient(to bottom, var(--bk-hairline-soft) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, #000, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, #000, transparent 80%)',
        }}
      />
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(800px 400px at 50% 50%, rgba(255, 46, 138, 0.06), transparent 60%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          position: 'relative',
          zIndex: 1,
          maxWidth: 480,
        }}
      >
        <div
          style={{
            width: 96,
            height: 96,
            background: 'var(--bk-surface)',
            border: '1px solid var(--bk-hairline-strong)',
            display: 'grid',
            placeItems: 'center',
            position: 'relative',
          }}
        >
          <span
            aria-hidden
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: 12,
              height: 12,
              background: libraryAccents.magenta,
            }}
          />
          <BookDismissRegular style={{ fontSize: 40, color: 'var(--bk-text-3)' }} />
        </div>
        <span
          className="section-heading__kicker"
          style={{ color: libraryAccents.magenta }}
        >
          Error 404
        </span>
        <Text
          weight="bold"
          style={{
            fontFamily: 'var(--bk-font-display)',
            fontSize: 'clamp(4rem, 12vw, 7rem)',
            lineHeight: 0.95,
            color: 'var(--bk-text)',
          }}
        >
          404
        </Text>
        <Text
          style={{
            fontFamily: 'var(--bk-font-display)',
            fontSize: 'clamp(1.4rem, 3vw, 2rem)',
            color: 'var(--bk-text)',
          }}
        >
          Página no encontrada
        </Text>
        <Text style={{ color: 'var(--bk-text-3)', maxWidth: '40ch' }}>
          La página que buscás no existe o fue movida. Volvé al catálogo o al inicio
          para seguir explorando la biblioteca.
        </Text>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
          <Button
            appearance="primary"
            onClick={() => navigate('/catalogo')}
            style={{
              borderRadius: 0,
              background: libraryAccents.lime,
              color: libraryAccents.ink,
              border: `1px solid ${libraryAccents.lime}`,
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            Ir al catálogo
          </Button>
          <Button
            appearance="subtle"
            onClick={() => navigate('/')}
            style={{ borderRadius: 0, border: '1px solid var(--bk-hairline-strong)' }}
          >
            Volver al inicio
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
