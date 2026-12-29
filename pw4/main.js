// Практична робота №4 — Об'єкти та прототипне наслідування
// Варіант 1: «Система управління курсами»

const output = document.getElementById("output");

// Вивід і в консоль, і на сторінку
function print(text) {
  console.log(text);
  if (output) output.textContent += text + "\n";
}

/* ======================= Course ======================= */
// Конструктор: тут лише ВЛАСНІ дані кожного курсу
function Course(title) {
  this.title = title;
  this.students = [];
  this.teacher = null;
}

// Методи кладемо в прототип — вони спільні для всіх курсів
Course.prototype.addStudent = function (student) {
  if (this.students.includes(student)) {
    print(`  ! ${student.name} уже записаний на курс «${this.title}»`);
    return;
  }
  this.students.push(student);
  student.courses.push(this); // двосторонній зв'язок: студент теж знає про курс
};

Course.prototype.showStudents = function () {
  const names = this.students.map(s => s.name).join(", ") || "немає студентів";
  print(`Курс «${this.title}» (викладач: ${this.teacher ? this.teacher.name : "не призначений"}): ${names}`);
};

/* ======================= Person (базовий прототип) ======================= */
// Спільне для Teacher і Student: ім'я та список курсів
function Person(name) {
  this.name = name;
  this.courses = [];
}

// Спільні методи, які успадковують і Teacher, і Student
Person.prototype.showCourses = function () {
  const titles = this.courses.map(c => c.title).join(", ") || "немає курсів";
  print(`${this.name} — курси: ${titles}`);
};

Person.prototype.getCoursesCount = function () {
  return this.courses.length;
};

/* ======================= Teacher ======================= */
function Teacher(name) {
  Person.call(this, name); // викликаємо базовий конструктор: отримуємо name та courses
}

// Наслідування: прототип Teacher спирається на прототип Person
Teacher.prototype = Object.create(Person.prototype);
Teacher.prototype.constructor = Teacher; // відновлюємо посилання на конструктор

Teacher.prototype.addCourse = function (course) {
  if (this.courses.includes(course)) {
    print(`  ! Курс «${course.title}» уже закріплений за ${this.name}`);
    return;
  }
  this.courses.push(course);
  course.teacher = this; // двосторонній зв'язок: курс знає свого викладача
};

/* ======================= Student ======================= */
function Student(name) {
  Person.call(this, name);
}

Student.prototype = Object.create(Person.prototype);
Student.prototype.constructor = Student;

// Метод перегляду курсів (за завданням) — власний метод Student,
// використовує спільний showCourses з Person
Student.prototype.viewCourses = function () {
  print(`Студент ${this.name} переглядає свої курси:`);
  this.showCourses();
};

// Запис на курс зі сторони студента
Student.prototype.enroll = function (course) {
  course.addStudent(this);
};

/* ======================= Демонстрація ======================= */

print("--- Створення тестових об'єктів ---");
const jsCourse = new Course("JavaScript Basics");
const htmlCourse = new Course("HTML & CSS");
const dbCourse = new Course("Бази даних");

const teacher1 = new Teacher("Ігор Тупичак");
const teacher2 = new Teacher("Олена Коваль");

const student1 = new Student("Андрій");
const student2 = new Student("Марія");
const student3 = new Student("Богдан");
print("Створено 3 курси, 2 викладачі, 3 студенти");

print("\n--- Додавання курсів викладачам ---");
teacher1.addCourse(jsCourse);
teacher1.addCourse(htmlCourse);
teacher2.addCourse(dbCourse);
teacher1.addCourse(jsCourse); // повторне додавання — буде попередження
teacher1.showCourses();
teacher2.showCourses();

print("\n--- Додавання студентів на курси ---");
jsCourse.addStudent(student1);
jsCourse.addStudent(student2);
htmlCourse.addStudent(student2);
student3.enroll(dbCourse);
student1.enroll(dbCourse);
jsCourse.addStudent(student1); // повторний запис — буде попередження

print("\n--- Студенти курсу ---");
jsCourse.showStudents();
htmlCourse.showStudents();
dbCourse.showStudents();

print("\n--- Перегляд курсів студентами ---");
student1.viewCourses();
student2.viewCourses();
student3.viewCourses();

print("\n--- Перевірка прототипного наслідування ---");
print("student1 instanceof Student: " + (student1 instanceof Student)); // true
print("student1 instanceof Person: " + (student1 instanceof Person));   // true
print("teacher1 instanceof Person: " + (teacher1 instanceof Person));   // true
print("Власний метод showCourses у student1? " + student1.hasOwnProperty("showCourses")); // false
print("showCourses лежить у Person.prototype: " + Person.prototype.hasOwnProperty("showCourses")); // true
print("Спільний метод для студента і викладача: " + (student1.showCourses === teacher1.showCourses)); // true
print("Прототип student1 — Student.prototype: " + (Object.getPrototypeOf(student1) === Student.prototype)); // true
print("Кількість курсів у student2: " + student2.getCoursesCount()); // 2

print("\n--- Додатково: наслідування через Object.create() ---");
const basicInfo = {
  describe() { return `Об'єкт «${this.title || this.name}»`; }
};
const customCourse = Object.create(basicInfo);
customCourse.title = "Мережі";
print(customCourse.describe()); // Об'єкт «Мережі»