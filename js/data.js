/**
 * CampusConnect - Campus Data Store (data.js)
 * Contains structured mock data for Events, Workshops, Clubs, and Announcements.
 * Keeping data in a separate file makes it easy for beginners to add or edit items.
 */

const CAMPUS_DATA = {
  events: [
    {
      id: "evt-hackathon",
      title: "CodeStorm 2026 Annual Hackathon",
      category: "Technical",
      date: "Dec 18, 2026",
      time: "9:00 AM - 6:00 PM",
      venue: "Innovation Center, Block A",
      organizer: "ACM Student Chapter",
      seats: "120 Seats",
      image: "assets/images/event-hackathon.svg",
      summary: "24-hour campus coding sprint building AI, web, and sustainability solutions with industry mentors.",
      featured: true
    },
    {
      id: "evt-cultural-fest",
      title: "Aura Cultural Night & Music Fest",
      category: "Cultural",
      date: "Dec 21, 2026",
      time: "5:30 PM - 9:30 PM",
      venue: "Main Open-Air Auditorium",
      organizer: "Student Cultural Council",
      seats: "450 Seats",
      image: "assets/images/event-cultural.svg",
      summary: "Live student bands, classical & contemporary dance showcases, street theatre, and food stalls.",
      featured: true
    },
    {
      id: "evt-ai-symposium",
      title: "Future of AI & Robotics Symposium",
      category: "Technical",
      date: "Jan 08, 2027",
      time: "10:30 AM - 3:30 PM",
      venue: "Sir C.V. Raman Seminar Hall",
      organizer: "Robotics & AI Society",
      seats: "180 Seats",
      image: "assets/images/event-ai.svg",
      summary: "Keynote talks, autonomous rover demos, and panel discussions on ethical machine learning.",
      featured: true
    },
    {
      id: "evt-sports-cup",
      title: "Inter-Department Athletics & Esports Cup",
      category: "Sports",
      date: "Jan 14, 2027",
      time: "8:00 AM - 5:00 PM",
      venue: "University Sports Complex",
      organizer: "Campus Athletics Board",
      seats: "300 Seats",
      image: "assets/images/event-sports.svg",
      summary: "Track events, 5v5 basketball, badminton finals, and a collegiate Valorant & Chess arena.",
      featured: false
    },
    {
      id: "evt-career-fair",
      title: "Spring Internship & Career Expo",
      category: "Career",
      date: "Jan 22, 2027",
      time: "10:00 AM - 4:00 PM",
      venue: "Central Convention Hall",
      organizer: "Career Development Cell",
      seats: "500 Seats",
      image: "assets/images/event-career.svg",
      summary: "Meet 35+ tech startups and global recruiters for summer internships, portfolio reviews, and mock interviews.",
      featured: false
    },
    {
      id: "evt-design-jam",
      title: "PixelCraft Photography & Design Showcase",
      category: "Cultural",
      date: "Jan 28, 2027",
      time: "1:00 PM - 6:00 PM",
      venue: "Fine Arts Gallery, Block C",
      organizer: "ShutterBug & Design Guild",
      seats: "150 Seats",
      image: "assets/images/event-design.svg",
      summary: "Campus photography exhibition, live poster-design jam, and creative storytelling awards.",
      featured: false
    }
  ],

  workshops: [
    {
      id: "ws-web-dev",
      title: "Full-Stack Web Development Bootcamp",
      category: "Web Dev",
      date: "Dec 19, 2026",
      time: "2:00 PM - 5:00 PM",
      instructor: "Prof. Aarav Mehta",
      venue: "CS Lab 302",
      level: "Beginner Friendly",
      seatsLeft: 18,
      description: "Build responsive layouts, REST APIs, and interactive JavaScript apps from scratch."
    },
    {
      id: "ws-ml-python",
      title: "Applied Machine Learning with Python",
      category: "AI & ML",
      date: "Dec 23, 2026",
      time: "10:00 AM - 1:30 PM",
      instructor: "Dr. Nandini Rao",
      venue: "Data Science Studio",
      level: "Intermediate",
      seatsLeft: 12,
      description: "Train classification models, evaluate accuracy, and deploy your first notebook demo."
    },
    {
      id: "ws-ui-ux",
      title: "UI/UX Design Systems & Figma Sprint",
      category: "UI/UX Design",
      date: "Jan 09, 2027",
      time: "11:00 AM - 2:30 PM",
      instructor: "Sanya Kapoor (Alumni Lead)",
      venue: "Design Lab 104",
      level: "Beginner Friendly",
      seatsLeft: 24,
      description: "Learn typography, accessible color contrast, wireframing, and reusable component tokens."
    },
    {
      id: "ws-cloud-git",
      title: "Git, GitHub & Cloud Deployment Workshop",
      category: "Cloud & DevOps",
      date: "Jan 16, 2027",
      time: "3:00 PM - 5:30 PM",
      instructor: "Rohan Verma (GDSC Lead)",
      venue: "Innovation Lab 201",
      level: "All Levels",
      seatsLeft: 30,
      description: "Master branching workflows, pull requests, CI basics, and hosting live student projects."
    }
  ],

  clubs: [
    {
      id: "club-coding",
      name: "Apex Coding & Open Source Club",
      category: "Technology",
      members: 240,
      schedule: "Wednesdays, 4:30 PM",
      lead: "Ishaan Kulkarni",
      location: "Tech Hub Room 12",
      description: "Weekly competitive programming practice, open-source contribution sprints, and peer code reviews."
    },
    {
      id: "club-robotics",
      name: "MechaMinds Robotics Society",
      category: "Technology",
      members: 135,
      schedule: "Fridays, 3:30 PM",
      lead: "Meera Nair",
      location: "Makerspace Workshop",
      description: "Design autonomous drones, IoT prototypes, and compete in national robotics challenges."
    },
    {
      id: "club-music",
      name: "Harmonia Music & Band Collective",
      category: "Arts & Media",
      members: 165,
      schedule: "Tuesdays & Thursdays, 5:00 PM",
      lead: "Kabir Sen",
      location: "Auditorium Jam Room",
      description: "Vocalists, acoustic ensembles, and indie bands collaborating for campus concerts and festivals."
    },
    {
      id: "club-photo",
      name: "ShutterBug Photography & Film Guild",
      category: "Arts & Media",
      members: 118,
      schedule: "Saturdays, 10:00 AM",
      lead: "Ananya Joshi",
      location: "Media Studio B",
      description: "Photo walks, campus event coverage, short-film editing, and visual storytelling workshops."
    },
    {
      id: "club-debate",
      name: "Orators Debate & MUN Society",
      category: "Leadership",
      members: 142,
      schedule: "Mondays, 4:00 PM",
      lead: "Devansh Patel",
      location: "Humanities Hall 205",
      description: "Parliamentary debates, Model United Nations prep, and public speaking confidence sessions."
    },
    {
      id: "club-eco",
      name: "GreenCampus Sustainability Club",
      category: "Culture",
      members: 190,
      schedule: "Fridays, 4:30 PM",
      lead: "Tara Menon",
      location: "Botanical Courtyard",
      description: "Zero-waste campus drives, solar awareness projects, and community urban gardening."
    }
  ],

  announcements: [
    {
      id: "ann-1",
      title: "CodeStorm 2026 Team Registration Closes Dec 15",
      category: "Deadlines",
      priority: "Urgent",
      date: "Dec 06, 2026",
      postedBy: "Student Affairs Office",
      content: "All student teams (2 to 4 members) must finalize their project track before 11:59 PM on December 15. Hardware kits will be issued at Block A reception."
    },
    {
      id: "ann-2",
      title: "Extended Library Hours During Winter Project Week",
      category: "Academic",
      priority: "Important",
      date: "Dec 05, 2026",
      postedBy: "Central Library Administration",
      content: "The Central Digital Library and silent study floors will stay open until 12:00 Midnight from Dec 10 through Dec 22. Carry your student ID card."
    },
    {
      id: "ann-3",
      title: "Call for Volunteers: Aura Cultural Night Stage Crew",
      category: "Events",
      priority: "General",
      date: "Dec 04, 2026",
      postedBy: "Cultural Council",
      content: "Interested in lighting, backstage coordination, or guest hospitality? Sign up at the Student Activity Center to earn official volunteer credits."
    },
    {
      id: "ann-4",
      title: "Spring Semester Club Fair & Stall Allocation",
      category: "Campus Life",
      priority: "Important",
      date: "Dec 02, 2026",
      postedBy: "CampusConnect Secretariat",
      content: "Club presidents should submit booth equipment requests by Jan 05 for the Spring Orientation Club Fair on the Main Quad."
    },
    {
      id: "ann-5",
      title: "Career Cell Resume Review Drop-In Clinic",
      category: "Academic",
      priority: "General",
      date: "Nov 30, 2026",
      postedBy: "Career Development Cell",
      content: "Get 1-on-1 feedback on your internship resume and LinkedIn profile every Tuesday and Thursday from 2:00 PM to 4:30 PM."
    },
    {
      id: "ann-6",
      title: "Campus Shuttle Winter Schedule Update",
      category: "Campus Life",
      priority: "Urgent",
      date: "Nov 28, 2026",
      postedBy: "Transport Office",
      content: "Evening campus shuttles between Hostel Block D, Main Gate, and the Sports Complex will run every 15 minutes until 10:00 PM."
    }
  ]
};
