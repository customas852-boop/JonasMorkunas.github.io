/*==============================================================
  custom.js – Jono Morkūno CV svetainės JavaScript
  LD11 – kontaktų formos apdorojimas ir validacija
  LD12 – įgūdžių progreso modulis (Skill Kanban)
==============================================================*/
(function () {
  "use strict";

  /*============================================================
    LD11 – KONTAKTŲ FORMA
  ============================================================*/
  const form = document.getElementById("feedback-form");

  if (form) {
    const submitBtn = document.getElementById("submit-btn");
    const clearBtn = document.getElementById("clear-btn");
    const resultBox = document.getElementById("form-result");
    const resultData = document.getElementById("result-data");
    const resultAverage = document.getElementById("result-average");
    const phoneInput = document.getElementById("telefonas");

    // Laukai, kuriuos tikriname (visi privalomi)
    const fieldIds = ["vardas", "pavarde", "email", "telefonas", "adresas", "q1", "q2", "q3"];
    const fields = {};
    fieldIds.forEach(function (id) {
      fields[id] = document.getElementById(id);
    });

    // Laukai, kuriuos vartotojas jau „palietė“ – klaidas rodome tik jiems
    const touched = {};

    const lettersOnly = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž]+([ -][A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž]+)*$/;
    const emailFormat = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

    // Grąžina klaidos tekstą arba tuščią eilutę, jei laukas teisingas
    function validateField(id) {
      const value = fields[id].value.trim();

      if (value === "") {
        return "Šis laukas privalomas.";
      }

      switch (id) {
        case "vardas":
        case "pavarde":
          if (!lettersOnly.test(value)) {
            return "Galima naudoti tik raides.";
          }
          break;
        case "email":
          if (!emailFormat.test(value)) {
            return "Neteisingas el. pašto formatas (pvz., vardas@mail.lt).";
          }
          break;
        case "telefonas":
          // +370 6xx xxxxx → 8 skaitmenys po +370, pirmas – 6
          if (!/^\+370 6\d{2} \d{5}$/.test(value)) {
            return "Įveskite pilną numerį: +370 6xx xxxxx.";
          }
          break;
        case "adresas":
          if (value.length < 5) {
            return "Adresas per trumpas.";
          }
          break;
        case "q1":
        case "q2":
        case "q3": {
          const n = Number(value);
          if (!Number.isInteger(n) || n < 1 || n > 10) {
            return "Įvertinimas turi būti sveikasis skaičius nuo 1 iki 10.";
          }
          break;
        }
      }
      return "";
    }

    // Parodo arba paslepia klaidą prie lauko
    function showFieldState(id, error) {
      const input = fields[id];
      const errorBox = document.getElementById(id + "-error");
      if (!touched[id]) {
        return;
      }
      input.classList.toggle("is-invalid", error !== "");
      input.classList.toggle("is-valid", error === "");
      errorBox.textContent = error;
    }

    // Patikrina visą formą ir įjungia / išjungia mygtuką „Siųsti“
    function updateFormState() {
      let allValid = true;
      fieldIds.forEach(function (id) {
        const error = validateField(id);
        showFieldState(id, error);
        if (error !== "") {
          allValid = false;
        }
      });
      submitBtn.disabled = !allValid;
      return allValid;
    }

    // Telefono numerio formatavimas realiu laiku: +370 6xx xxxxx
    function formatPhone(raw) {
      let digits = raw.replace(/\D/g, "");
      if (digits.startsWith("370")) {
        digits = digits.slice(3);
      } else if (digits.startsWith("8")) {
        digits = digits.slice(1); // 86xxxxxxx → 6xxxxxxx
      }
      digits = digits.slice(0, 8); // ilgio apribojimas
      if (digits.length === 0) {
        return "";
      }
      let formatted = "+370 " + digits.slice(0, 3);
      if (digits.length > 3) {
        formatted += " " + digits.slice(3);
      }
      return formatted;
    }

    // Leidžiame vesti tik skaitmenis (valdymo klavišai leidžiami)
    phoneInput.addEventListener("keydown", function (e) {
      const allowed = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab", "Home", "End"];
      if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) {
        return;
      }
      if (!/^\d$/.test(e.key)) {
        e.preventDefault();
      }
    });

    phoneInput.addEventListener("input", function () {
      phoneInput.value = formatPhone(phoneInput.value);
    });

    // Validacija realiu laiku
    fieldIds.forEach(function (id) {
      fields[id].addEventListener("input", function () {
        touched[id] = true;
        updateFormState();
      });
      fields[id].addEventListener("blur", function () {
        touched[id] = true;
        updateFormState();
      });
    });

    // Duomenų surinkimas į objektą
    function collectFormData() {
      return {
        vardas: fields.vardas.value.trim(),
        pavarde: fields.pavarde.value.trim(),
        elPastas: fields.email.value.trim(),
        telefonas: fields.telefonas.value.trim(),
        adresas: fields.adresas.value.trim(),
        klausimas1: Number(fields.q1.value),
        klausimas2: Number(fields.q2.value),
        klausimas3: Number(fields.q3.value)
      };
    }

    // Duomenų atvaizdavimas po forma
    function renderResult(data) {
      const rows = [
        ["Vardas", data.vardas],
        ["Pavardė", data.pavarde],
        ["El. paštas", data.elPastas],
        ["Tel. numeris", data.telefonas],
        ["Adresas", data.adresas],
        ["1 klausimo įvertinimas", data.klausimas1],
        ["2 klausimo įvertinimas", data.klausimas2],
        ["3 klausimo įvertinimas", data.klausimas3]
      ];

      resultData.innerHTML = "";
      rows.forEach(function (row) {
        const p = document.createElement("p");
        const label = document.createElement("strong");
        label.textContent = row[0] + ": ";
        p.appendChild(label);
        p.appendChild(document.createTextNode(row[1]));
        resultData.appendChild(p);
      });

      const average = (data.klausimas1 + data.klausimas2 + data.klausimas3) / 3;
      resultAverage.textContent = data.vardas + " " + data.pavarde + ": " + average.toFixed(1);

      resultBox.hidden = false;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault(); // puslapis neperkraunamas
      fieldIds.forEach(function (id) {
        touched[id] = true;
      });
      if (!updateFormState()) {
        return;
      }
      const data = collectFormData();
      console.log("Formos duomenys:", data);
      renderResult(data);
    });

    // „Išvalyti“ – forma grąžinama į pradinę būseną
    clearBtn.addEventListener("click", function () {
      form.reset();
      fieldIds.forEach(function (id) {
        touched[id] = false;
        fields[id].classList.remove("is-invalid", "is-valid");
        document.getElementById(id + "-error").textContent = "";
      });
      resultData.innerHTML = "";
      resultAverage.textContent = "";
      resultBox.hidden = true;
      submitBtn.disabled = true;
    });
  }

  /*============================================================
    LD12 – ĮGŪDŽIŲ PROGRESO MODULIS
  ============================================================*/
  const kanban = document.getElementById("kanban");

  if (kanban) {
    const STORAGE_KEY = "jm-skill-kanban";
    const STATUSES = ["Planuojama", "Mokomasi", "Atlikta"];

    // Pradiniai duomenys: 8 įgūdžiai, iš viso 430 XP
    const DEFAULT_SKILLS = [
      { id: 1, pavadinimas: "HTML ir CSS", busena: "Atlikta", xp: 40 },
      { id: 2, pavadinimas: "Git ir GitHub", busena: "Atlikta", xp: 30 },
      { id: 3, pavadinimas: "MATLAB / Simulink", busena: "Mokomasi", xp: 50 },
      { id: 4, pavadinimas: "JavaScript", busena: "Mokomasi", xp: 60 },
      { id: 5, pavadinimas: "C++ duomenų struktūros", busena: "Mokomasi", xp: 45 },
      { id: 6, pavadinimas: "Python", busena: "Planuojama", xp: 70 },
      { id: 7, pavadinimas: "Duomenų analizė", busena: "Planuojama", xp: 55 },
      { id: 8, pavadinimas: "Mašininis mokymasis", busena: "Planuojama", xp: 80 }
    ];

    // Lygių ir rangų lentelė
    const LEVELS = [
      { lygis: 1, nuo: 0, iki: 50, rangas: "Pradedantysis" },
      { lygis: 2, nuo: 50, iki: 150, rangas: "Praktikantas" },
      { lygis: 3, nuo: 150, iki: 300, rangas: "Specialistas" },
      { lygis: 4, nuo: 300, iki: Infinity, rangas: "Profesionalas" }
    ];

    const ACHIEVEMENTS = [
      { id: "atradejas", pavadinimas: "Įgūdžių atradėjas", aprasymas: "Atlikite bent 1 įgūdį", ikona: "bi-compass" },
      { id: "meistras", pavadinimas: "Įgūdžių meistras", aprasymas: "Atlikite bent 4 įgūdžius", ikona: "bi-tools" },
      { id: "ekspertas", pavadinimas: "Įgūdžių ekspertas", aprasymas: "Pasiekite 4 lygį", ikona: "bi-trophy" }
    ];

    let skills = loadSkills();

    // --- Vietinė saugykla ---------------------------------------
    function loadSkills() {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (Array.isArray(saved) && saved.length === DEFAULT_SKILLS.length) {
          // Paimame tik būsenas, kad pavadinimai ir XP liktų iš kodo
          return DEFAULT_SKILLS.map(function (skill) {
            const match = saved.find(function (s) { return s.id === skill.id; });
            const busena = match && STATUSES.includes(match.busena) ? match.busena : skill.busena;
            return Object.assign({}, skill, { busena: busena });
          });
        }
      } catch (e) {
        // jei saugykla nepasiekiama ar sugadinta – naudojami pradiniai duomenys
      }
      return DEFAULT_SKILLS.map(function (s) { return Object.assign({}, s); });
    }

    function saveSkills() {
      try {
        const data = skills.map(function (s) { return { id: s.id, busena: s.busena }; });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        // saugykla nepasiekiama – tęsiame be išsaugojimo
      }
    }

    // --- Skaičiavimai -------------------------------------------
    function calculateXP() {
      return skills
        .filter(function (s) { return s.busena === "Atlikta"; })
        .reduce(function (sum, s) { return sum + s.xp; }, 0);
    }

    function getLevel(xp) {
      if (xp >= 300) {
        return LEVELS[3];
      } else if (xp >= 150) {
        return LEVELS[2];
      } else if (xp >= 50) {
        return LEVELS[1];
      } else {
        return LEVELS[0];
      }
    }

    // --- Kortelių atvaizdavimas ---------------------------------
    function createCard(skill) {
      const card = document.createElement("article");
      card.className = "skill-card";
      if (skill.busena === "Atlikta") card.classList.add("is-done");
      if (skill.busena === "Mokomasi") card.classList.add("is-learning");

      const title = document.createElement("h4");
      title.textContent = skill.pavadinimas;

      const xp = document.createElement("span");
      xp.className = "xp";
      xp.textContent = skill.xp + " XP";

      const select = document.createElement("select");
      select.setAttribute("aria-label", "Įgūdžio „" + skill.pavadinimas + "“ būsena");
      STATUSES.forEach(function (status) {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = status;
        option.selected = status === skill.busena;
        select.appendChild(option);
      });
      select.addEventListener("change", function () {
        changeStatus(skill.id, select.value);
      });

      card.appendChild(title);
      card.appendChild(xp);
      card.appendChild(select);
      return card;
    }

    function renderBoard() {
      STATUSES.forEach(function (status) {
        const list = document.getElementById("list-" + status.toLowerCase());
        list.innerHTML = "";
        skills
          .filter(function (s) { return s.busena === status; })
          .forEach(function (s) { list.appendChild(createCard(s)); });
      });
    }

    // --- Progresas, lygis, rangas, statistika -------------------
    function updateProgress() {
      const xp = calculateXP();
      const level = getLevel(xp);

      document.getElementById("total-xp").textContent = xp;
      document.getElementById("player-level").textContent = level.lygis + " lygis";
      document.getElementById("player-rank").textContent = level.rangas;

      let percent;
      let caption;
      if (level.lygis === 4) {
        percent = 100;
        caption = "Pasiektas maksimalus lygis!";
      } else {
        percent = ((xp - level.nuo) / (level.iki - level.nuo)) * 100;
        caption = (xp - level.nuo) + " / " + (level.iki - level.nuo) + " XP iki " + (level.lygis + 1) + " lygio";
      }
      document.getElementById("xp-bar-fill").style.width = percent + "%";
      document.querySelector(".xp-bar").setAttribute("aria-valuenow", Math.round(percent));
      document.getElementById("xp-caption").textContent = caption;

      const done = skills.filter(function (s) { return s.busena === "Atlikta"; }).length;
      document.getElementById("stat-total").textContent = skills.length;
      document.getElementById("stat-done").textContent = done;
      document.getElementById("stat-percent").textContent = Math.round((done / skills.length) * 100) + "%";

      updateAvatar(level.lygis);
      updateAchievements(done, level.lygis);
    }

    // --- Vartotojo ikonėlė pagal lygį ---------------------------
    function updateAvatar(lygis) {
      const avatar = document.getElementById("player-avatar");
      let src;
      if (lygis === 1) {
        src = "assets/img/avatar-lvl1.svg";
      } else if (lygis === 2) {
        src = "assets/img/avatar-lvl2.svg";
      } else if (lygis === 3) {
        src = "assets/img/avatar-lvl3.svg";
      } else {
        src = "assets/img/avatar-lvl4.svg";
      }
      if (avatar.getAttribute("src") !== src) {
        avatar.setAttribute("src", src);
      }
      avatar.alt = "Vartotojo ikonėlė – " + lygis + " lygis";
    }

    // --- Pasiekimai ---------------------------------------------
    function renderAchievements() {
      const box = document.getElementById("achievements");
      box.innerHTML = "";
      ACHIEVEMENTS.forEach(function (a) {
        const el = document.createElement("div");
        el.className = "achievement";
        el.id = "ach-" + a.id;
        el.innerHTML =
          '<i class="bi ' + a.ikona + '" aria-hidden="true"></i>' +
          "<h4></h4><p></p>" +
          '<span class="badge-state"></span>';
        el.querySelector("h4").textContent = a.pavadinimas;
        el.querySelector("p").textContent = a.aprasymas;
        box.appendChild(el);
      });
    }

    function updateAchievements(done, lygis) {
      const conditions = {
        atradejas: done >= 1,
        meistras: done >= 4,
        ekspertas: lygis === 4
      };
      ACHIEVEMENTS.forEach(function (a) {
        const el = document.getElementById("ach-" + a.id);
        const unlocked = conditions[a.id];
        el.classList.toggle("unlocked", unlocked);
        el.querySelector(".badge-state").textContent = unlocked ? "Atrakinta" : "Užrakinta";
      });
    }

    // --- Būsenos keitimas ---------------------------------------
    function changeStatus(id, newStatus) {
      const skill = skills.find(function (s) { return s.id === id; });
      if (!skill || skill.busena === newStatus) {
        return;
      }
      skill.busena = newStatus;
      saveSkills();
      renderBoard();
      updateProgress();
    }

    document.getElementById("reset-progress").addEventListener("click", function () {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignoruojame */ }
      skills = DEFAULT_SKILLS.map(function (s) { return Object.assign({}, s); });
      renderBoard();
      updateProgress();
    });

    // Paleidimas
    renderAchievements();
    renderBoard();
    updateProgress();
  }
})();
