import { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Settings.module.css';

function Settings() {
  const { settings, updateSettings } = useRestaurant();
  const [form, setForm] = useState(settings);
  const [message, setMessage] = useState('');

  const change = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const save = () => {
    updateSettings({
      restaurantName: form.restaurantName,
      serviceRate: Number(form.serviceRate || 0),
      deliveryFee: Number(form.deliveryFee || 0),
      tablesCount: Math.max(1, Number(form.tablesCount || 1)),
      currency: form.currency || 'ج.م',
    });
    setMessage('✅ الإعدادات اتحفظت بنجاح');
  };

  const addTable = () => {
    const newCount = Number(form.tablesCount || 0) + 1;
    setForm((prev) => ({ ...prev, tablesCount: newCount }));
    updateSettings({ ...settings, tablesCount: newCount });
    setMessage(`✅ اتضافت ترابيزة جديدة، بقى عندك ${newCount} ترابيزة`);
  };

  const resetDemo = () => {
    if (!window.confirm('متأكد؟ كل البيانات التجريبية هتتمسح والسيستم هيرجع من الأول.')) {
      return;
    }
    localStorage.removeItem('restaurant_system_v1');
    localStorage.removeItem('restaurant_system_v2');
    window.location.reload();
  };

  return (
    <div>
      <h1 className="fw-bold mb-1">الإعدادات</h1>
      <p className="text-muted mb-4">ظبط بيانات المطعم الأساسية من هنا.</p>

      {message && <div className="alert alert-success">{message}</div>}

      <div className={styles.panel}>
        <h2>بيانات المطعم</h2>

        <label className="form-label">اسم المطعم</label>
        <input
          className="form-control mb-3"
          value={form.restaurantName}
          onChange={(e) => change('restaurantName', e.target.value)}
        />

        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label">نسبة الخدمة (%)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={form.serviceRate}
              onChange={(e) => change('serviceRate', e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">رسوم التوصيل</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={form.deliveryFee}
              onChange={(e) => change('deliveryFee', e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">عدد الترابيزات</label>
            <input
              type="number"
              min="1"
              className="form-control"
              value={form.tablesCount}
              onChange={(e) => change('tablesCount', e.target.value)}
            />
          </div>
        </div>

        <label className="form-label mt-3">العملة</label>
        <input
          className="form-control mb-4"
          value={form.currency}
          onChange={(e) => change('currency', e.target.value)}
        />

        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-dark fw-bold px-4" onClick={save}>
            حفظ الإعدادات
          </button>
          <button className="btn btn-outline-dark fw-bold px-4" onClick={addTable}>
            ➕ إضافة ترابيزة جديدة
          </button>
        </div>
      </div>

      <div className={styles.panel}>
        <h2>البيانات التجريبية</h2>
        <p className="text-muted">
          الزرار ده بيمسح كل البيانات اللي على الجهاز ويرجع السيستم للبيانات التجريبية.
        </p>
        <button className="btn btn-outline-danger fw-bold" onClick={resetDemo}>
          تصفير البيانات التجريبية
        </button>
      </div>
    </div>
  );
}

export default Settings;
