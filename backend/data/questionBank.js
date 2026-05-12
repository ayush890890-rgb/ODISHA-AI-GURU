const QUESTION_BANK = {
  Mathematics: {
    easy: [
      { q: "What is 15 × 8?", opts: ["110","115","120","125"], ans: "120", topic: "Arithmetic" },
      { q: "Find the HCF of 12 and 18.", opts: ["3","4","6","9"], ans: "6", topic: "Number Theory" },
      { q: "What is the value of π (pi) approximately?", opts: ["3.14","3.41","2.14","3.12"], ans: "3.14", topic: "Constants" },
      { q: "What is 25% of 200?", opts: ["25","50","75","100"], ans: "50", topic: "Percentages" },
      { q: "Solve: 3x = 21. Find x.", opts: ["5","6","7","8"], ans: "7", topic: "Algebra" },
      { q: "What is the area of a rectangle with length 8cm and breadth 5cm?", opts: ["30cm²","35cm²","40cm²","45cm²"], ans: "40cm²", topic: "Geometry" },
      { q: "What is the square root of 144?", opts: ["11","12","13","14"], ans: "12", topic: "Number Theory" },
      { q: "If a triangle has angles 60°, 70°, then the third angle is?", opts: ["40°","50°","60°","70°"], ans: "50°", topic: "Geometry" },
    ],
    medium: [
      { q: "Solve the quadratic equation x² - 5x + 6 = 0.", opts: ["x=2,3","x=1,6","x=2,4","x=3,4"], ans: "x=2,3", topic: "Algebra" },
      { q: "What is the slope of a line passing through (1,2) and (3,6)?", opts: ["1","2","3","4"], ans: "2", topic: "Coordinate Geometry" },
      { q: "Find the value of sin 30° + cos 60°.", opts: ["0","1","0.5","1.5"], ans: "1", topic: "Trigonometry" },
      { q: "The sum of first 10 natural numbers is:", opts: ["45","50","55","60"], ans: "55", topic: "Series" },
      { q: "If P(A) = 0.4, then P(A') = ?", opts: ["0.4","0.5","0.6","0.7"], ans: "0.6", topic: "Probability" },
      { q: "Find the median of: 3, 5, 7, 9, 11", opts: ["5","7","9","11"], ans: "7", topic: "Statistics" },
      { q: "A train travels 300km in 5 hours. Speed = ?", opts: ["50km/h","55km/h","60km/h","65km/h"], ans: "60km/h", topic: "Distance-Speed-Time" },
      { q: "What is (a+b)² equal to?", opts: ["a²+b²","a²+2ab+b²","a²-2ab+b²","2a²+2b²"], ans: "a²+2ab+b²", topic: "Algebra" },
    ],
    hard: [
      { q: "If f(x) = x³ - 3x² + 2x, find f'(x).", opts: ["3x²-6x+2","3x²+6x+2","x²-6x+2","3x²-6x"], ans: "3x²-6x+2", topic: "Calculus" },
      { q: "The number of ways to arrange 5 books is:", opts: ["100","120","150","60"], ans: "120", topic: "Permutations" },
      { q: "∫x² dx = ?", opts: ["x³","x³/3 + C","2x + C","3x² + C"], ans: "x³/3 + C", topic: "Integration" },
      { q: "In how many ways can 2 boys and 3 girls sit alternately?", opts: ["6","12","24","36"], ans: "12", topic: "Permutations" },
      { q: "What is the distance between points (3,4) and (0,0)?", opts: ["4","5","6","7"], ans: "5", topic: "Coordinate Geometry" },
    ],
  },
  Science: {
    easy: [
      { q: "What is the chemical formula of water?", opts: ["H₂O","CO₂","O₂","H₂"], ans: "H₂O", topic: "Chemistry" },
      { q: "Which organ pumps blood in the human body?", opts: ["Liver","Kidney","Heart","Lungs"], ans: "Heart", topic: "Biology" },
      { q: "What is the SI unit of force?", opts: ["Joule","Newton","Watt","Pascal"], ans: "Newton", topic: "Physics" },
      { q: "Plants make food through the process of:", opts: ["Respiration","Photosynthesis","Digestion","Transpiration"], ans: "Photosynthesis", topic: "Biology" },
      { q: "Which planet is closest to the sun?", opts: ["Earth","Venus","Mercury","Mars"], ans: "Mercury", topic: "Astronomy" },
      { q: "Speed of light is approximately:", opts: ["3×10⁶m/s","3×10⁸m/s","3×10¹⁰m/s","3×10⁴m/s"], ans: "3×10⁸m/s", topic: "Physics" },
      { q: "DNA stands for:", opts: ["Dioxyribonucleic Acid","Deoxyribonucleic Acid","Diribonucleic Acid","None"], ans: "Deoxyribonucleic Acid", topic: "Biology" },
    ],
    medium: [
      { q: "What is Newton's Second Law of Motion?", opts: ["F=ma","F=m/a","F=m+a","a=F/m²"], ans: "F=ma", topic: "Physics" },
      { q: "Which gas is produced during photosynthesis?", opts: ["CO₂","N₂","O₂","H₂"], ans: "O₂", topic: "Biology" },
      { q: "What is the valency of Carbon?", opts: ["2","4","6","8"], ans: "4", topic: "Chemistry" },
      { q: "Ohm's Law states: V = ?", opts: ["IR","I/R","R/I","I+R"], ans: "IR", topic: "Physics" },
      { q: "Mitochondria is known as the powerhouse of:", opts: ["Cell","Nucleus","Ribosome","Golgi"], ans: "Cell", topic: "Biology" },
      { q: "HCl is a:", opts: ["Strong Acid","Weak Acid","Base","Salt"], ans: "Strong Acid", topic: "Chemistry" },
    ],
    hard: [
      { q: "What is the half-life of Carbon-14?", opts: ["5,730 years","3,000 years","10,000 years","1,000 years"], ans: "5,730 years", topic: "Nuclear Physics" },
      { q: "The process by which proteins are synthesized is called:", opts: ["Replication","Transcription","Translation","Mutation"], ans: "Translation", topic: "Biology" },
      { q: "Which quantum number determines the shape of an orbital?", opts: ["Principal","Azimuthal","Magnetic","Spin"], ans: "Azimuthal", topic: "Chemistry" },
    ],
  },
  English: {
    easy: [
      { q: "Identify the noun in: 'The dog runs fast.'", opts: ["The","dog","runs","fast"], ans: "dog", topic: "Grammar" },
      { q: "The plural of 'mouse' is:", opts: ["mouses","mice","mousse","mouse"], ans: "mice", topic: "Vocabulary" },
      { q: "Which is the correct spelling?", opts: ["Recieve","Receive","Receve","Recieved"], ans: "Receive", topic: "Spelling" },
      { q: "What part of speech is 'quickly'?", opts: ["Noun","Verb","Adjective","Adverb"], ans: "Adverb", topic: "Grammar" },
      { q: "He ___ to school every day. (go/goes)", opts: ["go","goes","gone","going"], ans: "goes", topic: "Tenses" },
    ],
    medium: [
      { q: "Which literary device is used in 'The world is a stage'?", opts: ["Simile","Metaphor","Alliteration","Personification"], ans: "Metaphor", topic: "Literature" },
      { q: "The passive voice of 'She writes a letter' is:", opts: ["A letter is written by her","She had written a letter","A letter was written","She is writing"], ans: "A letter is written by her", topic: "Grammar" },
      { q: "'To be or not to be' is from which Shakespeare play?", opts: ["Macbeth","Hamlet","Othello","Romeo & Juliet"], ans: "Hamlet", topic: "Literature" },
    ],
    hard: [
      { q: "What is synecdoche?", opts: ["Comparing two things using 'like'","A part representing the whole","Exaggeration for effect","Sound repetition"], ans: "A part representing the whole", topic: "Rhetoric" },
      { q: "The narrator who is not a character in the story is called:", opts: ["First-person","Second-person","Third-person omniscient","Unreliable"], ans: "Third-person omniscient", topic: "Narrative" },
    ],
  },
  'Social Science': {
    easy: [
      { q: "Who was the first Prime Minister of India?", opts: ["Sardar Patel","Mahatma Gandhi","Jawaharlal Nehru","B.R. Ambedkar"], ans: "Jawaharlal Nehru", topic: "History" },
      { q: "The capital of Odisha is:", opts: ["Cuttack","Puri","Bhubaneswar","Rourkela"], ans: "Bhubaneswar", topic: "Geography" },
      { q: "India gained independence in:", opts: ["1945","1946","1947","1948"], ans: "1947", topic: "History" },
      { q: "The longest river in India is:", opts: ["Godavari","Ganga","Yamuna","Brahmaputra"], ans: "Ganga", topic: "Geography" },
    ],
    medium: [
      { q: "The Dandi March was conducted in:", opts: ["1928","1930","1932","1934"], ans: "1930", topic: "History" },
      { q: "Which article of the Indian Constitution abolishes untouchability?", opts: ["Article 14","Article 17","Article 19","Article 21"], ans: "Article 17", topic: "Civics" },
      { q: "The Green Revolution primarily increased production of:", opts: ["Rice","Wheat","Cotton","Sugarcane"], ans: "Wheat", topic: "Economics" },
    ],
    hard: [
      { q: "The Non-Cooperation Movement was launched in:", opts: ["1918","1920","1922","1924"], ans: "1920", topic: "History" },
      { q: "Which Five-Year Plan in India focused on self-reliance?", opts: ["First","Third","Fourth","Fifth"], ans: "Fourth", topic: "Economics" },
    ],
  },
  'Computer Science': {
    easy: [
      { q: "What does CPU stand for?", opts: ["Central Processing Unit","Computer Personal Unit","Central Program Unit","Control Processing Unit"], ans: "Central Processing Unit", topic: "Hardware" },
      { q: "Which language is used to design websites?", opts: ["C++","Java","HTML","Python"], ans: "HTML", topic: "Web" },
      { q: "What does RAM stand for?", opts: ["Random Access Memory","Read Access Memory","Random Application Memory","Read Application Mode"], ans: "Random Access Memory", topic: "Hardware" },
      { q: "The binary number system uses how many digits?", opts: ["8","10","2","16"], ans: "2", topic: "Number Systems" },
    ],
    medium: [
      { q: "What is the output of: print(2**10) in Python?", opts: ["20","100","1024","512"], ans: "1024", topic: "Python" },
      { q: "Which data structure uses LIFO principle?", opts: ["Queue","Stack","Array","Tree"], ans: "Stack", topic: "Data Structures" },
      { q: "What does API stand for?", opts: ["Application Programming Interface","Applied Program Interface","App Process Interface","Application Process Integration"], ans: "Application Programming Interface", topic: "Programming" },
    ],
    hard: [
      { q: "The time complexity of binary search is:", opts: ["O(n)","O(n²)","O(log n)","O(n log n)"], ans: "O(log n)", topic: "Algorithms" },
      { q: "Which sorting algorithm has best average time complexity?", opts: ["Bubble Sort","Selection Sort","Merge Sort","Insertion Sort"], ans: "Merge Sort", topic: "Algorithms" },
    ],
  },
};

module.exports = QUESTION_BANK;
