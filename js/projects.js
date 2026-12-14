/* ==========================================================================
   YOUR PROJECTS  — edit this file only.
   - image: put a screenshot at images/projects/<slug>.jpg (3:4 or 4:3 both fine).
           If the file doesn't exist, a generated cover is used automatically.
   - live:  link opened by the "View full project" button. Leave "" to show
           "Link coming soon" instead.
   - code:  optional GitHub link. Leave "" to hide the button.
   - groups: which gallery filter chips this project appears under (MERN, 3D, WordPress, Team).
   ========================================================================== */
window.PROJECTS = [
  {
    slug: "eduverse",
    title: "Eduverse",
    subtitle: "Virtual Learning Campus",
    date: "Sep 2026 – Nov 2026",
    category: "Web · 3D",
    groups: ["MERN","3D"],
    color: "#8B7CFF",
    desc: "A game-like virtual campus where every subject has its own separate class. Students join a class, ask the teacher their doubts, and when the teacher isn't available they can talk things through with their peers.",
    highlights: [
      "Separate classes for each subject that students can join",
      "Peer discussion spaces for any topic or project when the teacher is unavailable",
      "A central library holding the notes for all subjects"
    ],
    tech: ["MongoDB", "Express", "React", "Node.js", "Three.js"],
    image: "images/projects/eduverse.jpg",
    live: "https://github.com/eduverse-by-nexora/eduverse", code: ""
  },
  {
    slug: "papertech",
    title: "Papertech",
    subtitle: "Mobile App & Website",
    date: "Aug 2026",
    category: "App · Website",
    groups: ["MERN","3D"],
    color: "#3FE9D0",
    desc: "A mobile app and a complete full-stack website built for Papertech. The website showcases their work and handles student registration.",
    highlights: [
      "Full-stack website to showcase Papertech's work",
      "Online student registration",
      "Companion mobile app"
    ],
    tech: ["HTML", "CSS", "JavaScript", "MERN", "Three.js"],
    image: "images/projects/papertech.jpg",
    live: "https://papertech.onrender.com/", code: ""
  },
  {
    slug: "rangmanch",
    title: "Rangmanch",
    subtitle: "Events & Attendance App",
    date: "Aug 2026",
    category: "App",
    groups: ["MERN","3D"],
    color: "#FB7185",
    desc: "An app to manage all of Rangmanch's events and to track attendance in one place.",
    highlights: [
      "Event management in a single app",
      "Attendance tracking for every event"
    ],
    tech: ["HTML", "CSS", "JavaScript", "MERN", "Three.js"],
    image: "images/projects/rangmanch.jpg",
    live: "", code: ""
  },
  {
    slug: "ecommerce",
    title: "M Magical Collection",
    subtitle: "Retail & wholesale store",
    date: "2023 – 2025",
    category: "Website",
    groups: ["WordPress"],
    color: "#FBBF24",
    desc: "A complete e-commerce website built entirely on WordPress for a company that sells to both retail and wholesale customers.",
    highlights: [
      "Product listings and shopping cart",
      "Payment gateway integration",
      "Order management"
    ],
    tech: ["WordPress"],
    image: "images/projects/ecommerce.jpg",
    live: "", code: ""
  },
  {
    slug: "unveil",
    title: "Unveil Educational Insights",
    subtitle: "Blogging website",
    date: "2023 – 2025",
    category: "Blog",
    groups: ["WordPress"],
    color: "#4FA8FF",
    desc: "A blog built entirely on WordPress, where I published articles on lifestyle, nature, how everyday things work and many other topics.",
    highlights: [
      "Wrote and published articles across lifestyle, nature and how-things-work topics",
      "Managed the site end to end, from setup to publishing posts"
    ],
    tech: ["WordPress"],
    image: "images/projects/unveil.jpg",
    live: "", code: ""
  },
  {
    slug: "aerox",
    title: "AEROX-X Hoverbike",
    subtitle: "Electric ring-drive hover vehicle",
    date: "Ongoing",
    category: "Team project",
    groups: ["Team"],
    color: "#4ADE80",
    desc: "An experimental electric ring-drive hover vehicle designed for controlled vertical lift and short-range personal aerial mobility. It's a team project that is still in progress, with many factors still being worked on.",
    highlights: [
      "Experimental electric ring-drive design",
      "Aimed at controlled vertical lift and short-range personal flight"
    ],
    tech: ["Team project", "Research & prototyping"],
    image: "images/projects/aerox.jpg",
    live: "", code: ""
  }
];
