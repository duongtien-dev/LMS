# Video Player Completion Tracking Feature

## 📋 Tổng quan

Feature giám sát và xác thực việc hoàn thành video trong khóa học, đảm bảo học viên thực sự xem video trước khi được đánh dấu hoàn thành chương và nhận chứng chỉ.

---

## 🎯 Vấn đề

### Trước khi implement:

1. **Auto-complete quá dễ dàng**

   - Video tự động đánh dấu hoàn thành khi xem 5% thời lượng
   - Học viên có thể skip video và vẫn hoàn thành chương
2. **Không có validation server-side**

   - API `/progress` chấp nhận mọi request mark complete
   - Không kiểm tra xem học viên có thực sự xem video không
3. **Certificate có thể nhận mà không học**

   - Chỉ cần click "Đánh dấu hoàn thành" cho tất cả chương
   - Không cần xem video, làm quiz, hay nộp assignment
4. **Free courses không track được video**

   - API `/track-video` yêu cầu purchase record
   - Free courses không có purchase → không track được

---

## ✅ Giải pháp

### Phase 1: Server-side Validation

#### 1.1 Validation Logic (`lib/chapter-completion.ts`)

Tạo module validation kiểm tra 3 điều kiện:

```typescript

#### 1.2 API Protection (`progress/route.ts`)

```typescript
// Trước khi cho phép mark complete
if (isCompleted) {
  const check = await validateChapterCompletion(userId, chapterId);

  if (!check.eligible) {
    return new NextResponse(
      JSON.stringify({
        message: "Chưa hoàn thành điều kiện",
        details: check.details
      }),
      { status: 403 }
    );
  }
}
```

#### 1.3 Video Player Update (`chapter-video-player.tsx`)

**Thay đổi:**

- ❌ Bỏ auto-complete ở 5%
- ✅ Gọi `/track-video` API khi video kết thúc
- ✅ Tăng embed fallback từ 5s → 30s
- ✅ Kết nối với CompletionCriteriaContext

**Flow mới:**

```
Video phát hết
  ↓
onEnded() fires
  ↓
trackVideoCompletion(true) → VideoAnalytics.completedVideo = true
  ↓
setVideoCompleted(true) → Context update
  ↓
PUT /progress → Server validate → Mark complete
```

---

### Phase 2: Frontend Gating

#### 2.1 Completion Criteria Context

React Context theo dõi real-time:

```typescript
interface CompletionCriteriaState {
  hasVideo: boolean;
  videoCompleted: boolean;
  videoProgress: number; // 0-100
  totalQuizzes: number;
  completedQuizzes: number;
  totalAssignments: number;
  completedAssignments: number;
  isEligibleToComplete: boolean;
}
```

**Provider wrap toàn bộ chapter page:**

```typescript
<CompletionCriteriaProvider
  hasVideo={!!chapter.videoUrl}
  initialVideoCompleted={initialVideoCompleted}
  totalQuizzes={quizzes.length}
  completedQuizzes={completedQuizzes}
  totalAssignments={assignments.length}
  completedAssignments={completedAssignments}
>
  {/* Chapter content */}
</CompletionCriteriaProvider>
```

#### 2.2 Completion Checklist UI

Hiển thị yêu cầu hoàn thành:

```
┌─────────────────────────────────────┐
│ 🔒 Yêu cầu hoàn thành              │
│ ═══════════════════════════════════ │
│ ✅ Xem video bài giảng         100% │
│ ☐  Hoàn thành bài trắc nghiệm  0/2 │
│ ☐  Nộp bài tập                 0/1 │
└─────────────────────────────────────┘
```

---

## 🏗️ Kiến trúc hệ thống

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND                              │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Video Player                                           │
│    ├─ onProgress() → setVideoProgress() → Context      │
│    └─ onEnded() → trackVideoCompletion() → API         │
│                                                          │
│  Completion Criteria Context                            │
│    ├─ videoProgress: 75%                                │
│    ├─ videoCompleted: false                             │
│    ├─ completedQuizzes: 1/2                             │
│    └─ isEligibleToComplete: false                       │
│                                                          │
│  Completion Checklist                                   │
│    └─ Hiển thị yêu cầu + progress                       │
│                                                          │
│  Course Progress Button                                 │
│    └─ Disabled nếu !isEligibleToComplete                │
│                                                          │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ↓
┌─────────────────────────────────────────────────────────┐
│                    BACKEND                               │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  POST /track-video                                      │
│    ├─ Validate access (free/purchased/instructor)       │
│    └─ Update VideoAnalytics.completedVideo              │
│                                                          │
│  PUT /progress                                          │
│    ├─ validateChapterCompletion()                       │
│    │   ├─ Check VideoAnalytics.completedVideo           │
│    │   ├─ Check QuizAttempt count                       │
│    │   └─ Check AssignmentSubmission count              │
│    │                                                     │
│    ├─ If eligible → Upsert UserProgress                 │
│    └─ If not → Return 403 + error message               │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

---

## 🔒 Security & Validation

### Server-side Validation Layers:

1. **Authentication**

   - User phải đăng nhập
   - User phải có access vào course (free/purchased/instructor)
2. **Video Completion**

   - `VideoAnalytics.completedVideo` chỉ set khi video phát hết
   - Không thể fake từ frontend (server-side check)
3. **Quiz Completion**

   - Kiểm tra `QuizAttempt` records trong database
   - Mỗi quiz chỉ count 1 lần (unique constraint)
4. **Assignment Completion**

   - Kiểm tra `AssignmentSubmission` records
   - Submission phải tồn tại (không cần graded)

### Edge Cases Handled:

| Case                          | Handling                                     |
| ----------------------------- | -------------------------------------------- |
| Chapter không có video      | Bỏ qua video check                          |
| Chapter không có quiz       | Bỏ qua quiz check                           |
| Chapter không có assignment | Bỏ qua assignment check                     |
| Text-only chapter             | Cho phép mark complete ngay                 |
| Free courses                  | Cho phép track video (không cần purchase) |
| Instructor                    | Cho phép track video (owner check)          |
| User bỏ đánh dấu          | Không validate, cho phép luôn             |

---

## 🧪 Testing Guide

### Test Cases:

#### 1. Video Completion

```
✅ Chapter có video
   → User xem hết video
   → Button enable
   → Click "Đánh dấu hoàn thành"
   → Success

❌ Chapter có video
   → User chưa xem (hoặc xem dở)
   → Button disabled
   → Hiển thị checklist: "☐ Xem video bài giảng"
```

#### 2. Quiz Completion

```
✅ Chapter có 2 quizzes
   → User làm cả 2 quizzes
   → Checklist: "✅ Hoàn thành bài trắc nghiệm 2/2"
   → Button enable

❌ Chapter có 2 quizzes
   → User mới làm 1 quiz
   → Checklist: "☐ Hoàn thành bài trắc nghiệm 1/2"
   → Button disabled
```

#### 3. Assignment Completion

```
✅ Chapter có 1 assignment
   → User submit assignment
   → Checklist: "✅ Nộp bài tập 1/1"
   → Button enable

❌ Chapter có 1 assignment
   → User chưa submit
   → Checklist: "☐ Nộp bài tập 0/1"
   → Button disabled
```

---

## 📁 Files Modified

### New Files (4):

- `lib/chapter-completion.ts` - Validation logic
- `components/learning/completion-criteria-context.tsx` - React Context
- `components/learning/completion-checklist.tsx` - UI Component
- `docs/video-player-completion-tracking.md` - This document

### Modified Files (7):

- `app/(courses)/courses/[courseId]/chapters/[chapterId]/page.tsx`
- `app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/chapter-video-player.tsx`
- `app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/course-progress-button.tsx`
- `app/api/courses/[courseId]/chapters/[chapterId]/progress/route.ts`
- `app/api/courses/[courseId]/chapters/[chapterId]/track-video/route.ts`
- `locales/vi/course.json`
- `locales/en/course.json`

---

## 🌐 Internationalization

### Translation Keys:

**Vietnamese:**

```json
{
  "learning_streak": {
    "title": "Chuỗi học tập",
    "days": "ngày",
    "current_streak": "Chuỗi học liên tục",
    "last_7_days": "7 ngày qua",
    "active": "Hoạt động",
    "inactive": "Không hoạt động",
    "total_time": "Tổng thời gian",
    "active_days": "Ngày hoạt động",
    "streak_record": "Kỷ lục chuỗi",
    "day_labels": ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]
  }
}
```

**English:**

```json
{
  "learning_streak": {
    "title": "Learning Streak",
    "days": "days",
    "current_streak": "Continuous learning streak",
    "last_7_days": "Last 7 days",
    "active": "Active",
    "inactive": "Inactive",
    "total_time": "Total time",
    "active_days": "Active days",
    "streak_record": "Streak record",
    "day_labels": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  }
}
```

---

## 🚀 Future Enhancements

### Phase 3+:

1. **Embed Video Tracking**

   - Tích hợp YouTube/Vimeo API để track progress chính xác
   - Hiện tại: 30s fallback (có thể bypass)
   - Tương lai: Track chính xác % đã xem
2. **Quiz Skip Prevention**

   - Thêm option `isRequired` cho quiz
   - Nếu `isRequired: true` → không cho phép skip
3. **Configurable Thresholds**

   - Cho phép teacher config:
     - % video cần xem (mặc định 100%)
     - Min quiz score để pass
     - Assignment phải được graded (không chỉ submitted)
4. **Advanced Analytics**

   - Track xem lại video (replay count)
   - Track thời gian xem trung bình
   - Detect gian lận (seek, speed up)
5. **Certificate Validation**

   - Kiểm tra quiz scores khi cấp certificate
   - Kiểm tra assignment verification status
   - Thêm watermark/verification code

---

## 📚 References

- [Next-intl Documentation](https://next-intl-docs.vercel.app/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [React Context API](https://react.dev/reference/react/createContext)
- [Mux Video Player](https://docs.mux.com/guides/video/playback)

---

## 👥 Authors

- **Implementation**: AI Assistant
- **Review**: Development Team
- **Date**: 2026

---

## 📝 Changelog

### v1.0.0 (2026)

- ✅ Phase 1: Server-side validation
- ✅ Phase 2: Frontend gating
- ✅ Free courses support
- ✅ Internationalization (VI/EN)
- ✅ Completion checklist UI

### v0.1.0 (Before)

- ❌ Auto-complete at 5%
- ❌ No server validation
- ❌ Certificate without learning

#### 4. Text-only Chapter

```
✅ Chapter không có video/quiz/assignment
   → Button enable ngay
   → Checklist không hiển thị
   → User có thể mark complete
```

#### 5. Free Courses

```
✅ Free course với video
   → User xem video
   → POST /track-video success (không cần purchase)
   → VideoAnalytics.completedVideo = true
   → Có thể hoàn thành chapter
```

#### 6. Certificate Auto-generation

```
✅ User hoàn thành tất cả chapters
   → PUT /progress cho chapter cuối
   → Server check: tất cả chapters completed?
   → Auto-generate Certificate
   → User nhận certificate
```

## 📊 Data Flow

### Video Completion Flow:

```
1. User xem video
   ↓
2. Video phát đến hết
   ↓
3. onEnded() event fires
   ↓
4. POST /track-video { completed: true }
   ↓
5. Database: VideoAnalytics.completedVideo = true
   ↓
6. setVideoCompleted(true) → Context update
   ↓
7. Checklist: ✅ Video completed
   ↓
8. Button: Enabled (nếu đủ điều kiện khác)
```

### Chapter Completion Flow:

```
1. User click "Đánh dấu hoàn thành"
   ↓
2. PUT /progress { isCompleted: true }
   ↓
3. Server: validateChapterCompletion()
   │
   ├─ Check 1: VideoAnalytics.completedVideo === true?
   ├─ Check 2: QuizAttempt count === totalQuizzes?
   └─ Check 3: AssignmentSubmission count === totalAssignments?
   ↓
4. If all checks pass:
   │
   ├─ Upsert UserProgress { isCompleted: true }
   ├─ Check nếu tất cả chapters completed
   └─ Auto-generate Certificate nếu đủ điều kiện
   ↓
5. Return success → Frontend refresh
```

**Features:**

- Progress bar tổng thể
- Real-time update khi xem video
- Tự động ẩn khi chapter không có yêu cầu

#### 2.3 Button Disable Logic

```typescript
const isDisabled = isLoading || (!isCompleted && !state.isEligibleToComplete);

<Button disabled={isDisabled}>
  {isCompleted ? "Bỏ hoàn thành" : "Đánh dấu hoàn thành"}
</Button>

{!isCompleted && !state.isEligibleToComplete && (
  <p className="text-xs text-muted-foreground">
    🔒 Hoàn thành các yêu cầu bên dưới để mở khóa nút này
  </p>
)}
```

#### 1.4 Free Courses Support (`track-video/route.ts`)

```typescript
// Kiểm tra access
const course = await db.course.findUnique({
  where: { id: courseId },
  select: { isFree: true, userId: true }
});

// Cho phép nếu: free course, instructor, hoặc đã mua
if (!course.isFree && !isInstructor && !purchase) {
  return 403;
}
```

interface CompletionCheckResult {
  eligible: boolean;
  reasons: string[];
  details: {
    hasVideo: boolean;
    videoCompleted: boolean;
    totalQuizzes: number;
    completedQuizzes: number;
    totalAssignments: number;
    completedAssignments: number;
  };
}

```

**Điều kiện hoàn thành:**
- ✅ **Video**: `VideoAnalytics.completedVideo === true`
- ✅ **Quizzes**: Tất cả quizzes đã được attempt
- ✅ **Assignments**: Tất cả assignments đã được submit
```
