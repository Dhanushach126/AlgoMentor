# 🧠 AlgoMentor

**AlgoMentor** is an AI-powered Data Structures and Algorithms (DSA) tutor that helps developers move past raw solution memorization. It dissects complex coding challenges into interactive, interview-focused micro-lessons with step-by-step dry runs, brute-to-optimal approach comparisons, and clean multi-language code templates.

---

## ✨ Key Features

*   **🔍 AI-Powered DSA Deconstruction**
    *   Paste problem URLs from major coding platforms (**LeetCode**, **HackerRank**, **CodeChef**, **Codeforces**) or copy-paste text statements manually.
    *   Deconstructs problem statements to reveal core DSA patterns, real interview frequency statistics, and prerequisite concepts.
*   **📊 Brute-to-Optimal Approach Compare**
    *   Compares **Brute Force**, **Better**, and **Optimal** approaches side-by-side.
    *   Includes clear Time/Space complexity indicators, Logic Intuitions, and Advantages vs. Limitations comparisons.
*   **🛣️ Custom Vertical Timeline Steps**
    *   Highlights the exact algorithmic roadmap step-by-step (initialized variables, loop conditions, pointers movement, termination constraints).
    *   Premium vertical timeline interface with interactive hover state highlights.
*   **📋 Interactive Execution Trace (Dry Run)**
    *   Visual walkthrough tables demonstrating data structure states (stack/heap, two pointers, map states) step-by-step as variables mutate.
*   **💻 Code Playground & Language Switcher**
    *   Production-ready, fully commented implementations in **8+ popular programming languages** (Python, Java, C++, Go, TypeScript, JavaScript, C#, Rust, and more).
    *   LeetCode-inspired interactive code editor with syntax helpers, copy clipboard features, and language reset.
*   **📝 Revision Cheat Sheets & Interview Prep**
    *   Summarizes key formulas, common student pitfalls, memory tricks, and interviewer tips.
    *   Curates **5–8 advanced interview follow-up questions & answers** focusing on alternative data structures and edge case trade-offs.
*   **🖨️ Premium PDF Export**
    *   Clean print layouts optimized for physical note-taking or offline study.

---

## 🛠️ Technology Stack

*   **Frontend & Routing**: [Next.js 14](https://nextjs.org/) (App Router), React 18
*   **Programming Language**: TypeScript
*   **Database & ORM**: PostgreSQL database mapped via [Prisma ORM](https://www.prisma.io/)
*   **Styling**: Tailwind CSS & Vanilla CSS transitions (supporting responsive side-by-side & stacked columns)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Authentication**: [NextAuth.js](https://next-auth.js.org/) (Credential sign-ins & OAuth providers support)
*   **AI Engine**: Groq API Cluster powered by the lightning-fast **Llama 3.3 70B** model

---

## 🚀 Local Installation & Setup

Follow these steps to set up AlgoMentor on your local machine.

### Prerequisites

*   Node.js (v18.x or later recommended)
*   PostgreSQL instance (e.g. Aiven, Neon, or local database)
*   Groq API Key (Sign up at [console.groq.com](https://console.groq.com/))

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Dhanushach126/AlgoMentor.git
cd AlgoMentor
npm install
```

### 2. Environment Configurations

Create a `.env` file in the root directory based on the `.env.example`:

```env
# Database Connections
DATABASE_URL="postgresql://user:password@host:port/dbname?sslmode=require"
DIRECT_URL="postgresql://user:password@host:port/dbname?sslmode=require"

# Groq LLM API Credentials
GROQ_API_KEY="your_groq_api_key_here"

# NextAuth Authentication Config
# Generate a secure key using: openssl rand -base64 32
AUTH_SECRET="your_nextauth_jwt_signing_secret"
NEXTAUTH_URL="http://localhost:3000"

# Optional: OAuth credentials for Google & GitHub logins
GITHUB_ID=""
GITHUB_SECRET=""
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

### 3. Setup Database Schema (Prisma)

Generate the Prisma Client and deploy the PostgreSQL database migrations:

```bash
# Generate the Prisma Client
npx prisma generate

# Sync the database schema
npx prisma db push
```

### 4. Run the Development Server

Start the local development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to start importing your DSA challenges!

---

## 📂 Project Structure

```text
AlgoMentor/
├── prisma/
│   └── schema.prisma        # Database schema models (User, Question, Solution, Approach, etc.)
├── src/
│   ├── app/
│   │   ├── api/             # API routes (Auth, Favorites, History, AI Analyze, On-demand Code Gen)
│   │   ├── auth/            # Auth pages (Sign-in / Sign-up)
│   │   ├── dashboard/       # Saved questions overview library
│   │   ├── favorites/       # Bookmarked questions
│   │   ├── history/         # User's recent analysis log history
│   │   ├── questions/
│   │   │   ├── new/         # Import/Parse problem page
│   │   │   └── [id]/        # Interactive breakdown & playground details page
│   │   ├── globals.css      # Core styles & Tailwind directives
│   │   └── layout.tsx       # Root wrapper & Navbar hooks
│   ├── components/          # Reusable components (Navbar, Providers, etc.)
│   └── lib/                 # Core utilities (Auth, DB connection pool, Rate-limiting logic)
```

---

## 🤝 Contributing

Contributions are welcome! If you find bugs or want to request a feature, please open an issue or submit a pull request.

1. Fork this repository.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
