# Blockchain-Based Secure Voting System

Project-1 | B.Tech CSE | Medicaps University, Indore
**Team:** Divyanshu Singh Thakur, Aditya Sharma, Devansh Jain
**Guide:** Prof. Deepika Saraswat

A simple full-stack prototype of a hybrid (off-chain + on-chain) voting system.

## Features
- Solidity smart contract: election window, candidate validity, one-vote-per-authorization, `VoteRecorded` event, public tally
- Express backend: voter login, eligibility check, one-time authorization hash (personal data stays off-chain)
- Web frontend: login, MetaMask + ethers.js vote casting, tally view
- Hardhat unit tests covering test cases TC-01 to TC-07 from the report

## Tech Stack
Solidity 0.8.x, Hardhat, ethers.js, Node.js, Express.js, MetaMask

## Structure
```
contracts/Voting.sol       smart contract
test/Voting.test.js        unit tests
scripts/deploy.js          deploy + demo election
backend/server.js          REST API (auth + authorization)
backend/public/index.html  web UI
```

## Run it
```bash
npm install
npx hardhat test              # run unit tests

npx hardhat node              # terminal 1: local blockchain
npm run deploy:local          # terminal 2: deploy contract
npm start                     # terminal 2: start backend -> http://localhost:3000
```
In MetaMask add network `http://127.0.0.1:8545` (Chain ID `31337`) and import a private key printed by `hardhat node`.

Demo voters: `101` / `pass101`, `102` / `pass102`, `103` / `pass103`.

For Sepolia testnet: copy `.env.example` to `.env`, fill it in, and deploy with `--network sepolia`.

## Limitations
Academic prototype only. Wallet addresses may be linkable to voters, coercion/vote-buying is not addressed, the authorization hash becomes visible on-chain once used, and the contract has not been independently audited. The demo backend uses an in-memory voter list (MongoDB in the full design).
