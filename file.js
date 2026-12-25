const wrapper = document.querySelector('.wrapper');
const registerLink = document.querySelector('.register-link');
const loginLink = document.querySelector('.login-link');
const loginForm = document.querySelector('#login-form');
const registerForm = document.querySelector('#register-form');

registerLink.addEventListener('click', (event) => {
    event.preventDefault();
    wrapper.classList.add('active');
});

loginLink.addEventListener('click', (event) => {
    event.preventDefault();
    wrapper.classList.remove('active');
});

document.querySelectorAll('.password-toggle').forEach((button) => {
    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.passwordTarget);
        const isHidden = input.type === 'password';

        input.type = isHidden ? 'text' : 'password';
        button.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    });
});

loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = document.querySelector('#login-message');
    const submitButton = loginForm.querySelector('button[type="submit"]');

    message.textContent = '';
    submitButton.disabled = true;

    fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: document.querySelector('#login-username').value,
            password: document.querySelector('#login-password').value
        })
    })
        .then(async (response) => {
            const result = await response.json();

            if (!response.ok) {
                message.textContent = result.message || 'Sign-in failed.';
                return;
            }

            message.textContent = result.message;
        })
        .catch(() => {
            message.textContent = 'Unable to reach the sign-in server. Start the local server and try again.';
        })
        .finally(() => {
            submitButton.disabled = false;
        });
});

registerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    document.querySelector('#register-message').textContent = 'Registration is not connected to the local sign-in demo.';
});
    