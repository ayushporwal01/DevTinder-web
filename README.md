# DevTinder

- Create a Vite + React application
- Remove unnecesary code and create a hello world program
- Install Tailwind CSS
- Install Daisy UI
- Add NavBar Component to App.jsx
- Create a Separate Navbar.jsx file
- Install react router dom
- Create BrowserRouter > Routes > Route > =/Body > RouteChildren
- Create an Outlet in your Body Component
- Create a footer
- Create a Login Page
- Install axios
- CORS - install cors in backend => add cors middleware with configurations: origin, credentials: true
- Whenever you are making an api call so pass axios => { withCredentials: true }

- Install @reduxjs/toolkit and react-redux
- configureStore => Provider => createSlice => add reducer to store
- Add redux devtools in chrome
- login and see if your data is coming properly in the store
- NavBar should update as soon as user login
- Refactor your code to add a constants file + create a components folder
- You should not be able to access other routes without login
- If token is not present, redirect user to login page
- Logout Feature
- Get the feed and add it in the store
- Build userCard on feed
- Edit Profile Feature
- Show Toast Message on save of profile
- New Page - See all my connections
- New Page - See all my connection requests
- Feature: Accept/Reject Connection Requests
- Interested/Ignore user card from feed
- SignUp New User

# Remaining:

- Show Toast on Login if credentials are invalid
- Show Toast on Signup if user already exist in DB
- Feature: Left/Right swipe a profile on feed
- Responsiveness
- E2E Testing

# Deployment

- Signup on AWS
- Launch instance
- chmod 400 "DevTinder-secret.pem"
- ssh -i "DevTinder-secret.pem" ubuntu@ec2-16-176-198-227.ap-southeast-2.compute.amazonaws.com
- Install node version 23.13.0
- Git clone
- Frontend
  - cd DevTinder-web
  - npm install -> installs dependencies
  - npm run build
  - sudo apt update
  - sudo apt install nginx
  - sudo systemctl start nginx
  - sudo systemctl enable nginx
  - Copy code from dist to /var/www/html/
  - sudo scp -r dist/\* /var/www/html/
  - Enable port:80 on your instance
- Backend
  - updated DB password
  - cd DevTinder
  - npm install
  - Allow EC2 IP on MongoDB Atlas
  - Enable port:7777 on your instance
  - npm install pm2 -g
  - pm2 start npm -- start
  - pm2 logs, pm2 list, pm2 flush <name>, pm2 stop <name>, pm2 delete <name>
  - pm2 start npm --name "DevTinder-Backend" -- start
  - config nginx - sudo nano /etc/nginx/sites-available/api-proxy
  - enable api proxy config - sudo ln -s /etc/nginx/sites-available/api-proxy /etc/nginx/sites-enabled/
  - Test nginx config - sudo nginx -t
  - restart nginx - sudo systemctl restart/reload nginx
  - Modify the BASE_URL in frontend to "/api"

Frontend = http://16.176.198.227/
Backend = http://16.176.198.227:7777/

Domain = devtinder.com => 16.176.198.227

Frontend = devtinder.com
Backend = devtinder.com:7777 => devtinder.com/api

# Nginx config :

server {
  listen 80;
  server_name 16.176.198.227;

  root /var/www/html;
  index index.html;

  location / {
    try_files $uri /index.html;
  }

  location /api/ {
    proxy_pass http://127.0.0.1:7777/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}

# Adding Custom Name

  - purchased a domain name from goDaddy
  - signup on cloudflare & add a new domain name
  - change the nameservers on goDaddy and point it to cloudflare
  - wait till your nameservers are updated ~ 15mins
  - DNS record: A devtinder.in 