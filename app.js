
const appData = window.APP_DATA;
const state = {
  currentTab:'home',
  level: localStorage.getItem('learning-english-level') || 'A1',
  savedWords: JSON.parse(localStorage.getItem('learning-english-saved') || '[]'),
  flashIndex:0,
  flashBack:false
};
const tabs = [
  {key:'home',label:'Trang chủ',icon:'🏠'},
  {key:'vocab',label:'Từ vựng',icon:'📚'},
  {key:'flashcards',label:'Thẻ học',icon:'🃏'},
  {key:'talk',label:'Giao tiếp',icon:'💬'},
  {key:'read',label:'Bài đọc',icon:'📖'}
];
const drawerItems = [
  {key:'home',label:'Trang chủ'},
  {key:'vocab',label:'Từ vựng'},
  {key:'flashcards',label:'Thẻ học'},
  {key:'talk',label:'Giao tiếp'},
  {key:'read',label:'Bài đọc'},
  {key:'saved',label:'Từ đã lưu'},
  {key:'learned',label:'Bài đã học'},
  {key:'settings',label:'Cài đặt'}
];
const tabbar = document.getElementById('tabbar');
const content = document.getElementById('appContent');
const drawer = document.getElementById('drawer');
const overlay = document.getElementById('overlay');
const drawerMenu = document.getElementById('drawerMenu');
const levelSelect = document.getElementById('levelSelect');
function persist(){localStorage.setItem('learning-english-level',state.level);localStorage.setItem('learning-english-saved',JSON.stringify(state.savedWords));}
function speakText(text){if(!('speechSynthesis' in window)){alert('Trình duyệt này chưa hỗ trợ âm thanh.');return;}const utter=new SpeechSynthesisUtterance(text);utter.lang='en-US';utter.rate=.92;speechSynthesis.cancel();speechSynthesis.speak(utter);}
function toggleDrawer(show){drawer.classList.toggle('open',show);overlay.classList.toggle('show',show);}
document.getElementById('menuBtn').onclick=()=>toggleDrawer(true);overlay.onclick=()=>toggleDrawer(false);document.getElementById('speakBtn').onclick=()=>speakText('Welcome to Learning English');
function renderTabbar(){tabbar.innerHTML=tabs.map(tab=>`<button class="tab-btn ${state.currentTab===tab.key?'active':''}" data-tab="${tab.key}"><span>${tab.icon}</span>${tab.label}</button>`).join('');tabbar.querySelectorAll('.tab-btn').forEach(btn=>btn.onclick=()=>{state.currentTab=btn.dataset.tab;render();});}
function renderDrawer(){drawerMenu.innerHTML=drawerItems.map(item=>`<button class="drawer-item" data-key="${item.key}">${item.label}</button>`).join('');drawerMenu.querySelectorAll('.drawer-item').forEach(btn=>btn.onclick=()=>{state.currentTab=btn.dataset.key;toggleDrawer(false);render();});levelSelect.innerHTML=appData.levels.map(l=>`<option ${l===state.level?'selected':''}>${l}</option>`).join('');levelSelect.onchange=e=>{state.level=e.target.value;persist();render();};}
function exactLevel(item){return item.level===state.level;}
function getFilteredVocab(){return appData.vocab.filter(exactLevel);}
function getFilteredPhrases(){return appData.phrases.filter(exactLevel);}
function getFilteredStories(){return appData.stories.filter(exactLevel);}
function saveWord(word){const idx=state.savedWords.indexOf(word);if(idx>=0) state.savedWords.splice(idx,1); else state.savedWords.push(word);persist();render();}
function renderHome(){
  const info=appData.countsByLevel[state.level]; const vocab=getFilteredVocab(); const topics=[...new Set(vocab.map(v=>v.topic))].slice(0,6);
  return `<section class="hero"><img src="app-icon.jpeg" alt="App Icon" /><div><h1>Learning English</h1><p>Dữ liệu tách rõ theo cấp độ <b>${state.level}</b>, từ <b>A1</b> đến <b>C2</b>.</p></div></section>
  <div class="quick-grid">
    <div class="mini-card"><div>📚</div><strong>${info.vocab} từ vựng</strong><div class="sub">Có IPA</div></div>
    <div class="mini-card"><div>💬</div><strong>${info.phrases} câu giao tiếp</strong><div class="sub">Theo chủ đề</div></div>
    <div class="mini-card"><div>🃏</div><strong>${info.flashcards} thẻ học</strong><div class="sub">Lật thẻ nhanh</div></div>
    <div class="mini-card"><div>📖</div><strong>${info.stories} bài đọc</strong><div class="sub">Có từ mới + dịch</div></div>
  </div>
  <div class="stats-grid">
    <div class="stat"><b>${appData.counts.vocab}</b><div class="sub">Tổng từ</div></div>
    <div class="stat"><b>${appData.counts.phrases}</b><div class="sub">Tổng câu</div></div>
    <div class="stat"><b>${appData.counts.stories}</b><div class="sub">Tổng bài</div></div>
  </div>
  <div class="section-title"><h3>Chủ đề nhanh</h3></div>
  <div class="topic-grid">${topics.map(t=>`<div class="topic-card"><h4>${t}</h4><div class="sub">${state.level}</div></div>`).join('')}</div>`;
}
function renderVocab(){
  const vocab=getFilteredVocab(); const topics=['Tất cả',...new Set(vocab.map(v=>v.topic))]; let currentTopic=window.currentTopic||'Tất cả';
  const list=currentTopic==='Tất cả'?vocab:vocab.filter(v=>v.topic===currentTopic);
  setTimeout(()=>{document.querySelectorAll('[data-topic]').forEach(btn=>btn.onclick=()=>{window.currentTopic=btn.dataset.topic;render();});document.querySelectorAll('[data-speak]').forEach(btn=>btn.onclick=()=>speakText(btn.dataset.speak));document.querySelectorAll('[data-save]').forEach(btn=>btn.onclick=()=>saveWord(btn.dataset.save));},0);
  return `<div class="section-title"><h3>Từ vựng ${state.level}</h3><div class="sub">${list.length} mục</div></div>
  <div class="pill-row">${topics.map(t=>`<button class="pill ${currentTopic===t?'active':''}" data-topic="${t}">${t}</button>`).join('')}</div>
  <div class="card-list" style="margin-top:14px">${list.map(v=>`<div class="vocab-row"><h4>${v.word}</h4><div class="ipa">${v.ipa}</div><p><b>${v.meaning}</b></p><p>${v.example}</p><div class="sub">${v.topic} • ${v.level}</div><div class="actions"><button class="action-btn" data-speak="${v.word}. ${v.example}">🔊 Nghe</button><button class="action-btn alt" data-save="${v.word}">${state.savedWords.includes(v.word)?'♥ Đã lưu':'♡ Lưu'}</button></div></div>`).join('')}</div>`;
}
function renderFlashcards(){
  const cards=appData.flashcards.filter(exactLevel); if(!cards.length) return `<div class="empty">Chưa có thẻ học.</div>`; const card=cards[state.flashIndex%cards.length];
  setTimeout(()=>{document.getElementById('flashcardMain').onclick=()=>{state.flashBack=!state.flashBack;render();};document.getElementById('rememberBtn').onclick=()=>nextCard();document.getElementById('notYetBtn').onclick=()=>nextCard();document.getElementById('audioBtn').onclick=()=>speakText(card.front);},0);
  return `<div class="section-title"><h3>Thẻ học ${state.level}</h3><div class="sub">${state.flashIndex+1}/${cards.length}</div></div><div class="flashcard-wrap"><div id="flashcardMain" class="flashcard">${state.flashBack?`<div class="big">${card.back}</div><div class="ipa" style="margin-top:10px">${card.ipa}</div><p>${card.example}</p><small>Chạm để xem mặt trước</small>`:`<div class="big">${card.front}</div><small>Chạm để lật thẻ</small>`}</div></div><div class="flash-actions"><button id="notYetBtn" class="action-btn alt">Chưa nhớ</button><button id="audioBtn" class="action-btn">🔊 Nghe</button><button id="rememberBtn" class="action-btn">Đã nhớ</button></div>`;
}
function nextCard(){state.flashIndex+=1;state.flashBack=false;render();}
function renderTalk(){
  const items=getFilteredPhrases(); const topics=['Tất cả',...new Set(items.map(v=>v.topic))]; let currentTalkTopic=window.currentTalkTopic||'Tất cả';
  const list=currentTalkTopic==='Tất cả'?items:items.filter(v=>v.topic===currentTalkTopic);
  setTimeout(()=>{document.querySelectorAll('[data-talk-topic]').forEach(btn=>btn.onclick=()=>{window.currentTalkTopic=btn.dataset.talkTopic;render();});document.querySelectorAll('[data-say]').forEach(btn=>btn.onclick=()=>speakText(btn.dataset.say));},0);
  return `<div class="section-title"><h3>Giao tiếp ${state.level}</h3><div class="sub">${list.length} câu</div></div><div class="pill-row">${topics.map(t=>`<button class="pill ${currentTalkTopic===t?'active':''}" data-talk-topic="${t}">${t}</button>`).join('')}</div><div class="phrase-list" style="margin-top:14px">${list.map(v=>`<div class="list-card"><h4>${v.english}</h4><div class="ipa">${v.ipa}</div><p><b>${v.meaning}</b></p><div class="sub">${v.topic} • ${v.level}</div><div class="actions"><button class="action-btn" data-say="${v.english}">🔊 Nghe</button></div></div>`).join('')}</div>`;
}
function renderRead(){
  const stories=getFilteredStories(); setTimeout(()=>{document.querySelectorAll('[data-story]').forEach(btn=>btn.onclick=()=>speakText(btn.dataset.story));},0);
  return `<div class="section-title"><h3>Bài đọc ${state.level}</h3><div class="sub">${stories.length} bài</div></div><div class="story-list">${stories.map(s=>`<div class="story-card"><h4>${s.title}</h4><div class="sub">${s.topic} • ${s.level}</div><p class="story-text">${s.text}</p><p><b>Bản dịch:</b> ${s.translation}</p><div><b>Từ mới:</b><ul>${s.newWords.map(w=>`<li>${w.word} <span class="ipa">${w.ipa}</span> – ${w.meaning}</li>`).join('')}</ul></div><div class="actions"><button class="action-btn" data-story="${s.text}">▶️ Nghe cả bài</button></div></div>`).join('')}</div>`;
}
function renderSaved(){const saved=appData.vocab.filter(v=>state.savedWords.includes(v.word));return `<div class="section-title"><h3>Từ đã lưu</h3></div>${saved.length?saved.map(v=>`<div class="vocab-row" style="margin-bottom:12px"><h4>${v.word}</h4><div class="ipa">${v.ipa}</div><p><b>${v.meaning}</b></p><p>${v.example}</p></div>`).join(''):`<div class="empty">Bạn chưa lưu từ nào.</div>`}`;}
function renderLearned(){const info=appData.countsByLevel[state.level];return `<div class="section-title"><h3>Dữ liệu cấp ${state.level}</h3></div><div class="stats-grid"><div class="stat"><b>${info.vocab}</b><div class="sub">Từ vựng</div></div><div class="stat"><b>${info.phrases}</b><div class="sub">Giao tiếp</div></div><div class="stat"><b>${info.stories}</b><div class="sub">Bài đọc</div></div></div><div class="mini-card" style="margin-top:12px"><strong>Flashcard: ${info.flashcards}</strong><div class="sub">Chuyển cấp độ trong menu bên trái.</div></div>`;}
function renderSettings(){setTimeout(()=>{document.querySelectorAll('[data-level-set]').forEach(btn=>btn.onclick=()=>{state.level=btn.dataset.levelSet;levelSelect.value=state.level;persist();render();});},0);return `<div class="section-title"><h3>Cài đặt</h3></div><div class="list-card"><h4>Chọn cấp độ</h4><div class="actions">${appData.levels.map(l=>`<button class="pill ${state.level===l?'active':''}" data-level-set="${l}">${l}</button>`).join('')}</div><p class="sub" style="margin-top:12px">Âm thanh dùng giọng đọc của trình duyệt.</p></div>`;}
function render(){renderTabbar();renderDrawer();if(state.currentTab==='home')content.innerHTML=renderHome();else if(state.currentTab==='vocab')content.innerHTML=renderVocab();else if(state.currentTab==='flashcards')content.innerHTML=renderFlashcards();else if(state.currentTab==='talk')content.innerHTML=renderTalk();else if(state.currentTab==='read')content.innerHTML=renderRead();else if(state.currentTab==='saved')content.innerHTML=renderSaved();else if(state.currentTab==='learned')content.innerHTML=renderLearned();else if(state.currentTab==='settings')content.innerHTML=renderSettings();else content.innerHTML=renderHome();}
render();
