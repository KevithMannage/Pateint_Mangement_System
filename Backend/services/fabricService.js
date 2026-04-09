import { Gateway, Wallets } from 'fabric-network';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Needed for __dirname in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHANNEL = 'mychannel';
const CHAINCODE = 'hospital';

/**
 * Build a connected Fabric gateway for a given org identity.
 * orgConfig: { ccpPath, walletPath, identity }
 */
// async function getContract(orgConfig) {
//   const { ccpPath, walletPath, identity } = orgConfig;

//   const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
//   const wallet = await Wallets.newFileSystemWallet(walletPath);

//   const gateway = new Gateway();
//   await gateway.connect(ccp, {
//     wallet,
//     identity,
//     discovery: { enabled: flase, asLocalhost: false },
//     eventHandlerOptions: {
//     commitTimeout: 300,  // 5 minutes
//     endorseTimeout: 300
//   }
//   });

//   const network = await gateway.getNetwork(CHANNEL);
//   const contract = network.getContract(CHAINCODE);

//   return { gateway, contract };
// }

async function getContract(orgConfig) {
  const { ccpPath, walletPath, identity } = orgConfig;

  const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
  const wallet = await Wallets.newFileSystemWallet(walletPath);

  const identityObj = await wallet.get(identity);
  if (!identityObj) {
    throw new Error(`Identity '${identity}' not found in wallet`);
  }

  const gateway = new Gateway();
  await gateway.connect(ccp, {
    wallet,
    identity,
    discovery: { enabled: true, asLocalhost: true },
    eventHandlerOptions: {
      commitTimeout: 300,
      endorseTimeout: 300
    },
    // Add connection timeout options
    'grpc.keepalive_timeout_ms': 5000,
    'grpc.keepalive_time_ms': 30000,
    'grpc.http2.min_time_between_pings_ms': 10000,
    'grpc.keepalive_permit_without_calls': 1,
  });

  const network = await gateway.getNetwork(CHANNEL);
  const contract = network.getContract(CHAINCODE);

  return { gateway, contract };
}
/**
 * Submit a transaction (write to ledger)
 */
// export async function submitTx(orgConfig, fnName, ...args) {
//   const { gateway, contract } = await getContract(orgConfig);
//   try {
//     // console.log(gateway, contract, fnName, args);
//     const result = await contract.submitTransaction(fnName, ...args);
//     console.log(result);
//     if (result === undefined || result === null) {
//       console.warn(`[submitTx] ${fnName} returned null/undefined result`);
//       return { success: true };
//     }
//     const resultStr = result.toString();
//     if (!resultStr || resultStr.trim() === '') {
//       console.warn(`[submitTx] ${fnName} returned empty string result`);
//       return { success: true };
//     }
//     try {
//       return JSON.parse(resultStr);
//     } catch (parseErr) {
//       console.warn(`[submitTx] ${fnName} result not JSON, returning string`);
//       return { result: resultStr };
//     }
//   } finally {
//     gateway.disconnect();
//   }
// }
export async function submitTx(orgConfig, fnName, ...args) {
  let gateway;
  try {
    const { gateway: gw, contract } = await getContract(orgConfig);
    gateway = gw;
    const result = await contract.submitTransaction(fnName, ...args);
    if (!result || result.length === 0) return { success: true };
    const resultStr = Buffer.isBuffer(result) ? result.toString('utf8') : String(result);
    if (!resultStr.trim()) return { success: true };
    try { return JSON.parse(resultStr); }
    catch { return { result: resultStr }; }
  } catch (err) {
    console.error(`[submitTx] ${fnName} failed:`, err.message);
    throw err;
  } finally {
    if (gateway) gateway.disconnect();
  }
}
// export async function submitTx(orgConfig, fnName, ...args) {
//   let gateway, contract;
  
//   try {
//     const result = await getContract(orgConfig);
//     gateway = result?.gateway;
//     contract = result?.contract;
//     console.log('[submitTx] gateway:', !!gateway, 'contract:', !!contract);
//   } catch (err) {
//     console.error('[submitTx] getContract FAILED:', err.stack);
//     throw err;
//   }

//   try {
//     console.log('[submitTx] calling:', fnName, ...args);
//     const result = await contract.submitTransaction(fnName, ...args);
//     console.log('[submitTx] raw result:', result, typeof result);
//     if (!result || result.length === 0) return { success: true };
//     const resultStr = Buffer.isBuffer(result) ? result.toString('utf8') : String(result);
//     if (!resultStr.trim()) return { success: true };
//     try { return JSON.parse(resultStr); } 
//     catch { return { result: resultStr }; }
//   } catch (err) {
//     console.error('[submitTx] FULL STACK:', err.stack);  // ← full stack
//     throw err;
//   } finally {
//     gateway?.disconnect();
//   }
// }
/**
 * Evaluate a transaction (read-only)
 */
export async function evaluateTx(orgConfig, fnName, ...args) {
  const { gateway, contract } = await getContract(orgConfig);
  try {
    const result = await contract.evaluateTransaction(fnName, ...args);
    console.log(result);
    if (result === undefined || result === null) {
      console.warn(`[evaluateTx] ${fnName} returned null/undefined result`);
      return null;
    }
    const resultStr = result.toString();
    if (!resultStr || resultStr.trim() === '') {
      console.warn(`[evaluateTx] ${fnName} returned empty string result`);
      return null;
    }
    try {
      return JSON.parse(resultStr);
    } catch (parseErr) {
      console.warn(`[evaluateTx] ${fnName} result not JSON, returning string`);
      return resultStr;
    }
  } finally {
    gateway.disconnect();
  }
}

/**
 * Returns orgConfig for the org making the request.
 */
// export function getOrgConfig(mspId) {
//   const configs = {
//     Org1MSP: {
//       ccpPath: path.resolve(
//         __dirname,
//         '../../connection-org1.json'
//       ),
//       walletPath: path.resolve(__dirname, '../wallet/org1'),
//       identity: 'Admin'
//     },
//     Org2MSP: {
//       ccpPath: path.resolve(
//         __dirname,
//         '../../connection-org2.json'
//       ),
//       walletPath: path.resolve(__dirname, '../wallet/org2'),
//       identity: 'Admin'
//     }
//   };

//   if (!configs[mspId]) throw new Error(`Unknown MSP: ${mspId}`);
//   return configs[mspId];
// }

export function getOrgConfig(mspId) {
  const configs = {
    Org1MSP: {
      ccpPath:    path.resolve(__dirname, '../config/connection-org1.json'),
      walletPath: path.resolve(__dirname, '../wallet/org1'),
      identity:   'Admin'
    },
    Org2MSP: {
      ccpPath:    path.resolve(__dirname, '../config/connection-org2.json'),
      walletPath: path.resolve(__dirname, '../wallet/org2'),
      identity:   'Admin'
    }
  };
  if (!configs[mspId]) throw new Error(`Unknown MSP: ${mspId}`);
  return configs[mspId];
}