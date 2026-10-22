# Kiểm duyệt nội dung & Ăn chia doanh thu (Revenue Share)

> Cập nhật: 22/10/2026 — nhánh `main`
> Phạm vi: bổ sung **khâu kiểm duyệt giáo án** (tiền kiểm) và **cơ chế ăn chia % + chi trả cho giảng viên** cho nền tảng LIVELEARN LMS.

---

## 1. Tổng quan

Nền tảng là **sàn khóa học mở kết hợp lớp học có giảng viên** (Open Course Marketplace + Cohort-based Learning). Hai bổ sung này hoàn thiện vai trò trung gian của nền tảng:

| # | Chức năng | Mô tả |
|---|-----------|-------|
| A | **Kiểm duyệt nội dung (tiền kiểm)** | Khi giảng viên đẩy giáo án/khóa học lên, khóa học **không hiển thị công khai ngay** mà chuyển vào hàng đợi chờ admin duyệt. Admin Duyệt → khóa học lên sóng; Từ chối (kèm lý do) → giảng viên chỉnh sửa và gửi duyệt lại. |
| B | **Ăn chia doanh thu + Payout** | Học viên trả tiền cho nền tảng (Stripe). Mỗi giao dịch ghi nhận phần trăm nền tảng giữ lại (`platformFee`) và phần của giảng viên (`teacherEarning`). Giảng viên tích lũy số dư và **gửi yêu cầu rút tiền**; admin duyệt và đánh dấu đã chi trả. |

---

## 2. Phần A — Kiểm duyệt nội dung

### 2.1. Quy trình

```
Giảng viên tạo/sửa khóa học (draft)
        │  bấm "Gửi duyệt"
        ▼
reviewStatus = "pending"  ──── ẩn hoàn toàn với học viên
        │                      (isPublished = false)
        │  thông báo → tất cả admin
        ▼
Admin xem hàng đợi "Chờ duyệt" tại /admin/courses?status=pending
        │
   ┌────┴─────┐
   ▼          ▼
 Duyệt      Từ chối (kèm lý do)
   │          │
   ▼          ▼
isPublished=true   reviewStatus="rejected"
reviewStatus=      + reviewComment (lý do)
"approved"         giảng viên sửa → "Gửi duyệt lại"
```

**Quy tắc quan trọng:**

- `isPublished` vẫn là **cờ hiển thị công khai duy nhất** → mọi query hiển thị (browse, search, chapter...) **không thay đổi**.
- Khóa học **đã được duyệt** (`reviewStatus = "approved"`): giảng viên tự ẩn/hiện tự do, không phải duyệt lại.
- Khóa học **chưa duyệt**: giảng viên bấm Publish → chuyển sang "chờ duyệt", **không** tự lên sóng được.
- Giảng viên có thể **hủy yêu cầu duyệt** khi đang chờ (về `draft`).
- Admin vẫn giữ chức năng **hậu kiểm** cũ: "Ẩn & nhận xét" (`adminComment`) với khóa học đã lên sóng.
- Giả định thiết kế: **khóa đã duyệt, giảng viên sửa nội dung → không phải duyệt lại** (admin vẫn có nút ẩn hậu kiểm nếu phát hiện vấn đề).

### 2.2. Model dữ liệu (`prisma/schema.prisma` — model `Course`)

| Trường | Kiểu | Ý nghĩa |
|--------|------|---------|
| `reviewStatus` | `String?` default `"draft"` | `draft` / `pending` / `approved` / `rejected` |
| `reviewComment` | `String?` | Lý do admin từ chối / ẩn |
| `reviewedBy` | `String?` | userId admin đã duyệt |
| `reviewedAt` | `DateTime?` | Thời điểm duyệt |

### 2.3. API

| Method | Đường dẫn | Vai trò | Chức năng |
|--------|-----------|---------|-----------|
| `PATCH` | `/api/courses/[courseId]/publish` | Giảng viên | Chưa duyệt → gửi duyệt (`pending`); đã duyệt → xuất bản |
| `PATCH` | `/api/courses/[courseId]/unpublish` | Giảng viên | Đang chờ duyệt → hủy yêu cầu (về `draft`); đã đăng → tự ẩn |
| `PATCH` | `/api/admin/courses/[courseId]/review` | Admin | `{ action: "approve" }` hoặc `{ action: "reject", comment }` |
| `PATCH` | `/api/admin/courses/[courseId]/unpublish` | Admin | Hậu kiểm: ẩn khóa học + `adminComment` (giữ nguyên từ trước) |

### 2.4. UI

- **Giảng viên** — `teacher/courses/[courseId]`:
  - Nút hành động đổi theo trạng thái: `Gửi duyệt` / `Hủy yêu cầu duyệt` / `Gửi duyệt lại` / `Xuất bản` / `Hủy xuất bản`
  - Banner: "Đang chờ admin duyệt" (vàng) — "Bị từ chối + lý do" (đỏ) — "Chưa xuất bản" (mặc định)
- **Admin** — `/admin/courses`:
  - Cột **Trạng thái duyệt** (badge: Bản nháp / Chờ duyệt / Đã duyệt / Bị từ chối / Đã gỡ)
  - Tab lọc: `Tất cả | Chờ duyệt (n) | Đã duyệt | Bị từ chối`
  - Nút **Duyệt** (xuất bản ngay) / **Từ chối** (hộp thoại nhập lý do) / **Ẩn & nhận xét** (hậu kiểm)

### 2.5. Thông báo (event-driven)

| Event | Người nhận | Nội dung |
|-------|-----------|----------|
| `course.submitted.for.review` | Tất cả admin | "GV {tên} gửi duyệt khóa {tên khóa}" + link `/admin/courses?status=pending` |
| `course.reviewed` | Giảng viên | "Khóa học đã được duyệt" / "Bị từ chối + lý do" |

---

## 3. Phần B — Ăn chia doanh thu & Payout

### 3.1. Mô hình dòng tiền

```
Học viên ──(Stripe Checkout)──► Nền tảng
                                   │
                    Purchase hoàn tất (webhook hoặc complete-purchase)
                                   │
                    ┌──────────────┴──────────────┐
                    ▼                             ▼
            platformFee (giữ lại)        teacherEarning (phải trả GV)
              = amount × fee%              = amount − platformFee
                                                    │
                                        GV tích lũy số dư
                                                    │
                                        GV tạo yêu cầu rút tiền (Payout)
                                                    │
                                        Admin duyệt → đánh dấu đã trả
```

### 3.2. Cấu hình

Biến môi trường `PLATFORM_FEE_PERCENT` (mặc định `20` = nền tảng giữ 20%, giảng viên nhận 80%):

- `.env` / `.env.example`: `PLATFORM_FEE_PERCENT="20"`
- Hàm đọc cấu hình: `lib/purchases.ts` → `getPlatformFeePercent()` (validate 0–100, fallback 20)

### 3.3. Model dữ liệu

**`Purchase`** (thêm trường mới):

| Trường | Kiểu | Ý nghĩa |
|--------|------|---------|
| `feePercent` | `Float?` | % phí nền tảng **tại thời điểm mua** (snapshot — đổi config không ảnh hưởng đơn cũ) |
| `platformFee` | `Float?` | Số tiền nền tảng giữ lại |
| `teacherEarning` | `Float?` | Số tiền trả giảng viên |

**`Payout`** (model mới):

| Trường | Kiểu | Ý nghĩa |
|--------|------|---------|
| `teacherId` | `String` | Giảng viên yêu cầu |
| `amount` | `Float` | Số tiền rút |
| `status` | `String` default `"pending"` | `pending` → `approved` → `paid`, hoặc `rejected` |
| `bankInfo` | `Json?` | `{ bankName, accountNumber, accountHolder }` |
| `note` / `adminNote` | `String?` | Ghi chú của GV / admin |
| `processedBy`, `processedAt` | | Admin xử lý + thời điểm |

### 3.4. API

| Method | Đường dẫn | Vai trò | Chức năng |
|--------|-----------|---------|-----------|
| `GET` | `/api/teacher/payouts` | Giảng viên | Số dư (tổng thu nhập, đã trả, đang chờ, khả dụng) + lịch sử rút |
| `POST` | `/api/teacher/payouts` | Giảng viên | Tạo yêu cầu rút: `{ amount, bankInfo, note }` — chặn rút quá số dư, tối thiểu 10 |
| `GET` | `/api/admin/payouts?status=` | Admin | Danh sách yêu cầu (kèm thông tin GV) |
| `PATCH` | `/api/admin/payouts/[payoutId]` | Admin | `{ action: "approve" \| "reject" \| "paid", adminNote }` |

**Công thức số dư khả dụng:**

```
availableBalance = Σ teacherEarning (đơn completed)
                 − Σ payout đã "paid"
                 − Σ payout đang "pending"/"approved"
```

(payout bị `rejected` không khoá số dư)

### 3.5. Ghi nhận split — `lib/purchases.ts`

Hàm `finalizePurchase(purchaseId)` được **cả 2 đường hoàn tất thanh toán** gọi dùng chung (tránh lệch số liệu):

1. `app/api/webhook/route.ts` — Stripe webhook `checkout.session.completed`
2. `app/api/courses/[courseId]/complete-purchase/route.ts` — redirect success từ Stripe

Hàm idempotent: nếu đơn đã `completed` thì không xử lý lại; tự lấy `amount` (hoặc giá khóa học) để tính split.

### 3.6. Thống kê earnings đã cập nhật công thức

Tất cả nơi tính thu nhập giảng viên đổi từ `Σ purchase.amount` → `Σ (purchase.teacherEarning ?? purchase.amount)`:

- `app/api/teacher/analytics/summary/route.ts`
- `app/api/teacher/analytics/earnings/route.ts`
- `app/api/teacher/analytics/route.ts`

(`?? purchase.amount` là fallback cho **đơn cũ** chưa có split)

Phía admin:

- `app/api/admin/analytics/summary/route.ts`: thêm `totalPlatformFee`, `monthlyPlatformFee`, `totalTeacherEarning`
- `app/admin/analytics/page.tsx`: thêm thẻ **"Platform Fee (Revenue Share)"**
- Biểu đồ "Revenue" của admin **giữ nguyên = doanh thu gộp (GMV)** — đúng nghĩa doanh thu; phần nền tảng thực thu xem ở thẻ Platform Fee.

### 3.7. UI Payout

- **Giảng viên** — `teacher/analytics/earnings`: khối **"Số dư khả dụng"** (3 thẻ: khả dụng / tổng thu nhập / đã chi trả), nút **Yêu cầu rút tiền** (hộp thoại nhập số tiền + thông tin ngân hàng + ghi chú), bảng **Lịch sử rút tiền** kèm trạng thái.
- **Admin** — `/admin/payouts` (mục menu "Chi trả"): tab lọc theo trạng thái, bảng yêu cầu (GV, số tiền, TK ngân hàng, ghi chú), nút **Duyệt** / **Đánh dấu đã trả** / **Từ chối (lý do)**.

### 3.8. Thông báo

| Event | Người nhận | Nội dung |
|-------|-----------|----------|
| `payout.requested` | Tất cả admin | "{GV} yêu cầu rút {số tiền}" + link `/admin/payouts` |
| `payout.processed` | Giảng viên | "Khoản rút {số tiền} đã được duyệt / đã trả / bị từ chối + ghi chú" |

## 4. Danh sách file thay đổi

### Sửa

| File | Nội dung |
|------|----------|
| `prisma/schema.prisma` | +4 trường `Course` (review), +3 trường `Purchase` (split), +model `Payout` |
| `app/api/courses/[courseId]/publish/route.ts` | Luồng gửi duyệt thay vì publish ngay |
| `app/api/courses/[courseId]/unpublish/route.ts` | +hủy yêu cầu duyệt (pending → draft) |
| `app/api/courses/[courseId]/complete-purchase/route.ts` | Gọi `finalizePurchase()` |
| `app/api/webhook/route.ts` | Gọi `finalizePurchase()` |
| `app/api/teacher/analytics/summary/route.ts` | Earnings = teacher share |
| `app/api/teacher/analytics/earnings/route.ts` | Earnings = teacher share |
| `app/api/teacher/analytics/route.ts` | Earnings = teacher share |
| `app/api/admin/analytics/summary/route.ts` | +platformFee/teacherEarning aggregates |
| `app/admin/analytics/page.tsx` | +thẻ Platform Fee |
| `app/admin/courses/page.tsx` | +cột trạng thái duyệt, tab lọc |
| `app/admin/courses/_components/admin-course-actions.tsx` | +nút Duyệt/Từ chối (hậu kiểm giữ nguyên) |
| `app/admin/_components/admin-sidebar.tsx` | +mục "Chi trả" |
| `app/(dashboard)/(routes)/teacher/courses/[courseId]/page.tsx` | +banner chờ duyệt/bị từ chối |
| `app/(dashboard)/(routes)/teacher/courses/[courseId]/_components/actions.tsx` | Nút theo trạng thái duyệt |
| `app/(dashboard)/(routes)/teacher/analytics/earnings/page.tsx` | +khối PayoutSection |
| `components/banner.tsx` | +variant `destructive` |
| `lib/events/types.ts` | +4 event + payload |
| `lib/events/notification-service.ts` | +4 handler thông báo |
| `locales/vi|en/{teacher,admin}.json` | +key i18n (vi & en) |
| `.env.example`, `.env` | +`PLATFORM_FEE_PERCENT` |

### Tạo mới

| File | Nội dung |
|------|----------|
| `app/api/admin/courses/[courseId]/review/route.ts` | API admin duyệt/từ chối |
| `app/api/teacher/payouts/route.ts` | API số dư + yêu cầu rút tiền |
| `app/api/admin/payouts/route.ts` | API danh sách payout |
| `app/api/admin/payouts/[payoutId]/route.ts` | API xử lý payout |
| `app/(dashboard)/(routes)/teacher/analytics/_components/payout-section.tsx` | UI số dư + rút tiền (GV) |
| `app/admin/payouts/page.tsx` | UI duyệt payout (admin) |
| `lib/purchases.ts` | `finalizePurchase()`, `getPlatformFeePercent()`, `computeRevenueShare()` |
| `scripts/backfill-earnings.js` | Backfill split cho đơn cũ |
| `scripts/update-locales-teacher.js`, `scripts/update-locales-admin.js` | Script cập nhật i18n (one-off) |

---

## 5. Cách chạy & kiểm thử

### Cài đặt

```bash
npx prisma db push      # đồng bộ schema (MongoDB)
# thêm vào .env: PLATFORM_FEE_PERCENT="20"
npm run dev
```

### Backfill đơn cũ (tùy chọn, khuyến nghị chạy 1 lần)

```bash
node scripts/backfill-earnings.js
```

### Kịch bản kiểm thử

**A. Kiểm duyệt:**
1. GV tạo khóa học đầy đủ → bấm **Gửi duyệt** → thấy banner "Đang chờ admin duyệt"; khóa học **không** xuất hiện ở trang public.
2. Đăng nhập admin → `/admin/courses` → tab **Chờ duyệt** thấy khóa (có thông báo trong chuông).
3. Bấm **Từ chối** + lý do → GV thấy banner đỏ kèm lý do, nút chuyển thành **Gửi duyệt lại**.
4. GV sửa → **Gửi duyệt lại** → admin bấm **Duyệt** → khóa học hiển thị công khai, GV nhận thông báo.
5. Sau khi duyệt, GV tự ẩn/hiện khóa học tự do (không cần duyệt lại).

**B. Ăn chia + Payout:**
1. Cài `PLATFORM_FEE_PERCENT="20"` → mua khóa học bằng Stripe test (`pm_card_visa`).
2. Kiểm tra DB: `Purchase` có `feePercent=20`, `platformFee=20%×amount`, `teacherEarning=80%×amount` — kiểm tra **cả 2 đường** (webhook & redirect success) ghi giống nhau.
3. `teacher/analytics/earnings`: "Tổng thu nhập" = Σ `teacherEarning` (không phải Σ amount).
4. GV bấm **Yêu cầu rút tiền** → nhập quá số dư → bị chặn; nhập hợp lệ → tạo `Payout(pending)`.
5. Admin `/admin/payouts` → **Duyệt** → **Đánh dấu đã trả** → số dư GV trừ đúng; từ chối → số dư không bị trừ.
6. Admin `/admin/analytics` → thẻ **Platform Fee** = Σ `platformFee`.

---

## 6. Quyết định & giả định

| # | Quyết định | Lý do |
|---|-----------|-------|
| 1 | Phí nền tảng mặc định **20%**, cấu hình bằng env | Linh hoạt đổi mà không sửa code |
| 2 | `feePercent` snapshot tại thời điểm mua | Đổi tỷ lệ không làm lệch đơn cũ |
| 3 | Khóa đã duyệt sửa nội dung **không phải duyệt lại** | Tránh GV bị chặn mỗi lần sửa; admin vẫn hậu kiểm được |
| 4 | `isPublished` giữ nguyên như cờ hiển thị | Không phải sửa hàng chục query public, giảm rủi ro |
| 5 | Payout **thủ công** (admin chuyển khoản + đánh dấu "đã trả") | Chưa tích hợp Stripe Connect (độ phức tạp lớn); có thể nâng cấp sau |
| 6 | Tối thiểu rút tiền: **10** (đơn vị tiền tệ của khóa học) | Tránh giao dịch vi mô; đổi trong `app/api/teacher/payouts/route.ts` |
| 7 | Đơn cũ chưa có split: earnings fallback `teacherEarning ?? amount` | Không cần migrate ngay; chạy `backfill-earnings.js` để chuẩn hoá |
| 8 | Admin "Revenue" = GMV, Platform Fee = phần nền tảng thực thu | Giữ ý nghĩa chỉ tiêu, tránh nhầm lẫn |

## 7. Hạn chế & hướng nâng cấp

- **Stripe Connect / auto-payout**: tự động chuyển tiền cho GV thay cho chuyển khoản thủ công.
- **Duyệt lại khi sửa nội dung lớn**: hook vào API update course để chuyển lại `pending` với các thay đổi đáng kể (title, price, chapters...).
- **Ví & lịch sử giao dịch chi tiết** (ledger): đối soát tự động, xuất hoá đơn.
- **Thuế/hoá đơn**: tính thuế TNCN cho GV khi chi trả (hiện chưa có).
- **Phân trang & tìm kiếm** cho bảng payout khi số lượng lớn (hiện `take: 100`).