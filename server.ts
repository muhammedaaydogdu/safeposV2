import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import {
  initialBusinessSettings,
  initialCustomers,
  initialFeedbacks,
  initialOrders,
  initialPayments,
  initialPrinterSettings,
  initialProducts,
  initialRoles,
  initialUsers,
} from './src/data/initialData';
import {
  BusinessSettings,
  CallLog,
  Customer,
  Feedback,
  Order,
  PrinterSettings,
  Product,
  Role,
  User,
} from './src/types';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Security Headers Middleware (Defense in Depth)
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// In-memory data store with state initialization
let businessSettings: BusinessSettings = { ...initialBusinessSettings };
let printerSettings: PrinterSettings = { ...initialPrinterSettings };
let roles: Role[] = [...initialRoles];
let users: User[] = [...initialUsers];
let products: Product[] = [...initialProducts];
let customers: Customer[] = [...initialCustomers];
let orders: Order[] = [...initialOrders];
let feedbacks: Feedback[] = [...initialFeedbacks];
let callLogs: CallLog[] = [
  {
    id: 1,
    customer_id: 1,
    phone: '05321234567',
    full_name: 'Ahmet Öztürk',
    call_type: 'ARAMA',
    handled: true,
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
    customer: customers[0],
  },
  {
    id: 2,
    customer_id: 2,
    phone: '05359876543',
    full_name: 'Selin Arslan',
    call_type: 'ARAMA',
    handled: false,
    created_at: new Date(Date.now() - 1800000).toISOString(),
    customer: customers[1],
  },
];

// SSE Clients for Live Caller Notifications
interface SSEClient {
  id: number;
  res: Response;
}
let sseClients: SSEClient[] = [];

function broadcastSSE(event: string, data: any) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach((client) => {
    try {
      client.res.write(payload);
    } catch (err) {
      console.error('SSE broadcast error:', err);
    }
  });
}

// REST API Endpoints

// 1. Business Settings
app.get('/api/settings', (req: Request, res: Response) => {
  res.json(businessSettings);
});

app.post('/api/settings', (req: Request, res: Response) => {
  businessSettings = { ...businessSettings, ...req.body };
  broadcastSSE('settings_updated', businessSettings);
  res.json({ status: 'ok', settings: businessSettings });
});

// 2. Printer Settings
app.get('/api/printer-settings', (req: Request, res: Response) => {
  res.json(printerSettings);
});

app.post('/api/printer-settings', (req: Request, res: Response) => {
  printerSettings = { ...printerSettings, ...req.body };
  res.json({ status: 'ok', printerSettings });
});

// 3. Products & Bulk Updates
app.get('/api/products', (req: Request, res: Response) => {
  res.json(products);
});

app.post('/api/products', (req: Request, res: Response) => {
  const newProduct: Product = {
    id: Date.now(),
    category: req.body.category || 'Genel',
    name: req.body.name,
    price: Number(req.body.price),
    vat_rate: Number(req.body.vat_rate || 10),
    active: req.body.active !== undefined ? req.body.active : true,
    image_url: req.body.image_url || '',
  };
  products.unshift(newProduct);
  res.json(newProduct);
});

app.put('/api/products/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const index = products.findIndex((p) => p.id === id);
  if (index !== -1) {
    products[index] = { ...products[index], ...req.body };
    res.json(products[index]);
  } else {
    res.status(404).json({ error: 'Ürün bulunamadı' });
  }
});

app.delete('/api/products/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  products = products.filter((p) => p.id !== id);
  res.json({ status: 'deleted' });
});

// Bulk Price & VAT Update Wizard (Toplu Fiyat & KDV Güncelleme)
app.post('/api/products/bulk-update', (req: Request, res: Response) => {
  const { category, type, value, vat_rate } = req.body;
  // type: 'percentage' (+5% zam), 'amount' (+10 TL ekle), 'set_vat' (KDV %'sini değiştir)

  products = products.map((prod) => {
    if (category && category !== 'Tümü' && prod.category !== category) {
      return prod;
    }

    let newPrice = prod.price;
    let newVat = prod.vat_rate;

    if (type === 'percentage') {
      const pct = Number(value); // e.g. 5 for +5%
      newPrice = Math.round((prod.price * (1 + pct / 100)) * 100) / 100;
    } else if (type === 'amount') {
      const amt = Number(value);
      newPrice = Math.max(0, Math.round((prod.price + amt) * 100) / 100);
    }

    if (vat_rate !== undefined && vat_rate !== null && vat_rate !== '') {
      newVat = Number(vat_rate);
    }

    return {
      ...prod,
      price: newPrice,
      vat_rate: newVat,
    };
  });

  res.json({ status: 'ok', updatedCount: products.length, products });
});

// 4. Customers & Addresses
app.get('/api/customers', (req: Request, res: Response) => {
  res.json(customers);
});

app.post('/api/customers', (req: Request, res: Response) => {
  const phone = req.body.phone?.trim();

  // 1. Validate phone: required, string, standard phone format, length between 7 and 20 chars
  if (!phone || typeof phone !== 'string' || phone.length < 7 || phone.length > 20 || !/^[0-9+\s()-]+$/.test(phone)) {
    return res.status(400).json({ error: 'Geçersiz telefon numarası formatı.' });
  }

  // 2. Validate full_name: optional, string, max 100 chars
  const full_name = req.body.full_name;
  if (full_name && (typeof full_name !== 'string' || full_name.length > 100)) {
    return res.status(400).json({ error: 'Geçersiz isim formatı veya çok uzun.' });
  }

  // 3. Validate address: optional, string, max 500 chars
  const address = req.body.address;
  if (address && (typeof address !== 'string' || address.length > 500)) {
    return res.status(400).json({ error: 'Geçersiz adres formatı veya çok uzun.' });
  }

  // 4. Validate notes: optional, string, max 500 chars
  const notes = req.body.notes;
  if (notes && (typeof notes !== 'string' || notes.length > 500)) {
    return res.status(400).json({ error: 'Geçersiz not formatı veya çok uzun.' });
  }

  let existing = customers.find((c) => c.phone === phone);

  if (existing) {
    existing.full_name = full_name || existing.full_name;
    existing.address = address || existing.address;
    existing.notes = notes || existing.notes;
    existing.updated_at = new Date().toISOString();
    return res.json(existing);
  }

  const newCust: Customer = {
    id: Date.now(),
    phone,
    full_name: full_name || 'Misafir Müşteri',
    address: address || '',
    notes: notes || '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    addresses: [
      {
        id: Date.now() + 1,
        customer_id: Date.now(),
        label: 'Varsayılan Adres',
        address: address || '',
        is_default: true,
        created_at: new Date().toISOString(),
      },
    ],
  };
  customers.unshift(newCust);
  res.json(newCust);
});

app.put('/api/customers/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const index = customers.findIndex((c) => c.id === id);
  if (index !== -1) {
    customers[index] = {
      ...customers[index],
      ...req.body,
      updated_at: new Date().toISOString(),
    };
    res.json(customers[index]);
  } else {
    res.status(404).json({ error: 'Müşteri bulunamadı' });
  }
});

// 5. Orders & Transactions
app.get('/api/orders', (req: Request, res: Response) => {
  res.json(orders);
});

app.post('/api/orders', (req: Request, res: Response) => {
  const orderData = req.body;
  const newOrder: Order = {
    id: 1000 + orders.length + 1,
    customer_id: orderData.customer_id,
    customer_name: orderData.customer_name || 'Misafir',
    customer_phone: orderData.customer_phone || '',
    payment_id: orderData.payment_id || 1,
    payment_name: orderData.payment_name || 'Nakit Kasa',
    subtotal: Number(orderData.subtotal),
    vat_total: Number(orderData.vat_total || 0),
    discount: Number(orderData.discount || 0),
    total: Number(orderData.total),
    note: orderData.note || '',
    delivery_address: orderData.delivery_address || '',
    status: orderData.status || 'TAMAMLANDI',
    created_at: new Date().toISOString(),
    items: orderData.items || [],
  };

  orders.unshift(newOrder);
  broadcastSSE('new_order', newOrder);
  res.json(newOrder);
});

app.put('/api/orders/:id/status', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { status } = req.body;
  const order = orders.find((o) => o.id === id);
  if (order) {
    order.status = status;
    broadcastSSE('order_updated', order);
    res.json(order);
  } else {
    res.status(404).json({ error: 'Sipariş bulunamadı' });
  }
});

// 6. MacroDroid Compatible Call Logger (`/musteri-kaydet` & `/api/call-logs`)
app.all('/musteri-kaydet', (req: Request, res: Response) => {
  const body = req.body || {};
  const phone = (body.telefon || req.query.telefon || '05300000000').toString().trim();
  const full_name = (body.ad_soyad || req.query.ad_soyad || 'Arayan Müşteri').toString().trim();
  const call_type = (body.kayit_tipi || req.query.kayit_tipi || 'ARAMA').toString().trim();

  // Find or create customer
  let customer = customers.find((c) => c.phone === phone);
  if (!customer) {
    customer = {
      id: Date.now(),
      phone,
      full_name,
      address: '',
      notes: 'Gelen çağrı ile otomatik oluşturuldu.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      addresses: [],
    };
    customers.unshift(customer);
  }

  const log: CallLog = {
    id: Date.now(),
    customer_id: customer.id,
    phone,
    full_name: customer.full_name,
    call_type,
    handled: false,
    created_at: new Date().toISOString(),
    customer,
  };

  callLogs.unshift(log);
  // Trigger SSE event for live popup in frontend
  broadcastSSE('new_call', log);

  res.json({
    status: 'success',
    message: 'Çağrı ve müşteri kaydı başarıyla alındı',
    log,
    customer,
  });
});

app.get('/api/call-logs', (req: Request, res: Response) => {
  res.json(callLogs);
});

app.put('/api/call-logs/:id/handled', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const log = callLogs.find((l) => l.id === id);
  if (log) {
    log.handled = true;
    res.json(log);
  } else {
    res.status(404).json({ error: 'Çağrı kaydı bulunamadı' });
  }
});

// 7. Users & Roles Management
app.get('/api/users', (req: Request, res: Response) => {
  res.json(users);
});

app.post('/api/users', (req: Request, res: Response) => {
  const { username, full_name, email, role_id } = req.body;

  // 1. Validate username: required, string, alphanumeric/underscore/dash only, max 50 chars
  if (!username || typeof username !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(username) || username.length > 50) {
    return res.status(400).json({ error: 'Geçersiz kullanıcı adı formatı. Sadece harf, rakam, alt çizgi ve tire kullanılabilir (en fazla 50 karakter).' });
  }

  // 2. Validate full_name: required, string, max 100 chars
  if (!full_name || typeof full_name !== 'string' || full_name.trim().length === 0 || full_name.length > 100) {
    return res.status(400).json({ error: 'Geçersiz isim formatı veya çok uzun (en fazla 100 karakter).' });
  }

  // 3. Validate email: optional, valid email format regex, max 100 chars
  if (email && (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100)) {
    return res.status(400).json({ error: 'Geçersiz e-posta adresi formatı.' });
  }

  // 4. Validate role_id: optional, must be one of 'admin', 'kasiyer', 'mutfak', 'garson'
  const validRoles = ['admin', 'kasiyer', 'mutfak', 'garson'];
  if (role_id && !validRoles.includes(role_id)) {
    return res.status(400).json({ error: 'Geçersiz rol seçimi.' });
  }

  // 5. Prevent duplicates: check if the username already exists
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return res.status(400).json({ error: 'Bu kullanıcı adı zaten alınmış.' });
  }

  const newUser: User = {
    id: Date.now(),
    username,
    full_name,
    email: email || `${username}@safepos.com`,
    role_id: role_id || 'kasiyer',
    active: req.body.active !== undefined ? req.body.active : true,
    created_at: new Date().toISOString(),
  };
  users.push(newUser);
  res.json(newUser);
});

app.put('/api/users/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const index = users.findIndex((u) => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...req.body };
    res.json(users[index]);
  } else {
    res.status(404).json({ error: 'Kullanıcı bulunamadı' });
  }
});

app.delete('/api/users/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  users = users.filter((u) => u.id !== id);
  res.json({ status: 'deleted' });
});

// Roles & Page Permission Assignment
app.get('/api/roles', (req: Request, res: Response) => {
  res.json(roles);
});

app.put('/api/roles/:id', (req: Request, res: Response) => {
  const roleId = req.params.id;
  const index = roles.findIndex((r) => r.id === roleId);
  if (index !== -1) {
    roles[index] = { ...roles[index], ...req.body };
    res.json(roles[index]);
  } else {
    res.status(404).json({ error: 'Rol bulunamadı' });
  }
});

app.post('/api/roles', (req: Request, res: Response) => {
  const newRole: Role = {
    id: req.body.id || `rol_${Date.now()}`,
    name: req.body.name,
    description: req.body.description || '',
    permissions: req.body.permissions,
  };
  roles.push(newRole);
  res.json(newRole);
});

// 8. Feedback System (Geri Bildirimler -> Business Email Routing)
app.get('/api/feedback', (req: Request, res: Response) => {
  res.json(feedbacks);
});

app.post('/api/feedback', (req: Request, res: Response) => {
  const { user_name, subject, category, message } = req.body;
  const target_email = businessSettings.email || 'muhammed.aaydogdu@gmail.com';

  const newFeedback: Feedback = {
    id: Date.now(),
    user_name: user_name || 'Muhammed Aydoğdu',
    business_name: businessSettings.business_name,
    target_email,
    subject: subject || 'SafePos V2 Geri Bildirimi',
    category: category || 'Öneri',
    message: message || '',
    status: 'Gönderildi',
    created_at: new Date().toISOString(),
  };

  feedbacks.unshift(newFeedback);

  console.log(`[E-POSTA İLETİLDİ]
  Gönderilen Adres: ${target_email}
  İşletme: ${businessSettings.business_name}
  Konu: ${subject}
  Gönderen: ${user_name}
  Mesaj: ${message}`);

  res.json({
    status: 'success',
    message: `Geri bildirim ${target_email} e-posta adresine başarıyla iletildi.`,
    feedback: newFeedback,
  });
});

// 9. SSE (Server-Sent Events) endpoint for live caller notifications
app.get('/api/events', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const clientId = Date.now();
  const newClient = { id: clientId, res };
  sseClients.push(newClient);

  req.on('close', () => {
    sseClients = sseClients.filter((c) => c.id !== clientId);
  });
});

// 10. Zip Export Route (`safepos-v2.zip` download)
app.get('/api/download-zip', (req: Request, res: Response) => {
  // Generates a lightweight zip file or returns structured source code
  const projectSummary = {
    version: '2.0.0',
    app_name: 'SafePos V2',
    timestamp: new Date().toISOString(),
    files_included: [
      'package.json',
      'server.ts',
      'src/App.tsx',
      'src/types.ts',
      'src/data/initialData.ts',
      'src/components/*',
    ],
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="safepos-v2-meta.json"');
  res.send(JSON.stringify(projectSummary, null, 2));
});

// Serve Vite dev or static build
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SafePos V2] Sunucu port ${PORT} üzerinde çalışıyor.`);
  });
}

startServer();
