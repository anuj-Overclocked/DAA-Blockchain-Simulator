#include <iostream>   // For input/output (cin, cout)
#include <string>     // For text strings
#include <vector>     // For dynamic lists (vectors)
#include <ctime>      // For block timestamps
#include <map>        // For storing user wallets (ID -> Details)
#include <sstream>    // For formatting strings easily
#include <iomanip>    // For formatting decimal places and tables
#include <queue>      // For BFS queue in Ford-Fulkerson (Member 4)
#include <algorithm>  // For min() and swap()
#include <climits>    // For INT_MAX
#include <chrono>     // For measuring exact execution time in milliseconds
#include <cstdlib>    // For rand() in empirical benchmark
#include <cmath>      // For finite/whole-number checks
#include <limits>

#ifdef _WIN32
  #include <windows.h> // For Windows console text colors
#endif

using namespace std;
using namespace std::chrono;

/* ================= CONSOLE COLOR HELPER ================= */
// Changes terminal text color so demo output is easy to read
void setColor(int color) {
#ifdef _WIN32
    SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), color);
#else
    if (color == 10)      cout << "\033[1;32m"; // Green (Success)
    else if (color == 12) cout << "\033[1;31m"; // Red (Error / Tampered)
    else if (color == 14) cout << "\033[1;33m"; // Yellow (Headings)
    else                  cout << "\033[0m";    // White (Default)
#endif
}

/* ================= SHARED TRANSACTION STRUCTURE ================= */
// Represents one pending payment waiting to be packed into a block
struct Transaction {
    string senderID;    // Sender's wallet ID (e.g., WAL001)
    string receiverID;  // Receiver's wallet ID (e.g., WAL002)
    double amount;      // Amount of BTC being sent
    double fee;         // Reward fee paid to the miner
    int sizeKB;         // Size of this transaction in Kilobytes
    double feePerKB;    // Fee divided by Size (used by Merge Sort & Greedy)
};


/* ============================================================================
   👤 MEMBER 1 START: UNIT-I (ASYMPTOTIC COMPLEXITY & CUSTOM HASHING)
   ----------------------------------------------------------------------------
   Syllabus Topic : Big-O, Theta Analysis, Empirical Time Measurement
   What This Does : Converts block data into a unique 64-character hex hash.
   Viva Key Point : Runs in O(L) linear time where L = length of input string.
   ============================================================================ */

string customHash(const string &input) {
    const char *hexChars = "0123456789abcdef"; // 16 hexadecimal characters
    stringstream ss;
    unsigned long hashVal = 0xABCDEFu;         // Starting seed number

    // Step 1: Loop through every character of input string -> Takes O(L) time
    for (unsigned char c : input) {
        hashVal ^= ((hashVal << 5) + c + (hashVal >> 2)); // Bitwise mixing
        hashVal &= 0x7FFFFFFFu;                           // Keep positive
    }

    // Step 2: Generate a fixed 64-character hex string -> Takes O(1) time
    for (int i = 0; i < 64; ++i) {
        hashVal ^= (hashVal << 3) ^ (hashVal >> 1) ^ (i * 2654435761u);
        ss << hexChars[(hashVal >> (i % 24)) & 0xF]; // Pick 1 hex digit (0-f)
    }

    return ss.str(); // Return final 64-character hash fingerprint
}

/* =============================== MEMBER 1 END =============================== */


/* ============================================================================
   👤 MEMBER 2 START: UNIT-II (DIVIDE AND CONQUER - MERGE SORT)
   ----------------------------------------------------------------------------
   Syllabus Topic : Divide & Conquer, Recurrence T(n) = 2T(n/2) + O(n)
   What This Does : Sorts all pending transactions from HIGHEST fee/KB to LOWEST.
   Viva Key Point : Guaranteed Theta(n log n) worst-case time complexity.
   ============================================================================ */

// Step 1 (CONQUER): Merges two already-sorted halves into one sorted list -> O(n)
void mergeTransactions(vector<Transaction> &arr, int left, int mid, int right) {
    int n1 = mid - left + 1; // Size of left half
    int n2 = right - mid;    // Size of right half

    // Create temporary left and right sub-arrays
    vector<Transaction> L(n1), R(n2);
    for (int i = 0; i < n1; i++) L[i] = arr[left + i];
    for (int j = 0; j < n2; j++) R[j] = arr[mid + 1 + j];

    int i = 0;    // Pointer for left array
    int j = 0;    // Pointer for right array
    int k = left; // Pointer for main array

    // Compare feePerKB and place the HIGHER profit transaction first
    while (i < n1 && j < n2) {
        if (L[i].feePerKB >= R[j].feePerKB) {
            arr[k++] = L[i++];
        } else {
            arr[k++] = R[j++];
        }
    }

    // Copy any remaining transactions from left or right sub-array
    while (i < n1) arr[k++] = L[i++];
    while (j < n2) arr[k++] = R[j++];
}

// Step 2 (DIVIDE): Recursively splits transaction list into halves -> O(n log n)
void mergeSortTransactions(vector<Transaction> &arr, int left, int right) {
    if (left < right) {
        int mid = left + (right - left) / 2;         // Find middle index
        mergeSortTransactions(arr, left, mid);       // Sort left half
        mergeSortTransactions(arr, mid + 1, right);  // Sort right half
        mergeTransactions(arr, left, mid, right);    // Merge both halves
    }
}

/* =============================== MEMBER 2 END =============================== */


/* ============================================================================
   👤 MEMBER 3 START: UNIT-IV (GREEDY STRATEGY - FRACTIONAL KNAPSACK)
   ----------------------------------------------------------------------------
   Syllabus Topic : Greedy Choice Property, Fractional Knapsack Problem
   What This Does : Packs highest-fee transactions into a 100 KB block limit.
                    If the last transaction is too big, it splits it partially!
   Viva Key Point : Takes O(n log n) for sorting + O(n) for greedy selection.
   ============================================================================ */

// Holds the result after packing transactions into a block
struct PackedResult {
    vector<Transaction> selectedTxns; // Transactions packed into current block
    vector<Transaction> leftoverTxns; // Unpacked remainder kept in mempool
    double totalFeesEarned;           // Total reward fee collected by miner
    int usedCapacityKB;               // How many KB of the block were filled
};

PackedResult packBlockFractionalKnapsack(vector<Transaction> &sortedTxns, int maxBlockKB) {
    PackedResult result;
    result.totalFeesEarned = 0.0;
    result.usedCapacityKB = 0;

    if (maxBlockKB <= 0) {
        result.leftoverTxns = sortedTxns;
        return result;
    }

    int remainingKB = maxBlockKB; // Free space left inside the block (e.g., 100 KB)

    // Loop through transactions already sorted by highest feePerKB
    for (const auto &tx : sortedTxns) {
        if (remainingKB == 0) {
            // Case 1: Block is completely full -> keep transaction for next block
            result.leftoverTxns.push_back(tx);
        }
        else if (tx.sizeKB <= remainingKB) {
            // Case 2: Whole transaction fits -> include 100% of it (Greedy Choice)
            result.selectedTxns.push_back(tx);
            result.totalFeesEarned += tx.fee;
            result.usedCapacityKB += tx.sizeKB;
            remainingKB -= tx.sizeKB;
        }
        else {
            // Case 3: Only part of transaction fits -> Split it proportionally!
            double fraction = (double)remainingKB / tx.sizeKB;

            // Part A: Portion that goes into THIS block
            Transaction includedPart = tx;
            includedPart.amount = tx.amount * fraction;
            includedPart.fee = tx.fee * fraction;
            includedPart.sizeKB = remainingKB;
            result.selectedTxns.push_back(includedPart);

            result.totalFeesEarned += includedPart.fee;
            result.usedCapacityKB += remainingKB;

            // Part B: Remaining portion stays in mempool for the NEXT block
            Transaction remainingPart = tx;
            remainingPart.amount = tx.amount - includedPart.amount;
            remainingPart.fee = tx.fee - includedPart.fee;
            remainingPart.sizeKB = tx.sizeKB - remainingKB;
            result.leftoverTxns.push_back(remainingPart);

            remainingKB = 0; // Block is now 100% full
        }
    }
    return result;
}

/* =============================== MEMBER 3 END =============================== */


/* ============================================================================
   👤 MEMBER 4 START: UNIT-V (NETWORK FLOW - FORD-FULKERSON / EDMONDS-KARP)
   ----------------------------------------------------------------------------
   Syllabus Topic : Flow Networks, Augmenting Paths (BFS), Max-Flow Min-Cut
   What This Does : Checks if the payment network has enough liquidity capacity
                    to send 'amount' BTC from Sender (s) to Receiver (t).
   Viva Key Point : Uses BFS to find augmenting paths -> Time: O(V * E^2).
   ============================================================================ */

// Step 1: Breadth-First Search (BFS) finds an available path from source s to sink t
bool bfsFindPath(vector<vector<int>> &residualGraph, int s, int t, vector<int> &parent, int V) {
    vector<bool> visited(V, false); // Track visited wallet nodes
    queue<int> q;

    q.push(s);          // Start at Sender node
    visited[s] = true;
    parent[s] = -1;

    while (!q.empty()) {
        int u = q.front();
        q.pop();

        // Check all neighbor wallets v
        for (int v = 0; v < V; v++) {
            // If node v is unvisited AND edge (u -> v) still has available capacity
            if (!visited[v] && residualGraph[u][v] > 0) {
                parent[v] = u;     // Record path
                visited[v] = true;
                if (v == t) return true; // Reached Receiver wallet!
                q.push(v);
            }
        }
    }
    return false; // No path with positive capacity left
}

// Step 2: Ford-Fulkerson computes the Maximum Flow from Sender (s) to Receiver (t)
int fordFulkersonMaxFlow(vector<vector<int>> &capacityGraph, int s, int t, int V) {
vector<vector<int>> residualGraph = capacityGraph; // Copy original capacities
vector<int> parent(V);                             // Stores path found by BFS
int maxFlow = 0;                                   // Total flow from s to t
// Keep pushing flow as long as BFS finds an augmenting path
while (bfsFindPath(residualGraph, s, t, parent, V)) {
int pathFlow = INT_MAX;
// Find the minimum capacity (bottleneck) along the chosen path
for (int v = t; v != s; v = parent[v]) {
int u = parent[v];
pathFlow = min(pathFlow, residualGraph[u][v]);
}
// Subtract flow along forward edges and add along reverse edges
for (int v = t; v != s; v = parent[v]) {
int u = parent[v];
residualGraph[u][v] -= pathFlow;
residualGraph[v][u] += pathFlow;
}
maxFlow += pathFlow; // Add bottleneck flow to total max flow
}
return maxFlow;
}
/* =============================== MEMBER 4 END =============================== */
/* ================= BLOCK CLASS (MEMBER 1: PROOF-OF-WORK) ================= */
class Block {
private:
int id;               // Block number (0, 1, 2...)
string data;          // Transactions stored in this block
string timestamp;     // Creation time
string prevHash;      // Hash of the previous block (links the chain!)
string currentHash;   // Hash of this block
long long nonce = 0;  // Number incremented during Proof-of-Work mining
int powDifficulty = 0;// Number of leading zeros required
// Checks if the first 'difficulty' characters of hash are all '0'
bool hasLeadingZeros(const string &hash, int difficulty) const {
for (int i = 0; i < difficulty; ++i) {
if (i >= (int)hash.size() || hash[i] != '0') return false;
}
return true;
}
public:
Block(int id, const string &data, const string &prevHash)
: id(id), data(data), prevHash(prevHash) {
time_t now = time(0);
timestamp = ctime(&now);
timestamp.erase(timestamp.find_last_not_of(" \n\r") + 1);
currentHash = calculateHash();
}
// Combines all block fields and calls Member 1's customHash()
string calculateHash() const {
return customHash(to_string(id) + data + prevHash + timestamp + to_string(nonce));
}
// Proof-of-Work Mining: Tries nonces until hash starts with 'difficulty' zeros
// Average Time Complexity: O(16^d) because each hex digit has 16 choices (0-f)
void mineBlock(int difficulty, bool showProgress = true) {
powDifficulty = max(0, difficulty);
nonce = 0;
auto start = high_resolution_clock::now(); // Start timer
while (true) {
currentHash = calculateHash();
if (hasLeadingZeros(currentHash, powDifficulty)) break; // Valid hash found!
++nonce; // Try next nonce
}
auto stop = high_resolution_clock::now();  // Stop timer
auto duration = duration_cast<milliseconds>(stop - start);
if (showProgress) {
cout << "  [Member 1 - Unit I PoW] Block Mined in " << duration.count()
<< " ms | Nonce: " << nonce << "\n";
}
}
// Getter & Setter helper methods
int getId() const { return id; }
string getData() const { return data; }
string getTimestamp() const { return timestamp; }
string getPrevHash() const { return prevHash; }
string getCurrentHash() const { return currentHash; }
long long getNonce() const { return nonce; }
int getStoredDifficulty() const { return powDifficulty; }
void setPrevHash(const string &h) { prevHash = h; }
void setData(const string &newData) { data = newData; }
};
/* ================= BLOCKCHAIN SYSTEM CONTROLLER ================= */
class Blockchain {
private:
vector<Block> chain;           // The actual ledger of mined blocks
vector<Transaction> mempool;   // Pending transactions waiting to be mined
int walletCounter = 1;         // Auto-increments wallet IDs (WAL001, WAL002...)
int defaultDifficulty = 2;     // Default PoW leading zeros
int blockCapacityKB = 100;     // Max block size limit (used by Member 3 Greedy)
public:
map<string, pair<string, double>> wallet; // Stores WalletID -> {UserName, Balance}
// Constructor: Automatically creates and mines Block #0 (Genesis Block)
Blockchain() {
chain.push_back(Block(0, "Genesis Block", "0"));
chain[0].mineBlock(1, false);
cout << "Genesis Block Ready! Hash: "
<< chain[0].getCurrentHash().substr(0, 16) << "...\n";
}
// Creates a new user wallet with 100 BTC starting balance
void RegisterUser(const string &username) {
if (username.find_first_not_of(" \t\r\n") == string::npos) {
setColor(12); cout << "Username cannot be empty.\n"; setColor(7); return;
}
stringstream ss;
ss << "WAL" << setw(3) << setfill('0') << walletCounter++;
string walletID = ss.str();
wallet[walletID] = make_pair(username, 100.0);
setColor(10);
cout << "Registered: " << username << " | ID: " << walletID << " | Balance: 100 BTC\n";
setColor(7);
}
// Displays all registered users and their current balances
void PrintWallets() {
if (wallet.empty()) { cout << "\nNo users registered yet.\n"; return; }
setColor(14); cout << "\n===== Registered Wallets =====\n"; setColor(7);
for (const auto &p : wallet) {
cout << p.first << " | Name: " << p.second.first
<< " | Balance: " << fixed << setprecision(2) << p.second.second << " BTC\n";
}
}
// Calls Member 4's Ford-Fulkerson Max-Flow to check transfer liquidity
bool checkNetworkLiquidity(const string &senderID, const string &receiverID, double amount) {
int V = (int)wallet.size();
if (V == 0 || !isfinite(amount) || amount <= 0) return false;
vector<vector<int>> graph(V, vector<int>(V, 0));
int s = -1, t = -1, idx = 0;
vector<double> balances;
for (const auto &w : wallet) {
if (w.first == senderID) s = idx;
if (w.first == receiverID) t = idx;
balances.push_back(w.second.second);
idx++;
}
if (s < 0 || t < 0 || s == t) return false;
// Sender's outgoing link capacity = their balance; relay links = 50 BTC
for (int i = 0; i < V; i++) {
for (int j = 0; j < V; j++) {
if (i != j) {
int capacity = (i == s) ? (int)floor(balances[i]) : 50;
if (capacity < 0) capacity = 0;
graph[i][j] = capacity;
}
}
}
int maxFlow = fordFulkersonMaxFlow(graph, s, t, V);
cout << "  [Member 4 - Unit V Max-Flow] Available network flow: "
<< maxFlow << " BTC\n";
return maxFlow >= (int)ceil(amount);
}
// Option 3: Validates a transaction via Member 4 and adds it to the Mempool
void CreateTransaction(const string &senderID, const string &receiverID,
double amount, double fee, int sizeKB) {
if (wallet.find(senderID) == wallet.end() || wallet.find(receiverID) == wallet.end()) {
setColor(12); cout << "Invalid wallet IDs.\n"; setColor(7); return;
}
if (senderID == receiverID || !isfinite(amount) || !isfinite(fee) ||
amount <= 0 || fee < 0 || sizeKB <= 0) {
setColor(14); cout << "Invalid transaction values.\n"; setColor(7); return;
}
double reserved = 0.0;
for (const auto &pending : mempool) {
if (pending.senderID == senderID) reserved += pending.amount + pending.fee;
}
if (wallet[senderID].second < reserved + amount + fee) {
setColor(12); cout << "Insufficient wallet balance.\n"; setColor(7); return;
}
// Step 1: Member 4 checks Network Flow capacity
if (!checkNetworkLiquidity(senderID, receiverID, amount)) {
setColor(12); cout << "Rejected: Insufficient network flow capacity.\n"; setColor(7);
return;
}
// Step 2: Add valid transaction to pending Mempool
Transaction tx = {senderID, receiverID, amount, fee, sizeKB, fee / sizeKB};
mempool.push_back(tx);
setColor(10);
cout << "Transaction added to Mempool! (Pending count: " << mempool.size() << ")\n";
setColor(7);
}
// Option 4: Shows all unmined transactions waiting in the Mempool
void ViewMempool() {
if (mempool.empty()) { cout << "\nMempool is empty.\n"; return; }
setColor(14); cout << "\n===== Pending Mempool Transactions =====\n"; setColor(7);
for (size_t i = 0; i < mempool.size(); i++) {
cout << i + 1 << ". " << mempool[i].senderID << " -> " << mempool[i].receiverID
<< " | Amt: " << mempool[i].amount << " BTC"
<< " | Fee: " << mempool[i].fee << " BTC"
<< " | Size: " << mempool[i].sizeKB << " KB"
<< " | Fee/KB: " << fixed << setprecision(2) << mempool[i].feePerKB << "\n";
}
}
// Option 5: Runs Member 2 (Merge Sort) -> Member 3 (Greedy) -> Member 1 (PoW)
void MineBlockFromMempool() {
if (mempool.empty()) {
setColor(14); cout << "\nMempool is empty. Create transactions first!\n"; setColor(7);
return;
}
// Step 1: Member 2 sorts pending transactions by highest fee/KB -> O(n log n)
mergeSortTransactions(mempool, 0, (int)mempool.size() - 1);
cout << "  [Member 2 - Unit II Merge Sort] Sorted mempool by fee/KB (O(n log n)).\n";
// Step 2: Member 3 packs up to 100 KB using Fractional Knapsack -> O(n)
PackedResult packed = packBlockFractionalKnapsack(mempool, blockCapacityKB);
cout << "  [Member 3 - Unit IV Greedy] Packed " << packed.usedCapacityKB << "/"
<< blockCapacityKB << " KB | Miner Fee Earned: "
<< fixed << setprecision(2) << packed.totalFeesEarned << " BTC\n";
// Step 3: Update wallet balances & build block transaction string
stringstream blockData;
vector<Transaction> undeliverable;
for (const auto &tx : packed.selectedTxns) {
double required = tx.amount + tx.fee;
if (wallet[tx.senderID].second >= required) {
wallet[tx.senderID].second -= tx.amount;
wallet[tx.senderID].second -= tx.fee;
wallet[tx.receiverID].second += tx.amount;
blockData << tx.senderID << "->" << tx.receiverID
<< ":" << fixed << setprecision(2) << tx.amount << "BTC("
<< tx.sizeKB << "KB) | ";
} else {
undeliverable.push_back(tx);
}
}
// Keep any leftover fractional transaction in mempool for next block
mempool = packed.leftoverTxns;
for (const auto &tx : undeliverable) mempool.push_back(tx);
// Step 4: Member 1 mines the block with Proof-of-Work -> O(16^d)
int newID = (int)chain.size();
Block newBlock(newID, blockData.str(), chain.back().getCurrentHash());
newBlock.mineBlock(defaultDifficulty, true);
chain.push_back(newBlock);
setColor(10);
cout << "Block #" << newID << " Mined Successfully! Remaining in Mempool: "
<< mempool.size() << "\n";
setColor(7);
}
// Option 6: Displays all mined blocks in the blockchain
void PrintChain() {
setColor(14); cout << "\n===== BLOCKCHAIN LEDGER =====\n"; setColor(7);
for (const auto &B : chain) {
cout << "Block ID:   " << B.getId() << "\n";
cout << "Data:       " << B.getData() << "\n";
cout << "Prev Hash:  " << B.getPrevHash().substr(0, 24) << "...\n";
cout << "Curr Hash:  " << B.getCurrentHash().substr(0, 24) << "...\n";
cout << "Nonce:      " << B.getNonce() << " | Difficulty: " << B.getStoredDifficulty() << "\n";
cout << "Timestamp:  " << B.getTimestamp();
cout << "---------------------------------\n";
}
}
// Option 7: Member 1 linear O(N * L) verification across all blocks
bool isChainValid() {
if (chain.empty()) return false;
if (chain[0].getCurrentHash() != chain[0].calculateHash()) {
setColor(12); cout << "Genesis block was tampered!\n"; setColor(7); return false;
}
for (size_t i = 1; i < chain.size(); ++i) {
// Check 1: Was this block's data modified?
if (chain[i].getCurrentHash() != chain[i].calculateHash()) {
setColor(12); cout << "Block " << chain[i].getId() << " was tampered!\n"; setColor(7);
return false;
}
// Check 2: Does prevHash still match the previous block's hash?
if (chain[i].getPrevHash() != chain[i - 1].getCurrentHash()) {
setColor(12); cout << "Broken hash link at Block " << chain[i].getId() << "!\n"; setColor(7);
return false;
}
}
return true;
}
// Option 8: Simulates an attacker changing data inside a mined block
void TamperBlock(int blockID, const string &newData) {
if (blockID <= 0 || blockID >= (int)chain.size()) {
setColor(12); cout << "Invalid Block ID.\n"; setColor(7); return;
}
chain[blockID].setData(newData);
setColor(14); cout << "Block " << blockID << " data modified!\n"; setColor(7);
}
// Option 9: Repairs broken chain by re-mining from 'startIndex' onward
void RemineFromBlock(int startIndex, int difficulty) {
if (startIndex <= 0 || startIndex >= (int)chain.size()) {
setColor(12); cout << "Invalid start index.\n"; setColor(7); return;
}
if (difficulty < 0) difficulty = 0;
if (difficulty > 5) difficulty = 5;
chain[startIndex].setPrevHash(chain[startIndex - 1].getCurrentHash());
chain[startIndex].mineBlock(difficulty, true);
for (size_t i = startIndex + 1; i < chain.size(); ++i) {
chain[i].setPrevHash(chain[i - 1].getCurrentHash());
chain[i].mineBlock(difficulty, true);
}
setColor(10); cout << "Re-mining complete.\n"; setColor(7);
}
// Option 10: Updates PoW difficulty (0 to 5)
void setDefaultDifficulty(int d) {
if (d < 0) d = 0;
if (d > 5) { d = 5; cout << "Capped at 5 for fast demo.\n"; }
defaultDifficulty = d;
cout << "Difficulty set to " << defaultDifficulty << ".\n";
}
int getDefaultDifficulty() const { return defaultDifficulty; }
// Option 11: Live Empirical Benchmark for 10/10 Viva Demonstration
void RunEmpiricalBenchmark() {
setColor(14);
cout << "\n===== DAA EMPIRICAL COMPLEXITY BENCHMARK =====\n";
setColor(7);
// 1. Member 1 Benchmark: Proof-of-Work Exponential Growth O(16^d)
cout << "\n[Member 1 - Unit I] Proof-of-Work Growth (Difficulty 1 to 4):\n";
for (int d = 1; d <= 4; d++) {
Block testBlock(99, "BenchmarkData", "0000");
auto start = high_resolution_clock::now();
testBlock.mineBlock(d, false);
auto stop = high_resolution_clock::now();
auto ms = duration_cast<milliseconds>(stop - start).count();
cout << "  Difficulty " << d << " -> Nonces tried: " << setw(7) << testBlock.getNonce()
<< " | Time: " << ms << " ms\n";
}
// 2. Member 2 Benchmark: Merge Sort Theta(n log n) vs Bubble Sort O(n^2)
cout << "\n[Member 2 - Unit II] Sorting 3,000 Mempool Transactions:\n";
vector<Transaction> pool1(3000);
for (int i = 0; i < 3000; i++) {
double f = (rand() % 100) + 1;
pool1[i] = {"WAL001", "WAL002", 10.0, f, 10, f / 10.0};
}
vector<Transaction> pool2 = pool1;
auto t1 = high_resolution_clock::now();
mergeSortTransactions(pool1, 0, (int)pool1.size() - 1);
auto t2 = high_resolution_clock::now();
for (size_t i = 0; i < pool2.size(); i++) {
for (size_t j = 0; j + 1 < pool2.size() - i; j++) {
if (pool2[j].feePerKB < pool2[j + 1].feePerKB)
swap(pool2[j], pool2[j + 1]);
}
}
auto t3 = high_resolution_clock::now();
cout << "  Merge Sort (Theta(n log n)): "
<< duration_cast<milliseconds>(t2 - t1).count() << " ms\n";
cout << "  Bubble Sort (O(n^2))       : "
<< duration_cast<milliseconds>(t3 - t2).count() << " ms\n";
// 3. Member 3 & 4 Summary
cout << "\n[Member 3 - Unit IV] Fractional Knapsack packs 100 KB block in O(n) after sort.\n";
cout << "[Member 4 - Unit V ] Ford-Fulkerson verifies Max-Flow liquidity in O(V * E^2).\n";
setColor(10);
cout << "==============================================\n";
setColor(7);
}
};
/* ================= MAIN MENU LOOP ================= */
int main() {
Blockchain BC;
int choice;
while (true) {
setColor(14);
cout << "\n===== DAA BLOCKCHAIN SIMULATOR (4-MEMBER EDITION) =====\n";
setColor(7);
cout << "1.  Register New User\n";
cout << "2.  View All Wallets\n";
cout << "3.  Create Transaction (Member 4: Network Flow Check)\n";
cout << "4.  View Pending Mempool\n";
cout << "5.  Mine Block (Member 2: Merge Sort -> Member 3: Greedy -> Member 1: PoW)\n";
cout << "6.  View Blockchain Ledger\n";
cout << "7.  Validate Blockchain (Member 1: O(N*L) Scan)\n";
cout << "8.  Tamper with a Block\n";
cout << "9.  Re-mine from a Block\n";
cout << "10. Set Mining Difficulty (Current: " << BC.getDefaultDifficulty() << ")\n";
cout << "11. Run DAA Empirical Benchmark (10/10 Viva Demo)\n";
cout << "0.  Exit\n";
cout << "-------------------------------------------------------\n";
cout << "Enter choice: ";
if (!(cin >> choice)) {
cin.clear();
cin.ignore(numeric_limits<streamsize>::max(), '\n');
cout << "Invalid choice.\n";
continue;
}
cin.ignore(numeric_limits<streamsize>::max(), '\n');
if (choice == 1) {
string name;
cout << "Enter Username: "; getline(cin, name);
BC.RegisterUser(name);
}
else if (choice == 2) { BC.PrintWallets(); }
else if (choice == 3) {
string sID, rID; double amt, fee; int sizeKB;
cout << "Sender Wallet ID (e.g., WAL001): ";   getline(cin, sID);
cout << "Receiver Wallet ID (e.g., WAL002): "; getline(cin, rID);
cout << "Amount (BTC): ";                      cin >> amt;
cout << "Miner Fee (BTC): ";                   cin >> fee;
cout << "Transaction Size (KB, e.g., 60): ";   cin >> sizeKB;
if (!cin || !isfinite(amt) || !isfinite(fee)) {
cin.clear();
cin.ignore(numeric_limits<streamsize>::max(), '\n');
cout << "Invalid transaction input.\n";
} else {
cin.ignore(numeric_limits<streamsize>::max(), '\n');
BC.CreateTransaction(sID, rID, amt, fee, sizeKB);
}
}
else if (choice == 4) { BC.ViewMempool(); }
else if (choice == 5) { BC.MineBlockFromMempool(); }
else if (choice == 6) { BC.PrintChain(); }
else if (choice == 7) {
if (BC.isChainValid()) { setColor(10); cout << "Blockchain is VALID.\n"; }
else { setColor(12); cout << "Blockchain COMPROMISED!\n"; }
setColor(7);
}
else if (choice == 8) {
int id; string fakeData;
cout << "Block ID to tamper: "; cin >> id;
if (!cin) {
cin.clear();
cin.ignore(numeric_limits<streamsize>::max(), '\n');
cout << "Invalid Block ID.\n";
} else {
cin.ignore(numeric_limits<streamsize>::max(), '\n');
cout << "New fake data: ";      getline(cin, fakeData);
BC.TamperBlock(id, fakeData);
}
}
else if (choice == 9) {
int start, diff;
cout << "Start Block ID: ";   cin >> start;
cout << "Difficulty (1-4): "; cin >> diff;
if (!cin) {
cin.clear();
cin.ignore(numeric_limits<streamsize>::max(), '\n');
cout << "Invalid re-mining input.\n";
} else {
cin.ignore(numeric_limits<streamsize>::max(), '\n');
BC.RemineFromBlock(start, diff);
}
}
else if (choice == 10) {
int d; cout << "Set difficulty (0-5): "; cin >> d;
if (!cin) {
cin.clear();
cin.ignore(numeric_limits<streamsize>::max(), '\n');
cout << "Invalid difficulty input.\n";
} else {
cin.ignore(numeric_limits<streamsize>::max(), '\n');
BC.setDefaultDifficulty(d);
}
}
else if (choice == 11) { BC.RunEmpiricalBenchmark(); }
else if (choice == 0)  { break; }
else { cout << "Invalid choice.\n"; }
}
return 0;
}