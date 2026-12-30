(function () {
  'use strict';
  const CART_KEY = 'noorBakersCart';
  const pictures = {
    'Brownie':'img/brownie.jpg', 'Birthday Cake':'img/birthday-cake.jpg',
    'Customized Brownie Slab':'img/brownie-slab.jpg', 'Brownie Slab':'img/brownie-slab.jpg',
    'Chocolate Cookie Balls':'img/chocolate-cookie-balls.jpg', 'Cookie Tin':'img/cookie-tin.jpg', 'Cupcakes':'img/cupcakes.jpg'
  };
  function getCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY)||'[]'); } catch(e){ return []; } }
  function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
  function updateCounts(){ const n=getCart().reduce((s,p)=>s+(Number(p.quantity)||0),0); document.querySelectorAll('.cart-count').forEach(el=>el.textContent=n); }
  function render(){
    const cart=getCart(), host=document.getElementById('cart-content'); updateCounts();
    if(!cart.length){ host.innerHTML='<div class="cart-empty shadow-sm"><i class="fa fa-shopping-basket"></i><h3>Your cart is empty</h3><p class="text-muted">You have not added any treats yet.</p><a class="btn btn-primary rounded-pill px-4 py-2" href="product.html">Explore Products</a></div>'; return; }
    let rows='', totalItems=0;
    cart.forEach((item,i)=>{ const q=Math.max(1,Number(item.quantity)||1); totalItems+=q; rows+=`<tr><td><div class="d-flex align-items-center gap-3"><img src="${pictures[item.name]||'img/product-1.jpg'}" alt=""><strong>${escapeHtml(item.name)}</strong></div></td><td><div class="qty-control"><button type="button" aria-label="Decrease quantity" data-action="minus" data-index="${i}">−</button><span>${q}</span><button type="button" aria-label="Increase quantity" data-action="plus" data-index="${i}">+</button></div></td><td><button type="button" class="btn btn-sm btn-outline-danger" data-action="remove" data-index="${i}"><i class="fa fa-trash"></i> Remove</button></td></tr>`; });
    host.innerHTML=`<div class="table-responsive bg-white rounded shadow-sm p-3"><table class="table align-middle cart-table"><thead><tr><th>Product</th><th>Quantity</th><th>Action</th></tr></thead><tbody>${rows}</tbody></table><div class="d-flex flex-wrap justify-content-between align-items-center gap-3 pt-3"><strong>${totalItems} item${totalItems===1?'':'s'} in your cart</strong><div class="d-flex gap-2"><button class="btn btn-outline-secondary rounded-pill px-3" id="clear-cart">Clear Cart</button><a class="btn btn-outline-primary rounded-pill px-3" href="product.html">Continue Shopping</a><a class="btn btn-primary rounded-pill px-4" href="contact.html?order=enquiry">Place Order Enquiry</a></div></div><p class="small text-muted mt-3 mb-0">Prices are not shown because product prices need to be confirmed by Noor Bakers.</p></div>`;
  }
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-action]');
    if(b){ const cart=getCart(), i=Number(b.dataset.index), action=b.dataset.action; if(!cart[i])return; if(action==='remove')cart.splice(i,1); else if(action==='plus')cart[i].quantity=(Number(cart[i].quantity)||1)+1; else if(action==='minus'){cart[i].quantity=(Number(cart[i].quantity)||1)-1;if(cart[i].quantity<=0)cart.splice(i,1);} saveCart(cart); render(); }
    if(e.target.closest('#clear-cart')){saveCart([]);render();}
  });
  render();
})();
