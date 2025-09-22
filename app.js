// ================= Observer Pattern =================
class Product {
  constructor(name, price){ this.name=name; this.price=price; this.observers=[]; }
  subscribe(observer){ this.observers.push(observer); }
  notify(message){ this.observers.forEach(obs => obs.update(this, message)); }
  setPrice(newPrice){
    if(newPrice !== this.price){
      const old=this.price;
      this.price=newPrice;
      this.notify(`Price dropped from ₹${old} to ₹${newPrice}`);
    }
  }
}

class Customer{
  constructor(name){ this.name=name; }
  update(product, msg){
    const div = document.getElementById('notifications');
    div.innerHTML += `<p>[${this.name}] ${product.name}: ${msg}</p>`;
  }
}

// ================= Command Pattern =================
class Cart{
  constructor(){ this.items=[]; this.discount=0; }
  add(product){ this.items.push(product); renderCart(); }
  remove(product){ this.items=this.items.filter(p=>p!==product); renderCart(); }
  applyCoupon(discount){ this.discount=discount; renderCart(); }
}

class Command{ execute(){} undo(){} }

class AddItemCommand extends Command{
  constructor(cart, product){ super(); this.cart=cart; this.product=product; }
  execute(){ this.cart.add(this.product); }
  undo(){ this.cart.remove(this.product); }
}

class RemoveItemCommand extends Command{
  constructor(cart, product){ super(); this.cart=cart; this.product=product; }
  execute(){ this.cart.remove(this.product); }
  undo(){ this.cart.add(this.product); }
}

class CouponCommand extends Command{
  constructor(cart, discount){ super(); this.cart=cart; this.discount=discount; }
  execute(){ this.cart.applyCoupon(this.discount); }
  undo(){ this.cart.applyCoupon(0); }
}

class Invoker{
  constructor(){ this.history=[]; this.redoStack=[]; }
  execute(cmd){ cmd.execute(); this.history.push(cmd); this.redoStack=[]; }
  undo(){ if(this.history.length===0) return; const cmd=this.history.pop(); cmd.undo(); this.redoStack.push(cmd); }
  redo(){ if(this.redoStack.length===0) return; const cmd=this.redoStack.pop(); cmd.execute(); this.history.push(cmd); }
}

// ================= Strategy Pattern =================
class PaymentStrategy{ pay(amount){} }

// Updated WalletPayment for virtual balance display
class WalletPayment extends PaymentStrategy{
  constructor(balance=50000){ super(); this.balance=balance; }
  pay(amount){
    const remaining = this.balance - amount;
    if(remaining >= 0){
      return `✅ Paid ₹${amount} via Wallet (Remaining ₹${remaining})`;
    } else {
      return "❌ Wallet insufficient";
    }
  }
}

class CardPayment extends PaymentStrategy{ pay(amount){ return `✅ Paid ₹${amount} via Card`; } }
class UPIPayment extends PaymentStrategy{ pay(amount){ return `✅ Paid ₹${amount} via UPI`; } }

class Checkout{
  setStrategy(strategy){ this.strategy=strategy; }
  pay(amount){ return this.strategy.pay(amount); }
}

// ================= Initialize =================
const customers=[
  new Customer("Riya"),
  new Customer("Arjun"),
  new Customer("Sneha")
];

const products=[
  new Product("Laptop",50000),
  new Product("Phone",20000),
  new Product("Headphones",2000),
  new Product("Smart Watch",5000),
  new Product("Tablet",15000),
  new Product("Camera",25000),
  new Product("Printer",8000),
  new Product("Keyboard",1200),
  new Product("Mouse",800)
];

// Subscribe all customers to all products
products.forEach(p=>customers.forEach(c=>p.subscribe({
  update: (product,msg)=>c.update(product,msg)
})));

const cart = new Cart();
const invoker = new Invoker();
const wallet = new WalletPayment();
const card = new CardPayment();
const upi = new UPIPayment();
const checkout = new Checkout();

// ================= Render Functions =================
function renderProducts(){
  const container=document.getElementById('products');
  container.innerHTML="";
  products.forEach((p,index)=>{
    const card=document.createElement('div'); card.className='product-card';
    card.innerHTML = `<h3>${p.name}</h3>
      <p>Price: ₹<span id="price${index}">${p.price}</span></p>
      <button onclick="addItem(${index})">Add to Cart</button>
      <button onclick="removeItem(${index})">Remove</button>
      <button onclick="dropPrice(${index})">Drop Price</button>`;
    container.appendChild(card);
  });
}

function renderCart(){
  const cartDiv=document.getElementById('cartItems');
  if(cart.items.length===0) cartDiv.innerHTML="Empty";
  else cartDiv.innerHTML=cart.items.map(p=>`${p.name} (₹${p.price})`).join("<br>");
  const total = cart.items.reduce((sum,p)=>sum+p.price,0);
  document.getElementById('total').innerText = cart.discount ? total*(1-cart.discount/100) : total;
}

// ================= Actions =================
function addItem(index){ invoker.execute(new AddItemCommand(cart, products[index])); }
function removeItem(index){ invoker.execute(new RemoveItemCommand(cart, products[index])); }
function undoAction(){ invoker.undo(); }
function redoAction(){ invoker.redo(); }
function dropPrice(index){
  const p=products[index];
  const newPrice=Math.floor(p.price*0.9); // 10% drop
  p.setPrice(newPrice);
  document.getElementById(`price${index}`).innerText=newPrice;
}

function pay(method){
  const amount=cart.items.reduce((sum,p)=>sum+p.price,0);
  if(amount===0){ alert("Cart is empty"); return; }
  if(method==='wallet') checkout.setStrategy(wallet);
  else if(method==='card') checkout.setStrategy(card);
  else checkout.setStrategy(upi);
  document.getElementById('paymentResult').innerText = checkout.pay(amount);
}

// ================= Initial Render =================
renderProducts();
renderCart();
