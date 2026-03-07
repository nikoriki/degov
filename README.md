# DISCONTINUED, LEFT IN GITHUB JUST FOR PEOPLE TO CHECK THE CODE.



# de.gov

### overview

de.gov is a high-performance league of legends skin management utility. engineered with electron and react, it provides a streamlined interface for managing client-side modifications. this software is designed for windows and is not affiliated with riot games.

### features

- automated skin synchronization and deployment
- custom mods with custom categories for each mod
- real-time game client detection
- integrated asset discovery and management
- advanced favorites and collection tracking
- localized interface support
- peer-to-peer sync capabilities

# warning

exalted skins do not WORK with the program, they MUST be added as a custom mod, guide in the discord.

### installation

download the executable from the releases page. for source-based installation:

```bash
pnpm install
npm run build:win
```

### development

to initialize the development environment:

1. install dependencies: `pnpm install`
2. launch development server: `npm run dev`
3. compile for production: `npm run build:win`

### configuration

application state is persisted in the local appdata directory. configuration options including language, paths, and themes are accessible through the internal settings interface.

### updates

the platform features an automated update mechanism to ensure compatibility with the latest game versions. update status is managed within the client.

### links

- repository: https://github.com/nikoriki/degov
- issue tracker: https://github.com/nikoriki/degov/issues
- release history: https://github.com/nikoriki/degov/releases
- discord https://discord.gg/6JuBtBQdCy
- original repo https://github.com/hoangvu12/bocchi

special thanks to https://github.com/hoangvu12 for making bocchi, as this is a modification of their program, including custom mods and continued support/updates.
