import { useRestaurant } from '../../context/RestaurantContext.jsx';
import styles from './Kitchen.module.css';

const columns = [
  { status: 'new', title: 'طلبات جديدة', next: 'preparing', button: 'ابدأ التحضير' },
  { status: 'preparing', title: 'بيتحضر دلوقتي', next: 'ready', button: 'جاهز' },
  { status: 'ready', title: 'جاهز للتقديم', next: 'served', button: 'اتقدم' },
];

const typeLabels = {
  table: 'صالة',
  delivery: 'دليفري',
  takeaway: 'تيك أواي',
};

function Kitchen() {
  const { orders, updateKitchenBatch } = useRestaurant();

  const minutesAgo = (date) =>
    Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));

  // كل دفعة بتظهر لوحدها: الطلب الأصلي مرة، وكل إضافة جديدة مرة.
  const kitchenCards = orders
    .filter((order) => !['paid', 'cancelled'].includes(order.status))
    .flatMap((order) => {
      const batches =
        order.kitchenBatches ||
        [
          {
            id: 1,
            items: order.items,
            status: order.status,
            createdAt: order.createdAt,
          },
        ];

      return batches.map((batch, index) => ({
        order,
        batch,
        isAddition: index > 0,
      }));
    });

  return (
    <div>
      <h1 className="fw-bold mb-1">شاشة المطبخ</h1>
      <p className="text-muted mb-4">
        كل إضافة جديدة على طلب قديم بتظهر لوحدها، من غير ما الطلب كله يتعاد.
      </p>

      <div className="row g-3">
        {columns.map((column) => {
          const columnCards = kitchenCards.filter(
            ({ batch }) => batch.status === column.status,
          );

          return (
            <div className="col-lg-4" key={column.status}>
              <div className={styles.column}>
                <h2>
                  {column.title}
                  <span>{columnCards.length}</span>
                </h2>

                {columnCards.length === 0 ? (
                  <p className={styles.empty}>مفيش طلبات هنا.</p>
                ) : (
                  columnCards.map(({ order, batch, isAddition }) => (
                    <div className={styles.card} key={`${order.id}-${batch.id}`}>
                      <div className="d-flex justify-content-between gap-2">
                        <strong>
                          طلب #{order.id}
                          {isAddition && ' · إضافة جديدة'}
                        </strong>
                        <small className="text-muted">
                          من {minutesAgo(batch.createdAt)} دقيقة
                        </small>
                      </div>
                      <small className="text-muted d-block mb-2">
                        {typeLabels[order.type]}
                        {order.tableId ? ` · ترابيزة ${order.tableId}` : ''}
                        {order.customer?.name ? ` · ${order.customer.name}` : ''}
                      </small>

                      {batch.items.map((item, index) => (
                        <div className={styles.item} key={`${item.menuId}-${index}`}>
                          <span>
                            {item.name} × {item.qty}
                          </span>
                          {item.note && <small>ملحوظة: {item.note}</small>}
                        </div>
                      ))}

                      <button
                        className="btn btn-dark w-100 mt-3 fw-bold"
                        onClick={() =>
                          updateKitchenBatch(order.id, batch.id, column.next)
                        }
                      >
                        {column.button}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Kitchen;
