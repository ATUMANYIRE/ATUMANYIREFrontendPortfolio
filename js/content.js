// All the site's facts: contact details, projects, experience and skills. Edit here.

export const PROFILE = {
  "name": "Darlen Atumanyire",
  "role": "Frontend developer",
  "city": "Kigali, Rwanda",
  "timezone": "UTC+2",
  "email": "atumanyiredarlen@gmail.com",
  "github": "https://github.com/ATUMANYIRE",
  "githubLabel": "github.com/ATUMANYIRE",
  "resume": "Darlen-Atumanyire-Frontend-Developer.pdf",
  "availability": "Open to frontend roles, internships and freelance work",
  "school": "Rwanda Coding Academy",
  "course": "Software Programming and Embedded Systems",
  "schoolDates": "Sep 2024 – present"
};

export const HIGHLIGHTS = [
  [
    "6",
    "websites online"
  ],
  [
    "37",
    "pages in the Coffer front end"
  ],
  [
    "152",
    "unit tests passing in NiseCart"
  ],
  [
    "4",
    "languages on a client website"
  ]
];

export const CASE_STUDIES = [
  {
    "slug": "jd-mining",
    "name": "JD Mining Consulting",
    "type": "Client website",
    "status": "Live",
    "role": "Sole developer",
    "summary": "A website for a mining advisory firm that opens on a real-time 3D mine you travel through by scrolling.",
    "stack": [
      "React",
      "Vite",
      "Three.js",
      "React Three Fiber",
      "Framer Motion",
      "Tailwind CSS"
    ],
    "image": "img/jd-mining/cover.jpg",
    "phone": "img/jd-mining/phone.jpg",
    "live": "https://jd-consulting-cltd.vercel.app/",
    "embed": true,
    "points": [
      "Scroll-driven underground 3D scene built with Three.js",
      "English, French, Kinyarwanda and Kiswahili",
      "3D code split into its own bundle and loaded when needed"
    ],
    "overview": "JD Mining Consulting is a Rwanda-based advisory and engineering firm serving the mining, quarrying and energy sectors in East and Central Africa. The website explains its five service areas in four languages and guides visitors to get in touch.",
    "builtTitle": "What I built",
    "built": [
      "A 3D opening scene with miners, a rock face, a timber tunnel and an ore cart. Scrolling moves the camera deeper, with a message at each stage",
      "A language switch for English, French, Kinyarwanda and Kiswahili that remembers the visitor's choice",
      "Pages for five service areas, projects, industry updates, careers and contact",
      "A three-step contact form and one-click copying of the email address"
    ],
    "notes": [
      {
        "title": "Keeping 3D out of the way",
        "text": "The Three.js scene, written with React Three Fiber, is a separate bundle loaded through React Suspense, with a placeholder shown while it arrives."
      },
      {
        "title": "Motion with an off switch",
        "text": "The site follows the operating system's reduce-motion setting."
      }
    ],
    "shots": [
      {
        "src": "img/jd-mining/rock-face.jpg",
        "caption": "Scrolling takes the camera to the rock face"
      },
      {
        "src": "img/jd-mining/haulage.jpg",
        "caption": "Each stage of the tunnel carries its own message"
      },
      {
        "src": "img/jd-mining/deeper.jpg",
        "caption": "The last stage leads to the calls to action"
      },
      {
        "src": "img/jd-mining/mission.jpg",
        "caption": "Vision and mission, after the 3D scene"
      }
    ]
  },
  {
    "slug": "coffer",
    "name": "Coffer",
    "type": "Payments product, personal project",
    "status": "In progress",
    "role": "Sole developer",
    "summary": "The web front end of a payments product I'm building for Rwanda: public site, merchant dashboard, admin console and payment pages.",
    "stack": [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "SWR",
      "Vitest"
    ],
    "image": "img/coffer/cover.jpg",
    "phone": "img/coffer/phone.jpg",
    "live": "https://coffer-hazel.vercel.app/",
    "embed": false,
    "points": [
      "37 pages, from marketing and sign-up to dashboard and checkout",
      "A merchant dashboard with payments, invoices, subscriptions, payouts and team pages",
      "Account security screens, including two-factor setup"
    ],
    "overview": "Coffer is a payments product for Rwanda that puts mobile money and cards behind one API. It is still being built: the payment providers run on simulators, so no real money moves. I'm the only developer. The public site is online.",
    "builtTitle": "What's in the front end",
    "built": [
      "A public marketing site",
      "Sign-up, sign-in, email verification, two-factor setup, password reset and team invitations",
      "A merchant dashboard: payments, balances, customers, invoices, payment links, subscriptions, payouts, team and developer settings",
      "An admin console, and hosted pages for paying an invoice or a payment link"
    ],
    "notes": [
      {
        "title": "Behind the screens",
        "text": "The front end is written for a Java and Spring Boot API that I'm also developing. The dashboard needs that API to run."
      },
      {
        "title": "Tests",
        "text": "The web app has its own Vitest test files, alongside the API's tests."
      }
    ],
    "shots": [
      {
        "src": "img/coffer/dashboard.jpg",
        "caption": "A preview of the merchant dashboard on the public site"
      },
      {
        "src": "img/coffer/developers.jpg",
        "caption": "The developer section, with code examples in five languages"
      },
      {
        "src": "img/coffer/how-it-works.jpg",
        "caption": "How a payment moves from customer to business"
      }
    ]
  },
  {
    "slug": "nisecart",
    "name": "NiseCart",
    "type": "Marketplace web app",
    "status": "In progress",
    "role": "Team project. My focus: connecting the interface to the back end",
    "summary": "A marketplace with shopper, seller and admin areas in three languages. I wrote most of the layer that connects it to its back end.",
    "stack": [
      "Next.js",
      "TypeScript",
      "next-intl",
      "Tailwind CSS",
      "Node test runner"
    ],
    "image": "img/nisecart/cover.jpg",
    "live": "",
    "embed": false,
    "points": [
      "I wrote 97% of the committed API route-handler code",
      "And 88% of the data-mapping and business-rule code, with 92% of the test code",
      "152 unit tests pass in the current version"
    ],
    "overview": "NiseCart is a marketplace where many sellers offer products to shoppers. It has more than 40 pages across three areas: the shop, a portal for sellers and a portal for administrators. It is built by a team and is still in progress.",
    "builtTitle": "My part",
    "built": [
      "Next.js route handlers between the browser and the Java API, covering sign-in, catalogue, cart, checkout, orders, reviews, payouts, uploads and administration",
      "Shared state, so that screens read live data from the back end",
      "Data mapping and business rules for money, payouts, orders, stock and promotions, with unit tests",
      "By git history of the committed code: 97% of the route handlers, 88% of the rules and mapping code, 92% of the tests and 32% of the code overall"
    ],
    "notes": [
      {
        "title": "Sign-in tokens stay out of reach",
        "text": "Session tokens are kept only in httpOnly cookies. The Next.js server attaches them when it calls the API, so scripts running in the page can't read them."
      },
      {
        "title": "Built for slow connections",
        "text": "Calls to the API give up after 12 seconds, with a little longer for steps that have to send an email."
      },
      {
        "title": "Three complete languages",
        "text": "The team's English, French and Kinyarwanda files each hold the same 1,325 text entries."
      }
    ],
    "shots": [
      {
        "src": "img/nisecart/cover.jpg",
        "caption": "Home page in English"
      },
      {
        "src": "img/nisecart/kinyarwanda.jpg",
        "caption": "The same page in Kinyarwanda"
      },
      {
        "src": "img/nisecart/seller.jpg",
        "caption": "Seller sign-up, step by step"
      },
      {
        "src": "img/nisecart/categories.jpg",
        "caption": "Browsing by category"
      }
    ],
    "shotsNote": "These were taken without the back end running, so no product listings are shown."
  },
  {
    "slug": "isaac",
    "name": "Isaac Rosenberg Team",
    "type": "Real estate website",
    "status": "Live",
    "role": "Front-end developer",
    "summary": "A one-page website for a New York real estate team, led by photography and made to get visitors to book a call.",
    "stack": [
      "Next.js",
      "TypeScript",
      "Tailwind CSS"
    ],
    "image": "img/isaac/cover.jpg",
    "phone": "img/isaac/phone.jpg",
    "live": "https://isaac-real-estate.vercel.app/",
    "embed": true,
    "points": [
      "Photo slideshow with captions and manual controls",
      "A gallery that moves sideways as you scroll, written without a library",
      "The slideshow stops moving by itself when reduce motion is on"
    ],
    "overview": "A single page that introduces the agent and team, their services and recent work, with reviews, neighbourhoods and clear buttons for booking a call.",
    "builtTitle": "What I built",
    "built": [
      "An opening slideshow with address captions and labelled controls",
      "Sections for buying, selling and renting, key figures, reviews and neighbourhoods",
      "A recent-work gallery that moves sideways while the page scrolls"
    ],
    "notes": [
      {
        "title": "Sideways gallery without a library",
        "text": "A small React component pins the section and turns vertical scrolling into sideways movement. The section is sized so that one pixel of scrolling moves one pixel, and it measures again when the window changes."
      },
      {
        "title": "Photographs",
        "text": "Images use next/image with explicit sizes, and the first slide is loaded first."
      }
    ],
    "shots": [
      {
        "src": "img/isaac/intro.jpg",
        "caption": "The introduction, with photos set into the sentence"
      },
      {
        "src": "img/isaac/figures.jpg",
        "caption": "About the agent, with key figures"
      },
      {
        "src": "img/isaac/services.jpg",
        "caption": "Services"
      },
      {
        "src": "img/isaac/recent-work.jpg",
        "caption": "The sideways recent-work gallery"
      }
    ]
  }
];

export const MORE_PROJECTS = [
  {
    "slug": "yobrand",
    "name": "YO Brand",
    "type": "Agency website",
    "status": "Live",
    "role": "Front-end developer",
    "summary": "A multi-page agency site generated from structured content, including 13 case studies, 20 articles, careers and a contact form.",
    "stack": [
      "Next.js",
      "React",
      "Motion",
      "COBE"
    ],
    "image": "img/yobrand/cover.jpg",
    "phone": "img/yobrand/phone.jpg",
    "live": "https://yo-brand.vercel.app/",
    "embed": true
  },
  {
    "slug": "norfish",
    "name": "Norfish",
    "type": "Website concept",
    "status": "Live",
    "role": "Front-end developer",
    "summary": "A seafood exporter's page with an underwater video opening, a filterable product list and a quote form written as a sentence.",
    "stack": [
      "Next.js",
      "TypeScript",
      "Tailwind CSS"
    ],
    "image": "img/norfish/cover.jpg",
    "phone": "img/norfish/phone.jpg",
    "live": "https://norfish-peach.vercel.app/",
    "embed": true
  },
  {
    "slug": "prove-human",
    "name": "Prove-Human",
    "type": "Product website",
    "status": "Live",
    "role": "Front-end developer",
    "summary": "A site that explains how signed media can prove where a file came from, with a panel for submitting a file to check.",
    "stack": [
      "React",
      "Vite",
      "Tailwind CSS"
    ],
    "image": "img/prove-human/cover.jpg",
    "phone": "img/prove-human/phone.jpg",
    "live": "https://prove-human-rouge.vercel.app/",
    "embed": true
  }
];

export const EXPERIENCE = [
  {
    "title": "Freelance web developer",
    "place": "Independent",
    "dates": "2024 – present",
    "points": [
      "Built the JD Mining Consulting company website with React, Vite and Three.js",
      "Developed a school records system for PEFA School: marks, report cards, discipline records and appeals (React, Express, PostgreSQL)",
      "Worked on storefront, seller and account screens for e-commerce projects"
    ]
  },
  {
    "title": "DEVx competition",
    "place": "Winning project",
    "dates": "",
    "points": [
      "Contributed to a winning project that cleaned a dataset and built an application from it"
    ]
  }
];

export const SKILLS = [
  [
    "Languages",
    [
      "TypeScript",
      "JavaScript",
      "HTML",
      "CSS"
    ]
  ],
  [
    "Frameworks",
    [
      "React",
      "Next.js",
      "Vite",
      "Tailwind CSS",
      "React Router",
      "next-intl",
      "React Native (Expo)"
    ]
  ],
  [
    "Motion and 3D",
    [
      "Motion (Framer Motion)",
      "GSAP",
      "Three.js",
      "React Three Fiber"
    ]
  ],
  [
    "Working with back ends",
    [
      "REST APIs",
      "Next.js route handlers",
      "Cookie-based sessions",
      "Node and Express"
    ]
  ],
  [
    "Quality and delivery",
    [
      "Responsive layouts",
      "ARIA and reduced motion",
      "Unit tests (Vitest, Node)",
      "Git and GitHub",
      "Vercel"
    ]
  ]
];

export const TOOLS = [
  "21st.dev",
  "React Bits",
  "MotionSites",
  "Animos",
  "Claude Code"
];

export const ALL_PROJECTS = [...CASE_STUDIES, ...MORE_PROJECTS];
