import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  bgColor: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, color, bgColor }) => {
  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '1.25rem',
      padding: '1.5rem',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      cursor: 'pointer',
      border: '1px solid #f1f5f9',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      position: 'relative',
      overflow: 'hidden'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-5px)';
      e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02)';
      e.currentTarget.style.borderColor = color + '40';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)';
      e.currentTarget.style.borderColor = '#f1f5f9';
    }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{
          width: '3.25rem',
          height: '3.25rem',
          borderRadius: '1rem',
          backgroundColor: bgColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `inset 0 0 0 1px ${color}20`
        }}>
          <Icon style={{ width: '1.5rem', height: '1.5rem', color }} />
        </div>
        <div style={{
          fontSize: '0.75rem',
          fontWeight: '600',
          color: '#10b981',
          padding: '0.25rem 0.5rem',
          backgroundColor: '#ecfdf5',
          borderRadius: '9999px',
          display: 'flex',
          alignItems: 'center',
          gap: '2px'
        }}>
          <span>+2.5%</span>
        </div>
      </div>

      <div>
        <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#64748b', marginBottom: '0.25rem' }}>
          {title}
        </p>
        <p style={{ fontSize: '1.75rem', fontWeight: '700', color: '#0f172a', letterSpacing: '-0.02em' }}>
          {value}
        </p>
      </div>

      {/* Decorative Background Element */}
      <div style={{
        position: 'absolute',
        bottom: '-10px',
        right: '-10px',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        backgroundColor: color,
        opacity: 0.03
      }} />
    </div>
  );
};

export default StatsCard;
