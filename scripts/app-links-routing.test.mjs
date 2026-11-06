import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const exports={};vm.runInNewContext(ts.transpileModule(readFileSync("src/lib/appLink.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,URL,URLSearchParams});
const {appLinkTarget:target,incomingAppLink:incoming,appLinkReturn:back}=exports;
const id="12345678-1234-1234-1234-123456789abc";
test("trusted HTTPS links retain workspace, resolve native routes and continue safely after sign-in",()=>{
 const path=`/bookings/${id}?org=luxe`;
 assert.equal(target(path).destination.pathname,"/booking/[id]");assert.equal(target(path).organization,"luxe");
 const href=incoming("https://org.example.test"+path,"https://org.example.test");
 assert.equal(back(href).params.path,path);
 assert.equal(target(`/classes?enrollment=${id}`).destination.pathname,"/enrollment/[id]");
 assert.equal(target(`/classes?enrollment=${id}`).permissions.includes("VIEW_BILLING"),true);
 assert.equal(target("/my-calendar?date=2026-10-12").worker,true);
 assert.equal(incoming("https://org.example.test/invite/"+"x".repeat(32),"https://org.example.test"),"/invite/"+"x".repeat(32));
});
test("untrusted hosts, malformed paths and browser-only financial links never become app destinations",()=>{
 for(const path of ["//evil.test", "/bookings/../login", "/bookings/%2fsecret", "/classes?enrollment=oops", "/pay/"+"x".repeat(32),"/save-card/"+"x".repeat(32),"/bookings/x\\bad",null]) assert.equal(target(path),null);
 for(const path of ["https://evil.test/bookings/"+id,"https://org.example.test.evil.test/bookings/"+id,"http://org.example.test/bookings/"+id]) assert.equal(incoming(path,"https://org.example.test"),"/+not-found");
 assert.equal(back("https://evil.test"),null);assert.equal(back("/open?path=https://evil.test"),null);
});

test("business edit and secondary links resolve without falling into the not-found screen",()=>{
 for(const [path,native] of [[`/branches/${id}/edit`,"/branch/edit/[id]"],[`/team/workers/${id}/edit`,"/team/worker/[id]"],["/services/new","/service/new"],["/classes/programs/new","/class-program/new"],["/customer-follow-up/settings","/customer-follow-up/settings"],["/waitlist/new","/waitlist/new"]]){const dest=target(path).destination;assert.equal(typeof dest==='string'?dest:dest.pathname,native)}
});

test("rebooking links preserve the source and require booking creation access",()=>{
 const value=target(`/bookings?rebook=${id}&org=luxe`);
 assert.equal(value.destination.pathname,"/booking/new");
 assert.equal(value.destination.params.rebook,id);
 assert.ok(value.permissions.includes("CREATE_BOOKING"));
 assert.equal(target("/bookings?rebook=bad"),null);
});

 test("intake links require intake management rather than unrelated service viewing",()=>{
  for(const path of ["/intake-forms", `/intake-forms/${id}`]) {
   assert.equal(target(path).permissions.join(","), "MANAGE_INTAKE");
  }
 });
