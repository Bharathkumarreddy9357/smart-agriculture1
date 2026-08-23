const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { checkBookingOverlap } = require('../utils/bookingValidation');
const { generateRecommendations } = require('../services/recommendationService');
const Equipment = require('../models/Equipment');

dotenv.config();

const runTests = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gpcu');
    console.log('\n--- STARTING BACKEND BUSINESS LOGIC TESTS ---\n');

    // 1. Find Harvester
    const harvester = await Equipment.findOne({ category: 'Combine Harvester' });
    if (!harvester) {
      console.error('Test Error: Harvester not found. Run seed script first.');
      process.exit(1);
    }

    console.log(`Testing equipment overlap for: ${harvester.name}`);
    console.log('Seeded booking exists on 2026-08-15 from 10:00 to 18:00');

    // Overlapping case: 12:00 to 14:00 on 2026-08-15
    const overlap1 = await checkBookingOverlap(
      harvester._id,
      '2026-08-15',
      '2026-08-15',
      '12:00',
      '14:00'
    );
    console.log(`[TEST 1] Overlap 12:00 - 14:00 (Overlapping): ${overlap1 === true ? 'PASSED (Detected overlap)' : 'FAILED'}`);

    // Overlapping boundary check: 09:00 to 11:00 on 2026-08-15
    const overlap2 = await checkBookingOverlap(
      harvester._id,
      '2026-08-15',
      '2026-08-15',
      '09:00',
      '11:00'
    );
    console.log(`[TEST 2] Overlap 09:00 - 11:00 (Overlapping boundary): ${overlap2 === true ? 'PASSED (Detected overlap)' : 'FAILED'}`);

    // Non-overlapping case: 19:00 to 21:00 on 2026-08-15
    const overlap3 = await checkBookingOverlap(
      harvester._id,
      '2026-08-15',
      '2026-08-15',
      '19:00',
      '21:00'
    );
    console.log(`[TEST 3] Overlap 19:00 - 21:00 (Non-overlapping): ${overlap3 === false ? 'PASSED (No overlap detected)' : 'FAILED'}`);

    // 2. Test Recommendation Scores
    console.log('\nTesting AI Recommendation scoring...');
    
    // Farmer location: Tiruvallur Rural [80.0000, 13.1500], Crop: Paddy, Land size: 5 acres
    const recs = await generateRecommendations({
      crop: 'Paddy',
      landSize: 5,
      latitude: 13.1500,
      longitude: 80.0000,
      date: '2026-08-20'
    });

    console.log(`Found ${recs.length} recommendations in range.`);
    if (recs.length > 0) {
      console.log('\nTop Recommendation:');
      console.log(`Name: ${recs[0].equipment.name}`);
      console.log(`Score: ${recs[0].recommendationScore} / 100`);
      console.log(`Distance: ${recs[0].distance} km`);
      console.log(`Reasons: \n - ${recs[0].reasons.join('\n - ')}`);
      console.log('Breakdown:', recs[0].breakdown);
      
      const isCorrectTopMatch =
        recs[0].equipment.name.includes('Massey Ferguson Rotavator') ||
        recs[0].equipment.name.includes('Mahindra Arjun Novo 605 Harvester') ||
        recs[0].equipment.name.includes('John Deere 5050D Tractor');
      console.log(`[TEST 4] Top AI advisor compatibility match: ${isCorrectTopMatch ? 'PASSED' : 'FAILED'}`);
    } else {
      console.log('[TEST 4] FAILED (No recommendations returned)');
    }

    console.log('\n--- TESTS COMPLETED ---');
    process.exit(0);
  } catch (error) {
    console.error('Test Execution Error:', error);
    process.exit(1);
  }
};

runTests();
