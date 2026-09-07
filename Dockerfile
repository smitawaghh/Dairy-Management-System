FROM maven:3.9-eclipse-temurin-23 AS build

WORKDIR /app

COPY backend/pom.xml backend/mvnw backend/
COPY backend/.mvn backend/.mvn
COPY backend/src backend/src

WORKDIR /app/backend

RUN chmod +x mvnw
RUN ./mvnw clean package -DskipTests

FROM eclipse-temurin:23-jre

WORKDIR /app

COPY --from=build /app/backend/target/*.jar app.jar

EXPOSE 10000

ENTRYPOINT ["java", "-jar", "app.jar"]
