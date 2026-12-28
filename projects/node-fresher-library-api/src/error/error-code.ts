const NOT_FOUND = 404;
const BAD_REQUEST = 400;
const CONFLICT = 409;

export const ERROR_CODES = {
  BOOK_NOT_FOUND: { status: NOT_FOUND, detail: 'Không tìm thấy sách' },
  MEMBER_NOT_FOUND: { status: NOT_FOUND, detail: 'Không tìm thấy bạn đọc' },
  LOAN_NOT_FOUND: { status: NOT_FOUND, detail: 'Không tìm thấy phiếu mượn' },
  VALIDATION_FAILED: { status: BAD_REQUEST, detail: 'Dữ liệu gửi lên không hợp lệ' },
  ISBN_EXISTS: { status: CONFLICT, detail: 'ISBN đã tồn tại' },
  EMAIL_EXISTS: { status: CONFLICT, detail: 'Email đã được đăng ký' },
  COPIES_BELOW_BORROWED: { status: CONFLICT, detail: 'Tổng số bản không được nhỏ hơn số bản đang cho mượn' },
  MEMBER_LOCKED: { status: CONFLICT, detail: 'Bạn đọc đang bị khóa' },
  MEMBER_HAS_OVERDUE: { status: CONFLICT, detail: 'Bạn đọc còn sách quá hạn chưa trả' },
  LOAN_LIMIT_REACHED: { status: CONFLICT, detail: 'Bạn đọc đã mượn đủ số sách cho phép' },
  BOOK_ALREADY_BORROWED: { status: CONFLICT, detail: 'Bạn đọc đang mượn cuốn sách này' },
  BOOK_UNAVAILABLE: { status: CONFLICT, detail: 'Sách đã được mượn hết' },
  LOAN_ALREADY_RETURNED: { status: CONFLICT, detail: 'Phiếu mượn đã được trả' },
  DATA_CONFLICT: { status: CONFLICT, detail: 'Dữ liệu vừa bị thay đổi, hãy thử lại' },
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;
