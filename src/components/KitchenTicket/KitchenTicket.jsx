import { useEffect } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './KitchenTicket.module.css';

const typeLabels = {
  table: 'صالة',
  delivery: 'دليفري',
  takeaway: 'تيك أواي',
};

function KitchenTicket({ ticket, onClose }) {
  const { settings, drivers } = useRestaurant();

  useEffect(() => {
    const timer = setTimeout(() => window.print(), 350);
    return () => clearTimeout(timer);
  }, []);

  if (!ticket) return null;

  const { order, items, isAddition } = ticket;
  const driver = drivers.find((d) => d.id === order.driverId);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.ticket} onClick={(e) => e.stopPropagation()}>
        <div className={styles.head}>
          <h2>👨‍🍳 بون مطبخ</h2>
          <p>{settings.restaurantName}</p>
          <strong>
            طلب #{order.id}
            {isAddition ? ' — إضافة جديدة' : ''}
          </strong>
          <small>{new Date().toLocaleString('ar-EG')}</small>
        </div>

        <div className={styles.meta}>
          <span>النوع: {typeLabels[order.type]}</span>
          {order.tableId && <span>ترابيزة: {order.tableId}</span>}
          {order.customer?.name && <span>العميل: {order.customer.name}</span>}
          {order.customer?.phone && <span>الموبايل: {order.customer.phone}</span>}
          {order.customer?.address && <span>العنوان: {order.customer.address}</span>}
          {driver && <span>الدليفري: {driver.name}</span>}
        </div>

        <div className={styles.items}>
          {items.map((item, index) => (
            <div key={`${item.menuId}-${index}`} className={styles.item}>
              <strong>
                {item.name} × {item.qty}
              </strong>
              {item.note && <small>ملحوظة: {item.note}</small>}
            </div>
          ))}
        </div>

        <div className={`${styles.actions} d-print-none`}>
          <button className="btn btn-dark fw-bold" onClick={() => window.print()}>
            طباعة تاني
          </button>
          <button className="btn btn-outline-dark fw-bold" onClick={onClose}>
            قفل
          </button>
        </div>
      </div>
    </div>
  );
}

export default KitchenTicket;
