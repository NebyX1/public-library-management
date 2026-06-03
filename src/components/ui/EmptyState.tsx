import { Button, Text } from '@fluentui/react-components';
import { BookRegular } from '@fluentui/react-icons';

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="state-box">
      <div>
        <span className="state-box__icon" aria-hidden>
          <BookRegular fontSize={24} />
        </span>
        <Text block weight="semibold" size={500} className="state-box__title">{title}</Text>
        {description ? <Text block className="state-box__desc">{description}</Text> : null}
        {actionLabel && onAction ? (
          <Button
            appearance="primary"
            style={{
              marginTop: 16,
              borderRadius: 0,
              background: 'var(--accent-lime)',
              color: 'var(--bk-text-invert)',
              border: '1px solid var(--accent-lime)',
            }}
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
