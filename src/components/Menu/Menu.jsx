import { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Menu.module.css';

const emptyForm = { id: null, name: '', category: '', price: '' };

function Menu() {
  const { menu, categories, settings, saveMenuItem, deleteMenuItem, toggleMenuItem } =
    useRestaurant();
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');

  const visibleMenu = menu.filter((item) => item.name.includes(search.trim()));

  const submit = (event) => {
    event.preventDefault();
    saveMenuItem({
      ...form,
      price: Number(form.price),
    });
    setForm(emptyForm);
  };

  return (
    <div>
      <h1 className="fw-bold mb-1">إدارة المنيو</h1>
      <p className="text-muted mb-4">ضيف أصناف، عدّل الأسعار، أو علّم على صنف إنه خلص النهاردة.</p>

      <div className="row g-3">
        <div className="col-xl-4">
          <form className={styles.panel} onSubmit={submit}>
            <h2>{form.id ? 'تعديل صنف' : 'صنف جديد'}</h2>

            <label className="form-label">اسم الصنف</label>
            <input
              className="form-control mb-3"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />

            <label className="form-label">القسم</label>
            <input
              className="form-control mb-3"
              list="menu-categories"
              placeholder="مشويات، مشروبات..."
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            />
            <datalist id="menu-categories">
              {categories.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>

            <label className="form-label">السعر ({settings.currency})</label>
            <input
              type="number"
              min="0"
              className="form-control mb-3"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />

            <button className="btn btn-dark w-100 fw-bold">
              {form.id ? 'حفظ التعديل' : 'إضافة الصنف'}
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
            <input
              className="form-control mb-3"
              placeholder="ابحث عن صنف..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className={styles.list}>
              {visibleMenu.map((item) => (
                <div className={styles.row} key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      {item.category} · {item.price} {settings.currency}
                      {!item.available && ' · خلص النهاردة'}
                    </small>
                  </div>

                  <div className="d-flex flex-wrap gap-2">
                    <button
                      className="btn btn-sm btn-outline-dark fw-bold"
                      onClick={() => toggleMenuItem(item.id)}
                    >
                      {item.available ? 'خلص النهاردة' : 'رجّعه متاح'}
                    </button>
                    <button
                      className="btn btn-sm btn-outline-dark fw-bold"
                      onClick={() => setForm(item)}
                    >
                      تعديل
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger fw-bold"
                      onClick={() => {
                        if (window.confirm(`متأكد إنك عايز تحذف ${item.name}؟`)) {
                          deleteMenuItem(item.id);
                        }
                      }}
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Menu;