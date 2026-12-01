import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const R=/^[+-]?\d*\.?\d+(e[+-]?\d+)?%?$/i;
const M={IF:[2,3],VLOOKUP:[3,4],INDEX:[2,3],MATCH:[2,3],LEFT:[1,2],RIGHT:[1,2],LEN:[1,1],DATE:[3,3],YEAR:[1,1],MONTH:[1,1],DAY:[1,1]};
const OP=['=<> < ><= >=','&','+-','*/','^'];
const ER=['#VALUE!','#NUM!','#N/A','#REF!','#DIV/0!','#NAME?','#CIRC!'];
let CL,CY,VL,RF;
function N(v){if(v[0]=='n')return v;if(v[0]=='b')return['n',v[1]?1:0];if(v[0]=='z')return['n',0];let s=v[1].trim();if(!R.test(s))throw 0;return['n',parseFloat(s)/100**(s.endsWith('%'))]}
function T(v){if(v[0]=='s')return v;if(v[0]=='z')return['s',''];if(v[0]=='b')return['s',v[1]?'TRUE':'FALSE'];return['s',''+Number(v[1].toPrecision(15))]}
function Q(v){if(v[0]=='b')return v;if(v[0]=='n')return['b',v[1]!==0];if(v[0]=='z')return['b',false];let s=v[1].toLowerCase();if(s=='true'||s=='false')return['b',s=='true'];throw 0}
function B(t){return{n:['n',0],s:['s',''],b:['b',false]}[t]}
function K(a,b){if(a[0]=='z')a=B(b[0]);if(b[0]=='z')b=B(a[0]);if(a[0]!=b[0])return'nsb'.indexOf(a[0])-'nsb'.indexOf(b[0]);if(a[0]=='n')return Math.sign(a[1]-b[1]);if(a[0]=='b')return a[1]-b[1];let x=a[1].toLowerCase(),y=b[1].toLowerCase();return(x>y)-(x<y)}
function P(r){return{c:r.charCodeAt(0)-65,w:+r.slice(1)}}
function F(c,r){return String.fromCharCode(65+c)+r}
function Y(n){let a=P(n[1]),b=n[0]=='R'?P(n[2]):a;return[Math.min(a.c,b.c),Math.min(a.w,b.w),Math.max(a.c,b.c),Math.max(a.w,b.w)]}
function L(n){let t=Y(n),o=[];for(let r=t[1];r<=t[3];r++)for(let c=t[0];c<=t[2];c++)o.push(F(c,r));return o}
function D(x){return'Rr'.includes(x[0])}
function tz(s){let k=[],m,r=/"(?:[^"]|"")*"|\d*\.?\d+|\$?[a-z]\$?\d+|[a-z]+|<=|>=|<>|[<>=+*/^%(),:&-]/gi;while(m=r.exec(s)){let w=m[0],u=w.toUpperCase();k.push(w[0]=='"'?['s',w.slice(1,-1).replace(/""/g,'"')]:!isNaN(w)?['n',+w]:/\d/.test(w)?['r',w.replace(/\$/g,'').toUpperCase()]:u=='TRUE'||u=='FALSE'?['b',u=='TRUE']:/[a-z]/i.test(w)?['w',u]:['o',w])}return k}
function ps(k){let p=0;const q=()=>k[p],nx=()=>k[p++];
function E(v){let t=q();return t&&t[0]=='o'&&t[1]==v?(nx(),1):0}
function pm(){let t=nx();if(!t)return['?'];if('nsb'.includes(t[0]))return t;if(t[0]=='r'){if(E(':')){let u=nx(),g=['R',t[1],u[1]];RF.push(...L(g));return g}RF.push(t[1]);return t}if(t[0]=='w'){if(E('(')){let a=[];while(q()&&!E(')')){a.push(ex(0));E(',')}return['c',t[1],a]}return['?']}if(t[1]=='('){let x=ex(0);E(')');return x}return['?']}
function ex(l){let x;if(l>4){let o=E('-')?'-':E('+')?'+':0;if(o)x=['g',o,ex(5)];else{x=pm();while(E('%'))x=['p',x]}}else{x=ex(l+1);while(q()&&q()[0]=='o'&&OP[l].includes(q()[1])){let o=nx()[1],r=l==4?ex(5):ex(l+1);x=['o',o,x,r]}}return x}
return ex(0)}
function H(t,f,s){for(let r of CL.get(f)[2]){if(r==t)return 1;let c=CL.get(r);if(c&&c[0]=='f'&&!s.has(r)){s.add(r);if(H(t,r,s))return 1}}return 0}
function V(r){let c=CL.get(r);if(!c)return['z'];if(c[0]=='v')return c[1];let v=VL.get(r);if(v)return v;if(CY.has(r))throw 6;return VL.set(r,W(c[1])),VL.get(r)}
function S(v,rs,ty){let l=-1;for(let i=0;i<rs.length;i++){let c;try{c=V(rs[i])}catch{c=0}if(!c||c[0]!=v[0])continue;let k=K(c,v);if(ty==0){if(k==0)return i}else if(k*ty>0)break;else l=i}return l}
function X(x){return Math.trunc(N(W(x))[1])}
function A(f,a){let s=[];for(let x of a){if(D(x)){for(let r of L(x)){let v=V(r);if(v[0]=='n')s.push(v[1])}}else s.push(N(W(x))[1])}if('SA'.includes(f[0])){let t=0;for(let n of s)t+=n;if(!Number.isFinite(t))throw 1;if(f[0]=='S')return['n',t];if(!s.length)throw 4;return['n',t/s.length]}return['n',s.length?Math[f=='MIN'?'min':'max'](...s):0]}
function $(a){let v=W(a[0]);if(v[0]=='z')throw 2;if(!D(a[1]))throw 0;return v}
function G(f,a){if(!M[f]&&!/^(SUM|AVERAGE|MIN|MAX|COUNT|CONCAT)$/.test(f))throw 5;let m=M[f]||[1,99];if(a.length<m[0]||a.length>m[1])throw 0;
if('SA'.includes(f[0])||f=='MIN'||f=='MAX')return A(f,a);
if(f=='COUNT'){let c=0;for(let x of a){if(D(x)){for(let r of L(x)){try{if(V(r)[0]=='n')c++}catch{}}}else{try{let v=W(x);if(v[0]=='n'||v[0]=='b')c++;else if(v[0]=='s'&&N(v)[0]=='n')c++}catch{}}}return['n',c]}
if(f=='IF'){let c=Q(W(a[0]));return c[1]?W(a[1]):a.length>2?W(a[2]):['b',false]}
if(f[0]=='V'){let v=$(a),o=X(a[2]),p=['b',true];if(a.length>3)p=Q(W(a[3]));if(o<1)throw 0;let t=Y(a[1]);if(o>t[2]-t[0]+1)throw 3;let q=S(v,L(['R',F(t[0],t[1]),F(t[0],t[3])]),p[1]?1:0);if(q<0)throw 2;return V(F(t[0]+o-1,t[1]+q))}
if(f[0]=='I'){if(!D(a[0]))throw 0;let t=Y(a[0]),r,o;if(a.length==2){let x=X(a[1]),w=t[3]==t[1]&&t[2]>t[0];r=w?1:x;o=w?x:1}else{let x=X(a[1]);r=x;o=X(a[2])}if(r<1||o<1)throw 0;if(r>t[3]-t[1]+1||o>t[2]-t[0]+1)throw 3;return V(F(t[0]+o-1,t[1]+r-1))}
if(f=='MATCH'){let v=$(a),y=1;if(a.length>2){let x=X(a[2]);y=x>0?1:x<0?-1:0}let t=Y(a[1]);if(t[3]>t[1]&&t[2]>t[0])throw 2;let q=S(v,L(a[1]),y);if(q<0)throw 2;return['n',q+1]}
if(f[0]=='C'){let o='';for(let x of a){if(D(x)){for(let r of L(x))o+=T(V(r))[1]}else o+=T(W(x))[1]}return['s',o]}
if(f=='LEFT'||f=='RIGHT'){let s=T(W(a[0])),n=1;if(a.length>1)n=X(a[1]);if(n<0)throw 0;return['s',f=='LEFT'?s[1].slice(0,n):s[1].slice(Math.max(0,s[1].length-n))]}
if(f=='LEN')return['n',T(W(a[0]))[1].length];
if(f=='DATE'){let y=X(a[0]),m=X(a[1]),d=X(a[2]);if(y<1900||y>9999)throw 1;let s=Date.UTC(y,m-1,d)/864e5+25569;if(s!=s||s<61||s>2958465)throw 1;return['n',s]}
let v=Math.floor(N(W(a[0]))[1]);if(v<61||v>2958465)throw 1;let g=new Date((v-25569)*864e5);return['n',f=='YEAR'?g.getUTCFullYear():f=='MONTH'?g.getUTCMonth()+1:g.getUTCDate()]}
function W(n){let k=n[0];if('nsb'.includes(k))return n;if(k=='?')throw 5;if(k=='r')return V(n[1]);if(k=='R')throw 0;if(k=='p')return['n',N(W(n[1]))[1]/100];if(k=='g')return n[1]=='+'?W(n[2]):['n',-N(W(n[2]))[1]];if(k=='o'){let l=W(n[2]),r=W(n[3]),o=n[1];if(o=='&')return['s',T(l)[1]+T(r)[1]];if('=<>'.includes(o[0])){let c=K(l,r);return['b',o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0]}let x=N(l)[1],y=N(r)[1];if(o=='/'&&y==0)throw 4;if(o=='^'&&x==0&&y<=0)throw(y?4:1);let s=o=='+'?x+y:o=='-'?x-y:o=='*'?x*y:o=='/'?x/y:Math.pow(x,y);if(!Number.isFinite(s))throw 1;return['n',s]}return G(n[1],n[2])}
for(let id of readdirSync(I)){let x=readFileSync(I+'/'+id+'/workbook.txt','utf8');CL=new Map();let fm=[];for(let ln of x.split(/\r?\n/)){if(!ln)continue;let[q,ct]=ln.split('\t');if(ct[0]=='='){RF=[];let s=ps(tz(ct.slice(1)));CL.set(q,['f',s,RF]);fm.push(q)}else{let v=ct[0]=="'"?['s',ct.slice(1)]:ct=='TRUE'?['b',true]:ct=='FALSE'?['b',false]:/^-?\d+(\.\d+)?$/.test(ct)?['n',+ct]:['s',ct];CL.set(q,['v',v])}}
CY=new Set();for(let f of fm)if(H(f,f,new Set()))CY.add(f);
VL=new Map();let o='';for(let f of fm){let v;try{v=V(f)}catch(err){v=['e',ER[err<7?err:6]]}o+=f+'\t'+({n:''+v[1],s:JSON.stringify(v[1]),b:v[1]?'TRUE':'FALSE',e:v[1],z:'0'})[v[0]]+'\n'}mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',o)}
