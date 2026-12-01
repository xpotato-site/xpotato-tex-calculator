import assert from 'node:assert/strict';
import {test} from 'node:test';
import {evaluate,MathIssue,toTexValue} from '../src/model.mjs';
for(const [expr,val] of [["1+2*3",7],["-2^2",-4],["(-2)^2",4],["2^-2",.25],["2^3^2",512],["frac{1+3}{8}",.5],[String.raw`\frac{2}{3}\cdot3`,2],["sin(pi/2)",1],["ln(e)",1],["sqrt{9}+abs(-2)",5],["1.2e3÷4",300]])test(expr,()=>assert.equal(evaluate(expr),val));
for(const expr of ["1/0","0^0","sqrt(-2)","tan(pi/2)","1e350","2 pi","a=1","\\href{x}{y}","(".repeat(60)+"1"+")".repeat(60),"1".repeat(513)])test("reject "+expr.slice(0,12),()=>assert.throws(()=>evaluate(expr),MathIssue));
test("scientific output escapes into TeX",()=>assert.equal(toTexValue(1e-30),"1\\times 10^{-30}"));
