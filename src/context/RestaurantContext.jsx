import { createContext, useContext, useEffect, useState } from 'react';
import {
  initialSettings,
  initialCategories,
  initialMenu,
  initialInventory,
  initialDrivers,
  initialRestaurants,
  SUPER_ADMIN,
} from '../data/initialData.js';

const RestaurantContext = createContext(null);

const STORAGE_KEY = 'restaurant_system_v2';
const OLD_STORAGE_KEY = 'restaurant_system_v1';

const makeTables = (count) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    status: 'free',
    orderId: null,
    reservedName: '',
  }));

// بيانات كل مطعم لوحده: المنيو والطلبات والفواتير والمخزون والإعدادات.
const makeRestaurantData = (restaurantName = initialSettings.restaurantName) => ({
  settings: { ...initialSettings, restaurantName },
  categories: [...initialCategories],
  menu: initialMenu.map((item) => ({ ...item })),
  inventory: initialInventory.map((item) => ({ ...item })),
  inventoryLog: [],
  drivers: initialDrivers.map((driver) => ({ ...driver })),
  tables: makeTables(initialSettings.tablesCount),
  orders: [],
  invoices: [],
  expenses: [],
  shift: null,
  nextOrderId: 1,
  nextInvoiceId: 1,
});

const defaultState = () => ({
  user: null,
  restaurants: initialRestaurants,
  dataByRestaurant: Object.fromEntries(
    initialRestaurants.map((restaurant) => [
      restaurant.id,
      makeRestaurantData(restaurant.name),
    ]),
  ),
});

const loadState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...defaultState(), ...parsed, user: null };
    }

    // نقل البيانات القديمة: تفضل مع المطعم التجريبي الأول،
    // وكل مطعم تاني يبدأ ببياناته النضيفة لوحده.
    const oldSaved = localStorage.getItem(OLD_STORAGE_KEY);
    if (oldSaved) {
      const old = JSON.parse(oldSaved);
      const restaurants = old.restaurants || initialRestaurants;
      const dataByRestaurant = {};

      restaurants.forEach((restaurant) => {
        dataByRestaurant[restaurant.id] =
          restaurant.id === 1
            ? {
                ...makeRestaurantData(restaurant.name),
                settings: old.settings || makeRestaurantData(restaurant.name).settings,
                categories: old.categories || [...initialCategories],
                menu: old.menu || initialMenu,
                inventory: old.inventory || initialInventory,
                inventoryLog: old.inventoryLog || [],
                drivers: old.drivers || initialDrivers,
                tables: old.tables || makeTables(initialSettings.tablesCount),
                orders: old.orders || [],
                invoices: old.invoices || [],
                expenses: old.expenses || [],
                shift: old.shift || null,
                nextOrderId: old.nextOrderId || 1,
                nextInvoiceId: old.nextInvoiceId || 1,
              }
            : makeRestaurantData(restaurant.name);
      });

      return { user: null, restaurants, dataByRestaurant };
    }

    return defaultState();
  } catch {
    return defaultState();
  }
};

export const addMonths = (date, months) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
};

export const isSubscriptionActive = (restaurant) =>
  restaurant?.status === 'active' &&
  restaurant.subscriptionEnd &&
  new Date(restaurant.subscriptionEnd) > new Date();

export function RestaurantProvider({ children }) {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const currentRestaurantId =
    state.user?.role === 'restaurant' ? state.user.restaurantId : null;

  const data =
    (currentRestaurantId && state.dataByRestaurant[currentRestaurantId]) ||
    makeRestaurantData();

  const patch = (partial) =>
    setState((prev) => ({
      ...prev,
      ...(typeof partial === 'function' ? partial(prev) : partial),
    }));

  // أي تعديل في الشغل اليومي بيحصل على بيانات المطعم اللي داخل بس.
  const patchData = (updater) => {
    setState((prev) => {
      const restaurantId =
        prev.user?.role === 'restaurant' ? prev.user.restaurantId : null;
      if (!restaurantId) return prev;

      const currentData =
        prev.dataByRestaurant[restaurantId] || makeRestaurantData();
      const changes =
        typeof updater === 'function' ? updater(currentData) : updater;
      return {
        ...prev,
        dataByRestaurant: {
          ...prev.dataByRestaurant,
          [restaurantId]: { ...currentData, ...changes },
        },
      };
    });
  };

  const login = (email, password) => {
    const cleanEmail = email.trim().toLowerCase();

    if (cleanEmail === SUPER_ADMIN.email && password === SUPER_ADMIN.password) {
      patch({ user: { role: 'superadmin', name: 'مهند' } });
      return { ok: true };
    }

    const restaurant = state.restaurants.find(
      (r) => r.email.toLowerCase() === cleanEmail && r.password === password,
    );

    if (!restaurant) return { ok: false, message: 'الإيميل أو كلمة السر غلط' };
    if (restaurant.status === 'pending') {
      return { ok: false, message: 'حساب المطعم لسه مستني موافقة مهند' };
    }
    if (restaurant.status === 'suspended') {
      return { ok: false, message: 'حساب المطعم موقوف، كلم مهند' };
    }
    if (!isSubscriptionActive(restaurant)) {
      return { ok: false, message: 'اشتراك المطعم خلص، جدد الاشتراك عشان تكمل' };
    }

    setState((prev) => ({
      ...prev,
      user: { role: 'restaurant', restaurantId: restaurant.id, name: restaurant.name },
      dataByRestaurant: {
        ...prev.dataByRestaurant,
        [restaurant.id]:
          prev.dataByRestaurant[restaurant.id] || makeRestaurantData(restaurant.name),
      },
    }));
    return { ok: true };
  };

  const registerRestaurant = ({ name, owner, email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const exists = state.restaurants.some((r) => r.email.toLowerCase() === cleanEmail);
    if (exists) return { ok: false, message: 'الإيميل ده مسجل قبل كده' };

    const restaurant = {
      id: Date.now(),
      name,
      owner,
      email: cleanEmail,
      password,
      status: 'pending',
      subscriptionStart: null,
      subscriptionEnd: null,
      lastChange: null,
    };

    setState((prev) => ({
      ...prev,
      restaurants: [...prev.restaurants, restaurant],
      dataByRestaurant: {
        ...prev.dataByRestaurant,
        [restaurant.id]: makeRestaurantData(name),
      },
    }));
    return { ok: true };
  };

  const addRestaurant = ({ name, owner, email, password, status, months }) => {
    const cleanEmail = email.trim().toLowerCase();
    const exists = state.restaurants.some((r) => r.email.toLowerCase() === cleanEmail);
    if (exists) return { ok: false, message: 'الإيميل ده مسجل قبل كده' };

    const now = new Date().toISOString();
    const restaurant = {
      id: Date.now(),
      name,
      owner,
      email: cleanEmail,
      password,
      status,
      subscriptionStart: status === 'active' ? now : null,
      subscriptionEnd: status === 'active' ? addMonths(now, Number(months) || 6) : null,
      lastChange: null,
    };

    setState((prev) => ({
      ...prev,
      restaurants: [restaurant, ...prev.restaurants],
      dataByRestaurant: {
        ...prev.dataByRestaurant,
        [restaurant.id]: makeRestaurantData(name),
      },
    }));
    return { ok: true };
  };

  const logout = () => patch({ user: null });

  const changeRestaurant = (id, updater) => {
    patch((prev) => ({
      restaurants: prev.restaurants.map((restaurant) => {
        if (restaurant.id !== id) return restaurant;
        return {
          ...restaurant,
          ...updater(restaurant),
          lastChange: {
            status: restaurant.status,
            subscriptionStart: restaurant.subscriptionStart,
            subscriptionEnd: restaurant.subscriptionEnd,
          },
        };
      }),
    }));
  };

  const activateRestaurant = (id, months = 6) => {
    const now = new Date().toISOString();
    changeRestaurant(id, () => ({
      status: 'active',
      subscriptionStart: now,
      subscriptionEnd: addMonths(now, months),
    }));
  };

  const suspendRestaurant = (id) => {
    changeRestaurant(id, () => ({ status: 'suspended' }));
  };

  const renewRestaurant = (id, months = 6) => {
    changeRestaurant(id, (restaurant) => {
      const now = new Date();
      const currentEnd = restaurant.subscriptionEnd
        ? new Date(restaurant.subscriptionEnd)
        : now;
      const base = currentEnd > now ? currentEnd : now;
      return {
        status: 'active',
        subscriptionStart: restaurant.subscriptionStart || now.toISOString(),
        subscriptionEnd: addMonths(base, months),
      };
    });
  };

  const adjustSubscription = (id, months) => {
    changeRestaurant(id, (restaurant) => ({
      subscriptionEnd: restaurant.subscriptionEnd
        ? addMonths(restaurant.subscriptionEnd, months)
        : addMonths(new Date(), months),
    }));
  };

  const undoRestaurantChange = (id) => {
    patch((prev) => ({
      restaurants: prev.restaurants.map((restaurant) => {
        if (restaurant.id !== id || !restaurant.lastChange) return restaurant;
        return { ...restaurant, ...restaurant.lastChange, lastChange: null };
      }),
    }));
  };

  const calcOrder = (order, discountPercent = 0) => {
    const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const service = order.type === 'table' ? (subtotal * data.settings.serviceRate) / 100 : 0;
    const delivery = order.type === 'delivery' ? data.settings.deliveryFee : 0;
    const beforeDiscount = subtotal + service + delivery;
    const percent = Math.min(100, Math.max(0, Number(discountPercent || 0)));
    const discount = (beforeDiscount * percent) / 100;
    const total = Math.max(0, beforeDiscount - discount);
    return { subtotal, service, delivery, discount, discountPercent: percent, total };
  };

  const createOrder = ({ type, tableId = null, customer = {}, items, driverId = null }) => {
    const order = {
      id: data.nextOrderId,
      type,
      tableId,
      customer,
      items,
      driverId,
      status: 'new',
      kitchenBatches: [
        {
          id: 1,
          items,
          status: 'new',
          createdAt: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
    };

    patchData((prev) => ({
      orders: [order, ...prev.orders],
      nextOrderId: prev.nextOrderId + 1,
      tables: prev.tables.map((table) =>
        table.id === tableId
          ? { ...table, status: 'occupied', orderId: order.id, reservedName: '' }
          : table,
      ),
    }));

    return order;
  };

  const addItemsToOrder = (orderId, newItems) => {
    patchData((prev) => ({
      orders: prev.orders.map((order) => {
        if (order.id !== orderId) return order;

        const oldBatches =
          order.kitchenBatches ||
          [
            {
              id: 1,
              items: order.items,
              status: order.status === 'new' ? 'new' : 'served',
              createdAt: order.createdAt,
            },
          ];

        return {
          ...order,
          items: [...order.items, ...newItems],
          status: 'new',
          kitchenBatches: [
            ...oldBatches,
            {
              id: Date.now(),
              items: newItems,
              status: 'new',
              createdAt: new Date().toISOString(),
            },
          ],
        };
      }),
    }));
  };

  const updateKitchenBatch = (orderId, batchId, status) => {
    patchData((prev) => {
      const orders = prev.orders.map((order) => {
        if (order.id !== orderId) return order;

        const kitchenBatches = (order.kitchenBatches || []).map((batch) =>
          batch.id === batchId ? { ...batch, status } : batch,
        );

        let orderStatus = order.status;
        if (!['out', 'delivered', 'paid', 'cancelled'].includes(order.status)) {
          if (kitchenBatches.some((batch) => batch.status === 'new')) {
            orderStatus = 'new';
          } else if (kitchenBatches.some((batch) => batch.status === 'preparing')) {
            orderStatus = 'preparing';
          } else if (kitchenBatches.some((batch) => batch.status === 'ready')) {
            orderStatus = 'ready';
          } else if (kitchenBatches.length) {
            orderStatus = 'served';
          }
        }

        return { ...order, kitchenBatches, status: orderStatus };
      });

      const updatedOrder = orders.find((order) => order.id === orderId);
      const allReadyOrServed =
        updatedOrder?.kitchenBatches?.length &&
        updatedOrder.kitchenBatches.every((batch) =>
          ['ready', 'served'].includes(batch.status),
        );

      return {
        orders,
        tables: prev.tables.map((table) =>
          table.orderId === orderId && allReadyOrServed
            ? { ...table, status: 'waiting' }
            : table,
        ),
      };
    });
  };

  const updateOrderStatus = (orderId, status) => {
    patchData((prev) => ({
      orders: prev.orders.map((order) =>
        order.id === orderId ? { ...order, status } : order,
      ),
      tables: prev.tables.map((table) =>
        table.orderId === orderId && status === 'ready'
          ? { ...table, status: 'waiting' }
          : table,
      ),
    }));
  };

  const cancelOrder = (orderId) => {
    patchData((prev) => ({
      orders: prev.orders.map((order) =>
        order.id === orderId ? { ...order, status: 'cancelled' } : order,
      ),
      tables: prev.tables.map((table) =>
        table.orderId === orderId
          ? { ...table, status: 'free', orderId: null, reservedName: '' }
          : table,
      ),
    }));
  };

  const moveOrderToTable = (orderId, newTableId) => {
    patchData((prev) => ({
      orders: prev.orders.map((order) =>
        order.id === orderId ? { ...order, tableId: newTableId } : order,
      ),
      tables: prev.tables.map((table) => {
        if (table.orderId === orderId) {
          return { ...table, status: 'free', orderId: null, reservedName: '' };
        }
        if (table.id === newTableId) {
          return { ...table, status: 'occupied', orderId, reservedName: '' };
        }
        return table;
      }),
    }));
  };

  const reserveTable = (tableId, name) => {
    patchData((prev) => ({
      tables: prev.tables.map((table) =>
        table.id === tableId
          ? { ...table, status: name ? 'reserved' : 'free', reservedName: name || '' }
          : table,
      ),
    }));
  };

  const payOrder = (
    orderId,
    { method = 'cash', paid = 0, discount = 0 } = {},
    orderOverride = null,
  ) => {
    const order = orderOverride || data.orders.find((o) => o.id === orderId);
    if (!order) return null;

    const totals = calcOrder(order, discount);
    const invoice = {
      id: data.nextInvoiceId,
      orderId,
      type: order.type,
      tableId: order.tableId,
      customer: order.customer,
      items: order.items,
      ...totals,
      method,
      paid,
      change: Math.max(0, paid - totals.total),
      status: 'paid',
      createdAt: new Date().toISOString(),
    };

    patchData((prev) => ({
      invoices: [invoice, ...prev.invoices],
      nextInvoiceId: prev.nextInvoiceId + 1,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'paid' } : o,
      ),
      tables: prev.tables.map((table) =>
        table.orderId === orderId
          ? { ...table, status: 'free', orderId: null, reservedName: '' }
          : table,
      ),
    }));

    return invoice;
  };

  const refundInvoice = (invoiceId) => {
    patchData((prev) => ({
      invoices: prev.invoices.map((invoice) =>
        invoice.id === invoiceId ? { ...invoice, status: 'refunded' } : invoice,
      ),
    }));
  };

  const addExpense = ({ title, amount }) => {
    patchData((prev) => ({
      expenses: [
        { id: Date.now(), title, amount: Number(amount), createdAt: new Date().toISOString() },
        ...prev.expenses,
      ],
    }));
  };

  const openShift = (openingCash) => {
    patchData({
      shift: {
        openedAt: new Date().toISOString(),
        openingCash: Number(openingCash) || 0,
        closedAt: null,
        countedCash: null,
      },
    });
  };

  const closeShift = (countedCash) => {
    patchData((prev) => ({
      shift: prev.shift
        ? {
            ...prev.shift,
            closedAt: new Date().toISOString(),
            countedCash: Number(countedCash) || 0,
          }
        : null,
    }));
  };

  const saveMenuItem = (item) => {
    patchData((prev) => ({
      menu: item.id
        ? prev.menu.map((m) => (m.id === item.id ? { ...m, ...item } : m))
        : [...prev.menu, { ...item, id: Date.now(), available: true }],
      categories: prev.categories.includes(item.category)
        ? prev.categories
        : [...prev.categories, item.category],
    }));
  };

  const deleteMenuItem = (id) => {
    patchData((prev) => ({ menu: prev.menu.filter((m) => m.id !== id) }));
  };

  const toggleMenuItem = (id) => {
    patchData((prev) => ({
      menu: prev.menu.map((m) =>
        m.id === id ? { ...m, available: !m.available } : m,
      ),
    }));
  };

  const saveInventoryItem = (item) => {
    patchData((prev) => ({
      inventory: item.id
        ? prev.inventory.map((i) => (i.id === item.id ? { ...i, ...item } : i))
        : [...prev.inventory, { ...item, id: Date.now() }],
    }));
  };

  const adjustInventory = (id, amount, reason) => {
    patchData((prev) => {
      const item = prev.inventory.find((i) => i.id === id);
      return {
        inventory: prev.inventory.map((i) =>
          i.id === id ? { ...i, qty: Math.max(0, i.qty + Number(amount)) } : i,
        ),
        inventoryLog: [
          {
            id: Date.now(),
            itemName: item?.name || '',
            amount: Number(amount),
            reason,
            createdAt: new Date().toISOString(),
          },
          ...prev.inventoryLog,
        ],
      };
    });
  };

  const saveDriver = (driver) => {
    patchData((prev) => ({
      drivers: driver.id
        ? prev.drivers.map((d) => (d.id === driver.id ? { ...d, ...driver } : d))
        : [...prev.drivers, { ...driver, id: Date.now(), available: true }],
    }));
  };

  const updateSettings = (newSettings) => {
    patchData((prev) => {
      const settings = { ...prev.settings, ...newSettings };
      const tables =
        settings.tablesCount === prev.tables.length
          ? prev.tables
          : makeTables(settings.tablesCount).map(
              (table, index) => prev.tables[index] || table,
            );
      return { settings, tables };
    });
  };

  const value = {
      user: state.user,
      restaurants: state.restaurants,
      ...data,
      login,
      registerRestaurant,
      addRestaurant,
      logout,
      activateRestaurant,
      suspendRestaurant,
      renewRestaurant,
      adjustSubscription,
      undoRestaurantChange,
      calcOrder,
      createOrder,
      addItemsToOrder,
      updateKitchenBatch,
      updateOrderStatus,
      cancelOrder,
      moveOrderToTable,
      reserveTable,
      payOrder,
      refundInvoice,
      addExpense,
      openShift,
      closeShift,
      saveMenuItem,
      deleteMenuItem,
      toggleMenuItem,
      saveInventoryItem,
      adjustInventory,
      saveDriver,
      updateSettings,
  };

  return (
    <RestaurantContext.Provider value={value}>
      {children}
    </RestaurantContext.Provider>
  );
}

export const useRestaurant = () => useContext(RestaurantContext);
