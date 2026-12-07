import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
}

export function ScreenWrapper({ children, className = '' }: Props) {
  return <div className={`screen-in ${className}`}>{children}</div>;
}
