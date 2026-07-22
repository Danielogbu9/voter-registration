const STATE_LGA_API = "https://nga-states-lga.onrender.com";

const stateSelect = document.getElementById("state");
const lgaSelect = document.getElementById("lga");
const puSelect = document.getElementById("pollingUnit");
const formMsg = document.getElementById("formMsg");
const submitBtn = document.getElementById("submitBtn");
const voterForm = document.getElementById("voterForm");
const successState = document.getElementById("successState");
const regTitle = document.getElementById("regTitle");

function resetSelect(select, placeholder, disabled){
  select.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = "";
  opt.textContent = placeholder;
  opt.selected = true;
  select.appendChild(opt);
  select.disabled = disabled;
}

function fillSelect(select, items){
  items.forEach(item => {
    const opt = document.createElement("option");
    opt.value = item;
    opt.textContent = item;
    select.appendChild(opt);
  });
}

// --- Load all states on page load ---
async function loadStates(){
  resetSelect(stateSelect, "Loading states...", true);
  try{
    const res = await fetch(`${STATE_LGA_API}/fetch`);
    if(!res.ok) throw new Error("Bad response");
    const states = await res.json();
    resetSelect(stateSelect, "Select State", false);
    fillSelect(stateSelect, states);
  }catch(err){
    resetSelect(stateSelect, "Could not load states", true);
    formMsg.innerHTML = `<span class="text-danger">Could not reach the states/LGA API. Check your connection and refresh.</span>`;
  }
}

// --- Load LGAs whenever a state is chosen ---
stateSelect.addEventListener("change", async () => {
  resetSelect(lgaSelect, "Loading LGAs...", true);
  resetSelect(puSelect, "Select LGA First", true);

  const state = stateSelect.value;
  if(!state){
    resetSelect(lgaSelect, "Select State First", true);
    return;
  }

  try{
    const res = await fetch(`${STATE_LGA_API}/?state=${encodeURIComponent(state)}`);
    if(!res.ok) throw new Error("Bad response");
    const lgas = await res.json();
    resetSelect(lgaSelect, "Select LGA", false);
    fillSelect(lgaSelect, lgas);
  }catch(err){
    resetSelect(lgaSelect, "Could not load LGAs", true);
  }
});

function loadPollingUnits(lga){
  const units = [];
  for(let i = 1; i <= 8; i++){
    units.push(`${lga} Ward ${Math.ceil(i/2)} - PU ${String(i).padStart(3,"0")}`);
  }
  return units;
}

lgaSelect.addEventListener("change", () => {
  const lga = lgaSelect.value;
  if(!lga){
    resetSelect(puSelect, "Select LGA First", true);
    return;
  }
  const units = loadPollingUnits(lga);
  resetSelect(puSelect, "Select Polling Unit", false);
  fillSelect(puSelect, units);
});

voterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const required = [
    ["firstName","First Name"],
    ["lastName","Last Name"],
    ["state","State of Origin"],
    ["lga","LGA"],
    ["pollingUnit","Polling Unit"]
  ];
  const missing = required.filter(([id]) => !document.getElementById(id).value.trim());
  if(missing.length){
    formMsg.innerHTML = `<span class="text-danger">Please fill in: ${missing.map(m=>m[1]).join(", ")}.</span>`;
    return;
  }

  formMsg.innerHTML = "";
  voterForm.classList.add("d-none");
  regTitle.classList.add("d-none");
  successState.classList.remove("d-none");
});

loadStates();
