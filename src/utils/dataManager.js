// Data Manager for Real Estate Payment Recording System
// Handles all localStorage operations and data management

const STORAGE_KEYS = {
  PROPERTIES: 'realestate_properties',
  BUYERS: 'realestate_buyers',
  PAYMENTS: 'realestate_payments',
};

// Helper function to get data from localStorage
const getFromStorage = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return [];
  }
};

// Helper function to save data to localStorage
const saveToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
    return false;
  }
};

// Generate unique ID
const generateId = () => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// ============= BUYER OPERATIONS =============

export const getBuyers = () => {
  return getFromStorage(STORAGE_KEYS.BUYERS);
};

export const getBuyerById = (id) => {
  const buyers = getBuyers();
  return buyers.find(buyer => buyer.id === id);
};

export const addBuyer = (buyerData) => {
  const buyers = getBuyers();
  const newBuyer = {
    id: generateId(),
    ...buyerData,
    createdAt: new Date().toISOString(),
  };
  buyers.push(newBuyer);
  saveToStorage(STORAGE_KEYS.BUYERS, buyers);
  return newBuyer;
};

export const updateBuyer = (id, buyerData) => {
  const buyers = getBuyers();
  const index = buyers.findIndex(buyer => buyer.id === id);
  if (index !== -1) {
    buyers[index] = { ...buyers[index], ...buyerData, updatedAt: new Date().toISOString() };
    saveToStorage(STORAGE_KEYS.BUYERS, buyers);
    return buyers[index];
  }
  return null;
};

export const deleteBuyer = (id) => {
  const buyers = getBuyers();
  const filtered = buyers.filter(buyer => buyer.id !== id);
  saveToStorage(STORAGE_KEYS.BUYERS, filtered);
  return true;
};

// ============= PROPERTY OPERATIONS =============

export const getProperties = () => {
  return getFromStorage(STORAGE_KEYS.PROPERTIES);
};

export const getPropertyById = (id) => {
  const properties = getProperties();
  return properties.find(property => property.id === id);
};

export const addProperty = (propertyData) => {
  const properties = getProperties();
  const newProperty = {
    id: generateId(),
    ...propertyData,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  properties.push(newProperty);
  saveToStorage(STORAGE_KEYS.PROPERTIES, properties);
  return newProperty;
};

export const updateProperty = (id, propertyData) => {
  const properties = getProperties();
  const index = properties.findIndex(property => property.id === id);
  if (index !== -1) {
    properties[index] = { ...properties[index], ...propertyData, updatedAt: new Date().toISOString() };
    saveToStorage(STORAGE_KEYS.PROPERTIES, properties);
    return properties[index];
  }
  return null;
};

export const deleteProperty = (id) => {
  const properties = getProperties();
  const filtered = properties.filter(property => property.id !== id);
  saveToStorage(STORAGE_KEYS.PROPERTIES, filtered);
  return true;
};

// ============= PAYMENT OPERATIONS =============

export const getPayments = () => {
  return getFromStorage(STORAGE_KEYS.PAYMENTS);
};

export const getPaymentsByPropertyId = (propertyId) => {
  const payments = getPayments();
  return payments.filter(payment => payment.propertyId === propertyId);
};

export const addPayment = (paymentData) => {
  const payments = getPayments();
  const newPayment = {
    id: generateId(),
    ...paymentData,
    createdAt: new Date().toISOString(),
  };
  payments.push(newPayment);
  saveToStorage(STORAGE_KEYS.PAYMENTS, payments);
  return newPayment;
};

export const updatePayment = (id, paymentData) => {
  const payments = getPayments();
  const index = payments.findIndex(payment => payment.id === id);
  if (index !== -1) {
    payments[index] = { ...payments[index], ...paymentData, updatedAt: new Date().toISOString() };
    saveToStorage(STORAGE_KEYS.PAYMENTS, payments);
    return payments[index];
  }
  return null;
};

export const deletePayment = (id) => {
  const payments = getPayments();
  const filtered = payments.filter(payment => payment.id !== id);
  saveToStorage(STORAGE_KEYS.PAYMENTS, filtered);
  return true;
};

// ============= ANALYTICS & CALCULATIONS =============

export const calculatePropertyBalance = (propertyId) => {
  const property = getPropertyById(propertyId);
  if (!property) return null;

  const payments = getPaymentsByPropertyId(propertyId);
  const totalPaid = payments.reduce((sum, payment) => {
    return payment.status === 'paid' ? sum + parseFloat(payment.amount) : sum;
  }, 0);

  const totalPrice = parseFloat(property.totalPrice);
  const balance = totalPrice - totalPaid;

  return {
    totalPrice,
    totalPaid,
    balance,
    percentagePaid: (totalPaid / totalPrice) * 100,
  };
};

export const getPaymentStatus = (dueDate, isPaid) => {
  if (isPaid) return 'paid';
  
  const today = new Date();
  const due = new Date(dueDate);
  const diffTime = due - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'overdue';
  if (diffDays <= 7) return 'due-soon';
  return 'pending';
};

export const getDashboardStats = () => {
  const properties = getProperties();
  const payments = getPayments();
  const buyers = getBuyers();

  const totalProperties = properties.length;
  const activeProperties = properties.filter(p => p.status === 'active').length;
  
  const totalRevenue = payments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + parseFloat(p.amount), 0);

  const pendingPayments = payments.filter(p => {
    const status = getPaymentStatus(p.dueDate, p.status === 'paid');
    return status === 'pending' || status === 'due-soon';
  }).length;

  const overduePayments = payments.filter(p => {
    const status = getPaymentStatus(p.dueDate, p.status === 'paid');
    return status === 'overdue';
  }).length;

  return {
    totalProperties,
    activeProperties,
    totalBuyers: buyers.length,
    totalRevenue,
    pendingPayments,
    overduePayments,
    totalPayments: payments.length,
  };
};

// ============= EXPORT FUNCTIONALITY =============

export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => {
      const value = row[header];
      return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
    }).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// ============= SAMPLE DATA INITIALIZATION =============

export const initializeSampleData = () => {
  const buyers = getBuyers();
  const properties = getProperties();
  const payments = getPayments();

  if (buyers.length === 0 && properties.length === 0 && payments.length === 0) {
    // Add sample buyers
    const sampleBuyers = [
      {
        id: generateId(),
        name: 'Juan Dela Cruz',
        email: 'juan.delacruz@email.com',
        phone: '+63 917 123 4567',
        address: 'Quezon City, Metro Manila',
        createdAt: new Date().toISOString(),
      },
      {
        id: generateId(),
        name: 'Maria Santos',
        email: 'maria.santos@email.com',
        phone: '+63 918 234 5678',
        address: 'Makati City, Metro Manila',
        createdAt: new Date().toISOString(),
      },
    ];
    saveToStorage(STORAGE_KEYS.BUYERS, sampleBuyers);

    // Add sample properties
    const sampleProperties = [
      {
        id: generateId(),
        name: 'Sunrise Residences Unit 301',
        location: 'Quezon City, Metro Manila',
        totalPrice: 3500000,
        downPayment: 700000,
        monthlyAmortization: 35000,
        termMonths: 80,
        buyerId: sampleBuyers[0].id,
        status: 'active',
        propertyType: 'Condominium',
        createdAt: new Date().toISOString(),
      },
      {
        id: generateId(),
        name: 'Palm Grove House & Lot',
        location: 'Cavite',
        totalPrice: 2800000,
        downPayment: 560000,
        monthlyAmortization: 28000,
        termMonths: 80,
        buyerId: sampleBuyers[1].id,
        status: 'active',
        propertyType: 'House and Lot',
        createdAt: new Date().toISOString(),
      },
    ];
    saveToStorage(STORAGE_KEYS.PROPERTIES, sampleProperties);

    // Add sample payments
    const today = new Date();
    const samplePayments = [
      {
        id: generateId(),
        propertyId: sampleProperties[0].id,
        type: 'down_payment',
        amount: 700000,
        paymentDate: new Date(today.getFullYear(), today.getMonth() - 3, 15).toISOString(),
        dueDate: new Date(today.getFullYear(), today.getMonth() - 3, 15).toISOString(),
        status: 'paid',
        notes: 'Initial down payment',
        createdAt: new Date().toISOString(),
      },
      {
        id: generateId(),
        propertyId: sampleProperties[0].id,
        type: 'monthly',
        amount: 35000,
        paymentDate: new Date(today.getFullYear(), today.getMonth() - 2, 5).toISOString(),
        dueDate: new Date(today.getFullYear(), today.getMonth() - 2, 5).toISOString(),
        status: 'paid',
        notes: 'Month 1 amortization',
        createdAt: new Date().toISOString(),
      },
      {
        id: generateId(),
        propertyId: sampleProperties[0].id,
        type: 'monthly',
        amount: 35000,
        paymentDate: null,
        dueDate: new Date(today.getFullYear(), today.getMonth(), 5).toISOString(),
        status: 'pending',
        notes: 'Month 2 amortization',
        createdAt: new Date().toISOString(),
      },
      {
        id: generateId(),
        propertyId: sampleProperties[1].id,
        type: 'down_payment',
        amount: 560000,
        paymentDate: new Date(today.getFullYear(), today.getMonth() - 2, 20).toISOString(),
        dueDate: new Date(today.getFullYear(), today.getMonth() - 2, 20).toISOString(),
        status: 'paid',
        notes: 'Initial down payment',
        createdAt: new Date().toISOString(),
      },
    ];
    saveToStorage(STORAGE_KEYS.PAYMENTS, samplePayments);

    return true;
  }
  return false;
};
