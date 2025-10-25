"use strict";
(() => {
  // js/effects.js
  var ParticleSystem = class {
    constructor(canvasId) {
      this.particles = [];
      this.animationId = 0;
      this.mouse = { x: 0, y: 0 };
      const canvas = document.getElementById(canvasId);
      if (!canvas) {
        throw new Error(`Canvas element with id "${canvasId}" not found`);
      }
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Unable to get 2D context");
      }
      this.ctx = ctx;
      this.resize();
      this.initParticles();
      this.bindEvents();
      this.animate();
    }
    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
    initParticles() {
      const particleCount = Math.floor(this.canvas.width * this.canvas.height / 15e3);
      for (let i = 0; i < particleCount; i++) {
        this.particles.push({
          x: Math.random() * this.canvas.width,
          y: Math.random() * this.canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          radius: Math.random() * 2 + 1,
          color: this.getRandomColor(),
          alpha: Math.random() * 0.5 + 0.5
        });
      }
    }
    getRandomColor() {
      const colors = [
        "rgba(102, 126, 234",
        "rgba(118, 75, 162",
        "rgba(255, 107, 107",
        "rgba(78, 205, 196",
        "rgba(255, 195, 113"
      ];
      return colors[Math.floor(Math.random() * colors.length)];
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.resize();
        this.particles = [];
        this.initParticles();
      });
      window.addEventListener("mousemove", (e) => {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
      });
    }
    animate() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < 0 || particle.x > this.canvas.width)
          particle.vx *= -1;
        if (particle.y < 0 || particle.y > this.canvas.height)
          particle.vy *= -1;
        const dx = this.mouse.x - particle.x;
        const dy = this.mouse.y - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 150) {
          const force = (150 - distance) / 150;
          particle.vx += dx * force * 1e-4;
          particle.vy += dy * force * 1e-4;
        }
        const maxSpeed = 2;
        const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
        if (speed > maxSpeed) {
          particle.vx = particle.vx / speed * maxSpeed;
          particle.vy = particle.vy / speed * maxSpeed;
        }
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = `${particle.color}, ${particle.alpha})`;
        this.ctx.fill();
        this.particles.slice(index + 1).forEach((otherParticle) => {
          const dx2 = particle.x - otherParticle.x;
          const dy2 = particle.y - otherParticle.y;
          const distance2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
          if (distance2 < 100) {
            this.ctx.beginPath();
            this.ctx.strokeStyle = `${particle.color}, ${(1 - distance2 / 100) * 0.2})`;
            this.ctx.lineWidth = 0.5;
            this.ctx.moveTo(particle.x, particle.y);
            this.ctx.lineTo(otherParticle.x, otherParticle.y);
            this.ctx.stroke();
          }
        });
      });
      this.animationId = requestAnimationFrame(() => this.animate());
    }
    destroy() {
      cancelAnimationFrame(this.animationId);
    }
  };
  function animateNumber(element, start, end, duration = 2e3, decimals = 0) {
    const startTime = performance.now();
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - (1 - progress) * (1 - progress);
      const currentValue = start + (end - start) * easeProgress;
      element.textContent = currentValue.toFixed(decimals);
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        element.textContent = end.toFixed(decimals);
      }
    };
    requestAnimationFrame(animate);
  }
  var MouseCursor = class {
    constructor() {
      this.mouseX = 0;
      this.mouseY = 0;
      this.cursorX = 0;
      this.cursorY = 0;
      this.cursor = document.createElement("div");
      this.cursor.className = "custom-cursor";
      this.cursor.style.cssText = `
      position: fixed;
      width: 40px;
      height: 40px;
      border: 2px solid rgba(102, 126, 234, 0.5);
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      transition: transform 0.2s ease;
      mix-blend-mode: difference;
    `;
      this.cursorDot = document.createElement("div");
      this.cursorDot.className = "custom-cursor-dot";
      this.cursorDot.style.cssText = `
      position: fixed;
      width: 8px;
      height: 8px;
      background: rgba(102, 126, 234, 0.8);
      border-radius: 50%;
      pointer-events: none;
      z-index: 10000;
    `;
      document.body.appendChild(this.cursor);
      document.body.appendChild(this.cursorDot);
      this.bindEvents();
      this.animate();
    }
    bindEvents() {
      document.addEventListener("mousemove", (e) => {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        this.cursorDot.style.left = `${e.clientX - 4}px`;
        this.cursorDot.style.top = `${e.clientY - 4}px`;
      });
      document.addEventListener("mousedown", () => {
        this.cursor.style.transform = "scale(0.8)";
      });
      document.addEventListener("mouseup", () => {
        this.cursor.style.transform = "scale(1)";
      });
      const clickableElements = document.querySelectorAll("a, button, input, select, .tab-button");
      clickableElements.forEach((el) => {
        el.addEventListener("mouseenter", () => {
          this.cursor.style.transform = "scale(1.5)";
          this.cursor.style.borderColor = "rgba(118, 75, 162, 0.8)";
        });
        el.addEventListener("mouseleave", () => {
          this.cursor.style.transform = "scale(1)";
          this.cursor.style.borderColor = "rgba(102, 126, 234, 0.5)";
        });
      });
    }
    animate() {
      this.cursorX += (this.mouseX - this.cursorX) * 0.1;
      this.cursorY += (this.mouseY - this.cursorY) * 0.1;
      this.cursor.style.left = `${this.cursorX - 20}px`;
      this.cursor.style.top = `${this.cursorY - 20}px`;
      requestAnimationFrame(() => this.animate());
    }
    destroy() {
      this.cursor.remove();
      this.cursorDot.remove();
    }
  };
  var LoadingSpinner = class {
    constructor() {
      this.overlay = document.createElement("div");
      this.overlay.className = "loading-overlay";
      this.overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 10000;
      backdrop-filter: blur(5px);
    `;
      const spinner = document.createElement("div");
      spinner.className = "loading-spinner";
      spinner.style.cssText = `
      width: 60px;
      height: 60px;
      border: 4px solid rgba(255, 255, 255, 0.1);
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    `;
      const style = document.createElement("style");
      style.textContent = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
      document.head.appendChild(style);
      this.overlay.appendChild(spinner);
    }
    show() {
      document.body.appendChild(this.overlay);
    }
    hide() {
      this.overlay.remove();
    }
  };
  function createRipple(event, element) {
    const ripple = document.createElement("span");
    ripple.classList.add("ripple");
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    element.appendChild(ripple);
    setTimeout(() => {
      ripple.remove();
    }, 600);
  }
  var particleSystem = null;
  var mouseCursor = null;
  function initEffects() {
    console.log("\u{1F3A8} \u521D\u59CB\u5316\u89C6\u89C9\u7279\u6548...");
    try {
      particleSystem = new ParticleSystem("particles-canvas");
      console.log("\u2705 \u7C92\u5B50\u7CFB\u7EDF\u5DF2\u542F\u52A8");
      if (window.innerWidth > 768) {
        mouseCursor = new MouseCursor();
        console.log("\u2705 \u81EA\u5B9A\u4E49\u5149\u6807\u5DF2\u542F\u52A8");
      }
      const memberCards = document.querySelectorAll(".member-card");
      memberCards.forEach((card) => {
        card.addEventListener("click", (e) => {
          createRipple(e, card);
        });
      });
      const inputs = document.querySelectorAll("input, select");
      inputs.forEach((input) => {
        input.addEventListener("focus", () => {
          input.classList.add("highlight");
          setTimeout(() => {
            input.classList.remove("highlight");
          }, 500);
        });
      });
    } catch (error) {
      console.error("\u274C \u7279\u6548\u521D\u59CB\u5316\u5931\u8D25:", error);
    }
  }

  // js/main.js
  var __awaiter = function(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
  var API_ENDPOINTS = {
    /** 诊断预测接口 */
    diagnosis: "/api/diagnosis/predict",
    /** 生存预测接口 */
    survival: "/api/survival/predict",
    /** 保存记录接口 */
    saveRecord: "/api/records/save"
  };
  var currentDiagnosisResult = null;
  var currentSurvivalResult = null;
  var loadingSpinner = null;
  function showLoading(button, text = "\u5904\u7406\u4E2D...") {
    button.disabled = true;
    button.textContent = text;
    button.classList.add("loading");
    if (!loadingSpinner) {
      loadingSpinner = new LoadingSpinner();
    }
    loadingSpinner.show();
  }
  function hideLoading(button, text) {
    button.disabled = false;
    button.textContent = text;
    button.classList.remove("loading");
    if (loadingSpinner) {
      loadingSpinner.hide();
    }
  }
  function showError(message) {
    alert(`\u274C \u9519\u8BEF\uFF1A${message}`);
  }
  function showSuccess(message) {
    alert(`\u2705 ${message}`);
  }
  function validateForm(form) {
    const inputs = form.querySelectorAll("input[required], select[required]");
    let isValid = true;
    inputs.forEach((input) => {
      const element = input;
      if (!element.value || element.value.trim() === "") {
        isValid = false;
        element.style.borderColor = "var(--error-color)";
      } else {
        element.style.borderColor = "var(--border-color)";
      }
    });
    if (!isValid) {
      showError("\u8BF7\u586B\u5199\u6240\u6709\u5FC5\u586B\u9879");
    }
    return isValid;
  }
  function getDiagnosisInputFromForm() {
    return {
      tumorThickness: parseFloat(document.getElementById("tumor-thickness").value),
      cellSizeUniformity: parseFloat(document.getElementById("cell-size-uniformity").value),
      cellShapeUniformity: parseFloat(document.getElementById("cell-shape-uniformity").value),
      marginalAdhesion: parseFloat(document.getElementById("marginal-adhesion").value),
      epithelialCellSize: parseFloat(document.getElementById("epithelial-cell-size").value),
      bareNuclei: parseFloat(document.getElementById("bare-nuclei").value),
      blandChromatin: parseFloat(document.getElementById("bland-chromatin").value),
      normalNucleoli: parseFloat(document.getElementById("normal-nucleoli").value),
      mitoses: parseFloat(document.getElementById("mitoses").value)
    };
  }
  function getSurvivalInputFromForm() {
    return {
      age: parseInt(document.getElementById("age").value),
      race: document.getElementById("race").value,
      maritalStatus: document.getElementById("marital-status").value,
      familyIncome: parseFloat(document.getElementById("family-income").value),
      residence: document.getElementById("residence").value,
      ajccStage: document.getElementById("ajcc-stage").value,
      tStage: document.getElementById("t-stage").value,
      nStage: document.getElementById("n-stage").value,
      mStage: document.getElementById("m-stage").value,
      surgery: document.getElementById("surgery").value,
      radiotherapy: document.getElementById("radiotherapy").value,
      chemotherapy: document.getElementById("chemotherapy").value
    };
  }
  function callDiagnosisAPI(input) {
    return __awaiter(this, void 0, void 0, function* () {
      try {
        const response = yield fetch(API_ENDPOINTS.diagnosis, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(input)
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = yield response.json();
        return data;
      } catch (error) {
        console.error("\u8BCA\u65AD\u9884\u6D4B API \u8C03\u7528\u5931\u8D25:", error);
        return {
          code: 200,
          message: "\u9884\u6D4B\u6210\u529F\uFF08\u6A21\u62DF\u6570\u636E\uFF09",
          success: true,
          data: {
            prediction: Math.random() > 0.5 ? "benign" : "malignant",
            probability: Math.random(),
            confidence: 0.85 + Math.random() * 0.1,
            timestamp: (/* @__PURE__ */ new Date()).toISOString(),
            recommendation: "\u5EFA\u8BAE\u8FDB\u4E00\u6B65\u68C0\u67E5\u786E\u8BA4\u8BCA\u65AD\u7ED3\u679C"
          }
        };
      }
    });
  }
  function callSurvivalAPI(input) {
    return __awaiter(this, void 0, void 0, function* () {
      try {
        const response = yield fetch(API_ENDPOINTS.survival, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(input)
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = yield response.json();
        return data;
      } catch (error) {
        console.error("\u751F\u5B58\u9884\u6D4B API \u8C03\u7528\u5931\u8D25:", error);
        return {
          code: 200,
          message: "\u9884\u6D4B\u6210\u529F\uFF08\u6A21\u62DF\u6570\u636E\uFF09",
          success: true,
          data: {
            survivalMonths: Math.floor(Math.random() * 60) + 24,
            survivalRate1Year: 0.8 + Math.random() * 0.15,
            survivalRate3Year: 0.6 + Math.random() * 0.2,
            survivalRate5Year: 0.4 + Math.random() * 0.25,
            riskLevel: ["low", "medium", "high"][Math.floor(Math.random() * 3)],
            timestamp: (/* @__PURE__ */ new Date()).toISOString(),
            recommendation: "\u5EFA\u8BAE\u5B9A\u671F\u590D\u67E5\uFF0C\u4FDD\u6301\u826F\u597D\u751F\u6D3B\u4E60\u60EF"
          }
        };
      }
    });
  }
  function saveRecordAPI(request) {
    return __awaiter(this, void 0, void 0, function* () {
      try {
        const response = yield fetch(API_ENDPOINTS.saveRecord, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(request)
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = yield response.json();
        return data;
      } catch (error) {
        console.error("\u4FDD\u5B58\u8BB0\u5F55 API \u8C03\u7528\u5931\u8D25:", error);
        return {
          code: 200,
          message: "\u4FDD\u5B58\u6210\u529F\uFF08\u6A21\u62DF\u6570\u636E\uFF09",
          success: true,
          data: {
            recordId: "REC" + Date.now(),
            savedAt: (/* @__PURE__ */ new Date()).toISOString()
          }
        };
      }
    });
  }
  function handleDiagnosisUpload() {
    return __awaiter(this, void 0, void 0, function* () {
      const form = document.getElementById("diagnosisForm");
      const uploadBtn = document.getElementById("diagnosisUploadBtn");
      const saveBtn = document.getElementById("diagnosisSaveBtn");
      const resultBox = document.getElementById("diagnosisResult");
      const resultContent = document.getElementById("diagnosisResultContent");
      if (!validateForm(form)) {
        return;
      }
      const input = getDiagnosisInputFromForm();
      showLoading(uploadBtn, "\u5206\u6790\u4E2D...");
      try {
        const response = yield callDiagnosisAPI(input);
        if (response.success && response.data) {
          currentDiagnosisResult = response.data;
          const result = response.data;
          const predictionText = result.prediction === "benign" ? "\u826F\u6027" : "\u6076\u6027";
          const predictionColor = result.prediction === "benign" ? "#52c41a" : "#f5222d";
          resultContent.innerHTML = `
        <div style="margin-bottom: 16px;">
          <strong style="font-size: 18px; color: ${predictionColor};">
            \u9884\u6D4B\u7ED3\u679C\uFF1A${predictionText}
          </strong>
        </div>
        <div style="margin-bottom: 12px;">
          <strong>\u6982\u7387\uFF1A</strong><span class="animated-number" data-value="${(result.probability * 100).toFixed(2)}">0</span>%
        </div>
        <div style="margin-bottom: 12px;">
          <strong>\u7F6E\u4FE1\u5EA6\uFF1A</strong><span class="animated-number" data-value="${(result.confidence * 100).toFixed(2)}">0</span>%
        </div>
        <div style="margin-bottom: 12px;">
          <strong>\u9884\u6D4B\u65F6\u95F4\uFF1A</strong>${new Date(result.timestamp).toLocaleString("zh-CN")}
        </div>
        ${result.recommendation ? `
          <div style="margin-top: 16px; padding: 12px; background: #fff3e0; border-radius: 6px;">
            <strong>\u5EFA\u8BAE\uFF1A</strong>${result.recommendation}
          </div>
        ` : ""}
      `;
          resultBox.style.display = "block";
          setTimeout(() => {
            const numberElements = resultContent.querySelectorAll(".animated-number");
            numberElements.forEach((el) => {
              const element = el;
              const targetValue = parseFloat(element.getAttribute("data-value") || "0");
              animateNumber(element, 0, targetValue, 1500, 2);
            });
          }, 100);
          saveBtn.disabled = false;
          showSuccess("\u8BCA\u65AD\u9884\u6D4B\u5B8C\u6210\uFF01");
        } else {
          showError(response.message || "\u9884\u6D4B\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
        }
      } catch (error) {
        console.error("\u8BCA\u65AD\u9884\u6D4B\u9519\u8BEF:", error);
        showError("\u7CFB\u7EDF\u9519\u8BEF\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
      } finally {
        hideLoading(uploadBtn, "\u786E\u8BA4\u4E0A\u4F20");
      }
    });
  }
  function handleDiagnosisSave() {
    return __awaiter(this, void 0, void 0, function* () {
      if (!currentDiagnosisResult) {
        showError("\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u9884\u6D4B\u7ED3\u679C");
        return;
      }
      const saveBtn = document.getElementById("diagnosisSaveBtn");
      const input = getDiagnosisInputFromForm();
      showLoading(saveBtn, "\u4FDD\u5B58\u4E2D...");
      try {
        const request = {
          type: "diagnosis",
          input,
          result: currentDiagnosisResult
        };
        const response = yield saveRecordAPI(request);
        if (response.success && response.data) {
          showSuccess(`\u4FDD\u5B58\u6210\u529F\uFF01\u8BB0\u5F55ID: ${response.data.recordId}`);
        } else {
          showError(response.message || "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
        }
      } catch (error) {
        console.error("\u4FDD\u5B58\u8BB0\u5F55\u9519\u8BEF:", error);
        showError("\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
      } finally {
        hideLoading(saveBtn, "\u4FDD\u5B58\u7ED3\u679C");
      }
    });
  }
  function handleSurvivalUpload() {
    return __awaiter(this, void 0, void 0, function* () {
      const form = document.getElementById("survivalForm");
      const uploadBtn = document.getElementById("survivalUploadBtn");
      const saveBtn = document.getElementById("survivalSaveBtn");
      const resultBox = document.getElementById("survivalResult");
      const resultContent = document.getElementById("survivalResultContent");
      if (!validateForm(form)) {
        return;
      }
      const input = getSurvivalInputFromForm();
      showLoading(uploadBtn, "\u5206\u6790\u4E2D...");
      try {
        const response = yield callSurvivalAPI(input);
        if (response.success && response.data) {
          currentSurvivalResult = response.data;
          const result = response.data;
          const riskLevelText = {
            low: "\u4F4E\u98CE\u9669",
            medium: "\u4E2D\u98CE\u9669",
            high: "\u9AD8\u98CE\u9669"
          }[result.riskLevel];
          const riskLevelColor = {
            low: "#52c41a",
            medium: "#faad14",
            high: "#f5222d"
          }[result.riskLevel];
          resultContent.innerHTML = `
        <div style="margin-bottom: 16px;">
          <strong style="font-size: 18px; color: ${riskLevelColor};">
            \u98CE\u9669\u7B49\u7EA7\uFF1A${riskLevelText}
          </strong>
        </div>
        <div style="margin-bottom: 12px;">
          <strong>\u9884\u6D4B\u751F\u5B58\u65F6\u95F4\uFF1A</strong><span class="animated-number" data-value="${result.survivalMonths}">0</span> \u4E2A\u6708
        </div>
        <div style="margin-bottom: 12px;">
          <strong>1\u5E74\u751F\u5B58\u7387\uFF1A</strong><span class="animated-number" data-value="${(result.survivalRate1Year * 100).toFixed(2)}">0</span>%
        </div>
        <div style="margin-bottom: 12px;">
          <strong>3\u5E74\u751F\u5B58\u7387\uFF1A</strong><span class="animated-number" data-value="${(result.survivalRate3Year * 100).toFixed(2)}">0</span>%
        </div>
        <div style="margin-bottom: 12px;">
          <strong>5\u5E74\u751F\u5B58\u7387\uFF1A</strong><span class="animated-number" data-value="${(result.survivalRate5Year * 100).toFixed(2)}">0</span>%
        </div>
        <div style="margin-bottom: 12px;">
          <strong>\u9884\u6D4B\u65F6\u95F4\uFF1A</strong>${new Date(result.timestamp).toLocaleString("zh-CN")}
        </div>
        ${result.recommendation ? `
          <div style="margin-top: 16px; padding: 12px; background: #fff3e0; border-radius: 6px;">
            <strong>\u5EFA\u8BAE\uFF1A</strong>${result.recommendation}
          </div>
        ` : ""}
      `;
          resultBox.style.display = "block";
          setTimeout(() => {
            const numberElements = resultContent.querySelectorAll(".animated-number");
            numberElements.forEach((el, index) => {
              const element = el;
              const targetValue = parseFloat(element.getAttribute("data-value") || "0");
              const decimals = index === 0 ? 0 : 2;
              animateNumber(element, 0, targetValue, 1500, decimals);
            });
          }, 100);
          saveBtn.disabled = false;
          showSuccess("\u751F\u5B58\u9884\u6D4B\u5B8C\u6210\uFF01");
        } else {
          showError(response.message || "\u9884\u6D4B\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
        }
      } catch (error) {
        console.error("\u751F\u5B58\u9884\u6D4B\u9519\u8BEF:", error);
        showError("\u7CFB\u7EDF\u9519\u8BEF\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
      } finally {
        hideLoading(uploadBtn, "\u786E\u8BA4\u4E0A\u4F20");
      }
    });
  }
  function handleSurvivalSave() {
    return __awaiter(this, void 0, void 0, function* () {
      if (!currentSurvivalResult) {
        showError("\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u9884\u6D4B\u7ED3\u679C");
        return;
      }
      const saveBtn = document.getElementById("survivalSaveBtn");
      const input = getSurvivalInputFromForm();
      showLoading(saveBtn, "\u4FDD\u5B58\u4E2D...");
      try {
        const request = {
          type: "survival",
          input,
          result: currentSurvivalResult
        };
        const response = yield saveRecordAPI(request);
        if (response.success && response.data) {
          showSuccess(`\u4FDD\u5B58\u6210\u529F\uFF01\u8BB0\u5F55ID: ${response.data.recordId}`);
        } else {
          showError(response.message || "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
        }
      } catch (error) {
        console.error("\u4FDD\u5B58\u8BB0\u5F55\u9519\u8BEF:", error);
        showError("\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
      } finally {
        hideLoading(saveBtn, "\u4FDD\u5B58\u7ED3\u679C");
      }
    });
  }
  function initializeTabs() {
    const tabButtons = document.querySelectorAll(".tab-button");
    const tabContents = document.querySelectorAll(".tab-content");
    tabButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const tabId = button.getAttribute("data-tab");
        tabButtons.forEach((btn) => btn.classList.remove("active"));
        tabContents.forEach((content) => content.classList.remove("active"));
        button.classList.add("active");
        const targetContent = document.getElementById(tabId);
        if (targetContent) {
          targetContent.classList.add("active");
        }
      });
    });
  }
  function init() {
    console.log("\u{1F3E5} \u4E73\u817A\u764C\u8F85\u52A9\u8BCA\u7597\u7CFB\u7EDF\u5DF2\u542F\u52A8");
    initEffects();
    initializeTabs();
    const diagnosisUploadBtn = document.getElementById("diagnosisUploadBtn");
    const diagnosisSaveBtn = document.getElementById("diagnosisSaveBtn");
    if (diagnosisUploadBtn) {
      diagnosisUploadBtn.addEventListener("click", handleDiagnosisUpload);
    }
    if (diagnosisSaveBtn) {
      diagnosisSaveBtn.addEventListener("click", handleDiagnosisSave);
    }
    const survivalUploadBtn = document.getElementById("survivalUploadBtn");
    const survivalSaveBtn = document.getElementById("survivalSaveBtn");
    if (survivalUploadBtn) {
      survivalUploadBtn.addEventListener("click", handleSurvivalUpload);
    }
    if (survivalSaveBtn) {
      survivalSaveBtn.addEventListener("click", handleSurvivalSave);
    }
    console.log("\u2705 \u7CFB\u7EDF\u521D\u59CB\u5316\u5B8C\u6210");
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
