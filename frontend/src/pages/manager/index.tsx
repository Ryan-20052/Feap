import { useEffect } from 'react';
import { useRouter } from 'next/router';

const ManagerIndex = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace('/manager/dashboard');
  }, [router]);

  return null;
};

export default ManagerIndex;
