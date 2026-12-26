import { useState } from 'react';
import { useRestaurant, isSubscriptionActive } from './context/RestaurantContext.jsx';
import Sidebar from './components/Sidebar/Sidebar.jsx';
import Home from './components/Home/Home.jsx';
import Cashier from './components/Cashier/Cashier.jsx';
import Tables from './components/Tables/Tables.jsx';
import Orders from './components/Orders/Orders.jsx';
import Kitchen from './components/Kitchen/Kitchen.jsx';
import Delivery from './components/Delivery/Delivery.jsx';
import Takeaway from './components/Takeaway/Takeaway.jsx';
import Reports from './components/Reports/Reports.jsx';
import Menu from './components/Menu/Menu.jsx';
import Inventory from './components/Inventory/Inventory.jsx';
import Settings from './components/Settings/Settings.jsx';
import Login from './components/Login/Login.jsx';
import SuperAdmin from './components/SuperAdmin/SuperAdmin.jsx';
import Invoice from './components/Invoice/Invoice.jsx';

function App() {
  const { user, restaurants, logout, orders, updateKitchenBatch } = useRestaurant();
  const [page, setPage] = useState('home');
  const [cashierConfig, setCashierConfig] = useState({
    type: 'table',
    tableId: null,
    orderId: null,
  });
  const [paymentRequest, setPaymentRequest] = useState(null);

  const openCashier = (config) => {
    setCashierConfig({ type: 'table', tableId: null, orderId: null, ...config });
    setPage('cashier');
  };

  if (!user) return <Login />;
  if (user.role === 'superadmin') return <SuperAdmin />;

  const restaurant = restaurants.find((r) => r.id === user.restaurantId);
  if (!isSubscriptionActive(restaurant)) {
    return (
      <div className="container py-5 text-center">
        <h2 className="fw-bold mb-3">الاشتراك واقف</h2>
        <p className="text-muted">
          اشتراك المطعم خلص أو الحساب موقوف. كلم مهند للتجديد.
        </p>
        <button className="btn btn-dark" onClick={logout}>
          تسجيل الخروج
        </button>
      </div>
    );
  }

  const readyAlerts = (orders || [])
    .filter((order) => !['paid', 'cancelled'].includes(order.status))
    .flatMap((order) =>
      (order.kitchenBatches || [])
        .map((batch, index) => ({ order, batch, isAddition: index > 0 }))
        .filter(({ batch }) => batch.status === 'ready'),
    );

  return (
    <div className="d-flex">
      {readyAlerts.length > 0 && (
        <div
          style={{
            position: 'fixed',
            top: 16,
            left: 16,
            zIndex: 2000,
            display: 'grid',
            gap: 10,
            maxWidth: 360,
          }}
        >
          {readyAlerts.map(({ order, batch, isAddition }) => (
            <div
              key={`${order.id}-${batch.id}`}
              className="alert alert-success shadow mb-0"
              role="alert"
            >
              <strong>
                🔔 الطلب #{order.id}
                {isAddition ? ' — الإضافة الجديدة' : ''} جاهز
              </strong>
              <div>
                {order.tableId
                  ? `ترابيزة ${order.tableId}`
                  : order.customer?.name || 'طلب جاهز للتسليم'}
              </div>
              <button
                className="btn btn-sm btn-dark mt-2 fw-bold"
                onClick={() => updateKitchenBatch(order.id, batch.id, 'served')}
              >
                استلمته
              </button>
            </div>
          ))}
        </div>
      )}
      <Sidebar page={page} setPage={setPage} />
      <main className="flex-grow-1 p-3 p-md-4" style={{ minWidth: 0 }}>
        {page === 'home' && <Home setPage={setPage} openCashier={openCashier} />}
        {page === 'cashier' && (
          <Cashier
            key={JSON.stringify(cashierConfig)}
            config={cashierConfig}
            setPage={setPage}
            onPaid={setPaymentRequest}
          />
        )}
        {page === 'tables' && <Tables openCashier={openCashier} />}
        {page === 'orders' && (
          <Orders openCashier={openCashier} onPaid={setPaymentRequest} />
        )}
        {page === 'kitchen' && <Kitchen />}
        {page === 'delivery' && (
          <Delivery openCashier={openCashier} onPaid={setPaymentRequest} />
        )}
        {page === 'takeaway' && (
          <Takeaway openCashier={openCashier} onPaid={setPaymentRequest} />
        )}
        {page === 'reports' && <Reports />}
        {page === 'menu' && <Menu />}
        {page === 'inventory' && <Inventory />}
        {page === 'settings' && <Settings />}
      </main>

      {paymentRequest && (
        <Invoice
          paymentRequest={paymentRequest}
          onClose={() => setPaymentRequest(null)}
        />
      )}
    </div>
  );
}

export default App;
