# Java exercises

Code của mảng Java. Package `examples` là code được giải thích trong bài, các package còn lại là lời giải bài thực hành.

Cần JDK 21 trở lên và Maven 3.9 trở lên.

| Package | Bài học |
|---|---|
| `types` | Kiểu dữ liệu và String |
| `flow` | Control flow và method |
| `classes` | Class và object |
| `interfaces` | Interface và inheritance |
| `collections` | Collection và generic |
| `exceptions` | Exception |

```bash
mvn verify                        # biên dịch và chạy mọi test
mvn test -Dtest=ReceiptTest       # chỉ test của một bài
mvn compile                       # biên dịch, rồi chạy một ví dụ:
java -cp target/classes com.example.cafe.examples.types.Primitives
```

Nút Run của IDE cạnh method `main` cũng chạy được. Test trong `examples` so đúng từng dòng in ra, nên khi bạn sửa một ví dụ thì test của ví dụ đó sẽ fail.
