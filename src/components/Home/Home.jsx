import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Home.module.css';

function Home({ setPage, openCashier }) {
  const { settings, tables, orders, invoices, inventory } = useRestaurant();

  const today = new Date().toDateString();
  const todayInvoices = invoices.filter(
    (invoice) =>
      invoice.status === 'paid' &&
      new Date(invoice.createdAt).toDateString() === today,
  );
  const todaySales = todayInvoices.reduce((sum, invoice) => sum + invoice.total, 0);
  const activeOrders = orders.filter((o) =>
    ['new', 'preparing', 'ready', 'out'].includes(o.status),
  );
  const occupiedTables = tables.filter((t) => t.status === 'occupied').length;
  const lowStock = inventory.filter((i) => i.qty <= i.alertAt);

  const stats = [
    { label: 'مبيعات النهاردة', value: `${todaySales.toFixed(0)} ${settings.currency}`, icon: '💰' },
    { label: 'فواتير النهاردة', value: todayInvoices.length, icon: '🧾' },
    { label: 'طلبات شغالة', value: activeOrders.length, icon: '📋' },
    { label: 'ترابيزات مشغولة', value: `${occupiedTables} / ${tables.length}`, icon: '🪑' },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="fw-bold mb-1">أهلًا بيك في {settings.restaurantName}</h1>
          <p className="text-muted mb-0">دي نظرة سريعة على شغل المطعم النهاردة.</p>
        </div>
        <button
          className="btn btn-dark btn-lg fw-bold"
          onClick={() => openCashier({ type: 'table' })}
        >
          + طلب جديد
        </button>
      </div>

      <div className="row g-3 mb-4">
        {stats.map((stat) => (
          <div className="col-6 col-xl-3" key={stat.label}>
            <div className={styles.stat}>
              <span className={styles.icon}>{stat.icon}</span>
              <div>
                <small>{stat.label}</small>
                <strong>{stat.value}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className={styles.panel}>
            <h2>بداية سريعة</h2>
            <div className={styles.actions}>
              <button onClick={() => setPage('tables')}>🪑 افتح الصالة</button>
              <button onClick={() => openCashier({ type: 'delivery' })}>🛵 طلب دليفري</button>
              <button onClick={() => openCashier({ type: 'takeaway' })}>🥡 طلب تيك أواي</button>
              <button onClick={() => setPage('kitchen')}>👨‍🍳 شاشة المطبخ</button>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className={styles.panel}>
            <h2>تنبيهات المخزون</h2>
            {lowStock.length === 0 ? (
              <p className="text-muted mb-0">المخزون تمام، مفيش حاجة قربت تخلص.</p>
            ) : (
              lowStock.map((item) => (
                <div className={styles.alertRow} key={item.id}>
                  <span>⚠️ {item.name}</span>
                  <strong>
                    فاضل {item.qty} {item.unit}
                  </strong>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;