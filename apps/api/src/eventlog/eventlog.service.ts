import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';

// Helper: convert hex string to BigInt
function hexToBigInt(hex: string): bigint {
  if (hex.startsWith('0x')) return BigInt(hex);
  return BigInt('0x' + hex);
}

// Minimal Merkle tree with SHA-256 for portability now (swap to Poseidon later)
function sha256Hex(data: Buffer | string): string {
  return createHash('sha256').update(data).digest('hex');
}

function merkleParentHex(aHex: string, bHex: string): string {
  const a = Buffer.from(aHex, 'hex');
  const b = Buffer.from(bHex, 'hex');
  return sha256Hex(Buffer.concat([a, b]));
}

@Injectable()
export class EventLogService {
  private events: { id: string; kind: string; payload: any; hashHex: string }[] = [];

  append(kind: string, payload: any): { id: string; hashHex: string } {
    const bodyHex = sha256Hex(Buffer.from(JSON.stringify(payload)));
    const prev = this.events.length ? this.events[this.events.length - 1].hashHex : ''.padStart(64, '0');
    const chainHex = sha256Hex(Buffer.from(prev + bodyHex, 'hex'));
    const id = `ev_${this.events.length}`;
    this.events.push({ id, kind, payload, hashHex: chainHex });
    return { id, hashHex: chainHex };
  }

  getById(id: string) {
    return this.events.find((e) => e.id === id) || null;
  }

  // Build a simple binary Merkle tree over event hashes; return proof for event id
  getMerkleProof(id: string) {
    const idx = this.events.findIndex((e) => e.id === id);
    if (idx < 0) return null;
    const leaves = this.events.map((e) => e.hashHex);
    if (leaves.length === 0) return null;

    // duplicate last leaf if odd length per level
    let level = leaves.slice();
    const path: string[] = [];
    let index = idx;
    const tree: string[][] = [level];

    while (level.length > 1) {
      const next: string[] = [];
      for (let i = 0; i < level.length; i += 2) {
        const left = level[i];
        const right = i + 1 < level.length ? level[i + 1] : level[i];
        const parent = merkleParentHex(left, right);
        next.push(parent);
      }
      // capture sibling for current index
      const isRight = index % 2 === 1;
      const sibIdx = isRight ? index - 1 : index + 1;
      const sibling = level[sibIdx] ?? level[index];
      path.push(sibling);

      index = Math.floor(index / 2);
      level = next;
      tree.push(level);
    }

    const root = level[0];
    return { root, path, index: idx, leaf: this.events[idx].hashHex };
  }
}
