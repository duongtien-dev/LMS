// One-off: merge moderation + payout i18n keys into teacher.json (vi & en)
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");

function update(locale, patch) {
  const filePath = path.join(ROOT, "locales", locale, "teacher.json");
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  for (const [section, keys] of Object.entries(patch)) {
    if (!data[section]) data[section] = {};
    Object.assign(data[section], keys);
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log("updated: " + filePath);
}

const vi = {
  course_setup: {
    actions_submit_review: "Gửi duyệt",
    actions_withdraw_review: "Hủy yêu cầu duyệt",
    actions_resubmit_review: "Gửi duyệt lại",
    review_submitted: "Đã gửi khóa học chờ quản trị viên duyệt",
    review_withdrawn: "Đã hủy yêu cầu duyệt",
    pending_review_banner:
      "Khóa học này đang chờ quản trị viên duyệt. Học viên sẽ không thấy khóa học cho đến khi được duyệt.",
    rejected_banner:
      "Khóa học này bị từ chối: {comment}. Vui lòng chỉnh sửa và gửi duyệt lại.",
    rejected_banner_no_comment:
      "Khóa học này bị từ chối. Vui lòng chỉnh sửa và gửi duyệt lại.",
  },
  analytics_earnings: {
    available_balance: "Số dư khả dụng",
    total_earned: "Tổng thu nhập",
    total_paid_out: "Đã chi trả",
    revenue_share_note:
      "Thù lao giảng viên = doanh thu bán khóa học sau khi trừ phí nền tảng.",
    request_payout: "Yêu cầu rút tiền",
    payout_history: "Lịch sử rút tiền",
    payout_dialog_title: "Yêu cầu rút tiền",
    payout_dialog_desc:
      "Số tiền sẽ được nền tảng xử lý và chuyển khoản theo thông tin bên dưới.",
    payout_amount: "Số tiền rút",
    bank_name: "Ngân hàng",
    account_number: "Số tài khoản",
    account_holder: "Chủ tài khoản",
    payout_note: "Ghi chú",
    submit_payout: "Gửi yêu cầu",
    payout_requested: "Đã gửi yêu cầu rút tiền",
    payout_request_failed: "Gửi yêu cầu rút tiền thất bại",
    payout_amount_invalid: "Số tiền rút không hợp lệ",
    col_amount: "Số tiền",
    col_status: "Trạng thái",
    col_requested_at: "Ngày yêu cầu",
    col_processed_at: "Ngày xử lý",
    col_note: "Ghi chú",
    status_pending: "Chờ xử lý",
    status_approved: "Đã duyệt",
    status_rejected: "Bị từ chối",
    status_paid: "Đã chi trả",
    no_payouts: "Chưa có yêu cầu rút tiền nào",
    no_balance: "Bạn chưa có thu nhập khả dụng",
    refresh: "Làm mới",
  },
};

const en = {
  course_setup: {
    actions_submit_review: "Submit for review",
    actions_withdraw_review: "Withdraw review request",
    actions_resubmit_review: "Resubmit for review",
    review_submitted: "Course submitted for admin review",
    review_withdrawn: "Review request withdrawn",
    pending_review_banner:
      "This course is awaiting admin review. Students will not see it until it is approved.",
    rejected_banner:
      "This course was rejected: {comment}. Please edit and resubmit for review.",
    rejected_banner_no_comment:
      "This course was rejected. Please edit and resubmit for review.",
  },
  analytics_earnings: {
    available_balance: "Available balance",
    total_earned: "Total earned",
    total_paid_out: "Total paid out",
    revenue_share_note:
      "Teacher earnings = course sales revenue after the platform fee.",
    request_payout: "Request payout",
    payout_history: "Payout history",
    payout_dialog_title: "Request payout",
    payout_dialog_desc:
      "The platform will process your request and transfer the money using the bank details below.",
    payout_amount: "Payout amount",
    bank_name: "Bank name",
    account_number: "Account number",
    account_holder: "Account holder",
    payout_note: "Note",
    submit_payout: "Submit request",
    payout_requested: "Payout request submitted",
    payout_request_failed: "Failed to submit payout request",
    payout_amount_invalid: "Invalid payout amount",
    col_amount: "Amount",
    col_status: "Status",
    col_requested_at: "Requested at",
    col_processed_at: "Processed at",
    col_note: "Note",
    status_pending: "Pending",
    status_approved: "Approved",
    status_rejected: "Rejected",
    status_paid: "Paid",
    no_payouts: "No payout requests yet",
    no_balance: "You have no available balance",
    refresh: "Refresh",
  },
};

update("vi", vi);
update("en", en);
console.log("teacher locales updated");