# Java exercises

Code of the Java track. The `examples` package is the code that the lessons explain. The other packages are the solutions of the exercises.

You need JDK 21 or newer and Maven 3.9 or newer.

| Package | Lesson |
|---|---|
| `types` | Data types and String |
| `flow` | Control flow and methods |
| `classes` | Classes and objects |
| `interfaces` | Interfaces and inheritance |
| `collections` | Collections and generics |
| `exceptions` | Exception |

```bash
mvn verify                        # compile and run every test
mvn test -Dtest=ReceiptTest       # only the test of one lesson
mvn compile                       # compile, then run one example:
java -cp target/classes com.example.cafe.examples.types.Primitives
```

The Run button of your IDE next to a `main` method works too. The tests of `examples` compare every printed line, so when you change an example, its test fails.
