(() => {
  'use strict';

  /* ============================================================================
     MEMBER 1 START: UNIT-I (ASYMPTOTIC COMPLEXITY & CUSTOM HASHING)
     Matches customHash() in Blockchain_Simulation.cpp (Lines 56-74)
     Time Complexity: O(L) where L = input string length
     ============================================================================ */
  const HEX_CHARS = '0123456789abcdef';

  function customHash(input) {
    let hashVal = 0xABCDEF >>> 0;

    // Step 1: Loop through every character of input string -> O(L)
    for (let idx = 0; idx < input.length; idx++) {
      const c = input.charCodeAt(idx) & 0xFF;
      const term = (((hashVal << 5) >>> 0) + c + (hashVal >>> 2)) >>> 0;
      hashVal = ((hashVal ^ term) & 0x7FFFFFFF) >>> 0;
    }

    // Step 2: Generate fixed 64-character hex fingerprint -> O(1)
    let out = '';
    for (let i = 0; i < 64; i++) {
      const mixed = Math.imul(i, 2654435761) >>> 0;
      hashVal = (hashVal ^ ((hashVal << 3) >>> 0) ^ (hashVal >>> 1) ^ mixed) >>> 0;
      out += HEX_CHARS[(hashVal >>> (i % 24)) & 0xF];
    }
    return out;
  }

  /* ============================================================================
     MEMBER 2 START: UNIT-II (DIVIDE AND CONQUER - MERGE SORT)
     Matches mergeTransactions() & mergeSortTransactions() (Lines 88-123)
     Recurrence: T(n) = 2T(n/2) + O(n) -> Theta(n log n)
     ============================================================================ */
  function mergeTransactions(arr, left, mid, right) {
    const n1 = mid - left + 1;
    const n2 = right - mid;

    const L = new Array(n1);
    const R = new Array(n2);
    for (let i = 0; i < n1; i++) L[i] = arr[left + i];
    for (let j = 0; j < n2; j++) R[j] = arr[mid + 1 + j];

    let i = 0;
    let j = 0;
    let k = left;

    // Descending order by feePerKB
    while (i < n1 && j < n2) {
      if (L[i].feePerKB >= R[j].feePerKB) {
        arr[k++] = L[i++];
      } else {
        arr[k++] = R[j++];
      }
    }

    while (i < n1) arr[k++] = L[i++];
    while (j < n2) arr[k++] = R[j++];
  }

  function mergeSortTransactions(arr, left, right) {
    if (left < right) {
      const mid = left + ((right - left) >> 1);
      mergeSortTransactions(arr, left, mid);
      mergeSortTransactions(arr, mid + 1, right);
      mergeTransactions(arr, left, mid, right);
    }
  }

  /* ============================================================================
     MEMBER 3 START: UNIT-IV (GREEDY STRATEGY - FRACTIONAL KNAPSACK)
     Matches packBlockFractionalKnapsack() (Lines 145-195)
     Time Complexity: O(n) after sorting
     ============================================================================ */
  function packBlockFractionalKnapsack(sortedTxns, maxBlockKB = 100) {
    const result = {
      selectedTxns: [],
      leftoverTxns: [],
      totalFeesEarned: 0,
      usedCapacityKB: 0
    };

    if (maxBlockKB <= 0) {
      result.leftoverTxns = sortedTxns.map((tx) => ({ ...tx }));
      return result;
    }

    let remainingKB = maxBlockKB;

    for (const tx of sortedTxns) {
      if (remainingKB === 0) {
        result.leftoverTxns.push({ ...tx });
      } else if (tx.sizeKB <= remainingKB) {
        result.selectedTxns.push({
          ...tx,
          isPartial: false,
          fraction: 1,
          originalSizeKB: tx.sizeKB
        });
        result.totalFeesEarned += tx.fee;
        result.usedCapacityKB += tx.sizeKB;
        remainingKB -= tx.sizeKB;
      } else {
        const fraction = remainingKB / tx.sizeKB;

        const includedPart = {
          ...tx,
          amount: tx.amount * fraction,
          fee: tx.fee * fraction,
          sizeKB: remainingKB,
          isPartial: true,
          fraction,
          originalSizeKB: tx.sizeKB
        };
        result.selectedTxns.push(includedPart);

        result.totalFeesEarned += includedPart.fee;
        result.usedCapacityKB += remainingKB;

        const remainingPart = {
          ...tx,
          amount: tx.amount - includedPart.amount,
          fee: tx.fee - includedPart.fee,
          sizeKB: tx.sizeKB - remainingKB,
          isPartial: true,
          fraction: 1 - fraction,
          originalSizeKB: tx.sizeKB
        };
        result.leftoverTxns.push(remainingPart);

        remainingKB = 0;
      }
    }

    return result;
  }

  /* ============================================================================
     MEMBER 4 START: UNIT-V (NETWORK FLOW - FORD-FULKERSON / EDMONDS-KARP)
     Matches bfsFindPath() & fordFulkersonMaxFlow() (Lines 210-258)
     Time Complexity: O(V * E^2)
     ============================================================================ */
  function bfsFindPath(residualGraph, s, t, parent, V) {
    const visited = new Array(V).fill(false);
    const queue = [s];
    visited[s] = true;
    parent[s] = -1;

    while (queue.length > 0) {
      const u = queue.shift();
      for (let v = 0; v < V; v++) {
        if (!visited[v] && residualGraph[u][v] > 0) {
          parent[v] = u;
          visited[v] = true;
          if (v === t) return true;
          queue.push(v);
        }
      }
    }
    return false;
  }

  function fordFulkersonMaxFlow(capacityGraph, s, t, V) {
    const residualGraph = capacityGraph.map((row) => row.slice());
    const parent = new Array(V).fill(-1);
    let maxFlow = 0;
    const augmentingPaths = [];

    while (bfsFindPath(residualGraph, s, t, parent, V)) {
      let pathFlow = Infinity;
      const pathIndices = [];
      for (let v = t; v !== s; v = parent[v]) {
        const u = parent[v];
        pathFlow = Math.min(pathFlow, residualGraph[u][v]);
        pathIndices.unshift(v);
      }
      pathIndices.unshift(s);

      for (let v = t; v !== s; v = parent[v]) {
        const u = parent[v];
        residualGraph[u][v] -= pathFlow;
        residualGraph[v][u] += pathFlow;
      }

      maxFlow += pathFlow;
      augmentingPaths.push({ pathIndices, pathFlow });
    }

    return { maxFlow, augmentingPaths };
  }

  /* ============================================================================
     BLOCK CLASS (MEMBER 1: PROOF-OF-WORK)
     Matches Block class (Lines 261-317)
     ============================================================================ */
  class Block {
    constructor(id, data, prevHash) {
      this.id = id;
      this.data = data;
      this.prevHash = prevHash;
      this.timestamp = new Date().toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      this.nonce = 0;
      this.powDifficulty = 0;
      this.miningTimeMs = 0;
      this.currentHash = this.calculateHash();
    }

    hasLeadingZeros(hash, difficulty) {
      for (let i = 0; i < difficulty; i++) {
        if (i >= hash.length || hash[i] !== '0') return false;
      }
      return true;
    }

    calculateHash() {
      return customHash(
        String(this.id) + this.data + this.prevHash + this.timestamp + String(this.nonce)
      );
    }

    mineSync(difficulty) {
      this.powDifficulty = Math.max(0, difficulty);
      this.nonce = 0;
      const start = performance.now();
      while (true) {
        this.currentHash = this.calculateHash();
        if (this.hasLeadingZeros(this.currentHash, this.powDifficulty)) break;
        this.nonce++;
      }
      this.miningTimeMs = performance.now() - start;
      return { nonce: this.nonce, ms: this.miningTimeMs };
    }

    async mineAsync(difficulty, onProgress) {
      this.powDifficulty = Math.max(0, difficulty);
      this.nonce = 0;
      let totalComputeMs = 0;
      const CHUNK = 4000;

      while (true) {
        const chunkStart = performance.now();
        for (let step = 0; step < CHUNK; step++) {
          this.currentHash = this.calculateHash();
          if (this.hasLeadingZeros(this.currentHash, this.powDifficulty)) {
            totalComputeMs += performance.now() - chunkStart;
            this.miningTimeMs = totalComputeMs;
            if (onProgress) onProgress(this.nonce, totalComputeMs);
            return { nonce: this.nonce, ms: totalComputeMs };
          }
          this.nonce++;
        }
        totalComputeMs += performance.now() - chunkStart;
        if (onProgress) onProgress(this.nonce, totalComputeMs);
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
  }

  /* ============================================================================
     BLOCKCHAIN CONTROLLER & APPLICATION STATE
     ============================================================================ */
  const BLOCK_CAPACITY_KB = 100;

  const state = {
    wallets: new Map(), // WAL001 -> { id, name, balance }
    walletCounter: 1,
    mempool: [],
    mempoolSorted: false,
    justSorted: false,
    chain: [],
    defaultDifficulty: 2,
    txCounter: 1,
    isMining: false,
    isBenchmarking: false,
    tamperingBlockId: null,
    lastMiningNonce: 0,
    lastMiningMs: 0
  };

  /* ================= DOM REFERENCES ================= */
  const el = {
    srAnnouncer: document.getElementById('sr-announcer'),
    toastContainer: document.getElementById('toast-container'),
    chainHealthPill: document.getElementById('chain-health-pill'),
    chainHealthText: document.getElementById('chain-health-text'),
    btnQuickDemo: document.getElementById('btn-quick-demo'),
    btnResetAll: document.getElementById('btn-reset-all'),

    tabs: Array.from(document.querySelectorAll('[role="tab"]')),
    panels: {
      'tab-pipeline': document.getElementById('panel-pipeline'),
      'tab-benchmark': document.getElementById('panel-benchmark')
    },

    walletForm: document.getElementById('wallet-form'),
    walletUsername: document.getElementById('wallet-username'),
    walletCountPill: document.getElementById('wallet-count-pill'),
    walletList: document.getElementById('wallet-list'),

    txForm: document.getElementById('tx-form'),
    txSender: document.getElementById('tx-sender'),
    txReceiver: document.getElementById('tx-receiver'),
    txAmount: document.getElementById('tx-amount'),
    txFee: document.getElementById('tx-fee'),
    txSize: document.getElementById('tx-size'),
    txFormFeedback: document.getElementById('tx-form-feedback'),
    flowStatusBadge: document.getElementById('flow-status-badge'),
    flowDiagramContainer: document.getElementById('flow-diagram-container'),
    flowMetrics: document.getElementById('flow-metrics'),

    mempoolSortState: document.getElementById('mempool-sort-state'),
    btnSortMempool: document.getElementById('btn-sort-mempool'),
    mempoolList: document.getElementById('mempool-list'),

    knapsackFeePill: document.getElementById('knapsack-fee-pill'),
    capacityReadout: document.getElementById('capacity-readout'),
    capacityProgressbar: document.getElementById('capacity-progressbar'),
    capacitySegments: document.getElementById('capacity-segments'),
    knapsackBreakdown: document.getElementById('knapsack-breakdown'),

    difficultyRadios: Array.from(document.querySelectorAll('input[name="pow-difficulty"]')),
    btnMineBlock: document.getElementById('btn-mine-block'),
    btnValidateChain: document.getElementById('btn-validate-chain'),
    teleTarget: document.getElementById('tele-target'),
    teleNonce: document.getElementById('tele-nonce'),
    teleTime: document.getElementById('tele-time'),
    teleBlocks: document.getElementById('tele-blocks'),
    teleIntegrity: document.getElementById('tele-integrity'),
    tamperAlertBanner: document.getElementById('tamper-alert-banner'),
    tamperAlertDetail: document.getElementById('tamper-alert-detail'),
    btnRepairAll: document.getElementById('btn-repair-all'),
    blockchainLedger: document.getElementById('blockchain-ledger'),

    pipelineLog: document.getElementById('pipeline-log'),
    btnClearLog: document.getElementById('btn-clear-log'),

    tamperDialog: document.getElementById('tamper-dialog'),
    tamperBlockIdLabel: document.getElementById('tamper-block-id-label'),
    tamperForm: document.getElementById('tamper-form'),
    tamperDataInput: document.getElementById('tamper-data-input'),
    tamperCloseX: document.getElementById('tamper-close-x'),

    btnRunBenchmarks: document.getElementById('btn-run-benchmarks'),
    benchProgressStatus: document.getElementById('bench-progress-status'),
    powChartBox: document.getElementById('pow-chart-box'),
    powBenchTbody: document.getElementById('pow-bench-tbody'),
    sortChartBox: document.getElementById('sort-chart-box'),
    sortBenchTbody: document.getElementById('sort-bench-tbody')
  };

  /* ================= HELPERS & LOGGING ================= */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    el.srAnnouncer.textContent = message;
    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function addLog(message, tagClass = '') {
    const line = document.createElement('div');
    line.className = `log-line ${tagClass}`;
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    line.textContent = `[${time}] ${message}`;
    el.pipelineLog.appendChild(line);
    el.pipelineLog.scrollTop = el.pipelineLog.scrollHeight;
  }

  function formatDifficultyTarget(d) {
    const zeros = '0'.repeat(d);
    const avg = Math.pow(16, d).toLocaleString();
    return `${zeros}... (16^${d} ≈ ${avg} avg)`;
  }

  /* ================= CORE BLOCKCHAIN OPERATIONS ================= */
  function initBlockchain() {
    state.wallets.clear();
    state.walletCounter = 1;
    state.mempool = [];
    state.mempoolSorted = false;
    state.justSorted = false;
    state.txCounter = 1;
    state.chain = [];

    const genesis = new Block(0, 'Block', '0');
    const res = genesis.mineSync(1);
    state.chain.push(genesis);
    state.lastMiningNonce = res.nonce;
    state.lastMiningMs = res.ms;

    el.pipelineLog.innerHTML = '';
    addLog(
      `Genesis Block #0 Ready! Hash: ${genesis.currentHash.slice(0, 16)}... (Nonce: ${res.nonce})`,
      'log-m1'
    );
    renderAll();
  }

  function registerUser(rawName) {
    const name = rawName.trim();
    if (!name) {
      showToast('Username cannot be empty.', 'err');
      return null;
    }
    const id = `WAL${String(state.walletCounter++).padStart(3, '0')}`;
    const walletObj = { id, name, balance: 100.0 };
    state.wallets.set(id, walletObj);
    addLog(`Registered: ${name} | ID: ${id} | Balance: 100.00 BTC`, 'log-ok');
    renderAll();
    return walletObj;
  }

  function getReservedBalance(walletId) {
    let reserved = 0;
    for (const tx of state.mempool) {
      if (tx.senderID === walletId) {
        reserved += tx.amount + tx.fee;
      }
    }
    return reserved;
  }

  function computeNetworkLiquidity(senderID, receiverID) {
    const walletArr = Array.from(state.wallets.values());
    const V = walletArr.length;
    if (V < 2) return null;

    let s = -1;
    let t = -1;
    const balances = walletArr.map((w, idx) => {
      if (w.id === senderID) s = idx;
      if (w.id === receiverID) t = idx;
      return w.balance;
    });

    if (s < 0 || t < 0 || s === t) return null;

    // Matches lines 371-380 of Blockchain_Simulation.cpp:
    // Sender outgoing capacity = floor(sender balance); relay edges = 50 BTC
    const graph = Array.from({ length: V }, () => new Array(V).fill(0));
    for (let i = 0; i < V; i++) {
      for (let j = 0; j < V; j++) {
        if (i !== j) {
          const cap = i === s ? Math.max(0, Math.floor(balances[i])) : 50;
          graph[i][j] = cap;
        }
      }
    }

    const { maxFlow, augmentingPaths } = fordFulkersonMaxFlow(graph, s, t, V);
    return {
      V,
      s,
      t,
      walletArr,
      maxFlow,
      augmentingPaths
    };
  }

  function createTransaction(senderID, receiverID, amount, fee, sizeKB, silent = false) {
    if (!state.wallets.has(senderID) || !state.wallets.has(receiverID)) {
      return { ok: false, message: 'Invalid wallet IDs.' };
    }
    if (senderID === receiverID || !Number.isFinite(amount) || !Number.isFinite(fee) ||
        amount <= 0 || fee < 0 || !Number.isInteger(sizeKB) || sizeKB <= 0) {
      return { ok: false, message: 'Invalid transaction values (sender != receiver, amount > 0, size >= 1 KB).' };
    }

    const senderWallet = state.wallets.get(senderID);
    const reserved = getReservedBalance(senderID);
    if (senderWallet.balance < reserved + amount + fee) {
      const msg = `Insufficient balance in ${senderID} (Available: ${(senderWallet.balance - reserved).toFixed(2)} BTC).`;
      addLog(`Rejected: ${msg}`, 'log-err');
      return { ok: false, message: msg };
    }

    // Member 4: Ford-Fulkerson Max-Flow check
    const flowResult = computeNetworkLiquidity(senderID, receiverID);
    const maxFlow = flowResult ? flowResult.maxFlow : 0;
    addLog(`[Member 4 - Unit V Max-Flow] Available network flow (${senderID} -> ${receiverID}): ${maxFlow} BTC`, 'log-m4');

    if (maxFlow < Math.ceil(amount)) {
      const msg = `Rejected: Insufficient network flow capacity (${maxFlow} BTC < ${Math.ceil(amount)} BTC).`;
      addLog(msg, 'log-err');
      return { ok: false, message: msg };
    }

    const tx = {
      uid: `TX-${String(state.txCounter++).padStart(3, '0')}`,
      senderID,
      receiverID,
      amount,
      fee,
      sizeKB,
      feePerKB: fee / sizeKB
    };
    state.mempool.push(tx);
    state.mempoolSorted = false;
    state.justSorted = false;

    addLog(
      `Transaction ${tx.uid} added to Mempool: ${senderID} -> ${receiverID} | ${amount} BTC, Fee ${fee}, ${sizeKB} KB (Pending: ${state.mempool.length})`,
      'log-ok'
    );

    if (!silent) {
      renderAll();
      showToast(`Added ${tx.uid} to Mempool (${tx.feePerKB.toFixed(2)} Fee/KB)`, 'ok');
    }
    return { ok: true, tx };
  }

  function runMember2MergeSort(silent = false) {
    if (state.mempool.length === 0) return;
    mergeSortTransactions(state.mempool, 0, state.mempool.length - 1);
    state.mempoolSorted = true;
    state.justSorted = true;
    addLog(
      `[Member 2 - Unit II Merge Sort] Sorted ${state.mempool.length} mempool txns by Fee/KB (Theta(n log n)).`,
      'log-m2'
    );
    if (!silent) {
      renderMempool();
      renderKnapsackPreview();
      showToast('Mempool sorted descending by Fee/KB via Merge Sort.', 'ok');
      setTimeout(() => {
        state.justSorted = false;
        renderMempool();
      }, 650);
    }
  }

  function getKnapsackPreview() {
    if (state.mempool.length === 0) {
      return packBlockFractionalKnapsack([], BLOCK_CAPACITY_KB);
    }
    const copy = state.mempool.map((tx) => ({ ...tx }));
    mergeSortTransactions(copy, 0, copy.length - 1);
    return packBlockFractionalKnapsack(copy, BLOCK_CAPACITY_KB);
  }

  async function mineBlockFromMempool() {
    if (state.isMining) return;
    if (state.mempool.length === 0) {
      showToast('Mempool is empty. Create transactions first!', 'err');
      return;
    }

    state.isMining = true;
    setMiningControlsDisabled(true);

    // Step 1: Member 2 Merge Sort -> O(n log n)
    runMember2MergeSort(true);
    renderMempool();

    // Step 2: Member 3 Fractional Knapsack -> O(n)
    const packed = packBlockFractionalKnapsack(state.mempool, BLOCK_CAPACITY_KB);
    addLog(
      `[Member 3 - Unit IV Greedy] Packed ${packed.usedCapacityKB}/${BLOCK_CAPACITY_KB} KB | Miner Fee Earned: ${packed.totalFeesEarned.toFixed(2)} BTC`,
      'log-m3'
    );

    // Step 3: Update wallet balances & build block data string
    let blockDataStr = '';
    const undeliverable = [];
    for (const tx of packed.selectedTxns) {
      const senderW = state.wallets.get(tx.senderID);
      const receiverW = state.wallets.get(tx.receiverID);
      const required = tx.amount + tx.fee;
      if (senderW && receiverW && senderW.balance >= required - 1e-9) {
        senderW.balance = Math.max(0, senderW.balance - tx.amount - tx.fee);
        receiverW.balance += tx.amount;
        blockDataStr += `${tx.senderID}->${tx.receiverID}:${tx.amount.toFixed(2)}BTC(${tx.sizeKB}KB) | `;
      } else {
        undeliverable.push(tx);
      }
    }

    state.mempool = packed.leftoverTxns.concat(undeliverable);
    state.mempoolSorted = state.mempool.length > 0;

    // Step 4: Member 1 Proof-of-Work Mining -> O(16^d)
    const newID = state.chain.length;
    const prevHash = state.chain[state.chain.length - 1].currentHash;
    const newBlock = new Block(newID, blockDataStr || 'Empty Block', prevHash);

    el.teleNonce.textContent = '0';
    el.teleTime.textContent = 'Mining...';

    const result = await newBlock.mineAsync(state.defaultDifficulty, (nonce, ms) => {
      el.teleNonce.textContent = nonce.toLocaleString();
      el.teleTime.textContent = `${ms.toFixed(2)} ms`;
    });

    state.chain.push(newBlock);
    state.lastMiningNonce = result.nonce;
    state.lastMiningMs = result.ms;

    addLog(
      `[Member 1 - Unit I PoW] Block #${newID} Mined in ${result.ms.toFixed(2)} ms | Nonce: ${result.nonce} | Hash: ${newBlock.currentHash.slice(0, 16)}...`,
      'log-m1'
    );
    addLog(`Block #${newID} added! Remaining in Mempool: ${state.mempool.length}`, 'log-ok');

    state.isMining = false;
    setMiningControlsDisabled(false);
    renderAll();
    showToast(`Block #${newID} mined! Nonce: ${result.nonce.toLocaleString()} (${result.ms.toFixed(2)} ms)`, 'ok');
  }

  function validateChainDetails() {
    const blockStates = new Map();
    if (state.chain.length === 0) {
      return { isValid: false, firstError: 'Blockchain is empty.', blockStates, errorCount: 1 };
    }

    let firstError = '';
    let errorCount = 0;

    const g = state.chain[0];
    const gDataOk = g.currentHash === g.calculateHash();
    if (!gDataOk) {
      firstError = 'Genesis Block #0 hash mismatch!';
      errorCount++;
    }
    blockStates.set(0, { dataValid: gDataOk, linkValid: true, compromised: !gDataOk });

    for (let i = 1; i < state.chain.length; i++) {
      const curr = state.chain[i];
      const prev = state.chain[i - 1];
      const dataValid = curr.currentHash === curr.calculateHash();
      const linkValid = curr.prevHash === prev.currentHash;
      const compromised = !dataValid || !linkValid;

      if (compromised) {
        errorCount++;
        if (!firstError) {
          firstError = !dataValid
            ? `Block #${curr.id} data tampered (currentHash !== calculateHash()).`
            : `Broken hash link at Block #${curr.id} (prevHash !== Block #${prev.id} currentHash).`;
        }
      }
      blockStates.set(i, { dataValid, linkValid, compromised });
    }

    return {
      isValid: errorCount === 0,
      firstError,
      blockStates,
      errorCount
    };
  }

  function tamperBlock(blockId, newData) {
    if (blockId <= 0 || blockId >= state.chain.length) {
      showToast('Select a mined block (#1 or higher) to tamper.', 'err');
      return;
    }
    state.chain[blockId].data = newData;
    addLog(`[Tamper Attack] Block #${blockId} data modified to "${newData}" without re-mining!`, 'log-err');
    const check = validateChainDetails();
    addLog(`[Member 1 - Unit I Scan O(N·L)] ${check.firstError}`, 'log-err');
    renderLedgerAndHealth();
    showToast(`Block #${blockId} tampered! Chain validation failed.`, 'err');
  }

  async function remineFromBlock(startIndex) {
    if (state.isMining) return;
    if (startIndex <= 0 || startIndex >= state.chain.length) return;

    state.isMining = true;
    setMiningControlsDisabled(true);

    let totalMs = 0;
    let lastNonce = 0;

    for (let i = startIndex; i < state.chain.length; i++) {
      state.chain[i].prevHash = state.chain[i - 1].currentHash;
      const res = await state.chain[i].mineAsync(state.defaultDifficulty, (nonce, ms) => {
        el.teleNonce.textContent = nonce.toLocaleString();
        el.teleTime.textContent = `${(totalMs + ms).toFixed(2)} ms`;
      });
      totalMs += res.ms;
      lastNonce = res.nonce;
      addLog(
        `[Member 1 - Re-mine] Block #${state.chain[i].id} repaired in ${res.ms.toFixed(2)} ms | Nonce: ${res.nonce}`,
        'log-m1'
      );
    }

    state.lastMiningNonce = lastNonce;
    state.lastMiningMs = totalMs;
    state.isMining = false;
    setMiningControlsDisabled(false);
    renderLedgerAndHealth();
    showToast(`Re-mined from Block #${startIndex} onward (${totalMs.toFixed(2)} ms). Chain is valid!`, 'ok');
  }

  function setMiningControlsDisabled(disabled) {
    el.btnMineBlock.disabled = disabled;
    el.btnValidateChain.disabled = disabled;
    el.btnRepairAll.disabled = disabled;
    el.btnQuickDemo.disabled = disabled;
    el.btnResetAll.disabled = disabled;
  }

  /* ================= QUICK DEMO PRESET ================= */
  function loadQuickDemo() {
    initBlockchain();
    registerUser('Alice');
    registerUser('Bob');
    createTransaction('WAL001', 'WAL002', 20, 5, 60, true);
    createTransaction('WAL001', 'WAL002', 30, 10, 60, true);

    renderAll();
    el.txSender.value = 'WAL001';
    el.txReceiver.value = 'WAL002';
    renderFlowVisualizer();

    showToast('Quick Demo loaded: WAL001 & WAL002 (100 BTC) + two 60 KB transactions ready!', 'ok');
  }

  /* ================= RENDERING ================= */
  function renderAll() {
    renderWallets();
    renderWalletSelectors();
    renderFlowVisualizer();
    renderMempool();
    renderKnapsackPreview();
    renderLedgerAndHealth();
  }

  function renderWallets() {
    const wallets = Array.from(state.wallets.values());
    el.walletCountPill.textContent = `${wallets.length} Wallet${wallets.length === 1 ? '' : 's'}`;

    if (wallets.length === 0) {
      el.walletList.innerHTML = `<div class="empty-state">No wallets registered yet. Register users above or click <strong>Load Quick Demo</strong>.</div>`;
      return;
    }

    el.walletList.innerHTML = wallets
      .map((w) => {
        const reserved = getReservedBalance(w.id);
        const avail = Math.max(0, w.balance - reserved);
        return `
          <article class="wallet-card">
            <div class="wallet-top">
              <span class="wallet-id">${escapeHtml(w.id)}</span>
              <span class="wallet-name">${escapeHtml(w.name)}</span>
            </div>
            <div class="wallet-balance">${w.balance.toFixed(2)} BTC</div>
            <div class="wallet-sub">Reserved: ${reserved.toFixed(2)} | Avail: ${avail.toFixed(2)} BTC</div>
          </article>
        `;
      })
      .join('');
  }

  function renderWalletSelectors() {
    const wallets = Array.from(state.wallets.values());
    const prevSender = el.txSender.value;
    const prevReceiver = el.txReceiver.value;

    if (wallets.length === 0) {
      el.txSender.innerHTML = '<option value="">No wallets</option>';
      el.txReceiver.innerHTML = '<option value="">No wallets</option>';
      return;
    }

    const optionsHtml = wallets
      .map((w) => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.id)} — ${escapeHtml(w.name)} (${w.balance.toFixed(2)} BTC)</option>`)
      .join('');

    el.txSender.innerHTML = optionsHtml;
    el.txReceiver.innerHTML = optionsHtml;

    if (state.wallets.has(prevSender)) {
      el.txSender.value = prevSender;
    } else {
      el.txSender.value = wallets[0].id;
    }

    if (state.wallets.has(prevReceiver) && prevReceiver !== el.txSender.value) {
      el.txReceiver.value = prevReceiver;
    } else if (wallets.length > 1) {
      const other = wallets.find((w) => w.id !== el.txSender.value);
      if (other) el.txReceiver.value = other.id;
    }
  }

  function renderFlowVisualizer() {
    const senderID = el.txSender.value;
    const receiverID = el.txReceiver.value;
    const amount = parseFloat(el.txAmount.value);

    if (state.wallets.size < 2) {
      el.flowStatusBadge.className = 'flow-badge flow-neutral';
      el.flowStatusBadge.textContent = 'Need ≥ 2 wallets';
      el.flowDiagramContainer.innerHTML = '<p class="flow-placeholder">Register at least 2 wallets to visualize augmenting paths and Max-Flow capacity.</p>';
      el.flowMetrics.innerHTML = '';
      return;
    }

    if (!senderID || !receiverID || senderID === receiverID) {
      el.flowStatusBadge.className = 'flow-badge flow-fail';
      el.flowStatusBadge.textContent = 'Select distinct wallets';
      el.flowDiagramContainer.innerHTML = '<p class="flow-placeholder">Sender and Receiver must be different wallets.</p>';
      el.flowMetrics.innerHTML = '';
      return;
    }

    const flow = computeNetworkLiquidity(senderID, receiverID);
    if (!flow) return;

    const reqCeil = Number.isFinite(amount) && amount > 0 ? Math.ceil(amount) : 0;
    const sufficient = flow.maxFlow >= reqCeil && reqCeil > 0;

    el.flowStatusBadge.className = `flow-badge ${sufficient ? 'flow-ok' : 'flow-fail'}`;
    el.flowStatusBadge.textContent = sufficient
      ? `Sufficient Max-Flow: ${flow.maxFlow} BTC ≥ ${reqCeil} BTC`
      : `Insufficient Flow: ${flow.maxFlow} BTC < ${reqCeil} BTC`;

    const senderBal = Math.floor(flow.walletArr[flow.s].balance);
    const relays = flow.walletArr.filter((_, idx) => idx !== flow.s && idx !== flow.t);

    // Render crisp inline SVG flow network diagram
    let relaySvg = '';
    if (relays.length > 0) {
      const r = relays[0];
      relaySvg = `
        <path d="M 92 42 Q 250 8 408 42" fill="none" stroke="#BAE6FD" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="250" cy="22" r="16" fill="#F0F9FF" stroke="#0284C7" stroke-width="1.5"/>
        <text x="250" y="26" text-anchor="middle" font-size="9" font-family="JetBrains Mono, monospace" font-weight="700" fill="#0369A1">${escapeHtml(r.id)}</text>
        <text x="172" y="16" text-anchor="middle" font-size="9" font-family="JetBrains Mono, monospace" fill="#64748B">${senderBal} BTC</text>
        <text x="328" y="16" text-anchor="middle" font-size="9" font-family="JetBrains Mono, monospace" fill="#64748B">50 BTC relay</text>
      `;
    }

    el.flowDiagramContainer.innerHTML = `
      <svg class="flow-svg" viewBox="0 0 500 94" role="img" aria-label="Max flow graph from ${escapeHtml(senderID)} to ${escapeHtml(receiverID)} with capacity ${flow.maxFlow} BTC">
        <defs>
          <marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7"/>
          </marker>
        </defs>
        ${relaySvg}
        <line x1="96" y1="58" x2="400" y2="58" stroke="#0284C7" stroke-width="2.5" marker-end="url(#arrow-cyan)"/>
        <rect x="200" y="47" width="100" height="22" rx="11" fill="#E0F2FE" stroke="#7DD3FC"/>
        <text x="250" y="61" text-anchor="middle" font-size="10" font-family="JetBrains Mono, monospace" font-weight="700" fill="#0369A1">Direct: ${senderBal} BTC</text>

        <rect x="18" y="38" width="76" height="38" rx="10" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>
        <text x="56" y="55" text-anchor="middle" font-size="11" font-family="JetBrains Mono, monospace" font-weight="700" fill="#0F172A">${escapeHtml(senderID)}</text>
        <text x="56" y="69" text-anchor="middle" font-size="9" fill="#64748B">Source (s)</text>

        <rect x="406" y="38" width="76" height="38" rx="10" fill="#FFFFFF" stroke="#059669" stroke-width="2"/>
        <text x="444" y="55" text-anchor="middle" font-size="11" font-family="JetBrains Mono, monospace" font-weight="700" fill="#0F172A">${escapeHtml(receiverID)}</text>
        <text x="444" y="69" text-anchor="middle" font-size="9" fill="#64748B">Sink (t)</text>
      </svg>
    `;

    const pathsText = flow.augmentingPaths.length
      ? flow.augmentingPaths
          .map((p) => `${p.pathIndices.map((idx) => flow.walletArr[idx].id).join('→')} (+${p.pathFlow})`)
          .join(' | ')
      : 'No augmenting path';

    el.flowMetrics.innerHTML = `
      <span class="flow-metric-pill">Nodes V=${flow.V}</span>
      <span class="flow-metric-pill">Max-Flow=${flow.maxFlow} BTC</span>
      <span class="flow-metric-pill">Paths: ${escapeHtml(pathsText)}</span>
    `;
  }

  function renderMempool() {
    if (state.mempool.length === 0) {
      el.mempoolSortState.className = 'status-chip chip-neutral';
      el.mempoolSortState.textContent = 'Empty';
      el.btnSortMempool.disabled = true;
      el.mempoolList.innerHTML = `<div class="empty-state">Mempool is empty. Create transactions in Step 1 or click <strong>Load Quick Demo</strong>.</div>`;
      return;
    }

    el.btnSortMempool.disabled = false;
    el.mempoolSortState.className = `status-chip ${state.mempoolSorted ? 'chip-sorted' : 'chip-neutral'}`;
    el.mempoolSortState.textContent = state.mempoolSorted ? 'Sorted (Fee/KB ↓)' : `Pending (${state.mempool.length})`;

    el.mempoolList.innerHTML = state.mempool
      .map((tx, idx) => `
        <div class="tx-row ${state.justSorted ? 'just-sorted' : ''}">
          <span class="tx-rank">#${idx + 1}</span>
          <div class="tx-main">
            <div class="tx-route">${escapeHtml(tx.senderID)} → ${escapeHtml(tx.receiverID)} <span style="font-weight:500;color:#64748B;">(${escapeHtml(tx.uid)})</span></div>
            <div class="tx-details">Amt: ${tx.amount.toFixed(2)} BTC • Fee: ${tx.fee.toFixed(2)} BTC • Size: ${tx.sizeKB} KB</div>
          </div>
          <span class="fee-kb-pill">${tx.feePerKB.toFixed(3)} Fee/KB</span>
        </div>
      `)
      .join('');
  }

  function renderKnapsackPreview() {
    if (state.mempool.length === 0) {
      el.knapsackFeePill.textContent = 'Est. Fee: 0.00 BTC';
      el.capacityReadout.textContent = '0 / 100 KB (0%)';
      el.capacityProgressbar.setAttribute('aria-valuenow', '0');
      el.capacitySegments.innerHTML = '';
      el.knapsackBreakdown.innerHTML = `<div class="empty-state">Add transactions to preview greedy packing, proportional splits, and mempool leftovers.</div>`;
      return;
    }

    const packed = getKnapsackPreview();
    const pct = Math.min(100, Math.round((packed.usedCapacityKB / BLOCK_CAPACITY_KB) * 100));

    el.knapsackFeePill.textContent = `Est. Fee: ${packed.totalFeesEarned.toFixed(2)} BTC`;
    el.capacityReadout.textContent = `${packed.usedCapacityKB} / ${BLOCK_CAPACITY_KB} KB (${pct}%)`;
    el.capacityProgressbar.setAttribute('aria-valuenow', String(packed.usedCapacityKB));

    el.capacitySegments.innerHTML = packed.selectedTxns
      .map((tx) => {
        const widthPct = (tx.sizeKB / BLOCK_CAPACITY_KB) * 100;
        const cls = tx.isPartial ? 'cap-seg-partial' : 'cap-seg-whole';
        return `<div class="cap-seg ${cls}" style="width: ${widthPct}%;" title="${escapeHtml(tx.uid)}: ${tx.sizeKB} KB"></div>`;
      })
      .join('');

    let html = `<div class="pack-group-title">Selected for Next Block (${packed.selectedTxns.length})</div>`;
    for (const tx of packed.selectedTxns) {
      const cls = tx.isPartial ? 'pack-partial' : 'pack-whole';
      const label = tx.isPartial
        ? `Partial ${(tx.fraction * 100).toFixed(1)}% (${tx.sizeKB}/${tx.originalSizeKB} KB)`
        : `Whole 100% (${tx.sizeKB} KB)`;
      html += `
        <div class="pack-item ${cls}">
          <div>
            <strong class="mono">${escapeHtml(tx.uid)}</strong>
            <span class="mono">${escapeHtml(tx.senderID)}→${escapeHtml(tx.receiverID)}</span>
            • ${tx.amount.toFixed(2)} BTC (Fee: ${tx.fee.toFixed(2)} BTC)
          </div>
          <span class="pack-tag">${label}</span>
        </div>
      `;
    }

    if (packed.leftoverTxns.length > 0) {
      html += `<div class="pack-group-title">Remaining in Mempool (${packed.leftoverTxns.length})</div>`;
      for (const tx of packed.leftoverTxns) {
        html += `
          <div class="pack-item pack-leftover">
            <div>
              <strong class="mono">${escapeHtml(tx.uid)}</strong>
              <span class="mono">${escapeHtml(tx.senderID)}→${escapeHtml(tx.receiverID)}</span>
              • ${tx.amount.toFixed(2)} BTC (Fee: ${tx.fee.toFixed(2)} BTC)
            </div>
            <span class="pack-tag">Leftover ${tx.sizeKB} KB</span>
          </div>
        `;
      }
    }

    el.knapsackBreakdown.innerHTML = html;
  }

  function formatHashWithLeadingZeros(hash, difficulty) {
    let leadingCount = 0;
    while (leadingCount < hash.length && hash[leadingCount] === '0') {
      leadingCount++;
    }
    const highlightLen = Math.min(leadingCount, Math.max(difficulty, leadingCount));
    const truncated = hash.slice(0, 28) + '...';
    if (highlightLen > 0) {
      const zeros = truncated.slice(0, highlightLen);
      const rest = truncated.slice(highlightLen);
      return `<span class="hash-zeros">${escapeHtml(zeros)}</span>${escapeHtml(rest)}`;
    }
    return escapeHtml(truncated);
  }

  function renderLedgerAndHealth() {
    const check = validateChainDetails();

    el.teleTarget.textContent = formatDifficultyTarget(state.defaultDifficulty);
    el.teleNonce.textContent = state.lastMiningNonce.toLocaleString();
    el.teleTime.textContent = `${state.lastMiningMs.toFixed(2)} ms`;
    el.teleBlocks.textContent = `${state.chain.length} Block${state.chain.length === 1 ? '' : 's'}`;
    el.teleIntegrity.textContent = check.isValid
      ? 'Valid (0 errors)'
      : `Compromised (${check.errorCount} error${check.errorCount === 1 ? '' : 's'})`;
    el.teleIntegrity.style.color = check.isValid ? 'var(--success-color)' : 'var(--danger-color)';

    if (check.isValid) {
      el.chainHealthPill.className = 'health-pill health-valid';
      el.chainHealthText.textContent = 'Chain Valid';
      el.tamperAlertBanner.hidden = true;
    } else {
      el.chainHealthPill.className = 'health-pill health-compromised';
      el.chainHealthText.textContent = 'Chain Compromised';
      el.tamperAlertDetail.textContent = check.firstError;
      el.tamperAlertBanner.hidden = false;
    }

    const parts = [];
    for (let i = 0; i < state.chain.length; i++) {
      const blk = state.chain[i];
      const st = check.blockStates.get(i) || { dataValid: true, linkValid: true, compromised: false };

      if (i > 0) {
        parts.push(`
          <div class="chain-link ${st.linkValid ? '' : 'link-broken'}" aria-hidden="true" title="${st.linkValid ? 'Valid hash link' : 'Broken hash link'}">
            <span>${st.linkValid ? '→' : '✕'}</span>
            <small style="font-size:0.65rem;font-family:var(--font-mono);">${st.linkValid ? 'LINK' : 'BROKEN'}</small>
          </div>
        `);
      }

      const isGenesis = blk.id === 0;
      const cardCls = st.compromised ? 'block-tampered' : isGenesis ? 'block-genesis' : '';
      const statusCls = st.compromised ? 'pill-tampered' : 'pill-valid';
      const statusTxt = st.compromised ? (!st.dataValid ? 'Tampered Data' : 'Broken Link') : 'Valid';

      parts.push(`
        <article class="block-card ${cardCls}" aria-label="Block ${blk.id}">
          <div class="block-head">
            <div class="block-title">
              Block #${blk.id} ${isGenesis ? '<span class="course-badge">Genesis</span>' : ''}
            </div>
            <span class="block-status-pill ${statusCls}">${statusTxt}</span>
          </div>

          <div class="block-kv">
            <span class="block-k">Payload Data</span>
            <span class="block-v">${escapeHtml(blk.data)}</span>
          </div>

          <div class="block-kv">
            <span class="block-k">Prev Hash</span>
            <span class="block-v">${escapeHtml(blk.prevHash.length > 28 ? blk.prevHash.slice(0, 28) + '...' : blk.prevHash)}</span>
          </div>

          <div class="block-kv">
            <span class="block-k">Current Hash (D=${blk.powDifficulty})</span>
            <span class="block-v">${formatHashWithLeadingZeros(blk.currentHash, blk.powDifficulty)}</span>
          </div>

          <div class="block-meta">
            <span>Nonce: <strong>${blk.nonce.toLocaleString()}</strong></span>
            <span>${blk.miningTimeMs.toFixed(2)} ms</span>
          </div>

          ${
            !isGenesis
              ? `<div class="block-actions">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="tamper" data-block-id="${blk.id}">
                    Tamper Block
                  </button>
                  ${
                    st.compromised
                      ? `<button type="button" class="btn btn-m1 btn-sm" data-action="remine" data-block-id="${blk.id}">
                          Re-mine From #${blk.id}
                        </button>`
                      : ''
                  }
                </div>`
              : `<div class="block-actions"><span class="wallet-sub">${escapeHtml(blk.timestamp)}</span></div>`
          }
        </article>
      `);
    }

    el.blockchainLedger.innerHTML = parts.join('');
  }

  /* ================= EMPIRICAL BENCHMARKS ================= */
  async function runEmpiricalBenchmarks() {
    if (state.isBenchmarking) return;
    state.isBenchmarking = true;
    el.btnRunBenchmarks.disabled = true;

    const yieldFrame = () => new Promise((r) => setTimeout(r, 20));

    // 1. Member 1 Benchmark: PoW Difficulty 1 to 4 (O(16^d))
    const powResults = [];
    for (let d = 1; d <= 4; d++) {
      el.benchProgressStatus.textContent = `Running Member 1 PoW Benchmark — Difficulty ${d}/4...`;
      await yieldFrame();
      const testBlock = new Block(99, 'BenchmarkData', '0000');
      const res = testBlock.mineSync(d);
      powResults.push({
        difficulty: d,
        prefix: '0'.repeat(d),
        expected: Math.pow(16, d),
        nonces: res.nonce,
        ms: res.ms
      });
      renderPowBenchmark(powResults);
    }

    // 2. Member 2 Benchmark: 3,000 random transactions (Merge Sort vs Bubble Sort)
    el.benchProgressStatus.textContent = 'Running Member 2 Sorting Benchmark (3,000 random transactions)...';
    await yieldFrame();

    const pool1 = new Array(3000);
    for (let i = 0; i < 3000; i++) {
      const f = Math.floor(Math.random() * 100) + 1;
      pool1[i] = {
        senderID: 'WAL001',
        receiverID: 'WAL002',
        amount: 10.0,
        fee: f,
        sizeKB: 10,
        feePerKB: f / 10.0
      };
    }
    const pool2 = pool1.map((tx) => ({ ...tx }));

    const t1 = performance.now();
    mergeSortTransactions(pool1, 0, pool1.length - 1);
    const t2 = performance.now();

    // Bubble Sort descending by feePerKB (exact match to C++ lines 561-566)
    for (let i = 0; i < pool2.length; i++) {
      for (let j = 0; j + 1 < pool2.length - i; j++) {
        if (pool2[j].feePerKB < pool2[j + 1].feePerKB) {
          const tmp = pool2[j];
          pool2[j] = pool2[j + 1];
          pool2[j + 1] = tmp;
        }
      }
    }
    const t3 = performance.now();

    const mergeMs = Math.max(0.01, t2 - t1);
    const bubbleMs = Math.max(0.01, t3 - t2);
    renderSortBenchmark(mergeMs, bubbleMs);

    el.benchProgressStatus.innerHTML =
      `Benchmarks complete! Merge Sort sorted 3,000 items in <strong>${mergeMs.toFixed(2)} ms</strong> vs Bubble Sort in <strong>${bubbleMs.toFixed(2)} ms</strong> (${(bubbleMs / mergeMs).toFixed(1)}× faster).`;
    showToast('Empirical benchmarks completed.', 'ok');

    state.isBenchmarking = false;
    el.btnRunBenchmarks.disabled = false;
  }

  function renderPowBenchmark(results) {
    const maxNonces = Math.max(...results.map((r) => r.nonces), 1);
    el.powChartBox.innerHTML = `
      <div class="bar-chart">
        ${results
          .map((r) => {
            const pct = Math.max(3, (r.nonces / maxNonces) * 100);
            return `
              <div class="bar-row">
                <span class="bar-label">Diff ${r.difficulty} (${r.prefix})</span>
                <div class="bar-track"><div class="bar-fill bar-m1" style="width:${pct}%"></div></div>
                <span class="bar-val">${r.nonces.toLocaleString()} • ${r.ms.toFixed(2)} ms</span>
              </div>
            `;
          })
          .join('')}
      </div>
    `;

    el.powBenchTbody.innerHTML = results
      .map(
        (r) => `
        <tr>
          <td class="mono">D=${r.difficulty}</td>
          <td class="mono">${r.prefix}...</td>
          <td class="mono">${r.expected.toLocaleString()}</td>
          <td class="mono"><strong>${r.nonces.toLocaleString()}</strong></td>
          <td class="mono">${r.ms.toFixed(2)} ms</td>
        </tr>
      `
      )
      .join('');
  }

  function renderSortBenchmark(mergeMs, bubbleMs) {
    const maxMs = Math.max(mergeMs, bubbleMs, 1);
    const mergePct = Math.max(3, (mergeMs / maxMs) * 100);
    const bubblePct = Math.max(3, (bubbleMs / maxMs) * 100);
    const speedup = (bubbleMs / mergeMs).toFixed(1);

    el.sortChartBox.innerHTML = `
      <div class="bar-chart">
        <div class="bar-row">
          <span class="bar-label">Merge Sort</span>
          <div class="bar-track"><div class="bar-fill bar-m2" style="width:${mergePct}%"></div></div>
          <span class="bar-val">${mergeMs.toFixed(2)} ms</span>
        </div>
        <div class="bar-row">
          <span class="bar-label">Bubble Sort</span>
          <div class="bar-track"><div class="bar-fill bar-bubble" style="width:${bubblePct}%"></div></div>
          <span class="bar-val">${bubbleMs.toFixed(2)} ms</span>
        </div>
      </div>
    `;

    el.sortBenchTbody.innerHTML = `
      <tr>
        <td><strong>Merge Sort</strong></td>
        <td><code class="complexity-badge">Θ(n log n)</code></td>
        <td class="mono">3,000 txns</td>
        <td class="mono"><strong>${mergeMs.toFixed(2)} ms</strong></td>
        <td class="mono" style="color:var(--m2-color);font-weight:700;">${speedup}× faster</td>
      </tr>
      <tr>
        <td>Bubble Sort</td>
        <td><code class="complexity-badge">O(n²)</code></td>
        <td class="mono">3,000 txns</td>
        <td class="mono">${bubbleMs.toFixed(2)} ms</td>
        <td class="mono">1.0× baseline</td>
      </tr>
    `;
  }

  /* ================= ACCESSIBLE TABS & DIALOG ================= */
  function selectTab(targetTab) {
    for (const tab of el.tabs) {
      const isSelected = tab === targetTab;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      const panel = el.panels[tab.id];
      if (panel) {
        if (isSelected) {
          panel.removeAttribute('hidden');
          panel.setAttribute('tabindex', '0');
        } else {
          panel.hidden = 'until-found';
          panel.removeAttribute('tabindex');
        }
      }
    }
    targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  el.tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = el.tabs[(index + 1) % el.tabs.length];
        next.focus();
        selectTab(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = el.tabs[(index - 1 + el.tabs.length) % el.tabs.length];
        prev.focus();
        selectTab(prev);
      }
    });
  });

  Object.entries(el.panels).forEach(([tabId, panel]) => {
    panel.addEventListener('beforematch', () => {
      const tab = document.getElementById(tabId);
      if (tab) selectTab(tab);
    });
  });

  // Fallback light-dismiss for <dialog closedby="any"> where unsupported (e.g. Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    el.tamperDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e, el.tamperDialog);
    });
    el.tamperDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, el.tamperDialog)) el.tamperDialog.close('');
    });
  }

  /* ================= EVENT LISTENERS ================= */
  el.btnQuickDemo.addEventListener('click', loadQuickDemo);
  el.btnResetAll.addEventListener('click', () => {
    initBlockchain();
    showToast('Simulator reset to Genesis Block #0.', 'info');
  });

  el.walletForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = el.walletUsername.value.trim();
    if (!val) {
      el.walletUsername.classList.add('user-invalid-fallback');
      el.walletUsername.focus();
      return;
    }
    el.walletUsername.classList.remove('user-invalid-fallback');
    const created = registerUser(val);
    if (created) {
      el.walletUsername.value = '';
      showToast(`Registered ${created.id} (${created.name}) with 100.00 BTC`, 'ok');
    }
  });

  el.walletUsername.addEventListener('input', () => {
    el.walletUsername.classList.remove('user-invalid-fallback');
  });

  el.txSender.addEventListener('change', renderFlowVisualizer);
  el.txReceiver.addEventListener('change', renderFlowVisualizer);
  el.txAmount.addEventListener('input', renderFlowVisualizer);

  el.txForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const senderID = el.txSender.value;
    const receiverID = el.txReceiver.value;
    const amount = parseFloat(el.txAmount.value);
    const fee = parseFloat(el.txFee.value);
    const sizeKB = parseInt(el.txSize.value, 10);

    const res = createTransaction(senderID, receiverID, amount, fee, sizeKB);
    el.txFormFeedback.textContent = res.ok ? `Accepted ${res.tx.uid} into Mempool.` : res.message;
    el.txFormFeedback.className = `inline-feedback ${res.ok ? 'feedback-ok' : 'feedback-err'}`;
  });

  el.btnSortMempool.addEventListener('click', () => runMember2MergeSort(false));

  el.difficultyRadios.forEach((radio) => {
    radio.addEventListener('change', (e) => {
      state.defaultDifficulty = parseInt(e.target.value, 10);
      el.teleTarget.textContent = formatDifficultyTarget(state.defaultDifficulty);
      addLog(`[Member 1] PoW Mining Difficulty set to D=${state.defaultDifficulty}`, 'log-m1');
    });
  });

  el.btnMineBlock.addEventListener('click', mineBlockFromMempool);

  el.btnValidateChain.addEventListener('click', () => {
    const check = validateChainDetails();
    renderLedgerAndHealth();
    if (check.isValid) {
      addLog(`[Member 1 - Unit I Scan O(N·L)] Verified ${state.chain.length} block(s): Blockchain is VALID.`, 'log-ok');
      showToast(`Blockchain VALID (${state.chain.length} blocks verified in O(N·L)).`, 'ok');
    } else {
      addLog(`[Member 1 - Unit I Scan O(N·L)] ${check.firstError}`, 'log-err');
      showToast(`Blockchain COMPROMISED! ${check.firstError}`, 'err');
    }
  });

  el.btnRepairAll.addEventListener('click', () => {
    const check = validateChainDetails();
    if (check.isValid) return;
    let firstBad = 1;
    for (let i = 1; i < state.chain.length; i++) {
      if (check.blockStates.get(i)?.compromised) {
        firstBad = i;
        break;
      }
    }
    remineFromBlock(firstBad);
  });

  el.blockchainLedger.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const blockId = parseInt(btn.dataset.blockId, 10);

    if (action === 'tamper') {
      const blk = state.chain[blockId];
      if (!blk) return;
      state.tamperingBlockId = blockId;
      el.tamperBlockIdLabel.textContent = String(blockId);
      el.tamperDataInput.value = blk.data + ' [HACKED: 9999 BTC]';
      el.tamperDialog.showModal();
    } else if (action === 'remine') {
      remineFromBlock(blockId);
    }
  });

  el.tamperCloseX.addEventListener('click', () => el.tamperDialog.close('cancel'));

  el.tamperDialog.addEventListener('close', () => {
    const choice = el.tamperDialog.returnValue;
    el.tamperDialog.returnValue = '';
    if (choice === 'tamper' && state.tamperingBlockId !== null) {
      const fakeData = el.tamperDataInput.value.trim() || 'TAMPERED_DATA';
      tamperBlock(state.tamperingBlockId, fakeData);
    }
    state.tamperingBlockId = null;
  });

  el.btnClearLog.addEventListener('click', () => {
    el.pipelineLog.innerHTML = '';
  });

  el.btnRunBenchmarks.addEventListener('click', runEmpiricalBenchmarks);

  /* ================= BOOTSTRAP ================= */
  initBlockchain();
})();
