// import { Wallets } from 'fabric-network';
// import fs from 'fs';
// import path from 'path';

// const walletPath = path.join(process.cwd(), 'wallet/org1'); // Wallet folder in your backend

// const certPath = '/home/kevith/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp/signcerts/cert.pem';

// const keyPath = '/home/kevith/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp/keystore/917f3d105f3f5bb34112558eebb6804bd71288372f813d75c0d53de265174d6d_sk';

// async function main() {
//     const wallet = await Wallets.newFileSystemWallet(walletPath);

//     const cert = fs.readFileSync(certPath).toString();
//     const key = fs.readFileSync(keyPath).toString();

//     const identity = {
//         credentials: {
//             certificate: cert,
//             privateKey: key,
//         },
//         mspId: 'Org1MSP',
//         type: 'X.509',
//     };

//     await wallet.put('Admin', identity);
//     console.log('✅ Admin identity added to wallet');
// }

// main().catch(console.error);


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

const CRYPTO_BASE = '/home/kevith/fabric-samples/test-network/organizations/peerOrganizations';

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