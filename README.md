# Motion Graphics Studio

A cloud-friendly Motion Canvas project for building polished 2D motion graphics.

## What's included

- Motion Canvas editor and live preview.
- Official FFmpeg exporter for MP4 output.
- A starter intro animation in `src/scenes/intro.tsx`.
- GitHub Actions validation on every push and pull request.
- A small MCP server scaffold for project inspection and render-job preparation.

## Run the editor

Requires Node.js 20 or newer.

```bash
npm install
npm start
```

Open http://localhost:9000 in a browser. The editor preview updates when scene files change.

## Export an MP4

1. Open the editor's Video Settings panel.
2. Choose the **Video (FFmpeg)** exporter.
3. Set the output resolution and frame rate.
4. Press **RENDER** and wait for the MP4 export to finish.

The official exporter installs the FFmpeg integration with the project; see the Motion Canvas video-export guide:
https://motioncanvas.io/docs/rendering/video/

## Cloud status

GitHub Actions currently runs dependency installation and a production build as a safety check. It does **not** yet claim to render an MP4 automatically. Automated headless rendering is a separate next step because Motion Canvas starts exports through its browser editor/exporter workflow.

## Project structure

- `src/project.ts` — Motion Canvas project entry.
- `src/scenes/` — animation scenes.
- `mcp/server.ts` — local MCP tools for project inspection.
- `.github/workflows/validate.yml` — cloud validation workflow.

## No API key required for the starter

The animation editor and FFmpeg exporter work without an AI API key. AI-driven script generation can be connected later through an MCP client that supports this server.