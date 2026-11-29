// الخطوة 2: الكلاس + الكبسلة + حارس الأمان
class Student {
  #name;
  #grades;
  #attendance;

  constructor(name, g1, g2, g3, attendance) {
    this.name = name;
    this.grades = [g1, g2, g3];
    this.attendance = attendance;
  }

  set name(value) {
    if (!value || value.trim() === "") {
      throw new Error("من فضلك اكتب اسم الطالب!");
    }
    this.#name = value.trim();
  }
  get name() { return this.#name; }

  set grades(arr) {
    // التأكد إن مفيش حقل فاضي
    if (arr.some(g => g === "" || g === null || g === undefined)) {
      throw new Error("من فضلك املأ كل الدرجات!");
    }
    let nums = arr.map(Number);
    // حارس الأمان: 0 لـ 100 بس
    for (let g of nums) {
      if (isNaN(g) || g < 0 || g > 100) {
        throw new Error("الدرجة لازم تكون بين 0 و 100!");
      }
    }
    this.#grades = nums;
  }
  get grades() { return this.#grades; }

  set attendance(value) {
    if (value === "" || value === null) {
      throw new Error("من فضلك اكتب نسبة الحضور!");
    }
    let num = Number(value);
    if (isNaN(num) || num < 0 || num > 100) {
      throw new Error("نسبة الحضور لازم تكون بين 0 و 100!");
    }
    this.#attendance = num;
  }
  get attendance() { return this.#attendance; }

  // حساب المتوسط
  getAverage() {
    let sum = this.#grades.reduce((a, b) => a + b, 0);
    return sum / this.#grades.length;
  }
}

// الخطوة 3: سلة الطلاب + الإمساك بالعناصر
let studentsList = [];

let nameInput = document.getElementById("studentName");
let grade1Input = document.getElementById("grade1");
let grade2Input = document.getElementById("grade2");
let grade3Input = document.getElementById("grade3");
let attendanceInput = document.getElementById("attendance");
let addBtn = document.getElementById("addBtn");
let mercyBtn = document.getElementById("mercyBtn");
let errorBox = document.getElementById("errorBox");
let studentsBox = document.getElementById("studentsBox");
let reportBox = document.getElementById("reportBox");

// زرار إضافة طالب
addBtn.onclick = function () {
  try {
    // إخفاء الخطأ القديم
    errorBox.classList.add("d-none");
    errorBox.innerHTML = "";

    // محاولة تخليق طالب جديد - لو فيه غلط الـ set هيرمي Error
    let student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);

    // عرض الطالب في القائمة
    if (studentsList.length === 1) studentsBox.innerHTML = "";
    studentsBox.innerHTML += `
      <div class="alert alert-light border">
        <b>${student.name}</b> - المتوسط: ${student.getAverage().toFixed(2)} - الحضور: ${student.attendance}%
      </div>
    `;

    // تفريغ الحقول
    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";

  } catch (error) {
    // اصطياد الخطأ وعرضه على الشاشة مش في الكونسول
    errorBox.classList.remove("d-none");
    errorBox.innerHTML = error.message;
  }
};

// الخطوة 4: لجنة الرأفة
mercyBtn.onclick = function () {
  // Filter: المتعثرين من 40 لـ 49
  let struggling = studentsList.filter(s => {
    let avg = s.getAverage();
    return avg >= 40 && avg < 50;
  });

  // Map: + 5 درجات رأفة
  let afterMercy = struggling.map(s => {
    return { name: s.name, oldAvg: s.getAverage(), newAvg: s.getAverage() + 5 };
  });

  // Reduce: المتوسط العام بعد الرأفة - مع حماية القسمة على صفر
  let total = afterMercy.reduce((sum, s) => sum + s.newAvg, 0);
  let generalAvg = afterMercy.length === 0 ? 0 : total / afterMercy.length;

  // عرض التقرير بـ Template Literals
  if (afterMercy.length === 0) {
    reportBox.innerHTML = `<div class="alert alert-warning">مفيش طلاب متعثرين، كل الطلاب تمام!</div>`;
  } else {
    reportBox.innerHTML = `
      <div class="alert alert-success">
        <h5>عدد الطلاب المتعثرين: ${afterMercy.length}</h5>
        <p>المتوسط العام بعد الرأفة: ${generalAvg.toFixed(2)}</p>
        <ul>
          ${afterMercy.map(s => `<li>${s.name} : من ${s.oldAvg.toFixed(2)} إلى ${s.newAvg.toFixed(2)}</li>`).join("")}
        </ul>
      </div>
    `;
  }
};