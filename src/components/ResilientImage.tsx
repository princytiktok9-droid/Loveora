import React, { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackIcon?: string;
  children?: React.ReactNode;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackIcon = 'person',
  children,
}) => {
  const [failed, setFailed] = useState(false);

  const initials = fallbackLabel
    ? fallbackLabel
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '';

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-secondary-container/60 via-surface-container-high to-tertiary-container/50 ${className}`}
    >
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-on-secondary-container">
          {initials ? (
            <span className="font-display font-semibold tracking-wider text-sm">
              {initials}
            </span>
          ) : (
            <span className="material-symbols-outlined text-2xl opacity-80">
              {fallbackIcon}
            </span>
          )}
        </div>
      )}
      {children}
    </div>
  );
};
