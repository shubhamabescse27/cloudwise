import {rates} from './rates.js'
export function required(load,size='small'){
 if(!Number.isFinite(load)||load<0||!Object.hasOwn(rates.vm,size)) throw Error('Invalid traffic or VM')
 const capacity=rates.vm[size][0]
 return Math.max(rates.minimum,Math.ceil(load/(capacity*rates.target)))
}
export function estimate(input){
 // TODO Validate users, storageGB, transferGB, flags and exactly 24 hourly values.
 // TODO Calculate active instances separately from required instances, respecting delay.
 // TODO Return five itemized monthly totals and explain service and deployment choices.
 throw Error('Estimate engine is an exercise. See README.md.')
}
