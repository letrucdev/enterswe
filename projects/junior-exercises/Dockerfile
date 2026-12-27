# syntax=docker/dockerfile:1
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src src
RUN mvn -B -q package -DskipTests
RUN java -Djarmode=tools -jar target/cafe-junior-exercises-1.0.0.jar extract --layers --destination target/extracted

FROM eclipse-temurin:21-jre
WORKDIR /application
RUN useradd --system --no-create-home cafe
# Dependencies change rarely, so they come first and stay cached.
COPY --from=build /workspace/target/extracted/dependencies/ ./
COPY --from=build /workspace/target/extracted/spring-boot-loader/ ./
COPY --from=build /workspace/target/extracted/snapshot-dependencies/ ./
COPY --from=build /workspace/target/extracted/application/ ./
USER cafe
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "cafe-junior-exercises-1.0.0.jar"]
