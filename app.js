import {drawPet} from './face.js';
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)];
const glyphs={sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 6q6 6 0 12',usb:'M12 21V4 M9 6l3-4 3 4 M12 17l-6-4v-3 M12 14l6-4V8 M5 10a1 1 0 1 0 2 0a1 1 0 1 0-2 0 M17 6h2v2h-2Z M11 20a1 1 0 1 0 2 0a1 1 0 1 0-2 0',arrow:'M3 12h17M13 5l7 7-7 7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',tune:'M4 7h3m5 0h8M4 17h8m5 0h3 M7 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M12 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',touch:'M9 11V5a1.6 1.6 0 0 1 3.2 0v7l1-2q2-1 3 1 2-1 3 1 2 0 2 2l-1 5q-1 3-4 3h-5l-6-7q-1-3 2-2l2 2v-4M5 8A6 6 0 0 1 16 4',motion:'M7 6l-3 3m0-4v4h4m9 9 3-3m0 4v-4h-4 M9 3a9 9 0 0 1 12 9 M15 21A9 9 0 0 1 3 12 M8 14l3-6 5 2-3 6Z',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 17.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0'};
for(const i of all('[data-icon]'))i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[i.dataset.icon]+'"/></svg>';
const emotions=['Спокойствие','Радость','Злость','Грусть','Слёзы','Влюблённость','Мечты','Удивление','Головокружение','Отдых','Жар','Сон','Загрузка','Пасхалка'];
let state=[1,0,0,1,40,40,0,9,1,0,0,255],mood=0,dirty=false,active='home',lastPet=0;
const colors=['#f23849','#f27020','#d9aa00','#009d71','#1474e9','#8641df','#df3082'];
const names=['Красный','Оранжевый','Жёлтый','Зелёный','Синий','Фиолетовый','Розовый'];
function route(){
  active=['panel','install','guide'].includes(location.hash.slice(1))?location.hash.slice(1):'home';
  for(const s of all('main>section'))s.hidden=s.id!==active;
  for(const a of all('nav a'))a.classList.toggle('current',a.hash==='#'+active);
  scrollTo(0,0);
}
onhashchange=route;route();
function feel(i){mood=(i+12)%12;$('feeling').textContent=emotions[mood];}
for(const btn of all('[data-dir]'))btn.onclick=()=>feel(mood+Number(btn.dataset.dir));
$('pet').onclick=()=>{feel(Date.now()-lastPet<2500?5:1);lastPet=Date.now();};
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
    drawPet(document.querySelector('#'+active+' canvas'),reduce.matches?0:t,active==='home'?mood:0,state[2],colors[state[1]],state[3],active==='panel'?+$('expression').value:-1);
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
   const v=state[b.dataset.key];
   if(b.type==='checkbox')b.checked=Boolean(v);else b.value=v;
   if(b.type==='range')b.previousElementSibling.textContent=v+'%';
 }
}
for(const [i,c] of colors.entries()){
 const b=document.createElement('button');b.style.background=c;b.title=names[i];b.setAttribute('aria-label',names[i]);b.onclick=()=>{state[1]=i;dirty=true;update();};$('colors').append(b);
}
all('#looks button').forEach((b,i)=>b.onclick=()=>{state[2]=i;dirty=true;update();});
for(const b of all('[data-key]'))b.oninput=()=>{state[b.dataset.key]=Number(b.type==='checkbox'?b.checked:b.value);dirty=true;update();};
update();
const enc=new TextEncoder(),dec=new TextDecoder();
const hex=t=>Array.from(enc.encode(t),x=>x.toString(16).padStart(2,'0')).join('');
const unhex=s=>dec.decode(Uint8Array.from((s||'').match(/../g)||[],x=>parseInt(x,16)));
let port,reader,writer,device,control,queue=Promise.resolve(),pending=null,timer,connected=false,readTask,profileDirty=false;
const serialAvailable=()=>{if(!navigator.serial)throw Error('Для USB откройте сайт в Chrome или Edge на компьютере через HTTPS или localhost.');};
function link(enabled){
 connected=enabled;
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
  if(!dirty){state=n.slice(0,12);update();}
  const batt=n[11]===255?'':n[11]+'% · ';
  $('details').textContent=batt+(emotions[n[10]]||'Чпок')+(n.length>12?' · '+n[12]+' °C':'');
  if(n.length===12)return;
  $('cause').textContent='За день около '+n[19]+' шагов. Настроение по модели Пипа — '+(['сон','редкое событие','самочувствие','недавняя реакция','потребности','время суток','движение или зарядка','ритм дня'][n[20]]||'первые впечатления')+'.';
  $('meters').replaceChildren();
  ['Еда','Сон','Игра','Ласка','Прогулка'].forEach((name,i)=>{
    const l=document.createElement('label'),bar=document.createElement('meter');bar.max=100;bar.value=n[14+i];l.textContent=name+' · '+bar.value+'%';l.append(bar);$('meters').append(l);
  });
  $('wifiStatus').textContent=n[25]?'Не удалось подключиться':n[24]?'Идёт поиск или подключение…':n[23]?'В сети · '+n[26]+' dBm':n[22]?'Wi-Fi включён':'Wi-Fi выключен';
 }
 if(op==='NET'){
   let [ssid,ip,...list]=v.map(unhex);
   if(ssid)$('wifiStatus').textContent+=' · '+ssid+(ip?' · '+ip:'');
   if(list.length)$('networks').replaceChildren(...list.map(s=>new Option(s,s)));
 }
 if(op==='PROFILE'&&!profileDirty)all('#profile input').forEach((el,i)=>el.value=unhex(v[i]));
 if(op==='LOG')$('history').replaceChildren(...v.reverse().map(x=>{
   const d=document.createElement('div'),word=Number(x);d.textContent='+'+(word>>>8)+' с   /   '+emotions[word&255];return d;
 }));
 if(op==='RULE'){
   const [key,val,min,max]=v,l=document.createElement('label'),r=document.createElement('input');
   r.type='number';Object.assign(r,{step:'any',value:val,min,max});l.textContent=key;l.append(r);
   r.onchange=()=>{if(r.reportValidity())send('RULE '+key+' '+r.value).then(()=>toast('Правило изменено')).catch(error);};
   $('rules').append(l);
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
async function usb(){
 serialAvailable();
 const p=await navigator.serial.requestPort({filters:[{usbVendorId:0x303a}]});
 await close();port=p;
 try{
  await p.open({baudRate:115200});await p.setSignals({dataTerminalReady:false,requestToSend:false});
  await delay(250);await p.setSignals({dataTerminalReady:true});await delay(240);await p.setSignals({requestToSend:true});
  reader=p.readable.getReader();writer=p.writable.getWriter();readTask=read();
  await send('GET');link(true);location.hash='panel';toast('Чпок подключён по USB');
  timer=setInterval(()=>{if(!pending && !document.hidden)send('POLL').catch(error);},2400);
 }catch(e){await close();throw e;}
}
async function bluetooth(){
 if(!navigator.bluetooth)throw Error('Web Bluetooth недоступен. Используйте USB.');
 const uuid=i=>'3621220'+i+'-075c-4aaa-8c75-43484f504b01';
 const d=await navigator.bluetooth.requestDevice({filters:[{namePrefix:'CHPOK'}],optionalServices:[uuid(0)]});
 await close();device=d;
 try{
  const server=await d.gatt.connect(),svc=await server.getPrimaryService(uuid(0)),status=await svc.getCharacteristic(uuid(1));
  control=await svc.getCharacteristic(uuid(2));
  const refresh=async()=>{
   let data=await status.readValue();
   if(data.byteLength!==12)throw Error('Откройте настройки Bluetooth на брелоке и повторите подключение.');
   parse('CH1 STATE '+Array.from(new Uint8Array(data.buffer,data.byteOffset,data.byteLength)).join(' '));
  };
  await refresh();link(true);location.hash='panel';
  timer=setInterval(()=>refresh().catch(error),2600);
  d.addEventListener('gattserverdisconnected',()=>{if(device===d)close();},{once:true});
 }catch(e){await close();throw e;}
}
const dialog=$('dialog');
$('pair').onclick=$('connect').onclick=()=>connected?close():dialog.showModal();
dialog.querySelector('.close').onclick=()=>dialog.close();
$('usb').onclick=()=>{dialog.close();usb().catch(error);};
$('wireless').onclick=$('ble').onclick=()=>{dialog.close();bluetooth().catch(error);};
$('apply').onclick=async()=>{
 if(!connected)return dialog.showModal();
 try{
  const saved=state.slice();
  for(let i=1;i<=9;i++){
   if(port)await send('SET '+i+' '+saved[i]);else await control.writeValueWithResponse(Uint8Array.of(i,saved[i]));
  }
  if(!port) {
    await delay(540);
    const status=await control.service.getCharacteristic('36212201-075c-4aaa-8c75-43484f504b01');
    const check=await status.readValue();
    if(saved.slice(1,10).some((n,i)=>n!==check.getUint8(i+1)))throw Error('Перейдите на экран Bluetooth на брелоке и нажмите «Записать» ещё раз.');
  }
  dirty=false;toast('Настройки записаны');
 }catch(e){error(e);}
};
function action(button,cmd,ok){
 $(button).onclick=()=>send(cmd).then(()=>toast(ok)).catch(error);
}
action('scan','SCAN','Откройте список в поле сети через несколько секунд');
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
  if(fields.some((t,i)=>t.length>(i?268:98)))throw Error('Текст слишком длинный. Сократите имя или ссылки.');
  for(let i=0;i<4;i++)await send('FIELD '+i+' '+fields[i]);
  profileDirty=false;toast('Визитка записана');
 }catch(e){error(e);}
};
all('#care button').forEach((el,i)=>el.onclick=()=>send('CARE '+i).then(()=>send('GET')).catch(error));
$('loadRules').onclick=()=>{$('rules').replaceChildren();send('RULES').catch(error);};
$('agree').onchange=()=>$('flash').disabled=!$('agree').checked;
$('flash').onclick=async()=>{
 if(!$('agree').checked)return;
 const msg=$('flashText'),bar=$('progress');let transport;
 try{
  serialAvailable();const p=await navigator.serial.requestPort({filters:[{usbVendorId:0x303a,usbProductId:0x1001}]});
  $('flash').disabled=$('agree').disabled=true;bar.hidden=false;bar.value=0;
  await close();msg.textContent='Проверяю файлы прошивки…';
  const manifest=await (await fetch('./manifest.json',{cache:'no-store'})).json();
  const offsets=[0,32768,57344,65536],bounds=[32768,4096,8192,0x280000];
  if(manifest.parts.length!==4)throw Error('Неверный состав прошивки');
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

