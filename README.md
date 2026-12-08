# 🔗 Blockchain Transaction & Mining Simulator (DAA Course Project)

**Course:** CS3212 – Design and Analysis of Algorithms (Third Year, Sem 6)  
**Institute:** Vishwakarma Institute of Technology (VIT), Pune  
**Language:** C++ (Console Application with Empirical Benchmarking)

---

## 📌 1. Project Introduction & Why It Matters (Significance)
Today, money is no longer limited to physical paper cash. People use **UPI, online banking, and cryptocurrencies like Bitcoin and Ethereum** every day. As digital payments grow rapidly, understanding **how transactions are verified, prioritized, and secured against tampering** has become essential.

**Blockchain** is the core technology behind cryptocurrencies and modern decentralized ledgers. Instead of trusting a single bank, blockchain uses **cryptographic hashing, transaction sorting, block-packing optimization, and network routing** to keep every transaction transparent and tamper-proof.

In this Course Project, we built a **working Blockchain Simulator in C++** that directly applies the core **Design and Analysis of Algorithms (DAA)** concepts taught in our semester—showing how real-world blockchain systems rely on efficient algorithms to stay fast and secure.

---

## ⚙️ 2. How Our Project Works (Step-by-Step Pipeline)
Whenever a user creates and mines a transaction in our simulator, **four real DAA algorithms** execute in a connected pipeline:

1. **Network Liquidity Check (Unit V – Network Flow):** Before accepting a payment, the system checks if the wallet network has enough transfer capacity to route the BTC from Sender to Receiver using **Ford-Fulkerson (Edmonds-Karp BFS)**.
2. **Transaction Prioritization (Unit II – Divide & Conquer):** Valid transactions wait in a **Pending Mempool**. Before mining a block, **Merge Sort** sorts all pending transactions from highest `Fee/KB` to lowest so miners earn maximum reward.
3. **Optimal Block Packing (Unit IV – Greedy Strategy):** Every block has a strict size limit (**100 KB**). **Fractional Knapsack** greedily packs the highest-fee transactions into the block—and if the last transaction exceeds remaining space, it splits it proportionally and leaves the rest in the mempool for the next block.
4. **Mining & Tamper Detection (Unit I – Complexity & Hashing):** Our **Custom Hash** function and **Proof-of-Work (PoW)** algorithm find a valid nonce with leading zeros (`00...`) to seal the block. If anyone modifies past block data, our linear chain validator immediately detects the broken hash link.

---

## 👥 3. Team Member Division & Exact Code Line Numbers
*(Line numbers correspond directly to `Blockchain_Simulation.cpp`)*

| Member | Syllabus Unit | Algorithm Implemented | Lines in Code | Role & Time Complexity |
| :--- | :--- | :--- | :--- | :--- |
| **Member 1** | **Unit I:** Complexity & Hashing | **Custom Hash, Proof-of-Work & Chain Validation** | **Lines 48 – 77**<br>**Lines 271 – 314**<br>**Lines 457 – 470** | Generates 64-char hex hashes in **O(L)**, mines blocks in **\(O(16^d)\)** average time, and verifies chain integrity in **\(O(N \cdot L)\)**. |
| **Member 2** | **Unit II:** Divide & Conquer | **Merge Sort** | **Lines 79 – 122** | Sorts pending mempool transactions by highest `Fee/KB`. Recurrence T(n) = 2T(n/2) + O(n) solves to **\(\Theta(n \log n)\)**. |
| **Member 3** | **Unit IV:** Greedy Strategy | **Fractional Knapsack** | **Lines 124 – 184** | Greedily packs highest-profit transactions into a **100 KB** block limit, splitting partial transactions in **O(n)** after sorting. |
| **Member 4** | **Unit V:** Network Flow | **Ford-Fulkerson (Edmonds-Karp BFS)** | **Lines 186 – 250** | Models wallets as a flow network and finds augmenting paths via BFS to verify transfer liquidity in **\(O(V \cdot E^2)\)**. |

---

## ▶️ 4. How to Compile & Run
Open the terminal inside the project folder and run:

```bash
g++ Blockchain_Simulation.cpp -o Blockchain_Simulation.exe
./Blockchain_Simulation.exe
```

---

## 🧪 5. Sample Input & Output

### Sample Input (Complete Demo Run)
```text
1
Rohan
1
Sneha
3
WAL001
WAL002
30
3
60
3
WAL001
WAL002
40
12
60
4
5
8
1
WAL001->WAL002:999BTC
7
11
0
```

### Sample Terminal Output
```text
Genesis Block Ready! Hash: 08a4f2c91b7e3d05...

Enter choice: 1
Enter Username: Rohan
Registered: Rohan | ID: WAL001 | Balance: 100 BTC

Enter choice: 1
Enter Username: Sneha
Registered: Sneha | ID: WAL002 | Balance: 100 BTC

Enter choice: 3
Sender Wallet ID (e.g., WAL001): WAL001
Receiver Wallet ID (e.g., WAL002): WAL002
Amount (BTC): 30
Miner Fee (BTC): 3
Transaction Size (KB, e.g., 60): 60
  [Member 4 - Unit V Max-Flow] Available network flow: 100 BTC
Transaction added to Mempool! (Pending count: 1)

Enter choice: 3
Sender Wallet ID (e.g., WAL001): WAL001
Receiver Wallet ID (e.g., WAL002): WAL002
Amount (BTC): 40
Miner Fee (BTC): 12
Transaction Size (KB, e.g., 60): 60
  [Member 4 - Unit V Max-Flow] Available network flow: 100 BTC
Transaction added to Mempool! (Pending count: 2)

Enter choice: 4
===== Pending Mempool Transactions =====
1. WAL001 -> WAL002 | Amt: 30.00 BTC | Fee: 3.00 BTC | Size: 60 KB | Fee/KB: 0.05
2. WAL001 -> WAL002 | Amt: 40.00 BTC | Fee: 12.00 BTC | Size: 60 KB | Fee/KB: 0.20

Enter choice: 5
  [Member 2 - Unit II Merge Sort] Sorted mempool by fee/KB (O(n log n)).
  [Member 3 - Unit IV Greedy] Packed 100/100 KB | Miner Fee Earned: 14.00 BTC
  [Member 1 - Unit I PoW] Block Mined in 2 ms | Nonce: 184
Block #1 Mined Successfully! Remaining in Mempool: 1

Enter choice: 8
Block ID to tamper: 1
New fake data: WAL001->WAL002:999BTC
Block 1 data modified!

Enter choice: 7
Block 1 was tampered!
Blockchain COMPROMISED!

Enter choice: 11
===== DAA EMPIRICAL COMPLEXITY BENCHMARK =====

[Member 1 - Unit I] Proof-of-Work Growth (Difficulty 1 to 4):
  Difficulty 1 -> Nonces tried:      12 | Time: 0 ms
  Difficulty 2 -> Nonces tried:     241 | Time: 1 ms
  Difficulty 3 -> Nonces tried:    4108 | Time: 14 ms
  Difficulty 4 -> Nonces tried:   68920 | Time: 215 ms

[Member 2 - Unit II] Sorting 3,000 Mempool Transactions:
  Merge Sort (Theta(n log n)): 1 ms
  Bubble Sort (O(n^2))       : 42 ms

[Member 3 - Unit IV] Fractional Knapsack packs 100 KB block in O(n) after sort.
[Member 4 - Unit V ] Ford-Fulkerson verifies Max-Flow liquidity in O(V * E^2).
==============================================
```
