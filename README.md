# E-wallet

This project is a basic online wallet system with a ReactJS client and a NestJS server where users can deposit or withdraw money, but the actions must be approved by an admin before the balance is updated. You can run the app locally using `pnpm` or any other Node package manager.

## Prerequisite

Before you start, ensure you have the following installed on your machine:

- [Node.js](https://nodejs.org/) (v20 or later recommended)
- [pnpm](https://pnpm.io/)(or any other package manager) (if running manually)

## Run Locally

Clone the project

```bash
  git clone https://github.com/eyob-muktar/e-wallet.git
```

Go to the project directory

```bash
  cd e-wallet
```

Install dependencies

```bash
# Navigate to the client folder and install dependencies

  cd client
  pnpm install
```

```bash
# Navigate to the server folder and install dependencies

  cd server
  pnpm install
```

Add env variables

Start the application

```bash
# start the client

  cd client
  pnpm dev
```

```bash
# start the server
# Make sure you have a PostgreSQL database running
# Add the database URL in server/.env file
  cd server
  pnpm dev
```

Open your browser and visit http://localhost:5173
<img width="1558" height="946" alt="Screenshot from 2025-12-03 20-14-37" src="https://github.com/user-attachments/assets/12859e5f-e4f4-4a10-a8c7-e6e5637bc670" />

<img width="1558" height="946" alt="Screenshot from 2025-12-03 20-13-54" src="https://github.com/user-attachments/assets/d797a4ae-e372-4177-8887-658d6c99bfd4" />
<img width="1558" height="946" alt="Screenshot from 2025-12-03 20-13-32" src="https://github.com/user-attachments/assets/d0eeebe2-627c-4f87-b0b5-e634ead2356e" />
<img width="1558" height="946" alt="Screenshot from 2025-12-03 20-13-39" src="https://github.com/user-attachments/assets/7eb55bd9-f779-48af-b74e-014c47f6e215" />
