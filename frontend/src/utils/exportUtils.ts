// Utility functions for exporting data

export const exportToCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) {
    throw new Error('Không có dữ liệu để xuất');
  }

  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(','), // Header row
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle values that might contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value || '';
      }).join(',')
    )
  ].join('\n');

  // Create and download file
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const exportOrdersToCSV = (orders: any[]) => {
  const exportData = orders.map(order => ({
    'Mã đơn hàng': order.orderNumber,
    'Khách hàng': order.shippingName,
    'Email': order.user?.email || '',
    'Số điện thoại': order.shippingPhone,
    'Địa chỉ': `${order.shippingAddress}, ${order.shippingWard}, ${order.shippingDistrict}, ${order.shippingCity}`,
    'Tổng tiền': order.totalAmount,
    'Trạng thái': order.status,
    'Thanh toán': order.paymentStatus,
    'Phương thức TT': order.paymentMethod,
    'Ngày tạo': new Date(order.createdAt).toLocaleDateString('vi-VN'),
    'Ghi chú': order.notes || ''
  }));

  exportToCSV(exportData, `don-hang-${new Date().toISOString().split('T')[0]}`);
};

export const exportProductsToCSV = (products: any[]) => {
  const exportData = products.map(product => ({
    'ID': product.id,
    'Tên sản phẩm': product.name,
    'Danh mục': product.category,
    'Thương hiệu': product.brand,
    'Giá từ': Math.min(...(product.variants?.map((v: any) => v.price) || [0])),
    'Tồn kho': product.variants?.reduce((sum: number, v: any) => sum + v.stockQuantity, 0) || 0,
    'Trạng thái': product.status,
    'Ngày tạo': new Date(product.createdAt).toLocaleDateString('vi-VN'),
    'Mô tả ngắn': product.shortDescription || ''
  }));

  exportToCSV(exportData, `san-pham-${new Date().toISOString().split('T')[0]}`);
};

export const exportUsersToCSV = (users: any[]) => {
  const exportData = users.map(user => ({
    'ID': user.id,
    'Tên đầy đủ': user.fullName,
    'Tên đăng nhập': user.username,
    'Email': user.email,
    'Số điện thoại': user.phone || '',
    'Địa chỉ': user.address || '',
    'Quyền': user.roles?.map((r: any) => r.name).join(', ') || '',
    'Trạng thái': user.status,
    'Ngày tạo': new Date(user.createdAt).toLocaleDateString('vi-VN')
  }));

  exportToCSV(exportData, `nguoi-dung-${new Date().toISOString().split('T')[0]}`);
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
};

export const formatDate = (date: string | Date): string => {
  return new Date(date).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};