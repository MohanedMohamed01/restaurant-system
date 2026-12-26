import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Tables.module.css';

const statusLabels = {
  free: 'فاضية',
  occupied: 'مشغولة',
  waiting: 'مستنية الحساب',
  reserved: 'محجوزة',
};

function Tables({ openCashier }) {
  const { tables, orders, settings, calcOrder, reserveTable } = useRestaurant();

  const orderFor = (table) => orders.find((o) => o.id === table.orderId);

  const openTable = (table) => {
    if (table.orderId) {
      openCashier({ type: 'table', tableId: table.id, orderId: table.orderId });
    } else {
      openCashier({ type: 'table', tableId: table.id });
    }
  };

  const handleReserve = (table) => {
    if (table.status === 'reserved') {
      reserveTable(table.id, '');
      return;
    }
    const name = window.prompt(`اسم الحجز لترابيزة ${table.id}`);
    if (name) reserveTable(table.id, name);
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="fw-bold mb-1">الصالة والترابيزات</h1>
          <p className="text-muted mb-0">دوس على الترابيزة عشان تفتح طلب أو تكمل طلبها.</p>
        </div>
        <div className={styles.legend}>
          <span><i className={styles.free} /> فاضية</span>
          <span><i className={styles.occupied} /> مشغولة</span>
          <span><i className={styles.waiting} /> مستنية الحساب</span>
          <span><i className={styles.reserved} /> محجوزة</span>
        </div>
      </div>

      <div className={styles.grid}>
        {tables.map((table) => {
          const order = orderFor(table);
          const total = order ? calcOrder(order).total : 0;

          return (
            <div key={table.id} className={`${styles.table} ${styles[table.status]}`}>
              <button type="button" className={styles.main} onClick={() => openTable(table)}>
                <span className={styles.number}>{table.id}</span>
                <strong>ترابيزة {table.id}</strong>
                <small>{statusLabels[table.status]}</small>
                {table.reservedName && <small>حجز: {table.reservedName}</small>}
                {order && (
                  <small>
                    طلب #{order.id} · {total.toFixed(0)} {settings.currency}
                  </small>
                )}
              </button>

              {(table.status === 'free' || table.status === 'reserved') && (
                <button
                  type="button"
                  className={styles.reserve}
                  onClick={() => handleReserve(table)}
                >
                  {table.status === 'reserved' ? 'إلغاء الحجز' : 'حجز'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Tables;