import { useState } from 'react';
import {
  useRestaurant,
  isSubscriptionActive,
} from '../../context/RestaurantContext.jsx';
import styles from './RestaurantsData.module.css';

function RestaurantsData({ onBack }) {
  const { restaurants } = useRestaurant();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [showAllPasswords, setShowAllPasswords] = useState(false);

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

  const remainingDays = (restaurant) => {
    if (!restaurant.subscriptionEnd) return null;
    return Math.ceil(
      (new Date(restaurant.subscriptionEnd) - new Date()) / (24 * 60 * 60 * 1000),
    );
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleString('ar-EG') : '—';

  const togglePassword = (id) =>
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));

  const exportCsv = () => {
    const rows = [
      [
        'رقم المطعم',
        'اسم المطعم',
        'صاحب المطعم',
        'الإيميل',
        'كلمة السر',
        'الحالة',
        'بداية الاشتراك',
        'نهاية الاشتراك',
        'الأيام المتبقية',
      ],
      ...visibleRestaurants.map((restaurant) => [
        restaurant.id,
        restaurant.name,
        restaurant.owner,
        restaurant.email,
        restaurant.password,
        statusLabels[statusOf(restaurant)],
        formatDate(restaurant.subscriptionStart),
        formatDate(restaurant.subscriptionEnd),
        remainingDays(restaurant) ?? '',
      ]),
    ];
    const csv =
      '\ufeff' +
      rows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'all-restaurants-data.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container-fluid py-4 px-3 px-md-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="fw-bold mb-1">بيانات كل المطاعم</h1>
          <p className="text-muted mb-0">
            كل بيانات المطاعم المسجلة معاك، بما فيها بيانات الدخول والاشتراكات.
          </p>
        </div>
        <button className="btn btn-dark fw-bold" onClick={onBack}>
          رجوع للوحة تحكم مهند
        </button>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {[
          ['all', 'الكل'],
          ['pending', 'مستنية الموافقة'],
          ['active', 'مفعّلة'],
          ['suspended', 'موقوفة يدويًا'],
          ['expired', 'اشتراكها خلص'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`btn fw-bold ${filter === value ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-outline-dark fw-bold"
          onClick={() => setShowAllPasswords((prev) => !prev)}
        >
          {showAllPasswords ? 'إخفاء كل كلمات السر' : 'إظهار كل كلمات السر'}
        </button>
        <button type="button" className="btn btn-outline-dark fw-bold" onClick={exportCsv}>
          تصدير البيانات Excel
        </button>
        <button
          type="button"
          className="btn btn-outline-dark fw-bold"
          onClick={() => window.print()}
        >
          طباعة البيانات
        </button>
      </div>

      <input
        className="form-control mb-3"
        placeholder="ابحث باسم المطعم أو صاحبه أو الإيميل..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <p className="fw-bold">عدد المطاعم الظاهرة: {visibleRestaurants.length}</p>

      {visibleRestaurants.length === 0 ? (
        <div className={styles.empty}>مفيش مطاعم مطابقة للبحث ده.</div>
      ) : (
        <div className={styles.tableWrap}>
          <table className="table table-striped align-middle mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>رقم المطعم</th>
                <th>اسم المطعم</th>
                <th>صاحب المطعم</th>
                <th>الإيميل</th>
                <th>كلمة السر</th>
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
                const passwordVisible = showAllPasswords || visiblePasswords[restaurant.id];

                return (
                  <tr key={restaurant.id}>
                    <td>{index + 1}</td>
                    <td>{restaurant.id}</td>
                    <td className="fw-bold">{restaurant.name}</td>
                    <td>{restaurant.owner}</td>
                    <td dir="ltr" className="text-end">{restaurant.email}</td>
                    <td>
                      <span className="d-inline-flex align-items-center gap-2">
                        <code>{passwordVisible ? restaurant.password : '••••••••'}</code>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark fw-bold"
                          onClick={() => togglePassword(restaurant.id)}
                        >
                          {passwordVisible ? 'إخفاء' : 'إظهار'}
                        </button>
                      </span>
                    </td>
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
      )}
    </div>
  );
}

export default RestaurantsData;
