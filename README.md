👥 Team Member Breakdown & Code Guide



👤 Member 1: Unit 1 (Complexity) & Core Hashing
Algorithm: Custom Hash & Asymptotic Analysis

Where to find it in main.cpp: Search for customHash() and mineBlock().

What to explain to Sir:

The customHash() function runs in O(L) time, where L is the length of the input.

The mineBlock() function represents Proof of Work. Its average time complexity is O(2^d), where d is the difficulty.

We used the <chrono> library to empirically measure the mining time in milliseconds.

The isChainValid() function runs in O(N) time, scanning all N blocks linearly.

👤 Member 2: Unit 2 (Divide & Conquer)
Algorithm: Merge Sort

Where to find it in main.cpp: Search for mergeSort() and merge().

What to explain to Sir:

We use Merge Sort to sort the transaction pool by fee (highest first) before mining a block.

The recurrence relation is T(n) = 2T(n/2) + O(n).

By the Master Theorem, this solves to O(n log n).

We chose Merge Sort over Quick Sort to guarantee worst-case O(n log n) performance.

👤 Member 3: Unit 3 (Dynamic Programming) & Unit 4 (Backtracking)
Algorithm: 0/1 Knapsack DP & N-Queens Backtracking

Where to find it in main.cpp: Search for knapsackDP() and solveNQueens().

What to explain to Sir:

Unit 3: We use 0/1 Knapsack DP to select the optimal set of transactions to maximize fees without exceeding block capacity. The recurrence is dp[i][w] = max(dp[i-1][w], fee + dp[i-1][w-weight]), giving O(N*W) time.

Unit 4: We use Backtracking to solve the 4-Queens problem as a "Mining Authorization" puzzle. It explores a state-space tree with a worst-case time complexity of O(N!).

👤 Member 4: Unit 5 (Network Flow) & Unit 6 (NP-Hardness)
Algorithm: Ford-Fulkerson (BFS/Edmonds-Karp)

Where to find it in main.cpp: Search for fordFulkerson() and bfs().

What to explain to Sir:

Unit 5: We model wallets as a flow network. Before a transaction is allowed, we run Ford-Fulkerson with BFS (Edmonds-Karp) to find if an augmenting path exists. Time complexity is O(V * E^2).

Unit 6: Our PoW mining (finding a hash with leading zeros) is a brute-force search. It is conceptually similar to NP-Hard problems like Subset Sum.
