### Hi, I'm Ayşe 👋

I'm a frontend and mobile developer (React, TypeScript, React Native). I build apps end to end: product decisions, interface, code, backend and the store listing. I also make games.
**Open to junior frontend and React Native roles.**
Management Information Systems graduate (Pamukkale University, June 2026), based in Türkiye.

**Portfolio:** [aysecetin.github.io](https://aysecetin.github.io) · **LinkedIn:** [ayseecetin](https://www.linkedin.com/in/ayseecetin/)

---

#### What I've built 

**[Tickstream](https://github.com/aysecetin/tickstream)** · *Next.js 16, React 19, TypeScript, Zustand* · [live demo](https://tickstream-azure.vercel.app)
A real-time crypto watchlist that stays smooth under a firehose of price updates. I built a naive version first and measured it (8.5–10 FPS at 1000 msg/s on a 6× slowed CPU), then optimized with per-frame batching and per-row subscriptions: 60 FPS and 19–27 ms latency. The README documents the decisions, a failed experiment and the limitations. CI runs 201 tests.

**[Color Gates Puzzle](https://colorgatespuzzle.com.tr)** · *TypeScript, Next.js, Capacitor, Phaser 3* · iOS build in App Review · source is private · [promo site](https://colorgatespuzzle.com.tr)
A timed sliding-block puzzle with 10,000 levels, inside the app. None of them are stored: a seeded generator builds each level from its number and a solver proves it can be cleared before it is shown. I also made a 0.8 MB HTML5 playable ad from the same game logic, a short demo of the game ([try the playable ad](https://colorgatespuzzle.com.tr/playable)), and the leaderboard runs on a Linux server I set up myself.

**[Daily Brew: Focus & Habits](https://github.com/aysecetin/daily-brew)** · *Expo, React Native, TypeScript, SQLite* · iOS build in App Review · source is private, [showcase here](https://github.com/aysecetin/daily-brew)
An offline-first habit tracker themed around pour-over coffee. I built the whole app: local SQLite data layer with migrations, background timer and notifications, AdMob with a consent flow, and EAS builds for iOS and Android.

**[DisasterAI](https://github.com/aysecetin/DisasterAI)** · *Python, FastAPI, GeoPandas, React, QLoRA*
My graduation project, supported by TÜBİTAK 2209-A. It turns GIS layers for earthquake, landslide and flood risk into a score a non-technical resident can understand, explains why the score is what it is, and routes them on foot to the nearest assembly area. The assistant runs offline on a Turkish Llama 8B model I fine-tuned with QLoRA.

**[Sanayi Cep](https://github.com/aysecetin/sanayi-cep)** · *React, TypeScript, Node.js* · [live demo](https://otoparca-bul.vercel.app)
A marketplace and shop-management prototype for auto spare-part shops, built during my Pro Yıldız internship. Every purchase is kept as its own stock batch and sales are costed FIFO, so a shop sees its real margin instead of an average.

#### Experience

- **Pro Yıldız Yazılım** · Software Intern · Jul–Aug 2026
- **NewMind AI** · AI Intern, LLM team · Aug–Sep 2025 · retrieval benchmarking, monitoring dashboards, internal tools

#### Tools I use most

TypeScript · React Native / Expo · Next.js · Python · Django · PostgreSQL / SQLite · Linux servers
