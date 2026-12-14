import test from 'node:test';import assert from 'node:assert';
import {encryptPrivateKey,decryptPrivateKey} from '../src/signer-vault.js';
test('signer vault encrypt decrypt',()=>{const v=encryptPrivateKey('PEM','long-passphrase');assert.doesNotMatch(JSON.stringify(v),/PEM/);assert.equal(decryptPrivateKey(v,'long-passphrase'),'PEM');assert.throws(()=>decryptPrivateKey(v,'wrong'))});
