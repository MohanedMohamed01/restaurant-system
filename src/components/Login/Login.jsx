import { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Login.module.css';

function Login() {
  const { login, registerRestaurant } = useRestaurant();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', owner: '', email: '', password: '' });
  const [message, setMessage] = useState('');

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    setMessage('');

    if (mode === 'login') {
      const result = login(form.email, form.password);
      if (!result.ok) setMessage(result.message);
      return;
    }

    const result = registerRestaurant(form);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setMode('login');
    setMessage('تم تسجيل المطعم. استنى موافقة صاحب السيستم وبعدين سجل دخول.');
  };

  const fillDemo = (email, password) => {
    setMode('login');
    setForm((prev) => ({ ...prev, email, password }));
    setMessage('');
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>🍽️</div>
        <h1 className={styles.title}>سيستم كاشير المطعم</h1>
        <p className={styles.subtitle}>صالة · مطبخ · دليفري · تيك أواي · تقارير</p>

        <div className="btn-group w-100 mb-3" role="group">
          <button
            type="button"
            className={`btn ${mode === 'login' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setMode('login')}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            className={`btn ${mode === 'register' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setMode('register')}
          >
            تسجيل مطعم جديد
          </button>
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <>
              <input
                className="form-control mb-2"
                placeholder="اسم المطعم"
                value={form.name}
                onChange={update('name')}
                required
              />
              <input
                className="form-control mb-2"
                placeholder="اسم صاحب المطعم"
                value={form.owner}
                onChange={update('owner')}
                required
              />
            </>
          )}

          <input
            className="form-control mb-2"
            type="email"
            placeholder="الإيميل"
            value={form.email}
            onChange={update('email')}
            required
          />
          <input
            className="form-control mb-3"
            type="password"
            placeholder="كلمة السر"
            value={form.password}
            onChange={update('password')}
            required
          />

          {message && <div className="alert alert-warning py-2">{message}</div>}

          <button className="btn btn-dark w-100 py-2 fw-bold" type="submit">
            {mode === 'login' ? 'دخول' : 'تسجيل المطعم'}
          </button>
        </form>

        <div className={styles.demo}>
          <p>حسابات تجريبية للتجربة:</p>
          <button type="button" onClick={() => fillDemo('admin@system.com', 'admin123')}>
            صاحب السيستم
          </button>
          <button type="button" onClick={() => fillDemo('demo@restaurant.com', '123456')}>
            مطعم مفعّل
          </button>
          <button type="button" onClick={() => fillDemo('baraka@restaurant.com', '123456')}>
            مطعم مستني الموافقة
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;