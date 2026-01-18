// Supabase config
const supabaseUrl = 'https://vuqjvxgwoxmscxnaoyei.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ1cWp2eGd3b3htc2N4bmFveWVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3MTkyNzYsImV4cCI6MjA4NDI5NTI3Nn0.hIcyqsPIeoJFtGUo1JigtJoyiYWMbdwuq-_b2hiJAiQ';
const supabase = Supabase.createClient(supabaseUrl, supabaseKey);

let currentUser = null;
let balance = 0;

/* SIGNUP */
async function signup(){
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  if(!email || !password){ alert("Enter email and password"); return; }

  const { data, error } = await supabase.auth.signUp({ email, password });
  if(error){ alert("Signup failed: " + error.message); return; }

  // create profile in 'profiles' table
  await supabase.from('users').insert([{ id: data.user.id, balance:0, avatar_url:"" }]);

  alert("Signup successful, please login");
}

/* LOGIN */
async function login(){
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  if(!email || !password){ alert("Enter email and password"); return; }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if(error){ alert("Login failed: "+error.message); return; }

  currentUser = data.user.id;

  // fetch balance
  const { data: profile } = await supabase.from('users').select('*').eq('id', currentUser).single();
  balance = profile.balance || 0;

  document.getElementById("authPage").style.display="none";
  document.getElementById("dashboard").style.display="block";
  document.getElementById("balance").innerText = balance;
}

/* LOGOUT */
async function logout(){
  await supabase.auth.signOut();
  location.reload();
}

/* DEPOSIT */
async function deposit(amount){
  balance += amount;
  document.getElementById("balance").innerText = balance;
  await supabase.from('users').update({ balance }).eq('id', currentUser);
  alert("Deposit added (demo)");
}

/* WITHDRAW */
function openWithdraw(){
  document.getElementById("note").innerText="";
  document.getElementById("withdrawModal").style.display="flex";
}
function closeWithdraw(){ document.getElementById("withdrawModal").style.display="none"; }

async function submitWithdraw(){
  let amt = Number(document.getElementById("withdrawAmount").value);
  if(amt < 800){ document.getElementById("note").innerText="Minimum withdraw is 800 PKR"; return; }
  if(amt > balance){ document.getElementById("note").innerText="Insufficient balance"; return; }

  balance -= amt;
  document.getElementById("balance").innerText = balance;
  closeWithdraw();
  await supabase.from('users').update({ balance }).eq('id', currentUser);
  alert("Withdraw request submitted (demo)");
}
