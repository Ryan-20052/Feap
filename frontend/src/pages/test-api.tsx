import React, { useState } from 'react';
import Head from 'next/head';
import apiService from '@/services/api';
import { toast } from 'react-hot-toast';

const TestApiPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const testLogin = async () => {
    setLoading(true);
    try {
      console.log('Testing direct API call...');
      const response = await apiService.post('/auth/login', {
        username: 'admin',
        password: 'admin123'
      }) as any;
      console.log('API Response:', response);
      setResult(response);
      toast.success('API call successful!');
    } catch (error: any) {
      console.error('API Error:', error);
      setResult({ error: error.message, response: error.response?.data });
      toast.error('API call failed!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Test API | FEAP</title>
      </Head>

      <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        <h1>Test API</h1>
        
        <button
          onClick={testLogin}
          disabled={loading}
          style={{
            padding: '1rem 2rem',
            backgroundColor: loading ? '#ccc' : '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            marginBottom: '2rem'
          }}
        >
          {loading ? 'Testing...' : 'Test Login API'}
        </button>

        {result && (
          <div style={{
            padding: '1rem',
            backgroundColor: '#f5f5f5',
            borderRadius: '0.5rem',
            marginTop: '1rem'
          }}>
            <h3>Result:</h3>
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.875rem' }}>
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </>
  );
};

export default TestApiPage;