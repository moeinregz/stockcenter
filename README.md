# Stockcenter
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmoeinregz%2Fstockcenter&project-name=stockcenter&repository-name=stockcenter-vercel&env=ADMIN_PASSWORD&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22mongodbatlas%22%2C%22productSlug%22%3A%22atlas%22%2C%22protocol%22%3A%22storage%22%7D%5D)

دکمهٔ بالا در Vercel یک کپی جدید از مخزن می‌سازد. MongoDB Atlas را در مرحلهٔ Storage تأیید و هزینهٔ پلن را بررسی کنید. پیشوند سفارشی اضافه نکنید تا متغیر MONGODB_URI در پروژه تنظیم شود. برای ADMIN_PASSWORD رمز قوی و اختصاصی بگذارید. برای اتصال مستقیم به مخزن اصلی از Import و سپس Storage استفاده کنید.

Node.js 22+ 

```
npm ci
npm run build
npm start
```

## MongoDB Atlas

در Atlas از بخش Database Access کاربر اختصاصی با مجوز readWrite فقط برای stockcenter بسازید. در Network Access آی‌پی خروجی سرور را مجاز کنید. در Connect → Drivers گزینه Node.js را انتخاب کنید. رشته اتصال را با نام کاربری و رمز URL-encoded در متغیر محرمانه MONGODB_URI سرور قرار دهید. مقدار واقعی را در Git یا کد فرانت‌اند ذخیره نکنید.

- MONGODB_DB پیش‌فرض stockcenter است و بر نام داخل URI اولویت دارد.
- ADMIN_PASSWORD رمز قوی مدیریت و BASE_URL دامنه کامل بدون اسلش پایانی است.
- NODE_ENV را در سرور production قرار دهید تا بدون MongoDB اجرا نشود.
- پس از راه‌اندازی مجدد، پاسخ /api/store را بررسی کنید. فروشگاه در http://localhost:3000 و مدیریت در /admin است. در انتشار از HTTPS و محدودیت درخواست مدیریت استفاده کنید.

در اولین اجرا محصولات نمونه و تنظیمات در دو مجموعه products و settings ایجاد می‌شوند. داده‌های قبلی store.json خودکار منتقل نمی‌شوند. در توسعه امکان استفاده از فایل .env با Node.js 22 وجود دارد. بدون URI در حالت توسعه ذخیره‌سازی در DB_FILE یا store.json انجام می‌شود. در صورت تنظیم URI نامعتبر برنامه متوقف می‌شود.

آزمون npm test از فایل موقت استفاده می‌کند. آزمون node mongo.test.cjs به MongoDB محلی روی پورت 27179 نیاز دارد و یک دیتابیس آزمایشی جدا می‌سازد.

در مدیریت آیدی بدون @، آدرس و مختصات لاتین به ترتیب عرض و طول با کامای انگلیسی ثبت شود. تصویر مدل 10_30 را با لینک عکس تأییدشده جایگزین کنید. پیش از انتشار نمونه‌ها را حذف یا تصحیح کنید و مجوز تصاویر و قیمت‌ها را بررسی کنید. منابع در sources.txt آمده است.

خروجی عمومی یکسان محصولات غیرنمونه در مسیرهای زیر برای توسعه اتصال است. قیمت به تومان و price_rial به ریال است. صفر برای استعلام است. عکس آپلودی به صورت data URL ذخیره می‌شود. برای انتشار در بازارگاه‌ها لینک عمومی HTTPS عکس وارد کنید.

- /api/catalog/torob
- /api/catalog/basalam
- /api/catalog/digikala

برای اتصال واقعی باید طبق مستندات و دسترسی حساب هر فروشنده شناسه دسته و کالا، وضعیت استوک، موجودی، قیمت و روش ارسال داده‌ها تطبیق داده شوند. فعلاً سفارش تلفنی است و همگام‌سازی خودکار وجود ندارد.
