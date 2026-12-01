window.BLOCKWALL = {
  firebaseConfig: {
    apiKey: "AIzaSyA1FZf9Kpf1jzpojS0MZl15ba7YEyjh4NU",
    authDomain: "bsid-1-2-wall.firebaseapp.com",
    projectId: "bsid-1-2-wall",
    storageBucket: "bsid-1-2-wall.firebasestorage.app",
    messagingSenderId: "24375777642",
    appId: "1:24375777642:web:7ed94532ee08fd459e6d13",
    measurementId: "G-3BPPEVJL7L"
  },
  cloudinary: {
    cloudName: "cxtwbs5w",
    uploadPreset: "BSID1-2"
  },
  /* The 3 main admins: each has their OWN Firebase account and password. These emails only fill the login picker; real access is the "admins" list in Firestore. */
  adminEmails: [
    "johnmichaelelepano@gmail.com",
    "archimedes.agj@gmail.com",
    "ljestrella847@gmail.com"
  ],
  /* Shared account for the other officers (create this user in Firebase > Authentication > Users > Add user; the password is typed at login, never stored here). */
  officerEmail: "officers@bsid-1-2-wall.firebaseapp.com",
  /* Phone notifications: Web Push key (Firebase Console > Project settings > Cloud Messaging > Web Push certificates) */
  vapidKey: "BCsQ_HXkA4fLUdd6W6zsLxWCjrKdLS96OEfjgoousW9NgdW2O_IW88GQkp7lBtYNsbhxb_JA8j9H49BTkNMqMOU",
  roster: [
    "Abendaño, Diana Jane",
    "Antor, Glaiza",
    "Ayes, Agatha Joy",
    "Bajala, Angel Mae",
    "Ballado, Justine",
    "Ballena, Eliza Marie Mignonette",
    "Barbara, Eunice Jameel",
    "Brillante, Kim Ashlee",
    "Caldosa, Chara Mae",
    "Capulong, Lance Jairus",
    "Cayabyab, Cherisse Hanna",
    "Cha, Dan Carlo",
    "Cordova, Jaime Norissa",
    "Cornelio, Meriam",
    "Dagle, Avril Jane",
    "Dañas, Jenna Mae Angelika",
    "De Guzman, Joanna Mae",
    "Dilagan, Jaydee Joven Fean",
    "Elepaño, John Michael",
    "Enriquez, Cassandra",
    "Estrella, Laija Rheyona",
    "Flordeliza, Kisha",
    "Fulo, Fiona",
    "Gambalan, Damaris Regina",
    "Garcia Jr, Archimedes",
    "Geron, Lyza Joy",
    "Gloria, Charize May",
    "Jamela, Kevin",
    "Limen, Haidi Kei",
    "Lorenzo, Trizkaideshcka Rouieanne",
    "Manalo, Khaiyen Ieszxa",
    "Melgarejo, Jasmine Mae",
    "Morato, Pinky Gelou",
    "Novion, Katrina Mae",
    "Nuque, Mayi",
    "Pascual, Ashley",
    "Perez, Kurt Symon",
    "Quisquino, Janezza Leine",
    "Recto, Kimberly",
    "Rodejo, Yuan",
    "Salazar, Allen Nicole",
    "Salingay, Kate Princess",
    "Villamor, Charvie",
    "Viray, Jonas Isaac",
  ],
  courses: ["Interior Design", "Art Appreciation"],   /* starting courses; the admin can add or remove more on the site */
  title: "BSID 1-2",
  subtitle: "Bachelor of Science in Interior Design",
  categories: [
    { id: "urgent",   name: "Urgent",  color: "#d23b3b" },
    { id: "deadline", name: "Plates & deadlines", color: "#c78100" },
    { id: "schedule", name: "Schedule changes",   color: "#2f6fdb" },
    { id: "event",    name: "Events",             color: "#238a62" },
    { id: "general",  name: "General",            color: "#6b7c87" }
  ]
};
