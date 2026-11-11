# Phân công đọc source và workflow LMS theo từng thành viên

Ngày đối chiếu: **11/11/2026**. Source kiểm tra tại `D:/project/LMS`, nhánh `main`, commit `0722593e64997d497939b9889b846b8e56ae2c39`.

Tài liệu phân công **phạm vi đọc, giải thích và phát triển tiếp** theo yêu cầu của nhóm. Đây không phải xác nhận ai đã viết những dòng code hiện có. Các workflow dưới đây được đối chiếu từ source; chưa chạy kiểm thử tích hợp với MongoDB, Stripe, Agora hay nhà cung cấp AI trong lần lập tài liệu này.

## 1. Link full source và phân công tổng thể

- [Full repository LMS](https://github.com/duongtien-dev/LMS).
- [Source cố định tại commit đã kiểm tra](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39). Dùng link này khi học cùng nhau để mọi người xem cùng một phiên bản.
- [README và hướng dẫn chạy](../README.md).
- [Database schema](../prisma/schema.prisma).

Các link GitHub được lấy từ `git remote origin` của repository local; quyền truy cập repository phụ thuộc tài khoản GitHub của từng thành viên.

| Thành viên | Phụ trách chính | Phụ trách admin | Người phối hợp trực tiếp |
| --- | --- | --- | --- |
| **Minh Quang** | Frontend học viên | Frontend người dùng, tin nhắn, thông báo chung | Hưng Đỗ; Minh Hiệp ở layout dùng chung; Dũng ở chat AI |
| **Minh Hiệp** | Frontend giảng viên | Frontend duyệt khóa học, dashboard/analytics, payout | Phúquà; Minh Quang ở layout; Dũng ở công cụ AI giảng viên |
| **Hưng Đỗ** | Backend học viên | Backend tin nhắn, thông báo chung, xác thực/quyền dùng chung | Minh Quang; Phúquà ở dữ liệu và quyền truy cập |
| **Phúquà (Quà)** | Backend giảng viên | Backend duyệt khóa học, analytics admin, payout | Minh Hiệp; Hưng Đỗ ở thanh toán và bài nộp |
| **Dũng** | AI fullstack: UI, API, gateway, prompt, validation và streaming | Phần trạng thái AI nếu tích hợp vào trang quản trị/health | Cả hai cặp frontend/backend |

Phần chia nhỏ admin trong bảng là **đề xuất phân công cụ thể** cho yêu cầu “Quang + Hiệp: admin; Hưng + Quà: admin”. Hai người trong mỗi cặp vẫn cần đọc toàn bộ luồng admin; người phụ trách chính dẫn phần giải thích và điều phối thay đổi.

### Link vào source theo người

| Người | Điểm mở đầu trên GitHub |
| --- | --- |
| Minh Quang | [Giao diện học khóa học](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/app/%28courses%29/courses), [dashboard và các vai trò](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/app/%28dashboard%29/%28routes%29) |
| Minh Hiệp | [Giao diện giảng viên](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/app/%28dashboard%29/%28routes%29/teacher) |
| Hưng Đỗ | [Actions học viên](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/actions/Courses), [API khóa học dùng chung](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/app/api/courses), [thư viện nghiệp vụ](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/lib) |
| Phúquà | [API giảng viên](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/app/api/teacher), [API khóa học dùng chung](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/app/api/courses) |
| Dũng | [UI AI](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/components/ai), [API AI](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/app/api/ai), [gateway AI](https://github.com/duongtien-dev/LMS/blob/0722593e64997d497939b9889b846b8e56ae2c39/lib/ai.ts) |
| Hai cặp admin | [UI admin](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/app/admin), [API admin](https://github.com/duongtien-dev/LMS/tree/0722593e64997d497939b9889b846b8e56ae2c39/app/api/admin) |

## 2. Cả nhóm cần hiểu kiến trúc trước khi chia folder

### 2.1. Đây là một ứng dụng Next.js fullstack

Source không tách thành hai project frontend/backend. `package.json` dùng Next.js 14, React 18, TypeScript, Prisma với MongoDB, NextAuth, Tailwind/Radix, Redux Toolkit và Zustand. Stripe phục vụ thanh toán, Agora phục vụ live, UploadThing phục vụ upload; AI có gateway riêng trong `lib/ai.ts`.

| Folder/file | Vai trò trong source | Ai cần đọc |
| --- | --- | --- |
| `app/**/page.tsx`, `layout.tsx` | Trang, layout; Server Component có thể kiểm tra session và truy vấn DB trực tiếp | Frontend chính, backend đối chiếu phần dữ liệu/quyền |
| `components/` | Form, bảng, player, biểu đồ, widget tái sử dụng | Quang, Hiệp, Dũng theo module |
| `app/api/**/route.ts` | Backend HTTP: GET, POST, PATCH, PUT, DELETE | Hưng, Quà, Dũng theo nghiệp vụ |
| `actions/` | Hàm chạy server; auth có Server Actions, các hàm `get-*` cung cấp dữ liệu cho trang server | Hưng, Quà; frontend đọc contract |
| `lib/` | DB, auth, nghiệp vụ, state, events, AI và tích hợp dịch vụ | Theo bảng trách nhiệm ở mục 9 |
| `prisma/schema.prisma` | Model, quan hệ, index, enum, unique constraint | Hưng, Quà; cả nhóm đọc model liên quan |
| `schemas/index.ts`, `types/` | Validation và kiểu dữ liệu | Người sửa form/API liên quan |
| `hooks/`, `components/providers/` | Session, state và provider cho UI | Quang, Hiệp, Dũng |
| `i18n/`, `locales/vi/`, `locales/en/` | Đổi ngôn ngữ và nội dung dịch | Người sửa UI tương ứng |

**Quy ước đọc đường dẫn:** `(dashboard)`, `(routes)`, `(root)`, `(courses)`, `(auth)` là route group, không xuất hiện trong URL. `[courseId]`, `[chapterId]` là tham số động. `_components/` chứa component của khu vực đó.

Ví dụ: `app/(dashboard)/(routes)/teacher/create/page.tsx` ứng với `/teacher/create`; `app/(courses)/courses/[courseId]/chapters/[chapterId]/page.tsx` ứng với `/courses/:courseId/chapters/:chapterId`.

### 2.2. Có ba kiểu lấy dữ liệu cần phân biệt

```mermaid
flowchart LR
  U[Thao tác người dùng] --> C[Client Component]
  C --> H[fetch / axios / RTK Query]
  H --> R[app/api/.../route.ts]
  C --> A[Server Action được gọi từ form]
  P[Server Component: page.tsx] --> G[Hàm get-* hoặc db trực tiếp]
  R --> L[Auth và nghiệp vụ trong lib]
  A --> L
  G --> DB[Prisma / MongoDB]
  L --> DB
```

Không phải trang nào cũng gọi API HTTP: browse gọi `getCourses()` ở server; một số trang admin gọi `db` trực tiếp; trang analytics dùng hook từ `lib/storeApi.ts`. Khi giải thích workflow, phải chỉ đúng kiểu của trang đang đọc.

### 2.3. Thứ tự đọc chung cho cả 5 người

1. [package.json](../package.json), [README](../README.md): cách chạy và dịch vụ cần cấu hình.
2. [schema.prisma](../prisma/schema.prisma): `User`, `Course`, `Chapter`, `Purchase` và model của phần mình.
3. [routes.ts](../routes.ts), [middleware.ts](../middleware.ts): route công khai, route auth và chuyển hướng khi chưa đăng nhập.
4. [auth.ts](../auth.ts), [auth.config.ts](../auth.config.ts), [lib/auth.ts](../lib/auth.ts): credentials, JWT/session, `currentUser()`, `currentRole()`.
5. [app/layout.tsx](../app/layout.tsx), [providers](../components/providers), [dashboard layout](<../app/(dashboard)/layout.tsx>): khung ứng dụng.
6. [sidebar-routes.tsx](<../app/(dashboard)/_components/sidebar-routes.tsx>): menu và đường dẫn của từng vai trò.
7. Mở `page.tsx` chức năng của mình → component được import/render → nơi gọi API/action → kiểm tra quyền → query/model → cách UI nhận kết quả.

**Vai trò thật trong DB:** học viên thường là `role=USER`, `userType=STUDENT`; giảng viên là `role=TEACHER`, `userType=TEACHER`; admin kiểm tra bằng `role=ADMIN`. Không suy quyền chỉ từ `userType`: `registerAdmin()` hiện tạo admin với `userType=TEACHER`.

## 3. Minh Quang — Frontend học viên và một phần frontend admin

### 3.1. Folder cần nhận đọc

| Ưu tiên | Folder/file | Chức năng cần nắm |
| --- | --- | --- |
| 1 | [Auth pages](<../app/(auth)/(routes)/auth>), [student-login-form.tsx](../components/auth/student-login-form.tsx), [student-register-form.tsx](../components/auth/student-register-form.tsx) | Đăng ký, đăng nhập học viên, validation và lỗi |
| 1 | [Browse](<../app/(dashboard)/(routes)/(root)/browse>), [components/courses](../components/courses) | Tìm khóa học, lọc danh mục, card, mua/tiếp tục học |
| 1 | [Student dashboard](<../app/(dashboard)/(routes)/student>), [dashboard chính](<../app/(dashboard)/(routes)/dashboard>), [các trang con dashboard](<../app/(dashboard)/(routes)/(root)/dashboard>) | Tổng quan, khóa đã học, quiz, bài tập, tiến độ, chứng chỉ, live, tin nhắn |
| 1 | [Course pages](<../app/(courses)/courses>) | Overview, chapter, quiz, bài tập, final exam, notes, live, rating, certificate |
| 1 | [components/video](../components/video), [components/learning](../components/learning) | Video, ghi chú, checklist, theo dõi thời gian, tiến độ và streak |
| 2 | [components/assignments](../components/assignments), [components/notes](../components/notes), [components/discussions](../components/discussions), [components/certificates](../components/certificates) | Phần hiển thị và thao tác của học viên; các component giảng viên bên trong do Hiệp dẫn |
| 2 | [components/live](../components/live), [components/notifications](../components/notifications), [collections](<../app/(dashboard)/(routes)/(root)/collections>) | Tham gia live, thông báo, yêu thích, xem sau |
| Dùng chung | [profile/settings](<../app/(protected)>), [dashboard components](<../app/(dashboard)/_components>), [hooks](../hooks), [lib/storeApi.ts](../lib/storeApi.ts) | Hồ sơ, menu, session và hook dữ liệu |

Trong folder dùng chung, Quang phụ trách nhánh hành vi của học viên. Ví dụ `components/live/student-live-viewer.tsx` thuộc Quang; `teacher-live-stream.tsx` thuộc Hiệp.

### 3.2. Thứ tự đọc một vòng học viên

1. Student login form → `actions/login.ts` → session trong `auth.ts` → chuyển sang `/dashboard` theo action hiện tại.
2. `browse/page.tsx` → `getCourses()` → `CoursesList` → course card → `/courses/:courseId/overview`.
3. Overview → nút mua/đăng ký trong `chapters/[chapterId]/_components/course-purchase-button.tsx` → checkout/enroll.
4. `chapters/[chapterId]/page.tsx` → `getChapter()` và query dữ liệu ban đầu → player, checklist và nút hoàn thành.
5. Quiz page → `quiz-attempt-form.tsx`; đọc thêm `quiz-card.tsx` vì quiz trong video gọi endpoint khác.
6. Assignment page → form nộp → trạng thái bài nộp/điểm; final exam page → component làm bài → trang certificate.
7. Các trang dashboard còn lại → hook/API tương ứng; sau đó đọc admin users và thông báo.

### 3.3. Workflow Quang phải giải thích được

| Workflow | Luồng giao diện và kết quả cần hiểu |
| --- | --- |
| Đăng ký/đăng nhập | Nhập dữ liệu → React Hook Form/Zod → action → lỗi hoặc thành công → lấy session → hiện menu phù hợp. Không xem việc ẩn menu là kiểm tra quyền backend. |
| Tìm và chọn khóa học | URL chứa từ khóa/danh mục → trang server gọi `getCourses()` → chỉ lấy course published → hiển thị category, rating, trạng thái đã mua và tiến độ. |
| Đăng ký/mua khóa học | Nút phân nhánh miễn phí và có phí → `POST enroll` hoặc `POST checkout` → chuyển sang URL được trả về. `CheckoutSuccessHandler` xử lý bước hoàn tất sau khi quay về từ Stripe; xem trạng thái thành công/lỗi/chờ. |
| Vào học chapter | Trang server tải course/chapter/purchase/progress → xác định khóa/mở → render video, quiz, bài tập, notes, checklist. Sidebar hiển thị tiến độ và điều hướng chapter. |
| Xem video và hoàn thành | Player báo kết thúc → gọi `track-video` → cập nhật completion context → nút hoàn thành gọi `PUT progress` → nếu đủ điều kiện thì refresh/chuyển bài; nếu 403 thì hiển thị lý do từ backend. |
| Quiz | Hiển thị câu hỏi → lưu đáp án → tính/hiển thị kết quả ở UI hiện có → gửi attempt → refresh dữ liệu. Phân biệt quiz page với quiz card nhúng trong video. |
| Bài tập | Chọn file/link/text → nộp → hiển thị submitted/late → giảng viên chấm → xem score/feedback; nộp lại có thể làm reset điểm cũ ở backend. |
| Thi cuối khóa | Mở `final-exam/page.tsx` → làm bài trong `student-final-exam.tsx` → gửi answers → nhận score/passed/grade → xem kết quả hoặc đi tới certificate. Không tự giả định ngưỡng pass giống quiz. |
| Notes và thảo luận | `UniversalNotes` gọi nhóm `student-notes`; có draft, bookmark và export PDF. Discussions có API và component riêng; cần lần từ nơi component được render trước khi coi là một màn hình đang dùng. |
| Live và thông báo | Viewer xin token, vào kênh Agora, tải/gửi chat; chuông thông báo tải danh sách qua API v2 và nhận cập nhật qua EventSource/SSE. |
| Dashboard/collections | Khóa của tôi, bài tập, quiz, chứng chỉ, analytics, favorite/watch-later gọi các nguồn dữ liệu khác nhau; trace từng trang từ import thay vì gán chung một endpoint. |

**Luồng quan trọng nhất cần trình bày bằng code:**

```text
chapter page (server tải dữ liệu)
  → CompletionCriteriaProvider
  → ChapterVideoPlayer → VideoPlayerWithNotes
  → POST /api/courses/:courseId/chapters/:chapterId/track-video
  → cập nhật videoCompleted trong context
  → CompletionChecklist + CourseProgressButton
  → PUT /api/courses/:courseId/chapters/:chapterId/progress
  → backend xác thực điều kiện → UI cập nhật/đi tiếp
```

File bắt đầu: [chapter page](<../app/(courses)/courses/[courseId]/chapters/[chapterId]/page.tsx>), [chapter-video-player.tsx](<../app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/chapter-video-player.tsx>), [completion context](../components/learning/completion-criteria-context.tsx), [course-progress-button.tsx](<../app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/course-progress-button.tsx>).

### 3.4. Phần admin và đầu ra của Quang

Quang dẫn `app/admin/users/`, `admin-user-actions.tsx`, `app/admin/_components/admin-global-announcement-form.tsx`; phối hợp Hiệp ở sidebar/navbar. Workflow chi tiết ở mục 8.

Sau khi đọc, Quang cần demo được: tìm khóa → đăng ký/mua → học video → checklist chưa đủ/đã đủ → nộp bài → xem điểm; chỉ ra component nào gọi endpoint nào. Bàn giao cho Hưng danh sách request/response, lỗi cần hiển thị và trạng thái loading/empty/error của các màn này.

## 4. Minh Hiệp — Frontend giảng viên và một phần frontend admin

### 4.1. Folder cần nhận đọc

| Ưu tiên | Folder/file | Chức năng cần nắm |
| --- | --- | --- |
| 1 | [teacher routes](<../app/(dashboard)/(routes)/teacher>) | Toàn bộ trang tạo, quản lý, báo cáo giảng viên |
| 1 | [course editor](<../app/(dashboard)/(routes)/teacher/courses/[courseId]>) và `_components/` | Tiêu đề, mô tả, ảnh, giá, danh mục, landing content, chapter, tài liệu |
| 1 | `teacher/courses/[courseId]/chapters/[chapterId]/` và `quizzes/[quizId]/` dưới teacher routes | Sửa chapter, video/playlist, quiz và câu hỏi |
| 1 | `teacher/courses/[courseId]/assignments/`, `final-exams/`, `certificates/`, `live-sessions/` | Bài tập, chấm điểm, đề thi, mẫu chứng chỉ, live |
| 2 | [teacher analytics](<../app/(dashboard)/(routes)/teacher/analytics>), [teacher announcements](<../app/(dashboard)/(routes)/teacher/announcements>) | Thống kê, earnings/payout, thông báo theo course |
| 2 | [components/assignments](../components/assignments), [components/analytics](../components/analytics), [components/live](../components/live), [components/notes](../components/notes) | Nhánh create/grading, analytics, phát live, upload tài liệu |
| Dùng chung | [teacher auth forms](../components/auth), [UI primitives](../components/ui), [lib/storeApi.ts](../lib/storeApi.ts), [teacher translations](../locales/vi/teacher.json) | Auth, form, bảng, hook và nội dung dịch; cập nhật cả bản EN |

### 4.2. Thứ tự đọc và workflow giảng viên

1. Teacher login → `/teacher/courses` → `courses/page.tsx`, `columns.tsx`, `data-table.tsx`: xem danh sách course của mình.
2. [create/page.tsx](<../app/(dashboard)/(routes)/teacher/create/page.tsx>) gửi `POST /api/courses` → nhận course ID → vào màn chỉnh sửa.
3. [course editor page](<../app/(dashboard)/(routes)/teacher/courses/[courseId]/page.tsx>) lắp các form nhỏ; mở từng form để thấy `PATCH /api/courses/:courseId` và `router.refresh()`/reload tương ứng.
4. Chapters form tạo và reorder → chapter editor → thêm video/quiz → publish chapter → quay lại course.
5. Mở course actions → gửi publish để hiểu trạng thái chờ admin duyệt; sau đó học các module bài tập, thi, chứng chỉ, live và analytics.

| Workflow | Các bước và điểm cần giải thích |
| --- | --- |
| Soạn khóa học | Tạo course chỉ với title → bổ sung description/image/category/price/isFree và các trường giới thiệu. Các form lưu từng phần, không phải một form lớn lưu toàn khóa. |
| Soạn chương/video | Tạo chapter → đổi thứ tự → sửa title/description/videoUrl hoặc nhiều `chapterVideos` → cấu hình preview/free → publish/unpublish chapter. Đọc cả hai cách lưu video. |
| Tạo quiz | Chapter quiz form → tạo quiz và timeline → quiz question form → thêm câu hỏi và đáp án → publish. AI question generator do Dũng phụ trách, Hiệp quản lý trang chứa nó. |
| Xuất bản course | Course actions gọi `/publish` → chưa approved thì trả `submittedForReview=true`, `reviewStatus=pending`, course vẫn ẩn → UI báo đã gửi duyệt; admin approve mới hiện công khai. Course đã approved có thể được giảng viên publish lại. |
| Tạo/chấm bài tập | `create-assignment-form.tsx` → lưu hạn nộp, cách nộp, điểm tối đa và chính sách nộp muộn → danh sách bài → `grading-interface.tsx` → chọn submission → nhập score/feedback → gửi grade. Verification của Assignment là bước riêng với chấm từng bài nộp. |
| Thi cuối khóa | `final-exams/create/` tạo đề → trang `[finalExamId]` sửa thời gian, passingScore, câu hỏi → publish → học viên mới thấy đề published. Giữ đúng shape câu hỏi final exam khi chèn từ AI. |
| Chứng chỉ | `certificates/` và `certificate-manager.tsx` cấu hình template, vị trí chữ, điều kiện → xem sample → danh sách đã cấp → gọi issue khi cần tạo/tạo lại PDF cho bản ghi đã có. |
| Live | Form tạo live → nhận session → vào trang stream → xin token → bật mic/camera và publish Agora → chat/polls → kết thúc. Đối chiếu các URL pin/end với route hiện có, xem mục 10. |
| Tài liệu/thông báo | Upload notes/attachments hoặc thêm link → lưu metadata → học viên tải/xem. Announcement form gửi thông báo vào course → backend tạo dữ liệu/thông báo. |
| Analytics/payout | Trang analytics lấy summary/enrollments/reviews/earnings → hiển thị biểu đồ; payout-section tải số dư → gửi amount/bankInfo/note → hiển thị lịch sử pending/approved/rejected/paid. |

**File nên mở đầu khi học bài tập:** [create-assignment-form.tsx](../components/assignments/create-assignment-form.tsx), [grading-interface.tsx](../components/assignments/grading-interface.tsx), [assignment-verification.tsx](<../app/(dashboard)/(routes)/teacher/courses/[courseId]/assignments/_components/assignment-verification.tsx>).

### 4.3. Phần admin và đầu ra của Hiệp

Hiệp dẫn `app/admin/courses/`, `app/admin/dashboard/`, `app/admin/analytics/`, `app/admin/payouts/` và các biểu đồ admin. Đọc cùng Quang `app/admin/layout.tsx`, sidebar và trang settings.

Sau khi đọc, Hiệp cần demo được: tạo course → thêm chapter/video/quiz → gửi duyệt → nhận phản hồi → chấm bài → tạo đề thi → xem earnings và yêu cầu payout. Bàn giao cho Quà contract của các form; thống nhất với Dũng điểm gắn AI và callback lưu dữ liệu.

## 5. Hưng Đỗ — Backend học viên và một phần backend admin

### 5.1. Folder cần nhận đọc

| Ưu tiên | Folder/file | Phạm vi phụ trách |
| --- | --- | --- |
| 1 | [auth.ts](../auth.ts), [actions auth](../actions), [data](../data), [schemas](../schemas), [lib/auth.ts](../lib/auth.ts), [middleware.ts](../middleware.ts) | Đăng ký/đăng nhập/session/quyền chung; Quà cùng đọc nhánh teacher/admin |
| 1 | [actions/Courses](../actions/Courses) | Browse, dashboard courses, chapter, quiz, purchase, progress |
| 1 | [API courses](../app/api/courses) | Nhánh học viên: enroll, checkout, complete-purchase, học/track/progress, attempt/submit, lấy chứng chỉ và rating |
| 1 | [lib/chapter-completion.ts](../lib/chapter-completion.ts), [lib/chapter-access.ts](../lib/chapter-access.ts), [lib/purchases.ts](../lib/purchases.ts), [lib/stripe.ts](../lib/stripe.ts), [webhook](../app/api/webhook) | Điều kiện học, mở khóa, hoàn tất thanh toán và chia doanh thu |
| 2 | [API user](../app/api/user), [API student](../app/api/student), [API student-notes](../app/api/student-notes), [API my-notes](../app/api/my-notes) | Favorite/watch-later, activity, tin nhắn, analytics/streak, ghi chú cá nhân |
| 2 | [API assignments](../app/api/assignments), [assignment actions](../actions/assignments) | Nhánh nộp/xem bài/lịch; Quà phụ trách tạo/chấm/verify |
| 2 | [API notifications](../app/api/notifications), [lib/events](../lib/events) | Danh sách, preferences, SSE; Hưng dẫn hạ tầng, Quà phát event từ nghiệp vụ giảng viên |
| Dùng chung | [profile API](../app/api/profile), [API video](../app/api/video), discussion/live API dưới course | Dữ liệu cá nhân, phát video, thao tác học viên trong module dùng chung |

### 5.2. Workflow xác thực

1. Form gửi `actions/register.ts` hoặc `actions/login.ts` với dữ liệu đã validate ở UI.
2. Backend vẫn dùng Zod để validate; đăng ký kiểm tra email trùng, hash mật khẩu rồi tạo `User`.
3. Đăng ký teacher còn tạo bản ghi `Teacher`; đăng ký mới phát event welcome.
4. `auth.ts` credentials provider đọc user và so sánh bcrypt; JWT callback đưa `role`, `userType`, thông tin user vào token/session.
5. `lib/auth.ts` cung cấp `currentUser()` cho route/page server; middleware điều hướng người chưa đăng nhập.
6. Mỗi API nhạy cảm vẫn phải kiểm tra session, quyền, ownership và quan hệ tài nguyên của chính nó. Auth middleware không thay thế các kiểm tra này.

Admin có nhánh login riêng: `admin-login-form.tsx` gọi `signIn()` trực tiếp rồi `GET /api/auth/check-role`, sau đó chuyển `/admin`; không dùng cùng redirect của `actions/login.ts`.

### 5.3. Workflow đăng ký/mua khóa học

```text
CoursePurchaseButton
  ├─ miễn phí → POST /api/courses/:courseId/enroll
  │              → tạo Purchase amount=0, paymentStatus=completed
  │              → phát COURSE_ENROLLED
  └─ có phí → POST /api/courses/:courseId/checkout
                 → tạo Purchase pending + Stripe checkout session
                 → trả URL Stripe cho UI
                 → webhook hoặc complete-purchase
                 → finalizePurchase()
                 → Purchase completed + snapshot chia doanh thu
```

Hưng cần đọc theo thứ tự: [enroll](<../app/api/courses/[courseId]/enroll/route.ts>) → [checkout](<../app/api/courses/[courseId]/checkout/route.ts>) → [complete-purchase](<../app/api/courses/[courseId]/complete-purchase/route.ts>) → [webhook](../app/api/webhook/route.ts) → [finalizePurchase](../lib/purchases.ts).

Webhook kiểm tra chữ ký Stripe, xử lý checkout completed/expired; complete-purchase kiểm tra user hiện tại và `payment_status` từ Stripe khi có session ID. Cả hai dùng `finalizePurchase()` để cập nhật completed và lưu `feePercent`, `platformFee`, `teacherEarning`. Hàm này có nhánh trả sớm nếu purchase đã completed; vẫn cần kiểm tra hành vi gọi đồng thời khi phát triển tiếp.

**Lưu ý phải đưa vào giải thích:** `enroll` hiện chưa kiểm tra khóa có thật sự miễn phí; một số chỗ xác định quyền chỉ bằng sự tồn tại của Purchase. Không mô tả hệ thống như thể mọi đường vào đều đã kiểm tra `paymentStatus=completed`.

### 5.4. Workflow học, tracking và hoàn thành

1. `getCourses()` đọc các khóa `isPublished=true`, lọc tên/tag/category; ghép purchase và progress của học viên.
2. `getChapter()` đọc course/chapter, purchase, attachments, quiz và progress. Đọc thêm `chapter-access.ts` để thấy logic sidebar/mở khóa tuần tự; hai nơi có điều kiện khác nhau.
3. `LearningTracker` gọi `POST .../start` khi mở chương và `PATCH .../tracking` theo thời gian; đây là luồng thời gian học, tách với luồng hoàn thành video.
4. `POST .../track-video` cập nhật `VideoAnalytics`, `CourseAnalytics`, `DailyAnalytics`.
5. `PUT .../progress` gọi `validateChapterCompletion()` khi đánh dấu hoàn thành. Validator hiện kiểm tra `chapter.videoUrl`, tất cả quiz published đã có attempt, các Assignment verified đã có submission.
6. Chưa đủ trả 403 kèm `message/details`; đủ thì upsert `UserProgress`. Bỏ đánh dấu hoàn thành không chạy validator này.
7. Route progress còn có nhánh tự tạo Certificate nếu mọi chapter published đã completed. Cần đọc riêng vì khác điều kiện của các route chứng chỉ/thi cuối khóa.

### 5.5. Các luồng backend học viên còn lại

| Nghiệp vụ | Endpoint/hàm cần trace | Dữ liệu/kết quả chính |
| --- | --- | --- |
| Quiz trong video | `POST /api/user/quizAttempts` | Tạo `QuizAttempt`, phát `QUIZ_COMPLETED`; endpoint hiện nhận score từ client |
| Quiz page riêng | `POST /api/courses/:courseId/chapters/:chapterId/quizzes/:quizId/attempt` | Kiểm tra published và purchase completed/instructor; tạo hoặc cập nhật attempt khi làm lại |
| Bài nộp | `POST/GET /api/courses/:courseId/assignments/:assignmentId/submissions` | Kiểm tra assignment, đăng ký và hạn nộp; upsert submission; nộp lại reset điểm/feedback; có nhánh kiểm tra trùng văn bản |
| Thi cuối khóa | `POST /api/courses/:courseId/final-exams/:finalExamId/submit` | So sánh answers với đáp án trên server, tính score/passed/grade, lưu attempt; nếu pass và đủ chapter thì upsert `CourseCompletion` |
| Chứng chỉ | `GET/POST /api/courses/:courseId/certificate`, các nhánh `pdf`, `file` | GET đọc bản ghi; POST hiện có điều kiện hoàn thành quiz riêng; đường tải PDF tách với việc tạo bản ghi |
| Ghi chú | `app/api/student-notes/` và các nhánh draft/bookmark/export-pdf | `StudentNote`, gắn user/course/chapter/context; quản lý riêng với Note do teacher upload |
| Theo dõi cá nhân | `app/api/student/`, `app/api/user/trackUserActivity/` | Analytics, performance, streak, hoạt động; không đồng nhất streak với phần trăm hoàn thành course |
| Collections/tin nhắn | `app/api/user/favorite/`, `watch-later/`, `messages/` | Quan hệ user-course hoặc hộp thư riêng của user |
| Thông báo | `app/api/notifications/`, `lib/events/` | NotificationV2, preferences, SSE; đọc thêm các endpoint notification cũ để hiểu UI cũ |

`lib/plagiarism-check.ts` là xử lý kiểm tra tương đồng bài nộp, không tự suy ra đây là một trong ba tính năng AI gọi LLM của Dũng.

### 5.6. Model và đầu ra của Hưng

Model trọng tâm: `User`, `Account`, `VerificationToken`, `Purchase`, `UserProgress`, `VideoAnalytics`, `LearningStreak`, `QuizAttempt`, `AssignmentSubmission`, `FinalExamAttempt`, `CourseCompletion`, `Certificate`, `StudentNote`, `FavoriteCourse`, `WatchLater`, `NotificationV2`, `NotificationPreference`, `UserMessage`.

Phần admin chính: auth/admin registration, tin nhắn và thông báo toàn hệ thống. Hưng cần bàn giao cho Quang từng endpoint, payload, response, mã lỗi; cùng Quà thống nhất quyền truy cập, tiêu chí hoàn thành và dữ liệu thanh toán trước khi sửa code.

## 6. Phúquà — Backend giảng viên và một phần backend admin

### 6.1. Folder cần nhận đọc

| Ưu tiên | Folder/file | Phạm vi phụ trách |
| --- | --- | --- |
| 1 | [API courses](../app/api/courses) | Tạo/sửa/xóa course, publish/unpublish; chapter, video, quiz, question, attachment |
| 1 | `assignments/`, `final-exams/`, `announcements/`, `live/`, `certificate*` dưới `app/api/courses/[courseId]/` | Nhánh quản trị nội dung, đề thi, chấm/verify, live, chứng chỉ của course owner |
| 1 | [API teacher](../app/api/teacher) | Analytics, earnings, payout |
| 1 | [API admin](../app/api/admin) | Course review/unpublish, summary/timeseries, payout admin |
| 2 | [API assignments](../app/api/assignments), [assignment actions](../actions/assignments) | Đọc cả API và actions để đối chiếu tạo/chấm/xem submission |
| 2 | [API notes](../app/api/notes), [UploadThing](../app/api/uploadthing), [certificate PDF helper](../lib/certificates) | Tài liệu giảng viên, file upload, template và sinh PDF |
| Dùng chung | [schema](../prisma/schema.prisma), [events](../lib/events), [purchases](../lib/purchases.ts), [chapter-access](../lib/chapter-access.ts), [final-exam-system](../lib/final-exam-system.ts) | Model/quyền/chia doanh thu; kiểm tra caller thực tế của các helper trước khi sửa |

### 6.2. Workflow tạo và gửi duyệt course

1. `POST /api/courses` kiểm tra `role=TEACHER`, kiểm tra trùng title của cùng user, tạo Course gắn `userId`.
2. `PATCH /api/courses/:courseId` cập nhật course; đọc cùng trang editor để biết trường nào được gửi.
3. Tạo chapter, cập nhật nội dung và publish chapter qua API con; các thao tác phải gắn đúng course owner.
4. `PATCH /api/courses/:courseId/publish` lấy course theo ID và owner, yêu cầu title/description/image/category và ít nhất một chapter published.
5. Nếu course đã `reviewStatus=approved`, route cho `isPublished=true`.
6. Nếu chưa approved, chuyển `reviewStatus=pending`, `isPublished=false`, xóa phản hồi cũ và phát `COURSE_SUBMITTED_FOR_REVIEW`.
7. Admin approve/reject qua API riêng; kết quả và comment quay lại UI giảng viên.

**Phân biệt:** publish chapter, publish quiz, publish final exam và publish course là các thao tác khác nhau. Chỉ publish một chapter không làm course tự được admin duyệt.

### 6.3. Workflow nội dung, đánh giá và live

| Workflow | Quy trình backend cần trình bày |
| --- | --- |
| Chapter/video | Tạo chapter theo course → position/reorder → cập nhật videoUrl hoặc `ChapterVideo` → publish/unpublish. Đối chiếu khả năng đọc của học viên và validator completion vì hiện validator xem `videoUrl`. |
| Quiz/question | Tạo quiz gắn chapter → tạo Question → lưu các option và answer → cấu hình timeline → publish. Đáp án quiz là text; final exam dùng index, không dùng chung mapping. |
| Tạo Assignment | `POST .../assignments` xác thực owner → lưu cấu hình → phát `ASSIGNMENT_CREATED`. Đọc form và schema để hiểu dueDate, cách nộp, penalty, plagiarism, published và verification. |
| Chấm submission | Lấy submission kèm Assignment/Course → xác thực owner → tính phạt muộn → cập nhật score/feedback/status=graded → phát `ASSIGNMENT_GRADED`. Hưng xử lý nhánh học viên nộp và đọc kết quả. |
| Verify Assignment | `PATCH /api/assignments/:assignmentId/verify` xác thực owner/teacher → đặt verified/rejected, notes, verifiedAt/verifiedBy trên **Assignment**. Đây không phải thao tác đặt điểm cho từng submission. |
| Final exam | CRUD `FinalExam` và `FinalExamQuestion` → cấu hình passingScore/timeLimit → publish → Hưng xử lý submit của học viên. Điểm submit hiện tính theo số câu đúng/tổng số câu, cần đọc code thay vì suy từ trường `points`. |
| Notes/attachments | Upload file → nhận URL → lưu metadata Note/Attachment → học viên lấy danh sách/download; quyền upload, quyền lưu metadata và quyền tải cần đọc từng route. |
| Announcement | Tạo Announcement gắn course → lưu DB → phát event theo route hiện có → notification service xử lý người nhận. |
| Live | Tạo `LiveSession` của course owner → đánh dấu isLive → cấp token Agora → lưu messages/polls/votes → kết thúc session. Cùng Hưng kiểm tra nhánh join/viewer; token route hiện còn cần rà soát quyền, xem mục 10. |
| Certificate | Quản lý template/requirements/sample; `POST .../certificate/issue` tìm Certificate đã có rồi tạo/tạo lại file PDF hoặc URL. Phân biệt việc sinh PDF với việc quyết định học viên đủ điều kiện. |

**Luồng chấm bài cụ thể:** [GradingInterface](../components/assignments/grading-interface.tsx) → [grade route của course](<../app/api/courses/[courseId]/assignments/[assignmentId]/submissions/[submissionId]/grade/route.ts>) → `AssignmentSubmission` → event → UI học viên. Đọc thêm [grade-submission action](../actions/assignments/grade-submission.ts) vì validation giữa action và route không hoàn toàn giống nhau.

### 6.4. Workflow doanh thu và payout

1. Hưng hoàn tất purchase bằng `finalizePurchase()`; helper lưu snapshot tỷ lệ chia doanh thu ngay lúc hoàn tất.
2. `GET /api/teacher/payouts` cộng phần `teacherEarning` của purchase completed thuộc các course của teacher; có fallback cho dữ liệu cũ.
3. Số dư khả dụng = tổng thu nhập − khoản đã paid − khoản đang pending/approved.
4. `POST /api/teacher/payouts` kiểm tra amount hợp lệ, không vượt số dư, mức tối thiểu hiện là 10; lưu bankInfo/note và trạng thái pending.
5. Phát `PAYOUT_REQUESTED` cho admin; admin xử lý approve/reject/paid ở API riêng.
6. `paid` trong route hiện là **ghi nhận trạng thái trên hệ thống**; route không thực hiện chuyển tiền ngân hàng hoặc Stripe Connect transfer.
7. Earnings/analytics đọc purchase completed; phân biệt doanh số toàn khóa với phần thu nhập thực nhận của teacher.

Model trọng tâm: `Course`, `Category`, `Chapter`, `ChapterVideo`, `Quiz`, `Question`, `Assignment`, `AssignmentSubmission`, `FinalExam`, `FinalExamQuestion`, `Note`, `Attachment`, `LiveSession`, `LiveChatMessage`, `LivePoll`, `LivePollVote`, `CertificateTemplate`, `Certificate`, `Payout`, `CourseAnalytics`, `DailyAnalytics`.

Đầu ra: Quà demo bằng request/DB sự chuyển trạng thái course và payout; bàn giao contract cho Hiệp; thống nhất với Hưng quy tắc access/paid/completed và với Dũng các endpoint lưu nội dung AI.

## 7. Dũng — AI fullstack

### 7.1. Folder và điểm tích hợp cần nhận đọc

| Folder/file | Vai trò |
| --- | --- |
| [lib/ai.ts](../lib/ai.ts) | Gateway provider, timeout/retry/fallback, JSON validation/repair, streaming |
| [app/api/ai](../app/api/ai) | Ba endpoint AI: generate-questions, generate-course-content, course-assistant |
| [components/ai](../components/ai) | Ba UI: câu hỏi, nội dung course, chat trợ lý |
| [lib/rate-limiter.ts](../lib/rate-limiter.ts), [lib/auth.ts](../lib/auth.ts) | Giới hạn request và session |
| [AI_FEATURES.md](../docs/ai-features/AI_FEATURES.md) | Tài liệu bổ trợ; đối chiếu lại code vì tính năng generate course đã có nhiều bước Apply |
| [teacher course page](<../app/(dashboard)/(routes)/teacher/courses/[courseId]/page.tsx>) | Nơi gắn `AiCourseContentGenerator` |
| [quiz-question-form.tsx](<../app/(dashboard)/(routes)/teacher/courses/[courseId]/chapters/[chapterId]/quizzes/[quizId]/_components/quiz-question-form.tsx>) | Nơi gắn `AiQuestionGenerator` và callback lưu quiz questions |
| [final-exam-questions-form.tsx](<../app/(dashboard)/(routes)/teacher/courses/[courseId]/final-exams/[finalExamId]/_components/final-exam-questions-form.tsx>) | Nơi gắn generator cho final exam |
| [course layout](<../app/(courses)/courses/[courseId]/layout.tsx>) | Nơi gắn `AiAssistantWidget` |

### 7.2. Workflow AI sinh câu hỏi

1. Giảng viên mở dialog, chọn số câu, độ khó, ngôn ngữ và có thể dán tài liệu nguồn.
2. `AiQuestionGenerator` gửi `POST /api/ai/generate-questions` với `target=quiz|finalExam`, course ID và các ID tương ứng.
3. API kiểm tra session, rate limit, cấu hình provider, Zod payload và course ownership; xác nhận quiz/final exam thuộc course.
4. API gom title/description course, chapter, tên quiz/exam và sourceText vào prompt; gọi `generateJSON()`.
5. Gateway gọi provider, parse JSON và validate schema; có một lần yêu cầu sửa nếu JSON không hợp lệ.
6. API map sang format đích và trả `{ questions, meta }`; bước Generate chưa ghi Question vào DB.
7. UI hiển thị preview; giảng viên bấm Insert → component gọi `onInsert()` của form cha → form cha gọi endpoint question hiện có để lưu.

| Đích | Format lưu cần nhớ |
| --- | --- |
| Quiz | `text`, `type=MCQ`, `option1..option4`, `answer` là **nội dung option đúng** |
| Final exam | `title`, `options[]`, `correctAnswer` là **index**, `points`, `explanation` |

Payload trọng tâm: `count` 1–10; `difficulty=easy|medium|hard`; `language=vi|en`. `quizId` và `chapterId` bắt buộc khi target quiz; `finalExamId` bắt buộc khi target finalExam. Schema output hiện nhận 2–4 options dù prompt yêu cầu 4; khi thay đổi cần thống nhất cả validator, mapping và UI.

### 7.3. Workflow AI sinh nội dung khóa học

1. Giảng viên mở `AiCourseContentGenerator`, nhập topic/tone/language.
2. `POST /api/ai/generate-course-content` kiểm tra session/rate limit/provider/payload/ownership.
3. API lấy course hiện tại, category, các tiêu đề chapter published; tạo prompt và schema đầu ra.
4. Gateway trả dữ liệu đã validate; API trả `{ content, meta }` cho UI preview. Generate chưa tự lưu course.
5. Khi bấm Apply, frontend lần lượt: PATCH các trường course → POST chapters → POST attachments/resources → POST final exam và questions → PATCH cấu hình exam.
6. FAQ được đổi thành mảng JSON string khi lưu vào Course. Promo video chỉ là gợi ý kịch bản; không tạo URL video thực.
7. Sau Apply, UI reload. Các lệnh lưu này không nằm trong một transaction chung; một phần có thể thành công trước khi phần khác lỗi. Các vòng lưu chapter/resource hiện bắt lỗi và bỏ qua, nên không kết luận mọi mục đều đã lưu chỉ từ thông báo chung.

Dũng cùng Hiệp kiểm tra preview/loading/apply; cùng Quà đối chiếu payload thực sự được endpoint chapters/attachments/final-exams nhận và lưu, tránh chỉ sửa prompt mà bỏ qua contract lưu dữ liệu.

### 7.4. Workflow trợ lý học tập streaming

1. Widget trong course layout nhận course ID; học viên nhập câu hỏi.
2. Client `fetch()` tới `POST /api/ai/course-assistant` với courseId/question/history.
3. API kiểm tra session, rate limit, provider và payload; quyền hiện dựa trên instructor, course free hoặc có Purchase.
4. API lấy thông tin course, learning outcomes, chapter published và tối đa 5 discussion replies được đánh dấu best answer.
5. Gom context giới hạn 7.000 ký tự; thêm tối đa 6 history messages; prompt yêu cầu trả lời từ nội dung course và thừa nhận khi không có thông tin.
6. `chatCompletionStream()` đọc SSE từ provider, chuyển thành stream text thuần cho client; response dùng `Content-Type: text/plain; charset=utf-8`.
7. Widget đọc stream theo chunk để cập nhật câu trả lời. Đây là RAG dựa vào dữ liệu query trực tiếp, chưa có embedding/vector database và chưa đọc toàn bộ transcript video/file PDF.

### 7.5. Gateway và trạng thái lỗi Dũng cần nắm

`getProviders()` ưu tiên Gemini rồi Cline; provider thiếu API key được bỏ qua. `callProvider()` xử lý timeout và retry một số HTTP status tạm thời; `chatCompletion()` thử provider tiếp theo khi thất bại. `generateJSON()` parse/validate và thử sửa một lần. `chatCompletionStream()` fallback khi khởi tạo stream thất bại; lỗi trong lúc đọc stream được log và kết thúc stream, không tự tiếp tục câu trả lời bằng provider khác.

Các biến cấu hình cần đọc theo **tên**, không đưa giá trị bí mật vào tài liệu: `GEMINI_API_KEY`, `CLINE_API_KEY`, `AI_GEMINI_MODEL`, `AI_CLINE_MODEL`, `AI_TIMEOUT_MS`, `AI_PROVIDER_RETRIES`.

| HTTP | Ý nghĩa theo các route AI hiện tại | UI cần thể hiện |
| --- | --- | --- |
| 400 | Payload không hợp lệ/thiếu ID cần thiết | Sửa dữ liệu đầu vào |
| 401 | Chưa đăng nhập hoặc không phải course owner ở endpoint tạo nội dung | Kiểm tra session/quyền |
| 403 | Không có access cho assistant | Thông báo chưa có quyền học course |
| 404 | Không thấy course/quiz/exam theo điều kiện query | Kiểm tra lại tài nguyên |
| 429 | Vượt rate limit | Báo thử lại sau |
| 503 | Chưa cấu hình provider | Báo AI chưa được cấu hình |
| 502 | Provider thất bại hoặc JSON vẫn không hợp lệ | Báo lỗi sinh nội dung và cho thử lại |

Đầu ra Dũng cần demo: sinh câu hỏi rồi mới lưu; sinh course rồi Apply; chat trả từng phần; thiếu key; provider lỗi; JSON lỗi; sai ownership; request quá nhiều. Việc có `meta.usage` không đồng nghĩa đã có quota chi phí/token được lưu DB.

## 8. Phân chia admin chi tiết và workflow liên phòng

### 8.1. Bảng nhận việc cụ thể

| Module | Frontend chính | Backend chính | Source cần đọc |
| --- | --- | --- | --- |
| Đăng nhập/đăng ký admin | Quang; Hiệp cùng đọc | Hưng | `components/auth/admin-*`, `actions/admin.ts`, `app/api/auth/check-role/` |
| Danh sách user/gửi tin nhắn | Quang | Hưng | `app/admin/users/`, `app/api/admin/messages/`, `app/api/user/messages/` |
| Thông báo toàn hệ thống | Quang | Hưng | `admin-global-announcement-form.tsx`, `app/api/announcements/global/`, dashboard banner |
| Duyệt/ẩn khóa học | Hiệp | Quà | `app/admin/courses/`, `app/api/admin/courses/` |
| Dashboard/analytics | Hiệp | Quà; Hưng đối chiếu user/purchase/progress | `app/admin/dashboard/`, `app/admin/analytics/`, `app/api/admin/analytics/`, `lib/storeApi.ts` |
| Payout | Hiệp | Quà; Hưng đối chiếu `finalizePurchase()` | `app/admin/payouts/`, `app/api/admin/payouts/`, `app/api/teacher/payouts/` |
| Layout/sidebar/settings | Quang + Hiệp | Hưng phụ trách auth/settings; Quà rà soát quyền ở module mình | `app/admin/layout.tsx`, `_components/admin-sidebar.tsx`, `app/admin/settings/`, `actions/settings.ts` |

Danh sách user hiện là query trong Server Component, không có API CRUD users đầy đủ tương ứng để giao thêm. `app/api/admin/route.ts` trả 404; `actions/admin.ts` có hàm `admin()` cũ trả “Admin features removed”, nhưng `registerAdmin()` vẫn hoạt động khi có cấu hình secret. Phải đọc các route con cụ thể.

### 8.2. Admin đăng nhập và xem dữ liệu

1. Form admin gọi credentials sign-in; tiếp theo gọi `check-role` và yêu cầu `role=ADMIN`.
2. Đăng ký admin dùng `registerAdmin()` với secret đối chiếu `ADMIN_SIGNUP_SECRET` ở server.
3. Trang admin có nơi kiểm tra role trong Server Component, có nơi dùng `RoleProtectedPage`; API có kiểm tra admin riêng.
4. Users page query tối đa 50 user và render bảng; course page query tối đa 50 course rồi mới lọc reviewStatus. Không mô tả đây là phân trang đầy đủ hoặc truy vấn toàn bộ dữ liệu.

### 8.3. Workflow duyệt course — Hiệp và Quà dẫn

```mermaid
flowchart LR
  D[Teacher soạn draft] --> P[Gửi publish]
  P --> Q[pending và isPublished=false]
  Q --> A[Admin xem course]
  A --> OK[Approve]
  A --> NO[Reject và comment]
  OK --> V[approved và isPublished=true]
  NO --> R[rejected và isPublished=false]
  R --> D
```

`AdminCourseActions` gửi `PATCH /api/admin/courses/:courseId/review` với `{ action: "approve" }` hoặc `{ action: "reject", comment }`. API kiểm tra admin, cập nhật reviewStatus/reviewComment/isPublished/reviewedBy/reviewedAt và phát `COURSE_REVIEWED` tới teacher. Admin còn có endpoint unpublish riêng để ẩn course và phản hồi.

Route review hiện kiểm tra action và course tồn tại, chưa buộc đầu vào phải đang pending; sơ đồ thể hiện vòng sử dụng chính, không khẳng định API đã cưỡng chế mọi chuyển trạng thái.

### 8.4. Workflow tin nhắn và thông báo — Quang và Hưng dẫn

| Chức năng | Workflow thực tế |
| --- | --- |
| Tin nhắn riêng | Admin chọn user → `POST /api/admin/messages` với `recipientIds`, `title`, `body` → `UserMessage.createMany()` → người nhận đọc qua `/api/user/messages` và cập nhật đã đọc. |
| Thông báo chung | Admin tạo title/content → `POST /api/announcements/global` → tạo `GlobalAnnouncement` → dashboard banner đọc `GET` lấy bản active mới nhất. `DELETE` hiện chuyển các bản active thành inactive. |
| Notification v2 | Event từ nghiệp vụ → `lib/events/notification-service.ts` → lưu NotificationV2 và đẩy qua SSE/email theo handler → chuông học viên/teacher cập nhật. |

Không gộp ba loại trên thành một: route tạo GlobalAnnouncement và UserMessage hiện lưu DB trực tiếp, không tự phát event v2 trong các route đã kiểm tra.

### 8.5. Workflow payout và analytics — Hiệp và Quà dẫn

Teacher gửi payout pending → admin tải `GET /api/admin/payouts` → chọn approve/reject/paid → `PATCH /api/admin/payouts/:payoutId` → lưu người/thời điểm xử lý và adminNote → phát `PAYOUT_PROCESSED`. Route chặn xử lý lại payout đã paid/rejected; hiện cho phép action paid từ trạng thái chưa kết thúc, không bắt buộc luôn qua approved trước.

Analytics admin: UI → `useGetAdminAnalyticsSummaryQuery()`/`useGetAdminAnalyticsTimeseriesQuery()` → `/api/admin/analytics/summary` và `/timeseries` → aggregate user/course/purchase/completion → hiển thị số liệu và biểu đồ. Hiệp trình bày cách lọc/hiển thị; Quà trình bày công thức, phạm vi query và điều kiện chỉ tính purchase completed.

## 9. Quy tắc phối hợp để không sửa chồng nhau

### 9.1. Chia theo nghiệp vụ và method, không chia nguyên folder API

`app/api/courses/` phục vụ cả học viên và giảng viên; không giao toàn bộ folder này độc quyền cho một người.

| Khu vực chung | Hưng phụ trách chính | Quà phụ trách chính | Điểm cần thống nhất |
| --- | --- | --- | --- |
| Course | Đọc danh sách/chi tiết để học; enroll/checkout/complete-purchase | Tạo/sửa/xóa/publish/unpublish | `isPublished`, `reviewStatus`, free/paid và owner |
| Chapter | start/tracking/track-video/progress, access học viên | CRUD/reorder/video/publish | Chapter thuộc đúng course; videoUrl và chapterVideos |
| Quiz/exam | attempt/submit, kết quả, dữ liệu học viên được thấy | CRUD question, cấu hình và publish | Format đáp án, score, quyền và điều kiện làm bài |
| Assignment | POST submission, GET bài của học viên/lịch | CRUD Assignment, GET bài để chấm, grade/verify | Cùng file GET submissions có nhánh teacher/student; thay đổi phải rà cả hai |
| Certificate | Eligibility phía học viên, đọc/tải certificate | Template/requirements/issue/regenerate | Một tiêu chí cấp nhất quán giữa các đường xử lý |
| Live/discussion | Join/viewer/chat/reply của học viên | Tạo session, teacher actions, moderation/poll | Access, role, ownership và quan hệ course/session |
| Payments/payout | Checkout/webhook/finalizePurchase | Earnings/balance/payout/admin xử lý | Snapshot chia doanh thu và chống xử lý trùng |

### 9.2. File hạ tầng cần có người điều phối

| Source | Người điều phối đề xuất | Cách phối hợp |
| --- | --- | --- |
| `prisma/schema.prisma`, `lib/db.ts` | Hưng + Quà | Trao đổi model/field/index trước khi đổi; frontend và Dũng nhận contract mới |
| Auth, middleware, schemas dùng chung | Hưng | Quà rà nhánh teacher/admin; Quang/Hiệp kiểm tra menu/redirect |
| `lib/events/` | Hưng | Quà bổ sung event ở nghiệp vụ; hai frontend xử lý nhận/đọc thông báo |
| `lib/purchases.ts` | Hưng | Quà review ảnh hưởng earnings/payout/admin analytics |
| `lib/storeApi.ts`, providers, shared navbar/sidebar | Quang + Hiệp | Phân công từng endpoint/component trước khi cùng chỉnh file |
| `components/ui/`, editor, file upload | Quang + Hiệp | Kiểm tra tất cả nơi dùng khi đổi API component |
| `lib/ai.ts`, `app/api/ai/`, `components/ai/` | Dũng | Hiệp/Quang review UI chứa widget; Hưng/Quà review access và endpoint lưu |
| `locales/vi/`, `locales/en/` | Người sửa module | Sửa hai ngôn ngữ cùng lúc; tránh đổi key chung mà bỏ sót caller |

Mỗi chức năng nên ghi ngắn gọn: trang vào → component → request/action → quyền → model → response → UI sau thành công/lỗi. Khi đổi endpoint có nhiều caller, người thực hiện cần tìm các caller thực tế trước khi sửa.

## 10. Các điểm dễ đọc nhầm đã thấy trong source

Đây là các điểm cần kiểm tra/giải thích khi học và phát triển tiếp, không phải danh sách đã được sửa trong lần lập tài liệu này.

| Điểm cần lưu ý | Bằng chứng trong source | Người dẫn |
| --- | --- | --- |
| Có nhiều dashboard và nhiều player | `/dashboard`, `/student/dashboard`; chapter page có nhiều import player, đường render chính dùng ChapterVideoPlayer. Không chọn file chỉ vì tên giống chức năng. | Quang |
| Trang all-notes chưa nối dữ liệu | `app/(dashboard)/(routes)/student/all-notes/page.tsx` chỉ render tiêu đề và nội dung no_notes; luồng notes đầy đủ nằm ở các component/trang khác. | Quang + Hưng |
| Hai đường quiz khác nhau | QuizCard gọi `/api/user/quizAttempts` tạo mới; QuizAttemptForm gọi endpoint `/attempt` có cập nhật khi làm lại. Cả hai hiện nhận score từ client; unique userId/quizId ảnh hưởng việc nộp lại ở đường create. | Quang + Hưng |
| Bài tập có API, Server Actions và component khác nhau | `components/assignments/*` chủ yếu gọi API; `actions/assignments/*` vẫn tồn tại. Rule validation/event giữa các đường không hoàn toàn giống nhau. | Cả hai cặp |
| Assignment verified không phải submission graded | Verification cập nhật Assignment; grade cập nhật AssignmentSubmission. Validator chapter chỉ đòi submission cho Assignment verified, không bắt buộc phải được chấm đạt. | Hưng + Quà |
| Chứng chỉ có nhiều tiêu chí cấp | Progress route tự tạo Certificate; certificate POST tính hoàn thành quiz; final-exam submit cập nhật CourseCompletion; issue tạo file từ Certificate đã có. Không khẳng định một rule “luôn phải pass final exam mới có Certificate” áp dụng ở mọi nhánh. | Hưng + Quà |
| Completion không bao phủ tất cả video như tên gọi có thể gợi ý | `validateChapterCompletion()` xem `chapter.videoUrl`, không duyệt `chapterVideos`; `track-video` nhận cờ completed từ client. Không mô tả backend như đã chứng minh người dùng thực sự xem hết video. | Quang + Hưng + Quà |
| Quyền enroll/access chưa thống nhất | Enroll chưa kiểm tra isFree; nhiều query chỉ kiểm tra tồn tại Purchase, trong khi checkout/attempt có chỗ kiểm tra completed. Progress route hiện chưa tự kiểm tra enrollment/quan hệ chapter-course trước upsert. | Hưng + Quà |
| Agora token cần rà soát quyền | Token route kiểm tra đăng nhập rồi dùng channelName/role từ body; chưa xác minh course/session ownership hoặc enrollment. | Hưng + Quà |
| Một số URL client chưa có route tương ứng | Có caller `/api/debug/complete-purchase`, `/final-exam/create`, `/final-exam/generate`, `/messages/:id/pin`, `/polls/:id/end`; chưa thấy file route đúng các URL này. Một số component có thể chưa được render, cần lần caller trước khi kết luận lỗi runtime. | Quang + Hiệp; Hưng + Quà đối chiếu |
| Helper final exam và route mới cùng tồn tại | `lib/final-exam-system.ts` dùng Course.finalExamQuestions; UI final-exam hiện dùng FinalExam/FinalExamQuestion và endpoint submit. Không áp ngưỡng của helper cũ cho luồng mới khi chưa xác nhận caller. | Hưng + Quà |
| AI course Apply có nhiều bước ghi | Component generator lưu course/chapter/resource/exam qua nhiều API; tài liệu cũ hoặc comment “chỉ PATCH course” chưa đủ mô tả. | Dũng + Hiệp + Quà |
| Trạng thái model AI có thể lệch cấu hình gọi | Fallback mặc định trong `getProviders()` và model báo trong `getAIStatus()` của Cline đang khác nhau. Giá trị hiển thị không tự chứng minh model thật được gọi. | Dũng |
| Admin không có đầy đủ chức năng quản lý user như tên menu có thể gợi ý | Users page hiện đọc 50 user và có thao tác gửi tin nhắn; chưa thấy API CRUD user/đổi role/khóa tài khoản tương ứng ở admin API. | Quang + Hưng |
| Số liệu userType có thể gồm admin | registerAdmin tạo userType TEACHER, analytics đếm teacher theo userType. Phải giải thích ảnh hưởng khi đọc tổng giáo viên. | Hưng + Quà + Hiệp |
| Payout paid chỉ là trạng thái | Admin payout route cập nhật DB và phát event, không có lệnh chuyển tiền. | Hiệp + Quà |

## 11. Lộ trình học source và nội dung bàn giao

### 11.1. Đề xuất 5 buổi đọc chung theo cặp

| Buổi | Nội dung | Kết quả cần có |
| --- | --- | --- |
| 1 | Cả nhóm: kiến trúc, schema, auth, route group, session/role | Mỗi người tìm đúng entry page/API và vẽ được luồng chung |
| 2 | Quang–Hưng: browse/enroll/checkout/chapter; Hiệp–Quà: course/chapter/quiz; Dũng: gateway và contract | Mỗi cặp trace được một workflow từ UI đến DB |
| 3 | Quang–Hưng: nộp bài/thi/chứng chỉ; Hiệp–Quà: chấm bài/đề thi/template/live; Dũng: Generate/Insert/Apply/chat | Ghi payload, response, điều kiện và lỗi thực tế |
| 4 | Quang–Hiệp và Hưng–Quà: toàn bộ admin; Dũng: tích hợp vào UI và quyền | Demo duyệt course, tin nhắn/banner, payout và analytics |
| 5 | Cả nhóm chạy kịch bản xuyên vai trò trên môi trường dev được cấu hình | Đối chiếu UI/Network/DB; ghi rõ bước đạt, lỗi và phần chưa cấu hình |

### 11.2. Mỗi người cần bàn giao những gì

| Người | Nội dung giải thích/bàn giao |
| --- | --- |
| Quang | Bản đồ trang học viên; component đang render; state loading/error/empty; request mua/học/nộp bài; các bước nhận phản hồi từ backend |
| Hiệp | Bản đồ trang giảng viên/admin; form lưu từng phần; course chờ duyệt; chấm/verify; live/thi/chứng chỉ; analytics và payout UI |
| Hưng | Contract API học viên; session/access; Purchase pending/completed; tracking/completion; attempt/submission/certificate; notifications và message/banner admin |
| Quà | Contract API giảng viên/admin; ownership; lifecycle nội dung; grading/verification; review course; số dư/payout; công thức analytics |
| Dũng | Ba luồng AI fullstack; prompt/context; schema/mapping; provider retry/fallback; Generate khác Insert/Apply; streaming và lỗi; điểm tích hợp với API nghiệp vụ |

Mỗi workflow đã học nên có một ví dụ dữ liệu cụ thể và ít nhất một nhánh lỗi: không đăng nhập, sai quyền, chưa mua/chưa thanh toán, thiếu điều kiện hoàn thành hoặc provider chưa cấu hình. Ghi rõ chỗ đang làm đúng và chỗ source hiện còn cần sửa.

### 11.3. Kịch bản demo xuyên vai trò

| Bước | Người dẫn | Thao tác và điều cần đối chiếu |
| --- | --- | --- |
| 1 | Hiệp + Quà | Teacher đăng nhập, tạo course, thêm nội dung/chapter/video |
| 2 | Dũng + Hiệp | Sinh mô tả/câu hỏi AI, xem preview, Insert/Apply rồi đối chiếu DB |
| 3 | Hiệp + Quà | Publish chapter/quiz và gửi course duyệt; course vẫn hidden khi pending |
| 4 | Hiệp + Quà | Admin reject với comment, teacher sửa/gửi lại, admin approve |
| 5 | Quang + Hưng | Học viên browse và đăng ký khóa miễn phí hoặc checkout khóa có phí |
| 6 | Hưng + Quà | Đối chiếu Purchase completed và dữ liệu chia doanh thu sau thanh toán |
| 7 | Quang + Hưng | Mở chapter, xem video, quiz, nộp bài; kiểm tra checklist và progress |
| 8 | Hiệp + Quà | Teacher chấm bài; Quang + Hưng xác nhận học viên thấy điểm/feedback |
| 9 | Quang + Hưng + Quà | Học viên thi; đối chiếu attempt, completion và từng đường cấp/tải chứng chỉ |
| 10 | Dũng + Quang | Chat hỏi về course, thấy câu trả lời theo chunk và kiểm tra phạm vi context |
| 11 | Hiệp + Quà | Teacher xin payout, admin xử lý; đối chiếu số dư và trạng thái |
| 12 | Quang + Hưng | Admin gửi tin nhắn/banner; người nhận đọc; phân biệt với notification v2 |

## 12. Chạy source để học và tài liệu bổ trợ

Đọc cấu hình trong README và `.env.example` trên máy; không chia sẻ file `.env` chứa khóa thật cho cả nhóm qua tài liệu. Mỗi người dùng môi trường dev phù hợp với phần mình kiểm tra.

Lệnh cơ bản theo `package.json` (nếu môi trường có RTK thì dùng prefix RTK theo hướng dẫn workspace):

```powershell
npm ci
npx prisma generate
npm run dev
```

`postinstall` cũng chạy Prisma generate. Mở localhost theo URL Next.js in ra. Chỉ chạy seed/backfill/fix trên DB dev sau khi đã đọc script và hiểu dữ liệu sẽ bị thay đổi; không cần chạy các script đó chỉ để đọc source.

Trong lần lập tài liệu này chỉ kiểm tra source và đường dẫn tham chiếu; các kịch bản demo ở trên là **hướng dẫn xác minh**, không phải báo cáo đã chạy đạt.

Tài liệu nên đọc tiếp:

- [Tổng quan mô hình nền tảng](../docs/overview/platform-model-and-product-owner.md).
- [Duyệt nội dung và chia doanh thu](../docs/moderation-and-revenue-share.md).
- [AI features](../docs/ai-features/AI_FEATURES.md).
- [Chapter completion validation](../docs/chapter-completion-validation.md).
- [Video completion tracking](../docs/video-player-completion-tracking.md).

Khi tài liệu cũ, comment và code khác nhau, lấy implementation cùng caller đang được dùng làm căn cứ mô tả hiện trạng; ghi phần cần sửa riêng khỏi workflow đã quan sát.
