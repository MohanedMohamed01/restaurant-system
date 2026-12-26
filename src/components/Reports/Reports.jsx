import { useMemo, useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext.jsx';
import Invoice from '../Invoice/Invoice.jsx';
import styles from './Reports.module.css';

const typeLabels = { table: 'صالة', delivery: 'دليفري', takeaway: 'تيك أواي' };
const methodLabels = { cash: 'كاش', card: 'كارت', wallet: 'محفظة' };

function Reports() {
  const {
    invoices,
    expenses,
    shift,
    settings,
    addExpense,
    refundInvoice,
    openShift,
    closeShift,
  } = useRestaurant();

  const [period, setPeriod] = useState('today');
  const [expenseForm, setExpenseForm] = useState({ title: '', amount: '' });
  const [cashInput, setCashInput] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const inPeriod = (date) => {
    const d = new Date(date);
    const now = new Date();
    if (period === 'today') return d.toDateString() === now.toDateString();
    if (period === 'week') return now - d <= 7 * 24 * 60 * 60 * 1000;
    if (period === 'month') return now - d <= 30 * 24 * 60 * 60 * 1000;
    return true;
  };

  const paidInvoices = invoices.filter((i) => i.status === 'paid' && inPeriod(i.createdAt));
  const periodExpenses = expenses.filter((e) => inPeriod(e.createdAt));

  const sales = paidInvoices.reduce((sum, i) => sum + i.total, 0);
  const expensesTotal = periodExpenses.reduce((sum, e) => sum + e.amount, 0);
  const average = paidInvoices.length ? sales / paidInvoices.length : 0;

  const byType = Object.keys(typeLabels).map((type) => ({
    label: typeLabels[type],
    total: paidInvoices.filter((i) => i.type === type).reduce((s, i) => s + i.total, 0),
    count: paidInvoices.filter((i) => i.type === type).length,
  }));

  const byMethod = Object.keys(methodLabels).map((method) => ({
    label: methodLabels[method],
    total: paidInvoices.filter((i) => i.method === method).reduce((s, i) => s + i.total, 0),
  }));

  const topItems = useMemo(() => {
    const map = {};
    paidInvoices.forEach((invoice) => {
      invoice.items.forEach((item) => {
        map[item.name] = (map[item.name] || 0) + item.qty;
      });
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [paidInvoices]);

  const cashSales = invoices
    .filter((i) => i.status === 'paid' && i.method === 'cash')
    .reduce((sum, i) => sum + i.total, 0);
  const expectedCash = (shift?.openingCash || 0) + cashSales - expensesTotal;

  const submitExpense = (event) => {
    event.preventDefault();
    addExpense(expenseForm);
    setExpenseForm({ title: '', amount: '' });
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="fw-bold mb-1">التقارير وإقفال اليوم</h1>
          <p className="text-muted mb-0">المبيعات والمصروفات والوردية في مكان واحد.</p>
        </div>
        <div className={styles.filters}>
          {[
            ['today', 'النهاردة'],
            ['week', 'آخر أسبوع'],
            ['month', 'آخر شهر'],
            ['all', 'الكل'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={period === value ? styles.active : ''}
              onClick={() => setPeriod(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="row g-3 mb-3">
        {[
          ['إجمالي المبيعات', `${sales.toFixed(0)} ${settings.currency}`],
          ['عدد الفواتير', paidInvoices.length],
          ['متوسط الفاتورة', `${average.toFixed(0)} ${settings.currency}`],
          ['المصروفات', `${expensesTotal.toFixed(0)} ${settings.currency}`],
          ['الصافي بعد المصروفات', `${(sales - expensesTotal).toFixed(0)} ${settings.currency}`],
        ].map(([label, value]) => (
          <div className="col-6 col-xl" key={label}>
            <div className={styles.stat}>
              <small>{label}</small>
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <div className={styles.panel}>
            <h2>المبيعات حسب النوع</h2>
            {byType.map((row) => (
              <div className={styles.row} key={row.label}>
                <span>{row.label} ({row.count} فاتورة)</span>
                <strong>{row.total.toFixed(0)}</strong>
              </div>
            ))}
            <hr />
            <h2>حسب طريقة الدفع</h2>
            {byMethod.map((row) => (
              <div className={styles.row} key={row.label}>
                <span>{row.label}</span>
                <strong>{row.total.toFixed(0)}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-4">
          <div className={styles.panel}>
            <h2>أكتر أصناف اتباعت</h2>
            {topItems.length === 0 ? (
              <p className="text-muted mb-0">لسه مفيش مبيعات في الفترة دي.</p>
            ) : (
              topItems.map(([name, qty]) => (
                <div className={styles.row} key={name}>
                  <span>{name}</span>
                  <strong>{qty} مرة</strong>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="col-lg-4">
          <div className={styles.panel}>
            <h2>الوردية والدرج</h2>
            {!shift || shift.closedAt ? (
              <>
                <label className="form-label">الكاش اللي في الدرج أول الوردية</label>
                <input
                  type="number"
                  min="0"
                  className="form-control mb-2"
                  value={cashInput}
                  onChange={(e) => setCashInput(e.target.value)}
                />
                <button
                  className="btn btn-dark w-100 fw-bold"
                  onClick={() => openShift(cashInput)}
                >
                  فتح وردية
                </button>
                {shift?.closedAt && (
                  <p className="mt-3 mb-0 fw-bold">
                    آخر إقفال: اتعد {shift.countedCash} {settings.currency}
                  </p>
                )}
              </>
            ) : (
              <>
                <div className={styles.row}>
                  <span>أول الوردية</span>
                  <strong>{shift.openingCash}</strong>
                </div>
                <div className={styles.row}>
                  <span>المفروض في الدرج</span>
                  <strong>{expectedCash.toFixed(0)} {settings.currency}</strong>
                </div>
                <label className="form-label mt-3">عد الدرج واكتب اللي لقيته</label>
                <input
                  type="number"
                  min="0"
                  className="form-control mb-2"
                  value={cashInput}
                  onChange={(e) => setCashInput(e.target.value)}
                />
                {cashInput !== '' && (
                  <p className="fw-bold">
                    الفرق: {(Number(cashInput) - expectedCash).toFixed(0)} {settings.currency}
                  </p>
                )}
                <button
                  className="btn btn-dark w-100 fw-bold"
                  onClick={() => closeShift(cashInput)}
                >
                  إقفال الوردية
                </button>
              </>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <form className={styles.panel} onSubmit={submitExpense}>
            <h2>مصروف جديد</h2>
            <input
              className="form-control mb-2"
              placeholder="المصروف: خضار، غاز، صيانة..."
              value={expenseForm.title}
              onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
              required
            />
            <input
              type="number"
              min="0"
              className="form-control mb-2"
              placeholder="المبلغ"
              value={expenseForm.amount}
              onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
              required
            />
            <button className="btn btn-dark w-100 fw-bold">تسجيل المصروف</button>

            <div className="mt-3">
              {periodExpenses.slice(0, 6).map((expense) => (
                <div className={styles.row} key={expense.id}>
                  <span>{expense.title}</span>
                  <strong>{expense.amount}</strong>
                </div>
              ))}
            </div>
          </form>
        </div>

        <div className="col-lg-7">
          <div className={styles.panel}>
            <h2>فواتير الفترة</h2>
            {invoices.filter((i) => inPeriod(i.createdAt)).length === 0 ? (
              <p className="text-muted mb-0">مفيش فواتير في الفترة دي.</p>
            ) : (
              invoices
                .filter((i) => inPeriod(i.createdAt))
                .slice(0, 12)
                .map((invoice) => (
                  <div className={styles.row} key={invoice.id}>
                    <span>
                      فاتورة #{invoice.id} · {typeLabels[invoice.type]} ·{' '}
                      {methodLabels[invoice.method]}
                      {invoice.status === 'refunded' && ' · مرتجعة'}
                    </span>
                    <span className="d-flex align-items-center gap-2">
                      <strong>{invoice.total.toFixed(0)}</strong>
                      <button
                        className="btn btn-sm btn-outline-dark fw-bold"
                        onClick={() => setSelectedInvoice(invoice)}
                      >
                        عرض وطباعة
                      </button>
                      {invoice.status === 'paid' && (
                        <button
                          className="btn btn-sm btn-outline-danger fw-bold"
                          onClick={() => {
                            if (window.confirm('متأكد إنك عايز تعمل مرتجع للفاتورة دي؟')) {
                              refundInvoice(invoice.id);
                            }
                          }}
                        >
                          مرتجع
                        </button>
                      )}
                    </span>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>

      {selectedInvoice && (
        <Invoice invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      )}
    </div>
  );
}

export default Reports;