# Tài Liệu Tính Năng AI — LIVELEARN LMS

> **Dự án:** LIVELEARN LMS — Open Course Marketplace + Cohort-based Learning (C2SE.13)
> **Phiên bản tài liệu:** 1.0 · **Ngày:** 21/10/2026
> **Phạm vi:** Toàn bộ tính năng AI bổ sung ngoài baseline (increment sau Sprint 4 planning)
> **Mã nguồn chính:** `lib/ai.ts`, `app/api/ai/*`, `components/ai/*`

---

## 1. Tổng quan

### 1.1 Mục tiêu

Bổ sung 3 tính năng AI có giá trị cao, tận dụng dữ liệu sẵn có trong hệ thống (chương học, quiz, discussions, thông tin khóa học) mà **không thay đổi kiến trúc lõi**:

| # | Tính năng | Vai trò dùng | Giá trị |
|---|-----------|--------------|---------|
| **F1** | AI Question Generation — sinh câu hỏi trắc nghiệm từ nội dung khóa học | Teacher | Giảm 70–80% thời gian soạn quiz/đề thi |
| **F2** | AI Course Landing Writer — viết trọn gói nội dung trang bán hàng khóa học | Teacher | Chuẩn hóa & tăng tốc tạo landing page bán khóa học |
| **F3** | AI Study Assistant — trợ lý hỏi đáp theo khóa học (streaming, RAG-lite) | Student | Hỗ trợ học viên 24/7, chỉ trả lời trong phạm vi khóa học |

### 1.2 Nguyên tắc thiết kế

1. **Preview-first:** AI không bao giờ tự lưu dữ liệu. Giảng viên xem trước → duyệt → mới áp dụng qua các endpoint sẵn có.
2. **Grounding:** Prompt chỉ cho phép trả lời dựa trên context khóa học, cấm bịa nội dung/giá/chính sách.
3. **Fallback 2 lớp:** Gemini (primary, free tier) → Cline API/GLM (fallback) — hệ thống tự chữa lành khi provider quá tải.
4. **Schema-safe:** Mọi output dạng JSON đều được validate bằng Zod + retry sửa lỗi (repair) 1 lần.
5. **Chi phí kiểm soát:** Rate limit 10 request/phút/user dùng chung preset `ai`; key chỉ nằm ở server.

---

## 2. Kiến trúc AI Gateway

### 2.1 Sơ đồ luồng

```
┌──────────────────────────────────────────────────────────────┐
│                        NEXT.JS APP                           │
│                                                              │
│  F1: Teacher quiz/final-exam editor      F2: Teacher course  │
│      (nút "✨ Tạo bằng AI")                 page header        │
│              │                                  │            │
│              ▼                                  ▼            │
│  POST /api/ai/generate-questions    POST /api/ai/generate-   │
│                                     course-content           │
│              │                                  │            │
│  F3: Student course pages ──► POST /api/ai/course-assistant  │
│      (FAB ✨ chat widget)          (streaming text)          │
└──────────────┼───────────────────────────────────┼───────────┘
               │                                   │
               ▼                                   ▼
        ┌─────────────────────────────────────────────┐
        │            lib/ai.ts  (AI Gateway)          │
        │                                             │
        │  getProviders()  → [Gemini, Cline]          │
        │  chatCompletion()      (JSON / text)        │
        │  chatCompletionStream() (SSE → text)        │
        │  generateJSON()   Zod validate + repair     │
        └───────┬───────────────────────┬─────────────┘
                │                       │
       (primary)│                       │(fallback, nếu primary fail)
                ▼                       ▼
  generativelanguage.googleapis   api.cline.bot/api/v1
  .com/v1beta/openai              (OpenAI-compatible, model
  model: gemini-2.5-flash         mặc định z-ai/glm-5.3-flash)
```

### 2.2 Provider & model mặc định

| Provider | Base URL | Model mặc định | Ghi chú |
|---|---|---|---|
| **Gemini** (primary) | `https://generativelanguage.googleapis.com/v1beta/openai` | `gemini-2.5-flash` | Đường dẫn **không có dấu `/` cuối** (double-slash sẽ gây 404). `gemini-2.0-flash` đã bị Google gỡ |
| **Cline** (fallback) | `https://api.cline.bot/api/v1` | `z-ai/glm-5.3-flash` | Response non-stream **bọc trong `{ data: {...} }`** — gateway tự unwrap |

> Benchmark thực tế trên Cline API (prompt tiếng Việt + JSON): GLM 5.3 Flash 3.2s / ~$0.000045 mỗi call — nhanh & rẻ nhất trong 4 ứng viên thử nghiệm (xem §9).

### 2.3 Cơ chế chịu lỗi (resilience)

| Tình huống | Hành vi |
|---|---|
| Provider trả **429 / 500 / 502 / 503 / 504** | **Retry 1 lần** sau 1.2s (hoặc theo header `Retry-After`, tối đa 3s) — cấu hình `AI_PROVIDER_RETRIES` (0–3) |
| Retry vẫn fail | Chuyển sang provider kế tiếp (fallback), log `[AI] Fallback used: ...` |
| **401 / 400 / 404** (auth, request sai, model bị gỡ) | Fallback ngay, không retry (retry vô ích) |
| Gemini 503 chập chờn | Retry thường thành công → không cần fallback (giảm chi phí & latency) |
| Stream (F3) lỗi giữa chừng | Stream kết thúc; client giữ phần đã nhận; **không retry** để phản hồi nhanh |
| Cả 2 provider fail | Ném `AIError` chứa chi tiết từng provider → route trả **502** |

### 2.4 API công khai của gateway (`lib/ai.ts`)

```typescript
// Gọi chat và nhận text (có fallback tự động)
chatCompletion(messages, options?) => {
  content, provider, model, fallbackUsed, latencyMs, usage?
}

// Sinh JSON đúng schema Zod (tự strip markdown fence, tự repair 1 lần)
generateJSON(schema, messages, options?) => { data: T, result }

// Stream text (decode SSE của cả 2 provider về plain text)
chatCompletionStream(messages, options?) => { stream: ReadableStream, provider, model }

// Trạng thái cấu hình (dùng cho health-check)
isAIConfigured() => boolean
getAIStatus() => { gemini: {configured, model}, cline: {configured, model} }
```

`options`: `{ model?, temperature?, maxTokens?, timeoutMs? }`
Timeout mặc định: **30s** request thường · **60s** stream (env `AI_TIMEOUT_MS`).

---

## 3. Feature F1 — AI Question Generation (Teacher)

### 3.1 Mô tả

Giảng viên bấm **"✨ Tạo bằng AI"** trong trình soạn **quiz của chương** hoặc **final exam**. AI sinh câu hỏi MCQ (4 đáp án, 1 đáp án đúng, kèm giải thích) từ ngữ cảnh khóa học + tài liệu giảng viên dán thêm. Câu hỏi được **chèn vào form để review/sửa**, sau đó lưu qua API sẵn có.

### 3.2 Điểm truy cập (UI)

| Vị trí | File |
|---|---|
| Trình sửa câu hỏi quiz (chế độ Edit) — cạnh "Add a question" | `app/(dashboard)/(routes)/teacher/courses/[courseId]/chapters/[chapterId]/quizzes/[quizId]/_components/quiz-question-form.tsx` |
| Trang final exam — cạnh "Add Question" | `app/(dashboard)/(routes)/teacher/courses/[courseId]/final-exams/[finalExamId]/_components/final-exam-questions-form.tsx` |
| Dialog dùng chung | `components/ai/ai-question-generator.tsx` |

### 3.3 Luồng hoạt động

1. Teacher mở trình soạn quiz/exam → bấm **✨ Tạo bằng AI**
2. (Tuỳ chọn) dán tài liệu bổ sung → chọn **số câu (1–10)**, **độ khó**, **ngôn ngữ (vi/en)**
3. Client gọi `POST /api/ai/generate-questions` — server tự lấy context: tiêu đề/mô tả khóa học, tiêu đề/mô tả chương, tên quiz/exam
4. AI trả JSON → Zod validate (repair 1 lần nếu sai) → server map sang đúng format từng loại câu hỏi
5. UI hiển thị **preview** (đáp án đúng tô xanh ✓ + giải thích)
6. Bấm **"Chèn N câu hỏi"**:
   - Quiz: append vào field array → teacher bấm **Save** (dùng PATCH sẵn có)
   - Final exam: POST từng câu qua endpoint sẵn có với `position` tăng dần → `router.refresh()`

### 3.4 API contract — `POST /api/ai/generate-questions`

**Request:**
```json
{
  "target": "quiz",
  "courseId": "clx...",
  "chapterId": "clx...",
  "quizId": "clx...",
  "finalExamId": "clx...",
  "sourceText": "Nội dung bổ sung (optional, ≤ 8000 ký tự)",
  "count": 5,
  "difficulty": "medium",
  "language": "vi"
}
```
> `chapterId` + `quizId` bắt buộc khi `target=quiz`; `finalExamId` bắt buộc khi `target=finalExam`.

**Response 200 (target=quiz):**
```json
{
  "questions": [
    {
      "text": "Điều nào mô tả đúng nhất về closure trong JavaScript?",
      "type": "MCQ",
      "option1": "...", "option2": "...", "option3": "...", "option4": "...",
      "answer": "Hàm con truy cập được biến của hàm cha dù hàm cha đã kết thúc"
    }
  ],
  "meta": {
    "provider": "gemini", "model": "gemini-2.5-flash",
    "fallbackUsed": false, "latencyMs": 2100, "usage": { "totalTokens": 0 }
  }
}
```
> `target=finalExam` trả `{ title, explanation, options[], correctAnswer(index), points }` — khớp `FinalExamQuestion`.
> Quiz lưu `answer` dạng **text đáp án** vì `Question.answer` so khớp theo nội dung.

**Mã lỗi:** `400` input sai · `401` chưa đăng nhập/không phải chủ khóa · `404` quiz/exam không tồn tại · `429` vượt rate limit · `502` cả 2 provider fail · `503` chưa cấu hình AI.

### 3.5 Mapping schema (quan trọng)

| Trường AI trả | → `Question` (quiz chương) | → `FinalExamQuestion` |
|---|---|---|
| `text` | `text` | `title` |
| `options[0..3]` | `option1..option4` | `options` (mảng) |
| `answerIndex` | → `answer` = **text** của `options[answerIndex]` | `correctAnswer` = index |
| `explanation` | không lưu (chỉ preview) | `explanation` |
| — | `type = "MCQ"` | `points = 1` |

---

## 4. Feature F2 — AI Course Landing Writer (Teacher)

### 4.1 Mô tả

Giảng viên bấm **"✨ Tạo bằng AI"** ở header trang quản lý khóa học. AI viết **trọn gói 9 nhóm nội dung** landing page trong **1 lần gọi**, dựa trên tiêu đề khóa, mô tả hiện có, danh mục, các chương đã publish và ghi chú định hướng. Giảng viên xem trước → **"Áp dụng vào khóa học"** → lưu 1 lần qua `PATCH /api/courses/[courseId]` (endpoint sẵn có, đã check owner).

### 4.2 Điểm truy cập (UI)

| Vị trí | File |
|---|---|
| Header trang quản lý khóa học (cạnh nút Publish) | `app/(dashboard)/(routes)/teacher/courses/[courseId]/page.tsx` |
| Dialog | `components/ai/ai-course-content-generator.tsx` |

### 4.3 Nội dung AI sinh ra (map 1:1 vào model `Course`)

| Field DB | Kiểu | Ràng buộc (Zod) |
|---|---|---|
| `description` | String | ≥ 20, ≤ 2000 ký tự |
| `learningOutcomes` | String[] | 3–8 mục, bắt đầu bằng động từ mạnh |
| `courseObjectives` | String[] | 2–6 mục |
| `prerequisites` | String[] | 1–6 mục |
| `highlights` | String[] | 3–8 mục |
| `whoIsThisFor` | String[] | 2–6 mục |
| `projectsIncluded` | String[] | 0–5 mục |
| `tags` | String[] | 3–8 tag lowercase |
| `faqs` | String[] | 3–6 cặp `{question, answer}` → lưu `JSON.stringify(...)` đúng format `FAQForm` |

### 4.4 API contract — `POST /api/ai/generate-course-content`

**Request:**
```json
{
  "courseId": "clx...",
  "topic": "Ghi chú định hướng của giảng viên (optional, ≤ 4000 ký tự)",
  "tone": "professional",
  "language": "vi"
}
```
> `tone`: `professional | friendly | casual`.

**Response 200:**
```json
{
  "content": {
    "description": "...",
    "learningOutcomes": ["..."], "courseObjectives": ["..."],
    "prerequisites": ["..."], "highlights": ["..."],
    "whoIsThisFor": ["..."], "projectsIncluded": ["..."],
    "tags": ["..."],
    "faqs": [{ "question": "...", "answer": "..." }]
  },
  "meta": { "provider": "cline", "model": "z-ai/glm-5.3-flash", "fallbackUsed": true, "...": 0 }
}
```

**Lưu ý triển khai:**
- Sau khi PATCH thành công, client gọi `window.location.reload()` — vì các form con (LearningOutcomesForm, HighlightsForm…) giữ state local khởi tạo từ props; reload đảm bảo mọi form hiển thị nội dung mới.
- **Prompt guardrails:** cấm bịa chứng chỉ/uy tín/đảm bảo việc làm; FAQ chỉ gồm câu hỏi pre-sales thực tế (chứng chỉ, hoàn tiền, kinh nghiệm yêu cầu, thời lượng học/tuần).

---

## 5. Feature F3 — AI Study Assistant (Student)

### 5.1 Mô tả

Trợ lý hỏi đáp **theo từng khóa học**, trả lời dạng **streaming** (chữ hiện dần). AI chỉ được trả lời dựa trên **context của khóa** (RAG-lite): thông tin khóa + các chương đã publish + tối đa 5 câu trả lời được đánh dấu `isBestAnswer` từ Discussions. Không có câu trả lời trong context → AI nói không biết và hướng dẫn hỏi ở Discussions/liên hệ giảng viên.

### 5.2 Điểm truy cập (UI)

| Vị trí | File |
|---|---|
| Nút tròn ✨ (FAB) góc phải-dưới + dialog chat | `components/ai/ai-assistant-widget.tsx` |
| Mount cho **mọi trang trong khóa học** (`/courses/[courseId]/*`) | `app/(courses)/courses/[courseId]/layout.tsx` |

**Điều kiện hiển thị/hoạt động:** người dùng có quyền truy cập khóa — **khóa free** HOẶC **đã mua** (`Purchase` tồn tại) HOẶC **là giảng viên của khóa**.

### 5.3 Luồng hoạt động

1. Student mở bất kỳ trang trong khóa → bấm **FAB ✨** → dialog chat mở với lời chào + 3 chip gợi ý
2. Gõ câu hỏi (Enter gửi, Shift+Enter xuống dòng) → client `fetch` `POST /api/ai/course-assistant` kèm **6 tin nhắn gần nhất** làm history
3. Server: kiểm tra đăng nhập → rate limit → quyền truy cập → build context (cap **7.000 ký tự**) → gọi `chatCompletionStream` → trả **plain-text stream**
4. Client đọc stream bằng `ReadableStream` reader, append dần vào bubble của AI (typing caret khi chưa có token đầu)
5. Lỗi 503 → toast "Server chưa cấu hình AI"; 429 → toast "hỏi hơi nhanh"; lỗi khác → toast chung; **không lưu lịch sử chat vào DB** (v1)

### 5.4 Cấu trúc context (RAG-lite)

```
Course: <tên khóa> (category: <danh mục>)
<Mô tả khóa — cắt 800 ký tự>
Learning outcomes: <danh sách>
Chapter 1: <tiêu đề> — <mô tả, cắt 300 ký tự>
Chapter 2: ...
Best answers from course discussions:
Discussion: <tiêu đề thảo luận>
Answer: <nội dung, cắt 500 ký tự>
...
```
Toàn bộ chuỗi bị cắt ở `CONTEXT_CHAR_LIMIT = 7000` ký tự trước khi đưa vào system prompt.

### 5.5 API contract — `POST /api/ai/course-assistant`

**Request:**
```json
{
  "courseId": "clx...",
  "question": "Điều kiện để nhận chứng chỉ khóa này là gì?",
  "history": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```
> `history`: tối đa 6 phần tử, mỗi phần tử ≤ 1500 ký tự; `question` ≤ 2000 ký tự.

**Response 200:** `Content-Type: text/plain; charset=utf-8` — **stream text** (không phải JSON).
Header phụ: `X-AI-Provider`, `X-AI-Model`, `Cache-Control: no-cache, no-transform`.

**Mã lỗi:** `400` input sai · `401` chưa đăng nhập · `403` không có quyền truy cập khóa · `404` khóa không tồn tại · `429` rate limit · `502` cả 2 provider fail · `503` chưa cấu hình AI.

### 5.6 System prompt (guardrails chính)

- Chỉ trả lời trong context; không biết thì nói không biết + hướng dẫn Discussions/giảng viên.
- Không bịa nội dung khóa học, deadline, giá, chính sách.
- Match ngôn ngữ câu hỏi (Việt/Anh), trả lời ngắn gọn, plain text, không markdown header.
- Nhắc tên chương khi liên quan.

---

## 6. Danh mục file (inventory)

### 6.1 File tạo mới

| File | Vai trò |
|---|---|
| `lib/ai.ts` | AI Gateway: providers, fallback, retry, JSON mode + Zod repair, streaming, status |
| `app/api/ai/generate-questions/route.ts` | API F1 — sinh câu hỏi MCQ (preview) |
| `app/api/ai/generate-course-content/route.ts` | API F2 — sinh landing package (preview) |
| `app/api/ai/course-assistant/route.ts` | API F3 — Q&A streaming theo khóa |
| `components/ai/ai-question-generator.tsx` | Dialog F1 (dùng chung quiz + final exam) |
| `components/ai/ai-course-content-generator.tsx` | Dialog F2 + apply vào khóa học |
| `components/ai/ai-assistant-widget.tsx` | FAB + chat widget F3 |
| `docs/ai-features/AI_FEATURES.md` | Tài liệu này |

### 6.2 File chỉnh sửa

| File | Thay đổi |
|---|---|
| `lib/rate-limiter.ts` | Thêm preset `ai: 10 req/phút` |
| `app/(dashboard)/.../quiz-question-form.tsx` | Nút ✨ + append câu hỏi vào form |
| `app/(dashboard)/.../final-exam-questions-form.tsx` | Nút ✨ + POST câu hỏi |
| `app/(dashboard)/.../courses/[courseId]/page.tsx` | Nút ✨ ở header (cạnh Publish) |
| `app/(courses)/courses/[courseId]/layout.tsx` | Mount chat widget cho student |
| `locales/en|vi/teacher.json` | Namespace `ai_generator`, `ai_course_content` |
| `locales/en|vi/course.json` | Namespace `ai_assistant` |
| `.env.example` | Biến môi trường AI |
| `README.md` | 3 dòng feature + link tài liệu |

---

## 7. Cấu hình môi trường

| Biến | Bắt buộc | Mặc định | Mô tả |
|---|---|---|---|
| `GEMINI_API_KEY` | Một trong hai | — | Key từ Google AI Studio (aistudio.google.com) |
| `CLINE_API_KEY` | Một trong hai | — | Key từ app.cline.bot → Settings → API Keys |
| `AI_GEMINI_MODEL` | Không | `gemini-2.5-flash` | Đổi model Gemini (vd `gemini-2.5-flash-lite` khi cao điểm) |
| `AI_CLINE_MODEL` | Không | `z-ai/glm-5.3-flash` | Model dự phòng trên Cline API |
| `AI_TIMEOUT_MS` | Không | `30000` | Timeout mỗi attempt (stream tối thiểu 60s) |
| `AI_PROVIDER_RETRIES` | Không | `1` | Số lần retry/provider khi gặp 429/5xx (0–3) |

**Hành vi khi thiếu key:** provider thiếu key bị bỏ qua. Nếu chỉ có `CLINE_API_KEY` → Cline thành primary. Nếu không có key nào → API trả **503** với thông báo cấu hình.

> ⚠️ Nếu chạy **production build** (`next start`), phải `npm run build` lại mỗi khi sửa code. Khi phát triển dùng `npm run dev`.

---

## 8. Benchmark model (đo thực tế 21/10/2026)

Prompt test: sinh 1 câu MCQ tiếng Việt, yêu cầu JSON.

| Model (ID trên Cline API) | Kết quả | Latency | Cost/call | Ghi chú |
|---|---|---|---|---|
| **`z-ai/glm-5.3-flash`** ⭐ | ✅ | **3.2s** | **$0.000045** | Chọn làm default fallback |
| `deepseek/deepseek-v4.1-flash-1017` | ✅ | 4.9s | $0.00075 | Có prefix rác `nk>` đầu output (JSON extractor xử lý được) |
| `google/gemini-2.5-flash` (qua Cline) | ✅ | 4.5s | $0.0015 | Cùng model Gemini nhưng **né được 503** của Google direct |
| `minimax/minimax-m3.1-flash:free` | ❌ HTTP 500 | 9.4s | — | Free nhưng không ổn định tại thời điểm đo |

**Gemini direct (đo cùng thời điểm):** `gemini-2.5-flash` 200/1–1.7s; `gemini-2.5-flash-lite` 200/0.9–1.4s; `gemini-3.8-flash` 503 (quá tải); `gemini-2.0-flash` **đã bị gỡ (404)**.
