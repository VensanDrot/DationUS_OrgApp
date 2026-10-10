import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const exports = {};
vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/bookingPaymentSummary.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports});
const {bookingPaymentSummary: summarize}=exports;
const booking={status:'CONFIRMED',total_cents:11000,price_cents:10000,tax_cents:1000,class_coverage_cents:0,cancellation_fee_cents:2500,cancellation_fee_waived:false};
const payment=(type,status,amount,tip=0,allocation='SERVICE')=>({type,settlement_status:status,amount_cents:amount,tip_cents:tip,allocation});
const ledger=(items=[],paymentStatus='PARTIALLY_PAID')=>({items,summary:{paidCents:3000,paymentStatus},cancellation_fee_summary:{paidCents:500,paymentStatus:'PARTIALLY_PAID'}});
test('payment breakdown counts only settled money and separates pending refunds and tips',()=>{
 const s=summarize(booking,ledger([payment('PAYMENT','SUCCEEDED',6000,1000),payment('PAYMENT','FAILED',7000),payment('PAYMENT','PENDING',9000),payment('REFUND','SUCCEEDED',2200,200),payment('REFUND','PENDING',500),payment('REFUND','FAILED',1000),payment('PAYMENT','SUCCEEDED',500,0,'CANCELLATION_FEE')]));
 assert.equal(s.charged,6000);assert.equal(s.refunded,2200);assert.equal(s.netPaid,3800);assert.equal(s.pendingRefund,500);assert.equal(s.tips,1000);assert.equal(s.refundedTips,200);assert.equal(s.remaining,8000);
});
test('fully refunded and paid allocations are not presented as new debt or stale tax estimates',()=>{
 for(const status of ['REFUNDED','PAID']){
  const s=summarize(booking,ledger([],status),{remaining_subtotal_cents:8000,estimated_remaining_total_cents:8800,estimated_booking_total_cents:11800,recorded_tax_cents:1000,estimated_tax_cents:800});
  assert.equal(s.remaining,0);assert.equal(s.estimated,false);assert.equal(s.tax,1000);assert.equal(s.total,11000);
 }
});
test('cancellation and no-show summaries exclude service payments and respect waived fees',()=>{
 for(const status of ['CANCELLED','NO_SHOW']){
 const entries=ledger([payment('PAYMENT','SUCCEEDED',11000),payment('PAYMENT','SUCCEEDED',500,0,'CANCELLATION_FEE')]);
 const s=summarize({...booking,status},entries);
 assert.equal(s.total,2500);assert.equal(s.charged,500);assert.equal(s.remaining,2000);
 assert.equal(summarize({...booking,status,cancellation_fee_waived:true},entries).remaining,0);
 assert.equal(summarize({...booking,status,cancellation_fee_waived:true},entries).total,0);
 }
});
test('enrollment coverage and server tax estimates keep their correct totals',()=>{
 assert.equal(summarize({...booking,class_coverage_cents:10000},ledger()).total,1000);
 const s=summarize(booking,ledger(),{remaining_subtotal_cents:8000,estimated_remaining_total_cents:8800,estimated_booking_total_cents:11800,recorded_tax_cents:1000,estimated_tax_cents:800});
 assert.equal(s.estimated,true);assert.equal(s.tax,1800);assert.equal(s.total,11800);assert.equal(s.remaining,8800);
});
