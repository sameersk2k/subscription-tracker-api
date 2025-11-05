<h2 align="center">SUBDUB API</h2>
<h3 align="center">A Subscription Management System API</h3>

## 📋 <a name="table">Table of Contents</a>

1. 🤖 [Introduction](#introduction)
2. ⚙️ [Tech Stack](#tech-stack)
3. 🔋 [Features](#features)
4. 🤸 [Quick Start](#quick-start)
5. 🕸️ [Snippets (Code to Copy)](#snippets)
6. 🔗 [Assets](#links)
7. 🚀 [More](#more)

## <a name="introduction">🤖 Introduction</a>
Build a production-ready Subscription Management System API that handles real users and real business logic.

Authenticate users using JWTs, connect a database, create models and schemas, and integrate it with ORMs. Structure the architecture of your API to ensure scalability and seamless communication with the frontend.

## <a name="tech-stack">⚙️ Tech Stack</a>
- Node.js
- Express.js
- MongoDB

## <a name="features">🔋 Features</a>

👉 **Advanced Rate Limiting and Bot Protection**: with Arcjet that helps you secure the whole app.

👉 **Database Modeling**: Models and relationships using MongoDB & Mongoose.

👉 **JWT Authentication**: User CRUD operations and subscription management.

👉 **Global Error Handling**: Input validation and middleware integration.

👉 **Logging Mechanisms**: For better debugging and monitoring.

👉 **Email Reminders**: Automating smart email reminders with workflows using Upstash.

and many more, including code architecture and reusability

## <a name="quick-start">🤸 Quick Start</a>

Follow these steps to set up the project locally on your machine.

**Prerequisites**

Make sure you have the following installed on your machine:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/en)
- [npm](https://www.npmjs.com/) (Node Package Manager)

**Cloning the Repository**

```bash
git clone https://github.com/sameersk2k/SUBDUB-API.git
cd SUBDUB-API
```

**Installation**

Install the project dependencies using npm:

```bash
npm install
```

**Set Up Arcjet and UpStash**

We will use Arcject for bot prevention and rate limiting for our api. Don't worry its are free as our usecase will use free features.

Go on to the arcject website : https://arcjet.com/ and sign-up for free. Create a new project or they call is site and select platform as **Node.js+Express**
copy your **arcjet api key** to use in our env file and also install the arcjet package.

```bash
npm i @arcjet/node
```

Go on to the UpStash website: https://upstash.com/. We will use this for our workflows - sending emails to the users. 
It is free too as we will be using only local deployment. Go here https://upstash.com/docs/workflow/quickstarts/express and follow the instructions for Option 1.
This will give you your QStash's env vars used below.

```bash
npm install @upstash/workflow

npx @upstash/qstash-cli dev
```
Once the command runs successfully, you’ll see QSTASH_URL and QSTASH_TOKEN values in the console. Add these values to your .env file:

**Node Mailer**

We will use node mailer to send emails to the users but for that we need an email configures to send emails from.
We can use our gmail account. 

Make sure you have 2 step verification set-up and after that go into account setting of google and search for **App Passwords**
and then it will pop up to enter a app name and once you do that it will give you a password which will go into our env's EMAIL_PASSWORD and the EMAIL_USERNAME will the google email username of yours.

**Creating an Admin User to access admin only endpoints**

we will create a admin user in our **users** table in MongoDB so we can use endpoints that needs admin access.

when the app start it will create a admin user it not already exists using admin env in env file. Basically it will run a standalone script which is not the best way but its fine for learning purpose.


**Set Up Environment Variables**

Create a new file named `.env.development.local` in the root of your project and add the following content:

```env
# PORT
PORT=5500
SERVER_URL="http://localhost:5500"

# ENVIRONMENT
NODE_ENV=development

# DATABASE  (MONGO DB)
DB_URI=

# JWT AUTH
JWT_SECRET=
JWT_EXPIRES_IN="1d"

# ARCJET
ARCJET_KEY=
ARCJET_ENV="development"

# UPSTASH
QSTASH_URL=http://127.0.0.1:8080
QSTASH_TOKEN=

# NODEMAILER
EMAIL_USERNAME=
EMAIL_PASSWORD=

ADMIN_NAME=
ADMIN_PASSWORD=
ADMIN_EMAIL=
```

**Running the Project**

```bash
npm run dev
```

Open [http://localhost:5500](http://localhost:5500) in your browser or any HTTP client to test the project.
I suggest use HTTPIE (https://httpie.io/) is very user friendly.

## <a name="snippets">🕸️ Snippets</a>

<details>
Required:

- Name
- Email
- Password
<summary><code>Sign Up</code></summary>

![Alt text](assets/Sign-Up.png)

Save the token for future requests.
</details>

<details>
Required:

- Email
- Password
<summary><code>Sign In</code></summary>

![Alt text](assets/Sign-In.png)
</details>

<details>
Required:

- Bearer Token in Auth which we got after logging.
- Other details as shown in screenshot.
<summary><code>Create Subscription</code></summary>

![Alt text](assets/create_sub.png)
</details>

## Email Reminders

### Final Day Reminder
![Alt text](assets/final_rem.png)

### 7 Day Reminder
![Alt text](assets/seven_days_rem.png)

# Thank you!
