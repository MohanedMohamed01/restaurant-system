import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Sidebar.module.css';

const links = [
  { id: 'home', label: 'الرئيسية', icon: '🏠' },
  { id: 'cashier', label: 'الكاشير', icon: '🧾' },
  { id: 'tables', label: 'الصالة والترابيزات', icon: '🪑' },
  { id: 'orders', label: 'الطلبات', icon: '📋' },
  { id: 'kitchen', label: 'المطبخ', icon: '👨‍🍳' },
  { id: 'delivery', label: 'الدليفري', icon: '🛵' },
  { id: 'takeaway', label: 'تيك أواي', icon: '🥡' },
  { id: 'menu', label: 'إدارة المنيو', icon: '🍔' },
  { id: 'inventory', label: 'المخزون', icon: '📦' },
  { id: 'reports', label: 'التقارير', icon: '📊' },
  { id: 'settings', label: 'الإعدادات', icon: '⚙️' },
];

function Sidebar({ page, setPage }) {
  const { settings, orders, inventory, logout } = useRestaurant();

  const kitchenCount = orders.filter((o) => o.status === 'new').length;
  const lowStockCount = inventory.filter((i) => i.qty <= i.alertAt).length;

  const badgeFor = (id) => {
    if (id === 'kitchen' && kitchenCount) return kitchenCount;
    if (id === 'inventory' && lowStockCount) return lowStockCount;
    return null;
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <div className={styles.logo}>🍽️</div>
        <div>
          <strong>{settings.restaurantName}</strong>
          <small>سيستم الكاشير</small>
        </div>
      </div>

      <nav className={styles.nav}>
        {links.map((link) => (
          <button
            key={link.id}
            type="button"
            className={`${styles.link} ${page === link.id ? styles.active : ''}`}
            onClick={() => setPage(link.id)}
          >
            <span>{link.icon}</span>
            <span className="flex-grow-1 text-end">{link.label}</span>
            {badgeFor(link.id) && <span className={styles.badge}>{badgeFor(link.id)}</span>}
          </button>
        ))}
      </nav>

      <button type="button" className={styles.logout} onClick={logout}>
        تسجيل الخروج
      </button>
    </aside>
  );
}

export default Sidebar;