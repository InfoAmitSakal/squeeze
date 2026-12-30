import * as M from './media.js';
const $=id=>document.getElementById(id), make=(tag,text)=>{let el=document.createElement(tag);if(text!=null)el.textContent=text;return el};
const modes=[...document.querySelectorAll('.choices button')], caps=[2560,1920,1280], qs=[.92,.82,.68];
let mode=1,items=[],busy=false,stop=false,conversion;
const cap=()=>+$('limit').value||caps[mode], size=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':(n/1024).toFixed(1)+' KB';
function clearResult(i){if(i.out)URL.revokeObjectURL(i.url);delete i.out;delete i.error;delete i.url}
function reset(){items.forEach(clearResult);$('guide').textContent='איכות תמונות '+Math.round(qs[mode]*100)+'% · עד '+(cap()==99999?'לגודל המקורי':cap()+' פיקסלים')+' · וידאו '+(mode?'עד 30 פריימים בשנייה':'בקצב המקורי');render()}
modes.forEach((b,n)=>b.onclick=()=>{mode=n;modes.forEach(a=>a.setAttribute('aria-pressed',a===b));reset()});
$('advanced').onchange=reset;
$('help').onclick=()=>{$('title').textContent='איך זה עובד?';$('content').replaceChildren(...['1. גוררים קבצים או בוחרים אותם מהמכשיר. אפשר לשלב תמונות וסרטונים.','2. מתחילים במצב מאוזן ולוחצים על דחיסת הקבצים. לסרטוני רקע אפשר להסיר קול בהגדרות המתקדמות.','3. משווים ומורידים. אם פרטים קטנים נפגעו, בוחרים איכות גבוהה ודוחסים שוב מהמקור.','הגודל הסופי תלוי בתוכן. אם התוצאה כבדה יותר, מוצגת אזהרה. מומלץ להשתמש ב־Chrome עדכני במחשב ולהשאיר את הלשונית פתוחה. תמיכה בפורמטים תלויה בדפדפן. אין תמיכה בתמונות מונפשות.','העיבוד מקומי. רענון הדף מנקה את הרשימה.'].map(t=>make('p',t)));$('modal').showModal()};
$('modal').onclose=()=>$('content').replaceChildren();
function add(list){if(busy)return;for(let file of list){let video=file.type.startsWith('video/')||/\.(mp4|mov|webm|mkv|m4v)$/i.test(file.name);items.push({file,video,src:URL.createObjectURL(file)})}render()}
$('drop').onclick=()=>$('pick').click();$('pick').onchange=e=>{add(e.target.files);e.target.value=''};
document.ondragover=e=>e.preventDefault();document.ondrop=e=>{e.preventDefault();$('drop').classList.remove('over');add(e.dataTransfer.files)};
$('drop').ondragover=()=>$('drop').classList.add('over');$('drop').ondragleave=()=>$('drop').classList.remove('over');
function remove(i){clearResult(i);URL.revokeObjectURL(i.src);items.splice(items.indexOf(i),1)}
$('clear').onclick=()=>{items.slice().forEach(remove);render()};
function media(i,result=false,controls=false){let el=make(i.video?'video':'img');el.src=result?i.url:i.src;if(i.video){el.controls=controls;el.playsInline=true;el.preload='metadata'}return el}
function compare(i){$('title').textContent='השוואת איכות';let pair=make('div');pair.className='pair';for(let n of [0,1]){let d=make('div',n?'תוצאה · '+size(i.out.size):'מקור · '+size(i.file.size));d.append(media(i,n,true));pair.append(d)}$('content').replaceChildren(pair);$('modal').showModal()}
function button(t,fn){let b=make('button',t);b.onclick=fn;return b}
function download(url,name){let a=make('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove()}
const done=()=>items.filter(i=>i.out);
function render(){
 $('queue').hidden=!items.length;$('app').classList.toggle('compact',!!items.length);$('choose').textContent=items.length?'הוספת קבצים':'בחירת קבצים';
 $('count').textContent='קבצים ('+items.length+')';$('files').replaceChildren();
 $('clear').disabled=$('drop').disabled=$('settings').inert=busy;
 for(let i of items){
 let row=make('div'),info=make('div');row.className='file';info.className='info';let name=make('b',i.file.name);name.dir='auto';info.append(name,make('small',size(i.file.size)));row.append(media(i),info);
 if(i.out){
 let diff=100*(1-i.out.size/i.file.size),stat=make('small',i.format+' · '+i.dims+' · '+size(i.out.size)+' · '+(diff>0?'חיסכון של '+diff.toFixed(1)+'%':'אין חיסכון במשקל'));stat.className=diff>0?'good':'bad';info.append(stat);
 row.append(button('השוואה',()=>compare(i)),button('הורדה',()=>download(i.url,i.name)))
 }else if(i.error){let err=make('small',i.error);err.className='bad';info.append(err)}
 i.info=info;if(!busy){let b=button('✕',()=>{remove(i);render()});b.setAttribute('aria-label','הסרה');row.append(b)}$('files').append(row)
 }
 let d=done(),sum=f=>d.reduce((a,i)=>a+i[f].size,0);
 $('total').textContent=busy?'הדחיסה מתבצעת במכשיר שלך':d.length?'מ־'+size(sum('file'))+' ל־'+size(sum('out')):'משקל כולל '+size(items.reduce((a,i)=>a+i.file.size,0));
 $('all').hidden=busy||d.length<2;$('go').hidden=!busy&&d.length===items.length;$('go').textContent=busy?'עצירה':d.length?'דחיסת הנותרים':'דחיסת הקבצים'
}
$('all').onclick=async()=>{let data={},n=0;$('all').disabled=true;try{for(let i of done())data[++n+'-'+i.name]=new Uint8Array(await i.out.arrayBuffer());let u=URL.createObjectURL(new Blob([fflate.zipSync(data,{level:0})],{type:'application/zip'}));download(u,'Squeeze.zip');setTimeout(()=>URL.revokeObjectURL(u),60000)}catch{alert('אין מספיק זיכרון ליצירת ZIP. אפשר להוריד בנפרד.')}finally{$('all').disabled=false}};
function dimensions(w,h,v){let s=Math.min(1,cap()/Math.max(w,h)),k=v?2:1;return [w,h].map(n=>Math.max(k,k*Math.round(n*s/k)))}
async function photo(i){
 if(!/\.(jpe?g|png|webp|avif)$/i.test(i.file.name))throw Error();
 let head=new TextDecoder('latin1').decode(await i.file.slice(0,65536).arrayBuffer());
 if(head.includes('acTL')||head.includes('ANIM')||head.includes('ftypavis'))throw Error();
 let img=await createImageBitmap(i.file),c=make('canvas'),[w,h]=dimensions(img.width,img.height,false);c.width=w;c.height=h;
 let ctx=c.getContext('2d'),jpeg=$('photo').value==='JPEG';if(jpeg){ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
 ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,w,h);img.close();
 const encode=t=>new Promise(r=>c.toBlob(r,t,qs[mode]));
 let blob=await encode(jpeg?'image/jpeg':'image/webp');
 if(!jpeg&&blob?.type!=='image/webp'){let a=ctx.getImageData(0,0,w,h).data;if(!a.some((v,j)=>j%4===3&&v!==255))blob=await encode('image/jpeg')}
 if(!blob)throw Error();return [blob,blob.type.split('/')[1].replace('jpeg','jpg'),w,h]
}
async function video(i,bar){
 let input=new M.Input({source:new M.BlobSource(i.file),formats:M.ALL_FORMATS});
 try{
 let track=await input.getPrimaryVideoTrack(),sound=!$('mute').checked&&await input.getPrimaryAudioTrack();
 let [w,h]=dimensions(await track.getDisplayWidth(),await track.getDisplayHeight(),true);
 let fps=(await track.computePacketStats(80)).averagePacketRate||30;
 let frameRate=mode&&fps>30.1?30:undefined;
 let rate=Math.max(180000,Math.round(w*h*Math.min(frameRate||fps,60)*[.104,.059,.037][mode]));
 let pref=$('movie').value;
 for(let ext of pref==='auto'?['mp4','webm']:[pref.toLowerCase()]){
 let mp=ext==='mp4',codec=mp?'avc':'vp9',ac=mp?'aac':'opus',bitrate=Math.round(rate*(mp?1:.78));
 if(stop)throw Error();
 if(!await M.canEncodeVideo(codec,{width:w,height:h,bitrate})||sound&&!await M.canEncodeAudio(ac))continue;
 let target=new M.BufferTarget(),output=new M.Output({format:mp?new M.Mp4OutputFormat({fastStart:'in-memory'}):new M.WebMOutputFormat(),target});
 conversion=await M.Conversion.init({input,output,tracks:'primary',video:{width:w,height:h,fit:'fill',codec,bitrate,forceTranscode:true,frameRate,allowTransformationMetadata:false},audio:sound?{codec:ac,bitrate:mode===0?160000:96000,numberOfChannels:2,forceTranscode:true}:{discard:true}});
 if(!conversion.isValid||sound&&conversion.discardedTracks.length)continue;
 if(stop)throw Error();conversion.onProgress=p=>bar.value=p;
 await conversion.execute();return [new Blob([target.buffer],{type:'video/'+ext}),ext,w,h]
 }
 throw Error()
 }finally{input.dispose();conversion=null}
}
$('go').onclick=async()=>{
 if(busy){stop=true;$('go').disabled=true;conversion?.cancel().catch(()=>{});return}
 busy=true;stop=false;render();
 for(let i of items){
 if(stop)break;if(i.out)continue;
 let bar=make('progress');bar.max=1;i.info.append(bar);
 try{let [blob,ext,w,h]=await (i.video?video(i,bar):photo(i));if(stop)break;
 i.out=blob;i.url=URL.createObjectURL(blob);i.format=ext.toUpperCase();i.name=i.file.name.replace(/\.[^.]+$/,'')+'-web.'+ext;i.dims=w+'×'+h;delete i.error
 }catch(e){console.warn(e);if(!stop)i.error=i.video?'הקידוד לא זמין. נסו פורמט אוטומטי ב־Chrome במחשב או רזולוציה נמוכה יותר.':'לא ניתן לעבד את התמונה. נסו JPG, PNG או WebP סטטי.'}
 render()
 }
 busy=false;$('go').disabled=false;render()
};
reset()
