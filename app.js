import {drawPet} from './face.js';
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)];
const glyphs={sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 6q6 6 0 12',usb:'M12 21V4 M9 6l3-4 3 4 M12 17l-6-4v-3 M12 14l6-4V8 M5 10a1 1 0 1 0 2 0a1 1 0 1 0-2 0 M17 6h2v2h-2Z M11 20a1 1 0 1 0 2 0a1 1 0 1 0-2 0',arrow:'M3 12h17M13 5l7 7-7 7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',tune:'M4 7h3m5 0h8M4 17h8m5 0h3 M7 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M12 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',touch:'M9 11V5a1.6 1.6 0 0 1 3.2 0v7l1-2q2-1 3 1 2-1 3 1 2 0 2 2l-1 5q-1 3-4 3h-5l-6-7q-1-3 2-2l2 2v-4M5 8A6 6 0 0 1 16 4',motion:'M7 6l-3 3m0-4v4h4m9 9 3-3m0 4v-4h-4 M9 3a9 9 0 0 1 12 9 M15 21A9 9 0 0 1 3 12 M8 14l3-6 5 2-3 6Z',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 17.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0'};
for(const i of all('[data-icon]'))i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[i.dataset.icon]+'"/></svg>';
const emotions=['Спокойствие','Радость','Злость','Грусть','Слёзы','Влюблённость','Мечты','Удивление','Головокружение','Отдых','Жар','Сон','Загрузка','Пасхалка'];
let badgeDirty=false,fw03=false,bleAllowed=false,saving=false,reading=false,dayCount=0,batCount=0,collect=null;
let state=[1,0,0,1,40,40,0,9,1,0,0,255,1,1,1,0],mood=0,dirty=false,active='home',lastPet=0;
const colors=['#f23849','#f27020','#d9aa00','#009d71','#1474e9','#8641df','#df3082'];
const names=['Красный','Оранжевый','Жёлтый','Зелёный','Синий','Фиолетовый','Розовый'];
function route(){
  active=['panel','install','guide','developers','debug'].includes(location.hash.slice(1))?location.hash.slice(1):'home';
  for(const s of all('main>section'))s.hidden=s.id!==active;
  for(const a of all('nav a'))a.classList.toggle('current',a.hash==='#'+(active==='debug'?'developers':active));
  $(active==='debug'?'debugRules':'diaryRules').append($('ruleBox'));
  if(active==='debug')$('ruleBox').open=true;
  if(active==='panel')drawPet(document.querySelector('#panel canvas'),0,0,state[2],colors[state[1]],state[3],+$('expression').value);
  scrollTo(0,0);
}
onhashchange=route;route();
let effect=-1,startedAt=0,touchTimes=[],nextEgg=0;
function feel(i){effect=-1;mood=(i+12)%12;$('feeling').textContent=emotions[mood];}
for(const btn of all('[data-dir]'))btn.onclick=()=>feel(mood+Number(btn.dataset.dir));
$('pet').onclick=()=>{
 const t=performance.now();
 touchTimes=touchTimes.filter(x=>t-x<=750);touchTimes.push(t);
 if(touchTimes.length===3){
   touchTimes=[];startedAt=t;effect=nextEgg;nextEgg=(nextEgg+1)%3;
   $('feeling').textContent=['Шаринган','Шесть глаз','Воля'][effect];return;
 }
 if(effect<0){feel(Date.now()-lastPet<2500?5:1);lastPet=Date.now();}
};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let lastFrame=0;
$('listen').onclick=()=>drawPet.sing(mood).catch(error);
const expressions='Спокойствие|Радость|Грусть|Злость|Удивление|Сонливость|Сон|Скепсис|Любопытство|Любовь|Головокружение|Ой!|Рассеянность|Воспалённый глаз|Укачало|Недомогание|Усталость|Без сил|Раздражение|Ярость|В гневе|Ворчание|Возмущение|Задиристость|Обида|Отвращение|Подозрение|Недоверие|Испуг|Нервозность|Уныние|Одиночество|Хмурость|Апатия|Смущение|Самодовольство|Скука|Шок|Тревога|Недоумение|Восторг|Подмигивание|Довольство|Уют|Да|Нет'.split('|');
expressions.forEach((s,i)=>$('expression').add(new Option(s,i)));
$('tryMood').onclick=async()=>{
 if(!port){toast('Для примерки на брелоке подключите USB и откройте лицо Чпока.');return;}
 try {await send('PREVIEW '+$('expression').value);toast('Выражение на брелоке на 4,5 секунды');}catch(e){error(e);}
};
function animate(t){
  if(t-lastFrame>=(reduce.matches?200:15) && ['home','panel'].includes(active)){
    lastFrame=t;
    if(effect>=0 && t-startedAt>4500)feel(mood);
    if(active==='home' && effect>=0)drawPet.effect($('pet').querySelector('canvas'),effect,reduce.matches?0:t-startedAt,state[3]);
    else drawPet(document.querySelector('#'+active+' canvas'),reduce.matches?0:t,active==='home'?mood:0,state[2],colors[state[1]],state[3],active==='panel'?+$('expression').value:-1);
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
for(const [file,title] of [['care','Уход'],['level','Уровень'],['maze','Лабиринт'],['coin','Монетка']]){
 const card=document.createElement('article');
 card.innerHTML='<img class="screen" loading="lazy" src="'+file+'.png" alt=""><b>'+title+'</b>';
 $('previews').append(card);
}
const tabs=all('.tabs button');
function tab(i){tabs.forEach((b,k)=>b.classList.toggle('active',i===k));all('#panel .sheet').forEach((el,k)=>el.hidden=i!==k);if(i===3 && port)send('GET').catch(error);}
tabs.forEach((b,i)=>b.onclick=()=>tab(i));
let note;
function toast(message){clearTimeout(note);$('toast').hidden=false;$('toast').textContent=message;note=setTimeout(()=>$('toast').hidden=true,5500);}
function error(e){toast(e.name==='NotFoundError'?'Устройство не выбрано':e.message||String(e));}
function update(){
 document.documentElement.style.setProperty('--accent',colors[state[1]]);
 all('#colors button').forEach((b,i)=>b.classList.toggle('active',state[1]===i));
 all('#looks button').forEach((b,i)=>b.classList.toggle('active',state[2]===i));
 for(const b of all('[data-key]')){
   const i=+b.dataset.key,v=state[i>=10?i+2:i];
   if(b.type==='checkbox')b.checked=Boolean(v);else b.value=v;
   if(b.type==='range')b.previousElementSibling.textContent=v+'%';
 }
}
for(const [i,c] of colors.entries()){
 const b=document.createElement('button');b.style.background=c;b.title=names[i];b.setAttribute('aria-label',names[i]);b.onclick=()=>{state[1]=i;dirty=true;update();};$('colors').append(b);
}
all('#looks button').forEach((b,i)=>b.onclick=()=>{state[2]=i;dirty=true;update();});
for(const b of all('[data-key]'))b.oninput=()=>{state[+b.dataset.key>=10?+b.dataset.key+2:+b.dataset.key]=Number(b.type==='checkbox'?b.checked:b.value);dirty=true;update();};
update();
const enc=new TextEncoder(),dec=new TextDecoder();
const hex=t=>Array.from(enc.encode(t),x=>x.toString(16).padStart(2,'0')).join('');
const unhex=s=>dec.decode(Uint8Array.from((s||'').match(/../g)||[],x=>parseInt(x,16)));
let port,reader,writer,device,control,queue=Promise.resolve(),pending=null,timer,connected=false,readTask,profileDirty=false;
const serialAvailable=()=>{if(!navigator.serial)throw Error('Для USB откройте сайт в Chrome или Edge на компьютере через HTTPS или localhost.');};
function link(enabled){
 connected=enabled;
 $('showBle').hidden=!(enabled&&port&&fw03);
 $('pairBle').hidden=$('bleHelp').hidden=enabled;
 for(const el of all('.devUsb'))el.textContent=enabled&&port?'Отключить USB':'Подключить USB';
 if(!enabled){
   $('devStatus').textContent=$('debugStatus').textContent='Для диагностики подключите USB.';
   $('batCount').textContent=$('devMode').textContent=$('ntp').textContent=$('otaState').textContent='';
   $('devOn').classList.remove('active');$('devOff').classList.remove('active');
   $('otaInstall').disabled=true;$('otaCheck').disabled=false;
   $('badgeForm').reset();badgeDirty=false;showBadge();
   $('rules').replaceChildren();$('needBars').replaceChildren();$('whyList').replaceChildren();
   $('chart').hidden=true;$('dayRead').textContent='';$('nowFace').textContent='Жду Чпока';
   $('whyText').textContent='Откройте лицо на брелоке.';fw03=bleAllowed=false;
   batCount=dayCount=0;
 }
 $('connect').classList.toggle('linked',enabled);
 $('connect').querySelector('span').textContent=enabled?(port?'USB · Отключить':'BLE · Отключить'):'Подключить';
 $('pair').textContent=enabled?'Отключить':'Подключить';
 $('connection').textContent=enabled?'Чпок на связи':'Предпросмотр';
 if(!enabled){$('details').textContent='Подключите брелок, чтобы записать изменения.';$('network').reset();$('wifiStatus').textContent='';$('networks').replaceChildren();$('profile').reset();$('history').replaceChildren();$('meters').replaceChildren();$('cause').textContent='Для просмотра нужен USB.';profileDirty=false;}
}
function parse(line){
 if(!line.startsWith('CH1 '))return;
 const [_,op,...v]=line.split(' ');
 if(op==='OK'||op==='ERROR'){
   if(pending){clearTimeout(pending.timeout);const task=pending;pending=null;op==='OK'?task.resolve():task.reject(Error('Брелок отклонил команду. Проверьте значения.'));}
 }
 if(op==='STATE'){
  const n=v.map(Number);
  if(n[0]!==1||n.length<12)return;
  if(!dirty){state=[...n.slice(0,12),...state.slice(12)];update();}
  const batt=n[11]===255?'':n[11]+'% · ';
  $('details').textContent=batt+(emotions[n[10]]||'Чпок')+(n.length>12?' · '+n[12]+' °C':'');
  if(n.length===12)return;
  $('needBars').replaceChildren();
  $('cause').textContent='За день около '+n[19]+' шагов. Настроение по модели Пипа — '+(['сон','редкое событие','самочувствие','недавняя реакция','потребности','время суток','движение или зарядка','ритм дня'][n[20]]||'первые впечатления')+'.';
  $('meters').replaceChildren();
  ['Еда','Сон','Игра','Ласка','Прогулка'].forEach((name,i)=>{
    const l=document.createElement('label'),bar=document.createElement('meter');bar.max=100;bar.value=n[14+i];l.textContent=name+' · '+bar.value+'%';l.append(bar);$('meters').append(l);$('needBars').append(l.cloneNode(true));
  });
  $('wifiStatus').textContent=n[25]?'Не удалось подключиться':n[24]?'Идёт поиск или подключение…':n[23]?'В сети · '+n[26]+' dBm':n[22]?'Wi-Fi включён':'Wi-Fi выключен';
 }
 if(op==='NET'){
   let [ssid,ip,...list]=v.map(unhex);
   if(ssid)$('wifiStatus').textContent+=' · '+ssid+(ip?' · '+ip:'');
   if(list.length)$('networks').replaceChildren(...list.map(s=>new Option(s,s)));
 }
 if(op==='PROFILE'){
   if(!profileDirty)all('#profile input').forEach((el,i)=>el.value=unhex(v[i+1]));
   if(!fw03 && !badgeDirty){$('badgeForm').elements.first.value=unhex(v[0]);showBadge();}
 }
 if(op==='BADGE'&&!badgeDirty){all('#badgeForm input').forEach((el,i)=>el.value=unhex(v[i]));showBadge();}
 if(op==='FLAGS'&&v.length===4){
   fw03=true;if(!dirty){state.splice(12,4,...v.map(Number));update();}
 }
 if(op==='DIAG')diagnostics(v.map(Number));
 if(op==='OTA')otaInfo(...v.map(Number));
 if((op==='BAT'||op==='DAY') && collect?.op===op && v.every(x=>Number.isFinite(+x)))collect.rows.push(v.map(Number));
 if(op==='LOG')$('history').replaceChildren(...v.reverse().map(x=>{
   const d=document.createElement('div'),word=Number(x);d.textContent='+'+(word>>>8)+' с   /   '+emotions[word&255];return d;
 }));
 if(op==='RULE'){
   ruleControl(...v);
 }
}
async function read(){
 const decoder=new TextDecoder();let tail='';
 try{
   while(reader){
     const {value,done}=await reader.read();if(done)break;
     tail+=decoder.decode(value,{stream:true});
     let lines=tail.split('\n');tail=lines.pop().slice(-2048);for(const l of lines)parse(l.replace(/\r$/,''));
   }
 }catch(e){if(connected)error(e);}
 finally{reader?.releaseLock();reader=null;if(connected && port)void close();}
}
function send(cmd){
 const target=writer;
 const action=async()=>{
  if(!target||target!==writer)throw Error('Подключите Чпока по USB.');
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>{pending=null;reject(Error('Чпок не ответил. Выберите работающий порт CHPOK OS и проверьте версию прошивки.'));},4500);
    pending={resolve,reject,timeout};
    target.write(enc.encode('CH1 '+cmd+'\n')).catch(e=>{clearTimeout(timeout);pending=null;reject(e);});
  });
 };
 const next=queue.then(action);queue=next.catch(()=>{});return next;
}
async function close(){
 clearInterval(timer);link(false);
 if(pending){clearTimeout(pending.timeout);pending.reject(Error('Связь закрыта'));pending=null;}
 const p=port;port=null;
 if(reader){await reader.cancel().catch(()=>{});await readTask;}
 if(writer){writer.releaseLock();writer=null;}
 if(p)await p.close().catch(()=>{});
 if(device){device.gatt.disconnect();device=null;control=null;}
}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function usb(permitted){
 serialAvailable();
 const p=permitted||await navigator.serial.requestPort({filters:[{usbVendorId:0x303a}]});
 await close();dirty=false;port=p;
 try{
  await p.open({baudRate:115200});await p.setSignals({dataTerminalReady:false,requestToSend:false});
  await delay(250);await p.setSignals({dataTerminalReady:true});await delay(240);await p.setSignals({requestToSend:true});
  reader=p.readable.getReader();writer=p.writable.getWriter();readTask=read();
  await send('GET');link(true);
  if(!['debug','developers'].includes(active))location.hash='panel';
  if(active==='debug')await loadRules();
  toast('Чпок подключён по USB');
  timer=setInterval(()=>{if(!pending && !reading && !saving && !document.hidden)send('POLL').catch(error);},2400);
 }catch(e){await close();throw e;}
}
async function bluetooth(){
 if(!navigator.bluetooth)throw Error('Web Bluetooth недоступен. Используйте USB.');
 const uuid=i=>'3621220'+i+'-075c-4aaa-8c75-43484f504b01';
 const d=await navigator.bluetooth.requestDevice({filters:[{namePrefix:'CHPOK'}],optionalServices:[uuid(0)]});
 await close();dirty=false;device=d;
 try{
  const server=await d.gatt.connect(),svc=await server.getPrimaryService(uuid(0)),status=await svc.getCharacteristic(uuid(1));
  control=await svc.getCharacteristic(uuid(2));
  const refresh=async()=>{
   if(reading||saving||device!==d)return;
   reading=true;
   try{const data=await status.readValue();if(device===d)bleState(data);}
   finally{reading=false;}
  };
  for(let n=0;n<6 && !bleAllowed;n++){
    await refresh();if(!bleAllowed)await delay(240);
  }
  if(!bleAllowed)throw Error('Оставьте открытым экран Bluetooth на брелоке и повторите подключение.');
  link(true);location.hash='panel';
  timer=setInterval(()=>refresh().catch(error),2600);
  d.addEventListener('gattserverdisconnected',()=>{if(device===d)close();},{once:true});
 }catch(e){await close();throw e;}
}
const dialog=$('dialog');
$('pair').onclick=$('connect').onclick=()=>connected?close():dialog.showModal();
dialog.querySelector('.close').onclick=()=>dialog.close();
$('usb').onclick=()=>{dialog.close();usb().catch(error);};
$('pairBle').onclick=$('wireless').onclick=$('ble').onclick=()=>{dialog.close();bluetooth().catch(error);};
$('apply').onclick=async()=>{
 if(!connected)return dialog.showModal();
 try{
  saving=true;$('apply').disabled=true;
  const saved=state.slice();
  while(reading)await delay(50);
  if(!fw03)throw Error('Для раздельных реакций установите CHPOK OS 03 по USB.');
  if(!port&&!bleAllowed)throw Error('Откройте экран Bluetooth на брелоке.');
  for(let i=1;i<=13;i++){
   const value=saved[i<10?i:i+2];
   if(port)await send('SET '+i+' '+value);
   else {await control.writeValueWithResponse(Uint8Array.of(i,value));await delay(55);}
  }
  if(!port){
   await delay(550);
   const status=await control.service.getCharacteristic('36212201-075c-4aaa-8c75-43484f504b01');
   const check=await status.readValue();
   if(check.byteLength!==17 || !check.getUint8(16) || saved.some((n,i)=>i!==10&&i!==11&&n!==check.getUint8(i)))
    throw Error('Не все параметры записались. Откройте экран Bluetooth на брелоке и повторите запись.');
  }
  dirty=saved.some((n,i)=>state[i]!==n);
  toast(dirty?'Сохранено. Есть новые изменения.':'Настройки записаны');
 }catch(e){error(e);}finally{saving=false;$('apply').disabled=false;}
};
function action(button,cmd,ok){
 $(button).onclick=()=>send(cmd).then(()=>toast(ok)).catch(error);
}
action('scan','SCAN','Откройте список в поле сети через несколько секунд');
action('showBle','BLE PANEL','Панель открыта. Нажмите «Выбрать CHPOK OS».');
action('on','ON','Подключаюсь к сохранённой сети');
action('off','OFF','Wi-Fi отключён');
$('forget').onclick=()=>{if(confirm('Удалить сохранённую сеть и пароль на брелоке?'))send('FORGET').then(()=>toast('Сеть удалена')).catch(error);};
$('clock').onclick=()=>send('TIME '+Math.floor(Date.now()/1000)+' '+(-new Date().getTimezoneOffset())).then(()=>toast('Часы синхронизированы')).catch(error);
$('network').onsubmit=async e=>{
 e.preventDefault();const f=e.currentTarget;
 const ssid=hex(f.elements.ssid.value),pw=hex(f.elements.pass.value);f.elements.pass.value='';
 if(ssid.length>64||pw.length>126||(pw&&pw.length<16))return toast('Имя сети до 32 байт, пароль 8–63 байта или пустой для открытой сети.');
 try{await send('JOIN '+ssid+' '+pw);toast('Проверяю подключение. Статус появится над полем сети.');}catch(e){error(e);}
};
$('profile').oninput=()=>profileDirty=true;
$('profile').onsubmit=async e=>{
 e.preventDefault();
 try{
  const fields=all('#profile input').map(el=>hex(el.value));
  if(fields.some(t=>t.length>268))throw Error('Текст слишком длинный. Сократите имя или ссылки.');
  for(let i=0;i<3;i++)await send('FIELD '+(i+1)+' '+fields[i]);
  profileDirty=false;toast('Ссылки сохранены');
 }catch(e){error(e);}
};
all('#care button').forEach((el,i)=>el.onclick=()=>send('CARE '+i).then(()=>send('GET')).catch(error));
$('loadRules').onclick=()=>loadRules().catch(error);
$('agree').onchange=()=>$('flash').disabled=!$('agree').checked;
$('flash').onclick=async()=>{
 if(!$('agree').checked)return;
 const msg=$('flashText'),bar=$('progress');let transport;
 try{
  serialAvailable();const p=await navigator.serial.requestPort({filters:[{usbVendorId:0x303a,usbProductId:0x1001}]});
  $('flash').disabled=$('agree').disabled=true;bar.hidden=false;bar.value=0;
  await close();msg.textContent='Проверяю файлы прошивки…';
  const manifest=await (await fetch('./manifest.json',{cache:'no-store'})).json();
  const offsets=[0,32768,57344,65536],bounds=[32768,4096,8192,0x400000];
  if(manifest.name!=='CHPOK OS'||manifest.board!=='Waveshare ESP32-S3-Touch-AMOLED-1.75C'||manifest.version!=='03'||manifest.parts?.length!==4||manifest.parts.some((p,i)=>p.file!==['bootloader.bin','partitions.bin','boot_app0.bin','chpok.bin'][i]))throw Error('Неверный состав прошивки');
  const fileArray=await Promise.all(manifest.parts.map(async(part,i)=>{
   const data=new Uint8Array(await (await fetch('./'+part.file,{cache:'no-store'})).arrayBuffer());
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
   if(hash!==part.sha256||data.length!==part.size||part.address!==offsets[i]||!data.length||data.length>bounds[i])throw Error('Не совпадает файл прошивки. Перезагрузите страницу.');
   return {address:part.address,data};
  }));
  const {ESPLoader,Transport}=await import('./esptool.js');
  transport=new Transport(p,false);
  const loader=new ESPLoader({transport,baudrate:921600,terminal:{clean(){},writeLine(){},write(){}}});
  msg.textContent='Проверяю чип…';await loader.main();
  if(loader.chip.CHIP_NAME!=='ESP32-S3')throw Error('Установка разрешена только для ESP32-S3.');
  const total=fileArray.reduce((n,f)=>n+f.data.length,0);
  let partIndex=0;
  await loader.writeFlash({fileArray,calculateMD5Hash:()=>manifest.parts[partIndex++].md5,flashMode:'keep',flashSize:'keep',flashFreq:'keep',compress:true,eraseAll:false,
    reportProgress(i,written,size){
      const done=fileArray.slice(0,i).reduce((n,f)=>n+f.data.length,0);
      bar.value=Math.min(99,100*(done+fileArray[i].data.length*written/size)/total);
      msg.textContent='Запись '+Math.round(bar.value)+'%. Оставьте кабель подключённым.';
    }});
  await transport.setDTR(false);await transport.setRTS(true);await delay(160);await transport.setRTS(false);
  bar.value=100;msg.textContent='Готово. После перезагрузки подключите Чпока для настройки.';
 }catch(e){msg.textContent=e.name==='NotFoundError'?'Порт не выбран.':e.message+' Проверьте режим BOOT и порт USB JTAG/serial.';}
 finally{if(transport)await transport.disconnect().catch(()=>{});$('agree').disabled=false;$('agree').checked=false;$('flash').disabled=true;}
};


function bleState(data){
 if(!data.byteLength)return;
 if(![12,17].includes(data.byteLength))throw Error('Неизвестный формат ответа Bluetooth.');
 const a=Array.from(new Uint8Array(data.buffer,data.byteOffset,data.byteLength));
 bleAllowed=a[0]===1 && (a.length===12 || !!a[16]);
 if(!bleAllowed){
   $('details').textContent='Вернитесь в настройки Bluetooth на брелоке.';
   return;
 }
 parse('CH1 STATE '+a.slice(0,12).join(' '));
 if(a.length===17)parse('CH1 FLAGS '+a.slice(12,16).join(' '));
}
function showBadge(){
 const fields=all('#badgeForm input').map(f=>f.value.trim());
 const demo=!fields.some(Boolean) && !badgeDirty;
 all('#badgePreview strong,#badgePreview small').forEach((el,i)=>{
   const str=demo?['Твоё','Имя','CHPOK'][i]:fields[i];
   el.textContent=str;el.style.fontSize=Math.min(i===2?11:15,185/Math.max(1,str.length))+'px';
 });
}
$('badgeForm').oninput=()=>{badgeDirty=true;showBadge();};
$('badgeForm').onsubmit=async ev=>{
 ev.preventDefault();
 try{
  const v=all('#badgeForm input').map(el=>hex(el.value.trim()));
  if(!v[0]||v.some(x=>x.length>98))throw Error('Введите имя. На строку доступно до 49 байт.');
  await send('BADGE '+v.join(' '));badgeDirty=false;await send('GET');toast('Бейдж сохранён');
 }catch(e){error(e);}
};
function otaInfo(stage,version,progress){
 const label=['Установлена версия 03','Проверяю…','Обновлений нет','Доступна версия '+String(version).padStart(2,'0'),'Запись '+progress+'%','Перезагрузка…','Подключите Чпока к Wi-Fi','Дождитесь синхронизации часов','Некорректное описание прошивки','Ошибка загрузки. Проверьте сеть и часы.','Образ не прошёл проверку','Недостаточно памяти','Ошибка флеш-памяти'];
 $('otaState').textContent=label[stage]||'';
 $('otaInstall').disabled=stage!==3;$('otaCheck').disabled=[1,4,5].includes(stage);
}
$('otaCheck').onclick=()=>send('OTA CHECK').then(()=>send('POLL')).catch(error);
$('otaInstall').onclick=()=>{
 if(confirm('Обновить Чпока по Wi-Fi? Оставьте питание до перезапуска.'))send('OTA INSTALL').then(()=>send('POLL')).catch(error);
};
const reasons=['Сон','Редкое событие','Самочувствие','Недавняя реакция','Потребности','Ночь и мало энергии','Движение или зарядка','Ритм дня'];
const urges=['Сильный голод','Голод','Нет сил','Пора отдохнуть','Одиночество','Не хватает ласки','Скучно','Мало прогулок'];
function diagnostics(v){
 const [dev,base,why,value,which,pose,hot,dark,day,bat,utc,sync]=v;
 dayCount=day;batCount=bat;
 $('ntp').textContent=(utc>=1700000000?'Часы работают':'Часы ещё не сверены')+(sync?' · Синхронизация по сети прошла':'');
 $('batCount').textContent='Замеров в памяти — '+Math.min(1024,bat);
 $('devOn').classList.toggle('active',!!dev);$('devOff').classList.toggle('active',!dev);
 $('devMode').textContent=dev?'Режим включён до перезапуска':'Режим выключен';
 $('devStatus').textContent=$('debugStatus').textContent='CHPOK OS 03 · USB · '+Math.min(1440,day)+' замеров за сутки';
 $('nowFace').textContent=dark?'Экран погашен':hot?'Жар':expressions[pose]||'Чпок';
 const reason=why===4?urges[which%8]+' · дефицит '+Math.round(value*100)+'%':why===6?['Проснулся','На прогулке','На зарядке'][which]:why===7?'Оценка дня '+value.toFixed(2):reasons[why];
 $('whyText').textContent='Модель выбрала «'+expressions[base]+'». '+(reason||'')+'.'+(base!==pose?' На экране сейчас другая реакция.':'');
 $('whyList').replaceChildren(...reasons.map((s,i)=>{
   const li=document.createElement('li');li.textContent=s;
   if(i===why)li.className='current';return li;
 }));
 all('#poses button').forEach((b,i)=>b.classList.toggle('active',i===pose));
}
expressions.forEach((s,i)=>{
 const b=document.createElement('button');b.textContent=s;
 b.onclick=()=>send('PREVIEW '+i).then(()=>send('POLL')).catch(error);
 $('poses').append(b);
});
const labels={
 hunger:urges[0],food:urges[1],exhausted:urges[2],tired:urges[3],lonely:urges[4],affection:urges[5],bored:urges[6],walk:urges[7],
 great:'Отличный день',good:'Хороший день',meh:'Обычный день',hyst:'Запас до смены настроения',evening_h:'Начало вечера, ч',stale:'Смена выражения, мин',drift:'Дрейф настроения в час',
 rare_chance:'Шанс редкой реакции',rare_min:'Редкая реакция, мин',sick_line:'Порог недомогания',bat_low:'Тревога, %',bat_tired:'Усталость, %',bat_empty:'Разряжен, %',
 waking_min:'Пробуждение, мин',walk_now:'Шагов для прогулки',away_h:'Отсутствие, ч',sulk_love:'Обидеться без ласки',
 after_win:'После победы, с',after_lose:'После проигрыша, с',after_record:'После рекорда, с',after_fright:'После испуга, с',after_flood:'После уведомлений, с',after_sulk:'После обиды, с',after_missed:'После встречи, с',after_fed_up:'После тычков, с',
 loud_db:'Порог хлопка',loud_jump:'Превышение фона',shock_db:'Порог испуга',flood_n:'Много уведомлений, шт.',flood_s:'Период уведомлений, с',
 furious:'Порог ярости',rage:'Порог гнева',swear:'Порог ворчания',meet_like:'Симпатия, %',meet_shy:'Смущение',meet_wary:'Недоверие',meet_rude:'Раздражение при встрече',
 full_line:'Сытость',disgust_s:'Повтор кормления, с',play_tired:'Мало сил для игры',play_bored:'Хочет играть',rewake_min:'Повторное пробуждение, мин'
};
function ruleControl(key,val,min,max){
 const l=document.createElement('label'),slider=document.createElement('input'),input=document.createElement('input');
 const title=labels[key]||key;
 l.textContent=title;l.title=key;
 for(const el of [slider,input]){
   el.type=el===input?'number':'range';
   Object.assign(el,{min,max,step:el===input?'any':(+max>3&&Number.isInteger(+min)?'1':'0.001'),value:val});
   el.setAttribute('aria-label',title+(el===input?' · число':' · шкала'));
   el.oninput=()=>{if(el.value!=='')(el===input?slider:input).value=el.value;};
   el.onchange=async()=>{
     if(input.value===''||!input.reportValidity())return;
     try{await send('RULE '+key+' '+input.value);toast('Правило изменено');}
     catch(e){error(e);}
   };
   l.append(el);
 }
 $('rules').append(l);
}
async function loadRules(){
 if($('loadRules').disabled)return;
 $('loadRules').disabled=true;$('rules').replaceChildren();
 try{await send('RULES');}finally{$('loadRules').disabled=false;}
}
$('resetRules').onclick=async()=>{
 try{await send('RULES_RESET');await loadRules();toast('Заводские правила восстановлены');}
 catch(e){error(e);}
};
for(const [id,cmd] of [['devOn','DEBUG 1'],['devOff','DEBUG 0']])$(id).onclick=()=>send(cmd).then(()=>send('POLL')).catch(error);
for(const button of all('.devUsb'))button.onclick=()=>port?close():usb().catch(error);
$('openDebug').onclick=ev=>{
 if(!port)return;
 ev.preventDefault();
 const dest=new URL(location.href);dest.hash='debug';
 const child=window.open('about:blank','_blank');
 if(!child){location.hash='debug';loadRules().catch(error);return;}
 child.opener=null;
 close().then(()=>{dest.hash='debug-usb';child.location.replace(dest.href);}).catch(error);
};
async function acceptUsb(){
 history.replaceState(null,'','#debug');route();
 try{
   serialAvailable();
   const ports=(await navigator.serial.getPorts()).filter(p=>p.getInfo().usbVendorId===0x303a);
   if(ports.length===1)return await usb(ports[0]);
   toast('Нажмите «Подключить USB» и выберите порт Чпока.');
 }catch(e){error(e);}
}
if(location.hash==='#debug-usb')acceptUsb();

async function downloadLog(op){
 if(collect||!port)throw Error('Подключите USB и дождитесь завершения текущего чтения.');
 const task=collect={op,rows:[]};reading=true;
 try{
  await send('POLL');
  const end=op==='DAY'?dayCount:batCount,first=Math.max(1,end-(op==='DAY'?1440:1024)+1);
  if(!end)throw Error('Пока нет записей. Дождитесь следующего замера.');
  for(let i=first;i<=end;i+=24)await send(op+' '+i);
  if(!task.rows.length)throw Error('Не удалось получить журнал.');
  return task.rows.filter(r=>r[0]<=end);
 }finally{collect=null;reading=false;}
}
$('csv').onclick=async()=>{
 try{
  const rows=await downloadLog('BAT');
  const csv=['sample,utc,percent,millivolts,usb',...rows.map(([seq,utc,pct,mv,usb])=>[seq,utc?new Date(utc*1000).toISOString():'',pct<0?'':pct,mv<0?'':mv,usb].join(','))].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='CHPOK-battery.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }catch(e){error(e);}
};
$('clearBattery').onclick=()=>{
 if(confirm('Удалить все замеры батареи с Чпока?'))send('BAT_CLEAR').then(()=>send('POLL')).then(()=>toast('Журнал очищен')).catch(error);
};
$('getDay').onclick=async()=>{
 try{
  const rows=await downloadLog('DAY'),c=$('chart'),ctx=c.getContext('2d');
  c.hidden=false;
  const x=i=>14+(c.width-28)*i/Math.max(1,rows.length-1);
  ctx.clearRect(0,0,c.width,c.height);ctx.lineWidth=2;
  for(let j=0;j<5;j++){
    ctx.strokeStyle=j?'#ddd':colors[state[1]];ctx.setLineDash([[],[12,4],[3,4],[14,3,2,3],[7,2]][j]);ctx.beginPath();
    rows.forEach((r,i)=>{const y=178-1.65*r[j+2];ctx.lineTo(x(i),y);if(!i)ctx.lineTo(x(i)+4,y);});ctx.stroke();
  }
  function inspect(i){
    const [,s,f,e,g,l,w,m,,pose]=rows[i];
    $('dayRead').textContent='После включения '+Math.floor(s/60)+' мин · '+(expressions[pose]||emotions[m])+' · Еда '+f+'% · Сон '+e+'% · Игра '+g+'% · Ласка '+l+'% · Прогулка '+w+'%';
  }
  c.onpointermove=c.onpointerdown=e=>inspect(Math.round(Math.min(1,Math.max(0,(e.offsetX/c.clientWidth*c.width-14)/(c.width-28)))*(rows.length-1)));
  inspect(rows.length-1);
 }catch(e){error(e);}
};
