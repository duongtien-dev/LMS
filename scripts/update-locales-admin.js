// One-off: merge moderation + payout i18n keys into admin.json (vi & en)
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");

function update(locale, patch) {
  const filePath = path.join(ROOT, "locales", locale, "admin.json");
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  for (const [section, keys] of Object.entries(patch)) {
    if (!data[section]) data[section] = {};
    Object.assign(data[section], keys);
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log("updated: " + filePath);
}

const vi = {
  sidebar: { payouts: "Chi trả" },
  courses_page: {
    col_review_status: "Trạng thái duyệt",
    filter_all: "Tất cả",
    filter_pending: "Chờ duyệt",
    filter_approved: "Đã duyệt",
    filter_rejected: "Bị từ chối",
    status_draft: "Bản nháp",
    status_pending: "Chờ duyệt",
    status_approved: "Đã duyệt",
    status_rejected: "Bị từ chối",
    status_unpublished: "Đã gỡ",
    no_courses: "Không có khóa học nào",
  },
  course_actions: {
    approve: "Duyệt",
    reject: "Từ chối",
    approved_toast: "Đã duyệt và xuất bản khóa học",
    rejected_toast: "Đã từ chối khóa học",
    status_rejected: "Đã từ chối",
    reject_dialog_title: "Từ chối khóa học & gửi phản hồi",
    reject_dialog_desc:
      "Khóa học sẽ không được xuất bản cho đến khi giảng viên chỉnh sửa và gửi duyệt lại. Hãy thêm lý do cho giảng viên.",
    confirm_reject: "Xác nhận từ chối",
  },
  payouts_page: {
    title: "Yêu cầu rút tiền của giảng viên",
    desc: "Duyệt và đánh dấu các khoản chi trả cho giảng viên (doanh thu sau khi trừ phí nền tảng).",
    col_teacher: "Giảng viên",
    col_amount: "Số tiền",
    col_status: "Trạng thái",
    col_requested_at: "Ngày yêu cầu",
    col_processed_at: "Ngày xử lý",
    col_bank: "Tài khoản ngân hàng",
    col_note: "Ghi chú",
    col_actions: "Hành động",
    approve: "Duyệt",
    mark_paid: "Đánh dấu đã trả",
    reject: "Từ chối",
    approve_toast: "Đã duyệt yêu cầu rút tiền",
    paid_toast: "Đã đánh dấu đã chi trả",
    reject_toast: "Đã từ chối yêu cầu rút tiền",
    process_failed: "Xử lý yêu cầu thất bại",
    reject_dialog_title: "Từ chối yêu cầu rút tiền",
    reject_dialog_desc: "Thêm lý do từ chối cho giảng viên.",
    note_placeholder: "Ghi chú cho giảng viên (tùy chọn)...",
    cancel: "Hủy",
    confirm_reject: "Xác nhận từ chối",
    filter_all: "Tất cả",
    filter_pending: "Chờ xử lý",
    filter_approved: "Đã duyệt",
    filter_paid: "Đã chi trả",
    filter_rejected: "Bị từ chối",
    status_pending: "Chờ xử lý",
    status_approved: "Đã duyệt",
    status_rejected: "Bị từ chối",
    status_paid: "Đã chi trả",
    no_payouts: "Không có yêu cầu rút tiền nào",
  },
};

const en = {
  sidebar: { payouts: "Payouts" },
  courses_page: {
    col_review_status: "Review status",
    filter_all: "All",
    filter_pending: "Pending review",
    filter_approved: "Approved",
    filter_rejected: "Rejected",
    status_draft: "Draft",
    status_pending: "Pending review",
    status_approved: "Approved",
    status_rejected: "Rejected",
    status_unpublished: "Unpublished",
    no_courses: "No courses found",
  },
  course_actions: {
    approve: "Approve",
    reject: "Reject",
    approved_toast: "Course approved and published",
    rejected_toast: "Course rejected",
    status_rejected: "Rejected",
    reject_dialog_title: "Reject course & send feedback",
    reject_dialog_desc:
      "The course will stay hidden until the teacher edits and resubmits it. Add a reason for the teacher.",
    confirm_reject: "Confirm reject",
  },
  payouts_page: {
    title: "Teacher payout requests",
    desc: "Review and process teacher payouts (revenue after the platform fee).",
    col_teacher: "Teacher",
    col_amount: "Amount",
    col_status: "Status",
    col_requested_at: "Requested at",
    col_processed_at: "Processed at",
    col_bank: "Bank account",
    col_note: "Note",
    col_actions: "Actions",
    approve: "Approve",
    mark_paid: "Mark as paid",
    reject: "Reject",
    approve_toast: "Payout request approved",
    paid_toast: "Payout marked as paid",
    reject_toast: "Payout request rejected",
    process_failed: "Failed to process request",
    reject_dialog_title: "Reject payout request",
    reject_dialog_desc: "Add a rejection reason for the teacher.",
    note_placeholder: "Note for the teacher (optional)...",
    cancel: "Cancel",
    confirm_reject: "Confirm reject",
    filter_all: "All",
    filter_pending: "Pending",
    filter_approved: "Approved",
    filter_paid: "Paid",
    filter_rejected: "Rejected",
    status_pending: "Pending",
    status_approved: "Approved",
    status_rejected: "Rejected",
    status_paid: "Paid",
    no_payouts: "No payout requests",
  },
};

update("vi", vi);
update("en", en);
console.log("admin locales updated");