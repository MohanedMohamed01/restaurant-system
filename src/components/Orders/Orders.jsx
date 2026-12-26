import { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Orders.module.css';

const statusLabels = {
  new: 'جديد',
  preparing: 'بيتحضر',
  ready: 'جاهز',
  served: 'اتقدم',
  out: 'خرج للتوصيل',
  delivered: 'اتسلم',
  paid: 'مدفوع',
  cancelled: 'ملغي',
};

const typeLabels = {
  table: 'صالة',
  delivery: 'دليفري',
  takeaway: 'تيك أواي',
};

function Orders({ openCashier, onPaid }) {
  const { orders, tables, settings, calcOrder, payOrder, cancelOrder, moveOrderToTable } =
    useRestaurant();
  const [filter, setFilter] = useState('active');

  const visibleOrders = orders.filter((order) => {
    if (filter === 'active') return !['paid', 'cancelled'].includes(order.status);
    if (filter === 'done') return ['paid', 'cancelled'].includes(order.status);
    return order.type === filter;
  });

  const quickPay = (order) => {
  onPaid({ order, discount: 0 });
};

  return (
    <div>
      <h1 className="fw-bold mb-1">الطلبات</h1>
      <p className="text-muted mb-4">كل طلبات الصالة والدليفري والتيك أواي في مكان واحد.</p>

      <div className={styles.filters}>
        {[
          ['active', 'الشغالة'],
          ['table', 'صالة'],
          ['delivery', 'دليفري'],
          ['takeaway', 'تيك أواي'],
          ['done', 'المنتهية'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={filter === value ? styles.active : ''}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {visibleOrders.length === 0 ? (
        <div className={styles.empty}>مفيش طلبات هنا دلوقتي.</div>
      ) : (
        <div className={styles.grid}>
          {visibleOrders.map((order) => (
            <div className={styles.card} key={order.id}>
              <div className="d-flex justify-content-between align-items-start gap-2">
                <div>
                  <strong>طلب #{order.id}</strong>
                  <small className="d-block text-muted">
                    {typeLabels[order.type]}
                    {order.tableId ? ` · ترابيزة ${order.tableId}` : ''}
                    {order.customer?.name ? ` · ${order.customer.name}` : ''}
                  </small>
                </div>
                <span className={styles.status}>{statusLabels[order.status]}</span>
              </div>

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

              {!['paid', 'cancelled'].includes(order.status) && (
                <>
                  {order.type === 'table' && (
                    <select
                      className="form-select form-select-sm mb-2"
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) moveOrderToTable(order.id, Number(e.target.value));
                      }}
                    >
                      <option value="">نقل الطلب لترابيزة تانية</option>
                      {tables
                        .filter((t) => t.status === 'free')
                        .map((table) => (
                          <option key={table.id} value={table.id}>
                            ترابيزة {table.id}
                          </option>
                        ))}
                    </select>
                  )}

                  <div className="d-flex flex-wrap gap-2">
                    <button
                      className="btn btn-sm btn-outline-dark fw-bold"
                      onClick={() =>
                        openCashier({ type: order.type, tableId: order.tableId, orderId: order.id })
                      }
                    >
                      فتح / إضافة أصناف
                    </button>
                    <button className="btn btn-sm btn-dark fw-bold" onClick={() => quickPay(order)}>
                      دفع سريع
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger fw-bold"
                      onClick={() => {
                        if (window.confirm('متأكد إنك عايز تلغي الطلب؟')) cancelOrder(order.id);
                      }}
                    >
                      إلغاء
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;