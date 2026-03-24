
var loginButton = document.querySelector(".login");
var signupButton = document.querySelector(".signup");
var loginEmail = document.querySelector('.card input[type="text"]');
var loginPassword = document.querySelector('.card input[type="password"]');

var modal = document.getElementById("signupModal");
var closeModal = document.querySelector(".close");

var createButton = document.getElementById("createAccount");
var newUsername = document.getElementById("signupUser");
var newEmail = document.getElementById("signupEmail");
var newPassword = document.getElementById("signupPass");
var message = document.getElementById("signupMsg");
var usersTableBody = document.getElementById("usersTableBody");

function getStoredUsers() {
    var users = localStorage.getItem("users");
    return users ? JSON.parse(users) : [];
}

function renderUsersTable() {
    var users = getStoredUsers();

    if (!users.length) {
        usersTableBody.innerHTML = '<tr><td colspan="3">No saved accounts yet.</td></tr>';
        return;
    }

    usersTableBody.innerHTML = users.map(function (user) {
        var hiddenPassword = "*".repeat(user.password.length);

        return "<tr>" +
            "<td>" + user.username + "</td>" +
            "<td>" + user.email + "</td>" +
            '<td><span class="password-preview" data-password="' + user.password + '">' + hiddenPassword + "</span></td>" +
            "</tr>";
    }).join("");
}


signupButton.onclick = function () {
    modal.style.display = "flex";
};

closeModal.onclick = function () {
    modal.style.display = "none";
};
window.onclick = function (event) {
    if (event.target === modal) {
        modal.style.display = "none";
    }
};

createButton.onclick = function () {

    var username = newUsername.value.trim();
    var email = newEmail.value.trim();
    var password = newPassword.value.trim();

    if (username === "" || email === "" || password === "") {
        message.textContent = "Please fill all fields!";
        return;
    }

    var users = getStoredUsers();

    var emailExists = false;

    for (var i = 0; i < users.length; i++) {
        if (users[i].email === email) {
            emailExists = true;
            break;
        }
    }

    if (emailExists) {
        message.textContent = "Email already registered!";
        return;
    }

    var userObject = {
        username: username,
        email: email,
        password: password
    };

    users.push(userObject);

    localStorage.setItem("users", JSON.stringify(users));
    renderUsersTable();

    message.textContent = "Account created successfully!";

    newUsername.value = "";
    newEmail.value = "";
    newPassword.value = "";
}; 

loginButton.onclick = function () {

    var email = loginEmail.value.trim();
    var password = loginPassword.value.trim();

    var users = localStorage.getItem("users");

    if (users === null) {
        alert("No accounts found!");
        return;
    }

    users = JSON.parse(users);

    var foundUser = null;

    for (var i = 0; i < users.length; i++) {
        if (users[i].email === email && users[i].password === password) {
            foundUser = users[i];
            break;
        }
    }

    if (foundUser !== null) {
        localStorage.setItem("loggedIn", "true");
        localStorage.setItem("loggedInUser", foundUser.username);
        localStorage.setItem("loggedInUserEmail", foundUser.email);
        alert("Welcome " + foundUser.username + "!");
        window.location.href = "home.html";
    } else {
        alert("Invalid login credentials!");
    }
};

renderUsersTable();
