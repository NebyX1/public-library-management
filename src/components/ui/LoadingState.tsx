import { Spinner } from '@fluentui/react-components';

interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Cargando información...' }: LoadingStateProps) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <div>
        <Spinner label={label} />
      </div>
    </div>
  );
}
