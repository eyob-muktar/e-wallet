# E-wallet

This project is a basic online wallet system with a Reactjs client and a Nestjs server that where users can deposit or withdraw money, but the actions must be approved by an admin before the balance is updated. You can run the app locally using using `pnpm` or any other Node package manager.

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
# Make sure you have a postgres database running
# Add the database url in server/.env file
  cd server
  pnpm dev
```

Open your browser and visit http://localhost:5173
