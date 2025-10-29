import { User, School, Challenge, TaskSubmission, Badge, Quiz, UserRole, TaskSubmissionStatus, GameItem, BinType, Game, QuizSprintQuestion, ForestItem, GameScore, EcoStrikeItem, EcoStrikeItemType, Notification, AuditLog } from '../types';

export const schools: School[] = [
  { id: 'school-1', name: 'Centurion University' },
];

export const badges: Badge[] = [
    { id: 'badge-1', title: 'Green Starter', description: 'Awarded for earning your first 100 points.', icon: '🌱', criteria: 100 },
    { id: 'badge-2', title: 'Eco Warrior', description: 'Awarded for reaching 500 eco-points.', icon: '🛡️', criteria: 500 },
    { id: 'badge-3', title: 'Planet Hero', description: 'Awarded for accumulating 1000 eco-points!', icon: '🌍', criteria: 1000 },
];

export let users: User[] = [
  {
    id: 'user-1',
    name: 'Priya Sharma',
    email: 'priya@cutmap.ac.in',
    password: 'password',
    role: UserRole.Student,
    schoolId: 'school-1',
    schoolName: 'Centurion University',
    points: 85,
    badges: [],
  },
  {
    id: 'user-2',
    name: 'Ravi',
    email: 'ravi@cutmap.ac.in',
    password: '123456',
    role: UserRole.Student,
    schoolId: 'school-1',
    schoolName: 'Centurion University',
    points: 150,
    badges: [badges[0]],
  },
  {
    id: 'user-3',
    name: 'Teja',
    email: 'teja@cutmap.ac.in',
    password: '123456',
    role: UserRole.Student,
    schoolId: 'school-1',
    schoolName: 'Centurion University',
    points: 210,
    badges: [badges[0]],
  },
  {
    id: 'user-teacher-1',
    name: 'Mr. Singh',
    email: 'teacher@cutmap.ac.in',
    password: 'password',
    role: UserRole.Teacher,
    schoolId: 'school-1',
    schoolName: 'Centurion University',
    points: 0,
    badges: [],
  },
  {
    id: 'user-admin-1',
    name: 'Admin User',
    email: 'admin@cutmap.ac.in',
    password: 'password',
    role: UserRole.Admin,
    schoolId: 'school-1',
    schoolName: 'Centurion University',
    points: 0,
    badges: [],
  },
];

export let challenges: Challenge[] = [
  {
    id: 'challenge-1',
    title: 'Waste Segregation Week',
    description: 'Properly segregate waste at home into dry, wet, and hazardous categories for a whole week. Submit a photo of your labeled bins.',
    points: 50,
    tags: ['Waste Management', 'Home'],
    createdBy: 'user-teacher-1',
    startDate: '2023-10-01',
    endDate: '2023-10-30',
  },
  {
    id: 'challenge-2',
    title: 'Plant a Sapling',
    description: 'Plant a tree sapling in your neighborhood or a designated area. Submit a picture of you with the newly planted sapling.',
    points: 100,
    tags: ['Plantation', 'Community'],
    createdBy: 'user-teacher-1',
    startDate: '2023-10-01',
    endDate: '2023-11-30',
  },
  {
    id: 'challenge-3',
    title: 'DIY Water Saver',
    description: 'Create a simple Do-It-Yourself water saving device for your home, like a bottle in the flush tank. Submit a photo and a small note on how it works.',
    points: 75,
    tags: ['Water Conservation', 'DIY'],
    createdBy: 'user-teacher-1',
    startDate: '2023-10-15',
    endDate: '2023-11-15',
  },
];

export let taskSubmissions: TaskSubmission[] = [
  {
    id: 'sub-1',
    userId: 'user-1',
    userName: 'Priya Sharma',
    challengeId: 'challenge-1',
    challengeTitle: 'Waste Segregation Week',
    photoUrl: 'https://picsum.photos/400/300?random=1',
    notes: 'Here are my segregated bins!',
    status: TaskSubmissionStatus.Pending,
    submittedAt: new Date().toISOString(),
    feedback: undefined,
  },
  {
    id: 'sub-2',
    userId: 'user-2',
    userName: 'Ravi',
    challengeId: 'challenge-2',
    challengeTitle: 'Plant a Sapling',
    photoUrl: 'https://picsum.photos/400/300?random=2',
    notes: 'Planted a mango sapling near my house.',
    status: TaskSubmissionStatus.Approved,
    submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    feedback: undefined,
  },
  {
    id: 'sub-3',
    userId: 'user-3',
    userName: 'Teja',
    challengeId: 'challenge-1',
    challengeTitle: 'Waste Segregation Week',
    photoUrl: 'https://picsum.photos/400/300?random=3',
    notes: 'This was a great learning experience.',
    status: TaskSubmissionStatus.Approved,
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    feedback: undefined,
  }
];

export let quizzes: Quiz[] = [
  {
    id: 'quiz-1',
    title: 'Climate Change Basics',
    questions: [
      { id: 'q1', text: 'Which gas is most responsible for global warming?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Helium'], correctAnswer: 'Carbon Dioxide' },
      { id: 'q2', text: 'What is the greenhouse effect?', options: ['Plants growing in a greenhouse', 'Gases in the atmosphere trapping heat', 'The Earth cooling down', 'Light reflecting off ice'], correctAnswer: 'Gases in the atmosphere trapping heat' },
      { id: 'q3', text: 'Melting glaciers and ice sheets contribute to what?', options: ['Lower sea levels', 'More land area', 'Rising sea levels', 'Colder oceans'], correctAnswer: 'Rising sea levels' },
      { id: 'q4', text: 'Which human activity releases the most carbon dioxide?', options: ['Breathing', 'Farming', 'Burning fossil fuels', 'Planting trees'], correctAnswer: 'Burning fossil fuels' },
      { id: 'q5', text: 'What is an example of a climate change impact?', options: ['More predictable weather', 'Stable temperatures', 'More extreme weather events', 'Longer winters everywhere'], correctAnswer: 'More extreme weather events' },
      { id: 'q6', text: 'What is deforestation?', options: ['Planting new trees', 'The cutting down of trees', 'Building forests in cities', 'Watering plants'], correctAnswer: 'The cutting down of trees' },
      { id: 'q7', text: 'The ozone layer protects us from which harmful radiation?', options: ['Infrared', 'X-ray', 'Ultraviolet (UV)', 'Gamma'], correctAnswer: 'Ultraviolet (UV)' },
      { id: 'q8', text: 'What is a carbon footprint?', options: ['A shoe print made of carbon', 'The total amount of greenhouse gases produced by an individual', 'A type of fossil', 'A method for cleaning coal'], correctAnswer: 'The total amount of greenhouse gases produced by an individual' },
      { id: 'q9', text: 'Ocean acidification is primarily caused by the absorption of what?', options: ['Oxygen', 'Plastic', 'Sunlight', 'Carbon Dioxide'], correctAnswer: 'Carbon Dioxide' },
      { id: 'q10', text: 'Which of these is a consequence of global warming?', options: ['Decreased sea levels', 'Expansion of polar ice caps', 'Changes in precipitation patterns', 'Less powerful storms'], correctAnswer: 'Changes in precipitation patterns' },
    ],
  },
  {
    id: 'quiz-2',
    title: 'Renewable Energy',
    questions: [
      { id: 're1', text: 'Which of these is NOT a renewable energy source?', options: ['Wind', 'Solar', 'Geothermal', 'Natural Gas'], correctAnswer: 'Natural Gas' },
      { id: 're2', text: 'What does a photovoltaic (PV) cell do?', options: ['Stores water', 'Generates heat', 'Converts sunlight to electricity', 'Measures wind speed'], correctAnswer: 'Converts sunlight to electricity' },
      { id: 're3', text: 'Hydropower generates electricity from...', options: ['Moving water', 'The sun\'s heat', 'Burning wood', 'Earth\'s internal heat'], correctAnswer: 'Moving water' },
      { id: 're4', text: 'What is the primary source of energy for wind turbines?', options: ['Rain', 'Sunlight', 'Wind', 'Gravity'], correctAnswer: 'Wind' },
      { id: 're5', text: 'Geothermal energy comes from...', options: ['The sun', 'The ocean tides', 'The Earth\'s internal heat', 'Burning plants'], correctAnswer: 'The Earth\'s internal heat' },
      { id: 're6', text: 'What is biomass energy?', options: ['Energy from water', 'Energy from wind', 'Energy from organic matter', 'Energy from rocks'], correctAnswer: 'Energy from organic matter' },
      { id: 're7', text: 'A major advantage of solar power is that it...', options: ['Works best at night', 'Is available everywhere', 'Does not produce greenhouse gases', 'Is very expensive'], correctAnswer: 'Does not produce greenhouse gases' },
      { id: 're8', text: 'What is a "wind farm"?', options: ['A place where crops are grown using wind', 'A single large windmill', 'A collection of wind turbines', 'A type of fan'], correctAnswer: 'A collection of wind turbines' },
      { id: 're9', text: 'Which renewable resource is driven by the moon\'s gravity?', options: ['Solar', 'Wind', 'Tidal', 'Geothermal'], correctAnswer: 'Tidal' },
      { id: 're10', text: 'What is a key challenge for wind and solar power?', options: ['They are too noisy', 'They are intermittent (not always available)', 'They use too much water', 'They are not powerful enough'], correctAnswer: 'They are intermittent (not always available)' },
    ],
  },
  {
    id: 'quiz-3',
    title: 'Water Wise Quiz',
    questions: [
      { id: 'ww1', text: 'What percentage of Earth\'s water is fresh water?', options: ['50%', '25%', '10%', '3%'], correctAnswer: '3%' },
      { id: 'ww2', text: 'Which of these uses the most water in a typical household?', options: ['Washing hands', 'Flushing toilets', 'Drinking', 'Watering plants'], correctAnswer: 'Flushing toilets' },
      { id: 'ww3', text: 'What is the term for saving water?', options: ['Hydration', 'Conservation', 'Evaporation', 'Purification'], correctAnswer: 'Conservation' },
      { id: 'ww4', text: 'Turning off the tap while brushing your teeth is an example of what?', options: ['Water pollution', 'Water conservation', 'Water heating', 'Water filtering'], correctAnswer: 'Water conservation' },
      { id: 'ww5', text: 'What is a drought?', options: ['A large flood', 'A long period with little or no rain', 'A type of river', 'A frozen lake'], correctAnswer: 'A long period with little or no rain' },
      { id: 'ww6', text: 'What is the water cycle?', options: ['A type of bicycle for water', 'A brand of bottled water', 'The movement of water on, above, and below the Earth', 'A way to clean water'], correctAnswer: 'The movement of water on, above, and below the Earth' },
      { id: 'ww7', text: 'Which of these is a major source of water pollution?', options: ['Fish breathing', 'Chemicals from factories and farms', 'Rainfall', 'Evaporation'], correctAnswer: 'Chemicals from factories and farms' },
      { id: 'ww8', text: 'What does "potable" water mean?', options: ['It is salt water', 'It is frozen', 'It is safe to drink', 'It is used for plants'], correctAnswer: 'It is safe to drink' },
      { id: 'ww9', text: 'Fixing a leaky faucet can save a lot of...?', options: ['Time', 'Electricity', 'Water', 'Heat'], correctAnswer: 'Water' },
      { id: 'ww10', text: 'What is rainwater harvesting?', options: ['Drinking rain directly', 'Collecting and storing rainwater for later use', 'Predicting when it will rain', 'Making it rain'], correctAnswer: 'Collecting and storing rainwater for later use' },
    ]
  },
  {
    id: 'quiz-4',
    title: 'Biodiversity Champions',
    questions: [
      { id: 'bc1', text: 'What is the biggest threat to biodiversity?', options: ['Habitat loss', 'Wildfires', 'Hurricanes', 'Volcanoes'], correctAnswer: 'Habitat loss' },
      { id: 'bc2', text: 'Which of these animals is a pollinator?', options: ['Lion', 'Bee', 'Snake', 'Fish'], correctAnswer: 'Bee' },
      { id: 'bc3', text: 'An ecosystem includes...', options: ['Only plants', 'Only animals', 'Living and non-living things', 'Only rocks and water'], correctAnswer: 'Living and non-living things' },
      { id: 'bc4', text: 'What is an endangered species?', options: ['A species that is dangerous', 'A species with a very large population', 'A species at risk of extinction', 'A newly discovered species'], correctAnswer: 'A species at risk of extinction' },
      { id: 'bc5', text: 'Why are coral reefs important for biodiversity?', options: ['They are pretty to look at', 'They provide homes for many marine species', 'They are a source of salt', 'They cause big waves'], correctAnswer: 'They provide homes for many marine species' },
      { id: 'bc6', text: 'What is a food chain?', options: ['A list of restaurants', 'How energy is passed from one living thing to another', 'A chain made of food', 'A type of grocery store'], correctAnswer: 'How energy is passed from one living thing to another' },
      { id: 'bc7', text: 'Which of the following helps protect biodiversity?', options: ['Creating national parks and reserves', 'Building more cities', 'Using more plastic', 'Cutting down forests'], correctAnswer: 'Creating national parks and reserves' },
      { id: 'bc8', text: 'An animal that only eats plants is called a(n)...', options: ['Carnivore', 'Omnivore', 'Herbivore', 'Insectivore'], correctAnswer: 'Herbivore' },
      { id: 'bc9', text: 'What is the role of a decomposer, like a mushroom?', options: ['To provide shade', 'To be food for large animals', 'To break down dead organic material', 'To produce oxygen'], correctAnswer: 'To break down dead organic material' },
      { id: 'bc10', text: 'Invasive species are a threat because they...', options: ['Are usually very friendly', 'Can outcompete native species for resources', 'Bring more tourists', 'Are good for the soil'], correctAnswer: 'Can outcompete native species for resources' },
    ]
  },
  {
    id: 'quiz-5',
    title: 'Sustainable Living',
    questions: [
      { id: 'sl1', text: 'What is the "3 R" rule?', options: ['Read, Write, Recite', 'Reduce, Reuse, Recycle', 'Run, Rest, Repeat', 'Rock, Roll, Rhyme'], correctAnswer: 'Reduce, Reuse, Recycle' },
      { id: 'sl2', text: 'Which of these is an example of "reusing"?', options: ['Buying a new water bottle', 'Using a glass jar to store food', 'Throwing away a plastic bag', 'Printing a new document'], correctAnswer: 'Using a glass jar to store food' },
      { id: 'sl3', text: 'Composting is a way to recycle what type of waste?', options: ['Plastic', 'Metal', 'Organic (food scraps)', 'Glass'], correctAnswer: 'Organic (food scraps)' },
      { id: 'sl4', text: 'What does "eating local" mean?', options: ['Eating at a local restaurant', 'Eating food grown or produced nearby', 'Eating only one type of food', 'Eating with your neighbors'], correctAnswer: 'Eating food grown or produced nearby' },
      { id: 'sl5', text: 'Which type of light bulb is most energy-efficient?', options: ['Incandescent', 'Halogen', 'Fluorescent', 'LED'], correctAnswer: 'LED' },
      { id: 'sl6', text: 'What is "fast fashion"?', options: ['Clothing that helps you run faster', 'Expensive, high-quality clothing', 'Inexpensive clothing produced rapidly to follow trends', 'Custom-made clothing'], correctAnswer: 'Inexpensive clothing produced rapidly to follow trends' },
      { id: 'sl7', text: 'Carpooling or using public transport helps reduce what?', options: ['Water usage', 'Food waste', 'Air pollution', 'Noise pollution'], correctAnswer: 'Air pollution' },
      { id: 'sl8', text: 'What is a major benefit of using a reusable shopping bag?', options: ['It holds more items', 'It reduces plastic waste', 'It is more colorful', 'It is free'], correctAnswer: 'It reduces plastic waste' },
      { id: 'sl9', text: 'What is "phantom load" or "vampire power"?', options: ['Electricity used by ghosts', 'Power from a battery', 'Electricity used by electronics when they are off or in standby', 'A type of solar power'], correctAnswer: 'Electricity used by electronics when they are off or in standby' },
      { id: 'sl10', text: 'Which of these is a sustainable way to travel short distances?', options: ['Driving a car', 'Taking a taxi', 'Walking or cycling', 'Using a private jet'], correctAnswer: 'Walking or cycling' },
    ]
  },
  {
    id: 'quiz-6',
    title: 'Pollution Solutions',
    questions: [
      { id: 'ps1', text: 'What is the main cause of water pollution?', options: ['Dumping waste in water bodies', 'Evaporation', 'Rain', 'Aquatic animals'], correctAnswer: 'Dumping waste in water bodies' },
      { id: 'ps2', text: 'Smog is a type of...', options: ['Water pollution', 'Air pollution', 'Soil pollution', 'Noise pollution'], correctAnswer: 'Air pollution' },
      { id: 'ps3', text: 'Which of these is a non-biodegradable pollutant?', options: ['Paper bag', 'Apple core', 'Plastic bottle', 'Fallen leaf'], correctAnswer: 'Plastic bottle' },
      { id: 'ps4', text: 'What is noise pollution?', options: ['Loud, unwanted, or harmful sound', 'A type of music', 'The sound of nature', 'A quiet library'], correctAnswer: 'Loud, unwanted, or harmful sound' },
      { id: 'ps5', text: 'How can planting trees help reduce air pollution?', options: ['They block the wind', 'They absorb carbon dioxide and produce oxygen', 'They make noise', 'They use a lot of water'], correctAnswer: 'They absorb carbon dioxide and produce oxygen' },
      { id: 'ps6', text: 'What is light pollution?', options: ['A power outage', 'Excessive or misdirected artificial light', 'The light from the sun', 'A type of camera flash'], correctAnswer: 'Excessive or misdirected artificial light' },
      { id: 'ps7', text: 'What is a landfill?', options: ['A park for land animals', 'A place to store water', 'A site for the disposal of waste materials by burial', 'A type of farm'], correctAnswer: 'A site for the disposal of waste materials by burial' },
      { id: 'ps8', text: 'Acid rain is caused by pollutants like sulfur dioxide and nitrogen oxides reacting with...', options: ['Sunlight', 'Oxygen', 'Water in the atmosphere', 'Soil'], correctAnswer: 'Water in the atmosphere' },
      { id: 'ps9', text: 'What is the primary source of plastic pollution in oceans?', options: ['Land-based activities', 'Ships and fishing boats', 'Marine animals', 'Underwater volcanoes'], correctAnswer: 'Land-based activities' },
      { id: 'ps10', text: 'Which of these actions can help reduce land pollution?', options: ['Using more pesticides', 'Properly disposing of hazardous waste', 'Littering', 'Deforestation'], correctAnswer: 'Properly disposing of hazardous waste' },
    ]
  },
  {
    id: 'quiz-7',
    title: 'Oceans and Marine Life',
    questions: [
      { id: 'om1', text: 'What is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], correctAnswer: 'Pacific' },
      { id: 'om2', text: 'What is coral bleaching?', options: ['Painting corals white', 'Corals expelling algae and turning white due to stress', 'A type of colorful coral', 'A cleaning process for aquariums'], correctAnswer: 'Corals expelling algae and turning white due to stress' },
      { id: 'om3', text: 'What are microplastics?', options: ['Large pieces of plastic', 'A brand of plastic toys', 'Tiny plastic particles that pollute the environment', 'A type of soft plastic'], correctAnswer: 'Tiny plastic particles that pollute the environment' },
      { id: 'om4', text: 'The Great Barrier Reef is located off the coast of which country?', options: ['Brazil', 'Australia', 'India', 'South Africa'], correctAnswer: 'Australia' },
      { id: 'om5', text: 'What is overfishing?', options: ['Fishing for fun', 'Catching too many fish at once, so the population cannot recover', 'Using a very large fishing net', 'Fishing in a restricted area'], correctAnswer: 'Catching too many fish at once, so the population cannot recover' },
      { id: 'om6', text: 'What is the main purpose of a Marine Protected Area (MPA)?', options: ['To promote tourism', 'To allow unlimited fishing', 'To conserve marine ecosystems and biodiversity', 'To build underwater hotels'], correctAnswer: 'To conserve marine ecosystems and biodiversity' },
      { id: 'om7', text: 'Which marine animal is known for its long migration journeys?', options: ['Sea urchin', 'Humpback whale', 'Clownfish', 'Starfish'], correctAnswer: 'Humpback whale' },
      { id: 'om8', text: 'What is the deep-sea zone with no sunlight called?', options: ['The Sunlight Zone', 'The Twilight Zone', 'The Midnight Zone', 'The Surface Zone'], correctAnswer: 'The Midnight Zone' },
      { id: 'om9', text: 'What is a major threat to sea turtles?', options: ['Eating jellyfish', 'Plastic pollution and getting caught in fishing gear', 'Swimming too fast', 'Cold water'], correctAnswer: 'Plastic pollution and getting caught in fishing gear' },
      { id: 'om10', text: 'Phytoplankton are important because they...', options: ['Are the largest animals in the ocean', 'Form the base of most marine food webs and produce oxygen', 'Clean up oil spills', 'Build coral reefs'], correctAnswer: 'Form the base of most marine food webs and produce oxygen' },
    ]
  }
];

export let games: Game[] = [
    { 
        id: 'game-1',
        title: 'Waste Sorting Challenge',
        description: 'Drag items to the correct bin: compost, recycling, or landfill. Test your knowledge against the clock!',
        path: '/games/waste-sorting',
        icon: '♻️'
    },
    { 
        id: 'game-2',
        title: 'Eco-Quiz Sprint',
        description: 'Answer as many rapid-fire environmental questions as you can in 90 seconds. How high can you score?',
        path: '/games/eco-quiz-sprint',
        icon: '⚡️'
    },
    {
        id: 'game-3',
        title: 'Forest Guardian',
        description: 'Clean up the polluted forest in this 3D-like isometric game. Click the trash to restore nature\'s beauty!',
        path: '/games/forest-guardian',
        icon: '🌳'
    },
    {
        id: 'game-4',
        title: 'Eco Strike',
        description: 'Whack-a-mole, but for the planet! Strike down hazards like plastic bottles and factories, but avoid the helpers!',
        path: '/games/eco-strike',
        icon: '💥'
    }
];

export let gameScores: GameScore[] = [
    // Mock scores for Waste Sorting
    { userId: 'user-2', userName: 'Ravi', gameId: 'game-1', score: 12, timestamp: Date.now() - 100000 },
    { userId: 'user-3', userName: 'Teja', gameId: 'game-1', score: 10, timestamp: Date.now() - 200000 },
    // Mock scores for Eco-Quiz Sprint
    { userId: 'user-3', userName: 'Teja', gameId: 'game-2', score: 8, timestamp: Date.now() - 50000 },
    // Mock scores for Forest Guardian
    { userId: 'user-1', userName: 'Priya Sharma', gameId: 'game-3', score: 8, timestamp: Date.now() - 300000 },
    { userId: 'user-2', userName: 'Ravi', gameId: 'game-3', score: 7, timestamp: Date.now() - 400000 },
];

export const wasteSortingItems: GameItem[] = [
    // Level 1
    { id: 'item-1', name: 'Apple Core', emoji: '🍎', correctBin: BinType.Compost, level: 1 },
    { id: 'item-2', name: 'Plastic Bottle', emoji: '💧', correctBin: BinType.Recycling, level: 1 },
    { id: 'item-3', name: 'Newspaper', emoji: '📰', correctBin: BinType.Recycling, level: 1 },
    { id: 'item-8', name: 'Banana Peel', emoji: '🍌', correctBin: BinType.Compost, level: 1 },
    { id: 'item-9', name: 'Aluminum Can', emoji: '🥫', correctBin: BinType.Recycling, level: 1 },
    // Level 2
    { id: 'item-4', name: 'Used Battery', emoji: '🔋', correctBin: BinType.Landfill, level: 2 },
    { id: 'item-5', name: 'Glass Jar', emoji: '🫙', correctBin: BinType.Recycling, level: 2 },
    { id: 'item-6', name: 'Pizza Box (greasy)', emoji: '🍕', correctBin: BinType.Compost, level: 2 },
    { id: 'item-10', name: 'Chip Bag', emoji: '🍿', correctBin: BinType.Landfill, level: 2 },
    { id: 'item-11', name: 'Cardboard Box', emoji: '📦', correctBin: BinType.Recycling, level: 2 },
    // Level 3
    { id: 'item-7', name: 'Styrofoam Cup', emoji: '🥤', correctBin: BinType.Landfill, level: 3 },
    { id: 'item-12', name: 'Light Bulb', emoji: '💡', correctBin: BinType.Landfill, level: 3 },
    { id: 'item-13', name: 'Egg Shells', emoji: '🥚', correctBin: BinType.Compost, level: 3 },
    { id: 'item-14', name: 'Plastic Straw', emoji: '🍹', correctBin: BinType.Landfill, level: 3 },
    { id: 'item-15', name: 'Milk Carton', emoji: '🥛', correctBin: BinType.Recycling, level: 3 },
];

export const quizSprintQuestions: QuizSprintQuestion[] = [
    { id: 'sq1', text: "Which planet is known as the 'Blue Planet'?", options: ["Mars", "Earth", "Jupiter", "Venus"], correctAnswer: "Earth" },
    { id: 'sq2', text: "What process do plants use to make their own food?", options: ["Respiration", "Transpiration", "Photosynthesis", "Germination"], correctAnswer: "Photosynthesis" },
    { id: 'sq3', text: "What does 'biodegradable' mean?", options: ["Can be recycled", "Breaks down naturally", "Is harmful to animals", "Is made from plastic"], correctAnswer: "Breaks down naturally" },
    { id: 'sq4', text: "Which of these is NOT a fossil fuel?", options: ["Coal", "Oil", "Wood", "Natural Gas"], correctAnswer: "Wood" },
    { id: 'sq5', text: "The ozone layer protects us from which type of radiation?", options: ["Infrared", "X-ray", "Ultraviolet (UV)", "Gamma"], correctAnswer: "Ultraviolet (UV)" },
    { id: 'sq6', text: "What is the largest mammal on Earth?", options: ["Elephant", "Blue Whale", "Giraffe", "Great White Shark"], correctAnswer: "Blue Whale" },
    { id: 'sq7', text: "Which country has the largest rainforest?", options: ["India", "Congo", "Brazil", "Australia"], correctAnswer: "Brazil" },
    { id: 'sq8', text: "What is the main ingredient in glass?", options: ["Sand", "Clay", "Salt", "Sugar"], correctAnswer: "Sand" },
    { id: 'sq9', text: "What is the term for the variety of life in the world?", options: ["Ecology", "Biology", "Biodiversity", "Evolution"], correctAnswer: "Biodiversity" },
    { id: 'sq10', text: "Which of the following is a major greenhouse gas?", options: ["Oxygen", "Methane", "Nitrogen", "Argon"], correctAnswer: "Methane" },
];

export const forestTrashItems: ForestItem[] = [
    { id: 'ft1', name: 'Plastic Bottle', emoji: '💧', top: '70%', left: '25%' },
    { id: 'ft2', name: 'Can', emoji: '🥫', top: '50%', left: '55%' },
    { id: 'ft3', name: 'Plastic Bag', emoji: '🛍️', top: '80%', left: '70%' },
    { id: 'ft4', name: 'Apple Core', emoji: '🍎', top: '45%', left: '15%' },
    { id: 'ft5', name: 'Newspaper', emoji: '📰', top: '65%', left: '85%' },
    { id: 'ft6', name: 'Chip Bag', emoji: '🍿', top: '30%', left: '75%' },
    { id: 'ft7', name: 'Glass Bottle', emoji: '🍾', top: '85%', left: '40%' },
    { id: 'ft8', name: 'Styrofoam Cup', emoji: '🥤', top: '25%', left: '30%' },
];

export const ecoStrikeItems: EcoStrikeItem[] = [
    // Hazards
    { id: 'es1', name: 'Plastic Bottle', emoji: '💧', type: EcoStrikeItemType.Hazard },
    { id: 'es2', name: 'Factory', emoji: '🏭', type: EcoStrikeItemType.Hazard },
    // Helpers
    { id: 'es6', name: 'Tree', emoji: '🌳', type: EcoStrikeItemType.Helper },
    { id: 'es7', name: 'Solar Panel', emoji: '☀️', type: EcoStrikeItemType.Helper },
];

export let notifications: Notification[] = [
    { id: `notif-${Date.now() - 10000}`, userId: 'user-1', message: 'Your submission for "Waste Segregation Week" was approved!', read: false, timestamp: new Date(Date.now() - 10000).toISOString() },
    { id: `notif-${Date.now() - 20000}`, userId: 'user-2', message: 'Congratulations! You\'ve earned the "Green Starter" badge! 🌱', read: true, timestamp: new Date(Date.now() - 20000).toISOString() },
    { id: `notif-${Date.now() - 30000}`, userId: 'user-teacher-1', message: 'Priya Sharma submitted a task for "Waste Segregation Week".', read: false, timestamp: new Date(Date.now() - 30000).toISOString() },
];

export let broadcasts: Notification[] = [
    {
        id: 'broadcast-initial-1',
        userId: 'broadcast',
        message: 'Welcome to the new school year! Let\'s make it a green one.',
        read: false,
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        senderName: 'Admin User',
        senderRole: UserRole.Admin,
        targetRole: UserRole.Student,
    }
];

export let auditLogs: AuditLog[] = [];

// Helper to update mock data
export const updateUserPoints = (userId: string, points: number): { updatedUser: User, newBadges: Badge[] } => {
  let awardedBadges: Badge[] = [];
  let updatedUser: User | undefined;
  users = users.map(u => {
    if (u.id === userId) {
      const newPoints = u.points + points;
      const newBadges = badges.filter(b => newPoints >= b.criteria && !u.badges.some(ub => ub.id === b.id));
      awardedBadges = newBadges;
      updatedUser = { ...u, points: newPoints, badges: [...u.badges, ...newBadges] };
      return updatedUser;
    }
    return u;
  });
  return { updatedUser: updatedUser!, newBadges: awardedBadges };
};

export const updateSubmissionStatus = (submissionId: string, status: TaskSubmissionStatus, feedback?: string) => {
    taskSubmissions = taskSubmissions.map(s => s.id === submissionId ? { ...s, status, feedback } : s);
};

export const addChallenge = (challenge: Challenge) => {
    challenges.unshift(challenge);
};

export const addTaskSubmission = (submission: TaskSubmission) => {
    taskSubmissions.unshift(submission);
};

export const addGameScore = (score: GameScore) => {
    gameScores.push(score);
};

export const deleteChallenge = (challengeId: string) => {
    challenges = challenges.filter(c => c.id !== challengeId);
};

export const addNotification = (notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
        ...notification,
        id: `notif-${Date.now()}`,
        timestamp: new Date().toISOString()
    };
    notifications.unshift(newNotification);
};

export const addQuiz = (quiz: Quiz) => {
    quizzes.push(quiz);
}

export const updateUserProfile = (userId: string, updates: Partial<Pick<User, 'name' | 'email' | 'profilePicUrl'>>): User | null => {
    let updatedUser: User | null = null;
    users = users.map(u => {
        if (u.id === userId) {
            updatedUser = { ...u, ...updates };
            return updatedUser;
        }
        return u;
    });
    return updatedUser;
};

export const updateUserPassword = (email: string, newPassword: string): boolean => {
    const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    if (userIndex !== -1) {
        users[userIndex].password = newPassword;
        return true;
    }
    return false;
};

export const changeUserPassword = (userId: string, oldPass: string, newPass: string): boolean => {
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
        if (users[userIndex].password === oldPass) {
            users[userIndex].password = newPass;
            return true;
        }
    }
    return false;
};

// --- Admin User Management Helpers ---
export const addUser = (user: User) => {
    users.push(user);
};

export const editUser = (updatedUser: User) => {
    users = users.map(u => u.id === updatedUser.id ? { ...u, ...updatedUser } : u);
};

export const removeUser = (userId: string) => {
    users = users.filter(u => u.id !== userId);
};

// --- Admin Game Management Helpers ---
export const addGame = (game: Game) => {
    games.push(game);
};

export const editGame = (updatedGame: Game) => {
    games = games.map(g => g.id === updatedGame.id ? updatedGame : g);
};

export const removeGame = (gameId: string) => {
    games = games.filter(g => g.id !== gameId);
};

// --- Admin Audit Log Helpers ---
export const addAuditLog = (adminId: string, adminName: string, action: string) => {
    const newLog: AuditLog = {
        id: `log-${Date.now()}`,
        adminId,
        adminName,
        action,
        timestamp: new Date().toISOString(),
    };
    auditLogs.unshift(newLog);
};

// --- Admin Broadcast Helper ---
export const sendBroadcastNotification = (sender: User, message: string, role: UserRole) => {
    const targetUsers = users.filter(u => u.role === role);
    targetUsers.forEach(user => {
        addNotification({ userId: user.id, message, read: false, senderName: sender.name, senderRole: sender.role });
    });
    // Also add to the central broadcast history
    const broadcastNotification: Notification = {
        id: `broadcast-${Date.now()}`,
        userId: 'broadcast', // Special ID for system-wide messages
        message,
        read: false, // Not relevant for history
        timestamp: new Date().toISOString(),
        senderName: sender.name,
        senderRole: sender.role,
        targetRole: role,
    };
    broadcasts.unshift(broadcastNotification);
};

export const sendTeacherBroadcast = (teacherId: string, message: string) => {
    const teacher = users.find(u => u.id === teacherId);
    if (!teacher) return;

    const targetStudents = users.filter(u => u.role === UserRole.Student && u.schoolId === teacher.schoolId);
    targetStudents.forEach(student => {
        addNotification({ userId: student.id, message, read: false, senderName: teacher.name, senderRole: teacher.role });
    });

    const broadcastNotification: Notification = {
        id: `broadcast-${Date.now()}`,
        userId: 'broadcast',
        message,
        read: false,
        timestamp: new Date().toISOString(),
        senderName: teacher.name,
        senderRole: teacher.role,
        targetRole: UserRole.Student,
    };
    broadcasts.unshift(broadcastNotification);
};