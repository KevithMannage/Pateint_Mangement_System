// // import pinataSDK from '@pinata/sdk';
// // import fs from 'fs';

// // const pinata = new pinataSDK(
// //   process.env.PINATA_API_KEY,
// //   process.env.PINATA_SECRET
// // );

// // export async function uploadToIPFS(filePath, fileName, metadata = {}) {
// //   const stream = fs.createReadStream(filePath);

// //   const options = {
// //     pinataMetadata: {
// //       name: fileName,
// //       keyvalues: Object.fromEntries(
// //         Object.entries(metadata).map(([k, v]) => [k, String(v)])
// //       )
// //     },
// //     pinataOptions: { cidVersion: 1 }
// //   };

// //   const result = await pinata.pinFileToIPFS(stream, options);
// //   return result.IpfsHash;
// // }

// // export function ipfsGatewayUrl(cid) {
// //   return `https://gateway.pinata.cloud/ipfs/${cid}`;
// // }

// // export async function unpinFromIPFS(cid) {
// //   await pinata.unpin(cid);
// // }
// import axios from 'axios';
// import FormData from 'form-data';
// import fs from 'fs';

// export async function uploadToIPFS(filePath, fileName, metadata = {}) {
//   const form = new FormData();
//   form.append('file', fs.createReadStream(filePath), fileName);

//   form.append('pinataMetadata', JSON.stringify({
//     name: fileName,
//     keyvalues: Object.fromEntries(
//       Object.entries(metadata).map(([k, v]) => [k, String(v)])
//     )
//   }));

//   form.append('pinataOptions', JSON.stringify({ cidVersion: 1 }));

//   const response = await axios.post(
//     'https://api.pinata.cloud/pinning/pinFileToIPFS',
//     form,
//     {
//       headers: {
//         ...form.getHeaders(),
//         pinata_api_key: process.env.PINATA_API_KEY,
//         pinata_secret_api_key: process.env.PINATA_SECRET,
//       },
//       maxContentLength: Infinity,
//       maxBodyLength: Infinity,
//       timeout: 60000  // 60 second timeout
//     }
//   );

//   return response.data.IpfsHash;
// }

// export function ipfsGatewayUrl(cid) {
//   return `https://gateway.pinata.cloud/ipfs/${cid}`;
// }

// export async function unpinFromIPFS(cid) {
//   await axios.delete(
//     `https://api.pinata.cloud/pinning/unpin/${cid}`,
//     {
//       headers: {
//         pinata_api_key: process.env.PINATA_API_KEY,
//         pinata_secret_api_key: process.env.PINATA_SECRET,
//       }
//     }
//   );
// }


import https from 'https';
import fs from 'fs';
import path from 'path';

export async function uploadToIPFS(filePath, fileName, metadata = {}) {
  return new Promise((resolve, reject) => {
    const boundary = '----FormBoundary' + Math.random().toString(36).substring(2);
    const fileContent = fs.readFileSync(filePath);
    const metadataStr = JSON.stringify({
      name: fileName,
      keyvalues: Object.fromEntries(
        Object.entries(metadata).map(([k, v]) => [k, String(v)])
      )
    });
    const optionsStr = JSON.stringify({ cidVersion: 1 });

    const body = Buffer.concat([
      // file part
      Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${fileName}"\r\nContent-Type: application/octet-stream\r\n\r\n`),
      fileContent,
      // metadata part
      Buffer.from(`\r\n--${boundary}\r\nContent-Disposition: form-data; name="pinataMetadata"\r\nContent-Type: application/json\r\n\r\n${metadataStr}`),
      // options part
      Buffer.from(`\r\n--${boundary}\r\nContent-Disposition: form-data; name="pinataOptions"\r\nContent-Type: application/json\r\n\r\n${optionsStr}`),
      Buffer.from(`\r\n--${boundary}--\r\n`)
    ]);

    const req = https.request({
      hostname: 'api.pinata.cloud',
      path: '/pinning/pinFileToIPFS',
      method: 'POST',
      headers: {
        pinata_api_key: process.env.PINATA_API_KEY,
        pinata_secret_api_key: process.env.PINATA_SECRET,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': body.length
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.IpfsHash) resolve(parsed.IpfsHash);
          else reject(new Error(`Pinata error: ${data}`));
        } catch (e) {
          reject(new Error(`Pinata parse error: ${data}`));
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(60000, () => {
      req.destroy();
      reject(new Error('Pinata upload timeout'));
    });

    req.write(body);
    req.end();
  });
}

export function ipfsGatewayUrl(cid) {
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
}

export async function unpinFromIPFS(cid) {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'api.pinata.cloud',
      path: `/pinning/unpin/${cid}`,
      method: 'DELETE',
      headers: {
        pinata_api_key: process.env.PINATA_API_KEY,
        pinata_secret_api_key: process.env.PINATA_SECRET,
      }
    }, (res) => {
      res.on('data', () => {});
      res.on('end', resolve);
    });
    req.on('error', reject);
    req.end();
  });
}