// script.js

// --- Data ---
const CATEGORIES = ["All","Veg","Non-Veg","Breads","Drinks"];
const MENU = [
  {id:1,name:"Paneer Tikka",price:180,cat:"Veg",img:"https://images.unsplash.com/photo-1604908176997-43162fdf0666?q=80&w=1200&auto=format&fit=crop"},
  {id:2,name:"Butter Chicken",price:280,cat:"Non-Veg",img:"https://images.unsplash.com/photo-1589308078056-f04eec2e0f20?q=80&w=1200&auto=format&fit=crop"},
  {id:3,name:"Amritsari Kulcha",price:120,cat:"Breads",img:"https://images.unsplash.com/photo-1633945274405-83c16f602f0a?q=80&w=1200&auto=format&fit=crop"},
  {id:4,name:"Lassi (Sweet)",price:90,cat:"Drinks",img:"https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?q=80&w=1200&auto=format&fit=crop"},
  {id:5,name:"Dal Makhani",price:190,cat:"Veg",img:"https://images.unsplash.com/photo-1625944527588-1bb90c71f6cc?q=80&w=1200&auto=format&fit=crop"},
  {id:6,name:"Tandoori Roti",price:25,cat:"Breads",img:"https://images.unsplash.com/photo-1617195737492-9915c0a7a34b?q=80&w=1200&auto=format&fit=crop"},
  {id:7,name:"Chicken Tikka",price:260,cat:"Non-Veg",img:"https://images.unsplash.com/photo-1599487488170-d11ec9c17238?q=80&w=1200&auto=format&fit=crop"},
  {id:8,name:"Masala Chaas",price:70,cat:"Drinks",img:"https://images.unsplash.com/photo-1627662236973-69a94f8a4bd3?q=80&w=1200&auto=format&fit=crop"}
];

// --- DOM helpers ---
const $ = s => document.querySelector(s);

// --- State ---
let activeCat = "All";
const cart = new Map();

// --- Render filters ---
const filtersEl = document.getElementById('filters');
CATEGORIES.forEach(cat=>{
  const b = document.createElement('button');
  b.className = 'chip' + (cat===activeCat? ' active':'');
  b.textContent = cat;
  b.onclick = ()=>{ activeCat = cat; [...filtersEl.children].forEach(c=>c.classList.remove('active')); b.classList.add('active'); renderMenu(); };
  filtersEl.appendChild(b);
});

// --- Render menu grid ---
function renderMenu(){
  const grid = document.getElementById('menuGrid');
  grid.innerHTML = '';
  MENU.filter(m=> activeCat==='All' || m.cat===activeCat).forEach(m=>{
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="img-wrap"><img src="${m.img}" alt="${m.name}"></div>
      <div class="body">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <h3>${m.name}</h3>
          <span class="tag">${m.cat}</span>
        </div>
        <div class="price">₹${m.price}</div>
      </div>
      <div class="actions">
        <button class="ghost" aria-label="Decrease">−</button>
        <div aria-live="polite" aria-atomic="true" id="qty-${m.id}">0</div>
        <button class="ghost" aria-label="Increase">＋</button>
        <button class="btn" aria-label="Add to cart">Add</button>
      </div>`;
    const [dec, qty, inc, add] = card.querySelectorAll('.actions > *');
    let temp = 0;
    const updateQty = ()=> qty.textContent = temp;
    dec.onclick = ()=>{ temp = Math.max(0, temp-1); updateQty(); };
    inc.onclick = ()=>{ temp++; updateQty(); };
    add.onclick = ()=>{ if(temp===0) temp=1; cart.set(m.id, (cart.get(m.id)||0)+temp); temp = 0; updateQty(); syncCart(); };
    grid.appendChild(card);
  });
}

// --- Cart UI ---
const cartPanel = $('#cartPanel');
const cartItems = $('#cartItems');
const cartTotal = $('#cartTotal');
const cartTotalBig = $('#cartTotalBig');

function money(){
  let total = 0; cart.forEach((q,id)=>{ const item = MENU.find(x=>x.id===id); total += item.price*q; });
  cartTotal.textContent = total; cartTotalBig.textContent = total;
}
function syncCart(){
  cartItems.innerHTML = '';
  cart.forEach((q,id)=>{
    const item = MENU.find(x=>x.id===id);
    const row = document.createElement('div');
    row.className='cart-item';
    row.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <div class="muted">₹${item.price} × ${q}</div>
      </div>
      <div>
        <button class="ghost" aria-label="Decrease">−</button>
        <button class="ghost" aria-label="Increase">＋</button>
        <button class="ghost" aria-label="Remove">🗑</button>
      </div>`;
    const [dec, inc, del] = row.querySelectorAll('button');
    dec.onclick = ()=>{ const nq=Math.max(1,q-1); cart.set(id,nq); syncCart(); };
    inc.onclick = ()=>{ cart.set(id,q+1); syncCart(); };
    del.onclick = ()=>{ cart.delete(id); syncCart(); };
    cartItems.appendChild(row);
  });
  money();
}

$('#openCart').onclick = ()=>{ cartPanel.classList.add('open'); cartPanel.setAttribute('aria-hidden','false'); };
$('#closeCart').onclick = ()=>{ cartPanel.classList.remove('open'); cartPanel.setAttribute('aria-hidden','true'); };

// --- Reserve form ---
$('#reserveForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const name = $('#name').value.trim();
  const phone = $('#phone').value.trim();
  const date = $('#date').value; const time = $('#time').value; const guests = $('#guests').value; const note = $('#note').value.trim();
  if(!name || !phone || !date || !time || !guests){ $('#reserveMsg').textContent = 'Please fill all required fields.'; return; }
  const msg = encodeURIComponent(`Reservation request:%0AName: ${name}%0APhone: ${phone}%0ADate: ${date} at ${time}%0AGuests: ${guests}%0ANote: ${note||'-'}`);
  $('#reserveMsg').innerHTML = `Thanks, ${name}! We\\'ll text you shortly. <a class="btn" style="margin-left:8px" target="_blank" rel="noopener" href="https://wa.me/919876543210?text=${msg}">Send on WhatsApp</a>`;
  e.target.reset();
});

// --- Razorpay Checkout (static site version, polished) ---
document.getElementById('checkoutBtn').addEventListener('click', () => {
  let amount = 0;
  cart.forEach((q, id) => {
    const item = MENU.find(x => x.id === id);
    amount += item.price * q;
  });

  if (amount <= 0) {
    alert('Cart is empty!');
    return;
  }

  const options = {
    key: "rzp_test_RAjRegsGezPEH5", // Replace with your Razorpay Key ID
    amount: amount * 100, // amount in paise
    currency: "INR",
    name: "Mast Punjabi",
    description: "Food Order Payment",
    image: "https://via.placeholder.com/80",
    handler: function (response) {
      alert("✅ Payment successful! ID: " + response.razorpay_payment_id);

      // Clear cart & refresh UI
      cart.clear();
      syncCart();

      // Close the cart panel after success
      cartPanel.classList.remove('open');
    },
    prefill: {
      name: "Customer Name",
      email: "customer@example.com",
      contact: "9876543210"
    },
    theme: { color: "#ff7a00" }
  };

  const rzp = new Razorpay(options);
  rzp.open();
});

// --- Update checkout button enable/disable inside syncCart ---
function syncCart() {
  cartItems.innerHTML = '';
  cart.forEach((q,id)=>{
    const item = MENU.find(x=>x.id===id);
    const row = document.createElement('div');
    row.className='cart-item';
    row.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <div class="muted">₹${item.price} × ${q}</div>
      </div>
      <div>
        <button class="ghost" aria-label="Decrease">−</button>
        <button class="ghost" aria-label="Increase">＋</button>
        <button class="ghost" aria-label="Remove">🗑</button>
      </div>`;
    const [dec, inc, del] = row.querySelectorAll('button');
    dec.onclick = ()=>{ const nq=Math.max(1,q-1); cart.set(id,nq); syncCart(); };
    inc.onclick = ()=>{ cart.set(id,q+1); syncCart(); };
    del.onclick = ()=>{ cart.delete(id); syncCart(); };
    cartItems.appendChild(row);
  });

  money();

  // Enable/disable Pay Now button
  const checkoutBtn = document.getElementById('checkoutBtn');
  checkoutBtn.disabled = cart.size === 0;
}








// --- Misc ---
$('#year').textContent = new Date().getFullYear();
$('#scrollToReserve').onclick = ()=> document.querySelector('#reserve').scrollIntoView({behavior:'smooth'});

// Theme toggle
const root = document.documentElement;
const savedTheme = localStorage.getItem('theme');
if(savedTheme==='light'){ root.classList.add('light'); $('#themeToggle').textContent='🌞'; }
$('#themeToggle').onclick = ()=>{ root.classList.toggle('light'); const light = root.classList.contains('light'); localStorage.setItem('theme', light?'light':'dark'); $('#themeToggle').textContent = light?'🌞':'🌙'; }

// Mobile menu
$('#hamburger').onclick = ()=> $('#mobileMenu').classList.toggle('hide');

// Initial render
renderMenu();

$('#closeCart').onclick = () => {
  cartPanel.classList.remove('open');
  cartPanel.setAttribute('aria-hidden','true');
};
