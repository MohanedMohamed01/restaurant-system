import { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Delivery.module.css';

const statusLabels = {
  new: 'جديد',
  preparing: 'بيتحضر',
  ready: 'جاهز للخروج',
  served: 'جاهز',
  out: 'خرج للتوصيل',
  delivered: 'اتسلم',
  paid: 'مدفوع',
  cancelled: 'ملغي',
};

function Delivery({ openCashier, onPaid }) {
  const { orders, drivers, settings, calcOrder, updateOrderStatus, payOrder, saveDriver } =
    useRestaurant();
  const [driverForm, setDriverForm] = useState({ name: '', phone: '' });

  const deliveryOrders = orders.filter(
    (o) => o.type === 'delivery' && !['paid', 'cancelled'].includes(o.status),
  );

  const driverName = (id) => drivers.find((d) => d.id === id)?.name || 'لسه ما اتحددش';

  const collectAndPay = (order) => {
  updateOrderStatus(order.id, 'delivered');
  onPaid({ order, discount: 0 });
};

  const addDriver = (event) => {
    event.preventDefault();
    saveDriver(driverForm);
    setDriverForm({ name: '', phone: '' });
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="fw-bold mb-1">الدليفري</h1>
          <p className="text-muted mb-0">طلبات التوصيل والسائقين وتحصيل الفلوس.</p>
        </div>
        <button
          className="btn btn-dark btn-lg fw-bold"
          onClick={() => openCashier({ type: 'delivery' })}
        >
          + طلب دليفري
        </button>
      </div>

      <div className="row g-3">
        <div className="col-xl-8">
          {deliveryOrders.length === 0 ? (
            <div className={styles.empty}>مفيش طلبات دليفري شغالة دلوقتي.</div>
          ) : (
            <div className={styles.grid}>
              {deliveryOrders.map((order) => (
                <div className={styles.card} key={order.id}>
                  <div className="d-flex justify-content-between gap-2">
                    <strong>طلب #{order.id}</strong>
                    <span className={styles.status}>{statusLabels[order.status]}</span>
                  </div>

                  <div className={styles.customer}>
                    <span>👤 {order.customer?.name}</span>
                    <span>📞 {order.customer?.phone}</span>
                    <span>📍 {order.customer?.address}</span>
                    <span>🛵 السائق: {driverName(order.driverId)}</span>
                  </div>

                  {order.items.map((item, index) => (
                    <div className={styles.row} key={`${item.menuId}-${index}`}>
                      <span>{item.name} × {item.qty}</span>
                      <strong>{item.price * item.qty}</strong>
                    </div>
                  ))}

                  <div className={styles.total}>
                    <span>يتحصل من العميل</span>
                    <strong>
                      {calcOrder(order).total.toFixed(0)} {settings.currency}
                    </strong>
                  </div>

                  <div className="d-flex flex-wrap gap-2">
                    {['ready', 'served'].includes(order.status) && (
                      <button
                        className="btn btn-sm btn-outline-dark fw-bold"
                        onClick={() => updateOrderStatus(order.id, 'out')}
                      >
                        خرج للتوصيل
                      </button>
                    )}
                    <button
                      className="btn btn-sm btn-dark fw-bold"
                      onClick={() => collectAndPay(order)}
                    >
                      اتسلم واتحصل
                    </button>
                    <button
                      className="btn btn-sm btn-outline-dark fw-bold"
                      onClick={() =>
                        openCashier({ type: 'delivery', orderId: order.id })
                      }
                    >
                      فتح الطلب
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col-xl-4">
          <div className={styles.panel}>
            <h2>السائقين</h2>
            {drivers.map((driver) => (
              <div className={styles.row} key={driver.id}>
                <span>🛵 {driver.name}</span>
                <small>{driver.phone}</small>
              </div>
            ))}

            <form onSubmit={addDriver} className="mt-3">
              <input
                className="form-control mb-2"
                placeholder="اسم سائق جديد"
                value={driverForm.name}
                onChange={(e) => setDriverForm({ ...driverForm, name: e.target.value })}
                required
              />
              <input
                className="form-control mb-2"
                placeholder="رقم الموبايل"
                value={driverForm.phone}
                onChange={(e) => setDriverForm({ ...driverForm, phone: e.target.value })}
                required
              />
              <button className="btn btn-dark w-100 fw-bold">إضافة سائق</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Delivery;