# Dev IdP

Nhà cung cấp danh tính nhỏ cho level Middle và Senior, viết bằng Spring Authorization Server. Chỉ dùng khi phát triển: người dùng nằm trong bộ nhớ, mật khẩu trùng tên, khóa ký đổi mỗi lần chạy.

## Chạy

Cần JDK 21 trở lên và Maven 3.9 trở lên.

```bash
mvn spring-boot:run
```

Mở http://localhost:9000, đăng nhập rồi bấm "Lấy token".

| Người dùng | Mật khẩu | Vai trò |
|---|---|---|
| `an` | `an` | |
| `binh` | `binh` | |
| `organizer` | `organizer` | `ORGANIZER` |
| `manager` | `manager` | `MANAGER` |
| `courier1`, `courier2` | trùng tên | `COURIER` |
| `operator` | `operator` | `OPERATOR` |

Client `tracking-service` (secret trùng tên) lấy token cho chính nó bằng `client_credentials`, scope `couriers.read`.

## Thay bằng nhà cung cấp khác

API chỉ biết địa chỉ issuer. Với Keycloak, Auth0 hay một dịch vụ khác, token cần có `aud` là tên API và claim `roles` là danh sách vai trò. Sau đó đặt biến `OIDC_ISSUER` của API.
