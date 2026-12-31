var KEY_API='AIzaSyARiBRM_rrn4XP32eTOxZhndaV5ajpRzWs',DB='https://absensi-bkpi-default-rtdb.asia-southeast1.firebasedatabase.app',ADMIN='LjSOuPZB5meXUeIQGysJoEsot4t1';
function $(i){return document.getElementById(i)}
function say(t){$('msg').textContent=t}
function el(tag,parent,text,cls){var e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;if(parent)parent.append(e);return e}
function hariIni(){var n=new Date();return new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
function indo(t){return new Date(t+'T00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
var sesi=null,token='',habis=0;
try{sesi=JSON.parse(localStorage.getItem('sesi'))}catch(e){}
function simpanSesi(r,u){sesi=r?{r:r,u:u}:null;try{localStorage.setItem('sesi',JSON.stringify(sesi))}catch(e){}}
async function akun(aksi,isi){
  var r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+aksi+'?key='+KEY_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({returnSecureToken:true},isi))});
  var j=await r.json();if(!r.ok)throw new Error(j.error&&j.error.message||r.status);
  token=j.idToken;habis=Date.now()+(j.expiresIn-120)*1000;simpanSesi(j.refreshToken,j.localId);
}
async function tok(){
  if(token&&Date.now()<habis)return token;
  var r=await fetch('https://securetoken.googleapis.com/v1/token?key='+KEY_API,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(sesi.r)});
  var j=await r.json();if(!r.ok)throw new Error(j.error&&j.error.message||r.status);
  token=j.id_token;habis=Date.now()+(j.expires_in-120)*1000;simpanSesi(j.refresh_token,j.user_id);return token;
}
async function db(method,path,data){
  var r=await fetch(DB+'/'+path+'.json?auth='+await tok(),{method:method,body:data===undefined?undefined:JSON.stringify(data)});
  if(!r.ok)throw new Error(r.status===401||r.status===403?'ditolak':'gagal '+r.status);
  return r.json();
}
// data real-time
var aliran=null,pohon={},ulang=0;
function pasang(path,data,gabung){
  var k=path.split('/').filter(Boolean);
  if(gabung){Object.keys(data||{}).forEach(function(x){pasang(k.concat(x.split('/')).join('/'),data[x])});return}
  if(!k.length){pohon=data||{};return}
  var o=pohon;for(var i=0;i<k.length-1;i++){if(!o[k[i]]||typeof o[k[i]]!=='object')o[k[i]]={};o=o[k[i]]}
  if(data===null)delete o[k[k.length-1]];else o[k[k.length-1]]=data;
}
async function dengar(path,berubah){
  tutup();var id=++ulang;
  try{var t=await tok()}catch(e){say('Tidak bisa tersambung. Periksa internet.');setTimeout(function(){if(id===ulang)dengar(path,berubah)},5000);return}
  if(id!==ulang)return;
  var es=aliran=new EventSource(DB+(path?'/'+path:'/')+(path?'.json':'.json')+'?auth='+t);
  function terima(gabung){return function(ev){var m=JSON.parse(ev.data);pasang(m.path,m.data,gabung);say('');berubah()}}
  es.addEventListener('put',terima(false));es.addEventListener('patch',terima(true));
  es.addEventListener('auth_revoked',function(){token='';dengar(path,berubah)});
  es.addEventListener('cancel',function(){say('Akses ditolak. Periksa Rules database.')});
  es.onerror=function(){say('Menyambung ulang…');periksa(path);if(es.readyState===2){token='';setTimeout(function(){if(id===ulang)dengar(path,berubah)},5000)}};
}
async function periksa(path){
  try{var r=await fetch(DB+'/'+path+'.json?shallow=true&auth='+await tok());
    if(r.status===401||r.status===403)say('DITOLAK database ('+r.status+'). Rules belum dipasang atau belum di-Publish.');
    else if(!r.ok)say('Database error '+r.status);else say('')}
  catch(e){say('Gagal tersambung: '+e.message)}
}
function tutup(){ulang++;if(aliran){aliran.close();aliran=null}}
// tema
function tema(x){document.documentElement.dataset.tema=x;$('tema').textContent=x==='gelap'?'☀️ Terang':'🌙 Gelap';if(window.Android&&Android.tema)Android.tema(x==='gelap')}
var pt;try{pt=localStorage.getItem('tema')}catch(e){}
tema(pt||(matchMedia('(prefers-color-scheme: dark)').matches?'gelap':'terang'));
$('tema').onclick=function(){var x=document.documentElement.dataset.tema==='gelap'?'terang':'gelap';tema(x);try{localStorage.setItem('tema',x)}catch(e){}};
function tabel(id,kepala,isi){var t=$(id);t.textContent='';var h=el('tr',el('thead',t));kepala.forEach(function(x){el('th',h,x)});var b=el('tbody',t);
  isi.forEach(function(r){var tr=el('tr',b);r.forEach(function(x){el('td',tr,x)})});
  if(!isi.length)el('td',el('tr',b),'Belum ada data.').colSpan=kepala.length}
function dmy(x){return x.split('-').reverse().join('-')}
var GAYA={theme:'grid',headStyles:{fillColor:[15,118,110]}};
function simpanPdf(doc,nama){if(window.Android){Android.simpanPdf(nama,doc.output('datauristring').split(',')[1]);say('Pilih tempat menyimpan PDF.')}else doc.save(nama)}
