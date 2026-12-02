#include <iostream>
#include <string>
#include <vector>
#include <ctime>
#include <map>
#include <sstream>
#include <iomanip>
#include <cstdlib>
#ifdef _WIN32
  #include <windows.h>
#else
  #include <unistd.h>
#endif

using namespace std;

/* ---------- Cross-platform delay ---------- */
void delay(int ms) {
#ifdef _WIN32
    Sleep(ms);
#else
    usleep(ms * 1000);
#endif
}

/* ---------- Color utility ---------- */
void setColor(int color)
{
#ifdef _WIN32
    HANDLE hConsole = GetStdHandle(STD_OUTPUT_HANDLE);
    SetConsoleTextAttribute(hConsole, color);
#else
    if (color == 10)      cout << "\033[1;32m"; // green
    else if (color == 12) cout << "\033[1;31m"; // red
    else if (color == 14) cout << "\033[1;33m"; // yellow
    else                  cout << "\033[0m";    // reset
#endif
}

/* ---------- Simple SHA256-like placeholder (deterministic) ---------- */
string sha256(const string &input)
{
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

/* ---------- Cinematic startup ---------- */
void showStartupSequence()
{
#ifdef _WIN32
    SetConsoleOutputCP(CP_UTF8);
#endif
    srand((unsigned)time(0));

    setColor(14);
    cout << "\n============================================\n";
    cout << "    ⚡ BOOTING BLOCKCHAIN SYSTEM ⚡\n";
    cout << "============================================\n";
    setColor(7); delay(700);

    setColor(14); cout << "🔧 Initializing cryptographic modules..."; setColor(7);
    delay(700); cout << " ✅\n"; delay(400);

    setColor(14); cout << "⚙️  Calibrating hash engines..."; setColor(7);
    delay(900); cout << " ✅\n"; delay(400);

    setColor(14); cout << "🔗 Linking nodes with distributed ledger..."; setColor(7);
    delay(800); cout << " ✅\n"; delay(400);

    setColor(14); cout << "🧱 Synchronizing blockchain memory..."; setColor(7);
    delay(900); cout << " ✅\n"; delay(400);

    setColor(14); cout << "💡 Activating Proof-of-Work protocols..."; setColor(7);
    delay(900); cout << " ✅\n"; delay(400);

    setColor(14); cout << "🛰️  Establishing secure peer connections..."; setColor(7);
    delay(900); cout << " ✅\n"; delay(400);

    setColor(14); cout << "🧠 Running integrity diagnostics..."; setColor(7);
    delay(900); cout << " ✅\n"; delay(500);

    setColor(14);
    cout << "🚀 Reactor startup sequence complete.\n";
    cout << "🔋 System Status: NOMINAL\n";
    cout << "🧾 Blockchain Core Online.\n";
    setColor(7);
#ifdef _WIN32
    Beep(900, 100); Beep(1200, 150); Beep(1500, 180);
#endif
    delay(800);
    cout << "\nPress ENTER to initialize Genesis Block mining...\n";
    cin.get();
}

/* ========================= BLOCK ========================= */
class Block
{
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
        : id(id), data(data), prevHash(prevHash)
    {
        time_t now = time(0);
        timestamp = ctime(&now); // human readable
        currentHash = calculateHash(); // pre-mine hash (nonce=0)
    }

    string calculateHash() const {
        return sha256(to_string(id) + data + prevHash + timestamp + to_string(nonce));
    }

    void mineBlock(int difficulty, bool showProgress = true)
    {
        powDifficulty = difficulty;
        nonce = 0;
        while (true)
        {
            currentHash = calculateHash();
            if (hasLeadingZeros(currentHash, difficulty)) break;
            ++nonce;
            if (showProgress && (nonce % 30000 == 0)) {
                cout << "   ⛏️  Trying nonce " << nonce
                     << " → " << currentHash.substr(0, (size_t)max(8, difficulty))
                     << "...\r" << flush;
            }
        }
        if (showProgress) cout << "\n";
    }

    // Getters
    int getId() const { return id; }
    string getData() const { return data; }
    string getTimestamp() const { return timestamp; }
    string getPrevHash() const { return prevHash; }
    string getCurrentHash() const { return currentHash; }
    long long getNonce() const { return nonce; }
    int getStoredDifficulty() const { return powDifficulty; }

    // For chain ops
    void setPrevHash(const string &h) { prevHash = h; }
    // Tamper: DO NOT recompute hash here
    void setData(const string &newData) { data = newData; }
};

/* ======================= BLOCKCHAIN ======================= */
class Blockchain
{
private:
    vector<Block> chain;
    int walletCounter = 1;
    int defaultDifficulty = 2; // menu-controlled
    Block createGenesisBlock() { return Block(0, "Genesis Block", "0"); }

public:
    // walletID -> (username, balance)
    map<string, pair<string, double>> wallet;

    Blockchain()
    {
        chain.push_back(createGenesisBlock());
        cout << "⛏️  Mining Genesis Block (difficulty 1)...\n";
        chain[0].mineBlock(1, false);
        cout << "   ✔ Genesis hash: " << chain[0].getCurrentHash().substr(0, 16) << "...\n";
    }

    /* ----- Users ----- */
    void RegisterUser(const string &username)
    {
        stringstream ss;
        ss << "WAL" << setw(3) << setfill('0') << walletCounter++;
        string walletID = ss.str();
        wallet[walletID] = make_pair(username, 100.0);

        setColor(10);
        cout << "\n✅ User Registered Successfully!\n";
        setColor(14);
        cout << "Name: " << username << "\nWallet ID: " << walletID
             << "\nInitial Balance: 100 BTC\n";
        cout << "---------------------------------\n";
        setColor(7);
    }

    void PrintWallets()
    {
        if (wallet.empty()) { setColor(14); cout << "\n⚠️  No users registered yet.\n"; setColor(7); return; }
        setColor(14); cout << "\n===== 🪙 Registered Wallets =====\n"; setColor(7);
        for (auto &p : wallet) {
            cout << "🔹 Wallet ID: " << p.first
                 << " | 👤 Name: " << p.second.first
                 << " | 💰 Balance: " << p.second.second << " BTC\n";
        }
        cout << "-------------------------------\n";
    }

    /* ----- Transactions (mines a new block) ----- */
    void AddTransaction(const string &senderID, const string &receiverID, double amount)
    {
        if (wallet.find(senderID) == wallet.end() || wallet.find(receiverID) == wallet.end()) {
            setColor(12); cout << "❌ Invalid wallet IDs.\n"; setColor(7); return;
        }
        if (senderID == receiverID || amount <= 0) {
            setColor(14); cout << "⚠️  Invalid transaction parameters.\n"; setColor(7); return;
        }
        if (wallet[senderID].second < amount) {
            setColor(12); cout << "💸 Insufficient balance.\n"; setColor(7); return;
        }

        wallet[senderID].second  -= amount;
        wallet[receiverID].second += amount;

        string tx = wallet[senderID].first + " (" + senderID + ") pays " +
                    wallet[receiverID].first + " (" + receiverID + ") " +
                    to_string(amount) + " BTC";

        int newID = (int)chain.size();
        string prev = chain.back().getCurrentHash();
        Block newBlock(newID, tx, prev);

        cout << "⛏️  Mining Block " << newID << " (difficulty " << defaultDifficulty << ")...\n";
        newBlock.mineBlock(defaultDifficulty, true);
        chain.push_back(newBlock);

        setColor(10); cout << "✅ Transaction Successful & Block Mined!\n"; setColor(7);
    }

    /* ----- Print chain ----- */
    void PrintChain()
    {
        setColor(14); cout << "\n===== 🧱 BLOCKCHAIN LEDGER =====\n"; setColor(7);
        for (const auto &B : chain)
        {
            cout << "🧩 Block ID:   " << B.getId() << "\n";
            cout << "📄 Data:       " << B.getData() << "\n";
            cout << "🔗 Prev Hash:  " << B.getPrevHash() << "\n";
            cout << "🧾 Curr Hash:  " << B.getCurrentHash() << "\n";
            cout << "🔢 Nonce:      " << B.getNonce() << "\n";
            cout << "🎯 Difficulty: " << B.getStoredDifficulty() << "\n";
            cout << "🕒 Timestamp:  " << B.getTimestamp();
            cout << "---------------------------------\n";
        }
    }

    /* ----- Validate chain (hash, linkage, PoW) ----- */
    bool isChainValid(bool checkPow = true)
    {
        for (size_t i = 1; i < chain.size(); ++i)
        {
            const Block &curr = chain[i];
            const Block &prev = chain[i - 1];

            // Hash integrity
            if (curr.getCurrentHash() != curr.calculateHash()) {
                setColor(12); cout << "⚠️ Block " << curr.getId() << " has been tampered! (hash mismatch)\n"; setColor(7);
                return false;
            }
            // Linkage
            if (curr.getPrevHash() != prev.getCurrentHash()) {
                setColor(12); cout << "⚠️ Link broken: Block " << curr.getId()
                                   << " prevHash != Block " << prev.getId() << " currentHash\n"; setColor(7);
                return false;
            }
            // PoW check
            if (checkPow) {
                int d = curr.getStoredDifficulty();
                if (d > 0) {
                    string h = curr.getCurrentHash();
                    bool ok = true;
                    for (int k = 0; k < d; ++k) if (k >= (int)h.size() || h[k] != '0') { ok = false; break; }
                    if (!ok) {
                        setColor(12); cout << "⚠️ Block " << curr.getId() << " fails PoW target (" << d << " zeros).\n"; setColor(7);
                        return false;
                    }
                }
            }
        }
        return true;
    }

    /* ----- Tamper with a block ----- */
    void TamperBlock(int blockID, const string &newData)
    {
        if (blockID <= 0 || blockID >= (int)chain.size()) {
            setColor(12); cout << "❌ Invalid Block ID (cannot tamper Genesis or non-existent).\n"; setColor(7);
            return;
        }
        setColor(14); cout << "\n⚠️  WARNING: Tampering with Block " << blockID << "...\n"; setColor(12);
        chain[blockID].setData(newData); // DO NOT recompute hash here
        cout << "🧨 Block " << blockID << " has been modified (hash not updated)!\n";
        setColor(7);
    }

    /* ----- Re-mine from a block (simulate attacker fixing chain) ----- */
    void RemineFromBlock(int startIndex, int difficulty)
    {
        if (startIndex <= 0 || startIndex >= (int)chain.size()) {
            setColor(12); cout << "❌ Invalid start index for re-mining.\n"; setColor(7);
            return;
        }

        cout << "⛏️  Re-mining from Block " << startIndex
             << " with difficulty " << difficulty << "...\n";

        // Re-mine start block (prevHash stays same)
        chain[startIndex].mineBlock(difficulty, true);
        cout << "   ✔ Re-mined Block " << chain[startIndex].getId()
             << " | New hash: " << chain[startIndex].getCurrentHash().substr(0, 16)
             << " | Nonce: " << chain[startIndex].getNonce() << "\n";

        // Update and re-mine subsequent blocks
        for (size_t i = startIndex + 1; i < chain.size(); ++i)
        {
            chain[i].setPrevHash(chain[i - 1].getCurrentHash());
            chain[i].mineBlock(difficulty, true);
            cout << "   ✔ Re-mined Block " << chain[i].getId()
                 << " | New hash: " << chain[i].getCurrentHash().substr(0, 16)
                 << " | Nonce: " << chain[i].getNonce() << "\n";
        }

        setColor(10); cout << "✅ Re-mining complete.\n"; setColor(7);
    }

    /* ----- Difficulty with cinematic overload ----- */
    void setDefaultDifficulty(int d)
    {
        if (d < 0) d = 0;
        if (d > 100) d = 100;

        if (d > 5)
        {
            setColor(12);
            cout << "\n🚨⚠️  CRITICAL SYSTEM WARNING ⚠️🚨\n";
            cout << "---------------------------------------------\n";
            cout << "   ⚡ MINING REACTOR OVERLOAD DETECTED ⚡\n";
            cout << "---------------------------------------------\n";
            delay(700);

            setColor(14);
            cout << "Difficulty Level: " << d << "\n"; delay(700);
            cout << "Hash Reactor Load: " << d * 500 << "% ⚙️\n"; delay(700);
            cout << "Core Temperature: " << (80 + d * 3) << "°C 🔥\n"; delay(700);
            cout << "CPU Stability: CRITICAL 🧠💀\n\n"; delay(900);

            setColor(12);
            cout << "⚠️  Initiating emergency safety protocols...\n"; delay(700);
            cout << "   - Throttling power cores...\n"; delay(700);
            cout << "   - Engaging thermal shields...\n"; delay(700);
            cout << "   - Verifying computational integrity...\n\n"; delay(700);

            cout << "💣  Reactor detonation sequence armed in ";
            for (int i = 5; i >= 1; --i) {
#ifdef _WIN32
                Beep(1000 + (i * 100), 200);
#endif
                cout << i << "... " << flush;
                delay(800);
            }
#ifdef _WIN32
            Beep(400, 600);
#endif
            cout << "\n💥 OVERLOAD ABORTED. Returning to safe mining mode.\n"; delay(700);
            setColor(10); cout << "✅ Safety protocol executed successfully.\n"; setColor(7); delay(700);

            d = 5; // auto-reset to 5
        }

        defaultDifficulty = d;
        cout << "\n🛠️  Default mining difficulty set to " << defaultDifficulty << ".\n";
    }

    int getDefaultDifficulty() const { return defaultDifficulty; }
};

/* ========================== MAIN ========================== */
int main()
{
    showStartupSequence();

    Blockchain BC;

    int choice;
    while (true)
    {
        setColor(14);
        cout << "\n===== ⚡ BLOCKCHAIN REACTOR SIMULATOR (PoW) ⚡ =====\n";
        setColor(7);
        cout << "1️⃣  Register New User\n";
        cout << "2️⃣  View All Wallets\n";
        cout << "3️⃣  Make a Transaction (mines a new block)\n";
        cout << "4️⃣  View Blockchain\n";
        cout << "5️⃣  Validate Blockchain\n";
        cout << "6️⃣  Tamper with a Block\n";
        cout << "7️⃣  Re-mine from a Block (simulate PoW)\n";
        cout << "8️⃣  Set Mining Difficulty (now: " << BC.getDefaultDifficulty() << ")\n";
        cout << "9️⃣  Exit Reactor\n";
        cout << "-------------------------------------------\n";
        cout << "Enter choice: ";
        if (!(cin >> choice)) break;
        cin.ignore();

        if (choice == 1)
        {
            string name; cout << "Enter Username: "; getline(cin, name);
            BC.RegisterUser(name);
        }
        else if (choice == 2)
        {
            BC.PrintWallets();
        }
        else if (choice == 3)
        {
            string sID, rID; double amt;
            cout << "Sender Wallet ID: ";   getline(cin, sID);
            cout << "Receiver Wallet ID: "; getline(cin, rID);
            cout << "Amount: ";             cin >> amt; cin.ignore();
            BC.AddTransaction(sID, rID, amt);
        }
        else if (choice == 4)
        {
            BC.PrintChain();
        }
        else if (choice == 5)
        {
            cout << "\n🔍 Validating Blockchain Integrity...\n";
            if (BC.isChainValid(true)) { setColor(10); cout << "✅ Blockchain is VALID. No tampering detected.\n"; }
            else                        { setColor(12); cout << "❌ Blockchain integrity compromised!\n"; }
            setColor(7);
        }
        else if (choice == 6)
        {
            int id; string fakeData;
            cout << "Enter Block ID to tamper with: "; cin >> id; cin.ignore();
            cout << "Enter new (fake) data: "; getline(cin, fakeData);
            BC.TamperBlock(id, fakeData);
        }
        else if (choice == 7)
        {
            int start, diff;
            cout << "Enter start Block ID to re-mine from: "; cin >> start;
            cout << "Enter difficulty (1–4 recommended): ";   cin >> diff; cin.ignore();
            BC.RemineFromBlock(start, diff);
        }
        else if (choice == 8)
        {
            int d; cout << "Set difficulty (0–10): "; cin >> d; cin.ignore();
            BC.setDefaultDifficulty(d);
        }
        else if (choice == 9)
        {
            setColor(14);
            cout << "\n🧊 Shutting down blockchain reactor...\n"; delay(800);
            cout << "🔻 Deactivating hash engines...\n"; delay(800);
            cout << "💤 Cooling reactor core...\n"; delay(800);
            cout << "🛰️  Disconnecting nodes...\n"; delay(800);
            cout << "✅ Reactor shutdown complete.\n"; setColor(7);
            break;
        }
        else
        {
            cout << "❌ Invalid choice.\n";
        }
    }

    return 0;
}
