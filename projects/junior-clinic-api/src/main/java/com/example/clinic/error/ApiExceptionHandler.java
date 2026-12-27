package com.example.clinic.error;

import java.util.Map;
import java.util.TreeMap;
import org.postgresql.util.PSQLException;
import org.postgresql.util.ServerErrorMessage;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    // #region constraints
    /** Two parallel requests can both pass the check in a service. The constraint then names the rule. */
    private static final Map<String, ErrorCode> CODE_BY_CONSTRAINT = Map.of(
            "uq_account_email", ErrorCode.EMAIL_EXISTS,
            "ex_time_slot_overlap", ErrorCode.SLOT_OVERLAP,
            "uq_appointment_active_slot", ErrorCode.SLOT_TAKEN);

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<ProblemDetail> handleConstraint(DataIntegrityViolationException ex) {
        String constraint = constraintName(ex);
        ErrorCode code = CODE_BY_CONSTRAINT.getOrDefault(constraint, ErrorCode.DATA_CONFLICT);
        if (code == ErrorCode.DATA_CONFLICT) {
            logger.warn("Unmapped constraint violated: " + constraint);
        }
        return respond(code);
    }

    /** Asks the driver, because Hibernate does not know the name of an exclusion constraint. */
    private static String constraintName(DataIntegrityViolationException ex) {
        if (ex.getMostSpecificCause() instanceof PSQLException cause) {
            ServerErrorMessage message = cause.getServerErrorMessage();
            if (message != null && message.getConstraint() != null) {
                return message.getConstraint();
            }
        }
        return "unknown";
    }
    // #endregion constraints

    @ExceptionHandler(BusinessException.class)
    ResponseEntity<ProblemDetail> handleBusiness(BusinessException ex) {
        return respond(ex.code());
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    ResponseEntity<ProblemDetail> handleStaleVersion() {
        return respond(ErrorCode.DATA_CONFLICT);
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        Map<String, String> errors = new TreeMap<>();
        ex.getBindingResult()
                .getFieldErrors()
                .forEach(error -> errors.putIfAbsent(error.getField(), error.getDefaultMessage()));

        ProblemDetail problem = problem(ErrorCode.VALIDATION_FAILED);
        problem.setProperty("errors", errors);
        return handleExceptionInternal(ex, problem, headers, status, request);
    }

    private static ResponseEntity<ProblemDetail> respond(ErrorCode code) {
        return ResponseEntity.of(problem(code)).build();
    }

    private static ProblemDetail problem(ErrorCode code) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(code.status(), code.detail());
        problem.setProperty("code", code.name());
        return problem;
    }
}
