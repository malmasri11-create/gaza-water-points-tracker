const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// مفتاح المشرف السري (يمكنك تغييره من إعدادات البيئة في Render)
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'GazaWater2026!';

// الأمان ومعالجة البيانات
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// دالة التحقق من صلاحية المشرف (Authentication Middleware)
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || authHeader !== `Bearer ${ADMIN_TOKEN}`) {
    return res.status(401).json({
      error: 'غير مصرح لك. هذه العملية للمشرفين فقط (تحتاج إلى رمز التحقق).'
    });
  }
  next();
}

// 50 سجل واقعي لنقاط توزيع المياه في غزة (بيانات تجريبية غير شخصية)
let waterPoints = [];
const areas = [
  { name: 'مدينة غزة', neighborhoods: ['الرمال', 'تل الهوا', 'الشيخ رضوان', 'النصر', 'الشجاعية', 'الدرج', 'الزيتون', 'الصبرة', 'الميناء', 'الصحابة'] },
  { name: 'شمال غزة', neighborhoods: ['جباليا البلد', 'مخيم جباليا', 'بيت لاهيا', 'بيت حانون', 'الصفطاوي', 'مشروع بيت لاهيا', 'التوام', 'السلاطين', 'الفالوجا', 'تل الزعتر'] },
  { name: 'المنطقة الوسطى', neighborhoods: ['دير البلح', 'النصيرات', 'البريج', 'المغازي', 'الزوايدة', 'المصدر', 'وادي غزة', 'أرض المفتي', 'المعسكر', 'الحكر'] },
  { name: 'خان يونس', neighborhoods: ['البلد', 'المواصي', 'معن', 'الأمل', 'بني سهيلا', 'عبسان', 'القرارة', 'خزاعة', 'السطر الغربي', 'الكتيبة'] },
  { name: 'رفح', neighborhoods: ['تل السلطان', 'الجنينة', 'الشابورة', 'البرازيل', 'خربة العدس', 'المواصي رفح', 'السلام', 'النصر رفح', 'السعودي', 'الزهور'] }
];

const statuses = ['متاح', 'قريباً', 'نفد'];
const schedules = ['08:00 صباحاً', '10:30 صباحاً', '01:00 ظهراً', '03:30 عصراً', '05:00 مساءً'];

let idCounter = 1;
areas.forEach(area => {
  area.neighborhoods.forEach((hood, idx) => {
    waterPoints.push({
      id: idCounter++,
      name: `نقطة مياه ${hood} (${idCounter - 1})`,
      area: area.name,
      status: statuses[idx % statuses.length],
      nextTruck: schedules[idx % schedules.length],
      waterType: idx % 2 === 0 ? 'مياه صالحة للشرب' : 'مياه للاستخدام المنزلي',
      updatedAt: new Date().toISOString()
    });
  });
});

// ================= REST API ENDPOINTS =================

// 1. GET - عرض جميع نقاط المياه (متاح للجميع)
app.get('/api/water-points', (req, res) => {
  const { area, status } = req.query;
  let result = waterPoints;
  if (area) result = result.filter(p => p.area === area);
  if (status) result = result.filter(p => p.status === status);
  res.json({ count: result.length, data: result });
});

// GET - عرض نقطة مياه واحدة
app.get('/api/water-points/:id', (req, res) => {
  const point = waterPoints.find(p => p.id === parseInt(req.params.id));
  if (!point) return res.status(404).json({ error: 'النقطة غير موجودة' });
  res.json(point);
});

// 2. POST - إضافة نقطة مياه جديدة (للمشرفين فقط)
app.post('/api/water-points', requireAdmin, (req, res) => {
  const { name, area, status, nextTruck, waterType } = req.body;
  if (!name || !area || !status) {
    return res.status(400).json({ error: 'يرجى إدخال الاسم والمنطقة والحالة.' });
  }
  const newPoint = {
    id: idCounter++,
    name,
    area,
    status,
    nextTruck: nextTruck || 'غير محدد',
    waterType: waterType || 'مياه صالحة للشرب',
    updatedAt: new Date().toISOString()
  };
  waterPoints.unshift(newPoint);
  res.status(201).json({ message: 'تمت الإضافة بنجاح', data: newPoint });
});

// 3. PUT - تحديث حالة نقطة مياه (للمشرفين فقط)
app.put('/api/water-points/:id', requireAdmin, (req, res) => {
  const point = waterPoints.find(p => p.id === parseInt(req.params.id));
  if (!point) return res.status(404).json({ error: 'النقطة غير موجودة' });

  const { name, area, status, nextTruck, waterType } = req.body;
  if (name) point.name = name;
  if (area) point.area = area;
  if (status) point.status = status;
  if (nextTruck) point.nextTruck = nextTruck;
  if (waterType) point.waterType = waterType;
  point.updatedAt = new Date().toISOString();

  res.json({ message: 'تم التحديث بنجاح', data: point });
});

// 4. DELETE - حذف نقطة مياه (للمشرفين فقط)
app.delete('/api/water-points/:id', requireAdmin, (req, res) => {
  const index = waterPoints.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'النقطة غير موجودة' });

  const deleted = waterPoints.splice(index, 1);
  res.json({ message: 'تم الحذف بنجاح', data: deleted[0] });
});

app.listen(PORT, () => {
  console.log(`Gaza Water Points Tracker running on port ${PORT}`);
});
