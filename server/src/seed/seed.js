import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Trail } from '../models/Trail.js';
import { Booking } from '../models/Booking.js';
import { FeedPost } from '../models/FeedPost.js';
import { SafetyAlert } from '../models/SafetyAlert.js';

dotenv.config();

function getUpcomingWeekends(count = 3) {
  const dates = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  while (dates.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    const day = cursor.getDay();
    if (day === 6 || day === 0) {
      dates.push(cursor.toISOString().slice(0, 10));
    }
  }
  return dates;
}

const PUNE_PICKUPS_SOUTH = [
  { name: 'Swargate Bus Stand (Gate 3)', time: '05:00 AM', landmark: 'Near Jedhe Chowk Subway' },
  { name: 'FC Road (Goodluck Chowk)', time: '05:20 AM', landmark: 'Outside Goodluck Cafe' },
  { name: 'Katraj Chowk', time: '05:45 AM', landmark: 'Bharati Vidyapeeth Signal' },
];

const PUNE_PICKUPS_WEST = [
  { name: 'Pune Station (Jahangir Side)', time: '04:45 AM', landmark: 'Near Alankar Talkies' },
  { name: 'Shivajinagar (Bank of Maharashtra)', time: '05:05 AM', landmark: 'JM Road Corner' },
  { name: 'Wakad Bridge (Hinjewadi Exit)', time: '05:35 AM', landmark: 'Near Sayaji Hotel' },
];

const PUNE_PICKUPS_NORTH = [
  { name: 'Deccan Gymkhana', time: '04:30 AM', landmark: 'Near Garware Bridge' },
  { name: 'Nashik Phata', time: '05:00 AM', landmark: 'Under Flyover Bus Stop' },
  { name: 'Bhosari Chowk', time: '05:15 AM', landmark: 'Landewadi Signal' },
];

async function runSeed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sahyadri_x';
  await connectDB(uri);
  console.log('Connected to MongoDB for seeding...');

  const weekends = getUpcomingWeekends(4);

  const trailsData = [
    {
      slug: 'rajgad-fort',
      name: 'Rajgad Fort',
      fortType: 'Hill Fort',
      region: 'Velhe / Bhor',
      baseVillage: 'Gunjavane',
      difficulty: 'moderate',
      elevationM: 1376,
      distanceKm: 11.2,
      durationHrs: 6.5,
      bestSeason: 'Post-Monsoon',
      summary:
        'Former capital of the Maratha Empire famous for its three sweeping machis — Padmavati, Suvela, and Sanjivani — and towering Balekilla citadel views.',
      highlights: ['Padmavati Temple', 'Suvela Machi Nedhe', 'Balekilla Sunrise', 'Verified Local Guide'],
      trekDates: [weekends[0], weekends[1], weekends[2]],
      priceInr: 899,
      maxSeats: 28,
      seatsBooked: 11,
      pickupPoints: PUNE_PICKUPS_SOUTH,
      verified: true,
      safetyStatus: 'open',
      themeColor: '#1f5e4b',
      location: { type: 'Point', coordinates: [73.6822, 18.2462] },
    },
    {
      slug: 'sinhagad-fort',
      name: 'Sinhagad Fort',
      fortType: 'Hill Fort',
      region: 'Haveli, Pune',
      baseVillage: 'Donje',
      difficulty: 'easy',
      elevationM: 1312,
      distanceKm: 5.4,
      durationHrs: 3.0,
      bestSeason: 'All Season',
      summary:
        'Pune’s classic sunrise endurance hike rising sharply above Donje village. Famous for crisp ridge winds, historic Tanaji Memorial, and piping-hot pithla-bhakri.',
      highlights: ['Pune Darwaza', 'Sunrise Point', 'Tanaji Memorial', 'Family Friendly'],
      trekDates: [weekends[0], weekends[1], weekends[3]],
      priceInr: 499,
      maxSeats: 35,
      seatsBooked: 22,
      pickupPoints: PUNE_PICKUPS_SOUTH,
      verified: true,
      safetyStatus: 'open',
      themeColor: '#2c6e49',
      location: { type: 'Point', coordinates: [73.7559, 18.3663] },
    },
    {
      slug: 'torna-fort',
      name: 'Torna Fort (Prachandagad)',
      fortType: 'Hill Fort',
      region: 'Velhe, Pune',
      baseVillage: 'Velhe',
      difficulty: 'hard',
      elevationM: 1403,
      distanceKm: 10.6,
      durationHrs: 6.0,
      bestSeason: 'Winter',
      summary:
        'The highest fort in Pune district with steep basalt scrambles, massive ramparts, and the iconic Budhla Machi ridge connecting toward Rajgad.',
      highlights: ['Zunjar Machi', 'Budhla Machi', 'Highest Fort in Pune', 'Steep Rock Patch'],
      trekDates: [weekends[1], weekends[2]],
      priceInr: 999,
      maxSeats: 20,
      seatsBooked: 8,
      pickupPoints: PUNE_PICKUPS_SOUTH,
      verified: true,
      safetyStatus: 'caution',
      themeColor: '#3a5a40',
      location: { type: 'Point', coordinates: [73.6219, 18.2768] },
    },
    {
      slug: 'lohagad-fort',
      name: 'Lohagad Fort',
      fortType: 'Hill Fort',
      region: 'Lonavala / Maval',
      baseVillage: 'Lohagadwadi',
      difficulty: 'easy',
      elevationM: 1033,
      distanceKm: 4.2,
      durationHrs: 2.5,
      bestSeason: 'Monsoon',
      summary:
        'Beginner-friendly Sahyadri fort famed for its dramatic Vinchu Kata (scorpion tail) fortification jutting into mist-filled valleys overlooking Pawna Lake.',
      highlights: ['Vinchu Kata Ridge', 'Four Massive Gates', 'Pawna Lake Views', 'Stone Steps'],
      trekDates: [weekends[0], weekends[2], weekends[3]],
      priceInr: 699,
      maxSeats: 30,
      seatsBooked: 14,
      pickupPoints: PUNE_PICKUPS_WEST,
      verified: true,
      safetyStatus: 'open',
      themeColor: '#25606e',
      location: { type: 'Point', coordinates: [73.4758, 18.7097] },
    },
    {
      slug: 'visapur-fort',
      name: 'Visapur Fort',
      fortType: 'Hill Fort',
      region: 'Lonavala / Maval',
      baseVillage: 'Bhaje',
      difficulty: 'moderate',
      elevationM: 1084,
      distanceKm: 6.5,
      durationHrs: 3.5,
      bestSeason: 'Monsoon',
      summary:
        'Twin sister of Lohagad featuring a sprawling plateau, old cannon ruins, and water-channel steps that turn into a shimmering staircase during showers.',
      highlights: ['Waterfall Stairway', 'Vast Plateau', 'Bhaja Caves Access', 'Cannon Ruins'],
      trekDates: [weekends[0], weekends[1]],
      priceInr: 749,
      maxSeats: 24,
      seatsBooked: 19,
      pickupPoints: PUNE_PICKUPS_WEST,
      verified: true,
      safetyStatus: 'caution',
      themeColor: '#365563',
      location: { type: 'Point', coordinates: [73.4914, 18.7219] },
    },
    {
      slug: 'harishchandragad',
      name: 'Harishchandragad',
      fortType: 'Hill Fort',
      region: 'Malshej / Akole',
      baseVillage: 'Pachnai',
      difficulty: 'hard',
      elevationM: 1424,
      distanceKm: 13.5,
      durationHrs: 7.5,
      bestSeason: 'Winter',
      summary:
        'Legendary Sahyadri massif home to the sheer semicircular Konkankada cliff, the submerged Shiva Linga inside Kedareshwar Cave, and Taramati Peak.',
      highlights: ['Konkankada Cliff', 'Kedareshwar Cave', 'Taramati Peak', 'Cloud Sea Views'],
      trekDates: [weekends[1], weekends[3]],
      priceInr: 1399,
      maxSeats: 22,
      seatsBooked: 10,
      pickupPoints: PUNE_PICKUPS_NORTH,
      verified: true,
      safetyStatus: 'caution',
      themeColor: '#6b4423',
      location: { type: 'Point', coordinates: [73.7764, 19.3924] },
    },
    {
      slug: 'kalsubai-peak',
      name: 'Kalsubai Peak',
      fortType: 'Peak',
      region: 'Bhandardara',
      baseVillage: 'Bari',
      difficulty: 'moderate',
      elevationM: 1646,
      distanceKm: 6.8,
      durationHrs: 4.5,
      bestSeason: 'Post-Monsoon',
      summary:
        'Maharashtra’s highest peak (“Everest of Maharashtra”) featuring iron ladders on steep rock sections and 360-degree sunrise panoramas across Sahyadri ranges.',
      highlights: ['Highest Point in MH', 'Iron Ladder Patches', 'Bhandardara Views', 'Night Trek Option'],
      trekDates: [weekends[2], weekends[3]],
      priceInr: 1299,
      maxSeats: 26,
      seatsBooked: 9,
      pickupPoints: PUNE_PICKUPS_NORTH,
      verified: true,
      safetyStatus: 'open',
      themeColor: '#8d5524',
      location: { type: 'Point', coordinates: [73.7113, 19.6012] },
    },
    {
      slug: 'andharban-jungle-trail',
      name: 'Andharban Forest Trail',
      fortType: 'Canyon / Valley',
      region: 'Tamhini Ghat',
      baseVillage: 'Pimpri Dam',
      difficulty: 'moderate',
      elevationM: 659,
      distanceKm: 13.0,
      durationHrs: 5.5,
      bestSeason: 'Monsoon',
      summary:
        'A dense, mist-shrouded descending forest walk across Tamhini Ghat’s ridge line overlooking the Kundalika Valley and Bhira reservoir.',
      highlights: ['Kundalika Valley', 'Dense Canopy', 'Stream Crossings', 'Descent Route'],
      trekDates: [weekends[1]],
      priceInr: 1099,
      maxSeats: 18,
      seatsBooked: 18,
      pickupPoints: PUNE_PICKUPS_WEST,
      verified: true,
      safetyStatus: 'restricted',
      themeColor: '#1b4332',
      location: { type: 'Point', coordinates: [73.4011, 18.4526] },
    },
  ];

  // Upsert trails so re-running seed is clean and idempotent
  const trailMap = new Map();
  for (const data of trailsData) {
    const trail = await Trail.findOneAndUpdate(
      { slug: data.slug },
      { $set: data },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    trailMap.set(data.slug, trail);
  }

  // Ensure demo users exist
  const demoPasswordHash = await bcrypt.hash('Trek@1234', 10);
  const demoUser = await User.findOneAndUpdate(
    { email: 'trekker@sahyadrix.in' },
    {
      $setOnInsert: {
        name: 'Aarav Kulkarni',
        email: 'trekker@sahyadrix.in',
        passwordHash: demoPasswordHash,
        city: 'Pune',
        experienceLevel: 'intermediate',
        role: 'user',
      },
    },
    { upsert: true, new: true }
  );

  const scoutUser = await User.findOneAndUpdate(
    { email: 'meera.scout@sahyadrix.in' },
    {
      $setOnInsert: {
        name: 'Meera Deshmukh',
        email: 'meera.scout@sahyadrix.in',
        passwordHash: demoPasswordHash,
        city: 'Pune',
        experienceLevel: 'advanced',
        role: 'user',
      },
    },
    { upsert: true, new: true }
  );

  const rohanUser = await User.findOneAndUpdate(
    { email: 'rohan.pune@sahyadrix.in' },
    {
      $setOnInsert: {
        name: 'Rohan Joshi',
        email: 'rohan.pune@sahyadrix.in',
        passwordHash: demoPasswordHash,
        city: 'Pimpri-Chinchwad',
        experienceLevel: 'beginner',
        role: 'user',
      },
    },
    { upsert: true, new: true }
  );

  // Seed alerts & feed posts cleanly (reset only feed/alerts so demo stays crisp)
  await SafetyAlert.deleteMany({});
  await SafetyAlert.insertMany([
    {
      trail: trailMap.get('andharban-jungle-trail')._id,
      title: 'Forest Dept Entry Restriction — Andharban',
      message:
        'Tamhini forest range officials have paused weekend group permits near Pimpri Dam due to slippery culvert crossings and high stream discharge.',
      severity: 'critical',
      category: 'forest',
      source: 'Maharashtra Forest Dept (Mulshi Range)',
      active: true,
    },
    {
      trail: trailMap.get('harishchandragad')._id,
      title: 'Gusty Ridge Winds at Konkankada',
      message:
        'Sustained 30–35 km/h winds and intermittent fog reported near the cliff edge. Stay at least 4m back from wet basalt ledges.',
      severity: 'warning',
      category: 'weather',
      source: 'IMD Ghat Desk / Field Scouts',
      active: true,
    },
    {
      trail: trailMap.get('torna-fort')._id,
      title: 'Loose Scree on Final Ascent Patch',
      message:
        'After last week’s showers, the rock patch below Binicha Darwaza has loose gravel. Trekking shoes with deep lugs strongly advised.',
      severity: 'advisory',
      category: 'route',
      source: 'SAHYADRI X Route Audit',
      active: true,
    },
    {
      trail: trailMap.get('visapur-fort')._id,
      title: 'Slippery Waterfall Steps Warning',
      message:
        'Algae buildup noticed on the stone stairway above Bhaje route. Expect slow queues between 8:00 AM and 10:30 AM on Sundays.',
      severity: 'advisory',
      category: 'route',
      source: 'SAHYADRI X Trail Scouts',
      active: true,
    },
    {
      trail: null,
      title: 'Weekend Traffic & Plastic-Free Advisory',
      message:
        'Forest checkpoints across Pune & Maval are strictly checking single-use plastic bottles. Carry steel/reusable flasks and depart before 5:30 AM to beat ghat traffic.',
      severity: 'info',
      category: 'crowd',
      source: 'SAHYADRI X Safety Desk',
      active: true,
    },
  ]);

  await FeedPost.deleteMany({});
  const now = Date.now();
  const feedDocs = [
    {
      author: scoutUser._id,
      trail: trailMap.get('rajgad-fort')._id,
      condition: 'clear',
      crowdLevel: 'low',
      message:
        'Reached Padmavati plateau at 6:40 AM — crisp 18°C air, zero fog on Balekilla, andGunjavane parking had plenty of space before 6 AM.',
      likes: [demoUser._id, rohanUser._id],
      createdAt: new Date(now - 25 * 60 * 1000),
    },
    {
      author: rohanUser._id,
      trail: trailMap.get('sinhagad-fort')._id,
      condition: 'crowded',
      crowdLevel: 'high',
      message:
        'Heavy Sunday morning rush near the Kalyan Darwaza steps and parking gate filling fast. Start at 5:30 AM if you want a peaceful climb.',
      likes: [demoUser._id],
      createdAt: new Date(now - 2 * 60 * 60 * 1000),
    },
    {
      author: demoUser._id,
      trail: trailMap.get('harishchandragad')._id,
      condition: 'foggy',
      crowdLevel: 'moderate',
      message:
        'Dense mist rolled across Konkankada around 7:15 AM — visibility down to 15m. Carry a windcheater and avoid rushing near the cliff.',
      likes: [scoutUser._id, rohanUser._id],
      createdAt: new Date(now - 5 * 60 * 60 * 1000),
    },
    {
      author: scoutUser._id,
      trail: trailMap.get('visapur-fort')._id,
      condition: 'slippery',
      crowdLevel: 'moderate',
      message:
        'Moss on the middle stone steps from Bhaje side is still damp. Watch your footing descending and skip flat sneakers!',
      likes: [demoUser._id],
      createdAt: new Date(now - 9 * 60 * 60 * 1000),
    },
    {
      author: rohanUser._id,
      trail: trailMap.get('lohagad-fort')._id,
      condition: 'parking',
      crowdLevel: 'low',
      message:
        'Smooth road up to Lohagadwadi! Small ₹50 car parking available near the tea stalls. Vinchu Kata breeze feels amazing today.',
      likes: [scoutUser._id],
      createdAt: new Date(now - 14 * 60 * 60 * 1000),
    },
    {
      author: scoutUser._id,
      trail: trailMap.get('andharban-jungle-trail')._id,
      condition: 'closed',
      crowdLevel: 'low',
      message:
        'Forest guard post at Pimpri Dam confirmed permits are paused this weekend until stream levels drop. Choose Lohagad or Rajgad instead.',
      likes: [demoUser._id, rohanUser._id],
      createdAt: new Date(now - 19 * 60 * 60 * 1000),
    },
  ];
  // Fix minor typo in Rajgad post
  feedDocs[0].message = feedDocs[0].message.replace('andGunjavane', 'and Gunjavane');
  await FeedPost.insertMany(feedDocs);

  // Seed one sample booking for the demo user so "My Bookings" isn't empty
  await Booking.findOneAndUpdate(
    { bookingCode: 'SX-DEMO01' },
    {
      $setOnInsert: {
        user: demoUser._id,
        trail: trailMap.get('rajgad-fort')._id,
        trekDate: weekends[0],
        seats: 2,
        pickupPoint: 'FC Road (Goodluck Chowk)',
        emergencyContact: '+91 98220 11223',
        notes: 'Window seats preferred if available.',
        pricePerSeatInr: 899,
        totalInr: 1798,
        status: 'confirmed',
        bookingCode: 'SX-DEMO01',
      },
    },
    { upsert: true }
  );

  // Ensure geospatial index exists immediately
  await Trail.syncIndexes();

  console.log('Seed complete:');
  console.log(`  - ${trailsData.length} verified Sahyadri trails (with 2dsphere index)`);
  console.log('  - 5 weather & forest safety alerts');
  console.log('  - 6 live trail condition feed updates');
  console.log('  - Demo account: trekker@sahyadrix.in / Trek@1234');

  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
