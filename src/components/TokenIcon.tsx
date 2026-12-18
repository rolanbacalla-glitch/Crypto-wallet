import React from 'react';
import { CryptoBrandIcon } from './CryptoBrandIcon';

interface TokenIconProps {
  symbol: string;
  size?: number;
  className?: string;
}

export function TokenIcon({ symbol, size = 34, className = '' }: TokenIconProps) {
  return (
    <CryptoBrandIcon
      symbol={symbol}
      size={size}
      shape="circle"
      className={className}
    />
  );
}
