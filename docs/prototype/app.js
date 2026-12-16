const $=id=>document.getElementById(id)
const icons=[
'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
'M20 12a8 8 0 1 1-8-8M16 12a4 4 0 1 1-4-4M12 12l8-8m-3-1v4h4',
'M4 5h16v16H4zM8 3v4m8-4v4M8 12h8m-8 4h5',
'M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v6l3 2',
'M2 13h3l2-6 3 13 4-17 3 13 2-6 1 3h2',
'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5zM3 3l3 3m12 12 3 3',
'M12 2l8 13-8 7-8-7zM4 15l12-4-4 11-4-11 12 4',
'M4 5h16l-9 10h8l-3 4H3l9-10H4Z',
'M2 5l10 7 10-7-3 10-7 6-7-6zM12 12v9M9 4l3 3 3-3',
'M9 5l7 7-7 7','M6 4l13 8-13 8z','M12 3v18M5 7l7-4 7 4M4 11l8 4 8-4M4 16l8 5 8-5',
'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4zM20 2v4m-2-2h4',
'M5 12h14m-6-6 6 6-6 6']
const icon=i=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'
const button=(text,action,cls='')=>'<button class="'+cls+'" onclick="'+action+'">'+text+'</button>'
const titles=['今日计划','养成目标','游戏库','运行记录']
const games=[
['鸣潮','角色突破材料',18,'#5ba7bc','OK-WW','本周目标还差 3 次材料副本','本次仅演示，真实接口需适配任务文件。'],
['崩坏：星穹铁道','每日实训',10,'#967ddf','三月七小助手','今日实训尚未完成','对应 daily。只跟踪本次返回的运行编号。'],
['原神','每日委托',12,'#40b99c','BetterGI','今日委托尚未核实','需要核对一条龙日志，配置组记录不能证明完成。'],
['绝区零','日常活跃',15,'#e58940','OneDragon','后端未响应','MCP 已连接。一条龙后端无响应，暂不排入。'],
['崩坏3','日常任务',8,'#ce7190','Maa_bbb','今天已完成','模拟运行记录已核实，今天跳过。']]
const now=()=>new Date().toLocaleTimeString('zh-CN',{hour12:false}),stamp=new Date().toLocaleDateString('zh-CN')
const tile=(i,mini=false)=>'<div class="tile '+(mini?'mini':'')+'" style="background:linear-gradient(150deg,'+games[i][3]+',#23273b)">'+icon(i+4)+'</div>'
let s={budget:45,goal:0,target:7,progress:4,skip:[],done:[],history:[],day:stamp,active:null}
let page=0,timer,reply='',scene=-1
try{
 let old=JSON.parse(localStorage.getItem('claw-demo2'))
 if(old){s=old;if(s.day!==stamp){s.day=stamp;s.priority=-1;s.done=[];s.skip=[]}
 if(s.active!==null&&s.history[0].state!=='待核实'){s.history[0].state='待核实';s.history[0].events.push(now()+'　页面恢复，未收到最终回执')}}
}catch{}
const busy=()=>s.active!==null
const total=ids=>ids.reduce((a,i)=>a+games[i][2],0)
const spent=()=>total(s.done)
function plan(){
 const order=[...new Set([s.priority??-1,s.progress<s.target?s.goal:-1,0,1,2])].filter(i=>i>=0)
 let ids=[]
 for(const i of order)if(!s.skip.includes(i)&&!s.done.includes(i)&&spent()+total(ids)+games[i][2]<=s.budget)ids.push(i)
 return ids
}
function reason(i){
 if(s.done.includes(i)||i===4)return '今日已核实，避免重复执行'
 if(i===3)return games[i][5]
 if(s.skip.includes(i))return '已手动移出今日计划'
 if(!plan().includes(i))return '余下时间不足 '+games[i][2]+' 分钟'
 if(i===s.goal)return s.progress>=s.target?'本周目标已达成':'本周目标还差 '+(s.target-s.progress)+' 次'
 return i===0?'本周培养任务':games[i][5]
}
function go(i){page=i;render()}
function render(){
 try{localStorage.setItem('claw-demo2',JSON.stringify(s))}catch{}
 $('nav').innerHTML=titles.map((t,i)=>button(icon(i)+t,'go('+i+')',i===page?'active':'')).join('')
 $('games').innerHTML=games.map(([n],i)=>button(tile(i,true)+n+'<i class="dot" style="background:'+(i===3?'#eeac60':'')+'"></i>','info('+i+')')).join('')
 $('title').textContent=titles[page]
 $('date').textContent=new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})
 $('hero').hidden=page!==0
 const ids=plan(),first=ids[0],focus=s.active??first??s.goal,remaining=s.budget-spent()-total(ids)
 if(scene!==focus){landscape($('art'),focus);scene=focus}
 const title=busy()?games[focus][0]+' · '+s.history[0].state:first===undefined?'今晚的安排已清空':spent()?'下一站，'+games[first][0]:'今晚，先玩'+games[first][0]
 $('brief').innerHTML='<div class="kicker">'+icon(12)+' CLAW DAILY　/　今日建议</div><h1>'+title+'</h1><p>'+(busy()?'当前仅跟踪 '+s.history[0].id+'，其他任务等待你确认。':first===undefined?'可以调整预算，或在运行记录中查看今天的结果。':'为你安排了 '+ids.length+' 项任务，预计 '+total(ids)+' 分钟，留出 '+remaining+' 分钟机动时间。')+'</p><div class="flex">'+button(icon(10)+(busy()?'查看进度':ids.length?'开始第一项':'查看记录'),busy()?'live()':ids.length?'confirmRun('+first+')':'go(3)','primary')+button('调整计划','editPlan()','ghost')+'</div>'
 const rows=ids.map((i,j)=>row(i,j)).join('')
 const rest=games.map((_,i)=>i).filter(i=>!ids.includes(i))
 const budget=[15,30,45,60].map(n=>button(n+' 分','setBudget('+n+')',s.budget===n?'selected':'')).join('')
 const legend='<div class="track">'+(spent()?'<i style="background:#696a75;width:'+spent()/s.budget*99+'%"></i>':'')+ids.map(i=>'<i style="background:'+games[i][3]+';width:'+games[i][2]/s.budget*99+'%"></i>').join('')+'</div>'
 const queue='<section class="card"><div class="between head"><h3>今晚的安排　<small style="display:inline">'+ids.length+' 项</small></h3><div class="budget">'+budget+'</div></div><div style="padding:0 22px 18px"><div class="between"><span class="muted">时间预算　<b style="color:white">'+s.budget+' 分钟</b></span><small>已用 '+spent()+'　/　待办 '+total(ids)+'　/　预留 '+remaining+'</small></div>'+legend+'</div>'+(rows||'<div class="pad">没有可安排的任务。</div>')+'<details><summary>未排入计划 · '+rest.length+' 项　查看原因</summary>'+rest.map(i=>row(i)).join('')+'</details></section>'
 const advice=busy()?'先核对本次运行结果，再决定下一项。':first===undefined?'当前没有适合安排的任务。展开未排入计划，查看原因。':games[first][0]+'优先，'+reason(first)+'。'+(ids.length<3&&!s.done.length?'剩余时间不足的任务会自动顺延。':'绝区零后端未响应，今天先跳过。')
 const assistant='<section class="card pad"><div class="flex"><span class="warm">'+icon(12)+'</span><h3>Claw 管家</h3><small style="margin-left:auto">模拟建议</small></div><p id="answer"></p><div class="flex wrap">'+button('只有 30 分钟','setBudget(30)','suggest')+button('崩铁优先','prioritize(1)','suggest')+button('为什么这样排？','explain()','suggest')+'</div><form class="chat" onsubmit="event.preventDefault();ask()"><input id="ask" aria-label="调整计划" placeholder="例如，今晚跳过原神"><button class="primary" aria-label="发送">'+icon(13)+'</button></form></section>'
 const goal='<section class="card pad"><div class="between"><h3>本周养成目标</h3>'+button('编辑 '+icon(9),'editGoal()','plain')+'</div><p>'+games[s.goal][0]+' · '+games[s.goal][1]+'</p><div class="between"><div><span class="big">'+s.progress+'</span><span class="muted"> / '+s.target+' 次</span></div><span class="mint">'+Math.round(s.progress/s.target*100)+'%</span></div><div class="track"><i style="background:var(--green);width:'+s.progress/s.target*100+'%"></i></div><small>仅计入已核实的完成次数</small></section>'
 const history=s.history.map((r,j)=>'<div class="row">'+tile(r.i)+'<div class="grow"><b>'+games[r.i][1]+'</b><small>'+r.id+' · '+r.day+' '+r.start+'</small></div><span class="pill">'+r.state+'</span>'+button('详情','record('+j+')')+'</div>').join('')
 $('workspace').innerHTML=[
 '<div class="grid">'+queue+'<div class="stack">'+assistant+goal+'</div></div>',
 '<div class="grid">'+goal+'<div class="card pad"><h3>计划如何使用目标？</h3><p>每周选择一个重点任务，预算充足时优先安排。只有确认实际完成后，才增加一次进度。模拟阶段请在新的一周手动更新目标。</p>'+button('查看今日安排','go(0)')+'</div></div>',
 '<section class="card"><div class="between head"><h3>五个独立助手</h3><a href="diagnostics/index.html">服务诊断 ↗</a></div>'+games.map((_,i)=>row(i)).join('')+'</section>',
 '<section class="card"><div class="head"><h3>本地模拟记录</h3></div>'+(history||'<div class="pad">还没有运行记录。确认任务后，本页会展示每次运行的依据。</div>')+'</section>'][page]
 if(!page)$('answer').textContent=reply||advice
}
function row(i,j){
 const g=games[i]
 return '<div class="row">'+(j!==undefined?'<span class="num">0'+(j+1)+'</span>':'')+tile(i)+'<div class="grow"><b>'+g[0]+'</b><small>'+g[1]+' · '+reason(i)+'</small></div><div class="mins">'+g[2]+' <span>分钟</span></div>'+button('详情 '+icon(9),'info('+i+')','plain')+'</div>'
}
function pop(title,body,actions='',kind=''){
 const m=$('modal');m.dataset.kind=kind
 m.innerHTML='<div class="between"><h3>'+title+'</h3>'+button('关闭','closePop()','plain')+'</div>'+body+'<div class="flex wrap">'+actions+'</div>'
 if(!m.open)m.showModal()
}
function closePop(){$('modal').close()}
function blocked(){if(busy()){live();return true}return false}
function change(msg=''){reply=msg;closePop();render()}
function setBudget(n){
 if(blocked())return
 if(n<spent()||n>180||!Number.isInteger(n)||n<1)return pop('无法调整','<p>请输入 1 至 180 的整数，不能低于已用的 '+spent()+' 分钟。</p>')
 s.budget=n;change('预算已调整为 '+n+' 分钟。'+(plan().length?'依次安排'+plan().map(i=>games[i][0]).join('、')+'。':'暂时没有能放入预算的任务。'))
}
function prioritize(i){if(blocked())return;s.priority=i;s.skip=s.skip.filter(j=>j!==i);change('本次优先考虑'+games[i][0]+'。已完成或超出预算的任务仍会跳过。')}
function toggle(i){if(blocked())return;s.skip=s.skip.includes(i)?s.skip.filter(j=>j!==i):[...s.skip,i];change()}
function explain(){pop('为什么这样排？','<p>先排除已完成、后端异常和手动跳过的项目，再按临时偏好、养成目标和默认顺序安排能放进预算的任务。时长为演示估值。</p><div class="box">'+games.map((g,i)=>g[0]+'　'+reason(i)).join('\n')+'</div>')}
function ask(){
 const q=$('ask').value.trim(),n=q.match(/(\d+)\s*分钟/),i=[/鸣潮/,/崩铁|星穹/,/原神/].findIndex(r=>r.test(q))
 if(n)return setBudget(+n[1])
 if(i>=0&&/优先/.test(q))return prioritize(i)
 if(i>=0&&/跳过/.test(q)&&!s.skip.includes(i))return toggle(i)
 if(/为什么/.test(q))return explain()
 change('当前可演示“只有 30 分钟”“崩铁优先”“跳过原神”。其他请求不会启动任务。')
}
function editPlan(){
 if(blocked())return
 pop('调整今晚的安排','<label>时间预算（分钟）<input id="mins" type="number" min="1" max="180" value="'+s.budget+'"></label><label>今晚优先<select id="order">'+[-1,0,1,2].map(i=>'<option value="'+i+'" '+(i===(s.priority??-1)?'selected':'')+'>'+(i<0?'跟随养成目标':games[i][0])+'</option>').join('')+'</select></label><p>取消勾选可暂时跳过，已核实的任务不会重复安排。</p>'+[0,1,2].map(i=>'<label><input type="checkbox" style="width:auto" id="enabled'+i+'" '+(s.skip.includes(i)?'':'checked')+'> '+games[i][0]+' · '+games[i][2]+' 分钟</label>').join(''),button('重新安排','applyPlan()','primary wide'))
}
function applyPlan(){const n=+$('mins').value;if(!Number.isInteger(n)||n<1||n>180||n<spent())return setBudget(n);s.priority=+$('order').value;s.skip=[0,1,2].filter(i=>!$('enabled'+i).checked);setBudget(n)}
function editGoal(){
 if(blocked())return
 pop('编辑本周养成目标','<label>重点任务<select id="goal" onchange="$(\'progress\').value=0">'+[0,1,2].map(i=>'<option value="'+i+'" '+(i===s.goal?'selected':'')+'>'+games[i][0]+' · '+games[i][1]+'</option>').join('')+'</select></label><label>目标次数<input type="number" id="target" value="'+s.target+'"></label><label>已核实次数<input type="number" id="progress" value="'+s.progress+'"></label><p>保存后将替换当前目标，并清除今晚的临时优先顺序。</p><p id="error" class="warm"></p>',button('保存目标','saveGoal()','primary wide'))
}
function saveGoal(){
 let t=+$('target').value,p=+$('progress').value
 if(!Number.isInteger(t)||!Number.isInteger(p)||t<1||p<0||p>t){$('error').textContent='请输入整数，已完成次数应在 0 和目标次数之间。';return}
 Object.assign(s,{goal:+$('goal').value,target:t,progress:p,priority:-1});change()
}

function info(i){
 const g=games[i]
 pop(g[0]+' · '+g[4],'<div class="box">'+g[1]+'　预计 '+g[2]+' 分钟\n'+reason(i)+'</div><p>'+g[6]+'</p>',busy()?button('跟踪当前任务','live()'):i===3?'<a href="diagnostics/index.html">打开独立诊断演示 ↗</a>':i===4||s.done.includes(i)?button('查看记录','closePop();go(3)'):button(s.skip.includes(i)?'取消跳过':'今晚跳过','toggle('+i+')')+(plan().includes(i)?button('模拟执行','confirmRun('+i+')','primary'):button('调整预算','editPlan()')))
}
function confirmRun(i){
 if(blocked()||!plan().includes(i))return
 pop('确认这一项任务','<div class="box">'+games[i][0]+' · '+games[i][1]+'\n预计 '+games[i][2]+' 分钟　/　仅模拟一次</div><p>只播放 12 秒演示，不操作游戏或消耗资源。下一项需要另行确认。助手返回成功后，请再核实游戏结果。</p>',button('取消','closePop()')+button('确认模拟执行','start('+i+')','primary'))
}
function start(i){
 if(busy()||!plan().includes(i))return
 s.active=i;s.history.unshift({id:'GC-'+(1001+s.history.length),i,day:stamp,start:now(),events:[]})
 eventLog('执行中','已确认，收到模拟运行编号')
 timer=setTimeout(()=>eventLog('待核实','助手报告成功，游戏结果仍未确认'),12000)
}
function eventLog(state,msg){
 const r=s.history[0];r.state=state;r.events.push(now()+'　'+msg)
 reply='';render();live()
}
function live(){record(0)}
function record(j){
 const r=s.history[j],active=busy()&&j===0
 let actions=''
 if(active&&r.state==='执行中')actions=button('模拟断线','lose()')+button('请求停止','requestStop()')
 if(active&&r.state==='待核实')actions=button('未完成','finish(false)')+button('已核实完成','finish(true)','primary')
 pop(games[r.i][0]+' · '+r.state,'<p>'+r.id+'　'+games[r.i][1]+'</p><div class="box">'+r.events.join('\n')+'</div>'+(active&&r.state==='待核实'?'<p>请模拟人工核实本次结果。核实前不会再次启动。已核实完成会计入今日预算，相符的目标进度加一。</p>':''),actions,'run')
}
function lose(){clearTimeout(timer);eventLog('待核实','连接中断，缺少本次最终回执')}
function requestStop(){
 clearTimeout(timer);eventLog('停止中','已发送停止请求，等待确认')
 timer=setTimeout(()=>finish(false,true),1200)
}
function finish(ok,stopped=false){
 const i=s.active
 if(!busy())return
 if(ok){
   s.done.push(i)
   if(i===s.goal&&s.progress<s.target)s.progress++
 }
 s.active=null
 eventLog(ok?'已完成':stopped?'已停止':'未完成',ok?'玩家核实完成，计入今日用时':stopped?'已收到停止回执':'玩家确认未完成，未自动重试')
}
function resetAll(){pop('重置演示？','<p>将清除本浏览器中的模拟计划、目标和记录。</p>',button('取消','closePop()')+button('确认重置','clearDemo()','primary'))}
function clearDemo(){clearTimeout(timer);try{localStorage.removeItem('claw-demo2')}catch{}location.reload()}
render()
