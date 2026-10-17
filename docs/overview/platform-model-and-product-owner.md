# Chốt Mô Hình Chuẩn Cho Dự Án LMS

> Repo: `https://github.com/duongtien-dev/LMS.git` (branch: main)
> Ngày chốt: 17/10/2026

---

## 1. Tên chuẩn

**Open Course Marketplace + Cohort-based Learning**

Tiếng Việt: **Sàn khóa học mở kết hợp lớp học có giảng viên**.

## 2. Định nghĩa một câu

Bất kỳ giảng viên nào cũng có thể mở và bán khóa học như Udemy,
nhưng học viên học theo lớp có giảng viên đồng hành
(live, bài tập, quiz, thi, chứng chỉ) như trung tâm.

## 3. Vì sao không gọi thuần một mô hình

- Không phải Udemy 100%: Udemy gốc là self-paced, video thu sẵn.
Dự án này có `LiveSession (Agora)`, `Assignment chấm tay`,
`FinalExam passingScore 70`, `Certificate`, `Announcement`, `Discussion`.
- Không phải Coursera: không có đại học đối tác, không Degree,
không subscription. Certificate chỉ là PDF tự sinh.
- Không phải web Trung tâm: trung tâm chỉ có GV nội bộ, khóa cố định,
học phí theo kỳ. Dự án này có `browse/search/category`,
`Course{price,isPublished}`, `Purchase + Stripe`,
`teacher/analytics/earnings`, `admin duyệt/unpublish + adminComment`.

## 4. Công thức

`Marketplace (Udemy) + Cohort class (Trung tâm) = Open Course Marketplace + Cohort-based Learning`

## 5. Dùng tên này khi nào

- Viết PRD / proposal / báo cáo đồ án: dùng đúng cụm trên.
- Pitch khách hàng trung tâm: nhấn vế sau — có lớp, có GV, có live, có thi, có chứng chỉ.
- Pitch nhà đầu tư sàn khóa học: nhấn vế trước — mở cho mọi GV, có browse, checkout, earnings, kiểm duyệt.
