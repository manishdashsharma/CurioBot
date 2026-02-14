# CurioBot — Frontend

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 7 |
| Styling | Tailwind CSS 4 |
| Animations | Framer Motion |
| Icons | Lucide React |
| HTTP Client | Axios |
| Routing | React Router DOM v7 |
| Fonts | Fredoka (headings), Nunito (body) |

## Project Structure

```
client/src/
├── main.jsx                     # App entry point
├── App.jsx                      # Router setup
├── api.js                       # Axios instance (backend API calls)
├── index.css                    # Global styles, Tailwind config, theme
├── pages/
│   ├── LandingPage.jsx          # Home page with login
│   └── Dashboard.jsx            # Main chat dashboard
└── components/
    ├── LoginModal.jsx            # Email registration / consent modal
    ├── ChatInterface.jsx         # Active chat conversation UI
    └── HistoryList.jsx           # Past chat history sidebar
```

## Pages

| Route | Page | Description |
|---|---|---|
| `/` | Landing Page | Introduction to CurioBot with login modal |
| `/dashboard` | Dashboard | Chat interface, provider selection, topic picker, chat history |

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install dependencies

```bash
cd client
npm install
```

### Configure API URL

Edit `src/api.js` and set the `baseURL` to your backend:

```js
const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
});
```

### Run the dev server

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

### Build for production

```bash
npm run build
npm run preview
```

## Theme

The app uses a custom color palette defined in `index.css`:

| Variable | Color | Usage |
|---|---|---|
| `--color-bg` | `#FAF9F6` | Page background |
| `--color-primary` | `#FFB347` | Buttons, highlights |
| `--color-secondary` | `#77DD77` | Success states, accents |
| `--color-accent` | `#FF6961` | Alerts, emphasis |
| `--color-text` | `#2D3436` | Body text |
