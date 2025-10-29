import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`glass-card rounded-xl shadow-lg overflow-hidden p-6 ${className}`}>
      {children}
    </div>
  );
};

export default Card;