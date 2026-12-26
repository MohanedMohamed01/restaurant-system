export const initialSettings = {
  restaurantName: 'مطعم النخلة',
  serviceRate: 12,
  deliveryFee: 30,
  tablesCount: 12,
  currency: 'ج.م',
};

export const initialCategories = ['مشويات', 'أطباق رئيسية', 'مقبلات', 'مشروبات', 'حلويات'];

export const initialMenu = [
  { id: 1, name: 'كباب وكفتة', category: 'مشويات', price: 320, available: true },
  { id: 2, name: 'فراخ مشوية', category: 'مشويات', price: 240, available: true },
  { id: 3, name: 'طاجن لحمة', category: 'أطباق رئيسية', price: 280, available: true },
  { id: 4, name: 'ملوخية بالأرانب', category: 'أطباق رئيسية', price: 260, available: true },
  { id: 5, name: 'محشي مشكل', category: 'أطباق رئيسية', price: 150, available: true },
  { id: 6, name: 'سلطة بلدي', category: 'مقبلات', price: 45, available: true },
  { id: 7, name: 'طحينة', category: 'مقبلات', price: 35, available: true },
  { id: 8, name: 'شوربة لسان عصفور', category: 'مقبلات', price: 55, available: true },
  { id: 9, name: 'عصير برتقال فريش', category: 'مشروبات', price: 60, available: true },
  { id: 10, name: 'شاي', category: 'مشروبات', price: 25, available: true },
  { id: 11, name: 'أم علي', category: 'حلويات', price: 85, available: true },
  { id: 12, name: 'مهلبية', category: 'حلويات', price: 50, available: true },
];

export const initialInventory = [
  { id: 1, name: 'لحمة مفرومة', unit: 'كجم', qty: 25, alertAt: 5 },
  { id: 2, name: 'فراخ', unit: 'كجم', qty: 30, alertAt: 6 },
  { id: 3, name: 'أرز', unit: 'كجم', qty: 80, alertAt: 15 },
  { id: 4, name: 'زيت', unit: 'لتر', qty: 18, alertAt: 5 },
  { id: 5, name: 'علب تغليف', unit: 'علبة', qty: 120, alertAt: 40 },
  { id: 6, name: 'خضار مشكل', unit: 'كجم', qty: 4, alertAt: 5 },
];

export const initialDrivers = [
  { id: 1, name: 'أحمد سامي', phone: '01000000001', available: true },
  { id: 2, name: 'محمود علي', phone: '01000000002', available: true },
];

const inMonths = (months) => {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
};

export const initialRestaurants = [
  {
    id: 1,
    name: 'مطعم النخلة',
    owner: 'مهند محمد',
    email: 'demo@restaurant.com',
    password: '123456',
    status: 'active',
    subscriptionStart: new Date().toISOString(),
    subscriptionEnd: inMonths(6),
    lastChange: null,
  },
  {
    id: 2,
    name: 'مطعم البركة',
    owner: 'صاحب البركة',
    email: 'baraka@restaurant.com',
    password: '123456',
    status: 'pending',
    subscriptionStart: null,
    subscriptionEnd: null,
    lastChange: null,
  },
  {
    id: 3,
    name: 'مطعم الشام',
    owner: 'صاحب الشام',
    email: 'sham@restaurant.com',
    password: '123456',
    status: 'active',
    subscriptionStart: inMonths(-6),
    subscriptionEnd: inMonths(0),
    lastChange: null,
  },
];

export const SUPER_ADMIN = {
  email: 'admin@system.com',
  password: 'admin123',
};