import React from 'react';

const TestPage: React.FC = () => {
  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f3f4f6', 
      padding: '2rem',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          fontWeight: 'bold', 
          color: '#111827', 
          marginBottom: '2rem' 
        }}>
          Test CSS - Inline Styles
        </h1>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
          gap: '1.5rem' 
        }}>
          <div style={{ 
            backgroundColor: 'white', 
            padding: '1.5rem', 
            borderRadius: '0.5rem', 
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' 
          }}>
            <h2 style={{ 
              fontSize: '1.5rem', 
              fontWeight: '600', 
              color: '#2563eb', 
              marginBottom: '1rem' 
            }}>
              Card 1 - Inline CSS
            </h2>
            <p style={{ color: '#374151', marginBottom: '1rem' }}>
              Đây là card với inline CSS. Nếu bạn thấy được màu sắc và layout thì CSS đã hoạt động.
            </p>
            <button style={{ 
              backgroundColor: '#2563eb', 
              color: 'white', 
              padding: '0.5rem 1rem', 
              borderRadius: '0.375rem', 
              border: 'none', 
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}>
              Button Test
            </button>
          </div>
          
          <div style={{ 
            backgroundColor: 'white', 
            padding: '1.5rem', 
            borderRadius: '0.5rem', 
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' 
          }}>
            <h2 style={{ 
              fontSize: '1.5rem', 
              fontWeight: '600', 
              color: '#059669', 
              marginBottom: '1rem' 
            }}>
              Card 2 - Green Theme
            </h2>
            <p style={{ color: '#374151', marginBottom: '1rem' }}>
              Card thứ hai với màu xanh lá. Layout grid và màu sắc inline CSS.
            </p>
            <button style={{ 
              backgroundColor: '#059669', 
              color: 'white', 
              padding: '0.5rem 1rem', 
              borderRadius: '0.375rem', 
              border: 'none', 
              cursor: 'pointer'
            }}>
              Green Button
            </button>
          </div>
        </div>
        
        <div style={{ 
          marginTop: '2rem', 
          backgroundColor: '#fef3c7', 
          borderLeft: '4px solid #f59e0b', 
          padding: '1rem' 
        }}>
          <p style={{ color: '#92400e', fontSize: '0.875rem' }}>
            <strong>Thông báo:</strong> Nếu bạn thấy được trang này với màu sắc đầy đủ thì CSS inline đã hoạt động. 
            Vấn đề có thể là Tailwind CSS chưa được compile đúng cách.
          </p>
        </div>
        
        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
          <span style={{ 
            backgroundColor: '#dbeafe', 
            color: '#1e40af', 
            padding: '0.25rem 0.75rem', 
            borderRadius: '9999px', 
            fontSize: '0.875rem', 
            fontWeight: '500' 
          }}>
            Badge Blue
          </span>
          <span style={{ 
            backgroundColor: '#fee2e2', 
            color: '#991b1b', 
            padding: '0.25rem 0.75rem', 
            borderRadius: '9999px', 
            fontSize: '0.875rem', 
            fontWeight: '500' 
          }}>
            Badge Red
          </span>
          <span style={{ 
            backgroundColor: '#dcfce7', 
            color: '#166534', 
            padding: '0.25rem 0.75rem', 
            borderRadius: '9999px', 
            fontSize: '0.875rem', 
            fontWeight: '500' 
          }}>
            Badge Green
          </span>
        </div>
      </div>
    </div>
  );
};

export default TestPage;