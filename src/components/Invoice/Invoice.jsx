import { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Invoice.module.css';

const typeLabels = {
  table: 'صالة',
  delivery: 'دليفري',
  takeaway: 'تيك أواي',
};

const methodLabels = {
  cash: 'كاش',
  card: 'كارت',
  wallet: 'محفظة',
};

function Invoice({ invoice, paymentRequest, onClose }) {
  const { settings, calcOrder, payOrder } = useRestaurant();
  const [receipt, setReceipt] = useState(invoice || null);
  const [method, setMethod] = useState('cash');
  const [paid, setPaid] = useState('');
  const [discount, setDiscount] = useState(paymentRequest?.discount || 0);
  const [splitCount, setSplitCount] = useState(1);

  const order = paymentRequest?.order;
  const totals = order ? calcOrder(order, Number(discount || 0)) : null;

  const confirmPayment = () => {
    if (!order) return;
    const createdInvoice = payOrder(
      order.id,
      {
        method,
        paid: Number(paid || totals.total),
        discount: Number(discount || 0),
      },
      order,
    );
    if (createdInvoice) setReceipt(createdInvoice);
  };

  if (!receipt && order) {
    return (
      <div className={styles.overlay} onClick={onClose}>
        <div className={styles.receipt} onClick={(e) => e.stopPropagation()}>
          <div className={styles.head}>
            <div className={styles.logo}>🧾</div>
            <h2>إقفال الفاتورة</h2>
            <p>طلب #{order.id} · {typeLabels[order.type]}</p>
            {order.tableId && <small>ترابيزة {order.tableId}</small>}
            {order.customer?.name && <small>العميل: {order.customer.name}</small>}
          </div>

          <div className={styles.items}>
            {order.items.map((item, index) => (
              <div key={`${item.menuId}-${index}`}>
                <span>
                  {item.name} × {item.qty}
                </span>
                <strong>{item.price * item.qty}</strong>
              </div>
            ))}
          </div>

          <div className={styles.totals}>
            <div><span>المجموع</span><strong>{totals.subtotal.toFixed(0)}</strong></div>
            {totals.service > 0 && (
              <div><span>الخدمة</span><strong>{totals.service.toFixed(0)}</strong></div>
            )}
            {totals.delivery > 0 && (
              <div><span>التوصيل</span><strong>{totals.delivery.toFixed(0)}</strong></div>
            )}
          </div>

          <label className="form-label mt-2">خصم (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            className="form-control"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
          />
          {totals.discount > 0 && (
            <div className={styles.totals}>
              <div>
                <span>قيمة الخصم ({totals.discountPercent}%)</span>
                <strong>-{totals.discount.toFixed(0)}</strong>
              </div>
            </div>
          )}

          <div className={styles.totals}>
            <div className={styles.grand}>
              <span>الإجمالي</span>
              <strong>
                {totals.total.toFixed(0)} {settings.currency}
              </strong>
            </div>
          </div>

          <label className="form-label mt-2">طريقة الدفع</label>
          <div className="btn-group w-100" role="group">
            {Object.entries(methodLabels).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`btn fw-bold ${method === value ? 'btn-dark' : 'btn-outline-dark'}`}
                onClick={() => setMethod(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="form-label mt-3">تقسيم الفاتورة على كام فرد؟</label>
          <input
            type="number"
            min="1"
            className="form-control"
            value={splitCount}
            onChange={(e) => setSplitCount(Math.max(1, Number(e.target.value) || 1))}
          />
          {splitCount > 1 && (
            <p className="mt-2 mb-0 fw-bold">
              كل فرد يدفع {(totals.total / splitCount).toFixed(0)} {settings.currency}
            </p>
          )}

          <label className="form-label mt-3">العميل دفع كام؟</label>
          <input
            type="number"
            min="0"
            className="form-control"
            placeholder={totals.total.toFixed(0)}
            value={paid}
            onChange={(e) => setPaid(e.target.value)}
          />
          {paid !== '' && Number(paid) >= totals.total && (
            <p className="mt-2 mb-0 fw-bold text-success">
              الباقي للعميل {(Number(paid) - totals.total).toFixed(0)} {settings.currency}
            </p>
          )}

          <div className={`${styles.actions} d-print-none mt-4`}>
            <button className="btn btn-dark fw-bold" onClick={confirmPayment}>
              تأكيد الدفع بـ{methodLabels[method]}
            </button>
            <button className="btn btn-outline-dark fw-bold" onClick={onClose}>
              إلغاء
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!receipt) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.receipt} onClick={(e) => e.stopPropagation()}>
        <div className={styles.head}>
          <div className={styles.logo}>🍽️</div>
          <h2>{settings.restaurantName}</h2>
          <p>فاتورة رقم #{receipt.id}</p>
          <small>{new Date(receipt.createdAt).toLocaleString('ar-EG')}</small>
        </div>

        <div className={styles.meta}>
          <span>نوع الطلب: {typeLabels[receipt.type]}</span>
          {receipt.tableId && <span>ترابيزة: {receipt.tableId}</span>}
          {receipt.customer?.name && <span>العميل: {receipt.customer.name}</span>}
          <span>الدفع: {methodLabels[receipt.method]}</span>
        </div>

        <div className={styles.items}>
          {receipt.items.map((item, index) => (
            <div key={`${item.menuId}-${index}`}>
              <span>
                {item.name} × {item.qty}
              </span>
              <strong>{item.price * item.qty}</strong>
            </div>
          ))}
        </div>

        <div className={styles.totals}>
          <div><span>المجموع</span><strong>{receipt.subtotal.toFixed(0)}</strong></div>
          {receipt.service > 0 && (
            <div><span>الخدمة</span><strong>{receipt.service.toFixed(0)}</strong></div>
          )}
          {receipt.delivery > 0 && (
            <div><span>التوصيل</span><strong>{receipt.delivery.toFixed(0)}</strong></div>
          )}
          {receipt.discount > 0 && (
            <div>
              <span>الخصم{receipt.discountPercent ? ` (${receipt.discountPercent}%)` : ''}</span>
              <strong>-{receipt.discount.toFixed(0)}</strong>
            </div>
          )}
          <div className={styles.grand}>
            <span>الإجمالي</span>
            <strong>
              {receipt.total.toFixed(0)} {settings.currency}
            </strong>
          </div>
          <div><span>المدفوع</span><strong>{receipt.paid.toFixed(0)}</strong></div>
          <div><span>الباقي</span><strong>{receipt.change.toFixed(0)}</strong></div>
        </div>

        <p className={styles.thanks}>شكرًا لزيارتكم، نورتونا ❤️</p>

        <div className={`${styles.actions} d-print-none`}>
          <button className="btn btn-dark fw-bold" onClick={() => window.print()}>
            طباعة الفاتورة
          </button>
          <button className="btn btn-outline-dark fw-bold" onClick={onClose}>
            قفل
          </button>
        </div>
      </div>
    </div>
  );
}

export default Invoice;
