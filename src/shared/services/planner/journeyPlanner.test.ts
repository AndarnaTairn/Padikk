import { parseSyllabusFromText } from "../parser/syllabusParser";
import { generateJourneyPlan, regenerateRemainingJourney } from "./journeyPlanner";

// Simple custom assertion helper
const assert = (condition: boolean, message: string) => {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
};

const runTests = () => {
  console.log("=== Running Padikk Planner Engine Tests ===");

  // 1. Test Parser
  const rawSyllabus = `
    Module 1: Introduction to Coding
    - Variables and Types
    - Control Flow
    
    Module 2: Advanced Topics
    * Functions
    * Recursion
    * Data Structures
  `;
  
  const parsed = parseSyllabusFromText(rawSyllabus).pipeline.validation.modules;
  assert(parsed.length === 2, "Should parse exactly 2 modules");
  assert(parsed[0].title.includes("Module 1"), "First module title should match");
  assert(parsed[0].topics.length === 2, "First module should have 2 topics");
  assert(parsed[1].topics[2] === "Data Structures", "Third topic of second module should match");
  console.log("✓ Syllabus Parser Tests Passed");

  // 2. Test Plan Generator (Topics >= Days)
  const parsedModules = [
    { id: "m1", title: "Mod 1", topics: ["T1", "T2", "T3", "T4", "T5"] },
    { id: "m2", title: "Mod 2", topics: ["T6", "T7", "T8", "T9", "T10"] }
  ];
  // 10 topics, 5 days -> 2 topics per day
  const plans = generateJourneyPlan(parsedModules, 5, new Date("2026-07-05"));
  assert(plans.length === 5, "Should generate exactly 5 day plans");
  assert(plans[0].topics.length === 2, "Each day should have exactly 2 topics");
  assert(plans[0].topics[0].title === "T1", "First topic should be T1");
  assert(plans[4].topics[1].title === "T10", "Last topic should be T10");
  assert(plans.every(p => !p.completed), "All day plans should start uncompleted");
  console.log("✓ Plan Generator (Topics >= Days) Tests Passed");

  // 3. Test Plan Generator (Topics < Days, Backfilling)
  const parsedModules2 = [
    { id: "m1", title: "Mod 1", topics: ["T1", "T2"] }
  ];
  // 2 topics, 4 days -> should inject reviews
  const plans2 = generateJourneyPlan(parsedModules2, 4, new Date("2026-07-05"));
  assert(plans2.length === 4, "Should generate exactly 4 day plans");
  assert(plans2.every(p => p.topics.length > 0), "No day plans should be empty");
  
  // Check that T1 and T2 are assigned
  const assignedTitles = plans2.flatMap(p => p.topics.map(t => t.title));
  assert(assignedTitles.includes("T1"), "T1 must be present");
  assert(assignedTitles.includes("T2"), "T2 must be present");
  
  // Check that reviews are injected
  const reviews = assignedTitles.filter(t => t.startsWith("Revision & Practice"));
  assert(reviews.length === 2, "Should have injected exactly 2 revision topics");
  console.log("✓ Plan Generator (Topics < Days, Backfilling) Tests Passed");

  // 4. Test Adaptive Rescheduling (Missed Days)
  const initialModules = [
    { id: "m1", title: "Mod 1", topics: ["T1", "T2", "T3", "T4", "T5", "T6"] }
  ];
  // 6 topics, 6 days -> 1 topic per day
  const plans3 = generateJourneyPlan(initialModules, 6, new Date("2026-07-05"));
  
  // Complete day 1
  plans3[0].topics[0].completed = true;
  plans3[0].completed = true;

  // Simulate missing days 2, 3, 4 (active day is now day 4, i.e. index 3)
  const activeDayIndex = 3;
  const simulatedTodayStr = "2026-07-08"; // shifted from 2026-07-05 (which was day 1)
  
  const updatedPlans = regenerateRemainingJourney(plans3, activeDayIndex, simulatedTodayStr);
  
  assert(updatedPlans.length === 6, "Total days must remain 6");
  assert(updatedPlans[0].completed, "Completed past days should remain unchanged");
  assert(updatedPlans[1].topics.length === 0, "Missed day 2 topics should be cleared");
  assert(updatedPlans[2].topics.length === 0, "Missed day 3 topics should be cleared");
  
  // Check distribution on remaining days (index 3, 4, 5)
  const remainingDay1Topics = updatedPlans[3].topics;
  const remainingDay2Topics = updatedPlans[4].topics;
  const remainingDay3Topics = updatedPlans[5].topics;
  
  const totalRemainingAssigned = remainingDay1Topics.length + remainingDay2Topics.length + remainingDay3Topics.length;
  assert(totalRemainingAssigned === 5, `Should assign all 5 uncompleted topics, got ${totalRemainingAssigned}`);
  console.log("✓ Adaptive Rescheduling Tests Passed");

  console.log("=== All Tests Passed Successfully ===");
};

runTests();
