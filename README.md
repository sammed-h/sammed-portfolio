# Sammed Hunchimare | Portfolio

Personal portfolio website of **Sammed Hunchimare**, a Front-End Developer based in Bengaluru, India, with 4+ years of experience building products across fintech, SaaS and e-commerce.

🔗 **Live:** [your-domain.com](https://your-domain.com)

![Portfolio preview](./public/preview.png)

## ✨ Highlights

- **Cinematic hero intro:** a GSAP-powered text intro that sets the tone immediately
- **Particle portrait:** a 3D particle portrait rendered with Three.js, React Three Fiber and custom GLSL shaders, which assembles from a stipple image
- **Interactive physics:** particles react to cursor movement
- **Responsive:** works across mobile, tablet and desktop
- **Fast:** built on the Next.js App Router with optimized assets

## 🛠 Tech Stack

| Area | Tools |
| --- | --- |
| Framework | Next.js, React |
| Language | JavaScript / TypeScript |
| Styling | Tailwind CSS |
| Animation | GSAP |
| 3D / Graphics | Three.js, React Three Fiber, GLSL |
| Deployment | Vercel |

## 📁 Project Structure

```
sammed-portfolio/
├── app/                 # Routes and layouts (App Router)
├── components/
│   ├── hero/            # Intro text + particle portrait
│   ├── sections/        # About, Experience, Projects, Contact
│   └── ui/              # Reusable UI pieces
├── shaders/             # GLSL vertex and fragment shaders
├── public/              # Images, fonts, portrait source
├── styles/              # Global styles
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18 or later
- npm, yarn or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/[your-username]/sammed-portfolio.git

# Move into the project
cd sammed-portfolio

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for production

```bash
npm run build
npm start
```

## ☁️ Deployment

Deployed on **Vercel**. Every push to `main` triggers an automatic deployment.

## 🧩 Sections

1. **Hero:** animated intro and particle portrait
2. **About:** who I am and what I do
3. **Experience:** ValueLeaf (BuddyLoan), Netraga Technologies, Littra Technologies
4. **Projects:** selected work
5. **Contact:** get in touch

## 📬 Contact

- **Email:** [your-email]
- **LinkedIn:** [your-linkedin-url]
- **GitHub:** [@your-username](https://github.com/[your-username])

## 📄 License

This project is licensed under the MIT License. See [LICENSE](./LICENSE) for details.
