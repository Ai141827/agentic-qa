// Get the password reset form from the HTML
const form = document.getElementById('password-reset-form');

// Get the message area from the HTML
const message = document.getElementById('message');

// Listen for form submission
form.addEventListener('submit', function (event) {

    // Prevent the browser from refreshing the page
    event.preventDefault();

    // Get the email entered by the user
    const email = document.getElementById('email').value;

    // Send the email address to the backend API
    fetch('http://localhost:3000/api/password-reset', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: email
        })
    })
        .then(response => response.json())
        .then(data => {

            // Display the message returned by the backend
            message.textContent = data.message;

            // Apply the appropriate message styling
            if (data.message === 'Password reset link has been sent!') {
                message.className = 'success';
            } else {
                message.className = 'error';
            }

        })
        .catch(error => {
            console.error('Error communicating with backend:', error);
            message.textContent = 'Unable to process your request. Please try again.';
            message.className = 'error';
        });


});