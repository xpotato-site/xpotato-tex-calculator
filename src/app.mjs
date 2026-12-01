import {evaluate,MathIssue,toTexValue,formatValue} from './model.mjs';
const g=id=>document.getElementById(id);
const field=g('expr'), output=g('result'), status=g('status'), copy=g('copy'), samples=g('examples');
let value=null,timer,composing=false;
const examples=['\\frac{1+3}{8}','\\sin(\\pi/2)','\\sqrt{2} + 1/3','2^{-3}','1e24 / 3'];
function calculate(){
 output.replaceChildren();status.textContent='';value=null;copy.disabled=true;
 if(!field.value.trim()){status.textContent='式を入力してください。';return;}
 try{
  value=evaluate(field.value);copy.disabled=false;
  if(globalThis.katex){katex.render(toTexValue(value),output,{trust:false,output:'htmlAndMathml',displayMode:true});}
  else output.textContent=formatValue(value);
  status.textContent='近似値';
 }catch(e){
  status.textContent=e instanceof MathIssue?e.message:'計算できませんでした。入力は消えていません。';
 }
}
function queue(){
 clearTimeout(timer);
 if(!composing)timer=setTimeout(calculate,100);
}
field.addEventListener('compositionstart',()=>{composing=true;clearTimeout(timer);});
field.addEventListener('compositionend',()=>{composing=false;queue();});
field.addEventListener('input',()=>{samples.value='';g('copied').textContent='';queue();});
samples.addEventListener('change',()=>{if(samples.value!==''){field.value=examples[Number(samples.value)];g('copied').textContent='';queue();}});
copy.addEventListener('click',async()=>{
 if(value===null)return;
 try{await navigator.clipboard.writeText(toTexValue(value));g('copied').textContent='TeX形式でコピーしました。';}
 catch{
  const fallback=g('copy-field');fallback.hidden=false;fallback.value=toTexValue(value);fallback.focus();fallback.select();
  g('copied').textContent='選択された結果をコピーしてください。';
 }
});
field.value=examples[0];calculate();
