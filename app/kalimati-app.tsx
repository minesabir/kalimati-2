"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type TabId = "home" | "learn" | "homework" | "library" | "progress";
type ModuleId =
  | "letters"
  | "numbers"
  | "words"
  | "verbs"
  | "sentences"
  | "conversations"
  | "stories"
  | "games";

type LearningModule = {
  id: ModuleId;
  title: string;
  arabic: string;
  description: string;
  symbol: string;
  tone: string;
  progress: number;
  lessons: number;
  minutes: number;
  item: {
    arabic: string;
    transliteration: string;
    meaning: string;
    options: string[];
  };
};

type HomeworkTask = {
  id: string;
  title: string;
  arabic: string;
  detail: string;
  kind: "trace" | "copy" | "review";
  completed: boolean;
};

type LearnerState = {
  xp: number;
  streak: number;
  completedModules: ModuleId[];
  homework: HomeworkTask[];
  favorites: string[];
  revision: string[];
  questions: string[];
  bookedSession: string | null;
};

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const MODULES: LearningModule[] = [
  {
    id: "letters",
    title: "Arabic letters",
    arabic: "الحُرُوف",
    description: "Meet every sound and shape",
    symbol: "أ",
    tone: "coral",
    progress: 68,
    lessons: 28,
    minutes: 6,
    item: {
      arabic: "أَسَد",
      transliteration: "asad",
      meaning: "lion",
      options: ["lion", "moon", "book"],
    },
  },
  {
    id: "numbers",
    title: "Numbers",
    arabic: "الأَرْقَام",
    description: "Count, recognise, and write",
    symbol: "١٢٣",
    tone: "yellow",
    progress: 45,
    lessons: 12,
    minutes: 5,
    item: {
      arabic: "ثَلَاثَة",
      transliteration: "thalātha",
      meaning: "three",
      options: ["five", "three", "one"],
    },
  },
  {
    id: "words",
    title: "Everyday words",
    arabic: "كَلِمَاتِي",
    description: "Build a useful vocabulary",
    symbol: "تُفَّاحَة",
    tone: "mint",
    progress: 32,
    lessons: 36,
    minutes: 7,
    item: {
      arabic: "تُفَّاحَة",
      transliteration: "tuffāḥa",
      meaning: "apple",
      options: ["apple", "orange", "bread"],
    },
  },
  {
    id: "verbs",
    title: "Action verbs",
    arabic: "الأَفْعَال",
    description: "See language in motion",
    symbol: "يَكْتُب",
    tone: "blue",
    progress: 18,
    lessons: 24,
    minutes: 7,
    item: {
      arabic: "يَكْتُب",
      transliteration: "yaktub",
      meaning: "he writes",
      options: ["he reads", "he writes", "he runs"],
    },
  },
  {
    id: "sentences",
    title: "Simple sentences",
    arabic: "الجُمَل",
    description: "Put your words together",
    symbol: "أنا",
    tone: "purple",
    progress: 8,
    lessons: 30,
    minutes: 8,
    item: {
      arabic: "أَنَا أُحِبُّ القِرَاءَة",
      transliteration: "anā uḥibbu al-qirāʾa",
      meaning: "I love reading",
      options: ["I love reading", "I have a book", "I go to school"],
    },
  },
  {
    id: "conversations",
    title: "Conversations",
    arabic: "مُحَادَثَات",
    description: "Speak in everyday moments",
    symbol: "مَرْحَبًا",
    tone: "peach",
    progress: 0,
    lessons: 20,
    minutes: 9,
    item: {
      arabic: "كَيْفَ حَالُكَ؟",
      transliteration: "kayfa ḥāluka?",
      meaning: "How are you?",
      options: ["What is your name?", "How are you?", "Where are you?"],
    },
  },
  {
    id: "stories",
    title: "Story garden",
    arabic: "الحِكَايَات",
    description: "Read and listen to little tales",
    symbol: "كَانَ",
    tone: "green",
    progress: 0,
    lessons: 18,
    minutes: 10,
    item: {
      arabic: "كَانَ هُنَاكَ عُصْفُورٌ صَغِير",
      transliteration: "kāna hunāka ʿuṣfūrun ṣaghīr",
      meaning: "There was a little bird",
      options: ["There was a little bird", "The cat was sleeping", "It was a sunny day"],
    },
  },
  {
    id: "games",
    title: "Play & practise",
    arabic: "أَلْعَاب",
    description: "Strengthen skills through play",
    symbol: "★",
    tone: "navy",
    progress: 12,
    lessons: 16,
    minutes: 5,
    item: {
      arabic: "قَمَر",
      transliteration: "qamar",
      meaning: "moon",
      options: ["sun", "star", "moon"],
    },
  },
];

const LIBRARY_ITEMS = [
  { id: "apple", type: "Word", arabic: "تُفَّاحَة", latin: "tuffāḥa", meaning: "apple", tone: "coral" },
  { id: "book", type: "Word", arabic: "كِتَاب", latin: "kitāb", meaning: "book", tone: "yellow" },
  { id: "moon", type: "Word", arabic: "قَمَر", latin: "qamar", meaning: "moon", tone: "blue" },
  { id: "write", type: "Verb", arabic: "يَكْتُب", latin: "yaktub", meaning: "he writes", tone: "mint" },
  { id: "read", type: "Verb", arabic: "يَقْرَأ", latin: "yaqraʾ", meaning: "he reads", tone: "purple" },
  { id: "hello", type: "Phrase", arabic: "مَرْحَبًا", latin: "marḥaban", meaning: "hello", tone: "peach" },
  { id: "how", type: "Phrase", arabic: "كَيْفَ حَالُكَ؟", latin: "kayfa ḥāluka?", meaning: "How are you?", tone: "green" },
  { id: "reading", type: "Sentence", arabic: "أَنَا أُحِبُّ القِرَاءَة", latin: "anā uḥibbu al-qirāʾa", meaning: "I love reading", tone: "navy" },
];

const INITIAL_STATE: LearnerState = {
  xp: 1240,
  streak: 7,
  completedModules: [],
  homework: [
    {
      id: "trace-alif",
      title: "Trace the letter",
      arabic: "أ أ أ",
      detail: "Follow the guide, then write it once by yourself.",
      kind: "trace",
      completed: false,
    },
    {
      id: "copy-book",
      title: "Copy the word",
      arabic: "كِتَاب",
      detail: "Say each sound quietly while you write.",
      kind: "copy",
      completed: false,
    },
    {
      id: "review-fruit",
      title: "Quick review",
      arabic: "تُفَّاحَة",
      detail: "Listen, read, and remember today’s new word.",
      kind: "review",
      completed: true,
    },
  ],
  favorites: ["apple", "hello"],
  revision: ["moon", "write"],
  questions: ["When do I use ة instead of ت؟"],
  bookedSession: null,
};

const NAV_ITEMS: Array<{ id: TabId; label: string; symbol: string }> = [
  { id: "home", label: "Home", symbol: "⌂" },
  { id: "learn", label: "Learn", symbol: "✦" },
  { id: "homework", label: "Notebook", symbol: "▤" },
  { id: "library", label: "My Library", symbol: "▣" },
  { id: "progress", label: "Progress", symbol: "◉" },
];

function WritingPad({ guide }: { guide: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  const prepareCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(bounds.height * ratio);
    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 6;
    context.strokeStyle = "#183153";
  }, []);

  useEffect(() => {
    prepareCanvas();
    window.addEventListener("resize", prepareCanvas);
    return () => window.removeEventListener("resize", prepareCanvas);
  }, [prepareCanvas]);

  const point = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  };

  const start = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    drawing.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    const context = event.currentTarget.getContext("2d");
    const p = point(event);
    context?.beginPath();
    context?.moveTo(p.x, p.y);
  };

  const move = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const context = event.currentTarget.getContext("2d");
    const p = point(event);
    context?.lineTo(p.x, p.y);
    context?.stroke();
  };

  const stop = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    drawing.current = false;
    event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    canvas.getContext("2d")?.clearRect(0, 0, bounds.width, bounds.height);
  };

  return (
    <div className="writing-pad">
      <span className="writing-guide" dir="rtl" lang="ar">
        {guide}
      </span>
      <canvas
        ref={canvasRef}
        aria-label={"Writing area for " + guide}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
      />
      <button className="clear-pad" type="button" onClick={clear}>
        Clear
      </button>
    </div>
  );
}

export function KalimatiApp() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [state, setState] = useState<LearnerState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [lesson, setLesson] = useState<LearningModule | null>(null);
  const [lessonStep, setLessonStep] = useState(0);
  const [answer, setAnswer] = useState("");
  const [answerStatus, setAnswerStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [homeworkTask, setHomeworkTask] = useState<HomeworkTask | null>(null);
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState(0);
  const [bookingChoice, setBookingChoice] = useState("Conversation practice");
  const [bookingSlot, setBookingSlot] = useState("Saturday · 10:30");
  const [libraryFilter, setLibraryFilter] = useState("All");
  const [librarySearch, setLibrarySearch] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [speaking, setSpeaking] = useState("");
  const [toast, setToast] = useState("");
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const hydrationTimer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("kalimati-progress-v1");
        if (saved) setState({ ...INITIAL_STATE, ...JSON.parse(saved) });
      } catch {
        // A fresh local profile is a safe fallback when browser storage is unavailable.
      }
      setHydrated(true);
    }, 0);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register(`${BASE_PATH}/sw.js`).catch(() => undefined);
    }

    const captureInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", captureInstall);
    return () => {
      window.clearTimeout(hydrationTimer);
      window.removeEventListener("beforeinstallprompt", captureInstall);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem("kalimati-progress-v1", JSON.stringify(state));
  }, [hydrated, state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const speakArabic = (text: string) => {
    if (!("speechSynthesis" in window)) {
      setToast("Arabic audio is not available in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    utterance.voice =
      voices.find((voice) => voice.lang.toLowerCase().startsWith("ar")) ?? null;
    utterance.lang = utterance.voice?.lang ?? "ar-SA";
    utterance.rate = 0.72;
    utterance.pitch = 1.02;
    utterance.onstart = () => setSpeaking(text);
    utterance.onend = () => setSpeaking("");
    utterance.onerror = () => setSpeaking("");
    window.speechSynthesis.speak(utterance);
  };

  const openLesson = (module: LearningModule) => {
    setLesson(module);
    setLessonStep(0);
    setAnswer("");
    setAnswerStatus("idle");
  };

  const checkAnswer = (choice: string) => {
    if (!lesson) return;
    setAnswer(choice);
    const correct = choice === lesson.item.meaning;
    setAnswerStatus(correct ? "correct" : "wrong");
    if (correct) speakArabic(lesson.item.arabic);
  };

  const finishLesson = () => {
    if (!lesson) return;
    const alreadyCompleted = state.completedModules.includes(lesson.id);
    const newTask: HomeworkTask = {
      id: lesson.id + "-" + Date.now(),
      title: lesson.id === "letters" ? "Trace today’s letter" : "Copy today’s Arabic",
      arabic: lesson.item.arabic,
      detail: "This exercise was added automatically from your completed lesson.",
      kind: lesson.id === "letters" || lesson.id === "numbers" ? "trace" : "copy",
      completed: false,
    };
    setState((current) => ({
      ...current,
      xp: current.xp + (alreadyCompleted ? 10 : 40),
      completedModules: alreadyCompleted
        ? current.completedModules
        : [...current.completedModules, lesson.id],
      homework: [newTask, ...current.homework].slice(0, 8),
    }));
    setLesson(null);
    setToast("Lesson complete — +40 XP and new homework added!");
  };

  const continueLesson = () => {
    if (lessonStep < 2) {
      setLessonStep((step) => step + 1);
      setAnswer("");
      setAnswerStatus("idle");
    } else {
      finishLesson();
    }
  };

  const completeHomework = () => {
    if (!homeworkTask) return;
    setState((current) => ({
      ...current,
      xp: current.xp + (homeworkTask.completed ? 0 : 15),
      homework: current.homework.map((task) =>
        task.id === homeworkTask.id ? { ...task, completed: true } : task,
      ),
    }));
    setHomeworkTask(null);
    setToast("Beautiful work — notebook exercise complete!");
  };

  const toggleListItem = (list: "favorites" | "revision", id: string) => {
    setState((current) => {
      const values = current[list];
      return {
        ...current,
        [list]: values.includes(id)
          ? values.filter((value) => value !== id)
          : [...values, id],
      };
    });
  };

  const addQuestion = () => {
    const value = newQuestion.trim();
    if (!value) return;
    setState((current) => ({ ...current, questions: [...current.questions, value] }));
    setNewQuestion("");
    setToast("Question saved for your teacher.");
  };

  const installApp = async () => {
    if (!installPrompt) {
      setToast("Use your browser menu and choose “Add to Home Screen”.");
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallPrompt(null);
    setToast(choice.outcome === "accepted" ? "Kalimati is ready on your Home Screen!" : "You can install Kalimati whenever you’re ready.");
  };

  const moduleProgress = (module: LearningModule) =>
    Math.min(100, module.progress + (state.completedModules.includes(module.id) ? 12 : 0));

  const completedHomework = state.homework.filter((task) => task.completed).length;
  const totalCourseProgress = Math.round(
    MODULES.reduce((sum, module) => sum + moduleProgress(module), 0) / MODULES.length,
  );

  const filteredLibrary = useMemo(() => {
    const term = librarySearch.trim().toLowerCase();
    return LIBRARY_ITEMS.filter((item) => {
      const matchesType =
        libraryFilter === "All" ||
        item.type === libraryFilter ||
        (libraryFilter === "Favourites" && state.favorites.includes(item.id)) ||
        (libraryFilter === "Revise" && state.revision.includes(item.id));
      const matchesSearch =
        !term ||
        item.arabic.includes(term) ||
        item.latin.toLowerCase().includes(term) ||
        item.meaning.toLowerCase().includes(term);
      return matchesType && matchesSearch;
    });
  }, [libraryFilter, librarySearch, state.favorites, state.revision]);

  const goTo = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to learning content
      </a>

      <aside className="sidebar" aria-label="Main navigation">
        <button className="brand" type="button" onClick={() => goTo("home")} aria-label="Kalimati home">
          <img src={`${BASE_PATH}/icon-192.png`} alt="" width="52" height="52" />
          <span>
            <strong>Kalimati</strong>
            <small lang="ar" dir="rtl">كَلِمَاتِي</small>
          </span>
        </button>

        <nav>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={activeTab === item.id ? "nav-item active" : "nav-item"}
              type="button"
              onClick={() => goTo(item.id)}
              aria-current={activeTab === item.id ? "page" : undefined}
            >
              <span className="nav-symbol" aria-hidden="true">{item.symbol}</span>
              <span>{item.label}</span>
              {item.id === "homework" && state.homework.some((task) => !task.completed) ? (
                <span className="nav-dot" aria-label="New homework" />
              ) : null}
            </button>
          ))}
        </nav>

        <div className="sidebar-reward">
          <span className="reward-star" aria-hidden="true">★</span>
          <div>
            <strong>{state.xp.toLocaleString()} XP</strong>
            <small>{1600 - state.xp > 0 ? 1600 - state.xp : 0} to next level</small>
          </div>
          <div className="mini-progress"><span style={{ width: Math.min(100, (state.xp / 1600) * 100) + "%" }} /></div>
        </div>

        <button className="learner-card" type="button" onClick={() => goTo("progress")}>
          <span className="avatar">M</span>
          <span><strong>Maya</strong><small>Little explorer · Level 4</small></span>
          <span aria-hidden="true">›</span>
        </button>
      </aside>

      <div className="app-stage">
        <header className="topbar">
          <button className="mobile-brand" type="button" onClick={() => goTo("home")}>
            <img src={`${BASE_PATH}/icon-192.png`} alt="" width="42" height="42" />
            <span>Kalimati</span>
          </button>
          <div className="breadcrumb">
            <span>My Arabic journey</span>
            <strong>{NAV_ITEMS.find((item) => item.id === activeTab)?.label}</strong>
          </div>
          <div className="top-actions">
            <button className="install-button" type="button" onClick={installApp}>
              <span aria-hidden="true">↓</span> Install app
            </button>
            <button className="icon-button" type="button" aria-label="Notifications" onClick={() => setToast("You’re all caught up!")}>
              <span aria-hidden="true">♧</span>
              <span className="notification-dot" />
            </button>
            <button className="avatar small-avatar" type="button" onClick={() => goTo("progress")} aria-label="Open Maya’s profile">M</button>
          </div>
        </header>

        <main id="main-content" tabIndex={-1}>
          {activeTab === "home" ? (
            <>
              <section className="welcome-line">
                <div>
                  <span className="eyebrow">MONDAY’S ADVENTURE</span>
                  <h1>Marḥaban, Maya! <span aria-hidden="true">👋</span></h1>
                  <p>Small steps, bright words. Your next Arabic adventure is ready.</p>
                </div>
                <div className="streak-pill"><span aria-hidden="true">◆</span><strong>{state.streak} day streak</strong><small>Best: 12 days</small></div>
              </section>

              <section className="hero-card">
                <div className="hero-copy">
                  <span className="hero-kicker">CONTINUE YOUR JOURNEY</span>
                  <h2>Words around me</h2>
                  <p>Listen, speak, and discover the Arabic words hiding in your everyday world.</p>
                  <div className="lesson-meta">
                    <span><b>6</b> min</span>
                    <span><b>8</b> activities</span>
                    <span><b>+40</b> XP</span>
                  </div>
                  <button className="primary-button light-button" type="button" onClick={() => openLesson(MODULES[2])}>
                    Continue lesson <span aria-hidden="true">→</span>
                  </button>
                </div>
                <div className="hero-art">
                  <div className="floating-word word-one"><span lang="ar" dir="rtl">كِتَاب</span><small>book</small></div>
                  <img
                    src={`${BASE_PATH}/images/kalimati-mascot.png`}
                    alt="A cheerful open book holding a pencil"
                  />
                  <div className="floating-word word-two"><span lang="ar" dir="rtl">قَلَم</span><small>pencil</small></div>
                </div>
                <div className="hero-progress" aria-label="Lesson 3 of 8"><span style={{ width: "37%" }} /></div>
              </section>

              <section className="stats-row" aria-label="Today’s progress">
                <article className="stat-card">
                  <span className="stat-icon coral-bg" aria-hidden="true">✦</span>
                  <div><small>Words learned</small><strong>47</strong><span>+5 this week</span></div>
                </article>
                <article className="stat-card">
                  <span className="stat-icon yellow-bg" aria-hidden="true">◌</span>
                  <div><small>Minutes practised</small><strong>86</strong><span>Great rhythm!</span></div>
                </article>
                <article className="stat-card">
                  <span className="stat-icon mint-bg" aria-hidden="true">✓</span>
                  <div><small>Homework done</small><strong>{completedHomework}/{state.homework.length}</strong><span>Keep going</span></div>
                </article>
              </section>

              <section className="section-block">
                <div className="section-heading">
                  <div><span className="eyebrow">YOUR PATH</span><h2>Keep exploring</h2></div>
                  <button className="text-button" type="button" onClick={() => goTo("learn")}>See all modules <span aria-hidden="true">→</span></button>
                </div>
                <div className="module-preview-grid">
                  {MODULES.slice(0, 4).map((module) => (
                    <button className="module-card" type="button" key={module.id} onClick={() => openLesson(module)}>
                      <span className={"module-visual " + module.tone} lang="ar" dir="rtl">{module.symbol}</span>
                      <span className="module-copy">
                        <small>{module.arabic}</small>
                        <strong>{module.title}</strong>
                        <span>{module.description}</span>
                      </span>
                      <span className="module-progress">
                        <span><i style={{ width: moduleProgress(module) + "%" }} /></span>
                        <small>{moduleProgress(module)}%</small>
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="home-grid">
                <div className="practice-panel">
                  <div className="section-heading compact">
                    <div><span className="eyebrow">QUICK PRACTICE</span><h2>Choose your superpower</h2></div>
                  </div>
                  <div className="practice-options">
                    <button type="button" onClick={() => { openLesson(MODULES[0]); setLessonStep(2); }}>
                      <span className="practice-symbol coral-bg" aria-hidden="true">✎</span>
                      <span><strong>Writing</strong><small>Trace today’s letters</small></span>
                      <b>5 min</b>
                    </button>
                    <button type="button" onClick={() => { openLesson(MODULES[5]); setLessonStep(0); }}>
                      <span className="practice-symbol blue-bg" aria-hidden="true">◖</span>
                      <span><strong>Speaking</strong><small>Listen and repeat</small></span>
                      <b>4 min</b>
                    </button>
                    <button type="button" onClick={() => openLesson(MODULES[7])}>
                      <span className="practice-symbol yellow-bg" aria-hidden="true">★</span>
                      <span><strong>Word game</strong><small>Match sounds and meaning</small></span>
                      <b>3 min</b>
                    </button>
                  </div>
                </div>

                <div className="teacher-panel">
                  <span className="premium-label">KALIMATI PLUS</span>
                  <div className="teacher-illustration" aria-hidden="true">؟</div>
                  <h2>Bring your questions to life</h2>
                  <p>Save tricky questions as you learn, then practise with a friendly Arabic teacher.</p>
                  <div className="question-count"><span>{state.questions.length}</span> question{state.questions.length === 1 ? "" : "s"} saved</div>
                  <button className="primary-button navy-button" type="button" onClick={() => setTeacherOpen(true)}>Meet a teacher <span aria-hidden="true">→</span></button>
                </div>
              </section>
            </>
          ) : null}

          {activeTab === "learn" ? (
            <section className="page-section">
              <div className="page-hero learn-hero">
                <div>
                  <span className="eyebrow">LEVEL 1 · FOUNDATIONS</span>
                  <h1>Your Arabic learning path</h1>
                  <p>Move at your own pace. Every sound, word, and story prepares the next step.</p>
                </div>
                <div className="overall-progress">
                  <div className="progress-ring" style={{ "--progress": totalCourseProgress + "%" } as React.CSSProperties}><span><strong>{totalCourseProgress}%</strong><small>complete</small></span></div>
                </div>
              </div>
              <div className="level-tabs" role="tablist" aria-label="Course levels">
                <button className="active" type="button" role="tab" aria-selected="true">Level 1 <span>Foundations</span></button>
                <button type="button" role="tab" aria-selected="false" onClick={() => setToast("Level 2 unlocks after Foundations.")}>Level 2 <span>Everyday Arabic</span></button>
                <button type="button" role="tab" aria-selected="false" onClick={() => setToast("Keep learning to unlock Level 3.")}>Level 3 <span>Confident speaker</span></button>
              </div>
              <div className="learning-grid">
                {MODULES.map((module, index) => (
                  <article className={"learning-card " + module.tone} key={module.id}>
                    <div className="learning-card-top">
                      <span className="step-number">{String(index + 1).padStart(2, "0")}</span>
                      <span className="lesson-count">{module.lessons} lessons</span>
                    </div>
                    <div className="learning-symbol" lang="ar" dir="rtl">{module.symbol}</div>
                    <small lang="ar" dir="rtl">{module.arabic}</small>
                    <h2>{module.title}</h2>
                    <p>{module.description}</p>
                    <div className="learning-progress"><span><i style={{ width: moduleProgress(module) + "%" }} /></span><b>{moduleProgress(module)}%</b></div>
                    <button type="button" onClick={() => openLesson(module)}>
                      {moduleProgress(module) ? "Continue" : "Start module"} <span aria-hidden="true">→</span>
                    </button>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {activeTab === "homework" ? (
            <section className="page-section">
              <div className="page-heading">
                <div><span className="eyebrow">MY HOMEWORK NOTEBOOK</span><h1>Practise it your way</h1><p>Exercises appear here automatically as you finish lessons.</p></div>
                <div className="notebook-score"><span aria-hidden="true">✓</span><div><strong>{completedHomework} complete</strong><small>{state.homework.length - completedHomework} waiting for you</small></div></div>
              </div>
              <div className="notebook-banner">
                <div>
                  <span className="eyebrow">TODAY’S LITTLE GOAL</span>
                  <h2>Complete two notebook exercises</h2>
                  <p>Handwriting helps your eyes, hand, and memory learn together.</p>
                </div>
                <div className="notebook-stamps" aria-label={completedHomework + " of 2 exercises complete"}>
                  <span className={completedHomework >= 1 ? "done" : ""}>1</span>
                  <i />
                  <span className={completedHomework >= 2 ? "done" : ""}>2</span>
                </div>
              </div>
              <div className="homework-grid">
                {state.homework.map((task) => (
                  <article className={task.completed ? "homework-card completed" : "homework-card"} key={task.id}>
                    <div className={"homework-icon " + task.kind}>{task.kind === "trace" ? "✎" : task.kind === "copy" ? "أ" : "↻"}</div>
                    <div className="homework-content">
                      <span className="task-kind">{task.kind}</span>
                      <h2>{task.title}</h2>
                      <div className="homework-arabic" lang="ar" dir="rtl">{task.arabic}</div>
                      <p>{task.detail}</p>
                    </div>
                    {task.completed ? (
                      <span className="completed-label">✓ Completed</span>
                    ) : (
                      <button className="secondary-button" type="button" onClick={() => setHomeworkTask(task)}>Open exercise</button>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {activeTab === "library" ? (
            <section className="page-section">
              <div className="page-heading">
                <div><span className="eyebrow">MY LIBRARY</span><h1>Everything you’ve learned</h1><p>Your personal collection grows with every completed lesson.</p></div>
                <div className="library-total"><strong>{LIBRARY_ITEMS.length}</strong><span>treasures collected</span></div>
              </div>
              <div className="library-tools">
                <label className="search-box">
                  <span aria-hidden="true">⌕</span>
                  <span className="sr-only">Search your library</span>
                  <input value={librarySearch} onChange={(event) => setLibrarySearch(event.target.value)} placeholder="Search Arabic, meaning, or sound…" />
                </label>
                <div className="filter-chips" role="group" aria-label="Filter library">
                  {["All", "Word", "Verb", "Phrase", "Sentence", "Favourites", "Revise"].map((filter) => (
                    <button className={libraryFilter === filter ? "active" : ""} type="button" key={filter} onClick={() => setLibraryFilter(filter)}>{filter}</button>
                  ))}
                </div>
              </div>
              {filteredLibrary.length ? (
                <div className="library-grid">
                  {filteredLibrary.map((item) => (
                    <article className="library-card" key={item.id}>
                      <div className={"library-letter " + item.tone} lang="ar" dir="rtl">{item.arabic}</div>
                      <span className="library-type">{item.type}</span>
                      <h2 lang="ar" dir="rtl">{item.arabic}</h2>
                      <p className="transliteration">{item.latin}</p>
                      <strong>{item.meaning}</strong>
                      <div className="library-actions">
                        <button className={speaking === item.arabic ? "speaking" : ""} type="button" onClick={() => speakArabic(item.arabic)} aria-label={"Hear " + item.arabic}><span aria-hidden="true">◖</span> Hear</button>
                        <button className={state.favorites.includes(item.id) ? "selected" : ""} type="button" onClick={() => toggleListItem("favorites", item.id)} aria-label="Toggle favourite"><span aria-hidden="true">♡</span></button>
                        <button className={state.revision.includes(item.id) ? "selected review" : ""} type="button" onClick={() => toggleListItem("revision", item.id)} aria-label="Toggle needs revision"><span aria-hidden="true">↻</span></button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state"><span aria-hidden="true">⌕</span><h2>No treasures found</h2><p>Try a different word or filter.</p></div>
              )}
            </section>
          ) : null}

          {activeTab === "progress" ? (
            <section className="page-section">
              <div className="page-heading">
                <div><span className="eyebrow">MY PROGRESS</span><h1>Look how far you’ve come!</h1><p>Every practice minute is building real Arabic confidence.</p></div>
                <button className="secondary-button print-button" type="button" onClick={() => window.print()}>Print progress report</button>
              </div>
              <div className="progress-dashboard">
                <article className="progress-summary">
                  <div className="progress-ring large" style={{ "--progress": totalCourseProgress + "%" } as React.CSSProperties}><span><strong>{totalCourseProgress}%</strong><small>Level 1</small></span></div>
                  <div><span className="eyebrow">OVERALL JOURNEY</span><h2>Foundations explorer</h2><p>You are building a strong base in letters, numbers, and everyday words.</p><div className="summary-chips"><span>★ {state.xp.toLocaleString()} XP</span><span>◆ {state.streak} day streak</span><span>✓ {state.completedModules.length + 9} lessons</span></div></div>
                </article>
                <article className="weekly-card">
                  <div className="card-title"><div><span className="eyebrow">THIS WEEK</span><h2>Practice rhythm</h2></div><strong>86 min</strong></div>
                  <div className="bar-chart" aria-label="Practice minutes: Monday 8, Tuesday 15, Wednesday 10, Thursday 18, Friday 12, Saturday 16, Sunday 7">
                    {[8, 15, 10, 18, 12, 16, 7].map((value, index) => <div key={index}><span style={{ height: value * 4 + "px" }} className={index === 3 ? "best" : ""}><b>{value}</b></span><small>{["M", "T", "W", "T", "F", "S", "S"][index]}</small></div>)}
                  </div>
                </article>
              </div>
              <div className="progress-lower">
                <article className="skills-card">
                  <div className="card-title"><div><span className="eyebrow">SKILLS</span><h2>Your growing powers</h2></div></div>
                  {[
                    ["Listening", 74, "coral"],
                    ["Pronunciation", 61, "yellow"],
                    ["Reading", 52, "mint"],
                    ["Writing", 43, "blue"],
                    ["Conversation", 26, "purple"],
                  ].map(([skill, value, tone]) => (
                    <div className="skill-row" key={skill}><span>{skill}</span><div><i className={String(tone)} style={{ width: value + "%" }} /></div><b>{value}%</b></div>
                  ))}
                </article>
                <article className="achievements-card">
                  <div className="card-title"><div><span className="eyebrow">ACHIEVEMENTS</span><h2>Badges earned</h2></div><span>4 of 12</span></div>
                  <div className="badges">
                    <div><span className="badge yellow-bg">★</span><strong>First word</strong><small>Learn 1 word</small></div>
                    <div><span className="badge coral-bg">◆</span><strong>On fire</strong><small>7 day streak</small></div>
                    <div><span className="badge mint-bg">✎</span><strong>Young writer</strong><small>5 exercises</small></div>
                    <div><span className="badge blue-bg">◖</span><strong>Good listener</strong><small>20 audio plays</small></div>
                    <div className="locked"><span className="badge">?</span><strong>Story star</strong><small>Complete a story</small></div>
                  </div>
                </article>
              </div>
            </section>
          ) : null}
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => (
          <button className={activeTab === item.id ? "active" : ""} type="button" key={item.id} onClick={() => goTo(item.id)} aria-current={activeTab === item.id ? "page" : undefined}>
            <span aria-hidden="true">{item.symbol}</span><small>{item.label === "My Library" ? "Library" : item.label}</small>
            {item.id === "homework" && state.homework.some((task) => !task.completed) ? <i /> : null}
          </button>
        ))}
      </nav>

      {lesson ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setLesson(null); }}>
          <section className="lesson-modal" role="dialog" aria-modal="true" aria-labelledby="lesson-title">
            <header className="modal-header">
              <button className="close-button" type="button" onClick={() => setLesson(null)} aria-label="Close lesson">×</button>
              <div className="lesson-stepper" aria-label={"Step " + (lessonStep + 1) + " of 3"}>{[0, 1, 2].map((step) => <span className={step <= lessonStep ? "active" : ""} key={step} />)}</div>
              <span className="xp-pill">+40 XP</span>
            </header>
            <div className="lesson-body">
              {lessonStep === 0 ? (
                <div className="listen-step">
                  <span className="eyebrow">LISTEN & REPEAT</span>
                  <h2 id="lesson-title">Meet today’s Arabic</h2>
                  <p>Tap the sound, listen carefully, then say it aloud.</p>
                  <button className={"sound-orb " + lesson.tone + (speaking ? " is-speaking" : "")} type="button" onClick={() => speakArabic(lesson.item.arabic)} aria-label={"Hear " + lesson.item.arabic}>
                    <span lang="ar" dir="rtl">{lesson.item.arabic}</span><i aria-hidden="true">◖</i>
                  </button>
                  <strong className="latin-word">{lesson.item.transliteration}</strong>
                  <span className="meaning-label">{lesson.item.meaning}</span>
                  <div className="listen-tip"><span aria-hidden="true">✦</span><p><strong>Listening tip</strong> Notice where the sound starts and ends. You can play it as many times as you like.</p></div>
                </div>
              ) : null}
              {lessonStep === 1 ? (
                <div className="quiz-step">
                  <span className="eyebrow">CHOOSE THE MEANING</span>
                  <h2 id="lesson-title" lang="ar" dir="rtl">{lesson.item.arabic}</h2>
                  <p>Which English meaning matches this Arabic?</p>
                  <div className="answer-grid">
                    {lesson.item.options.map((option) => {
                      const selected = answer === option;
                      const className = selected ? (option === lesson.item.meaning ? "correct" : "wrong") : "";
                      return <button className={className} type="button" onClick={() => checkAnswer(option)} key={option}><span>{option}</span>{selected ? <b>{option === lesson.item.meaning ? "✓" : "×"}</b> : null}</button>;
                    })}
                  </div>
                  {answerStatus !== "idle" ? <div className={"answer-feedback " + answerStatus}>{answerStatus === "correct" ? "Wonderful! You matched it." : "Nearly! Listen once more and try again."}</div> : null}
                </div>
              ) : null}
              {lessonStep === 2 ? (
                <div className="write-step">
                  <span className="eyebrow">WRITE & REMEMBER</span>
                  <h2 id="lesson-title">Make the word your own</h2>
                  <p>Trace over the guide with your finger, stylus, or mouse.</p>
                  <WritingPad guide={lesson.item.arabic} />
                </div>
              ) : null}
            </div>
            <footer className="modal-footer">
              <button className="text-button" type="button" onClick={() => lessonStep ? setLessonStep((step) => step - 1) : setLesson(null)}>{lessonStep ? "Back" : "Maybe later"}</button>
              <button className="primary-button" type="button" disabled={lessonStep === 1 && answerStatus !== "correct"} onClick={continueLesson}>{lessonStep === 2 ? "Finish lesson" : "Continue"} <span aria-hidden="true">→</span></button>
            </footer>
          </section>
        </div>
      ) : null}

      {homeworkTask ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setHomeworkTask(null); }}>
          <section className="lesson-modal homework-modal" role="dialog" aria-modal="true" aria-labelledby="homework-title">
            <header className="modal-header">
              <button className="close-button" type="button" onClick={() => setHomeworkTask(null)} aria-label="Close exercise">×</button>
              <span className="eyebrow">HOMEWORK NOTEBOOK</span>
              <span className="xp-pill">+15 XP</span>
            </header>
            <div className="lesson-body write-step">
              <h2 id="homework-title">{homeworkTask.title}</h2>
              <p>{homeworkTask.detail}</p>
              {homeworkTask.kind === "review" ? (
                <button className="sound-orb mint" type="button" onClick={() => speakArabic(homeworkTask.arabic)}><span lang="ar" dir="rtl">{homeworkTask.arabic}</span><i aria-hidden="true">◖</i></button>
              ) : (
                <WritingPad guide={homeworkTask.arabic} />
              )}
            </div>
            <footer className="modal-footer">
              <button className="text-button" type="button" onClick={() => setHomeworkTask(null)}>Save for later</button>
              <button className="primary-button" type="button" onClick={completeHomework}>Mark complete <span aria-hidden="true">✓</span></button>
            </footer>
          </section>
        </div>
      ) : null}

      {teacherOpen ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setTeacherOpen(false); }}>
          <section className="teacher-modal" role="dialog" aria-modal="true" aria-labelledby="teacher-title">
            <button className="close-button teacher-close" type="button" onClick={() => setTeacherOpen(false)} aria-label="Close teacher sessions">×</button>
            <div className="teacher-modal-aside">
              <span className="premium-label">KALIMATI PLUS</span>
              <div className="teacher-avatar" aria-hidden="true">م</div>
              <h2 id="teacher-title">Learn with a real Arabic teacher</h2>
              <p>Warm, encouraging support shaped around your learner’s goals.</p>
              <ul><li>One-to-one conversation</li><li>Pronunciation feedback</li><li>Reading and homework help</li></ul>
            </div>
            <div className="teacher-modal-main">
              {bookingStep === 0 ? (
                <>
                  <span className="eyebrow">YOUR QUESTION BAG</span>
                  <h2>{state.questions.length} saved question{state.questions.length === 1 ? "" : "s"}</h2>
                  <div className="saved-questions">
                    {state.questions.map((question, index) => <div key={question + index}><span>{index + 1}</span><p>{question}</p></div>)}
                  </div>
                  <label className="question-input"><span>Add a question for your teacher</span><div><input value={newQuestion} onChange={(event) => setNewQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") addQuestion(); }} placeholder="What would you like help with?" /><button type="button" onClick={addQuestion}>Add</button></div></label>
                  <button className="primary-button full-button" type="button" onClick={() => setBookingStep(1)}>Book a friendly session <span aria-hidden="true">→</span></button>
                </>
              ) : null}
              {bookingStep === 1 ? (
                <>
                  <span className="eyebrow">CHOOSE YOUR FOCUS</span>
                  <h2>What should we practise?</h2>
                  <div className="choice-grid">{["Conversation practice", "Pronunciation check", "Reading support", "Homework review"].map((choice) => <button className={bookingChoice === choice ? "selected" : ""} type="button" key={choice} onClick={() => setBookingChoice(choice)}>{choice}<span>{bookingChoice === choice ? "✓" : "○"}</span></button>)}</div>
                  <span className="eyebrow slot-label">CHOOSE A TIME</span>
                  <div className="slot-grid">{["Saturday · 10:30", "Saturday · 14:00", "Sunday · 11:15"].map((slot) => <button className={bookingSlot === slot ? "selected" : ""} type="button" key={slot} onClick={() => setBookingSlot(slot)}>{slot}</button>)}</div>
                  <button className="primary-button full-button" type="button" onClick={() => setBookingStep(2)}>Review session <span aria-hidden="true">→</span></button>
                </>
              ) : null}
              {bookingStep === 2 ? (
                <div className="booking-confirm">
                  <span className="confirm-mark">✓</span>
                  <span className="eyebrow">READY TO BOOK</span>
                  <h2>Your practice session</h2>
                  <div><span>Focus</span><strong>{bookingChoice}</strong></div>
                  <div><span>Time</span><strong>{bookingSlot}</strong></div>
                  <div><span>Saved questions</span><strong>{state.questions.length}</strong></div>
                  <button className="primary-button full-button" type="button" onClick={() => { setState((current) => ({ ...current, bookedSession: bookingSlot })); setTeacherOpen(false); setBookingStep(0); setToast("Session request saved — we’ll confirm the teacher shortly."); }}>Confirm session request</button>
                  <button className="text-button" type="button" onClick={() => setBookingStep(1)}>Change details</button>
                </div>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}

      {toast ? <div className="toast" role="status"><span aria-hidden="true">✓</span>{toast}</div> : null}
    </div>
  );
}
