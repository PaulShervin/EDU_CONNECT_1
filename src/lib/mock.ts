export const colleges = [
  { id: "psg", name: "PSG College of Technology", location: "Coimbatore, Tamil Nadu", match: 92, package: "₹8.5 LPA", placement: "91%", fees: "₹1.72 L", rank: "251-300", tags: ["Autonomous", "AICTE Approved"], rating: 4.6, type: "Autonomous" },
  { id: "ssn", name: "SSN College of Engineering", location: "Chennai, Tamil Nadu", match: 89, package: "₹7.2 LPA", placement: "89%", fees: "₹2.00 L", rank: "201-250", tags: ["Autonomous", "AICTE Approved"], rating: 4.5, type: "Autonomous" },
  { id: "vit", name: "VIT Vellore", location: "Vellore, Tamil Nadu", match: 87, package: "₹6.8 LPA", placement: "88%", fees: "₹2.21 L", rank: "101-150", tags: ["Deemed to be University", "UGC Approved"], rating: 4.4, type: "Deemed" },
  { id: "anna", name: "Anna University, Chennai", location: "Chennai, Tamil Nadu", match: 85, package: "₹6.4 LPA", placement: "86%", fees: "₹0.50 L", rank: "51-100", tags: ["Government", "AICTE Approved"], rating: 4.7, type: "Government" },
  { id: "iitm", name: "IIT Madras", location: "Chennai, Tamil Nadu", match: 78, package: "₹21.5 LPA", placement: "98%", fees: "₹2.50 L", rank: "1-10", tags: ["Institute of National Importance"], rating: 4.9, type: "Government" },
  { id: "bits", name: "BITS Pilani", location: "Pilani, Rajasthan", match: 81, package: "₹17.2 LPA", placement: "95%", fees: "₹5.20 L", rank: "11-50", tags: ["Deemed to be University"], rating: 4.8, type: "Deemed" },
];

export const seniors = [
  { id: 1, name: "Rohit Kumar", college: "PSG College of Technology", branch: "CSE", year: "4th Year", hostel: "Hosteller", rating: 4.9, reviews: 128, response: "12 mins", answered: 248, status: "Online", topics: ["Placements","Academics","Hostel Life","Internships","Coding","Campus Life","Hackathons"] },
  { id: 2, name: "Priya N.", college: "PSG College of Technology", branch: "CSE", year: "3rd Year", hostel: "Day Scholar", rating: 4.8, reviews: 96, response: "15 mins", answered: 193, status: "Online", topics: ["Campus Life","Hostel Life","Subjects","Projects","Clubs","Internships","Study Tips"] },
  { id: 3, name: "Vignesh S.", college: "PSG College of Technology", branch: "IT", year: "4th Year", hostel: "Hosteller", rating: 4.7, reviews: 84, response: "10 mins", answered: 156, status: "Online", topics: ["Placements","Coding","Projects","Internships","Hackathons","Resume Review"] },
  { id: 4, name: "Ananya Sri", college: "PSG College of Technology", branch: "ECE", year: "3rd Year", hostel: "Day Scholar", rating: 4.6, reviews: 71, response: "20 mins", answered: 118, status: "Away", topics: ["Academics","Subjects","Internships","Time Management","Campus Life"] },
];

export const notifications = [
  { id: 1, type: "Recommendation", title: "New college match found for you!", body: "PSG College of Technology matches your preferences.", time: "2 min ago", unread: true, icon: "college" },
  { id: 2, type: "Message", title: "Rohit Kumar replied to your message", body: "Check out his response to your question about placements.", time: "1 hour ago", unread: true, icon: "message" },
  { id: 3, type: "Update", title: "SSN College of Engineering saved", body: "You've saved this college to your list.", time: "3 hours ago", unread: true, icon: "heart" },
  { id: 4, type: "Prediction", title: "Your prediction is ready!", body: "Check your JEE Main 2024 college prediction results.", time: "5 hours ago", unread: false, icon: "predict" },
  { id: 5, type: "Reminder", title: "VIT Vellore webinar starting soon", body: "Join the live session on 'Campus Life & Opportunities'.", time: "Yesterday", unread: false, icon: "calendar" },
  { id: 6, type: "Update", title: "5 new seniors joined in your interested colleges", body: "Connect and ask your doubts now.", time: "Yesterday", unread: false, icon: "users" },
  { id: 7, type: "System", title: "System update", body: "We've improved the AI Assistant for better responses.", time: "2 days ago", unread: false, icon: "bell" },
];

export const activity = [
  { id: 1, label: "Viewed PSG College of Technology", tag: "College", time: "2 hours ago" },
  { id: 2, label: "Chat with Rohit Kumar (PSG Tech)", tag: "Senior", time: "Yesterday" },
  { id: 3, label: "Saved SSN College of Engineering", tag: "College", time: "Yesterday" },
  { id: 4, label: "Predicted chances for JEE Main 2024", tag: "Prediction", time: "2 days ago" },
  { id: 5, label: "Asked AI Assistant: 'Best CSE colleges in Tamil Nadu?'", tag: "AI Assistant", time: "2 days ago" },
];
