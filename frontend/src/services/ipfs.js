/**
 * Upload file to IPFS via Pinata
 */
export async function uploadToIPFS(file) {
    const formData = new FormData();
    formData.append('file', file);
    try {
        const response = await fetch('/api/ipfs/upload', {
            method: 'POST',
            body: formData,
        });
        const data = await response.json();
        return data.ipfsCid;
    }
    catch (error) {
        console.error('Error uploading to IPFS:', error);
        throw error;
    }
}
/**
 * Upload JSON data to IPFS
 */
export async function uploadJsonToIPFS(data) {
    try {
        const response = await fetch('/api/ipfs/upload-json', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        const result = await response.json();
        return result.ipfsCid;
    }
    catch (error) {
        console.error('Error uploading JSON to IPFS:', error);
        throw error;
    }
}
/**
 * Fetch content from IPFS via gateway
 */
export async function fetchFromIPFS(cid) {
    try {
        const response = await fetch(`https://gateway.pinata.cloud/ipfs/${cid}`);
        if (!response.ok) {
            throw new Error(`IPFS fetch failed: ${response.statusText}`);
        }
        return await response.json();
    }
    catch (error) {
        console.error('Error fetching from IPFS:', error);
        throw error;
    }
}
/**
 * Pin content to IPFS
 */
export async function pinToIPFS(cid) {
    try {
        await fetch('/api/ipfs/pin', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ cid }),
        });
    }
    catch (error) {
        console.error('Error pinning to IPFS:', error);
        throw error;
    }
}
