#include <iostream>
#include <string>
#include <vector>
#include <ctime>
#include <map>
#include <sstream>
#include <iomanip>
#include <cstdlib>
#include <chrono>
#include <queue>
#include <algorithm>
#include <climits>

#ifdef _WIN32
  #include <windows.h>
#else
  #include <unistd.h>
#endif

using namespace std;
using namespace std::chrono;

/* ================= UTILITIES ================= */
void delay(int ms) {
#ifdef _WIN32
    Sleep(ms);
#else
    usleep(ms * 1000);
#endif
}

void setColor(int color) {
#ifdef _WIN32
    HANDLE hConsole = GetStdHandle(STD_OUTPUT_HANDLE);
    SetConsoleTextAttribute(hConsole, color);
#else
    if (color == 10)      cout << "\033[1;32m"; // Green
    else if (color == 12) cout << "\033[1;31m"; // Red
    else if (color == 14) cout << "\033[1;33m"; // Yellow
    else                  cout << "\033[0m";    // Reset
#endif
}

/* ================= UNIT 1: CUSTOM HASH & COMPLEXITY ================= */
// Time Complexity: O(L) where L is input string length
string customHash(const string &input) {
    const char *hex = "0123456789abcdef";
    stringstream ss;
    unsigned long h = 0xABCDEFu;
    for (unsigned char c : input) {
        h ^= ((h << 5) + c + (h >> 2));
        h &= 0x7FFFFFFFu;
    }
    for (int i = 0; i < 64; ++i) {
        h ^= (h << 3) ^ (h >> 1) ^ (i * 2654435761u);
        ss << hex[(h >> (i % 24)) & 0xF];
    }
    return ss.str();
}

/* ================= DATA STRUCTURES ================= */
struct Transaction {
    string sender;
    string receiver;
    double amount;
    double fee;
    int weight;
};

/* ================= UNIT 2: DIVIDE AND CONQUER (MERGE SORT) ================= */
// Sorts transactions by fee descending. Time: O(N log N)
void merge(vector<Transaction>& arr, int left, int mid, int right) {
    int n1 = mid - left + 1;
    int n2 = right - mid;
    vector<Transaction> L(n1), R(n2);
    for (int i = 0; i < n1; i++) L[i] = arr[left + i];
    for (int j = 0; j < n2; j++) R[j] = arr[mid + 1 + j];
    
    int i = 0, j = 0, k = left;
    while (i < n1 && j < n2) {
        if (L[i].fee >= R[j].fee) { arr[k] = L[i]; i++; }
        else { arr[k] = R[j]; j++; }
        k++;
    }
    while (i < n1) { arr[k] = L[i]; i++; k++; }
    while (j < n2) { arr[k] = R[j]; j++; k++; }
}

void mergeSort(vector<Transaction>& arr, int left, int right) {
    if (left < right) {
        int mid = left + (right - left) / 2;
        mergeSort(arr, left, mid);
        mergeSort(arr, mid + 1, right);
        merge(arr, left, mid, right);
    }
}

/* ================= UNIT 3: DYNAMIC PROGRAMMING (0/1 KNAPSACK) ================= */
// Selects optimal transactions for a given block capacity. Time: O(N * W)
int knapsackDP(vector<Transaction>& txns, int capacity) {
    int n = txns.size();
    vector<vector<int>> dp(n + 1, vector<int>(capacity + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= capacity; w++) {
            if (txns[i - 1].weight <= w) {
                dp[i][w] = max(dp[i - 1][w], (int)txns[i - 1].fee + dp[i - 1][w - txns[i - 1].weight]);
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }
    return dp[n][capacity];
}

/* ================= UNIT 4: BACKTRACKING (N-QUEENS) ================= */
// Used as a mining authorization puzzle. Worst Case: O(N!)
bool isSafe(int board[], int row, int col, int N) {
    for (int i = 0; i < row; i++) {
        if (board[i] == col || abs(board[i] - col) == abs(i - row))
            return false;
    }
    return true;
}

bool solveNQueens(int board[], int row, int N) {
    if (row == N) return true;
    for (int col = 0; col < N; col++) {
        if (isSafe(board, row, col, N)) {
            board[row] = col;
            if (solveNQueens(board, row + 1, N)) return true;
            board[row] = -1; // Backtrack
        }
    }
    return false;
}

void unlockMiningPuzzle() {
    int N = 4;
    int board[4] = {-1, -1, -1, -1};
    cout << "  [Backtracking] Solving 4-Queens to authorize mining...\n";
    if (solveNQueens(board, 0, N)) {
        cout << "  [Backtracking] Puzzle Solved! Mining Authorized.\n";
    }
}

/* ================= UNIT 5: NETWORK FLOW (BFS / FORD-FULKERSON) ================= */
bool bfs(vector<vector<int>>& rGraph, int s, int t, vector<int>& parent, int V) {
    vector<bool> visited(V, false);
    queue<int> q;
    q.push(s);
    visited[s] = true;
    parent[s] = -1;

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v = 0; v < V; v++) {
            if (!visited[v] && rGraph[u][v] > 0) {
                if (v == t) {
                    parent[v] = u;
                    return true;
                }
                q.push(v);
                parent[v] = u;
                visited[v] = true;
            }
        }
    }
    return false;
}

bool fordFulkerson(vector<vector<int>>& graph, int s, int t, int V) {
    vector<vector<int>> rGraph = graph;
    vector<int> parent(V);
    int max_flow = 0;
    while (bfs(rGraph, s, t, parent, V)) {
        int path_flow = INT_MAX;
        for (int v = t; v != s; v = parent[v]) {
            int u = parent[v];
            path_flow = min(path_flow, rGraph[u][v]);
        }
        for (int v = t; v != s; v = parent[v]) {
            int u = parent[v];
            rGraph[u][v] -= path_flow;
            rGraph[v][u] += path_flow;
        }
        max_flow += path_flow;
    }
    return max_flow > 0;
}

/* ================= BLOCK CLASS ================= */
class Block {
private:
    int id;
    string data;
    string timestamp;
    string prevHash;
    string currentHash;
    long long nonce = 0;
    int powDifficulty = 0;

    bool hasLeadingZeros(const string &hash, int difficulty) const {
        if (difficulty <= 0) return true;
        if ((int)hash.size() < difficulty) return false;
        for (int i = 0; i < difficulty; ++i)
            if (hash[i] != '0') return false;
        return true;
    }

public:
    Block(int id, const string &data, const string &prevHash)
        : id(id), data(data), prevHash(prevHash) {
        time_t now = time(0);
        timestamp = ctime(&now);
        currentHash = calculateHash();
    }

    string calculateHash() const {
        return customHash(to_string(id) + data + prevHash + timestamp + to_string(nonce));
    }

    // Unit 1: Time Complexity O(2^d)
    void mineBlock(int difficulty, bool showProgress = true) {
        powDifficulty = difficulty;
        nonce = 0;
        auto start = high_resolution_clock::now();
        
        while (true) {
            currentHash = calculateHash();
            if (hasLeadingZeros(currentHash, difficulty)) break;
            ++nonce;
        }
        
        auto stop = high_resolution_clock::now();
        auto duration = duration_cast<milliseconds>(stop - start);
        
        if (showProgress) {
            cout << "  [PoW] Mined in " << duration.count() << " ms. Nonce: " << nonce << "\n";
        }
    }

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

/* ================= BLOCKCHAIN CLASS ================= */
class Blockchain {
private:
    vector<Block> chain;
    int walletCounter = 1;
    int defaultDifficulty = 2;
    
    Block createGenesisBlock() { return Block(0, "Genesis Block", "0"); }

public:
    map<string, pair<string, double>> wallet;

    Blockchain() {
        chain.push_back(createGenesisBlock());
        cout << "Mining Genesis Block (difficulty 1)...\n";
        chain[0].mineBlock(1, false);
        cout << "Genesis hash: " << chain[0].getCurrentHash().substr(0, 16) << "...\n";
    }

    void RegisterUser(const string &username) {
        stringstream ss;
        ss << "WAL" << setw(3) << setfill('0') << walletCounter++;
        string walletID = ss.str();
        wallet[walletID] = make_pair(username, 100.0);

        setColor(10);
        cout << "\nUser Registered Successfully!\n";
        setColor(14);
        cout << "Name: " << username << "\nWallet ID: " << walletID
             << "\nInitial Balance: 100 BTC\n";
        setColor(7);
    }

    void PrintWallets() {
        if (wallet.empty()) { cout << "\nNo users registered yet.\n"; return; }
        setColor(14); cout << "\n===== Registered Wallets =====\n"; setColor(7);
        for (auto &p : wallet) {
            cout << "Wallet ID: " << p.first
                 << " | Name: " << p.second.first
                 << " | Balance: " << p.second.second << " BTC\n";
        }
    }

    // Unit 5: Network Flow Check
    bool checkTransactionPath(const string& senderID, const string& receiverID) {
        int V = wallet.size();
        if (V < 2) return true; 
        
        vector<vector<int>> graph(V, vector<int>(V, 0));
        int s = 0, t = 1; 
        int idx = 0;
        for(auto &w : wallet) {
            if(w.first == senderID) s = idx;
            if(w.first == receiverID) t = idx;
            idx++;
        }
        
        for(int i=0; i<V; i++) {
            for(int j=0; j<V; j++) {
                if(i != j) graph[i][j] = 1; 
            }
        }
        
        return fordFulkerson(graph, s, t, V);
    }

    void AddTransaction(const string &senderID, const string &receiverID, double amount) {
        if (wallet.find(senderID) == wallet.end() || wallet.find(receiverID) == wallet.end()) {
            setColor(12); cout << "Invalid wallet IDs.\n"; setColor(7); return;
        }
        if (senderID == receiverID || amount <= 0) {
            setColor(14); cout << "Invalid transaction parameters.\n"; setColor(7); return;
        }
        if (wallet[senderID].second < amount) {
            setColor(12); cout << "Insufficient balance.\n"; setColor(7); return;
        }

        // Unit 5 Integration
        if (!checkTransactionPath(senderID, receiverID)) {
            setColor(12); cout << "Network Flow Error: No valid path.\n"; setColor(7);
            return;
        }

        // Unit 2 & 3 Integration
        vector<Transaction> txPool;
        txPool.push_back({senderID, receiverID, amount, amount * 0.01, (int)amount});
        txPool.push_back({senderID, receiverID, amount * 0.5, amount * 0.005, (int)(amount * 0.5)});
        
        // Unit 2: Merge Sort
        mergeSort(txPool, 0, txPool.size() - 1);
        cout << "  [Divide & Conquer] Transactions sorted by fee using Merge Sort (O(n log n)).\n";
        
        // Unit 3: Knapsack DP
        int blockCapacity = (int)(amount * 1.5);
        int maxFee = knapsackDP(txPool, blockCapacity);
        cout << "  [DP Knapsack] Optimal fee for capacity " << blockCapacity 
             << " is: " << maxFee << "\n";

        wallet[senderID].second  -= amount;
        wallet[receiverID].second += amount;

        string tx = wallet[senderID].first + " (" + senderID + ") pays " +
                    wallet[receiverID].first + " (" + receiverID + ") " +
                    to_string(amount) + " BTC";

        // Unit 4: Backtracking
        unlockMiningPuzzle();

        int newID = (int)chain.size();
        string prev = chain.back().getCurrentHash();
        Block newBlock(newID, tx, prev);

        cout << "Mining Block " << newID << " (difficulty " << defaultDifficulty << ")...\n";
        newBlock.mineBlock(defaultDifficulty, true);
        chain.push_back(newBlock);

        setColor(10); cout << "Transaction Successful & Block Mined!\n"; setColor(7);
    }

    void PrintChain() {
        setColor(14); cout << "\n===== BLOCKCHAIN LEDGER =====\n"; setColor(7);
        for (const auto &B : chain) {
            cout << "Block ID:   " << B.getId() << "\n";
            cout << "Data:       " << B.getData() << "\n";
            cout << "Prev Hash:  " << B.getPrevHash() << "\n";
            cout << "Curr Hash:  " << B.getCurrentHash() << "\n";
            cout << "Nonce:      " << B.getNonce() << "\n";
            cout << "Difficulty: " << B.getStoredDifficulty() << "\n";
            cout << "Timestamp:  " << B.getTimestamp();
            cout << "---------------------------------\n";
        }
    }

    bool isChainValid(bool checkPow = true) {
        for (size_t i = 1; i < chain.size(); ++i) {
            const Block &curr = chain[i];
            const Block &prev = chain[i - 1];

            if (curr.getCurrentHash() != curr.calculateHash()) {
                setColor(12); cout << "Block " << curr.getId() << " tampered!\n"; setColor(7);
                return false;
            }
            if (curr.getPrevHash() != prev.getCurrentHash()) {
                setColor(12); cout << "Link broken at Block " << curr.getId() << "\n"; setColor(7);
                return false;
            }
            if (checkPow) {
                int d = curr.getStoredDifficulty();
                if (d > 0) {
                    string h = curr.getCurrentHash();
                    for (int k = 0; k < d; ++k) if (k >= (int)h.size() || h[k] != '0') { 
                        setColor(12); cout << "Block " << curr.getId() << " fails PoW.\n"; setColor(7);
                        return false;
                    }
                }
            }
        }
        return true;
    }

    void TamperBlock(int blockID, const string &newData) {
        if (blockID <= 0 || blockID >= (int)chain.size()) {
            setColor(12); cout << "Invalid Block ID.\n"; setColor(7); return;
        }
        setColor(14); cout << "\nTampering with Block " << blockID << "...\n"; setColor(12);
        chain[blockID].setData(newData);
        setColor(7);
    }

    void RemineFromBlock(int startIndex, int difficulty) {
        if (startIndex <= 0 || startIndex >= (int)chain.size()) {
            setColor(12); cout << "Invalid start index.\n"; setColor(7); return;
        }
        chain[startIndex].mineBlock(difficulty, true);
        for (size_t i = startIndex + 1; i < chain.size(); ++i) {
            chain[i].setPrevHash(chain[i - 1].getCurrentHash());
            chain[i].mineBlock(difficulty, true);
        }
        setColor(10); cout << "Re-mining complete.\n"; setColor(7);
    }

    void setDefaultDifficulty(int d) {
        if (d < 0) d = 0;
        if (d > 5) { d = 5; cout << "Capped at 5 to prevent long waits.\n"; }
        defaultDifficulty = d;
        cout << "Default difficulty set to " << defaultDifficulty << ".\n";
    }

    int getDefaultDifficulty() const { return defaultDifficulty; }
};

/* ================= MAIN ================= */
int main() {
    Blockchain BC;
    int choice;
    while (true) {
        setColor(14);
        cout << "\n===== BLOCKCHAIN SIMULATOR=====\n";
        setColor(7);
        cout << "1. Register New User\n";
        cout << "2. View All Wallets\n";
        cout << "3. Make a Transaction\n";
        cout << "4. View Blockchain\n";
        cout << "5. Validate Blockchain\n";
        cout << "6. Tamper with a Block\n";
        cout << "7. Re-mine from a Block\n";
        cout << "8. Set Mining Difficulty (now: " << BC.getDefaultDifficulty() << ")\n";
        cout << "9. Exit\n";
        cout << "-------------------------------------------\n";
        cout << "Enter choice: ";
        if (!(cin >> choice)) break;
        cin.ignore();

        if (choice == 1) {
            string name; cout << "Enter Username: "; getline(cin, name);
            BC.RegisterUser(name);
        }
        else if (choice == 2) { BC.PrintWallets(); }
        else if (choice == 3) {
            string sID, rID; double amt;
            cout << "Sender Wallet ID: ";   getline(cin, sID);
            cout << "Receiver Wallet ID: "; getline(cin, rID);
            cout << "Amount: ";             cin >> amt; cin.ignore();
            BC.AddTransaction(sID, rID, amt);
        }
        else if (choice == 4) { BC.PrintChain(); }
        else if (choice == 5) {
            if (BC.isChainValid(true)) { setColor(10); cout << "Blockchain is VALID.\n"; }
            else { setColor(12); cout << "Blockchain compromised!\n"; }
            setColor(7);
        }
        else if (choice == 6) {
            int id; string fakeData;
            cout << "Block ID: "; cin >> id; cin.ignore();
            cout << "New fake data: "; getline(cin, fakeData);
            BC.TamperBlock(id, fakeData);
        }
        else if (choice == 7) {
            int start, diff;
            cout << "Start Block ID: "; cin >> start;
            cout << "Difficulty (1-3): "; cin >> diff; cin.ignore();
            BC.RemineFromBlock(start, diff);
        }
        else if (choice == 8) {
            int d; cout << "Set difficulty (0-5): "; cin >> d; cin.ignore();
            BC.setDefaultDifficulty(d);
        }
        else if (choice == 9) { break; }
        else { cout << "Invalid choice.\n"; }
    }
    return 0;
}