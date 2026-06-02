// src/mockData/data.js
export const mockUser = {
  name: 'Rahul Sharma',
  mobile: '+91 9876543210',
  email: 'rahul.s@example.com',
  city: 'Mumbai',
  vehicleType: 'Two Wheeler (Bike)',
  avatar: 'https://i.pravatar.cc/150?img=11',
  earnings: {
    today: 1250,
    weekly: 8400,
    monthly: 32500,
    codCollected: 4500,
    availableBalance: 2100,
    pendingBalance: 500,
  },
  stats: {
    totalDeliveries: 452,
    activeDeliveries: 1,
    pendingDeliveries: 3,
    completedToday: 5,
    rating: 4.8,
  }
};

export const mockRequests = [
  {
    id: 'ORD-8921',
    status: 'pending',
    pickup: 'Flower Boutique, Bandra West',
    pickupAddress: 'Shop 4, Hill Road, Bandra West',
    delivery: 'Sea View Apartments, Juhu',
    deliveryAddress: 'Flat 402, Sea View Apts, Juhu Tara Road',
    customerName: 'Anjali Verma',
    customerPhone: '+91 9123456789',
    items: ['Premium Red Roses Bouquet', 'Chocolate Truffle Cake (500g)'],
    orderValue: 1499,
    paymentMethod: 'COD',
    codAmount: 1499,
    estimatedDistance: '4.2 km',
    estimatedTime: '25 mins',
    instructions: 'Please handle the cake carefully. Call before reaching.',
    timestamp: new Date().toISOString(),
  },
  {
    id: 'ORD-8922',
    status: 'pending',
    pickup: 'The Gift Shop, Andheri',
    pickupAddress: 'SV Road, Andheri West',
    delivery: 'Lokhandwala Complex',
    deliveryAddress: 'Building 12, Lokhandwala Complex, Andheri West',
    customerName: 'Karan Desai',
    customerPhone: '+91 9988776655',
    items: ['Assorted Dry Fruits Hamper'],
    orderValue: 850,
    paymentMethod: 'Prepaid',
    codAmount: 0,
    estimatedDistance: '2.8 km',
    estimatedTime: '15 mins',
    instructions: 'Leave at security gate if not available.',
    timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  }
];

export const mockActiveOrder = {
  id: 'ORD-8910',
  status: 'out_for_delivery', // 'accepted', 'reached_pickup', 'picked_up', 'out_for_delivery', 'delivered'
  pickup: 'Cakes & Bakes, Powai',
  pickupAddress: 'Hiranandani Gardens, Powai',
  delivery: 'L&T Business Park',
  deliveryAddress: 'Tower B, 4th Floor, L&T Business Park, Powai',
  customerName: 'Priya Singh',
  customerPhone: '+91 9876543211',
  items: ['Black Forest Cake (1kg)', 'Birthday Greeting Card'],
  orderValue: 1200,
  paymentMethod: 'COD',
  codAmount: 1200,
  estimatedDistance: '1.5 km',
  estimatedTime: '10 mins',
  instructions: 'Deliver to reception.',
  eta: '10:45 AM',
};

export const mockHistory = [
  {
    id: 'ORD-8899',
    status: 'delivered',
    pickup: 'Flower Boutique, Bandra West',
    delivery: 'Khar West',
    amount: 150, // earnings for this delivery
    date: '2026-06-01T10:30:00Z',
    paymentMethod: 'COD',
    codCollected: 800,
  },
  {
    id: 'ORD-8898',
    status: 'delivered',
    pickup: 'Gifts Galore, Santa Cruz',
    delivery: 'Vile Parle East',
    amount: 120, 
    date: '2026-06-01T09:15:00Z',
    paymentMethod: 'Prepaid',
    codCollected: 0,
  },
  {
    id: 'ORD-8890',
    status: 'failed',
    pickup: 'Flower Boutique, Bandra West',
    delivery: 'Juhu',
    amount: 0, 
    date: '2026-05-31T18:45:00Z',
    paymentMethod: 'COD',
    codCollected: 0,
    reason: 'Customer not available'
  }
];

export const mockNotifications = [
  { id: '1', type: 'order', title: 'New Delivery Request', message: 'Pickup at Flower Boutique, Bandra West.', time: 'Just now', read: false },
  { id: '2', type: 'payment', title: 'Payment Settled', message: '₹450 COD cash successfully deposited to hub.', time: '2 hours ago', read: false },
  { id: '3', type: 'system', title: 'System Announcement', message: 'Surge pricing active! Earn 1.5x on all deliveries between 6PM and 9PM tonight.', time: '5 hours ago', read: true },
  { id: '4', type: 'warning', title: 'Order Cancelled', message: 'Order ORD-8890 was cancelled by the customer.', time: '1 day ago', read: true },
];
