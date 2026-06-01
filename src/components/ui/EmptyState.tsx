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
        <BookRegular style={{ fontSize: 42, color: '#7b8a82', marginBottom: 10 }} />
        <Text block weight="semibold" size={500}>{title}</Text>
        {description ? <Text block style={{ color: '#66706c', marginTop: 6 }}>{description}</Text> : null}
        {actionLabel && onAction ? <Button appearance="primary" style={{ marginTop: 16 }} onClick={onAction}>{actionLabel}</Button> : null}
      </div>
    </div>
  );
}