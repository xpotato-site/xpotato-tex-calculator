const names=new Set(["sin","cos","tan","ln","sqrt","abs","frac","pi","e"]);
export class MathIssue extends Error{
 constructor(message,position){super(message);this.position=position;}
}
export function evaluate(input){
 if(typeof input!=="string"||input.length>512)throw new MathIssue("512文字以内の式を入力してください。",0);
 let i=0,token,depth=0;
 const err=(msg)=>{throw new MathIssue(msg,token?.pos??i);};
 function next(){
  while(i<input.length&&/\s/u.test(input[i]))i++;
  const pos=i,s=input.slice(i),c=input[i];
  if(!s){token={type:"end",pos};return;}
  if("+-*/^(){}".includes(c)){token={type:c,pos};i++;return;}
  if("×÷−".includes(c)){token={type:{"×":"*","÷":"/","−":"-"}[c],pos};i++;return;}
  const number=s.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?/);
  if(number){i+=number[0].length;token={type:"num",value:Number(number[0]),pos};return;}
  const name=s.match(/^(\\?)([a-zA-Z]+)/);
  if(name){
   i+=name[0].length;const val=name[2];
   if(name[1]&&["cdot","times","div"].includes(val)){token={type:val==="div"?"/":"*",pos};return;}
   if(names.has(val)){token={type:val,pos};return;}
   throw new MathIssue("この記号やコマンドには対応していません。",pos);
  }
  throw new MathIssue("この文字は使えません。",pos);
 }
 function read(type){if(token.type!==type)return false;next();return true;}
 function expect(type){if(!read(type))err(type+" が必要です。");}
 function op(f){if(++depth>48)err("括弧や累乗の入れ子が深すぎます。");try{return f();}finally{depth--;}}
 function bounded(v){if(!Number.isFinite(v))err("実数で計算できる範囲を超えました。");return Object.is(v,-0)?0:v;}
 function div(a,b){if(b===0)err("0で割ることはできません。");return bounded(a/b);}
 function group(){
  if(read("(")){const x=op(add);expect(")");return x;}
  if(read("{")){const x=op(add);expect("}");return x;}
  err("関数の引数は () または {} で囲んでください。");
 }
 function primary(){
  if(token.type==="num"){const x=token.value;next();return bounded(x);}
  if(read("pi"))return Math.PI;
  if(read("e"))return Math.E;
  if(token.type==="("||token.type==="{")return group();
  if(read("frac")){const numerator=group(), denominator=group();return div(numerator,denominator);}
  const f=token.type;
  if(["sin","cos","tan","ln","sqrt","abs"].includes(f)){
   next();const x=group();
   if(f==="ln"&&x<=0)err("ln の引数は0より大きくしてください。");
   if(f==="sqrt"&&x<0)err("負の数の平方根には対応していません。");
   if(f==="tan"&&Math.abs(Math.cos(x))<1e-13)err("この角度のtanは計算しません。");
   return bounded(Math[f==="ln"?"log":f](x));
  }
  err("数、定数、または括弧を入力してください。");
 }
 function power(){const x=primary();if(!read("^"))return x;const a=op(unary);if(x===0&&a===0)err("0の0乗はこの電卓では定義しません。");return bounded(x**a);}
 function unary(){if(read("-"))return -op(unary);if(read("+"))return op(unary);return power();}
 function times(){let x=unary();for(;;){if(read("*"))x=bounded(x*unary());else if(read("/"))x=div(x,unary());else return x;}}
 function add(){let x=times();for(;;){if(read("+"))x=bounded(x+times());else if(read("-"))x=bounded(x-times());else return x;}}
 next();const result=add();
 if(token.type!=="end")err("式の区切りを確認してください。乗算の記号は省略できません。");
 return bounded(result);
}
export function formatValue(value){
 if(!Number.isFinite(value))throw new TypeError("Finite numeric value required");
 return value===0?"0":String(Number(value.toPrecision(13)));
}
export function toTexValue(value){
 return formatValue(value).replace(/e([+-]?\d+)$/u,(_,p)=>"\\times 10^{"+String(Number(p))+"}");
}
