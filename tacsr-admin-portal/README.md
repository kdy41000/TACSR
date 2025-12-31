# tacsr-admin-portal

> **Development Environment Setup & Guide**

## 📦 Prerequisites

Install the following tools before starting:

- **OpenJDK 21**
- **Apache Maven 3.9.11**
- **Node.js v22.19.0 (LTS)** + **npm 11.5.2**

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

## ▶️ Run Application

### frontend

```bash
cd frontend
npm install
npm run loc
```

### backend

```bash
cd backend
mvn spring-boot:run
```

## 🚀 Build

```bash
- cd backend
- mvn clean install \
  -Djasypt.keyfile={JASYPT_KEY_PATH} \
  -Dspring.profiles.active={SPRING_PROFILE}
```

> JASYPT_KEY_PATH : jasypt encrypt key file path + filename
> SPRING_PROFILE : (loc | dev | stg | prd)
