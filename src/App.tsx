import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { POSView } from './components/POSView';
import { OrdersView } from './components/OrdersView';
import { CustomersView } from './components/CustomersView';
import { CallsView } from './components/CallsView';
import { ProductsView } from './components/ProductsView';
import { ReportsView } from './components/ReportsView';
import { UsersView } from './components/UsersView';
import { SettingsView } from './components/SettingsView';
import { PrinterView } from './components/PrinterView';
import { FeedbackView } from './components/FeedbackView';
import { ReceiptModal } from './components/ReceiptModal';
import { FeedbackModal } from './components/FeedbackModal';
import { ProfileModal } from './components/ProfileModal';
import {
  initialBusinessSettings,
  initialCategories,
  initialCustomers,
  initialFeedbacks,
  initialOrders,
  initialPayments,
  initialPrinterSettings,
  initialProducts,
  initialRoles,
  initialUsers,
} from './data/initialData';
import {
  BusinessSettings,
  CallLog,
  Customer,
  Feedback,
  Order,
  Payment,
  PrinterSettings,
  Product,
  Role,
  User,
} from './types';

export default function App() {
  // Settings & Core State
  const [businessSettings, setBusinessSettings] = useState<BusinessSettings>(initialBusinessSettings);
  const [printerSettings, setPrinterSettings] = useState<PrinterSettings>(initialPrinterSettings);
  const [roles, setRoles] = useState<Role[]>(initialRoles);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [currentUser, setCurrentUser] = useState<User>(initialUsers[0]);

  // Catalog & Operations State
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<string[]>(initialCategories);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [callLogs, setCallLogs] = useState<CallLog[]>([
    {
      id: 1,
      customer_id: 1,
      phone: '05321234567',
      full_name: 'Ahmet Öztürk',
      call_type: 'ARAMA',
      handled: true,
      created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
      customer: initialCustomers[0],
    },
    {
      id: 2,
      customer_id: 2,
      phone: '05359876543',
      full_name: 'Selin Arslan',
      call_type: 'ARAMA',
      handled: false,
      created_at: new Date(Date.now() - 1800000).toISOString(),
      customer: initialCustomers[1],
    },
  ]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(initialFeedbacks);
  const [payments] = useState<Payment[]>(initialPayments);

  // Active Tab & Navigation
  const [activeTab, setActiveTab] = useState<string>('pos');
  const [selectedCustomerForOrder, setSelectedCustomerForOrder] = useState<Customer | null>(null);

  // Modals
  const [receiptModalOrder, setReceiptModalOrder] = useState<Order | null>(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);

  // Fetch initial data from backend API
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [
          settingsRes,
          printerRes,
          productsRes,
          customersRes,
          ordersRes,
          callLogsRes,
          usersRes,
          rolesRes,
          feedbacksRes,
        ] = await Promise.all([
          fetch('/api/settings').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/printer-settings').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/products').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/customers').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/orders').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/call-logs').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/users').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/roles').then((r) => (r.ok ? r.json() : null)),
          fetch('/api/feedback').then((r) => (r.ok ? r.json() : null)),
        ]);

        if (settingsRes) setBusinessSettings(settingsRes);
        if (printerRes) setPrinterSettings(printerRes);
        if (productsRes) setProducts(productsRes);
        if (customersRes) setCustomers(customersRes);
        if (ordersRes) setOrders(ordersRes);
        if (callLogsRes) setCallLogs(callLogsRes);
        if (usersRes) setUsers(usersRes);
        if (rolesRes) setRoles(rolesRes);
        if (feedbacksRes) setFeedbacks(feedbacksRes);
      } catch (err) {
        console.warn('API bağlantısı yerel verilerle başlatıldı:', err);
      }
    };

    fetchInitialData();
  }, []);

  // Connect SSE Stream for Live Caller ID
  useEffect(() => {
    const eventSource = new EventSource('/api/events');

    eventSource.addEventListener('new_call', (e: any) => {
      try {
        const newCall: CallLog = JSON.parse(e.data);
        setCallLogs((prev) => [newCall, ...prev]);
        // Sound or toast alert
        if (window.Notification && Notification.permission === 'granted') {
          new Notification('Gelen Arama (SafePos)', {
            body: `${newCall.phone} - ${newCall.full_name}`,
          });
        }
      } catch (err) {
        console.error('SSE parse error:', err);
      }
    });

    eventSource.addEventListener('new_order', (e: any) => {
      try {
        const newOrder: Order = JSON.parse(e.data);
        setOrders((prev) => [newOrder, ...prev]);
      } catch (err) {
        console.error('SSE order error:', err);
      }
    });

    return () => {
      eventSource.close();
    };
  }, []);

  // Current User Permission Lookup
  const userRole = roles.find((r) => r.id === currentUser.role_id) || roles[0];
  const permissions = userRole.permissions;

  // Handlers
  const handleSaveSettings = async (newSettings: BusinessSettings) => {
    setBusinessSettings(newSettings);
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSettings),
    });
  };

  const handleSavePrinterSettings = async (newPrinter: PrinterSettings) => {
    setPrinterSettings(newPrinter);
    await fetch('/api/printer-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPrinter),
    });
  };

  const handleOrderCompleted = async (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    if (printerSettings.auto_print) {
      setReceiptModalOrder(newOrder);
    }
    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder),
    });
  };

  const handleUpdateOrderStatus = async (orderId: number, status: Order['status']) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    await fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
  };

  const handleSaveCustomer = async (cust: Partial<Customer>): Promise<Customer> => {
    const isEdit = !!cust.id;
    let saved: Customer;

    if (isEdit) {
      setCustomers((prev) =>
        prev.map((c) => (c.id === cust.id ? { ...c, ...cust } as Customer : c))
      );
      saved = customers.find((c) => c.id === cust.id) as Customer;
      await fetch(`/api/customers/${cust.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cust),
      });
    } else {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cust),
      });
      saved = await res.json();
      setCustomers((prev) => [saved, ...prev]);
    }
    return saved;
  };

  const handleSaveProduct = async (prod: Partial<Product>): Promise<Product> => {
    const isEdit = !!prod.id;
    let saved: Product;

    if (isEdit) {
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, ...prod } as Product : p))
      );
      saved = products.find((p) => p.id === prod.id) as Product;
      await fetch(`/api/products/${prod.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prod),
      });
    } else {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prod),
      });
      saved = await res.json();
      setProducts((prev) => [saved, ...prev]);
    }
    return saved;
  };

  const handleDeleteProduct = async (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
  };

  const handleBulkUpdateProducts = async (params: {
    category?: string;
    type: 'percentage' | 'amount';
    value: number;
    vat_rate?: number;
  }) => {
    const res = await fetch('/api/products/bulk-update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (data.products) {
      setProducts(data.products);
    }
  };

  const handleMarkCallHandled = async (id: number) => {
    setCallLogs((prev) =>
      prev.map((l) => (l.id === id ? { ...l, handled: true } : l))
    );
    await fetch(`/api/call-logs/${id}/handled`, { method: 'PUT' });
  };

  const handleSimulateIncomingCall = async (phone: string, name: string) => {
    await fetch('/musteri-kaydet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        telefon: phone,
        ad_soyad: name,
        kayit_tipi: 'ARAMA',
      }),
    });
  };

  const handleSelectCustomerForOrder = (cust: Customer) => {
    setSelectedCustomerForOrder(cust);
    setActiveTab('pos');
  };

  const handleSaveUser = async (userData: Partial<User>): Promise<User> => {
    const isEdit = !!userData.id;
    let saved: User;

    if (isEdit) {
      const res = await fetch(`/api/users/${userData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (!res.ok) {
        const errData = await res.json();
        alert(`Hata: ${errData.error || 'Güncellenemedi'}`);
        throw new Error(errData.error);
      }
      saved = await res.json();
      setUsers((prev) => prev.map((u) => (u.id === userData.id ? saved : u)));
    } else {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (!res.ok) {
        const errData = await res.json();
        alert(`Hata: ${errData.error || 'Oluşturulamadı'}`);
        throw new Error(errData.error);
      }
      saved = await res.json();
      setUsers((prev) => [...prev, saved]);
    }
    return saved;
  };

  const handleDeleteUser = async (id: number) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
  };

  const handleSaveRole = async (roleObj: Role): Promise<Role> => {
    setRoles((prev) =>
      prev.map((r) => (r.id === roleObj.id ? roleObj : r))
    );
    await fetch(`/api/roles/${roleObj.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(roleObj),
    });
    return roleObj;
  };

  const handleSendFeedback = async (data: {
    user_name: string;
    subject: string;
    category: Feedback['category'];
    message: string;
  }) => {
    const res = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (result.feedback) {
      setFeedbacks((prev) => [result.feedback, ...prev]);
    }
  };

  const handleDownloadZip = () => {
    window.open('/api/download-zip', '_blank');
  };

  const unhandledCallsCount = callLogs.filter((l) => !l.handled).length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'HAZIRLANIYOR' || o.status === 'YOLDA').length;
  const latestCall = callLogs[0] || null;

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 font-sans text-slate-100 overflow-hidden select-none">
      
      {/* Top Header */}
      <Header
        businessSettings={businessSettings}
        currentUser={currentUser}
        activeCallsCount={unhandledCallsCount}
        latestCall={latestCall}
        onOpenCallLogs={() => setActiveTab('calls')}
        onOpenSettings={() => setActiveTab('settings')}
        onOpenPrinter={() => setActiveTab('printer')}
        onOpenFeedback={() => setShowFeedbackModal(true)}
        onOpenProfile={() => setShowProfileModal(true)}
        onDownloadZip={handleDownloadZip}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          permissions={permissions}
          unhandledCallsCount={unhandledCallsCount}
          pendingOrdersCount={pendingOrdersCount}
        />

        {/* Dynamic Main View */}
        <main className="flex-1 flex flex-col overflow-hidden bg-slate-950">
          {activeTab === 'pos' && permissions.pos && (
            <POSView
              products={products}
              categories={categories}
              customers={customers}
              payments={payments}
              businessSettings={businessSettings}
              selectedCustomerForOrder={selectedCustomerForOrder}
              onOrderCompleted={handleOrderCompleted}
              onAddNewCustomer={handleSaveCustomer}
            />
          )}

          {activeTab === 'orders' && permissions.orders && (
            <OrdersView
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onOpenReceipt={(order) => setReceiptModalOrder(order)}
            />
          )}

          {activeTab === 'customers' && permissions.customers && (
            <CustomersView
              customers={customers}
              onSaveCustomer={handleSaveCustomer}
              onSelectCustomerForOrder={handleSelectCustomerForOrder}
            />
          )}

          {activeTab === 'calls' && permissions.calls && (
            <CallsView
              callLogs={callLogs}
              onMarkHandled={handleMarkCallHandled}
              onSelectCustomerForOrder={handleSelectCustomerForOrder}
              onSimulateIncomingCall={handleSimulateIncomingCall}
            />
          )}

          {activeTab === 'products' && permissions.products && (
            <ProductsView
              products={products}
              categories={categories}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              onAddCategory={(cat) => setCategories((prev) => [...prev, cat])}
            />
          )}

          {activeTab === 'reports' && permissions.reports && (
            <ReportsView
              orders={orders}
              products={products}
              onBulkUpdateProducts={handleBulkUpdateProducts}
            />
          )}

          {activeTab === 'users' && permissions.users && (
            <UsersView
              users={users}
              roles={roles}
              onSaveUser={handleSaveUser}
              onDeleteUser={handleDeleteUser}
              onSaveRole={handleSaveRole}
            />
          )}

          {activeTab === 'settings' && permissions.settings && (
            <SettingsView
              businessSettings={businessSettings}
              onSaveSettings={handleSaveSettings}
            />
          )}

          {activeTab === 'printer' && permissions.printer && (
            <PrinterView
              printerSettings={printerSettings}
              businessSettings={businessSettings}
              onSavePrinterSettings={handleSavePrinterSettings}
            />
          )}

          {activeTab === 'feedback' && permissions.feedback && (
            <FeedbackView
              feedbacks={feedbacks}
              businessSettings={businessSettings}
              userName={currentUser.full_name}
              onSendFeedback={handleSendFeedback}
            />
          )}
        </main>

      </div>

      {/* Global Modals */}
      <ReceiptModal
        order={receiptModalOrder}
        businessSettings={businessSettings}
        printerSettings={printerSettings}
        onClose={() => setReceiptModalOrder(null)}
      />

      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        businessSettings={businessSettings}
        userName={currentUser.full_name}
        onSendFeedback={handleSendFeedback}
      />

      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        currentUser={currentUser}
        onUpdatePassword={(newPass) => {
          console.log('Şifre başarıyla güncellendi.');
        }}
      />

    </div>
  );
}
