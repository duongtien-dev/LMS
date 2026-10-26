# Server-side Validation for Chapter Completion - Phase 1 & 2

## Tổng quan
Đã triển khai validation server-side VÀ frontend gating để ngăn người dùng đánh dấu hoàn thành chapter mà không thực sự học.

## Các file đã thay đổi

### Phase 1: Server-side Validation

#### 1. `lib/chapter-completion.ts` (MỚI)
Helper function validate điều kiện hoàn thành chapter:
- **Kiểm tra video**: `VideoAnalytics.completedVideo === true` (video đã xem hết)
- **Kiểm tra quizzes**: Tất cả published quizzes đều có `QuizAttempt`
- **Kiểm tra assignments**: Tất cả verified assignments đều có `AssignmentSubmission`

**Trả về:**
```typescript
{
  eligible: boolean,
  reasons: string[],  // ["VIDEO_NOT_COMPLETED", "QUIZZES_NOT_COMPLETED", "ASSIGNMENTS_NOT_COMPLETED"]
  details: {
    hasVideo: boolean,
    videoCompleted: boolean,
    totalQuizzes: number,
    completedQuizzes: number,
    totalAssignments: number,
    completedAssignments: number
  }
}
```

#### 2. `app/api/courses/[courseId]/chapters/[chapterId]/progress/route.ts`
**Thay đổi:**
- Thêm validation khi `isCompleted === true`
- Nếu không đủ điều kiện → trả về `403` với message tiếng Việt chi tiết
- Nếu đủ điều kiện → cho phép upsert như cũ
- Khi `isCompleted === false` (bỏ đánh dấu) → không validate

**Message lỗi ví dụ:**
- "Bạn cần xem hết video trước khi đánh dấu hoàn thành."
- "Bạn cần hoàn thành tất cả bài kiểm tra (1/3)."
- "Bạn cần nộp tất cả bài tập (0/2)."

#### 3. `app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/chapter-video-player.tsx`
**Thay đổi:**
- **Bỏ auto-complete ở 5%** (dòng 67-76 cũ)
- **Thêm `trackVideoCompletion()`**: Gọi `track-video` API để set `VideoAnalytics.completedVideo = true` TRƯỚC khi gọi progress API
- **Tăng embed fallback từ 5 giây → 30 giây** (cho YouTube/Vimeo/Dailymotion)
- **Kết nối với CompletionCriteriaContext**: Cập nhật video progress real-time

**Flow mới:**
1. Video phát → `onProgress` fires → `setVideoProgress()` cập nhật context → Checklist UI update
2. Video phát hết → `onEnded` fires → `trackVideoCompletion(true)` → `VideoAnalytics.completedVideo = true`
3. `setVideoCompleted(true)` cập nhật context → Button enable
4. Sau đó gọi progress API → Server validate → Nếu pass → mark complete

#### 4. `app/api/courses/[courseId]/chapters/[chapterId]/track-video/route.ts`
**Thay đổi:**
- Fix edge case: cho phép **free courses** và **instructor** truy cập (không cần Purchase record)

---

### Phase 2: Frontend Gating

#### 5. `components/learning/completion-criteria-context.tsx` (MỚI)
React Context theo dõi trạng thái học tập real-time:
- `videoProgress`: % video đã xem (0-100)
- `videoCompleted`: video đã xem hết chưa
- `completedQuizzes`: số quiz đã làm
- `completedAssignments`: số assignment đã nộp
- `isEligibleToComplete`: computed - đủ điều kiện chưa

**Cung cấp hooks:**
- `useCompletionCriteria()` - truy cập state và actions
- `setVideoProgress(progress)` - cập nhật % video
- `setVideoCompleted(completed)` - đánh dấu video hoàn thành
- `refresh()` - force re-compute

#### 6. `components/learning/completion-checklist.tsx` (MỚI)
UI component hiển thị checklist yêu cầu hoàn thành:
- ✅/☐ Xem video bài giảng (kèm progress bar %)
- ✅/☐ Hoàn thành bài trắc nghiệm (kèm số lượng)
- ✅/☐ nộp bài tập (kèm số lượng)
- Progress bar tổng thể
- Tự động ẩn khi chapter không có yêu cầu nào (text-only)

#### 7. `app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/course-progress-button.tsx`
**Thay đổi:**
- Import `useCompletionCriteria` hook
- **Disable button** khi `!state.isEligibleToComplete` (đang mark complete)
- Hiển thị hint text: "Hoàn thành các yêu cầu bên dưới để mở khóa nút này"
- Khi bỏ đánh dấu (`isCompleted === true`) → luôn cho phép

#### 8. `app/(courses)/courses/[courseId]/chapters/[chapterId]/page.tsx`
**Thay đổi:**
- Import `CompletionCriteriaProvider` và `CompletionChecklist`
- Tính toán initial data: `totalQuizzes`, `completedQuizzes`, `totalAssignments`, `completedAssignments`, `initialVideoCompleted`
- Wrap toàn bộ page trong `CompletionCriteriaProvider`
- Thêm `CompletionChecklist` component gần `CourseProgressButton`

#### 9. `locales/vi/course.json` & `locales/en/course.json`
**Thêm translation keys:**
- `chapter.complete_requirements_hint`: "Hoàn thành các yêu cầu bên dưới để mở khóa nút này"
- `chapter.completion.watch_video`: "Xem video bài giảng"
- `chapter.completion.complete_quizzes`: "Hoàn thành bài trắc nghiệm"
- `chapter.completion.submit_assignments`: "Nộp bài tập"
- `chapter.completion.all_complete`: "Tất cả yêu cầu đã hoàn thành!"
- `chapter.completion.requirements`: "Yêu cầu hoàn thành"

## Logic validation

### Điều kiện để mark complete:
1. **Chapter có video**: `VideoAnalytics.completedVideo === true`
   - Direct videos: `onEnded` event fires khi video kết thúc
   - Embed videos (YouTube/Vimeo): Fallback 30 giây (vẫn có thể bypass nhưng tốt hơn 5 giây)
   
2. **Chapter có quizzes**: Tất cả published quizzes đều có `QuizAttempt` record
   - User phải làm quiz (không cần pass, chỉ cần attempt)
   
3. **Chapter có assignments**: Tất cả verified assignments đều có `AssignmentSubmission` record
   - User phải nộp assignment (không cần được grade, chỉ cần submit)

### Special cases:
- **Chapter không có video, quiz, assignment** → Cho phép mark complete (text-only chapter)
- **User bỏ đánh dấu** (`isCompleted: false`) → Không validate, cho phép luôn
- **Chapter đã hoàn thành** → Vẫn có thể bỏ đánh dấu (toggle)

## Tác động

### ✅ Tích cực:
- **Frontend**: Button bị disable khi chưa đủ điều kiện → user không thể click nhầm
- **Checklist UI**: User thấy rõ cần làm gì (xem video, làm quiz, nộp bài)
- **Real-time feedback**: Progress bar cập nhật khi đang xem video
- **Backend**: Server-side validation chặn mọi nỗ lực bypass từ frontend
- Certificate chỉ được cấp khi thực sự hoàn thành đủ điều kiện
- Dữ liệu `VideoAnalytics` được cập nhật chính xác hơn

### ⚠️ Lưu ý:
- **Embed videos (YouTube/Vimeo)**: Fallback 30 giây vẫn có thể bypass (user mở trang và đợi)
  - Giải pháp tạm thời: Chấp nhận được
  - Tương lai: Tích hợp YouTube/Vimeo API để track progress chính xác
  
- **Auto-complete 5% đã bị loại bỏ**: User phải xem hết video hoặc đợi 30 giây (cho embed)
  - Đây là hành vi mong muốn để đảm bảo user thực sự học

- **Quiz skip**: User vẫn có thể skip quiz trong `video-player.tsx` (dòng 213-223)
  - Nhưng validation sẽ reject nếu chưa làm quiz
  - Tương lai: Có thể bỏ nút "Skip Quiz" hoặc thêm option `isRequired` cho quiz

## Testing

### Test cases:
1. ✅ Chapter có video → User xem hết video → Button enable → Click → OK
2. ✅ Chapter có video → User chưa xem → Button disabled → Không click được
3. ✅ Chapter có quiz → User đã làm quiz → Button enable
4. ✅ Chapter có quiz → User chưa làm quiz → Button disabled + checklist hiển thị
5. ✅ Chapter có assignment → User đã nộp → Button enable
6. ✅ Chapter có assignment → User chưa nộp → Button disabled
7. ✅ Chapter không có video/quiz/assignment → Button enable (text-only)
8. ✅ User bỏ đánh dấu → OK (không validate, luôn cho phép)
9. ✅ Video đang xem → Checklist cập nhật progress real-time
10. ✅ Free courses → track-video API hoạt động bình thường

## Tương lai (Phase 3+)

1. **Embed video tracking**: Tích hợp YouTube/Vimeo API để track progress chính xác
2. **Quiz skip**: Loại bỏ nút "Skip Quiz" hoặc thêm `isRequired` field
3. **Configurable thresholds**: Cho phép teacher config % video cần xem, min quiz score, etc.
4. **Certificate validation**: Kiểm tra thêm quiz scores, assignment verification status

## Database impact

**Không có migration nào cần thiết** - sử dụng các model đã có:
- `VideoAnalytics` (đã có `completedVideo` field)
- `QuizAttempt` (đã có)
- `AssignmentSubmission` (đã có)
- `UserProgress` (đã có)

## Rollback

Nếu cần rollback, chỉ cần:
1. Xóa validation logic trong `progress/route.ts` (dòng 23-56)
2. Khôi phục auto-complete 5% trong `chapter-video-player.tsx`
3. Xóa file `lib/chapter-completion.ts`

Không ảnh hưởng đến database hoặc các feature khác.