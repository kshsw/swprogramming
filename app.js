/**
 * Dream Scholar - Application Logic
 */

// Application State
const state = {
  profile: {
    grade: "",
    gpa: "",
    income: "",
    region: ""
  },
  favorites: [],        // Array of scholarship IDs
  checklist: {}         // Format: { [scholarshipId]: { [documentName]: boolean } }
};

// DOM Elements
const elements = {
  profileForm: document.getElementById("profile-form"),
  gradeInput: document.getElementById("profile-grade"),
  gpaInput: document.getElementById("profile-gpa"),
  incomeInput: document.getElementById("profile-income"),
  incomeHelper: document.getElementById("income-helper"),
  regionInput: document.getElementById("profile-region"),
  
  btnTabRec: document.getElementById("btn-tab-rec"),
  btnTabFav: document.getElementById("btn-tab-fav"),
  panelRec: document.getElementById("panel-rec"),
  panelFav: document.getElementById("panel-fav"),
  
  recList: document.getElementById("rec-list"),
  favList: document.getElementById("fav-list"),
  
  // Modal Elements
  detailModal: document.getElementById("detail-modal"),
  modalCloseBtn: document.getElementById("modal-close-btn"),
  modalName: document.getElementById("modal-name"),
  modalProvider: document.getElementById("modal-provider"),
  modalConditions: document.getElementById("modal-conditions"),
  modalMethod: document.getElementById("modal-method"),
  modalChecklist: document.getElementById("modal-checklist"),
  modalCautions: document.getElementById("modal-cautions")
};

// Income Helper Descriptions mapping
const INCOME_DESCRIPTIONS = {
  "0": "기초생활수급자 및 차상위계층에 해당합니다. 패키지형 무상 장학금 우선 지원 대상입니다.",
  "1": "학자금 지원구간 1구간에 해당합니다. 연간 최대 수준의 국가장학금 수혜가 가능합니다.",
  "2": "학자금 지원구간 2구간에 해당합니다. 연간 최대 수준의 국가장학금 수혜가 가능합니다.",
  "3": "학자금 지원구간 3구간에 해당합니다. 연간 최대 수준의 국가장학금 수혜가 가능합니다.",
  "4": "학자금 지원구간 4구간에 해당합니다. 중산층 가구의 비례 지원을 받을 수 있습니다.",
  "5": "학자금 지원구간 5구간에 해당합니다. 중산층 가구의 비례 지원을 받을 수 있습니다.",
  "6": "학자금 지원구간 6구간에 해당합니다. 중산층 가구의 비례 지원을 받을 수 있습니다.",
  "7": "학자금 지원구간 7구간에 해당합니다. 중산층 가구의 비례 지원을 받을 수 있습니다.",
  "8": "학자금 지원구간 8구간에 해당합니다. 국가장학금 I유형 지원의 마지노선 구간입니다.",
  "9": "학자금 지원구간 9구간에 해당합니다. 국가장학금 II유형 및 다자녀 대학생 위주 지원 구간입니다.",
  "10": "학자금 지원구간 10구간(고소득층)에 해당합니다. 우수성적 장학금 및 일부 특별 근로 위주로 지원 가능합니다."
};

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  loadFromLocalStorage();
  setupEventListeners();
  updateIncomeHelper();
  
  // If we have loaded profile data, auto-calculate recommendations
  if (isProfileComplete()) {
    renderAll();
  }
});

// Load State from LocalStorage
function loadFromLocalStorage() {
  const savedProfile = localStorage.getItem("dream_scholar_profile");
  if (savedProfile) {
    state.profile = JSON.parse(savedProfile);
    // Populate form fields
    elements.gradeInput.value = state.profile.grade;
    elements.gpaInput.value = state.profile.gpa;
    elements.incomeInput.value = state.profile.income;
    elements.regionInput.value = state.profile.region;
  }
  
  const savedFavorites = localStorage.getItem("dream_scholar_favorites");
  if (savedFavorites) {
    state.favorites = JSON.parse(savedFavorites);
  }
  
  const savedChecklist = localStorage.getItem("dream_scholar_checklist");
  if (savedChecklist) {
    state.checklist = JSON.parse(savedChecklist);
  }
}

// Save Profile State to LocalStorage
function saveProfileToLocalStorage() {
  localStorage.setItem("dream_scholar_profile", JSON.stringify(state.profile));
}

// Save Favorites State to LocalStorage
function saveFavoritesToLocalStorage() {
  localStorage.setItem("dream_scholar_favorites", JSON.stringify(state.favorites));
}

// Save Checklist State to LocalStorage
function saveChecklistToLocalStorage() {
  localStorage.setItem("dream_scholar_checklist", JSON.stringify(state.checklist));
}

// Set up UI Event Listeners
function setupEventListeners() {
  // Profile Form Inputs
  const inputs = [elements.gradeInput, elements.gpaInput, elements.incomeInput, elements.regionInput];
  inputs.forEach(input => {
    input.addEventListener("change", () => {
      updateProfileFromForm();
      updateIncomeHelper();
      if (isProfileComplete()) {
        renderAll();
      } else {
        renderEmptyStates();
      }
    });
  });
  
  // Form input validation for GPA
  elements.gpaInput.addEventListener("input", (e) => {
    let val = parseFloat(e.target.value);
    if (val > 4.5) e.target.value = 4.5;
    if (val < 0) e.target.value = 0;
  });

  // Tab Switch Event Listeners
  elements.btnTabRec.addEventListener("click", () => switchTab("rec"));
  elements.btnTabFav.addEventListener("click", () => switchTab("fav"));

  // Modal Close Events
  elements.modalCloseBtn.addEventListener("click", closeModal);
  elements.detailModal.addEventListener("click", (e) => {
    if (e.target === elements.detailModal) {
      closeModal();
    }
  });

  // Handle escape key to close modal
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && elements.detailModal.classList.contains("active")) {
      closeModal();
    }
  });
}

// Update Income Helper Text
function updateIncomeHelper() {
  const selectedIncome = elements.incomeInput.value;
  if (selectedIncome && INCOME_DESCRIPTIONS[selectedIncome]) {
    elements.incomeHelper.textContent = INCOME_DESCRIPTIONS[selectedIncome];
    elements.incomeHelper.style.display = "block";
  } else {
    elements.incomeHelper.textContent = "소득구간을 선택하면 해당 구간에 맞는 지원 가능 여부가 판별됩니다.";
  }
}

// Read Form values and update State
function updateProfileFromForm() {
  state.profile.grade = parseInt(elements.gradeInput.value) || "";
  state.profile.gpa = parseFloat(elements.gpaInput.value) || 0.0;
  state.profile.income = parseInt(elements.incomeInput.value) === 0 ? 0 : (parseInt(elements.incomeInput.value) || "");
  state.profile.region = elements.regionInput.value || "";
  
  saveProfileToLocalStorage();
}

// Check if all profile fields are filled out
function isProfileComplete() {
  return (
    state.profile.grade !== "" &&
    state.profile.gpa !== "" && !isNaN(state.profile.gpa) &&
    state.profile.income !== "" &&
    state.profile.region !== ""
  );
}

// Toggle Tabs (Recommendations vs Favorites)
function switchTab(tabName) {
  if (tabName === "rec") {
    elements.btnTabRec.classList.add("active");
    elements.btnTabFav.classList.remove("active");
    elements.btnTabRec.setAttribute("aria-selected", "true");
    elements.btnTabFav.setAttribute("aria-selected", "false");
    
    elements.panelRec.classList.add("active");
    elements.panelFav.classList.remove("active");
  } else {
    elements.btnTabRec.classList.remove("active");
    elements.btnTabFav.classList.add("active");
    elements.btnTabRec.setAttribute("aria-selected", "false");
    elements.btnTabFav.setAttribute("aria-selected", "true");
    
    elements.panelRec.classList.remove("active");
    elements.panelFav.classList.add("active");
    
    // Always refresh favorites rendering to get latest checklist progress
    renderFavorites();
  }
}

// Render empty states when inputs are incomplete
function renderEmptyStates() {
  elements.recList.innerHTML = `
    <div class="empty-state">
      <i>💡</i>
      <p>왼쪽 조건 입력란에 정보를 채우시면 맞춤형 장학금 추천 목록이 여기에 나타납니다.</p>
    </div>
  `;
  renderFavorites();
}

// Calculate Matching Score based on Weight algorithm
function calculateMatchingScore(scholarship) {
  const { grade, gpa, income, region } = state.profile;
  
  // 1. FILTER STAGE (Pass/Fail)
  // A. Grade filtering
  if (!scholarship.minGrade.includes(grade)) {
    return { isEligible: false, score: 0 };
  }
  
  // B. Region filtering
  const matchesRegion = scholarship.targetRegions.includes("전국") || scholarship.targetRegions.includes(region);
  if (!matchesRegion) {
    return { isEligible: false, score: 0 };
  }
  
  // C. Income filtering (must be less than or equal to maxIncome limit)
  if (income > scholarship.maxIncome) {
    return { isEligible: false, score: 0 };
  }
  
  // D. GPA filtering (must be greater than or equal to minGPA limit)
  if (gpa < scholarship.minGPA) {
    return { isEligible: false, score: 0 };
  }

  // 2. SCORING STAGE (100 Points Total)
  // A. Income Score (Max 50 points) - Lower income receives higher score
  let incomeScore = 0;
  if (scholarship.maxIncome > 0) {
    incomeScore = (1 - (income / scholarship.maxIncome)) * 50;
  } else {
    // If maxIncome is 0, user must be 0 to pass filter.
    incomeScore = 50;
  }
  // Clamp between 0 and 50
  incomeScore = Math.max(0, Math.min(50, incomeScore));

  // B. GPA Score (Max 50 points) - Higher GPA receives higher score
  let gpaScore = 0;
  const gpaRange = 4.5 - scholarship.minGPA;
  if (gpaRange > 0) {
    gpaScore = ((gpa - scholarship.minGPA) / gpaRange) * 50;
  } else {
    // Cut-off is exactly 4.5
    gpaScore = 50;
  }
  // Clamp between 0 and 50
  gpaScore = Math.max(0, Math.min(50, gpaScore));

  // C. Combined Score
  const totalScore = Math.round((incomeScore + gpaScore) * 10) / 10; // Round to 1 decimal place

  return {
    isEligible: true,
    score: totalScore
  };
}

// Master Render trigger
function renderAll() {
  renderRecommendations();
  renderFavorites();
}

// Render Tab 1: Recommendations
function renderRecommendations() {
  const matches = [];
  
  SCHOLARSHIPS.forEach(sch => {
    const result = calculateMatchingScore(sch);
    if (result.isEligible) {
      matches.push({
        data: sch,
        score: result.score
      });
    }
  });
  
  // Sort by matching score descending
  matches.sort((a, b) => b.score - a.score);
  
  if (matches.length === 0) {
    elements.recList.innerHTML = `
      <div class="empty-state">
        <i>😔</i>
        <p>조건에 부합하는 장학금이 없습니다. 성적이나 소득 구간 정보를 확인해 보세요.</p>
      </div>
    `;
    return;
  }
  
  elements.recList.innerHTML = "";
  
  matches.forEach(item => {
    const sch = item.data;
    const isFav = state.favorites.includes(sch.id);
    const scoreColorClass = item.score >= 80 ? "score-high" : (item.score >= 50 ? "score-med" : "score-low");
    
    // Create card element
    const card = document.createElement("div");
    card.className = "scholarship-card";
    
    card.innerHTML = `
      <div>
        <div class="card-header">
          <div class="card-meta">
            <span class="badge-category">${sch.category}</span>
            <span class="provider-name">${sch.provider}</span>
          </div>
          <button class="btn-favorite ${isFav ? 'active' : ''}" 
                  onclick="toggleFavorite('${sch.id}')" 
                  aria-label="즐겨찾기 추가">
            ${isFav ? '★' : '☆'}
          </button>
        </div>
        
        <h3 class="scholarship-name">${sch.name}</h3>
        
        <div class="card-score-container">
          <span class="score-label">추천 매칭 점수:</span>
          <span class="score-badge ${scoreColorClass}">${item.score}점</span>
        </div>
        
        <div class="card-criteria-summary">
          <span class="crit-tag">성적 4.5 만점 중 ${sch.minGPA} 이상</span>
          <span class="crit-tag">소득 지원구간 ${sch.maxIncome}구간 이하</span>
          <span class="crit-tag">지역: ${sch.targetRegions.join(', ')}</span>
        </div>
      </div>
      
      <button class="btn-detail" onclick="openDetailModal('${sch.id}')">상세 조건 및 서류 확인</button>
    `;
    
    elements.recList.appendChild(card);
  });
}

// Render Tab 2: Favorites Dashboard
function renderFavorites() {
  const favScholarships = SCHOLARSHIPS.filter(sch => state.favorites.includes(sch.id));
  
  if (favScholarships.length === 0) {
    elements.favList.innerHTML = `
      <div class="empty-state">
        <i>⭐</i>
        <p>아직 관심 장학금으로 추가된 항목이 없습니다. 추천 카드에서 별(★)을 눌러 등록해보세요.</p>
      </div>
    `;
    return;
  }
  
  elements.favList.innerHTML = "";
  
  favScholarships.forEach(sch => {
    // Calculate checklist completion progress
    const requiredDocs = sch.details.documents;
    const userDocStates = state.checklist[sch.id] || {};
    const checkedCount = requiredDocs.filter(doc => userDocStates[doc] === true).length;
    const totalCount = requiredDocs.length;
    const progressPercent = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
    
    const card = document.createElement("div");
    card.className = "scholarship-card";
    
    card.innerHTML = `
      <div>
        <div class="card-header">
          <div class="card-meta">
            <span class="badge-category">${sch.category}</span>
            <span class="provider-name">${sch.provider}</span>
          </div>
          <button class="btn-favorite active" 
                  onclick="toggleFavorite('${sch.id}')" 
                  aria-label="즐겨찾기 제거">
            ★
          </button>
        </div>
        
        <h3 class="scholarship-name">${sch.name}</h3>
        
        <!-- Checklist Progress Bar -->
        <div class="fav-progress-bar">
          <div class="progress-info">
            <span>제출 서류 준비 상태</span>
            <strong>${checkedCount}/${totalCount} (${progressPercent}%)</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${progressPercent}%"></div>
          </div>
        </div>
      </div>
      
      <button class="btn-detail" onclick="openDetailModal('${sch.id}')">서류 체크리스트 관리</button>
    `;
    
    elements.favList.appendChild(card);
  });
}

// Toggle Favorite state
window.toggleFavorite = function(id) {
  const index = state.favorites.indexOf(id);
  if (index === -1) {
    state.favorites.push(id);
  } else {
    state.favorites.splice(index, 1);
  }
  saveFavoritesToLocalStorage();
  renderAll();
};

// Open Scholarship Details Modal
window.openDetailModal = function(id) {
  const sch = SCHOLARSHIPS.find(item => item.id === id);
  if (!sch) return;
  
  elements.modalName.textContent = sch.name;
  elements.modalProvider.textContent = sch.provider;
  elements.modalConditions.textContent = sch.details.conditions;
  elements.modalMethod.textContent = sch.details.method;
  elements.modalCautions.textContent = sch.details.cautions;
  
  // Render Checklist
  renderModalChecklist(sch);
  
  // Activate Backdrop
  elements.detailModal.classList.add("active");
  elements.detailModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden"; // Prevent background body scroll
};

// Close Modal
function closeModal() {
  elements.detailModal.classList.remove("active");
  elements.detailModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = ""; // Re-enable background scrolling
  
  // Re-render because document checklist status might have changed
  renderAll();
}

// Render interactive document checklist inside the modal
function renderModalChecklist(scholarship) {
  const container = elements.modalChecklist;
  container.innerHTML = "";
  
  const docs = scholarship.details.documents;
  const savedDocStates = state.checklist[scholarship.id] || {};
  
  docs.forEach((doc, index) => {
    const isChecked = savedDocStates[doc] === true;
    
    const item = document.createElement("label");
    item.className = `checklist-item ${isChecked ? 'checked' : ''}`;
    
    item.innerHTML = `
      <input type="checkbox" ${isChecked ? 'checked' : ''} 
             onclick="toggleChecklistItem('${scholarship.id}', '${doc}', this)">
      <span>${doc}</span>
    `;
    
    container.appendChild(item);
  });
}

// Toggle checklist item prepared state
window.toggleChecklistItem = function(scholarshipId, docName, checkboxEl) {
  if (!state.checklist[scholarshipId]) {
    state.checklist[scholarshipId] = {};
  }
  
  const isChecked = checkboxEl.checked;
  state.checklist[scholarshipId][docName] = isChecked;
  
  // Toggle visual class on the parent label
  const parentLabel = checkboxEl.closest(".checklist-item");
  if (isChecked) {
    parentLabel.classList.add("checked");
  } else {
    parentLabel.classList.remove("checked");
  }
  
  saveChecklistToLocalStorage();
};
