const $=id=>document.getElementById(id)
const games=[
 ['鸣潮','OK-WW',/鸣潮|ok-ww/i,'框架已连接，游戏状态未知','list_tasks','#468ea4','材料副本'],
 ['崩坏：星穹铁道','三月七小助手',/崩铁|星穹|星铁/,'空闲，可执行已有任务','m7a_status','#8765c9','日常'],
 ['原神','BetterGI',/原神|bettergi/i,'空闲，今日结果未核实','bgi_status','#379f82','每日委托'],
 ['绝区零','OneDragon',/绝区零|zzz/i,'MCP 已连接，后端无响应','zzz_health','#d27835','日常活跃'],
 ['崩坏3','Maa_bbb',/崩坏[三3]|崩三|识宝/,'今日任务已完成','maa_bbb_status','#bd628a','日常任务']]
const paths=['M2 13h3l2-6 3 13 4-17 3 13 2-6 1 3h2','M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z','M12 2l8 13-8 7-8-7zM4 15l12-4-4 11-4-11 12 4','M4 5h16l-9 10h8l-3 4H3l9-10H4Z','M2 5l10 7 10-7-3 10-7-6zM12 12v9M9 4l3 3 3-3','M2 12h5l4-8 3 16 3-8h5','M6 4l13 8-13 8z','M4 4h16v16H4zM8 9h8m-8 5h6']
const icon=i=>'<svg width="18" height="18" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'
const tile=i=>'<span class="tile" style="background:'+games[i][5]+'">'+icon(i)+'</span>'
const escapeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const clock=()=>new Date().toLocaleTimeString('zh-CN',{hour12:false})
const fresh=()=>({scope:-1,lines:[],pending:null})
const key='gameclaw.dialog.v3'
let db={chats:[fresh()],index:0,active:null,runs:[]},timer
try{db=JSON.parse(localStorage.getItem(key))||db}catch{}
const chat=()=>db.chats[db.index]
const current=()=>db.active===null?null:db.runs[db.active]
const name=i=>games[i][0]
const say=(text,type='agent',extra={})=>chat().lines.push({type,text,...extra})
const labels=['帮我检查所有游戏助手','帮我跑崩铁日常','今天有哪些任务完成了？']
const action=(t,cls='')=>'<button class="'+cls+'" data-reply="'+t+'">'+t+'</button>'
const buttons=items=>'<div class="actions">'+items.map((t,i)=>action(t,i===0?'primary':'')).join('')+'</div>'
const gameOptions=[-1,0,1,2,3,4].map(i=>'<option value="'+i+'">'+(i<0?'自动识别游戏':name(i))+'</option>').join('')
$('scope').innerHTML=gameOptions
$('games').innerHTML=games.map((g,i)=>'<button data-game="'+i+'">'+tile(i)+g[0]+'<i class="'+(i===3?'warn':'')+'"></i></button>').join('')
$('examples').innerHTML=labels.map((q,i)=>'<button data-reply="'+q+'"><b><span style="color:'+['#70d9b6','#ff9278','#bba6ff'][i]+'">'+icon(i+5)+'</span>'+['检查状态','执行任务','查询结果'][i]+'</b><small>'+q+'</small></button>').join('')
landscape($('art'))
function status(i){
 const r=current()
 return r?.game===i?r.task+' · '+r.state:games[i][3]
}
function receipt(r){
 const open=r===current()
 let choices=[]
 if(open&&r.state==='执行中')choices=['停止任务','模拟断线']
 if(open&&r.state==='待核实')choices=['我已核实完成','确认未完成']
 const tip=r.state==='待核实'?'请先到游戏中核实结果。核实前不会重复执行。':''
 return '<div class="receipt"><b>'+name(r.game)+' · '+r.task+'　'+r.state+'</b><small>'+r.id+'　'+r.day+'</small><br>'+r.events.at(-1)+'<br>'+tip+
 '<details><summary>查看执行记录</summary>'+r.events.join('\n')+'</details>'+(choices.length?buttons(choices):'')+'</div>'
}
function message(m){
 if(m.type==='run')return receipt(db.runs[m.id])
 let body=escapeText(m.text)
 if(m.rows)body+=m.rows.map(({i,result})=>'<div class="status">'+tile(i)+name(i)+'<small>'+result+'</small></div>').join('')+'<details><summary>查询依据 · '+m.time+'</summary>'+m.rows.map(({i})=>games[i][1]+' / '+games[i][4]).join('\n')+'</details>'
 if(m.events)body+='<details><summary>运行依据</summary>'+m.events.join('\n')+'</details>'
 return '<div class="msg '+m.type+'">'+body+'</div>'
}
function pendingCard(p){
 if(!p)return ''
 if(p.kind==='game')return '<div class="receipt">想运行哪款游戏的任务？'+buttons(['鸣潮','崩铁','原神','绝区零','崩坏3'])+'</div>'
 const i=p.game
 if(p.kind==='task')return '<div class="receipt">要执行哪一项？'+buttons(['日常','每日实训','取消'])+'</div>'
 return '<div class="receipt"><b>请确认这一次模拟执行</b>'+name(i)+'　/　'+games[i][1]+'　/　'+p.task+
 (i===1?'（'+(p.task==='日常'?'routine':'daily')+'）':'')+'\n演示不会启动游戏，也不会消耗资源。'+buttons(['确认执行',...(i===1?['改成'+(p.task==='日常'?'每日实训':'日常')]:[]),'取消'])+'</div>'
}
function render(){
 const c=chat(),r=current()
 let local=true
 try{localStorage.setItem(key,JSON.stringify(db))}catch{local=false}
 document.querySelector('footer').textContent='模拟对话与任务回执 · '+(local?'仅保存在本浏览器':'浏览器存储不可用，仅本页有效')+' · 不会操作真实游戏'
 $('scope').value=c.scope
 document.body.classList.toggle('talking',!!c.lines.length)
 $('history').innerHTML=db.chats.map((item,i)=>item.lines.length?'<button data-chat="'+i+'" class="'+(i===db.index?'on':'')+'">'+escapeText(item.lines[0].text)+'</button>':'').reverse().join('')
 $('title').textContent=c.lines[0]?.text||'新对话'
 $('active').textContent=r?name(r.game)+' · '+r.state:''
 $('messages').innerHTML=c.lines.map(message).join('')+pendingCard(c.pending)
 $('messages').scrollTop=$('messages').scrollHeight
}
function update(state,text){
 const r=current()
 r.state=state;r.events.push(clock()+'　'+text)
 if(['已完成','已停止','未完成'].includes(state))db.active=null
 render()
}
function start(p){
 for(const item of db.chats)item.pending=null
 const id=db.runs.length
 db.runs.push({day:new Date().toLocaleDateString(),game:p.game,task:p.task,owner:db.index,id:'GC-'+(1001+id),events:[],state:''})
 db.active=id
 say('只执行这一项。你随时可以说“停止”。')
 say('','run',{id})
 update('执行中','模拟助手已收到任务')
 timer=setTimeout(()=>update('待核实','助手报告成功，游戏内结果仍待核实'),12000)
}
function stopRun(){
 clearTimeout(timer)
 update('停止中','已请求停止，正在等待回执')
 timer=setTimeout(()=>update('已停止','已收到停止回执'),1200)
}
function showStatus(ids){
 say(ids.includes(3)?'绝区零的一条龙后端没有响应。请检查后端，再发“检查绝区零”。':'这是模拟检查结果。','agent',{rows:ids.map(i=>({i,result:status(i)})),time:clock()})
}
function report(){
 const today=db.runs.filter(r=>r.day===new Date().toLocaleDateString())
 say('今天的模拟记录如下。崩坏3 的示例任务已完成。'+(today.length?'':'其他游戏还没有本地执行记录。'))
 for(const r of today)say(name(r.game)+' · '+r.task+'　'+r.id+'　'+r.state,'agent',{events:[...r.events]})
}
function propose(i,q){
 const c=chat();c.pending=null
 if(i<0){c.pending={kind:'game',query:q};return}
 c.scope=i
 if(i===0&&/日常/.test(q)){say('鸣潮日常尚未接入，未提交任务。可以试试“鸣潮材料副本”。');return}
 if(i===3||i===4){showStatus([i]);say(i===3?'已暂停，没有提交任务。':'今天已有完成记录，已避免重复执行。');return}
 if(i===1&&!/日常|每日实训/.test(q)){c.pending={kind:'task',game:i};return}
 const task=i===1&&q.includes('每日实训')?'每日实训':games[i][6]
 say('已选中'+name(i)+'的「'+task+'」。'+(i===0?'鸣潮使用模拟适配，尚未接入材料副本。':''))
 c.pending={kind:'confirm',game:i,task}
}
function respond(q){
 const c=chat(),p=c.pending,r=current()
 const matched=games.map((g,i)=>g[2].test(q)?i:-1).filter(i=>i>=0)
 const i=matched[0]??c.scope
 if(/^(取消|算了|别跑了|不要执行)$/.test(q)&&p){
   c.pending=null;return say('已取消，未提交任务。')
 }
 if(/^(停止|停下|停止任务|停止当前任务|取消|停一下|别跑了)$/.test(q)){
   if(!r)return say('没有正在执行的任务。')
   if(r.state!=='执行中')return say('当前状态为“'+r.state+'”，未发送停止命令。')
   stopRun();return say('正在等待 '+r.id+' 的停止回执。')
 }
 if(q==='模拟断线'&&r?.state==='执行中'){
   clearTimeout(timer);update('待核实','连接中断，未收到最终回执');return say('本次结果未知，已阻止重复执行。')
 }
 if(['我已核实完成','确认未完成'].includes(q)&&r?.state==='待核实'&&r.owner===db.index){
   const ok=q==='我已核实完成'
   update(ok?'已完成':'未完成',ok?'玩家已核实完成':'玩家确认未完成')
   return say('已更新 '+r.id+' 的记录，没有启动下一项。')
 }
 if(/进度|跑到哪|怎么样/.test(q))return say(r?name(r.game)+' · '+r.task+' · '+r.state+'\n'+r.events.at(-1):'当前没有进行中的任务。可以说“查看今日记录”。')
 if(/记录|完成了|结果|跑过|做完/.test(q))return report()
 if(/检查|状态|能用|查一下|诊断/.test(q)){
   if(matched.length===1&&!p)c.scope=i
   showStatus(/所有|全部|五个/.test(q)||i<0?[0,1,2,3,4]:matched.length?matched:[i])
   if(!/执行|跑一下|跑一次/.test(q)){if(p&&matched.length&&i!==p.game){c.pending=null;c.scope=i;say("已切换游戏，之前的确认请求已取消。")}return}
 }
 if(r)return say('还有一项任务'+r.state+'。点击顶部的任务状态返回原对话，暂不提交新任务。')
 if(/^(确认执行|确认|可以执行|开始吧|执行吧|好的|可以)$/.test(q)){if(p?.kind==='confirm')return start(p);return say('当前没有等待确认的任务。')}
 if(matched.length>1||/别|不|禁止|只查|付费|抽卡|分解|删除|脚本|切换账号/.test(q)){
   c.pending=null;return say('这条请求的范围或限制无法完整核实。已清除待确认项，没有执行。请一次指定一款游戏和一个任务。')
 }
 if(p?.kind==='game'&&matched.length&&q.length<=8&&!/日常|实训|副本|委托/.test(q))return propose(i,p.query)
 if(/日常|每日实训|每日委托|材料副本|执行|启动|开跑|帮我跑|跑一下|清一下|刷材料/.test(q)){
   if(i<0)return propose(i,q)
   if((/每日实训/.test(q)&&i!==1)||(/每日委托/.test(q)&&i!==2)||(/材料副本|刷材料/.test(q)&&i!==0)){
     c.pending=null;return say('游戏和任务未匹配。请同时指定游戏和任务，例如“崩铁每日实训”。')
   }
   return propose(i,q)
 }
 if(matched.length){c.scope=i;c.pending=null;showStatus([i]);return}
 say('可试试“检查所有游戏助手”“帮我跑崩铁日常”“查看今日记录”。本原型只识别示例意图。')
}
function send(q){
 q=q.trim();if(!q)return
 $('input').value=''
 say(q,'user');respond(q);render();$('input').focus()
}
function openChat(i){
 db.index=i;document.body.classList.remove('hide');$('input').value='';render()
}
$('newChat').onclick=()=>{if(chat().lines.length)db.chats.push(fresh());openChat(db.chats.length-1)}
$('scope').onchange=e=>{chat().scope=+e.target.value;if(chat().pending){chat().pending=null;say('游戏范围已修改，请重新指定任务。')}render()}
$('active').onclick=()=>{if(current())openChat(current().owner)}
$('menu').onclick=()=>document.body.classList.toggle('hide')
$('reset').onclick=()=>{
 if(!confirm('清除所有本地模拟对话和运行记录？'))return
 clearTimeout(timer);db={chats:[fresh()],index:0,active:null,runs:[]};openChat(0)
}
$('composer').onsubmit=e=>{e.preventDefault();send($('input').value)}
$('input').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send(e.target.value)}}
document.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.reply)send(b.dataset.reply)
 if(b.dataset.chat!==undefined)openChat(+b.dataset.chat)
 if(b.dataset.game!==undefined){document.body.classList.remove('hide');send('检查'+name(+b.dataset.game)+'状态')}
}
if(current())update('待核实','页面已恢复，未自动重跑')
else render()
