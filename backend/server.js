// Import Node.js built-in HTTP module
const http = require('http');
const fs = require('fs');
const path = require('path');

// Locate the frontend files
const publicDirectory = path.join(__dirname, '../demo-app/public');

// Mock database of registered users
const users = [
    {
        email: 'test@example.com'
    },
    {
        email: 'aileen@example.com'
    }
];

// Create the server
const server = http.createServer((req, res) => {

    
    // Set the response type
    res.setHeader('Content-Type', 'application/json');
    // Allow the frontend to communicate with the backend
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle browser CORS preflight requests
    if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
    }


    // Serve the frontend files when requested by the browser
    if (req.method === 'GET') {

        const fileName = req.url === '/'
            ? 'index.html'
            : path.basename(req.url);

        const filePath = path.join(publicDirectory, fileName);

        const contentTypes = {
            '.html': 'text/html',
            '.css': 'text/css',
            '.js': 'application/javascript'
        };

        fs.readFile(filePath, (error, content) => {

            if (error) {
                res.statusCode = 404;
                res.end('File not found');
                return;
            }

            const contentType = contentTypes[path.extname(filePath)];

            res.statusCode = 200;
            res.setHeader('Content-Type', contentType);
            res.end(content);

        });

        return;
    }


    // Store the data received from the frontend
    let body = '';

    // Collect incoming request data
    req.on('data', (chunk) => {
        body += chunk;
    });


    // Process the request after all data has arrived
    req.on('end', () => {

        // Handle password reset API request
        if (req.method === 'POST' && req.url === '/api/password-reset') {

            // Convert the incoming JSON text into a JavaScript object
            const data = JSON.parse(body);

            // Check whether the email exists in the mock database
            const user = users.find((user) => user.email === data.email);

            if (user) {

                res.statusCode = 200;

                res.end(JSON.stringify({
                    message: 'Password reset link has been sent!'
                }));

            } else {

                res.statusCode = 404;

                res.end(JSON.stringify({
                    message: 'Email address is not registered.'
                }));

            }

        } else {

            // Handle all other requests
            res.statusCode = 404;

            res.end(JSON.stringify({
                message: 'Endpoint not found'
            }));

        }
    });

});

// Start the server on port 3000
server.listen(3000, () => {
    console.log('Backend server running at http://localhost:3000');
});