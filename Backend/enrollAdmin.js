
// import { Wallets } from 'fabric-network';
// import path from 'path';
// import fs from 'fs';
// import { fileURLToPath } from 'url';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// function getIdentityPath(walletPath, label) {
//   return path.join(walletPath, `${label}.id`);
// }

// function removeCorruptIdentity(walletPath, label) {
//   const identityPath = getIdentityPath(walletPath, label);
//   if (fs.existsSync(identityPath)) {
//     fs.unlinkSync(identityPath);
//   }
// }

// async function enrollAdmin(orgName, mspId, cryptoBasePath, walletPath) {
//   const wallet = await Wallets.newFileSystemWallet(walletPath);

//   try {
//     const existing = await wallet.get('Admin');
//     if (existing) {
//       console.log(`✅ Admin already enrolled for ${orgName}`);
//       return;
//     }
//   } catch (error) {
//     removeCorruptIdentity(walletPath, 'Admin');
//     console.warn(`⚠️ Rebuilding corrupted Admin wallet entry for ${orgName}`);
//   }

//   const certPath = path.join(
//     cryptoBasePath,
//     `users/Admin@${orgName}.example.com/msp/signcerts/cert.pem`
//   );
//   const keyDir = path.join(
//     cryptoBasePath,
//     `users/Admin@${orgName}.example.com/msp/keystore`
//   );

//   const cert = fs.readFileSync(certPath).toString();

//   // ✅ Automatically pick whatever key file exists — no hardcoding
//   const keyFiles = fs.readdirSync(keyDir).filter(f => f.endsWith('_sk'));
//   if (keyFiles.length === 0) throw new Error(`No key found in ${keyDir}`);
//   const key = fs.readFileSync(path.join(keyDir, keyFiles[0])).toString();

//   const identity = {
//     credentials: { certificate: cert, privateKey: key },
//     mspId,
//     type: 'X.509'
//   };

//   await wallet.put('Admin', identity);
//   console.log(`✅ Admin enrolled for ${orgName}`);
// }

// const CRYPTO_BASE = '/home/kevith/fabric-samples/test-network/organizations/peerOrganizations';

// await enrollAdmin(
//   'org1',
//   'Org1MSP',
//   `${CRYPTO_BASE}/org1.example.com`,
//   path.resolve(__dirname, 'wallet/org1')
// );

// await enrollAdmin(
//   'org2',
//   'Org2MSP',
//   `${CRYPTO_BASE}/org2.example.com`,
//   path.resolve(__dirname, 'wallet/org2')
// );

// console.log('✅ All wallets ready');


import { Wallets } from 'fabric-network';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function enrollAdmin(orgName, mspId, cryptoBasePath, walletPath) {
  const wallet = await Wallets.newFileSystemWallet(walletPath);

  const existing = await wallet.get('Admin');
  if (existing) {
    console.log(`✅ Admin already enrolled for ${orgName}`);
    return;
  }

  const certPath = path.join(
    cryptoBasePath,
    `users/Admin@${orgName}.example.com/msp/signcerts/cert.pem`
  );
  const keyDir = path.join(
    cryptoBasePath,
    `users/Admin@${orgName}.example.com/msp/keystore`
  );

  const cert = fs.readFileSync(certPath).toString();
    // ✅ Automatically pick whatever key file exists — no hardcoding
  const keyFiles = fs.readdirSync(keyDir).filter(f => f.endsWith('_sk'));
  if (keyFiles.length === 0) throw new Error(`No key found in ${keyDir}`);
  const key = fs.readFileSync(path.join(keyDir, keyFiles[0])).toString();

  const identity = {
    credentials: { certificate: cert, privateKey: key },
    mspId,
    type: 'X.509'
  };

  await wallet.put('Admin', identity);
  console.log(`✅ Admin enrolled for ${orgName}`);
}

const CRYPTO_BASE = '/home/azureuser/Patient_Management_System/fabric-samples/test-network/organizations/peerOrganizations';
console.log('🔐 Enrolling admins...');

await enrollAdmin(
  'org1',
  'Org1MSP',
  `${CRYPTO_BASE}/org1.example.com`,
  path.resolve(__dirname, 'wallet/org1')
);

await enrollAdmin(
  'org2',
  'Org2MSP',
  `${CRYPTO_BASE}/org2.example.com`,
  path.resolve(__dirname, 'wallet/org2')
);

console.log('✅ All wallets ready');