# Build Stage using Maven and OpenJDK 21
FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app

# Copy Maven POM and wrapper files
COPY pom.xml .
COPY mvnw .
COPY .mvn .mvn

# Download dependencies (caching layer)
RUN ./mvnw dependency:go-offline -B || mvn dependency:go-offline -B

# Copy source code and build application jar package
COPY src ./src
RUN ./mvnw package -DskipTests || mvn package -DskipTests

# Runtime Stage using lightweight Temurin JRE 21
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Expose Spring Boot application port
EXPOSE 8080

# Copy executable jar artifact from build stage
COPY --from=build /app/target/*.jar app.jar

# Execute Spring Boot application
ENTRYPOINT ["java", "-jar", "app.jar"]
