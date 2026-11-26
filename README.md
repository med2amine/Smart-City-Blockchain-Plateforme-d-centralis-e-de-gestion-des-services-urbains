# 🏙️ Urban Issue Registry — Smart City Blockchain

Decentralized platform for managing urban services. Citizens report issues (broken streetlights, potholes,
garbage…), municipal staff assign teams and update the status, and every step is recorded on the blockchain.

**Lifecycle:** `Reported → Assigned → InProgress → Resolved → Closed`

## Features

| Part | Feature |
|---|---|
| Smart contract | Solidity contract with roles (owner / operators / citizens), events and full history |
| Reporting | Citizens submit issues through a form (MetaMask transaction) |
| Management | Staff assign a team and move the issue through its lifecycle |
| Import | Excel / CSV import read client-side (SheetJS): preview, field validation, row selection, save to blockchain |
| Traceability | Per-issue history: creation date, status change, assigned team, comment, address of the actor |

## Tech stack

Solidity 0.8.24 · Hardhat · React 18 + Vite · ethers v6 · SheetJS (`xlsx`) · MetaMask

## Deployed contract

| Network | Address |
|---|---|
| Local (Hardhat) | 0x5FbDB2315678afecb367f032d93F642f64180aa3 |
| Local (Hardhat) | `0x5FbDB2315678afecb367f032d93F642f64180aa3` (first deployment of a fresh node) |

## Project structure

```
contracts/   UrbanIssueRegestry.sol     smart contract
test/        UrbanIssueRegestry.test.js Hardhat tests
scripts/     deploy.js, seed.js         deployment + sample data
data/        urban_issues.xlsx          test Excel file (fictional data)
frontend/    React + Vite app           (src/lib/importer.js = Excel/CSV parsing + validation)
```

## Installation

Prerequisites: Node.js 18+, MetaMask browser extension.

```bash
git clone <repo-url>
cd <repo>
npm install                  # smart contract tooling
cd frontend && npm install   # frontend (includes ethers and xlsx)
```

## Run locally (Hardhat network)

Use 3 terminals, from the project root unless stated otherwise:

```bash
npm run node            # 1. local blockchain (keep it open)
npm run deploy:local    # 2. deploy + write ABI/address to frontend/src/contracts/
npm run seed:local      #    (optional) 3 sample issues
cd frontend && npm run dev   # 3. open http://localhost:5173
```

MetaMask setup:
1. Add the network **Hardhat Local** — RPC `http://127.0.0.1:8545`, chain ID `31337`, symbol `ETH`.
2. Import **Account #0** of the Hardhat node (private key printed by `npm run node`): it is the contract **owner**.
3. If you restart the node, run deploy again and clear MetaMask's activity tab data
   (Settings → Advanced) to avoid nonce errors.

## Run on Sepolia

1. Copy `.env.example` to `.env` and fill in your RPC URL and the private key of a **test wallet**.
2. Get Sepolia ETH from a faucet.
3. `npm run deploy:sepolia`, then `cd frontend && npm run dev` and switch MetaMask to Sepolia.

## Usage

- **Issues** tab — list, search, filter by status, **History** button per issue.
- **Report an issue** — any wallet can report. The ID is generated (`CITY-YYYY-NNN`) if left empty.
- **Municipality** tab (owner / operators only) — assign a team, advance the status with an optional comment,
  add or remove operators (owner only).
- **Import Excel/CSV** tab:
  1. Choose a `.xlsx`, `.xls` or `.csv` file (e.g. `data/urban_issues.xlsx`). It is read in the browser.
  2. A preview shows every row with its validation result (errors in red, warnings in yellow).
  3. Valid rows are pre-selected; tick or untick the rows to import.
  4. Click **Save N selected to blockchain** and confirm each transaction in MetaMask.

### Import file format

| Column | Example | Rule |
|---|---|---|
| issueId | CITY-2026-010 | optional (auto-generated), unique, no spaces |
| issueType | StreetLight | required (StreetLight, Pothole, Garbage, WaterLeak, Other) |
| location | Avenue Mohammed V | required |
| description | Streetlight not working | required |
| reportDate | 2026-11-19 | required, `YYYY-MM-DD` (`dd/mm/yyyy` is converted) |
| priority | High | required: Low, Medium, High, Critical |
| reportedBy | Citizen01 | required |
| assignedTo, status | UrbanTeam01, Reported | accepted but ignored: imported issues always start as `Reported`; teams are assigned from the Municipality tab |

## Traceability

Every state change is stored on-chain in the issue's history (`getHistory`) and emitted as an event:

| Information | Source |
|---|---|
| Creation date | `timestamp` of the first history entry |
| Status change | `status` of each entry (previous → new shown in the UI) |
| Assigned team | `assignedTo` |
| Intervention comment | `note` |
| Actor's blockchain address | `changedBy` |

Events: `IssueCreated`, `IssueAssigned`, `IssueStatusUpdated`, `OperatorAdded`, `OperatorRemoved`.

## Tests

```bash
npm test            # Hardhat tests
npm run coverage    # optional coverage report
```

## Error handling

Transaction errors (rejected in MetaMask, insufficient funds, contract reverts such as "Invalid status
transition") are translated into readable messages. During an import, a rejected transaction stops the batch;
other failures are reported per row.

## Security notes

- All data in this repository is fictional and for testing only.
- Never commit `.env`. Use a dedicated test wallet with no real funds.