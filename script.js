
// =================================
// 1. SELECT HTML ELEMENTS
// =================================

const authPage = document.getElementById("authPage");
const dashboardPage = document.getElementById("dashboardPage");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");

const authMessage = document.getElementById("authMessage");


// =================================
// 2. LOCAL STORAGE DATA
// =================================

let users = JSON.parse(localStorage.getItem("eduUsers")) || [];

let currentUser = localStorage.getItem("eduSession");

let courses = [];


// =================================
// 3. LOGIN / SIGNUP TAB
// =================================

loginTab.addEventListener("click", () => {

    loginForm.classList.remove("hidden");
    signupForm.classList.add("hidden");

    loginTab.classList.add("active");
    signupTab.classList.remove("active");

    authMessage.textContent = "";
});


signupTab.addEventListener("click", () => {

    signupForm.classList.remove("hidden");
    loginForm.classList.add("hidden");

    signupTab.classList.add("active");
    loginTab.classList.remove("active");

    authMessage.textContent = "";
});


// =================================
// 4. SIGNUP FUNCTION
// =================================

signupForm.addEventListener("submit", (e) => {

    e.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;

    const existingUser = users.find(user => user.email === email);

    if (existingUser) {

        authMessage.textContent = "Email already registered!";
        return;
    }

    const newUser = {
        name: name,
        email: email,
        password: password,
        photo: "",
        courses: [
            { name: "Computer Networks", progress: 80 },
            { name: "Data Structures", progress: 65 },
            { name: "Digital Electronics", progress: 90 }
        ]
    };

    users.push(newUser);

    localStorage.setItem("eduUsers", JSON.stringify(users));

    authMessage.style.color = "green";
    authMessage.textContent = "Account created! Please login.";

    signupForm.reset();

    setTimeout(() => {
        loginTab.click();
    }, 1000);

});


// =================================
// 5. LOGIN FUNCTION
// =================================

loginForm.addEventListener("submit", (e) => {

    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const user = users.find(user =>
        user.email === email &&
        user.password === password
    );

    if (user) {

        currentUser = user.email;

        localStorage.setItem("eduSession", currentUser);

        authMessage.textContent = "";

        loginForm.reset();

        showDashboard();

    } else {

        authMessage.style.color = "red";
        authMessage.textContent = "Invalid email or password!";

    }

});


// =================================
// 6. SHOW DASHBOARD
// =================================

function showDashboard() {

    const user = users.find(u => u.email === currentUser);

    if (!user) {
        logout();
        return;
    }

    authPage.classList.add("hidden");
    dashboardPage.classList.remove("hidden");

    document.getElementById("headerName").textContent = user.name;
    document.getElementById("profileName").textContent = user.name;
    document.getElementById("profileEmail").textContent = user.email;

    const photo = user.photo || "https://placehold.co/150x150?text=SP";

    document.getElementById("profilePhoto").src = photo;
    document.getElementById("headerPhoto").src = photo;

    courses = user.courses || [];

    displayCourses();
    updatePendingCount();

}


// =================================
// 7. LOGOUT
// =================================

function logout() {

    localStorage.removeItem("eduSession");

    currentUser = null;

    dashboardPage.classList.add("hidden");
    authPage.classList.remove("hidden");

    loginForm.reset();
    signupForm.reset();

    authMessage.textContent = "";

}

document.getElementById("logoutBtn").addEventListener("click", logout);


// =================================
// 8. DARK / LIGHT MODE
// =================================

const themeBtn = document.getElementById("themeBtn");

function updateThemeButton() {

    themeBtn.textContent = document.body.classList.contains("dark")
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

}

if (localStorage.getItem("eduTheme") === "dark") {
    document.body.classList.add("dark");
}

updateThemeButton();

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const theme = document.body.classList.contains("dark")
        ? "dark"
        : "light";

    localStorage.setItem("eduTheme", theme);

    updateThemeButton();

});


// =================================
// 9. ADD NEW COURSE
// =================================

const courseForm = document.getElementById("courseForm");

document.getElementById("showCourseForm").addEventListener("click", () => {

    courseForm.classList.remove("hidden");

});

document.getElementById("cancelCourse").addEventListener("click", () => {

    courseForm.classList.add("hidden");
    courseForm.reset();

});


courseForm.addEventListener("submit", (e) => {

    e.preventDefault();

    const name = document.getElementById("courseName").value.trim();

    const progress = Number(
        document.getElementById("courseProgress").value
    );

    if (!name || progress < 0 || progress > 100) {
        alert("Enter valid course details!");
        return;
    }

    const duplicate = courses.some(
        course => course.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
        alert("This course already exists!");
        return;
    }

    courses.push({
        name: name,
        progress: progress
    });

    saveCourses();

    displayCourses();

    courseForm.reset();
    courseForm.classList.add("hidden");

});


// =================================
// 10. DISPLAY COURSES
// =================================

function displayCourses() {

    const courseList = document.getElementById("courseList");

    courseList.innerHTML = "";

    courses.forEach((course, index) => {

        const card = document.createElement("div");

        card.className = "course-card";

        const title = document.createElement("h3");
        title.textContent = course.name;

        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Delete";
        removeBtn.className = "remove-course";

        removeBtn.addEventListener("click", () => {

            if (confirm("Delete this course?")) {

                courses.splice(index, 1);

                saveCourses();
                displayCourses();

            }

        });

        const label = document.createElement("p");
        label.textContent = "Course Progress";

        const progress = document.createElement("div");
        progress.className = "progress";

        const bar = document.createElement("div");
        bar.style.width = course.progress + "%";

        progress.appendChild(bar);

        const percentage = document.createElement("strong");
        percentage.textContent = course.progress + "%";

        card.append(
            removeBtn,
            title,
            label,
            progress,
            percentage
        );

        courseList.appendChild(card);

    });

    document.getElementById("totalCourses").textContent =
        String(courses.length).padStart(2, "0");

}


// =================================
// 11. SAVE COURSES
// =================================

function saveCourses() {

    const user = users.find(u => u.email === currentUser);

    if (user) {

        user.courses = courses;

        localStorage.setItem("eduUsers", JSON.stringify(users));

    }

}


// =================================
// 12. PROFILE PICTURE UPLOAD
// =================================

const photoInput = document.getElementById("photoInput");

photoInput.addEventListener("change", (e) => {

    const file = e.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        alert("Please select JPG, PNG or WEBP image.");
        photoInput.value = "";
        return;
    }

    if (file.size > 1024 * 1024) {
        alert("Image size must be less than 1 MB.");
        photoInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {

        const user = users.find(u => u.email === currentUser);

        if (user) {

            user.photo = reader.result;

            localStorage.setItem("eduUsers", JSON.stringify(users));

            document.getElementById("profilePhoto").src = reader.result;
            document.getElementById("headerPhoto").src = reader.result;

            alert("Profile picture uploaded successfully!");

        }

    };

    reader.readAsDataURL(file);

});


// =================================
// 13. ASSIGNMENT COMPLETE
// =================================

document.querySelectorAll(".complete-btn").forEach(button => {

    button.addEventListener("click", () => {

        const assignment = button.closest(".assignment");

        if (assignment.classList.contains("done")) return;

        assignment.classList.add("done");

        button.textContent = "Completed";

        updatePendingCount();

    });

});


function updatePendingCount() {

    const pending = document.querySelectorAll(
        ".assignment:not(.done)"
    ).length;

    document.getElementById("pendingCount").textContent =
        String(pending).padStart(2, "0");

}


// =================================
// 14. CHECK LOGIN SESSION
// =================================

if (currentUser && users.some(u => u.email === currentUser)) {

    showDashboard();

} else {

    localStorage.removeItem("eduSession");

    authPage.classList.remove("hidden");
    dashboardPage.classList.add("hidden");

}

