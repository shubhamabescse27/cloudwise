import test from 'node:test'
import assert from 'node:assert/strict'
import {required} from '../public/model.js'
test('minimum and threshold',()=>assert.deepEqual([0,70,71].map(v=>required(v)),[1,1,2]))
test('large machine',()=>assert.equal(required(280,'large'),1))
test('invalid traffic',()=>assert.throws(()=>required(-1)))
