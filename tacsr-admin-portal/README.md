# tacsr-admin-portal

> **Development Environment Setup & Guide**

## 📦 Prerequisites

Install the following tools before starting:

- **OpenJDK 21**
- **Apache Maven 3.9.11**
- **Node.js v22.19.0 (LTS)** + **npm 11.5.2**
- **MySQL 8.4.6**

---

## 🧩 VS CODE Extensions

### backend

- Debugger for Java
- Extension Pack for Java
- Language Support for Java™ by Red Hat
- Lombok Annotations Support for VS Code
- Maven for Java
- Project Manager for Java
- Spring Boot Dashboard
- Spring Boot Extension Pack
- Spring Boot Tools
- Spring Initializr Java Support
- Test Runner for Java

### frontend

- ESLint
- Prettier – Code formatter
- npm Intellisense
- JavaScript (ES6) code snippets
- React Extension Pack
- Reactjs code snippets
- Simple React Snippets
- Search node_modules

### editor utilities

- Bracket Pair Colorization Toggler

---

## ⚙️ Technology Stack

### backend

- Spring Boot **3.5**
- OpenJDK **21**
- Maven **3.9.11**
- MyBatis
- JWT Authentication

### frontend

- React **18**
- Vite
- TypeScript
- Zustand
- Node.js **v22.19.0 (LTS)**
- npm **11.5.2**

---

## 🔐 Environment Config

This project manages environment-specific configuration files separately.  
Actual configuration files are not included in the repository and must be provided by the project maintainer.

### backend

Required configuration files:

- `application.yml`
- `application-loc.yml`
- `application-dev.yml`
- `application-stg.yml`
- `application-prd.yml`

📌 Please place in the following directory:

```text
backend/src/main/resources/
```

📌 When running the application locally, add the following VM argument in **launch.json**:

```text
{
  "vmArgs": "-Djasypt.keyfile={JASYPT_FILE_PATH}/{JASYPT_KEY_FILE}",
  ...
}
```

📌 This project uses Jasypt to protect sensitive configuration values.

- Encryption target: Sensitive properties in `application-{env}.yml`
- Encryption algorithm: Jasypt standard PBE algorithm
- Encryption keyfile: Provided by the keyfile project maintainer
- Encrypting new values (local): Refer to the encryption settings defined in the project source **JasyptConfig.java** or use **Jasypt CLI**

##### Encryption example:

- ENC(encrypted-value)

### frontend

Required configuration files:

- `.env.loc`
- `.env.dev`
- `.env.stg`
- `.env.prd`
- `.env.pub`

📌 **Please place in the following directory:**

```text
frontend/
```

---

## ▶️ Run Application

### frontend

```bash
cd frontend
npm install
npm run loc (dev | stg | prd)
```

### backend

```bash
cd backend
mvn spring-boot:run
```

## 🚀 Build

```bash
cd backend
mvn clean install -Djasypt.keyfile={JASYPT_FILE_PATH}/{JASYPT_KEY_FILE} -Dspring.profiles.active={SPRING_PROFILE}
```

- **JASYPT_FILE_PATH** : jasypt key file path
- **JASYPT_KEY_FILE** : jasypt key filename
- **SPRING_PROFILE** : (loc | dev | stg | prd)

---

## 🔗 Application Access

### frontend

- URL: http://localhost:5173

### backend

- URL: http://localhost:8080, https://localhost:8443
