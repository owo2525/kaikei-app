FROM maven:3.8.8-eclipse-temurin-8

WORKDIR /api

COPY pom.xml ./
RUN mvn -q dependency:go-offline

COPY src ./src

EXPOSE 8080

CMD ["mvn", "spring-boot:run"]
