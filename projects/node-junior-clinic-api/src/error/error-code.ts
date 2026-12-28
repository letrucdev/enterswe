export const ERROR_CODES = {
  VALIDATION_FAILED: { status: 400, detail: 'Dữ liệu gửi lên không hợp lệ' },
  SLOT_TIME_INVALID: { status: 400, detail: 'Khung giờ không nằm trong giờ làm việc hoặc sai độ dài' },
  BAD_CREDENTIALS: { status: 401, detail: 'Email hoặc mật khẩu không đúng' },
  REFRESH_TOKEN_INVALID: { status: 401, detail: 'Phiên đăng nhập không còn hiệu lực' },
  SLOT_NOT_FOUND: { status: 404, detail: 'Không tìm thấy khung giờ' },
  APPOINTMENT_NOT_FOUND: { status: 404, detail: 'Không tìm thấy lịch khám' },
  EMAIL_EXISTS: { status: 409, detail: 'Email đã được đăng ký' },
  SLOT_OVERLAP: { status: 409, detail: 'Khung giờ chồng lên một khung giờ đã có' },
  SLOT_IN_USE: { status: 409, detail: 'Khung giờ đã có người đặt nên không xóa được' },
  SLOT_STARTED: { status: 409, detail: 'Khung giờ đã bắt đầu' },
  SLOT_TAKEN: { status: 409, detail: 'Khung giờ đã có người đặt' },
  APPOINTMENT_CLOSED: { status: 409, detail: 'Lịch khám đã hủy hoặc đã khám xong' },
  APPOINTMENT_NOT_STARTED: { status: 409, detail: 'Chưa tới giờ khám' },
  CANCEL_TOO_LATE: { status: 409, detail: 'Đã quá hạn tự hủy lịch, hãy liên hệ lễ tân' },
  DATA_CONFLICT: { status: 409, detail: 'Dữ liệu vừa bị thay đổi, hãy thử lại' },
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;
