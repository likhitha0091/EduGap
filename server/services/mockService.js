// High-quality mock data for Demo Mode fallback
export const mockCourse = {
  _id: 'mock_course_123',
  title: 'React & Modern Frontend Architecture.pdf',
  fileName: 'React_Modern_Frontend_Architecture.pdf',
  fileSize: 1048576, // 1MB
  chunksCount: 8,
  textLength: 12450,
  uploadedAt: new Date()
};

export const mockQuiz = {
  _id: 'mock_quiz_123',
  fileName: 'React_Quiz_Section_B.csv',
  totalStudents: 45,
  averageScore: 64.8,
  maxScore: 100,
  students: [
    { studentName: 'Alice Johnson', score: 85, percentage: 85 },
    { studentName: 'Bob Smith', score: 55, percentage: 55 },
    { studentName: 'Charlie Brown', score: 42, percentage: 42 },
    { studentName: 'David Lee', score: 78, percentage: 78 },
    { studentName: 'Emma Watson', score: 64, percentage: 64 }
  ],
  questionPerformance: [
    {
      questionIndex: 1,
      questionText: 'Which React Hook is used to schedule side-effects in a component?',
      topic: 'React Effects (useEffect)',
      averageScore: 8.8, // out of 10
      percentage: 88
    },
    {
      questionIndex: 2,
      questionText: 'What is the danger of setting state directly inside the body of a component render function?',
      topic: 'State Render Side-Effects',
      averageScore: 4.2, // out of 10
      percentage: 42
    },
    {
      questionIndex: 3,
      questionText: 'How can you prevent a context provider from rerendering all descendants when only a fraction of state changes?',
      topic: 'Context API Performance Optimization',
      averageScore: 4.8, // out of 10
      percentage: 48
    },
    {
      questionIndex: 4,
      questionText: 'What is the correct way to update an array inside state to preserve immutability?',
      topic: 'Immutability in React State',
      averageScore: 8.2, // out of 10
      percentage: 82
    },
    {
      questionIndex: 5,
      questionText: 'What parameter determines if a useEffect callback is executed on component updates?',
      topic: 'Effect Dependency Arrays',
      averageScore: 7.6, // out of 10
      percentage: 76
    }
  ],
  weakTopics: [
    {
      topic: 'State Render Side-Effects',
      averageScore: 4.2,
      percentage: 42,
      questionText: 'What is the danger of setting state directly inside the body of a component render function?'
    },
    {
      topic: 'Context API Performance Optimization',
      averageScore: 4.8,
      percentage: 48,
      questionText: 'How can you prevent a context provider from rerendering all descendants when only a fraction of state changes?'
    }
  ],
  uploadedAt: new Date()
};

export const mockAnalysis = {
  _id: 'mock_analysis_123',
  courseId: 'mock_course_123',
  quizId: 'mock_quiz_123',
  weakTopics: ['State Render Side-Effects', 'Context API Performance Optimization'],
  critique: {
    missingExamples: [
      {
        topic: 'State Render Side-Effects',
        critiqueText: 'The course syllabus notes that changing state causes a rerender, but it lacks a visual code example of an infinite loop (e.g., updating state inside the component body). Instructors should show how this causes a React "Maximum update depth exceeded" crash.'
      },
      {
        topic: 'Context API Performance Optimization',
        critiqueText: 'Section 4.2 of the course materials introduces useContext, but assumes standard usage is fine. It does not mention that any change to the context value prop forces a rerender of all consumers, completely omitting the need for splitting contexts or wrapping children in memo.'
      }
    ],
    complexExplanations: [
      {
        topic: 'State Render Side-Effects',
        critiqueText: 'The concept of the "Render Phase" vs "Commit Phase" is explained using heavy academic vocabulary. Rather than describing reconciliation algorithms, a simple timeline showing how state triggers rendering would help students grasp the sequencing.'
      },
      {
        topic: 'Context API Performance Optimization',
        critiqueText: 'The text describes consumer rerendering using generic abstract jargon ("context propagation propagation channels"). A concrete breakdown of why React bypasses shouldComponentUpdate/React.memo for consumers is missing.'
      }
    ],
    missingPracticalUnderstanding: [
      {
        topic: 'State Render Side-Effects',
        critiqueText: 'Students are memorizing "do not update state in render" without knowing why. When asked to write a conditional data fetch, 60% of students put the `fetch().then(data => setState(data))` right in the component body, triggering an infinite request loops.'
      },
      {
        topic: 'Context API Performance Optimization',
        critiqueText: 'Students believe wrapping a child component in React.memo prevents it from rerendering when context changes. They fail to understand that useContext hooks inside a memoized component bypass the memo wrapper entirely.'
      }
    ]
  },
  improvedContent: [
    {
      topic: 'State Render Side-Effects',
      simplifiedExplanation: 'React components are like calculation machines. The render phase must be a "pure" calculation: it takes inputs (props, state) and outputs HTML. If you update the state *during* this calculation, React gets confused, stops what it is doing, updates the state, and restarts the calculation. This triggers a never-ending cycle (infinite loop) that crashes the browser.',
      realWorldAnalogy: 'Imagine a chef following a recipe (rendering) to cook a soup. In the middle of cooking, they read a line that says "add salt, and also write down that you added salt on the whiteboard". Writing on the whiteboard (state update) triggers a rule where the chef must throw out the soup and start the recipe from scratch! They start again, add salt, write it down, throw it out, and repeat forever.',
      example: 'To avoid this, state updates must only happen inside event handlers (like clicking a button) or inside a useEffect hook which runs *after* the chef is done cooking and the soup is on the table.',
      codeExample: `// ❌ BAD: Infinite loop!
function BadComponent() {
  const [data, setData] = useState([]);
  
  // This runs DURING render, schedules a state update, triggers rerender, repeats!
  fetchData().then(res => setData(res)); 
  
  return <div>{data.length} items</div>;
}

//  GOOD: Run side-effect AFTER render
function GoodComponent() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    // This runs safely AFTER the component finishes rendering
    fetchData().then(res => setData(res));
  }, []); // Empty dependency array ensures it runs only ONCE when mounting
  
  return <div>{data.length} items</div>;
}`
    },
    {
      topic: 'Context API Performance Optimization',
      simplifiedExplanation: 'The React Context API is a post office that broadcasts packages directly to target components without passing them down through intermediate components. However, whenever the post office sends a new package (the context value changes), *every single* component listening to that post office (using useContext) immediately drops what it is doing and rerenders, even if they only needed a small piece of the package that did not change.',
      realWorldAnalogy: 'Imagine a subscription box company that sends a box with a magazine and a toy to 100 subscribers. If only the toy design changes, the company still forces every single subscriber to receive the entire box, open it, and review it, even if they only care about reading the magazine. It wastes a lot of time!',
      example: 'To optimize this, we can split one large context into smaller, specialized contexts (e.g. UserContext and ThemeContext), or use React.useMemo to memoize context values.',
      codeExample: `// ❌ BAD: Single large context updates EVERYTHING when any field changes
const DashboardContext = createContext();

function DashboardProvider({ children }) {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('light');
  
  // Changing theme forces ALL components subscribing to user to rerender!
  return (
    <DashboardContext.Provider value={{ user, theme, setTheme, setUser }}>
      {children}
    </DashboardContext.Provider>
  );
}

//  GOOD: Split contexts so updates are isolated
const UserContext = createContext();
const ThemeContext = createContext();

function AppProviders({ children }) {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('light');
  
  return (
    <UserContext.Provider value={{ user, setUser }}>
      <ThemeContext.Provider value={{ theme, setTheme }}>
        {children}
      </ThemeContext.Provider>
    </UserContext.Provider>
  );
}`
    }
  ],
  createdAt: new Date()
};

export const mockBridgeNotes = {
  _id: 'mock_bridge_notes_123',
  analysisId: 'mock_analysis_123',
  notes: [
    {
      topic: 'State Render Side-Effects',
      title: "ELI5: Why React Loops When Setting State in Render",
      content: `When a React component runs, it executes its function body to determine what to display on the screen. This is called the **render phase**.

During this phase, the function must be **pure**. This means it should do nothing but calculate the UI. It shouldn't touch the outside world, fetch network data, or change states.

If you call \`setState\` directly inside the function body, React intercepts this and schedules a *new* render. But since it is still in the middle of the *current* render, it immediately throws away the current work and starts the function again. This restarts the cycle, calling \`setState\` again, and creating an **infinite loop** that crashes the browser page.`,
      bullets: [
        "**Render Phase is for calculation only**: Never make network requests, set intervals, or call setState directly in the function body.",
        "**Effects are for side-effects**: Always wrap asynchronous data fetching or page alterations in a \`useEffect\` hook.",
        "**Event handlers are safe**: Changing state inside button click handlers, form submits, or input changes is perfectly fine because they run after rendering."
      ],
      highlightedConcepts: [
        "Render Phase",
        "Purity",
        "Infinite Loop",
        "useEffect Hook"
      ]
    },
    {
      topic: 'Context API Performance Optimization',
      title: "ELI5: Context API Rerender Storms and How to Tame Them",
      content: `React Context is amazing because it lets you pass state from a high-up parent component directly to a deep child component without "prop drilling" (passing props through every single intermediate component).

However, React Context has a major catch: **whenever the context value changes, every single component that uses \`useContext\` for that context will rerender**. 

It does not matter if the child component only uses \`context.user\` and only the \`context.theme\` changed—React will still force that child component to rebuild. If you have a large context with many consumers, this can lead to severe lag and dropped frames (known as Rerender Storms).`,
      bullets: [
        "**Splitting is winning**: Split large objects in contexts into separate, smaller context providers (e.g., separate \`UserContext\` from \`ThemeContext\`).",
        "**Pass components as children**: If a provider only holds static layouts, pass children down as a prop so React can skip rendering them.",
        "**Extract consumers**: Keep the components that call \`useContext\` as small and deep in the tree as possible, so high-level layouts don't get forced to rerender."
      ],
      highlightedConcepts: [
        "Prop Drilling",
        "Context Consumers",
        "Rerender Storms",
        "Context Splitting"
      ]
    }
  ]
};

export const mockQuizMCQ = {
  _id: 'mock_quiz_mcq_123',
  analysisId: 'mock_analysis_123',
  questions: [
    {
      questionText: "What occurs when you update a state variable directly inside the body of a React functional component (not in an effect or handler)?",
      options: [
        "The component updates quietly without rerendering.",
        "An infinite loop of renders is triggered, eventually crashing the application.",
        "React logs a warning but continues rendering normally.",
        "The state update is ignored by React's reconciliation engine."
      ],
      correctOptionIndex: 1,
      explanation: "Updating state inside the function body schedules another render. During that next render, the state is updated again, initiating an infinite loop of rendering that crashes the application.",
      topic: "State Render Side-Effects"
    },
    {
      questionText: "Which hook should be utilized to perform a data fetching operations when a React component loads?",
      options: [
        "useLayoutEffect",
        "useMemo",
        "useEffect",
        "useState"
      ],
      correctOptionIndex: 2,
      explanation: "useEffect is the standard React hook designed for handling side-effects like fetching data from an API, running safely after the render phase completes.",
      topic: "State Render Side-Effects"
    },
    {
      questionText: "Why does React Context often cause performance bottlenecks in complex applications?",
      options: [
        "It uses HTTP requests to transmit data between components.",
        "It forces all descendant components under the Provider to re-render, regardless of whether they call useContext.",
        "Any change to the context value forces every component calling useContext for that provider to re-render, even if they only use unchanged fields.",
        "Context data is stored in the browser's cookies, which slows down memory access."
      ],
      correctOptionIndex: 2,
      explanation: "React Context does not support partial subscriptions. If a component calls useContext(MyContext), any changes to any field inside MyContext's value will trigger a full re-render of that component.",
      topic: "Context API Performance Optimization"
    },
    {
      questionText: "If you have a component that uses React.memo and subscribes to a context via useContext, what happens when the context value changes?",
      options: [
        "The component does not re-render because React.memo blocks it.",
        "The component bypasses the React.memo cache and re-renders.",
        "React.memo checks context values for deep equality before deciding to render.",
        "The application throws a runtime error."
      ],
      correctOptionIndex: 1,
      explanation: "useContext bypasses React.memo. When context changes, components calling useContext will re-render regardless of whether they are wrapped in React.memo.",
      topic: "Context API Performance Optimization"
    },
    {
      questionText: "Which of the following is a recommended strategy to optimize React Context performance?",
      options: [
        "Avoid using Context completely and use global global variables.",
        "Split a single context containing multiple unrelated states into multiple specialized contexts.",
        "Store the context value in a useRef hook and call forceUpdate().",
        "Serialize context data as JSON strings before passing it to the Provider."
      ],
      correctOptionIndex: 1,
      explanation: "Splitting context isolates state changes. If a component only needs theme values, it can subscribe to ThemeContext and remain unaffected by updates to UserContext.",
      topic: "Context API Performance Optimization"
    }
  ]
};

// DYNAMIC MOCK GENERATORS FOR CUSTOM TOPICS (DEMO MODE)
export const generateDynamicMockAnalysis = (weakTopics) => {
  const critique = {
    missingExamples: [],
    complexExplanations: [],
    missingPracticalUnderstanding: []
  };
  const improvedContent = [];

  weakTopics.forEach((topic) => {
    critique.missingExamples.push({
      topic,
      critiqueText: `The course syllabus materials for "${topic}" cover the syntax but lack visual code examples showing actual usage. Instructors should add side-by-side comparisons of correct vs incorrect usages.`
    });
    
    critique.complexExplanations.push({
      topic,
      critiqueText: `The explanation of "${topic}" in Section 3 uses heavy academic terminology and complex logic diagrams. A simpler conceptual timeline showing how it executes would be far more effective.`
    });

    critique.missingPracticalUnderstanding.push({
      topic,
      critiqueText: `Students could state the definition of "${topic}" but failed basic implementations. This reveals a gap in practical, hands-on debugging exercises in standard assignments.`
    });

    improvedContent.push({
      topic,
      simplifiedExplanation: `Let's simplify "${topic}". At its core, it is a mechanism to solve a specific problem. Instead of thinking of it as a complex database or framework rule, think of it as a tool that automates repetitive checks, keeps data organized, and coordinates flow.`,
      realWorldAnalogy: `Imagine a building receptionist (representing "${topic}"). Instead of visitors searching every room in the office themselves, the receptionist directs them instantly to the right floor. This saves time and avoids congestion in the hallways.`,
      example: `For instance, when writing code or queries with "${topic}", check the input boundaries first to ensure the parameters are valid before executing the process.`,
      codeExample: `// 💡 Example showing how to implement ${topic} cleanly:
function optimize${topic.replace(/[^a-zA-Z]/g, '')}(input) {
  if (!input) return null;
  console.log("Processing ${topic} logic for:", input);
  return { status: "success", data: input };
}`
    });
  });

  return {
    _id: `dynamic_mock_analysis_${Date.now()}`,
    weakTopics,
    critique,
    improvedContent,
    createdAt: new Date()
  };
};

export const generateDynamicMockBridgeNotes = (weakTopics, improvedContent) => {
  const notes = weakTopics.map((topic) => {
    const content = improvedContent.find(c => c.topic === topic) || {
      simplifiedExplanation: `A simplified explanation for ${topic}.`
    };
    return {
      topic,
      title: `ELI5: Demystifying ${topic} in Simple Terms`,
      content: `${content.simplifiedExplanation}\n\nUnderstanding this topic is critical because it forms the building block for advanced implementations in the course syllabus. By mastering the core rules, you will write cleaner and faster solutions.`,
      bullets: [
        `**Always check boundaries**: Ensure your variables are clean before starting operations.`,
        `**Isolate variables**: Keep this logic separate from other components to avoid conflicts.`,
        `**Think about the receptionist**: Remember our analogy to understand why routing is efficient.`
      ],
      highlightedConcepts: [topic, 'Optimization', 'Best Practice']
    };
  });
  return { notes };
};

export const generateDynamicMockQuiz = (weakTopics) => {
  const questions = [];
  
  // Create 5 custom questions based on the weak topics list (cycling through them)
  for (let i = 0; i < 5; i++) {
    const topic = weakTopics[i % weakTopics.length];
    questions.push({
      questionText: `Which of the following describes the primary purpose or best practice when dealing with "${topic}"?`,
      options: [
        `To bypass memory safety rules and execute tasks asynchronously.`,
        `To structure operations cleanly, isolate logical components, and resolve understanding gaps.`,
        `To write code that compiles directly to binary without virtual representations.`,
        `To run local diagnostic checkers inside database indexes.`
      ],
      correctOptionIndex: 1, // Index 1 is correct
      explanation: `Option B is correct because "${topic}" focuses on organizing operational logic cleanly, isolating side-effects, and ensuring performance stability across platforms.`,
      topic
    });
  }
  return questions;
};

