// Authentication JavaScript

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const showSignupBtn = document.getElementById('showSignup');
    const showLoginBtn = document.getElementById('showLogin');
    const loginFormElement = document.getElementById('loginFormElement');
    const signupFormElement = document.getElementById('signupFormElement');
    const loginError = document.getElementById('loginError');
    const signupError = document.getElementById('signupError');

    // Check if user is already logged in
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        window.location.href = 'dashboard.html';
    }

    // Switch to signup form
    showSignupBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.remove('active');
        signupForm.classList.add('active');
        clearErrors();
    });

    // Switch to login form
    showLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        signupForm.classList.remove('active');
        loginForm.classList.add('active');
        clearErrors();
    });

    // Handle signup
    signupFormElement.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim().toLowerCase();
        const rollNo = document.getElementById('signupRollNo').value.trim();
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;

        // Validation
        if (!name || !email || !rollNo || !password || !confirmPassword) {
            showError(signupError, 'All fields are required');
            return;
        }

        if (!isValidEmail(email)) {
            showError(signupError, 'Please enter a valid email address');
            return;
        }

        if (password.length < 6) {
            showError(signupError, 'Password must be at least 6 characters long');
            return;
        }

        if (password !== confirmPassword) {
            showError(signupError, 'Passwords do not match');
            return;
        }

        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const userExists = users.find(user => user.email === email);

        if (userExists) {
            showError(signupError, 'User with this email already exists');
            return;
        }

        // Create new user
        const newUser = {
            id: generateId(),
            name: name,
            email: email,
            rollNo: rollNo,
            password: password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        // Show success message
        showSuccess(signupError, 'Account created successfully! Redirecting to login...');
        
        // Clear form
        signupFormElement.reset();
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
            signupForm.classList.remove('active');
            loginForm.classList.add('active');
            clearErrors();
        }, 2000);
    });

    // Handle login
    loginFormElement.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;

        // Validation
        if (!email || !password) {
            showError(loginError, 'All fields are required');
            return;
        }

        // Check credentials
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            showError(loginError, 'Invalid email or password');
            return;
        }

        // Login successful
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        // Show success and redirect
        showSuccess(loginError, 'Login successful! Redirecting...');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    });

    // Helper functions
    function showError(element, message) {
        element.textContent = message;
        element.classList.add('active');
        element.style.background = 'rgba(239, 68, 68, 0.1)';
        element.style.color = '#ef4444';
    }

    function showSuccess(element, message) {
        element.textContent = message;
        element.classList.add('active');
        element.style.background = 'rgba(16, 185, 129, 0.1)';
        element.style.color = '#10b981';
    }

    function clearErrors() {
        loginError.classList.remove('active');
        signupError.classList.remove('active');
        loginError.textContent = '';
        signupError.textContent = '';
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function generateId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
});
