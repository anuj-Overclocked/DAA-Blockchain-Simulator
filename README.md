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

## 📊 2. Project Workflow Flowchart (Easy to Memorize & Explain)
GitHub renders this diagram visually—showing how a transaction flows through all **4 team members' algorithms** from creation to mining:

```mermaid
flowchart TD
    A([👤 1. Register Wallets<br/>WAL001 & WAL002 = 100 BTC]) --> B[💸 2. Create Transaction<br/>Sender, Receiver, Amount, Fee, Size KB]
    B --> C{🌐 Member 4: Unit-V<br/>Ford-Fulkerson Max-Flow<br/>Capacity >= Amount?}
    C -- No --> D([❌ Reject Transaction])
    C -- Yes --> E[📥 3. Add to Pending Mempool]
    E --> F[🔀 Member 2: Unit-II<br/>Merge Sort Mempool<br/>Sort by Highest Fee/KB]
    F --> G[🎒 Member 3: Unit-IV<br/>Greedy Fractional Knapsack<br/>Pack up to 100 KB Block Limit]
    G --> H[⛏️ Member 1: Unit-I<br/>Custom Hash & Proof-of-Work<br/>Find Nonce with Leading Zeros]
    H --> I([⛓️ 4. Block Sealed & Added to Ledger<br/>Verified in O N*L Time])
```

### How to Explain This Flow in 4 Lines to Sir:
1. **Member 4 (Unit V – Network Flow):** Checks if enough Max-Flow liquidity exists between Sender and Receiver (`O(V·E²)`).
2. **Member 2 (Unit II – Divide & Conquer):** Sorts pending transactions by highest `Fee/KB` using Merge Sort (`Θ(n log n)`).
3. **Member 3 (Unit IV – Greedy):** Packs the best transactions into a `100 KB` block limit using Fractional Knapsack (`O(n)`).
4. **Member 1 (Unit I – Complexity & Hashing):** Mines the block using Proof-of-Work (`O(16^d)`) and validates the chain (`O(N·L)`).

---

## 👥 3. Team Member Division & Exact Code Line Numbers
*(Line numbers correspond directly to `Blockchain_Simulation.cpp`)*

| Member | Syllabus Unit | Algorithm Implemented | Lines in Code | Role & Time Complexity |
| :--- | :--- | :--- | :--- | :--- |
| **Member 1** | **Unit I:** Complexity & Hashing | **Custom Hash, Proof-of-Work & Chain Validation** | **Lines 48 – 77**<br>**Lines 271 – 314**<br>**Lines 457 – 470** | Generates 64-char hex hashes in **O(L)**, mines blocks in **O(16^d)** average time, and verifies chain integrity in **O(N · L)**. |
| **Member 2** | **Unit II:** Divide & Conquer | **Merge Sort** | **Lines 79 – 122** | Sorts pending mempool transactions by highest `Fee/KB`. Recurrence `T(n) = 2T(n/2) + O(n)` solves to **Θ(n log n)**. |
| **Member 3** | **Unit IV:** Greedy Strategy | **Fractional Knapsack** | **Lines 124 – 184** | Greedily packs highest-profit transactions into a **100 KB** block limit, splitting partial transactions in **O(n)** after sorting. |
| **Member 4** | **Unit V:** Network Flow | **Ford-Fulkerson (Edmonds-Karp BFS)** | **Lines 186 – 250** | Models wallets as a flow network and finds augmenting paths via BFS to verify transfer liquidity in **O(V · E²)**. |

---

## ▶️ 4. How to Compile & Run
```bash
g++ Blockchain_Simulation.cpp -o Blockchain_Simulation.exe
./Blockchain_Simulation.exe
```

---

## ⚡ 5. Quick 30-Second Demo Input & Output

### Quick Sample Input (Copy & Paste)
```text
1
A
1
B
3
WAL001
WAL002
20
5
60
3
WAL001
WAL002
30
10
60
5
7
11
0
```

### Matching Terminal Output
```text
Genesis Block Ready! Hash: 08a4f2c91b7e3d05...

Enter choice: 1
Enter Username: A
Registered: A | ID: WAL001 | Balance: 100 BTC

Enter choice: 1
Enter Username: B
Registered: B | ID: WAL002 | Balance: 100 BTC

Enter choice: 3
Sender Wallet ID (e.g., WAL001): WAL001
Receiver Wallet ID (e.g., WAL002): WAL002
Amount (BTC): 20
Miner Fee (BTC): 5
Transaction Size (KB, e.g., 60): 60
  [Member 4 - Unit V Max-Flow] Available network flow: 100 BTC
Transaction added to Mempool! (Pending count: 1)

Enter choice: 3
Sender Wallet ID (e.g., WAL001): WAL001
Receiver Wallet ID (e.g., WAL002): WAL002
Amount (BTC): 30
Miner Fee (BTC): 10
Transaction Size (KB, e.g., 60): 60
  [Member 4 - Unit V Max-Flow] Available network flow: 100 BTC
Transaction added to Mempool! (Pending count: 2)

Enter choice: 5
  [Member 2 - Unit II Merge Sort] Sorted mempool by fee/KB (O(n log n)).
  [Member 3 - Unit IV Greedy] Packed 100/100 KB | Miner Fee Earned: 13.33 BTC
  [Member 1 - Unit I PoW] Block Mined in 1 ms | Nonce: 142
Block #1 Mined Successfully! Remaining in Mempool: 1

Enter choice: 7
Blockchain is VALID.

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

Enter choice: 0
```
