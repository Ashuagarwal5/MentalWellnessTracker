const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Quote = require('../models/Quote');
const Resource = require('../models/Resource');

// Load environment variables
dotenv.config();

const DEFAULT_ADMIN = {
  fullName: 'System Administrator',
  email: 'admin@wellness.com',
  password: 'AdminPass123!',
  examType: 'Other',
  role: 'admin',
};

const DEFAULT_QUOTES = [
  { text: "Your exam score does not define your worth or potential as a human being.", author: "Mental Health Alliance" },
  { text: "It's not about being perfect. It's about showing up, taking a breath, and doing your best today.", author: "Anonymous" },
  { text: "Do not compare your Chapter 1 with someone else's Chapter 20. Your journey is yours alone.", author: "Focus Hub" },
  { text: "Rest is not laziness. Rest is an essential part of the preparation process.", author: "Dr. Wellness" },
  { text: "One mock test or mock score is just feedback, not a final verdict on your intelligence.", author: "Exam Coach" },
  { text: "Focus on the process, not just the outcome. Small, daily efforts compound into major breakthroughs.", author: "James Clear" },
  { text: "Taking a deep breath is not a waste of study time. It is a system reboot for your brain.", author: "Mindfulness Advisor" },
  { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { text: "You don't have to carry the weight of everyone's expectations. Run your own race.", author: "Student Care Team" },
  { text: "Believe in yourself and all that you are. Know that there is something inside you that is greater than any obstacle.", author: "Christian D. Larson" }
];

const DEFAULT_RESOURCES = [
  // Breathing
  {
    title: 'Box Breathing Technique',
    category: 'Breathing',
    duration: '4 mins',
    content: `Box breathing is a simple relaxation technique that reset your nervous system:
1. Inhale slowly through your nose for a count of 4.
2. Hold your breath for a count of 4.
3. Exhale completely through your mouth for a count of 4.
4. Hold your lungs empty for a count of 4.
Repeat this cycle for 4 minutes to restore focus and reduce anxiety.`,
  },
  {
    title: '4-7-8 Breathing Method',
    category: 'Breathing',
    duration: '5 mins',
    content: `The 4-7-8 technique acts as a natural tranquilizer for the nervous system:
1. Exhale completely through your mouth.
2. Close your mouth and inhale quietly through your nose for a count of 4.
3. Hold your breath for a count of 7.
4. Exhale audibly through your mouth making a 'whoosh' sound for a count of 8.
Repeat this cycle 4 times. Excellent for reducing pre-exam jitters or sleeping better.`,
  },
  // Study Break
  {
    title: 'Active Pomodoro Stretching Break',
    category: 'Study Break',
    duration: '5 mins',
    content: `Get up from your study chair during your break:
1. Neck Rolls: Gently roll your neck clockwise, then counterclockwise (1 min).
2. Shoulder Rolls: Roll shoulders backwards, then forwards (1 min).
3. Back Stretch: Stand up, lock fingers, push hands upwards, and lean slightly back (1 min).
4. Quad Stretch: Hold onto a wall and stretch your quad muscles (1 min per leg).
5. Water Refill: Take a slow glass of water before sitting back down.`,
  },
  {
    title: 'Cognitive Reset (Off-Screen Break)',
    category: 'Study Break',
    duration: '10 mins',
    content: `Do not check your phone or social media during study breaks. Instead:
1. Look out of a window at a distant object to rest your eyes (2 mins).
2. Step outside or onto a balcony to get fresh air (3 mins).
3. Sit quietly in a comfortable chair and focus purely on surrounding sounds (3 mins).
4. Stretch your arms and take a sip of water (2 mins).
This resets your brain's processing capacity for the next session.`,
  },
  // Focus Tip
  {
    title: 'Active Recall over Re-reading',
    category: 'Focus Tip',
    duration: 'Quick Read',
    content: `Re-reading notes creates an illusion of competence. Use Active Recall instead:
1. Close your textbook or cover your notes.
2. Write down or explain out loud everything you can remember about the topic from memory.
3. Open your book to verify and fill in the gaps in a different color ink.
This forces your brain to retrieve information, strengthening synaptic connections.`,
  },
  {
    title: 'Spaced Repetition Schedule',
    category: 'Focus Tip',
    duration: 'Quick Read',
    content: `Reviewing information at spaced intervals prevents the 'Forgetting Curve':
- Review 1: 1 day after learning
- Review 2: 3 days after learning
- Review 3: 7 days after learning
- Review 4: 15 days after learning
- Review 5: 30 days after learning
Use flashcards (like Anki) to make spaced review seamless and rapid.`,
  },
  // Affirmation
  {
    title: 'Positive Mindset Affirmations',
    category: 'Affirmation',
    duration: 'Daily',
    content: `Read these statements aloud before starting your study session:
1. 'I am capable of understanding complex concepts.'
2. 'My progress is valid, regardless of how fast or slow it is.'
3. 'One exam score does not define my future or my value.'
4. 'I am doing my best, and my best is enough.'
5. 'I choose to focus on my growth, not my comparisons.'`,
  },
  // Article
  {
    title: 'Dealing with Mock Test Scoring Anxiety',
    category: 'Article',
    duration: '5 mins read',
    content: `It is common to feel devastated when mock scores drop. Here is how to handle it:
1. Reframe the Mock: Mock tests are not predictions. They are diagnostic tools to find weaknesses before the real exam. A mistake in a mock is a blessing; it's one less mistake on the main day.
2. Analyze the Errors: Categorize mistakes into: Conceptual Errors (need to study), Silly Mistakes (need more focus/calmness), and Time Management Issues (need pacing).
3. Take a 1-hour Break: Walk away from the analysis immediately after getting the score. Return when your emotions settle.
Remember, your preparation is a marathon, not a sprint. Every score is a lesson, not a sentence.`,
  },
];

const seedDB = async () => {
  try {
    // Connect to database
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mental-wellness');
    console.log('Database connected!');

    // 1. Clear database models
    console.log('Clearing existing Quotes and Resources...');
    await Quote.deleteMany({});
    await Resource.deleteMany({});

    // 2. Seed Quotes
    console.log('Seeding Quotes...');
    await Quote.insertMany(DEFAULT_QUOTES);
    console.log(`Successfully seeded ${DEFAULT_QUOTES.length} quotes!`);

    // 3. Seed Resources
    console.log('Seeding Resources...');
    await Resource.insertMany(DEFAULT_RESOURCES);
    console.log(`Successfully seeded ${DEFAULT_RESOURCES.length} resources!`);

    // 4. Seed Default Admin User if not exists
    console.log('Checking for default Admin user...');
    const adminExists = await User.findOne({ email: DEFAULT_ADMIN.email });
    if (!adminExists) {
      console.log('Creating default Admin user...');
      await User.create(DEFAULT_ADMIN);
      console.log('Default Admin user created successfully!');
      console.log('Email:', DEFAULT_ADMIN.email);
      console.log('Password:', DEFAULT_ADMIN.password);
    } else {
      console.log('Admin user already exists.');
    }

    console.log('Database seeding process completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDB();
