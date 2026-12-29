const NOT_FOUND = 404;
const BAD_REQUEST = 400;
const CONFLICT = 409;

export const ERROR_CODES = {
  BOOK_NOT_FOUND: { status: NOT_FOUND, detail: 'Book not found' },
  MEMBER_NOT_FOUND: { status: NOT_FOUND, detail: 'Member not found' },
  LOAN_NOT_FOUND: { status: NOT_FOUND, detail: 'Loan not found' },
  VALIDATION_FAILED: { status: BAD_REQUEST, detail: 'The request is not valid' },
  ISBN_EXISTS: { status: CONFLICT, detail: 'ISBN already exists' },
  EMAIL_EXISTS: { status: CONFLICT, detail: 'Email is already registered' },
  COPIES_BELOW_BORROWED: { status: CONFLICT, detail: 'Total copies cannot be fewer than the copies on loan' },
  MEMBER_LOCKED: { status: CONFLICT, detail: 'The member is locked' },
  MEMBER_HAS_OVERDUE: { status: CONFLICT, detail: 'The member has overdue books' },
  LOAN_LIMIT_REACHED: { status: CONFLICT, detail: 'The member has reached the loan limit' },
  BOOK_ALREADY_BORROWED: { status: CONFLICT, detail: 'The member is already borrowing this book' },
  BOOK_UNAVAILABLE: { status: CONFLICT, detail: 'All copies of this book are on loan' },
  LOAN_ALREADY_RETURNED: { status: CONFLICT, detail: 'The loan has already been returned' },
  DATA_CONFLICT: { status: CONFLICT, detail: 'The data has just changed, try again' },
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;
