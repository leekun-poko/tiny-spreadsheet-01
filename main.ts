import{mkdirSync,readdirSync,readFileSync,writeFileSync}from"node:fs";
const I=process.env.MAKEFUN_INPUT_DIR??"/input",O=process.env.MAKEFUN_OUTPUT_DIR??"/output",er=c=>({c}),X=v=>v!==null&&typeof v==="object",xy=s=>[s.charCodeAt(0)-64,+s.slice(1)],mn=Math.min,mx=Math.max,EV=er("#VALUE!"),EZ=er("#DIV/0!"),ER=er("#REF!"),EN=er("#NAME?"),EA=er("#N/A"),EU=er("#NUM!"),EC=er("#CIRC!"),fin=x=>Number.isFinite(x)?x:EU,E0=Date.UTC(1899,11,30),DAY=86400000,TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d?(?::\$?[A-Z]\$?[1-9]\d?)?)(?![A-Za-z0-9_.])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y,NTX=/^([+-]?(?:\d+(?:\.\d*)?))(%?)$/;
function parse(src){const ts=[];let m;TOK.lastIndex=0;while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
 let p=0;const at=v=>ts[p]?.[5]===v;
 const bin=(nx,ops)=>()=>{let a=nx();while(ts[p]&&ops.includes(ts[p][5]))a=["b",ts[p++][5],a,nx()];return a;};
 const pct=()=>{let a=sgn();while(at("%")){p++;a=["p",a];}return a;},sgn=()=>at("-")||at("+")?["u",ts[p++][5],sgn()]:prim();
 const cmp=bin(bin(bin(bin(bin(pct,["^"]),["*","/"]),["+","-"]),["&"]),["=","<>","<",">","<=",">="]);
 function prim(){const t=ts[p++];
  if(t[1])return["v",+t[1]];if(t[2])return["v",t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){const[u,w]=t[3].replaceAll("$","").split(":"),A=xy(u);if(w===undefined)return["c",A[0],A[1]];const B=xy(w);return["r",mn(A[0],B[0]),mn(A[1],B[1]),mx(A[0],B[0]),mx(A[1],B[1])];}
  if(t[4]){const w=t[4];
   if(at("(")){p++;const a=[];while(!at(")")){a.push(cmp());if(at(","))p++;}p++;return["f",w,a];}
   return w==="TRUE"?["v",true]:w==="FALSE"?["v",false]:["w",w];}
  const e=cmp();p++;return e;}
 return cmp();}
function N(v){if(typeof v==="number")return v;if(v===null)return 0;if(X(v))return v;if(typeof v==="boolean")return v?1:0;const m=NTX.exec(v.trim());return m===null?EV:m[2]==="%"?+m[1]/100:+m[1];}
const S=v=>typeof v==="string"?v:v===null?"":X(v)?v:typeof v==="boolean"?(v?"TRUE":"FALSE"):String(Number(v.toPrecision(15))),B=v=>typeof v==="boolean"?v:X(v)?v:v===null?false:typeof v==="number"?v!==0:{"TRUE":true,"FALSE":false}[v]??EV,RK=v=>typeof v==="number"?0:typeof v==="string"?1:2;
function C(a,b){if(a===null&&b===null)return 0;
 const fill=t=>RK(t)===0?0:RK(t)===1?"":false;if(a===null)a=fill(b);if(b===null)b=fill(a);
 const ra=RK(a),rb=RK(b);if(ra!==rb)return ra<rb?-1:1;
 if(ra===1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0;}
 const x=Number(a),y=Number(b);return x<y?-1:x>y?1:0;}
function OP(op,a,b){if(op==="&"){const s=S(a);if(X(s))return s;const t=S(b);return X(t)?t:s+t;}
 if("=<><><=>=".includes(op)){if(X(a))return a;if(X(b))return b;const o=C(a,b);return{"=":o===0,"<>":o!==0,"<":o<0,">":o>0,"<=":o<=0,">=":o>=0}[op];}
 const x=N(a);if(X(x))return x;const y=N(b);if(X(y))return y;const pw=Math.pow(x,y);
 return op==="+"?x+y:op==="-"?x-y:op==="*"?x*y:op==="/"?y===0?EZ:x/y:x===0&&y===0?EU:x===0&&y<0?EZ:Number.isNaN(pw)?EU:fin(pw);}
const H=(n,c,r)=>n[0]==="c"?n[1]===c&&n[2]===r:n[0]==="r"?c>=n[1]&&c<=n[3]&&r>=n[2]&&r<=n[4]:n[0]==="b"?H(n[2],c,r)||H(n[3],c,r):n[0]==="u"?H(n[2],c,r):n[0]==="p"?H(n[1],c,r):n[0]==="f"&&n[2].some(a=>H(a,c,r));
function runBook(text){const grid=new Map(),order=[];
 for(const line of text.split("\n")){if(line==="")continue;
  const tab=line.indexOf("\t"),ref=line.slice(0,tab),body=line.slice(tab+1),[c,r]=xy(ref),cell={c,r};
  if(body[0]==="="){cell.a=parse(body.slice(1));if(H(cell.a,c,r))cell.d=EC;order.push([ref,c,r]);}
  else cell.v=body[0]==="'"?body.slice(1):body==="TRUE"?true:body==="FALSE"?false:/^-?\d+(\.\d+)?$/.test(body)?+body:body;
  grid.set(r*32+c,cell);}
 function G(c,r){const cell=grid.get(r*32+c);
  if(!cell)return null;if(cell.a===undefined)return cell.v;if(cell.b)return EC;
  if(cell.d===undefined){cell.b=1;const v=ev(cell.a);cell.b=0;cell.d=v===null?0:v;}
  return cell.d;}
 const R=n=>n[0]==="r"?n:n[0]==="c"?["r",n[1],n[2],n[1],n[2]]:null;
 const CS=q=>{const out=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)out.push(G(c,r));return out;};
 const W=n=>(v=>X(v)?v:Math.trunc(v))(N(ev(n)));
 function LK(v,list,ty){let found=-1;
  for(let i=0;i<list.length;i++){const x=list[i];if(x===null||X(x)||RK(x)!==RK(v))continue;const o=C(x,v);if(ty===0){if(o===0)return i;}else if(ty===1?o<=0:o>=0)found=i;else break;}
  return found;}
 const pick=(q,row,col)=>row<1||col<1?EV:row>q[4]-q[2]+1||col>q[3]-q[1]+1?ER:G(q[1]+col-1,q[2]+row-1);
 const side=(a,left)=>{const t=S(ev(a[0]));if(X(t))return t;const n=a.length===2?W(a[1]):1;if(X(n))return n;if(n<0)return EV;return left?t.slice(0,n):n===0?"":t.slice(-n);};
 const dpart=(a,k)=>{const n=W(a[0]);if(X(n))return n;if(n<61||n>2958465)return EU;const d=new Date(n*DAY+E0);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
 const agg=(a,mode)=>{const xs=[];for(const a2 of a){const q=R(a2);if(q!==null){for(const v of CS(q)){if(X(v))return v;if(typeof v==="number")xs.push(v);}}else{const v=N(ev(a2));if(X(v))return v;xs.push(v);}}
  const s=xs.reduce((t,x)=>t+x,0);if(mode===0)return s;if(mode===1)return xs.length===0?EZ:s/xs.length;return xs.reduce((m,x)=>mode===2?(x<m?x:m):x>m?x:m,xs.length?xs[0]:0);};
 const F={
  SUM:a=>agg(a,0),AVERAGE:a=>agg(a,1),MIN:a=>agg(a,2),MAX:a=>agg(a,3),
  COUNT(a){let n=0;for(const a2 of a){const q=R(a2);if(q!==null){for(const v of CS(q))if(typeof v==="number")n++;}else{const v=ev(a2);if(!X(v)&&(typeof v!=="string"||!X(N(v))))n++;}}return n;},
  IF(a){const c=B(ev(a[0]));return X(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false;},
  VLOOKUP(a){const v=ev(a[0]);if(X(v))return v;if(v===null)return EA;const q=R(a[1]);if(q===null)return EV;const col=W(a[2]);if(X(col))return col;const ap=a.length===4?B(ev(a[3])):true;if(X(ap))return ap;const k=LK(v,CS(["r",q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?EA:pick(q,k+1,col);},
  INDEX(a){const q=R(a[0]);if(q===null)return EV;let row=W(a[1]);if(X(row))return row;let col=1;if(a.length===3){col=W(a[2]);if(X(col))return col;}else if(q[2]===q[4]&&q[3]>q[1]){col=row;row=1;}return pick(q,row,col);},
  MATCH(a){const v=ev(a[0]);if(X(v))return v;if(v===null)return EA;const q=R(a[1]);if(q===null)return EV;const ty=a.length===3?W(a[2]):1;if(X(ty))return ty;if(q[2]!==q[4]&&q[1]!==q[3])return EA;const k=LK(v,CS(q),Math.sign(ty));return k<0?EA:k+1;},
  CONCAT(a){let s="";for(const a2 of a){const q=R(a2);for(const v of q!==null?CS(q):[ev(a2)]){const t=S(v);if(X(t))return t;s+=t;}}return s;},
  LEFT:a=>side(a,true),RIGHT:a=>side(a,false),
  LEN(a){const t=S(ev(a[0]));return X(t)?t:t.length;},
  DATE(a){const p=a.map(W),bad=p.find(X);if(bad!==undefined)return bad;if(p[0]<1900||p[0]>9999)return EU;const sr=(Date.UTC(p[0],p[1]-1,1)+(p[2]-1)*DAY-E0)/DAY;return sr<61||sr>2958465?EU:sr;},
  YEAR:a=>dpart(a,0),MONTH:a=>dpart(a,1),DAY:a=>dpart(a,2)};
 function ev(n){if(n[0]==="v")return n[1];if(n[0]==="c")return G(n[1],n[2]);if(n[0]==="r")return EV;if(n[0]==="w")return EN;
  if(n[0]==="u"){const v=ev(n[2]);if(n[1]==="+")return v;const x=N(v);return X(x)?x:x===0?0:-x;}
  if(n[0]==="p"){const x=N(ev(n[1]));return X(x)?x:x/100;}
  if(n[0]==="b")return OP(n[1],ev(n[2]),ev(n[3]));
  const f=F[n[1]];return f===undefined?EN:f(n[2]);}
 const show=v=>X(v)?v.c:typeof v==="boolean"?(v?"TRUE":"FALSE"):typeof v==="string"?JSON.stringify(v):String(v);
 return order.map(([ref,c,r])=>ref+"\t"+show(G(c,r))+"\n").join("");}
for(const id of readdirSync(I).sort()){mkdirSync(O+"/"+id,{recursive:true});writeFileSync(O+"/"+id+"/values.txt",runBook(readFileSync(I+"/"+id+"/workbook.txt","utf8")));}
