import { useState } from 'react';
import {
  useRestaurant,
  isSubscriptionActive,
  addMonths,
} from '../../context/RestaurantContext.jsx';
import RestaurantsData from '../RestaurantsData/RestaurantsData.jsx';
import styles from './SuperAdmin.module.css';

function SuperAdmin() {
  const {
    restaurants,
    logout,
    addRestaurant,
    activateRestaurant,
    suspendRestaurant,
    renewRestaurant,
    adjustSubscription,
    undoRestaurantChange,
  } = useRestaurant();

  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [durations, setDurations] = useState({});
  const [form, setForm] = useState({
    name: '',
    owner: '',
    email: '',
    password: '',
    status: 'active',
    months: 6,
  });
  const [message, setMessage] = useState('');
  const [view, setView] = useState('cards');

  const statusOf = (restaurant) => {
    if (restaurant.status === 'pending') return 'pending';
    if (restaurant.status === 'suspended') return 'suspended';
    return isSubscriptionActive(restaurant) ? 'active' : 'expired';
  };

  const statusLabels = {
    pending: 'مستني الموافقة',
    active: 'مفعّل',
    suspended: 'موقوف يدويًا',
    expired: 'الاشتراك خلص',
  };

  const visibleRestaurants = restaurants.filter((restaurant) => {
    const matchFilter = filter === 'all' || statusOf(restaurant) === filter;
    const text = `${restaurant.name} ${restaurant.owner} ${restaurant.email}`;
    return matchFilter && text.includes(search.trim());
  });

  const counts = {
    all: restaurants.length,
    pending: restaurants.filter((r) => statusOf(r) === 'pending').length,
    active: restaurants.filter((r) => statusOf(r) === 'active').length,
    suspended: restaurants.filter((r) => statusOf(r) === 'suspended').length,
    expired: restaurants.filter((r) => statusOf(r) === 'expired').length,
  };

  const durationFor = (id) => Number(durations[id] ?? 6);

  const remainingDays = (restaurant) => {
    if (!restaurant.subscriptionEnd) return null;
    return Math.ceil(
      (new Date(restaurant.subscriptionEnd) - new Date()) / (24 * 60 * 60 * 1000),
    );
  };

  const progress = (restaurant) => {
    if (!restaurant.subscriptionStart || !restaurant.subscriptionEnd) return 0;
    const start = new Date(restaurant.subscriptionStart).getTime();
    const end = new Date(restaurant.subscriptionEnd).getTime();
    const now = Date.now();
    if (end <= start) return 100;
    return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString('ar-EG') : '—';

  const exportCsv = () => {
    const rows = [
      ['اسم المطعم', 'صاحب المطعم', 'الإيميل', 'الحالة', 'بداية الاشتراك', 'نهاية الاشتراك', 'الأيام المتبقية'],
      ...visibleRestaurants.map((restaurant) => [
        restaurant.name,
        restaurant.owner,
        restaurant.email,
        statusLabels[statusOf(restaurant)],
        formatDate(restaurant.subscriptionStart),
        formatDate(restaurant.subscriptionEnd),
        remainingDays(restaurant) ?? '',
      ]),
    ];
    const csv = '\ufeff' + rows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'restaurants-data.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const submitRestaurant = (event) => {
    event.preventDefault();
    const result = addRestaurant(form);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setForm({ name: '', owner: '', email: '', password: '', status: 'active', months: 6 });
    setMessage('اتضاف المطعم ✅');
  };

  if (view === 'data') {
    return <RestaurantsData onBack={() => setView('cards')} />;
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="fw-bold mb-1">لوحة تحكم مهند</h1>
          <p className="text-muted mb-0">
            فعّل المطاعم، جدد الاشتراكات، أو وقف أي مطعم في أي وقت.
          </p>
        </div>
        <button className="btn btn-outline-dark fw-bold" onClick={logout}>
          تسجيل الخروج
        </button>
      </div>

      <div className="row g-3 mb-3">
        {[
          ['all', 'كل المطاعم'],
          ['pending', 'مستنية الموافقة'],
          ['active', 'مفعّلة'],
          ['suspended', 'موقوفة يدويًا'],
          ['expired', 'اشتراكها خلص'],
        ].map(([value, label]) => (
          <div className="col-6 col-lg" key={value}>
            <button
              type="button"
              className={`${styles.stat} ${filter === value ? styles.statActive : ''}`}
              onClick={() => setFilter(value)}
            >
              <small>{label}</small>
              <strong>{counts[value]}</strong>
            </button>
          </div>
        ))}
      </div>

      {message && <div className="alert alert-info">{message}</div>}

      <form className={styles.addForm} onSubmit={submitRestaurant}>
        <h2>إضافة مطعم يدوي</h2>
        <div className="row g-2">
          <div className="col-md-4">
            <input
              className="form-control"
              placeholder="اسم المطعم"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="col-md-4">
            <input
              className="form-control"
              placeholder="اسم صاحب المطعم"
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
              required
            />
          </div>
          <div className="col-md-4">
            <input
              type="email"
              className="form-control"
              placeholder="إيميل الدخول"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder="كلمة السر"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <select
              className="form-select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="active">مفعّل على طول</option>
              <option value="pending">مستني الموافقة</option>
            </select>
          </div>
          <div className="col-md-3">
            <select
              className="form-select"
              value={form.months}
              onChange={(e) => setForm({ ...form, months: e.target.value })}
            >
              <option value="1">اشتراك شهر</option>
              <option value="2">اشتراك شهرين</option>
              <option value="3">اشتراك 3 شهور</option>
              <option value="6">اشتراك 6 شهور</option>
              <option value="12">اشتراك سنة</option>
              <option value="24">اشتراك سنتين</option>
            </select>
          </div>
          <div className="col-md-3">
            <button className="btn btn-dark w-100 fw-bold">إضافة المطعم</button>
          </div>
        </div>
      </form>

      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          className={`btn fw-bold ${view === 'cards' ? 'btn-dark' : 'btn-outline-dark'}`}
          onClick={() => setView('cards')}
        >
          كروت المطاعم
        </button>
        <button
          type="button"
          className={`btn fw-bold ${view === 'data' ? 'btn-dark' : 'btn-outline-dark'}`}
          onClick={() => setView('data')}
        >
          بيانات كل المطاعم
        </button>
        <button type="button" className="btn btn-outline-dark fw-bold" onClick={exportCsv}>
          تصدير البيانات Excel
        </button>
        <button type="button" className="btn btn-outline-dark fw-bold" onClick={() => window.print()}>
          طباعة البيانات
        </button>
      </div>

      <input
        className="form-control mb-3"
        placeholder="ابحث باسم المطعم أو صاحبه أو الإيميل..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {visibleRestaurants.length === 0 ? (
        <div className={styles.empty}>مفيش مطاعم مطابقة للبحث ده.</div>
      ) : view === 'data' ? (
        <div className={styles.tableWrap}>
          <table className="table table-striped align-middle mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>اسم المطعم</th>
                <th>صاحب المطعم</th>
                <th>الإيميل</th>
                <th>الحالة</th>
                <th>بداية الاشتراك</th>
                <th>نهاية الاشتراك</th>
                <th>الأيام المتبقية</th>
              </tr>
            </thead>
            <tbody>
              {visibleRestaurants.map((restaurant, index) => {
                const status = statusOf(restaurant);
                const days = remainingDays(restaurant);
                return (
                  <tr key={restaurant.id}>
                    <td>{index + 1}</td>
                    <td className="fw-bold">{restaurant.name}</td>
                    <td>{restaurant.owner}</td>
                    <td dir="ltr" className="text-end">{restaurant.email}</td>
                    <td>
                      <span className={`${styles.status} ${styles[status]}`}>
                        {statusLabels[status]}
                      </span>
                    </td>
                    <td>{formatDate(restaurant.subscriptionStart)}</td>
                    <td>{formatDate(restaurant.subscriptionEnd)}</td>
                    <td className={days !== null && days <= 14 ? 'text-danger fw-bold' : ''}>
                      {days === null ? '—' : days > 0 ? `${days} يوم` : 'منتهي'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.grid}>
          {visibleRestaurants.map((restaurant) => {
            const status = statusOf(restaurant);
            const days = remainingDays(restaurant);
            const months = durationFor(restaurant.id);
            const previewEnd = restaurant.subscriptionEnd
              ? addMonths(
                  new Date(restaurant.subscriptionEnd) > new Date()
                    ? restaurant.subscriptionEnd
                    : new Date(),
                  months,
                )
              : addMonths(new Date(), months);

            return (
              <div className={styles.card} key={restaurant.id}>
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <div>
                    <strong className="fs-5">{restaurant.name}</strong>
                    <small className="d-block text-muted">
                      {restaurant.owner} · {restaurant.email}
                    </small>
                  </div>
                  <span className={`${styles.status} ${styles[status]}`}>
                    {statusLabels[status]}
                  </span>
                </div>

                <div className={styles.dates}>
                  <span>بداية الاشتراك: {formatDate(restaurant.subscriptionStart)}</span>
                  <span>نهاية الاشتراك: {formatDate(restaurant.subscriptionEnd)}</span>
                  {days !== null && (
                    <span className={days <= 14 ? 'text-danger fw-bold' : ''}>
                      {days > 0 ? `فاضل ${days} يوم` : 'الاشتراك منتهي'}
                    </span>
                  )}
                </div>

                {restaurant.subscriptionEnd && (
                  <div className={styles.progress}>
                    <div style={{ width: `${progress(restaurant)}%` }} />
                  </div>
                )}

                <label className="form-label mt-3">مدة التفعيل / التجديد</label>
                <div className="d-flex gap-2">
                  <select
                    className="form-select"
                    value={durations[restaurant.id] ?? 6}
                    onChange={(e) =>
                      setDurations((prev) => ({
                        ...prev,
                        [restaurant.id]: e.target.value,
                      }))
                    }
                  >
                    <option value="1">شهر</option>
                    <option value="2">شهرين</option>
                    <option value="3">3 شهور</option>
                    <option value="6">6 شهور (الأساسي)</option>
                    <option value="12">سنة</option>
                    <option value="24">سنتين</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    style={{ maxWidth: 110 }}
                    placeholder="شهور"
                    value={durations[restaurant.id] ?? ''}
                    onChange={(e) =>
                      setDurations((prev) => ({
                        ...prev,
                        [restaurant.id]: e.target.value,
                      }))
                    }
                  />
                </div>
                <small className="text-muted d-block mt-2">
                  بعد التجديد الاشتراك هيخلص: {formatDate(previewEnd)}
                </small>

                <div className="d-flex flex-wrap gap-2 mt-3">
                  {status === 'pending' && (
                    <button
                      className="btn btn-success fw-bold"
                      onClick={() => activateRestaurant(restaurant.id, months)}
                    >
                      موافقة وتفعيل
                    </button>
                  )}

                  {status !== 'pending' && (
                    <button
                      className="btn btn-dark fw-bold"
                      onClick={() => renewRestaurant(restaurant.id, months)}
                    >
                      تجديد الاشتراك
                    </button>
                  )}

                  {status === 'active' && (
                    <button
                      className="btn btn-outline-danger fw-bold"
                      onClick={() => suspendRestaurant(restaurant.id)}
                    >
                      إيقاف يدوي
                    </button>
                  )}

                  {restaurant.subscriptionEnd && (
                    <>
                      <button
                        className="btn btn-sm btn-outline-dark fw-bold"
                        onClick={() => adjustSubscription(restaurant.id, 1)}
                      >
                        + شهر
                      </button>
                      <button
                        className="btn btn-sm btn-outline-dark fw-bold"
                        onClick={() => adjustSubscription(restaurant.id, -1)}
                      >
                        − شهر
                      </button>
                    </>
                  )}

                  {restaurant.lastChange && (
                    <button
                      className="btn btn-sm btn-outline-warning fw-bold"
                      onClick={() => undoRestaurantChange(restaurant.id)}
                    >
                      تراجع عن آخر تعديل
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SuperAdmin;
