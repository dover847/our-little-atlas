// Cartography of Us: shared, independently attributed perspectives.
(()=>{
 const root=document.querySelector('#cartographyRoot'), tab=document.querySelector('[data-tab="cartography"]');
 let catalog=null,loading=false,group=null,item=null,draftWho=null,version=null,dirty=false,saving=false;
 const el=id=>document.getElementById(id), esc=escapeHTML, pair=x=>esc(x.en)+' · '+esc(x.zh);
 const answer=(id,person)=>state?.cartography?.answers?.[id]?.[person];
 const choiceLabel=code=>{const c=catalog.choices.find(x=>x[0]===code);return c?c.map(esc).join(' · '):'—'};
 const currentGroup=()=>catalog.groups.find(g=>g.id===group);
 const currentItem=()=>currentGroup()?.items.find(x=>x.id===item);
 const guard=()=>!dirty||window.confirm('Discard this unsaved draft? / 放弃未保存的草稿？');
 function paint(){
 root.innerHTML='<div class="cartography-nav"><button type="button" data-cmode="map" class="primary">Map / 地图</button><button type="button" data-cmode="notebook">Notebooks / 笔记本</button></div><div id="cartMap"><div class="paper"><h3>Our independent perspectives / 我们各自的视角</h3><p>Choose any dimension, psychological concept or exercise. Record your own experience; leave unknowns unknown. 选择任何维度、心理概念或练习，只记录自己的体验。</p><label for="cartGroup">Chapter / 章节</label><select id="cartGroup"></select><label for="cartSearch">Find a concept or exercise / 搜索</label><input id="cartSearch" placeholder="English / 中文"><label for="cartItem">Choose a topic / 选择主题</label><select id="cartItem" size="7"></select><div id="cartProgress" class="muted"></div></div><form id="cartAnswer" class="paper"><h3 id="cartHeading"></h3><p id="cartPrompt" class="muted"></p><p id="cartAuthor"></p><div id="cartChoiceBlock"><label for="cartChoice">My experience / 我的体验</label><select id="cartChoice"></select></div><label for="cartReflection">My words (optional) / 我的想法（可选）</label><textarea id="cartReflection" rows="6" maxlength="10000" placeholder="An example, a reflection, a question… / 例子、感想、问题……"></textarea><div class="actions"><button type="submit" class="primary">Save my perspective / 保存</button><button type="button" id="cartReload">Reload saved response / 重新加载</button></div><p id="cartStatus" class="muted" role="status"></p></form><div id="cartCompare"></div><details class="paper"><summary>Compare the whole chapter / 对照整章</summary><div id="cartOverview"></div></details></div><div id="cartNotebook" hidden><form id="cartNoteForm" class="paper"><h3>Write freely / 自由书写</h3><p>Thoughts, discoveries, appreciation, questions, memories, or anything you want. No prompt is required. 想法、发现、欣赏、疑问、回忆或任何你想写的内容。</p><label for="cartScope">Notebook / 笔记本</label><select id="cartScope"><option value="individual">My individual notebook (visible to both) / 我的个人笔记（双方可见）</option><option value="shared">Our shared notebook / 共同笔记</option></select><label for="cartTitle">Title (optional) / 标题（可选）</label><input id="cartTitle" maxlength="160"><label for="cartNote">Your words / 你的文字</label><textarea id="cartNote" rows="7" maxlength="15000" required></textarea><p id="cartNoteAuthor" class="muted"></p><button type="submit" class="primary">Add a page / 添加一页</button></form><label for="cartNoteFilter">Browse / 浏览</label><select id="cartNoteFilter"><option value="all">All notebooks / 全部笔记</option><option value="Danny">Danny’s notebook</option><option value="Mia">Mia’s notebook</option><option value="shared">Our shared notebook / 共同笔记</option></select><div id="cartNotes" class="entries"></div></div>';
 for(const g of catalog.groups)el('cartGroup').add(new Option(g.en+' · '+g.zh,g.id));
 el('cartChoice').add(new Option('No selection / 未选择',''));
 for(const c of catalog.choices)el('cartChoice').add(new Option(c.join(' · '),c[0]));
 group=catalog.groups[0].id;fillItems();loadDraft();
 el('cartGroup').onchange=()=>{if(!guard()){el('cartGroup').value=group;return}group=el('cartGroup').value;el('cartSearch').value='';fillItems();loadDraft()};
 el('cartSearch').oninput=()=>{if(dirty)return;fillItems();loadDraft()};
 el('cartItem').onchange=()=>{if(!guard()){el('cartItem').value=item||'';return}item=el('cartItem').value;loadDraft()};
 for(const id of ['cartChoice','cartReflection'])el(id).oninput=()=>{dirty=true;el('cartStatus').textContent='Unsaved draft / 尚未保存';};
 el('cartReload').onclick=()=>{if(guard())loadDraft()};
 root.querySelectorAll('[data-cmode]').forEach(b=>b.onclick=()=>{const note=b.dataset.cmode==='notebook';el('cartMap').hidden=note;el('cartNotebook').hidden=!note;root.querySelectorAll('[data-cmode]').forEach(x=>x.classList.toggle('primary',x===b));renderSaved()});
 el('cartAnswer').onsubmit=async e=>{e.preventDefault();if(!item||saving)return;saving=true;const button=e.submitter;button.disabled=true;const savedItem=item,savedPerson=draftWho;try{await api('cartography-answer',{item:savedItem,who:savedPerson,choice:currentGroup().kind==='assessment'?el('cartChoice').value:'',reflection:el('cartReflection').value,version});dirty=false;await refresh();if(item===savedItem&&draftWho===savedPerson)loadDraft();toast('Perspective saved / 已保存')}catch(err){el('cartStatus').textContent=err.message;toast(err.message)}finally{saving=false;button.disabled=false}};
 el('cartNoteForm').onsubmit=async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{await api('cartography-note',{who:who(),scope:el('cartScope').value,title:el('cartTitle').value,text:el('cartNote').value});el('cartTitle').value='';el('cartNote').value='';await refresh();toast('Page saved / 已保存')}catch(err){toast(err.message)}finally{b.disabled=false}};
 el('cartNoteFilter').onchange=renderSaved;
 }
 function fillItems(){
 const list=currentGroup().items,q=el('cartSearch').value.toLowerCase().trim(),matches=list.filter(x=>(x.en+' '+x.zh+' '+(x.prompt||'')).toLowerCase().includes(q));
 el('cartItem').replaceChildren();for(const x of matches)el('cartItem').add(new Option(x.en+' · '+x.zh,x.id));
 item=matches.some(x=>x.id===item)?item:matches[0]?.id||null;el('cartItem').value=item||'';
 }
 function loadDraft(){
 const x=currentItem();draftWho=who();dirty=false;el('cartAnswer').hidden=!x;if(!x){renderSaved();return}
 const a=answer(item,draftWho);version=a?.version||null;el('cartHeading').textContent=x.en+' · '+x.zh;
 el('cartPrompt').textContent=x.prompt||'What does this mean in your own experience? Examples and differences are welcome. / 它在你的体验中意味着什么？欢迎举例和表达不同。';
 el('cartAuthor').textContent='Writing as / 署名：'+draftWho;
 el('cartChoiceBlock').hidden=currentGroup().kind!=='assessment';el('cartChoice').value=a?.choice||'';el('cartReflection').value=a?.reflection||'';el('cartStatus').textContent=a?'Saved / 已保存':'Optional; blank is welcome / 可留空';
 renderSaved();
 }
 function renderSaved(){
 if(!catalog||!el('cartCompare'))return;
 const g=currentGroup(),x=currentItem(),people=['Danny','Mia'];
 el('cartNoteAuthor').textContent='Writing as / 署名：'+who();
 el('cartProgress').textContent=people.map(p=>p+': '+g.items.filter(y=>answer(y.id,p)).length+'/'+g.items.length+' recorded / 已记录').join(' · ')+' (not a score / 非评分)';
 el('cartCompare').innerHTML=x?'<div class="cart-pair">'+people.map(p=>{const a=answer(x.id,p);return '<article class="entry"><h3>'+p+'</h3><small>'+ (a?esc(new Date(a.at).toLocaleString()):'Not recorded / 暂未记录')+'</small>'+(a?.choice?'<p>'+choiceLabel(a.choice)+'</p>':'')+(a?.reflection?'<p class="cart-writing">'+esc(a.reflection)+'</p>':'')+'</article>'}).join('')+'</div>':'';
 el('cartOverview').innerHTML=g.items.map(y=>'<article class="cart-overview-row"><strong>'+pair(y)+'</strong><div class="cart-pair">'+people.map(p=>{const a=answer(y.id,p);return '<div><small>'+p+'</small><p>'+(a?(a.choice?choiceLabel(a.choice):'Written / 已记录'):'—')+'</p>'+(a?.reflection?'<p class="cart-writing">'+esc(a.reflection)+'</p>':'')+'</div>'}).join('')+'</div></article>').join('');
 const f=el('cartNoteFilter').value,notes=(state?.cartography?.notes||[]).filter(n=>f==='all'||f==='shared'&&n.scope==='shared'||n.scope==='individual'&&n.who===f);
 el('cartNotes').innerHTML=notes.map(n=>'<article class="entry"><small>'+esc(n.who)+' · '+(n.scope==='shared'?'Shared / 共同':'Individual / 个人')+' · '+esc(new Date(n.at).toLocaleString())+'</small>'+(n.title?'<h3>'+esc(n.title)+'</h3>':'')+'<p class="cart-writing">'+esc(n.text)+'</p></article>').join('')||'<p class="muted">A blank page awaits. / 等待你的第一页。</p>';
 }
 async function open(){if(catalog){renderSaved();return}if(loading)return;loading=true;try{catalog=await api('cartography-catalog');paint()}catch(err){catalog=null;root.textContent='Could not load this chapter / 无法加载：'+err.message}finally{loading=false}}
 tab.addEventListener('click',open);
 document.querySelector('#who').addEventListener('change',()=>{if(!catalog)return;if(saving||!guard()){document.querySelector('#who').value=draftWho;return}loadDraft()});
 document.addEventListener('atlas-state',()=>{if(!catalog)return;if(!dirty&&!saving&&currentItem()&&(answer(item,draftWho)?.version||null)!==version)loadDraft();else renderSaved()});
})();
