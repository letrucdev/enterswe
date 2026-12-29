# Library API

Dự án thực hành level Fresher: REST API mượn trả sách, viết theo Spec Driven Development.

## Yêu cầu

JDK 21 trở lên, Maven 3.9 trở lên, Docker.

## Chạy

```bash
docker compose up -d --wait
mvn spring-boot:run
```

API chạy tại http://localhost:8080.

## Kiểm thử

```bash
mvn test      # unit test và web test, không cần database
mvn verify    # thêm integration test, cần docker compose up -d --wait
```

## Tài liệu đặc tả

- `specs/001-library-loans/spec.md`: yêu cầu, quy tắc nghiệp vụ, tiêu chí nghiệm thu
- `specs/001-library-loans/plan.md`: công nghệ và quyết định thiết kế
- `specs/001-library-loans/tasks.md`: danh sách việc theo thứ tự
- `specs/001-library-loans/openapi.yaml`: hợp đồng API
