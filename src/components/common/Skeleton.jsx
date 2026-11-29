import React from 'react';

export const Skeleton = ({ width = '100%', height = '20px', borderRadius = '8px', className = '', style = {} }) => {
  return (
    <div
      className={`skeleton-shimmer ${className}`}
      style={{
        width,
        height,
        borderRadius,
        background: 'linear-gradient(90deg, rgba(226, 232, 240, 0.6) 0%, rgba(241, 245, 249, 0.9) 50%, rgba(226, 232, 240, 0.6) 100%)',
        backgroundSize: '200% 100%',
        animation: 'skeleton-pulse 1.8s ease-in-out infinite',
        ...style
      }}
    />
  );
};

export const CardSkeleton = () => (
  <div style={{ padding: '1.5rem', background: 'var(--card-bg, #fff)', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
    <Skeleton height="140px" borderRadius="12px" style={{ marginBottom: '1rem' }} />
    <Skeleton width="60%" height="24px" style={{ marginBottom: '0.75rem' }} />
    <Skeleton width="90%" height="16px" style={{ marginBottom: '0.5rem' }} />
    <Skeleton width="75%" height="16px" style={{ marginBottom: '1.25rem' }} />
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <Skeleton width="30%" height="20px" borderRadius="12px" />
      <Skeleton width="25%" height="32px" borderRadius="8px" />
    </div>
  </div>
);
