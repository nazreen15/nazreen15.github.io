/* View-only mode: lightbox viewer + basic download/save deterrents */
(function(){
  var css=document.createElement('style');
  css.textContent=
  'img{-webkit-user-drag:none;user-drag:none;-webkit-touch-callout:none}'+
  '[data-full]{cursor:zoom-in}'+
  '.vo-box{position:fixed;inset:0;z-index:9999;background:rgba(6,6,10,.94);display:none;align-items:center;justify-content:center;padding:4vh 4vw;-webkit-user-select:none;user-select:none}'+
  '.vo-box.open{display:flex}'+
  '.vo-box img{max-width:100%;max-height:92vh;object-fit:contain;box-shadow:0 20px 80px rgba(0,0,0,.6);pointer-events:none}'+
  '.vo-close{position:absolute;top:16px;right:20px;background:#1b1b26;color:#fff;border:1px solid #3a3750;border-radius:999px;width:42px;height:42px;font-size:22px;cursor:pointer}'+
  '.vo-cap{position:absolute;bottom:14px;left:0;right:0;text-align:center;color:#b9b6c8;font:12px Arial,sans-serif;padding:0 16px}'+
  '@media print{img,.vo-box{display:none!important}}';
  document.head.appendChild(css);

  var box=document.createElement('div');box.className='vo-box';
  box.innerHTML='<button class="vo-close" aria-label="Close">×</button><img alt=""><div class="vo-cap"></div>';
  document.body.appendChild(box);
  var big=box.querySelector('img'),cap=box.querySelector('.vo-cap');
  function close(){box.classList.remove('open');big.removeAttribute('src');document.body.style.overflow=''}
  function open(el){
    var src=el.getAttribute('data-full');if(!src)return;
    big.src=src;big.alt=el.getAttribute('data-title')||'';cap.textContent=el.getAttribute('data-title')||'';
    box.classList.add('open');document.body.style.overflow='hidden';
  }
  document.addEventListener('click',function(e){
    if(e.target.closest('.vo-close')||e.target===box){close();return}
    var t=e.target.closest('[data-full]');if(t){e.preventDefault();open(t)}
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape')close();
    if((e.target.matches&&e.target.matches('[data-full]'))&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(e.target)}
    if((e.ctrlKey||e.metaKey)&&(e.key==='s'||e.key==='S'||e.key==='p'||e.key==='P'))e.preventDefault();
  });
  document.addEventListener('contextmenu',function(e){if(e.target.tagName==='IMG'||e.target.closest('[data-full]'))e.preventDefault()});
  document.addEventListener('dragstart',function(e){if(e.target.tagName==='IMG')e.preventDefault()});
})();
