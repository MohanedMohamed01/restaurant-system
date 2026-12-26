import { useMemo, useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Cashier.module.css';
import KitchenTicket from '../KitchenTicket/KitchenTicket.jsx';

function Cashier({ config, onPaid }) {
  const {
    menu,
    categories,
    tables,
    drivers,
    orders,
    settings,
    createOrder,
    addItemsToOrder,
  } = useRestaurant();

  const [isCleared, setIsCleared] = useState(false);
  const existingOrder =
    !isCleared && config.orderId
      ? orders.find((o) => o.id === config.orderId) || null
      : null;

  const [type, setType] = useState(config.type || 'table');
  const [tableId, setTableId] = useState(config.tableId || '');
  const [customer, setCustomer] = useState(
    existingOrder?.customer || { name: '', phone: '', address: '' },
  );
  const [driverId, setDriverId] = useState(existingOrder?.driverId || '');
  const [category, setCategory] = useState('الكل');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [message, setMessage] = useState('');
  const [kitchenTicket, setKitchenTicket] = useState(null);

  const visibleMenu = menu.filter((item) => {
    const matchCategory = category === 'الكل' || item.category === category;
    const matchSearch = item.name.includes(search.trim());
    return matchCategory && matchSearch;
  });

  const allItems = [...(existingOrder?.items || []), ...cart];

  const totals = useMemo(() => {
    const subtotal = allItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const service = type === 'table' ? (subtotal * settings.serviceRate) / 100 : 0;
    const delivery = type === 'delivery' ? settings.deliveryFee : 0;
    const beforeDiscount = subtotal + service + delivery;
    const discountPercent = Math.min(100, Math.max(0, Number(discount || 0)));
    const discountAmount = (beforeDiscount * discountPercent) / 100;
    const total = Math.max(0, beforeDiscount - discountAmount);
    return { subtotal, service, delivery, discountAmount, total };
  }, [allItems, type, settings, discount]);

  const addToCart = (menuItem) => {
    if (!menuItem.available) return;
    setCart((prev) => {
      const found = prev.find((item) => item.menuId === menuItem.id);
      if (found) {
        return prev.map((item) =>
          item.menuId === menuItem.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          menuId: menuItem.id,
          name: menuItem.name,
          price: menuItem.price,
          qty: 1,
          note: '',
        },
      ];
    });
  };

  const changeQty = (menuId, amount) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.menuId === menuId ? { ...item, qty: item.qty + amount } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const changeNote = (menuId, note) => {
    setCart((prev) =>
      prev.map((item) => (item.menuId === menuId ? { ...item, note } : item)),
    );
  };

  const lookupCustomer = (phone) => {
    setCustomer((prev) => ({ ...prev, phone }));
    const old = orders.find((o) => o.customer?.phone === phone && o.customer?.name);
    if (old) {
      setCustomer({
        name: old.customer.name,
        phone,
        address: old.customer.address || '',
      });
      setMessage('لقينا العميل ده من طلب قبل كده وملينا بياناته.');
    }
  };

  const validate = () => {
    if (allItems.length === 0) return 'اختار صنف واحد على الأقل';
    if (type === 'table' && !tableId && !existingOrder) return 'اختار الترابيزة الأول';
    if (type === 'delivery' && (!customer.name || !customer.phone || !customer.address)) {
      return 'اكتب اسم العميل ورقم الموبايل والعنوان';
    }
    return '';
  };

  const saveOrder = () => {
    if (existingOrder) {
      if (cart.length) addItemsToOrder(existingOrder.id, cart);
      return { ...existingOrder, items: allItems };
    }
    return createOrder({
      type,
      tableId: type === 'table' ? Number(tableId) : null,
      customer,
      items: cart,
      driverId: driverId ? Number(driverId) : null,
    });
  };

  const clearForm = () => {
    setCart([]);
    setCustomer({ name: '', phone: '', address: '' });
    setDriverId('');
    setTableId('');
    setDiscount(0);
    setSearch('');
    setCategory('الكل');
    setIsCleared(true);
  };

  const sendToKitchen = () => {
    const error = validate();
    if (error) return setMessage(error);

    const itemsForKitchen = cart.length ? cart : allItems;
    const isAddition = Boolean(existingOrder);
    const order = saveOrder();
    clearForm();
    setMessage(`✅ الطلب #${order.id} راح المطبخ بنجاح`);
    setKitchenTicket({ order, items: itemsForKitchen, isAddition });
  };

  const handlePay = () => {
    const error = validate();
    if (error) return setMessage(error);
    const order = saveOrder();
    onPaid({ order, discount: Number(discount || 0) });
  };

  return (
    <div>
      <h1 className="fw-bold mb-1">
        {existingOrder ? `طلب #${existingOrder.id}` : 'طلب جديد'}
      </h1>
      <p className="text-muted mb-4">
        اختار الأصناف، ابعت للمطبخ، وبعدين حاسب العميل وقت إقفال الفاتورة.
      </p>

      {message && (
        <div
          className={`alert ${message.startsWith('✅') ? 'alert-success' : 'alert-warning'}`}
        >
          {message}
        </div>
      )}

      <div className="row g-3">
        <div className="col-xl-8">
          <div className={styles.panel}>
            <div className="btn-group w-100 mb-3" role="group">
              {[
                ['table', '🪑 صالة'],
                ['delivery', '🛵 دليفري'],
                ['takeaway', '🥡 تيك أواي'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  disabled={Boolean(existingOrder)}
                  className={`btn ${type === value ? 'btn-dark' : 'btn-outline-dark'}`}
                  onClick={() => setType(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            {type === 'table' && !existingOrder && (
              <select
                className="form-select mb-3"
                value={tableId}
                onChange={(e) => setTableId(e.target.value)}
              >
                <option value="">اختار الترابيزة</option>
                {tables
                  .filter((t) => t.status === 'free' || t.status === 'reserved')
                  .map((table) => (
                    <option key={table.id} value={table.id}>
                      ترابيزة {table.id}
                      {table.reservedName ? ` — حجز ${table.reservedName}` : ''}
                    </option>
                  ))}
              </select>
            )}

            {type !== 'table' && (
              <div className="row g-2 mb-3">
                <div className="col-md-4">
                  <input
                    className="form-control"
                    placeholder="اسم العميل"
                    value={customer.name}
                    onChange={(e) =>
                      setCustomer({ ...customer, name: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-4">
                  <input
                    className="form-control"
                    placeholder="رقم الموبايل"
                    value={customer.phone}
                    onChange={(e) => lookupCustomer(e.target.value)}
                  />
                </div>
                {type === 'delivery' && (
                  <>
                    <div className="col-md-4">
                      <input
                        className="form-control"
                        placeholder="العنوان"
                        value={customer.address}
                        onChange={(e) =>
                          setCustomer({ ...customer, address: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-md-4">
                      <select
                        className="form-select"
                        value={driverId}
                        onChange={(e) => setDriverId(e.target.value)}
                      >
                        <option value="">اختار الدليفري</option>
                        {drivers.map((driver) => (
                          <option key={driver.id} value={driver.id}>
                            {driver.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
              </div>
            )}

            <input
              className="form-control mb-3"
              placeholder="ابحث عن صنف..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className={styles.categories}>
              {['الكل', ...categories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={category === cat ? styles.categoryActive : ''}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className={styles.menuGrid}>
              {visibleMenu.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!item.available}
                  className={styles.menuItem}
                  onClick={() => addToCart(item)}
                >
                  <strong>{item.name}</strong>
                  <small>{item.category}</small>
                  <span>
                    {item.available
                      ? `${item.price} ${settings.currency}`
                      : 'خلص النهاردة'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className={styles.panel}>
            <h2 className={styles.sideTitle}>الطلب</h2>

            {existingOrder && (
              <>
                <p className="fw-bold mb-2">أصناف اتبعتت قبل كده:</p>
                {existingOrder.items.map((item, index) => (
                  <div className={styles.row} key={`${item.menuId}-${index}`}>
                    <span>
                      {item.name} × {item.qty}
                    </span>
                    <strong>{item.price * item.qty}</strong>
                  </div>
                ))}
                <hr />
              </>
            )}

            {cart.length === 0 ? (
              <p className="text-muted">لسه ما اخترتش أصناف جديدة.</p>
            ) : (
              cart.map((item) => (
                <div className={styles.cartItem} key={item.menuId}>
                  <div className={styles.row}>
                    <strong>{item.name}</strong>
                    <strong>
                      {item.price * item.qty} {settings.currency}
                    </strong>
                  </div>
                  <div className="d-flex align-items-center gap-2 my-2">
                    <button
                      className="btn btn-sm btn-outline-dark"
                      onClick={() => changeQty(item.menuId, 1)}
                    >
                      +
                    </button>
                    <span className="fw-bold">{item.qty}</span>
                    <button
                      className="btn btn-sm btn-outline-dark"
                      onClick={() => changeQty(item.menuId, -1)}
                    >
                      −
                    </button>
                  </div>
                  <input
                    className="form-control form-control-sm"
                    placeholder="ملحوظة للمطبخ: من غير بصل..."
                    value={item.note}
                    onChange={(e) => changeNote(item.menuId, e.target.value)}
                  />
                </div>
              ))
            )}

            <hr />
            <div className={styles.row}>
              <span>المجموع</span>
              <strong>{totals.subtotal.toFixed(0)}</strong>
            </div>
            {type === 'table' && (
              <div className={styles.row}>
                <span>خدمة {settings.serviceRate}%</span>
                <strong>{totals.service.toFixed(0)}</strong>
              </div>
            )}
            {type === 'delivery' && (
              <div className={styles.row}>
                <span>التوصيل</span>
                <strong>{totals.delivery}</strong>
              </div>
            )}

            <label className="form-label mt-3">خصم (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              className="form-control"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
            {totals.discountAmount > 0 && (
              <div className={styles.row}>
                <span>قيمة الخصم</span>
                <strong>-{totals.discountAmount.toFixed(0)} {settings.currency}</strong>
              </div>
            )}

            <div className={`${styles.row} ${styles.total}`}>
              <span>الإجمالي</span>
              <strong>
                {totals.total.toFixed(0)} {settings.currency}
              </strong>
            </div>

            <button
              className="btn btn-outline-dark w-100 mt-4 fw-bold"
              onClick={sendToKitchen}
            >
              ابعت للمطبخ 👨‍🍳
            </button>
            <button
              className="btn btn-dark w-100 mt-2 py-2 fw-bold"
              onClick={handlePay}
            >
              إقفال الفاتورة والدفع
            </button>
          </div>
        </div>
      </div>

      {kitchenTicket && (
        <KitchenTicket
          ticket={kitchenTicket}
          onClose={() => setKitchenTicket(null)}
        />
      )}
    </div>
  );
}

export default Cashier;
