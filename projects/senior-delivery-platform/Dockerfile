# syntax=docker/dockerfile:1
# One file for all services: docker build --build-arg MODULE=order-service -t order-service .
FROM maven:3.9-eclipse-temurin-21 AS build
ARG MODULE
WORKDIR /workspace
COPY . .
RUN --mount=type=cache,target=/root/.m2 mvn -B -q -pl ${MODULE} -am package -DskipTests
RUN java -Djarmode=tools -jar ${MODULE}/target/${MODULE}-1.0.0.jar extract --layers --application-filename app.jar --destination target/extracted

FROM eclipse-temurin:21-jre
WORKDIR /application
RUN useradd --system --no-create-home --uid 10001 app
# Dependencies change rarely, so they come first and stay cached.
COPY --from=build /workspace/target/extracted/dependencies/ ./
COPY --from=build /workspace/target/extracted/spring-boot-loader/ ./
COPY --from=build /workspace/target/extracted/snapshot-dependencies/ ./
COPY --from=build /workspace/target/extracted/application/ ./
USER 10001
# The heap may use most of the memory limit. The rest is for threads, classes and buffers.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=60", "-XX:+ExitOnOutOfMemoryError", "-jar", "app.jar"]
