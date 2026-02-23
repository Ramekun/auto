// script.js

let items = JSON.parse(localStorage.getItem("items")) || [];
let editingIndex = null;

// --- DOM ---
const purchaseDate = document.getElementById("purchaseDate");
const titleInput = document.getElementById("title");
const genreSelect = document.getElementById("genre");
const costInput = document.getElementById("cost");
const saleInput = document.getElementById("sale");
const shippingInput = document.getElementById("shipping");
const feeCheck = document.getElementById("feeCheck");
const addBtn = document.getElementById("addItem");

const pendingList = document.querySelector("#pendingList tbody");
const confirmedList = document.querySelector("#confirmedList tbody");

const filterGenre = document.getElementById("filterGenre");
const filterGenreConfirmed = document.getElementById("filterGenreConfirmed");
const filterGenreSummary = document.getElementById("filterGenreSummary");
const totalSummary = document.getElementById("totalSummary");

const tabBtns = document.querySelectorAll(".tabBtn");
const tabContents = document.querySelectorAll(".tabContent");

// --- タブ切替 ---
tabBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    tabBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.dataset.tab;
    tabContents.forEach(c => c.classList.remove("active"));
    document.getElementById(target).classList.add("active");
  });
});

// --- 初期日付 ---
purchaseDate.valueAsDate = new Date();

// --- 保存 ---
function saveItems() {
  localStorage.setItem("items", JSON.stringify(items));
}

// --- 利益計算 ---
function calculateProfit(item) {
  const fee = item.fee ? item.sale * 0.1 : 0;
  return item.sale - fee - item.cost - item.shipping;
}

// --- フォームクリア ---
function clearForm() {
  editingIndex = null;
  titleInput.value = "";
  costInput.value = "";
  saleInput.value = "";
  shippingInput.value = "";
  feeCheck.checked = false;
  genreSelect.value = "カード類";
  purchaseDate.valueAsDate = new Date();
  addBtn.textContent = "追加 / 更新";
}

// --- 行追加 ---
function renderLists() {
  pendingList.innerHTML = "";
  confirmedList.innerHTML = "";

  const pendingFilter = filterGenre.value;
  const confirmedFilter = filterGenreConfirmed.value;

  items.forEach((item, index) => {
    const profit = calculateProfit(item);
    const feeAmount = item.fee ? (item.sale * 0.1) : 0;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.date}</td>
      <td>${item.title}</td>
      <td>${item.genre}</td>
      <td>${item.cost.toLocaleString()}</td>
      <td>${item.sale.toLocaleString()}</td>
      <td>${feeAmount.toLocaleString()}</td>
      <td>${item.shipping.toLocaleString()}</td>
      <td>${profit.toLocaleString()}</td>
      <td><button data-index="${index}">削除</button></td>
    `;
    // クリックで編集
    tr.addEventListener("click", (e) => {
      if(e.target.tagName === "BUTTON") return;
      editingIndex = index;
      const it = items[index];
      purchaseDate.value = it.date;
      titleInput.value = it.title;
      genreSelect.value = it.genre;
      costInput.value = it.cost;
      saleInput.value = it.sale;
      shippingInput.value = it.shipping;
      feeCheck.checked = it.fee;
      addBtn.textContent = "更新";
    });

    // 削除
    tr.querySelector("button").addEventListener("click", (e) => {
      e.stopPropagation();
      items.splice(index,1);
      saveItems();
      renderLists();
      updateSummary();
    });

    if(item.sale > 0) {
      if(confirmedFilter === "all" || confirmedFilter === item.genre){
        confirmedList.appendChild(tr);
      }
    } else {
      if(pendingFilter === "all" || pendingFilter === item.genre){
        pendingList.appendChild(tr);
      }
    }
  });
  updateSummary();
}

// --- 合計更新 ---
function updateSummary(){
  const filter = filterGenreSummary.value;
  let totalCost = 0;
  let totalProfit = 0;

  items.forEach(item => {
    if(item.sale>0 && (filter==="all" || filter===item.genre)){
      totalCost += item.cost;
      totalProfit += calculateProfit(item);
    }
  });

  totalSummary.textContent = `ジャンル: ${filter} / 仕入れ合計: ${totalCost.toLocaleString()}円 / 利益合計: ${totalProfit.toLocaleString()}円`;
}

// --- 追加 / 更新 ---
addBtn.addEventListener("click", () => {
  const item = {
    date: purchaseDate.value,
    title: titleInput.value,
    genre: genreSelect.value,
    cost: Number(costInput.value || 0),
    sale: Number(saleInput.value || 0),
    shipping: Number(shippingInput.value || 0),
    fee: feeCheck.checked
  };

  if(editingIndex !== null){
    items[editingIndex] = item;
  } else {
    items.push(item);
  }

  saveItems();
  renderLists();
  clearForm();
});

// --- フィルター ---
filterGenre.addEventListener("change", renderLists);
filterGenreConfirmed.addEventListener("change", renderLists);
filterGenreSummary.addEventListener("change", updateSummary);

// --- 初期レンダリング ---
renderLists();