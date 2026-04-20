import { isAllowed, setAllowed, requestAccess, signTransaction, isConnected } from '@stellar/freighter-api';
import { Horizon, TransactionBuilder, Networks, Asset, Operation } from '@stellar/stellar-sdk';

const server = new Horizon.Server("https://horizon-testnet.stellar.org");
let connectedPublicKey = null;

// UI Elements
const connectBtn = document.getElementById("connect-btn");
const addressEl = document.getElementById("wallet-address");
const balanceEl = document.getElementById("xlm-balance");
const sendBtn = document.getElementById("send-btn");
const transferForm = document.getElementById("transfer-form");
const destInput = document.getElementById("destination");
const amountInput = document.getElementById("amount");
const statusPanel = document.getElementById("status-panel");
const statusMsg = document.getElementById("status-message");
const txLink = document.getElementById("tx-link");

// Event Listeners
connectBtn.addEventListener("click", handleConnectToggle);
transferForm.addEventListener("submit", handleSendTransaction);

function showStatus(message, type) {
  statusPanel.className = `status-panel ${type}`;
  statusMsg.innerText = message;
  txLink.classList.add("hidden");
}

function showSuccessLink(message, hash) {
  statusPanel.className = `status-panel success`;
  statusMsg.innerText = message;
  txLink.href = `https://stellar.expert/explorer/testnet/tx/${hash}`;
  txLink.classList.remove("hidden");
}

function hideStatus() {
  statusPanel.className = "status-panel hidden";
  txLink.classList.add("hidden");
}

async function checkConnection() {
  if (await isConnected() && await isAllowed()) {
    try {
      const publicKey = await requestAccess();
      await updateWalletUI(publicKey);
    } catch (e) {
      console.warn("Could not auto-connect.");
    }
  }
}

async function handleConnectToggle() {
  if (connectedPublicKey) {
    // Disconnect
    connectedPublicKey = null;
    addressEl.innerText = "Not Connected";
    balanceEl.innerText = "0.00";
    connectBtn.innerText = "Connect Freighter";
    connectBtn.classList.remove("danger");
    sendBtn.disabled = true;
    hideStatus();
  } else {
    // Connect
    try {
      const isFreighterInstalled = await isConnected();
      if (!isFreighterInstalled) {
        showStatus("Freighter wallet is not installed! Get it at freighter.app", "error");
        return;
      }
      const publicKey = await requestAccess();
      await updateWalletUI(publicKey);
    } catch (error) {
      showStatus("Connection failed: " + error, "error");
    }
  }
}

async function updateWalletUI(publicKey) {
  connectedPublicKey = publicKey;
  addressEl.innerText = `${publicKey.substring(0, 6)}...${publicKey.substring(publicKey.length - 6)}`;
  connectBtn.innerText = "Disconnect";
  connectBtn.classList.add("danger");
  sendBtn.disabled = false;
  hideStatus();
  
  await fetchBalance();
}

async function fetchBalance() {
  if (!connectedPublicKey) return;
  
  try {
    const account = await server.loadAccount(connectedPublicKey);
    const nativeBalance = account.balances.find((b) => b.asset_type === "native");
    if (nativeBalance) {
      balanceEl.innerText = parseFloat(nativeBalance.balance).toFixed(2);
    } else {
      balanceEl.innerText = "0.00";
    }
  } catch (error) {
    if (error.response && error.response.status === 404) {
       balanceEl.innerText = "0.00";
       showStatus("Account not funded on Testnet.", "error");
    } else {
       console.error("Error fetching balance:", error);
    }
  }
}

async function handleSendTransaction(e) {
  e.preventDefault();
  if (!connectedPublicKey) return;

  const destination = destInput.value.trim();
  const amount = amountInput.value.trim();

  if (!destination || !amount) {
    showStatus("Please enter destination and amount.", "error");
    return;
  }

  showStatus("Building and signing transaction...", "loading");
  sendBtn.disabled = true;

  try {
    const account = await server.loadAccount(connectedPublicKey);
    const fee = await server.fetchBaseFee();

    const transaction = new TransactionBuilder(account, {
      fee,
      networkPassphrase: Networks.TESTNET,
    })
      .addOperation(Operation.payment({
        destination,
        asset: Asset.native(),
        amount: amount.toString(),
      }))
      .setTimeout(30)
      .build();

    const xdr = transaction.toXDR();
    
    // Request signature from Freighter
    const signedData = await signTransaction(xdr, { networkPassphrase: Networks.TESTNET });
    
    if (signedData.error) {
       throw new Error(signedData.error);
    }

    showStatus("Submitting to Stellar Testnet...", "loading");
    
    const txToSubmit = TransactionBuilder.fromXDR(signedData.signedTxXdr, Networks.TESTNET);
    const response = await server.submitTransaction(txToSubmit);
    
    showSuccessLink("Transaction successful!", response.hash);
    
    // Refresh balance
    destInput.value = '';
    amountInput.value = '';
    await fetchBalance();
    
  } catch (error) {
    console.error("Transaction failed:", error);
    showStatus(`Transaction failed: ${error.message || error}`, "error");
  } finally {
    sendBtn.disabled = false;
  }
}

// On load
checkConnection();
