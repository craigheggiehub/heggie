# HeggieHub

Welcome to HeggieHub, Craig Heggie's personal website and project showcase. This application is built using modern web technologies to provide a dynamic and engaging user experience.

## Overview

HeggieHub serves as a central place to:
- Showcase personal projects ("Features") and useful web tools ("Useful Tools").
- Display a personal photo gallery.
- Feature a dynamic, AI-enhanced biography.

## Technologies Used

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **UI Library**: [React](https://reactjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **AI Integration**: [Genkit](https://firebase.google.com/docs/genkit) (using Google AI)
- **Database & Storage**: [Firebase Firestore](https://firebase.google.com/docs/firestore) & [Firebase Storage](https://firebase.google.com/docs/storage)
- **Deployment**: Likely Netlify (based on project URLs)

## Core Features

- **Theme Toggle**: Switch between light and dark modes. User preference is saved.
- **AI-Enhanced Bio**: The biography section dynamically cycles through various descriptions, some potentially enhanced by AI (though the current implementation uses a static list and cycles client-side). An AI flow (`enhance-bio`) exists to fetch and enhance a LinkedIn bio.
- **Project Showcase**: Separate sections for "Features" (personal apps) and "Useful Tools" (external web tools), displayed in alphabetical order using responsive cards with icons, descriptions, tags, and links.

## Getting Started

### Prerequisites

- Node.js (v18 or later recommended)
- npm or yarn

### Environment Variables

Create a `.env.local` file in the root directory and add the following variables:

```env
# Firebase Configuration (Get these from your Firebase project settings)
NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID

# Google Generative AI API Key (For Genkit)
# Get this from Google AI Studio: https://aistudio.google.com/app/apikey
GOOGLE_GENAI_API_KEY=YOUR_GOOGLE_AI_API_KEY
```

**Important:** Obtain Firebase credentials by setting up a Firebase project. Get the Google GenAI API key from Google AI Studio.

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd heggie-app
    ```
2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    ```

### Running the Development Server

1.  Start the Next.js development server:
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    The application will be available at `http://localhost:9002`.

2.  (Optional) Start the Genkit development server for AI flow testing:
    ```bash
    npm run genkit:dev
    ```
    This runs the Genkit development UI, typically accessible at `http://localhost:4000`.

## Where the content is stored

There is no admin page. The content lives in the code.

- The projects and tools are in `src/data/projects.ts`. Change that file, then commit and push. Netlify builds the site again and the live site shows the change.
- Screenshots are in `public/shots/<slug>/`. The file `src/data/projects.ts` sets the pictures for each project with `shotSlugs` and `shotCounts`.
- To add a project, add an entry to `allTheProjects` in `src/data/projects.ts`. To change a picture, change the list in `public/shots/`.
- The list of titles in `playAreaProjectTitles` sets which projects sit in the Play area tab.

## Project Structure

- `src/app/`: Next.js App Router pages and layouts.
- `src/components/`: Reusable React components (including ShadCN UI).
- `src/data/`: Static data like project definitions.
- `src/lib/`: Utility functions.
- `src/hooks/`: Custom React hooks.
- `src/types/`: TypeScript type definitions.
- `src/ai/`: Genkit configuration and AI flows.
- `src/services/`: External service integrations (e.g., LinkedIn).
- `public/`: Static assets.
