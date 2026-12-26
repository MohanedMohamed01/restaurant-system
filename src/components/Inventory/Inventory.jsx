import { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Inventory.module.css';

const emptyForm = { id: null, name: '', unit: 'كجم', qty: '', alertAt: '' };

function Inventory() {
  const { inventory, inventoryLog, saveInventoryItem, adjustInventory } = useRestaurant();
  const [form, setForm] = useState(emptyForm);
  const [amounts, setAmounts] = useState({});

  const lowStock = inventory.filter((item) => item.qty <= item.alertAt);

  const submit = (event) => {
    event.preventDefault();
    saveInventoryItem({
      ...form,
      qty: Number(form.qty),
      alertAt: Number(form.alertAt),
    });
    setForm(emptyForm);
  };

  const adjust = (item, sign) => {
    const amount = Number(amounts[item.id] || 0);
    if (!amount) return;
    adjustInventory(
      item.id,
      sign * amount,
      sign > 0 ? 'توريد جديد' : 'استهلاك من المطبخ',
    );
    setAmounts((prev) => ({ ...prev, [item.id]: '' }));
  };

  return (
    <div>
      <h1 className="fw-bold mb-1">المخزون والخامات</h1>
      <p className="text-muted mb-4">تابع الكميات، سجل التوريد والاستهلاك، وخد تنبيه قبل ما حاجة تخلص.</p>

      {lowStock.length > 0 && (
        <div className="alert alert-warning fw-bold">
          ⚠️ قرب يخلص: {lowStock.map((item) => item.name).join('، ')}
        </div>
      )}

      <div className="row g-3">
        <div className="col-xl-4">
          <form className={styles.panel} onSubmit={submit}>
            <h2>{form.id ? 'تعديل خامة' : 'خامة جديدة'}</h2>

            <label className="form-label">اسم الخامة</label>
            <input
              className="form-control mb-3"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />

            <label className="form-label">الوحدة</label>
            <select
              className="form-select mb-3"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            >
              <option>كجم</option>
              <option>لتر</option>
              <option>علبة</option>
              <option>قطعة</option>
              <option>كرتونة</option>
            </select>

            <label className="form-label">الكمية الحالية</label>
            <input
              type="number"
              min="0"
              step="any"
              className="form-control mb-3"
              value={form.qty}
              onChange={(e) => setForm({ ...form, qty: e.target.value })}
              required
            />

            <label className="form-label">نبهني لما توصل لكام؟</label>
            <input
              type="number"
              min="0"
              step="any"
              className="form-control mb-3"
              value={form.alertAt}
              onChange={(e) => setForm({ ...form, alertAt: e.target.value })}
              required
            />

            <button className="btn btn-dark w-100 fw-bold">
              {form.id ? 'حفظ التعديل' : 'إضافة الخامة'}
            </button>
            {form.id && (
              <button
                type="button"
                className="btn btn-outline-dark w-100 mt-2 fw-bold"
                onClick={() => setForm(emptyForm)}
              >
                إلغاء التعديل
              </button>
            )}
          </form>
        </div>

        <div className="col-xl-8">
          <div className={styles.panel}>
            <h2>الكميات الحالية</h2>
            {inventory.map((item) => (
              <div className={styles.row} key={item.id}>
                <div>
                  <strong>
                    {item.name} {item.qty <= item.alertAt && '⚠️'}
                  </strong>
                  <small>
                    فاضل {item.qty} {item.unit} · التنبيه عند {item.alertAt} {item.unit}
                  </small>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className="form-control form-control-sm"
                    style={{ width: 90 }}
                    placeholder="الكمية"
                    value={amounts[item.id] || ''}
                    onChange={(e) =>
                      setAmounts((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                  />
                  <button className="btn btn-sm btn-success fw-bold" onClick={() => adjust(item, 1)}>
                    + توريد
                  </button>
                  <button className="btn btn-sm btn-outline-danger fw-bold" onClick={() => adjust(item, -1)}>
                    − استهلاك
                  </button>
                  <button className="btn btn-sm btn-outline-dark fw-bold" onClick={() => setForm(item)}>
                    تعديل
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className={`${styles.panel} mt-3`}>
            <h2>آخر حركات المخزون</h2>
            {inventoryLog.length === 0 ? (
              <p className="text-muted mb-0">لسه ما سجلتش أي حركة.</p>
            ) : (
              inventoryLog.slice(0, 10).map((log) => (
                <div className={styles.logRow} key={log.id}>
                  <span>
                    {log.amount > 0 ? '➕' : '➖'} {log.itemName} — {log.reason}
                  </span>
                  <strong>{log.amount > 0 ? `+${log.amount}` : log.amount}</strong>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Inventory;