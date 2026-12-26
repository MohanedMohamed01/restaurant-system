import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Takeaway.module.css';

const statusLabels = {
  new: 'جديد',
  preparing: 'بيتحضر',
  ready: 'جاهز للاستلام',
  served: 'اتسلم',
  paid: 'مدفوع',
  cancelled: 'ملغي',
};

function Takeaway({ openCashier, onPaid }) {
  const { orders, settings, calcOrder, updateOrderStatus, payOrder } = useRestaurant();

  const takeawayOrders = orders.filter(
    (o) => o.type === 'takeaway' && !['paid', 'cancelled'].includes(o.status),
  );

 const pay = (order) => {
  onPaid({ order, discount: 0 });
};

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="fw-bold mb-1">تيك أواي</h1>
          <p className="text-muted mb-0">طلبات الاستلام من المطعم.</p>
        </div>
        <button
          className="btn btn-dark btn-lg fw-bold"
          onClick={() => openCashier({ type: 'takeaway' })}
        >
          + طلب تيك أواي
        </button>
      </div>

      {takeawayOrders.length === 0 ? (
        <div className={styles.empty}>مفيش طلبات تيك أواي شغالة دلوقتي.</div>
      ) : (
        <div className={styles.grid}>
          {takeawayOrders.map((order) => (
            <div className={styles.card} key={order.id}>
              <div className="d-flex justify-content-between gap-2">
                <strong>طلب #{order.id}</strong>
                <span className={styles.status}>{statusLabels[order.status]}</span>
              </div>

              <small className="text-muted d-block mt-1">
                {order.customer?.name || 'عميل من غير اسم'}
                {order.customer?.phone ? ` · ${order.customer.phone}` : ''}
              </small>

              <div className={styles.items}>
                {order.items.map((item, index) => (
                  <div key={`${item.menuId}-${index}`}>
                    <span>{item.name} × {item.qty}</span>
                    <strong>{item.price * item.qty}</strong>
                  </div>
                ))}
              </div>

              <div className={styles.total}>
                <span>الإجمالي</span>
                <strong>
                  {calcOrder(order).total.toFixed(0)} {settings.currency}
                </strong>
              </div>

              <div className="d-flex flex-wrap gap-2">
                {order.status === 'ready' && (
                  <button
                    className="btn btn-sm btn-outline-dark fw-bold"
                    onClick={() => updateOrderStatus(order.id, 'served')}
                  >
                    اتسلم للعميل
                  </button>
                )}
                <button className="btn btn-sm btn-dark fw-bold" onClick={() => pay(order)}>
                  دفع وفاتورة
                </button>
                <button
                  className="btn btn-sm btn-outline-dark fw-bold"
                  onClick={() => openCashier({ type: 'takeaway', orderId: order.id })}
                >
                  فتح الطلب
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Takeaway;