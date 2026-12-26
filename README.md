# ctey-docs

Personal documentation and portfolio site showcasing my projects, skills, and expertise in web development, mobile development, and machine learning.

## About

This site serves as a comprehensive portfolio and documentation hub featuring:

- **Web Applications**: Attendance systems, note-taking apps, job finding platforms, and more
- **Mobile Applications**: Pocket No, SnapPosts, Password Game
- **macOS Applications**: Neko, a free menu bar kitten
- **Machine Learning Projects**: Anime Face GAN, wildlife prediction models
- **Educational Projects**: Jomnouy - AI-powered National Baccalaureate prep platform

Built with [Next.js](https://nextjs.org/) and [Fumadocs](https://fumadocs.dev/) for a modern, fast documentation experience.

## Getting Started

Install dependencies:

```bash
pnpm install
```

Run the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

- `content/docs/`: MDX documentation files for all projects
- `src/lib/source.ts`: Content source adapter configuration
- `src/lib/projects.ts`: The project list, read from the content folders, and the face each project wears
- `src/lib/faces.ts`: The shapes of the faces
- `src/app/(home)`: Landing page
- `src/app/docs`: Projects, write-ups and contact page
- `src/app/og`: Share images
- `src/app/api/search/route.ts`: Search functionality
- `src/components/kitten/`: The sky, cards and page layouts
- `src/gpu/fur/`: The WebGPU fur, built on [vgpu](https://github.com/vercel-labs/vgpu)

The one-line descriptions on the projects page come from the cards in `content/docs/projects/index.mdx`.

## Contact

- 📧 Email: [hello@ctey.dev](mailto:hello@ctey.dev)
- 💻 GitHub: [@chinteyley](https://github.com/chinteyley)
- 💼 LinkedIn: [chinteyley](https://www.linkedin.com/in/chinteyley)
- 🐦 Twitter/X: [@kimteyley](https://x.com/kimteyley)

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Fumadocs](https://fumadocs.dev/)
