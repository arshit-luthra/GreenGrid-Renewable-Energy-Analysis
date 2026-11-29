const $=s=>document.querySelector(s), fmt=n=>n==null?'–':Number(n).toLocaleString('en-IN',{maximumFractionDigits:2});
const PAL=['#0f7a55','#e0a100','#2f6fdb','#b8467a','#7a5bd0'], CL=['#2f6fdb','#e0a100','#b8467a','#0f7a55'];
let D, TC={}, charts={}, sortKey='total', sortDir=-1;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function mk(id,cfg){charts[id]?.destroy();Chart.defaults.color=css('--mute');Chart.defaults.borderColor=css('--line');
  cfg.options={responsive:true,maintainAspectRatio:false,...cfg.options};charts[id]=new Chart($('#'+id),cfg)}
const tbl=(el,head,rows,left=1)=>{$(el).innerHTML='<thead><tr>'+head.map((h,i)=>`<th${i<left?' class="l"':''}>${h}</th>`).join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>`<td${i<left?' class="l"':''}>${c}</td>`).join('')+'</tr>').join('')+'</tbody>'};
const pv=p=>p<0.0001?'&lt; 0.0001':p;
const tag=(t,c='')=>`<span class="tag ${c}">${t}</span>`;

D = JSON.parse(document.getElementById('dashboard-data').textContent); render();

function render(){
  const k=D.kpi; D.src.forEach((n,i)=>TC[n]=PAL[i]);
  $('#asof').textContent=`State/UT-wise installed capacity as of ${k.as_of} · ${k.states} states/UTs (aggregate "Others" row of ${fmt(k.others_mw)} MW excluded)`;
  $('#src').textContent=k.source;
  $('#kpis').innerHTML=[['Total capacity',k.total_gw+' GW',fmt(k.total_mw)+' MW'],['Leading state',k.top_state,fmt(k.top_state_mw)+' MW'],
    ['Solar share',k.solar_share+'%','of national capacity'],['Top-5 concentration',k.top5_share+'%','Gini '+k.gini],
    ['Median state',fmt(k.median)+' MW','mean '+fmt(k.mean)+' MW']].map(([l,v,n])=>`<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div><div class="n">${n}</div></div>`).join('');
  const top=[...D.states].sort((a,b)=>b.total-a.total).slice(0,10);
  mk('cTop',{type:'bar',data:{labels:top.map(s=>s.state),datasets:[{data:top.map(s=>s.total),backgroundColor:PAL[0]}]},options:{indexAxis:'y',plugins:{legend:{display:false}}}});
  mk('cTech',{type:'doughnut',data:{labels:D.tech.map(t=>t.name),datasets:[{data:D.tech.map(t=>t.mw),backgroundColor:D.tech.map(t=>TC[t.name])}]},options:{plugins:{tooltip:{callbacks:{label:c=>`${c.label}: ${fmt(c.raw)} MW (${D.tech[c.dataIndex].share}%)`}}}}});
  // explorer
  const cats=[...new Set(D.states.map(s=>s.category))], doms=[...new Set(D.states.map(s=>s.dominant))].sort();
  ['Low','Moderate','High','Very High'].forEach(c=>$('#fCat').add(new Option(c,c)));doms.forEach(c=>$('#fDom').add(new Option(c,c)));
  ['#q','#fCat','#fDom'].forEach(s=>$(s).addEventListener('input',table));table();
  // mix
  mk('cStack',{type:'bar',data:{labels:top.map(s=>s.state),datasets:D.src.map((n,i)=>({label:n,backgroundColor:PAL[i],data:top.map(s=>[s.solar,s.wind,s.bio,s.shydro,s.lhydro][i])}))},options:{scales:{x:{stacked:true},y:{stacked:true}}}});
  const dc={};D.states.forEach(s=>dc[s.dominant]=(dc[s.dominant]||0)+1);
  mk('cDom',{type:'bar',data:{labels:Object.keys(dc),datasets:[{data:Object.values(dc),backgroundColor:Object.keys(dc).map(n=>TC[n])}]},options:{plugins:{legend:{display:false}},scales:{y:{ticks:{precision:0}}}}});
  mk('cSW',{type:'scatter',data:{datasets:[{data:D.states.map(s=>({x:s.solar,y:s.wind,n:s.state})),backgroundColor:PAL[2]}]},options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`${c.raw.n}: solar ${fmt(c.raw.x)}, wind ${fmt(c.raw.y)}`}}},scales:{x:{title:{display:true,text:'Solar MW'}},y:{title:{display:true,text:'Wind MW'}}}}});
  mk('cSolar',{type:'doughnut',data:{labels:Object.keys(D.solar_split),datasets:[{data:Object.values(D.solar_split),backgroundColor:PAL}]},options:{plugins:{tooltip:{callbacks:{label:c=>`${c.label}: ${fmt(c.raw)} MW`}}}}});
  tbl('#gDom',['Dominant source','States','Mean MW','Median MW'],D.groups.dominant.map(r=>[r.Dominant,r.n,fmt(r.avg),fmt(r.med)]));
  tbl('#gCat',['Quartile','States','Mean MW','Min','Max'],D.groups.category.map(r=>[r.Category,r.n,fmt(r.avg),fmt(r.mn),fmt(r.mx)]));
  // stats
  mk('cHist',{type:'bar',data:{labels:D.hist.labels,datasets:[{data:D.hist.counts,backgroundColor:PAL[0]}]},options:{plugins:{legend:{display:false}},scales:{y:{title:{display:true,text:'States/UTs'},ticks:{precision:0}},x:{ticks:{maxRotation:60,font:{size:10}}}}}});
  const b=D.box;$('#boxNote').innerHTML=`Min ${fmt(b.min)} · Q1 ${fmt(b.q1)} · <b>Median ${fmt(b.med)}</b> · Q3 ${fmt(b.q3)} · Max ${fmt(b.max)} MW. Upper outlier fence (Q3+1.5·IQR) = ${fmt(b.fence)} MW. Skewness ${b.skew}.`;
  mk('cLor',{type:'line',data:{datasets:[{label:'Lorenz',data:D.lorenz,borderColor:PAL[0],fill:{target:'origin',above:'rgba(15,122,85,.12)'},pointRadius:0,parsing:false},{label:'Perfect equality',data:[{x:0,y:0},{x:1,y:1}],borderColor:'#999',borderDash:[5,5],pointRadius:0}]},options:{scales:{x:{type:'linear',min:0,max:1,title:{display:true,text:'Cumulative share of states'}},y:{min:0,max:1,title:{display:true,text:'Cumulative share of capacity'}}}}});
  $('#lorNote').innerHTML=`Gini = <b>${k.gini}</b>. Top 1 state holds ${D.cum_top[0].pct}%, top 3 hold ${D.cum_top[2].pct}%, top 5 hold ${D.cum_top[4].pct}%, top 10 hold ${D.cum_top[9].pct}% of capacity.`;
  tbl('#tDesc',['Metric','Mean','Std','Min','Median','Max','Skew'],D.desc.map(r=>[r.metric,fmt(r.mean),fmt(r.std),fmt(r.min),fmt(r['50%']),fmt(r.max),r.skew]));
  $('#ciNote').innerHTML=`95% CI for mean total capacity: <b>${fmt(D.ci[0])} – ${fmt(D.ci[1])} MW</b> (t-interval). The interval is wide because the data are heavily skewed.`;
  const L=D.corr.labels;$('#tCorr').innerHTML='<tr><th></th>'+L.map(l=>`<th style="text-align:center">${l}</th>`).join('')+'</tr>'+D.corr.matrix.map((row,i)=>`<tr><th class="l">${L[i]}</th>`+row.map(v=>`<td style="background:rgba(15,122,85,${Math.max(0,v).toFixed(2)*0.85});color:${v>0.55?'#fff':'inherit'}">${v.toFixed(2)}</td>`).join('')+'</tr>').join('');
  tbl('#tTests',['Test','Question','Stat','p','Result'],D.tests.map(t=>[t.test,`${t.question}`,t.stat,pv(t.p),tag(t.result,t.result=='Significant'?'':'warn')]),2);
  tbl('#tOut',['State','MW','Z'],D.outliers.map(o=>[o.state,fmt(o.mw),o.z]));
  $('#iqrNote').textContent='IQR rule (Q3 + 1.5×IQR) flags: '+D.iqr_out.join(', ');
  tbl('#tFeat',['Technology','F','p'],D.feat.map(f=>[f.feature,f.f,pv(f.p)]));
  // profiles
  $('#pcaT').textContent=`PCA (PC1 ${D.dim.var[0]}% + PC2 ${D.dim.var[1]}% = ${(D.dim.var[0]+D.dim.var[1]).toFixed(1)}%)`;
  [['cPCA','pc'],['cMDS','mds'],['cISO','iso']].forEach(([id,key])=>mk(id,{type:'scatter',data:{datasets:[0,1,2,3].map(c=>({label:'Cluster '+c,backgroundColor:CL[c],data:D.emb.filter(e=>e.cluster==c).map(e=>({x:e[key][0],y:e[key][1],n:e.state,mw:e.mw}))}))},options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`${c.raw.n} (${fmt(c.raw.mw)} MW)`}}}}}));
  $('#clLegend').innerHTML=D.clusters.map(c=>`<span><i style="background:${CL[c.id]}"></i>Cluster ${c.id}: ${c.lead}-led, ${c.n} state${c.n>1?'s':''}</span>`).join('');
  tbl('#tCl',['Cluster','States',...D.src,'Avg total','Members'],D.clusters.map(c=>[`<i style="background:${CL[c.id]};display:inline-block;width:10px;height:10px;border-radius:2px"></i> ${c.id}`,c.n,...D.src.map(s=>fmt(c[s])),fmt(c.avg_total),`<span style="white-space:normal;display:inline-block;min-width:200px;max-width:320px;text-align:left">${c.members.slice(0,8).join(', ')}${c.members.length>8?` +${c.members.length-8} more`:''}</span>`]),2);
  tbl('#tLoad',['Technology','PC1','PC2'],D.dim.loadings.map(r=>[r.index,r.PC1,r.PC2]));
  // compare
  const names=[...D.states].sort((a,b)=>a.state.localeCompare(b.state)).map(s=>s.state);
  names.forEach(n=>{$('#selA').add(new Option(n,n));$('#selB').add(new Option(n,n))});$('#selA').value='Rajasthan';$('#selB').value='Gujarat';
  $('#goCmp').onclick=compare;compare();
  $('#ins').innerHTML=D.insights.map(i=>`<li>${i}</li>`).join('');
}

function table(){
  const q=$('#q').value.toLowerCase(),c=$('#fCat').value,dm=$('#fDom').value;
  const cols=[['rank','#'],['state','State'],['total','Total MW'],['share','% of India'],['solar','Solar'],['wind','Wind'],['bio','Bio'],['shydro','Small hydro'],['lhydro','Large hydro'],['dominant','Dominant'],['category','Category'],['mix','Mix']];
  $('#tbl thead').innerHTML='<tr>'+cols.map(([k,l])=>`<th class="s ${k=='state'||k=='dominant'||k=='category'?'l':''}" data-k="${k}">${l}${k==sortKey?(sortDir>0?' ▲':' ▼'):''}</th>`).join('')+'</tr>';
  $('#tbl thead').querySelectorAll('th').forEach(th=>th.onclick=()=>{const k=th.dataset.k;if(k=='mix')return;sortDir=sortKey==k?-sortDir:(k=='state'||k=='dominant'||k=='category'?1:-1);sortKey=k;table()});
  const rows=D.states.filter(s=>s.state.toLowerCase().includes(q)&&(!c||s.category==c)&&(!dm||s.dominant==dm)).sort((a,b)=>(a[sortKey]>b[sortKey]?1:-1)*sortDir);
  const max=Math.max(...D.states.map(s=>s.total));
  $('#tbl tbody').innerHTML=rows.map(s=>`<tr class="click" data-s="${s.state}"><td>${s.rank}</td><td class="l"><b>${s.state}</b></td><td>${fmt(s.total)}<div class="bar"><i style="width:${s.total/max*100}%"></i></div></td><td>${s.share}%</td><td>${fmt(s.solar)}</td><td>${fmt(s.wind)}</td><td>${fmt(s.bio)}</td><td>${fmt(s.shydro)}</td><td>${fmt(s.lhydro)}</td><td class="l">${s.dominant}</td><td class="l">${tag(s.category,s.category=='Very High'?'':s.category=='Low'?'warn':'')}</td><td><div class="mix">${s.mix.map((m,i)=>`<i style="width:${m}%;background:${PAL[i]}" title="${D.src[i]} ${m}%"></i>`).join('')}</div></td></tr>`).join('');
  $('#tbl tbody').querySelectorAll('tr').forEach(tr=>tr.onclick=()=>detail(tr.dataset.s));
  $('#cnt').textContent=`${rows.length} of ${D.states.length} states/UTs shown. Mix bar legend: `+D.src.map((n,i)=>n).join(' · ')+' (colours as in the technology charts).';
}

function detail(name){
  const s=D.states.find(x=>x.state==name);
  $('#dlgBody').innerHTML=`<h2>${s.state}</h2><p class="sub">Rank #${s.rank} of ${D.states.length} · ${s.share}% of national capacity · ${tag(s.category)} · cluster ${s.cluster}</p>
   <div class="stat"><div><b>${fmt(s.total)} MW</b>Total RE</div><div><b>${s.dominant}</b>Dominant source</div><div><b>${s.z}</b>Z-score</div></div>
   <div class="ch" style="height:240px;margin-top:12px"><canvas id="cDet"></canvas></div>
   <div class="note">Solar split: ground-mounted ${fmt(s.ground)} · rooftop ${fmt(s.roof)} · hybrid ${fmt(s.hybrid)} · off-grid ${fmt(s.offgrid)} MW</div>`;
  dlg.showModal();
  mk('cDet',{type:'bar',data:{labels:D.src,datasets:[{data:[s.solar,s.wind,s.bio,s.shydro,s.lhydro],backgroundColor:PAL}]},options:{plugins:{legend:{display:false}}}});
}

function compare(){
  const a=$('#selA').value,b=$('#selB').value;
  const sa=D.states.find(s=>s.state===a), sb=D.states.find(s=>s.state===b);
  const features=s=>[s.solar,s.wind,s.bio,s.shydro,s.lhydro];
  const matrix=D.states.map(features);
  const means=features(D.states[0]).map((_,j)=>matrix.reduce((sum,row)=>sum+row[j],0)/matrix.length);
  const stds=features(D.states[0]).map((_,j)=>Math.sqrt(matrix.reduce((sum,row)=>sum+(row[j]-means[j])**2,0)/matrix.length)||1);
  const za=features(sa).map((v,j)=>(v-means[j])/stds[j]);
  const zb=features(sb).map((v,j)=>(v-means[j])/stds[j]);
  const dif=za.map((v,j)=>v-zb[j]);
  const euclidean=Math.sqrt(dif.reduce((sum,v)=>sum+v*v,0));
  const manhattan=dif.reduce((sum,v)=>sum+Math.abs(v),0);
  const dot=za.reduce((sum,v,j)=>sum+v*zb[j],0);
  const normA=Math.sqrt(za.reduce((sum,v)=>sum+v*v,0));
  const normB=Math.sqrt(zb.reduce((sum,v)=>sum+v*v,0));
  const cosine_similarity=(normA && normB) ? dot/(normA*normB) : 0;
  const r={sa,sb,euclidean:+euclidean.toFixed(4),manhattan:+manhattan.toFixed(4),cosine_similarity:+cosine_similarity.toFixed(4)};
  const sh=s=>s.mix;
  mk('cCmp',{type:'radar',data:{labels:D.src,datasets:[{label:a,data:sh(r.sa),borderColor:PAL[0],backgroundColor:'rgba(15,122,85,.2)'},{label:b,data:sh(r.sb),borderColor:PAL[1],backgroundColor:'rgba(224,161,0,.2)'}]},options:{scales:{r:{suggestedMin:0,suggestedMax:100}}}});
  const sim=r.cosine_similarity;
  $('#cmpOut').innerHTML=`<h3>${a} vs ${b}</h3><table><tr><td class="l">Euclidean distance</td><td>${r.euclidean}</td></tr><tr><td class="l">Manhattan distance</td><td>${r.manhattan}</td></tr><tr><td class="l">Cosine similarity</td><td>${sim}</td></tr><tr><td class="l">Total capacity</td><td>${fmt(r.sa.total)} vs ${fmt(r.sb.total)} MW</td></tr><tr><td class="l">Dominant source</td><td>${r.sa.dominant} vs ${r.sb.dominant}</td></tr></table>
   <div class="note">Radar shows each technology's <b>% share</b> of the state's own capacity. Distances use standardised MW values. ${sim>0.8?'Profiles point in a similar direction.':sim<0.3?'Profiles are quite different.':'Profiles are partly similar.'}</div>`;
  $('#goCmp').blur();
}
$('#theme').onclick=()=>{const h=document.documentElement;h.dataset.theme=h.dataset.theme=='dark'?'light':'dark';try{localStorage.setItem('gg-theme',h.dataset.theme)}catch(e){}location.reload()};
const links=[...document.querySelectorAll('aside a[href^="#"]')];
addEventListener('scroll',()=>{let cur='overview';document.querySelectorAll('main section').forEach(s=>{if(s.getBoundingClientRect().top<140)cur=s.id});links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+cur))});


// Download the enriched state table as CSV (no server required).
document.getElementById('downloadCsv')?.addEventListener('click', function(event) {
  event.preventDefault();
  const headers = ['Rank','State','Total_MW','Share_of_India_pct','Solar_MW','Wind_MW','Bio_Power_MW','Small_Hydro_MW','Large_Hydro_MW','Dominant','Category','Band','Cluster'];
  const rows = D.states.map(s => [s.rank,s.state,s.total,s.share,s.solar,s.wind,s.bio,s.shydro,s.lhydro,s.dominant,s.category,s.band,s.cluster]);
  const csv = [headers, ...rows].map(row => row.map(value => '"' + String(value ?? '').replace(/"/g,'""') + '"').join(',')).join('\\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'greengrid_enriched.csv';
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
});
