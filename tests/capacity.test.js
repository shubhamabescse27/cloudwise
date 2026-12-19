import test from 'node:test'
import assert from 'node:assert/strict'
import {required} from '../public/model.js'
test('minimum and threshold',()=>assert.deepEqual([0,70,71].map(v=>required(v)),[1,1,2]))
test('large machine',()=>assert.equal(required(280,'large'),1))
test('invalid traffic',()=>assert.throws(()=>required(-1)))
import {estimate} from '../public/model.js'
const sample={traffic:Array(24).fill(0),users:10,storageGB:50,transferGB:100}
test('all five totals',()=>assert.deepEqual(estimate(sample).costs.map(c=>c.total),[3480,2328,4920,2100,10266.67]))
test('one hour delay',()=>{
 const r=estimate({...sample,traffic:[70,210,210,...Array(21).fill(70)]})
 assert.deepEqual(r.iaas.active.slice(0,4),[1,1,3,1])
 assert.deepEqual(r.iaas.breaches,[1])
})
test('reject incomplete curve',()=>assert.throws(()=>estimate({...sample,traffic:[0]})))
test('campus restrictions',()=>assert.equal(estimate({...sample,campusData:true,external:true}).deployment,'Hybrid'))
test('reserved base',()=>assert.equal(estimate(sample).mix.base,1))
