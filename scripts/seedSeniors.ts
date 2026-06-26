import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB55JCjKEF7jCIy428UsULzDmb4i8nbbvM",
  authDomain: "seniorsage-d8b20.firebaseapp.com",
  projectId: "seniorsage-d8b20",
  storageBucket: "seniorsage-d8b20.firebasestorage.app",
  messagingSenderId: "720468828019",
  appId: "1:720468828019:web:ad5d213a9f8fcf2d85ef06",
  measurementId: "G-RKBJ5F7S7S"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const firstNames = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Riyansh", "Ayaan", "Krishna", "Ishaan", "Shaurya", "Atharv", "Dhruv", "Kabir", "Ritvik", "Saanvi", "Aanya", "Aadhya", "Diya", "Ananya", "Kiara", "Prisha", "Avni", "Kavya", "Myra", "Sia", "Navya", "Meera", "Zara", "Nisha", "Riya", "Kriti", "Pooja", "Rahul", "Vikram", "Sneha", "Neha", "Rohan", "Simran", "Amit", "Priya", "Karan", "Tara", "Ravi", "Anjali", "Suresh", "Ramesh", "Deepa", "Arun", "Raj", "Manoj"];
const lastNames = ["Sharma", "Verma", "Gupta", "Singh", "Patel", "Kumar", "Das", "Bose", "Jain", "Mehta", "Reddy", "Nair", "Iyer", "Rao", "Choudhury", "Pillai", "Chauhan", "Bhatia", "Yadav", "Pandey"];
const colleges = ["VIT Vellore", "SRM University", "Manipal Institute of Technology", "BITS Pilani", "IIT Madras", "IIT Bombay", "NIT Trichy", "PSG College of Technology", "Anna University", "RV College of Engineering", "Delhi Technological University"];
const branches = ["Computer Science", "Information Technology", "Electronics", "Mechanical", "Civil", "Electrical", "AI & Data Science", "Biotechnology"];
const allTopics = ["Placements", "Hostel Life", "Academics", "Clubs & Societies", "Internships", "Campus Tour", "Food & Mess", "Exams", "Research", "Coding Culture"];
const cities = ["Delhi", "Mumbai", "Bangalore", "Chennai", "Hyderabad", "Pune", "Kolkata", "Ahmedabad", "Jaipur", "Surat", "Coimbatore"];
const years = ["2nd Year", "3rd Year", "4th Year", "Graduated"];
const hostels = ["Hosteller", "Day Scholar"];

function getRandomItems(arr: string[], count: number) {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

async function seedSeniors(count: number) {
  console.log(`Starting to seed ${count} seniors...`);
  
  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const fullName = `${firstName} ${lastName}`;
    
    // Unique email to avoid conflicts
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 100000)}@example.com`;
    // Password requested by user: lowercase name without space + @123
    const password = `${firstName.toLowerCase()}${lastName.toLowerCase()}@123`;
    
    const college = colleges[Math.floor(Math.random() * colleges.length)];
    const branch = branches[Math.floor(Math.random() * branches.length)];
    const city = cities[Math.floor(Math.random() * cities.length)];
    const year = years[Math.floor(Math.random() * years.length)];
    const hostel = hostels[Math.floor(Math.random() * hostels.length)];
    
    const topics = getRandomItems(allTopics, Math.floor(Math.random() * 4) + 2);
    const isVerified = Math.random() > 0.4;
    const now = new Date().toISOString();

    try {
      // Create user in Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;

      // Base user document
      await setDoc(doc(db, "users", uid), {
        uid,
        email,
        fullName,
        role: "senior",
        onboardingCompleted: true,
        college,
        branch,
        year,
        city,
        hostel,
        topics,
        bio: `Hi, I am ${firstName}. I study ${branch} at ${college}. Feel free to reach out to me about ${topics.join(", ")}.`,
        phone: "9876543210",
        availableHours: "Flexible",
        responseTime: "A few hours",
        maxQueriesPerWeek: "10",
        rating: Math.floor(Math.random() * 2) + 4, // 4 or 5
        reviews: Math.floor(Math.random() * 50),
        answered: Math.floor(Math.random() * 100),
        profileViews: Math.floor(Math.random() * 500),
        createdAt: now,
      });

      // Senior Profile document
      await setDoc(doc(db, "seniorProfiles", uid), {
        uid,
        email,
        fullName,
        photoURL: "", // You could use a generic UI avatars link here if desired
        role: "senior",
        onboardingCompleted: true,
        college,
        branch,
        year,
        city,
        hostel,
        topics,
        bio: `Hi, I am ${firstName}. I study ${branch} at ${college}. Feel free to reach out to me about ${topics.join(", ")}.`,
        phone: "9876543210",
        availableHours: "Flexible",
        responseTime: "A few hours",
        maxQueriesPerWeek: "10",
        isVerified,
        verificationStatus: isVerified ? "verified" : "not_started",
        rating: Math.floor(Math.random() * 2) + 4,
        reviews: Math.floor(Math.random() * 50),
        answered: Math.floor(Math.random() * 100),
        profileViews: Math.floor(Math.random() * 500),
        createdAt: now,
        updatedAt: now,
      });

      console.log(`Created ${i+1}/${count}: ${fullName} (${email} / ${password}) - Verified: ${isVerified}`);
    } catch (error: any) {
      console.error(`Failed to create user ${fullName}:`, error.message);
    }
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seedSeniors(60).catch(console.error);
