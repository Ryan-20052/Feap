import React, { useState } from 'react';
import { useCartStore } from '@/store/cartStore';
import { mockProducts } from '@/data/mockProducts';
import { toast } from 'react-hot-toast';

const TestCartPage: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const cartStore = useCartStore();

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const testProduct = mockProducts[0];
  const testVariant = testProduct.variants[0];

  const handleTestAddToCart = () => {
    try {
      console.log('Cart store:', cartStore);
      console.log('addToCart function:', cartStore.addToCart);
      
      if (cartStore.addToCart) {
        cartStore.addToCart(testVariant, 1);
        toast.success('Test: Đã thêm vào giỏ hàng!');
      } else {
        toast.error('addToCart function not available');
      }
    } catch (error: any) {
      console.error('Error in test:', error);
      toast.error('Test failed: ' + error.message);
    }
  };

  if (!isClient) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Test Cart Functionality</h1>
      
      <div style={{ marginBottom: '1rem' }}>
        <h3>Test Product: {testProduct.name}</h3>
        <p>Variant: {testVariant.color} - {testVariant.storage}</p>
        <p>Price: {testVariant.price.toLocaleString()} VND</p>
      </div>

      <button
        onClick={handleTestAddToCart}
        style={{
          padding: '0.75rem 1.5rem',
          backgroundColor: '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: '0.5rem',
          cursor: 'pointer',
          marginBottom: '1rem'
        }}
      >
        Test Add to Cart
      </button>

      <div style={{ marginTop: '1rem' }}>
        <h3>Cart Items: {cartStore.getTotalItems()}</h3>
        <h3>Cart Total: {cartStore.getTotalPrice().toLocaleString()} VND</h3>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <h3>Cart Store Debug:</h3>
        <pre style={{ backgroundColor: '#f5f5f5', padding: '1rem', fontSize: '0.875rem' }}>
          {JSON.stringify({
            itemsCount: cartStore.items.length,
            hasAddToCart: !!cartStore.addToCart,
            hasAddItem: !!cartStore.addItem,
            totalItems: cartStore.getTotalItems(),
            totalPrice: cartStore.getTotalPrice()
          }, null, 2)}
        </pre>
      </div>
    </div>
  );
};

export default TestCartPage;