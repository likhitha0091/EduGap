import { getGemini, getPinecone, getSettings } from '../config/settings.js';
import * as mockService from './mockService.js';

// Blacklist of invalid learning topic names (CSV headers, metadata fields)
export const isBlacklistedTopic = (topicName) => {
  if (!topicName) return true;
  const clean = topicName.trim().toLowerCase().replace(/[\s_-]/g, '');
  const blacklistedCleans = [
    'studentname', 'studentid', 'questionid', 'marks', 'score', 'points',
    'maxmarks', 'maxscore', 'status', 'result', 'outcome',
    'correctanswer', 'correctoption', 'selectedanswer', 'selectedoption',
    'csvheader', 'databasefield', 'metadata'
  ];
  return blacklistedCleans.includes(clean);
};

export const filterValidTopics = (topics) => {
  if (!topics || !Array.isArray(topics)) return [];
  return topics.filter(t => t && typeof t === 'string' && !isBlacklistedTopic(t));
};

// Helper to get active Gemini client
const getGeminiClient = () => {
  const client = getGemini();
  if (!client) {
    throw new Error('Gemini API is not configured. Please add your API key in Settings.');
  }
  return client;
};

// Helper to get active Pinecone index
const getPineconeIndex = async () => {
  const pc = getPinecone();
  if (!pc) {
    throw new Error('Pinecone is not configured. Please add your API key in Settings.');
  }
  const indexName = getSettings().PINECONE_INDEX || 'edugap';
  
  // Try to create index if it doesn't exist (only works with Pinecone API access)
  try {
    const indexesListObj = await pc.listIndexes();
    const indexes = indexesListObj.indexes.map(idx => idx.name);
    if (!indexes.includes(indexName)) {
      console.log(`[EduGap Pinecone] Creating index ${indexName}...`);
      await pc.createIndex({
        name: indexName,
        dimension: 1536, // Gemini text-embedding-004 outputs 768 or 1536 (default is 768 or 1536 depending on settings, text-embedding-004 is 768)
        metric: 'cosine',
        suppressErrors: true
      });
      // Give Pinecone time to initialize
      await new Promise(resolve => setTimeout(resolve, 15000));
    }
  } catch (err) {
    console.warn('[EduGap Pinecone] Index check/creation warning (might already exist):', err.message);
  }

  return pc.Index(indexName);
};

/**
 * Generates an embedding vector using Gemini API.
 */
export const generateEmbedding = async (text) => {
  if (getSettings().DEMO_MODE) {
    // Return dummy 768-dimension vector
    return Array(768).fill(0).map(() => Math.random());
  }

  const client = getGeminiClient();
  const model = client.getGenerativeModel({ model: 'text-embedding-004' });
  const result = await model.embedContent(text);
  if (!result || !result.embedding || !result.embedding.values) {
    throw new Error('Failed to generate embedding from Gemini API.');
  }
  return result.embedding.values;
};

/**
 * Chunks PDF text, embeds it, and upserts it to Pinecone.
 */
export const indexCourseMaterial = async (courseId, chunks) => {
  if (getSettings().DEMO_MODE) {
    console.log('[EduGap AI Service] Mock indexing course chunks in Pinecone');
    return;
  }

  console.log(`[EduGap AI Service] Embedding and indexing ${chunks.length} chunks...`);
  const index = await getPineconeIndex();
  
  // Process chunks in batches of 10 to avoid rate limits
  const batchSize = 10;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    const vectors = await Promise.all(
      batch.map(async (text, indexInBatch) => {
        const chunkIndex = i + indexInBatch;
        const embedding = await generateEmbedding(text);
        
        // Ensure dimensions are correct for text-embedding-004 (768 dimensions)
        return {
          id: `${courseId}_chunk_${chunkIndex}`,
          values: embedding,
          metadata: {
            courseId: courseId.toString(),
            text,
            chunkIndex
          }
        };
      })
    );

    await index.upsert(vectors);
    console.log(`[EduGap AI Service] Upserted chunks ${i} to ${i + batch.length - 1}`);
  }
};

/**
 * RAG - Queries Pinecone for course chunks similar to queryText.
 */
export const queryCourseChunks = async (courseId, queryText, topK = 3) => {
  if (getSettings().DEMO_MODE) {
    console.log('[EduGap AI Service] Mock querying course chunks in Pinecone');
    return [
      `Course content related to: ${queryText}. React rendering processes calculate props and states to output a virtual representation of the DOM. Intercepting updates directly inside the component body triggers recursive updates.`,
      `Context API propagates changes. Any change to the Provider value causes all useContext consumers to rebuild. Avoid heavy provider values or isolate context layers.`
    ];
  }

  try {
    const index = await getPineconeIndex();
    const queryVector = await generateEmbedding(queryText);
    
    const response = await index.query({
      vector: queryVector,
      topK,
      includeMetadata: true,
      filter: { courseId: { $eq: courseId.toString() } }
    });

    if (!response || !response.matches) return [];
    return response.matches.map(match => match.metadata?.text).filter(Boolean);
  } catch (err) {
    console.error('[EduGap AI Service] Pinecone query failed, falling back to empty retrieval:', err.message);
    return [];
  }
};

/**
 * Runs RAG Analysis via Gemini using retrieved text chunks.
 */
export const runRAGAnalysis = async (weakTopics, courseId) => {
  const sanitizedWeakTopics = filterValidTopics(weakTopics);
  console.log('[EduGap AI Service] Detected Weak Topics:', sanitizedWeakTopics);

  if (getSettings().DEMO_MODE) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Check if topics match React default mock set
    const isReact = sanitizedWeakTopics.every(t => 
      t === 'State Render Side-Effects' || 
      t === 'Context API Performance Optimization' ||
      t === 'Immutability in React State' ||
      t === 'Effect Dependency Arrays' ||
      t === 'React Effects (useEffect)'
    );
    
    if (isReact) {
      console.log('[EduGap AI Service] Generated Topics:', mockService.mockAnalysis.improvedContent.map(item => item.topic));
      return mockService.mockAnalysis;
    }
    
    // Generate custom dynamic mock critique and improved content based on custom CSV uploads!
    const mockResult = mockService.generateDynamicMockAnalysis(sanitizedWeakTopics);
    console.log('[EduGap AI Service] Generated Topics:', mockResult.improvedContent.map(item => item.topic));
    return mockResult;
  }

  const client = getGeminiClient();
  const model = client.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: { responseMimeType: 'application/json' }
  });

  // For each weak topic, query similar chunks from Pinecone
  const topicsContext = [];
  const retrievedPineconeTopics = [];
  for (const topic of sanitizedWeakTopics) {
    const chunks = await queryCourseChunks(courseId, topic, 3);
    retrievedPineconeTopics.push(topic);
    topicsContext.push({
      topic,
      retrievedContext: chunks.join('\n\n')
    });
  }
  console.log('[EduGap AI Service] Retrieved Pinecone Topics:', retrievedPineconeTopics);
  console.log('[EduGap AI Service] Gemini Prompt Topics:', sanitizedWeakTopics);

  const prompt = `
    You are an expert AI Learning Architect.
    We are analyzing weak student learning topics in a course.
    
    CRITICAL INSTRUCTIONS:
    1. You MUST ignore all student names, student IDs, marks, question IDs, selected answers, correct answers, status, max marks, database fields, JSON keys, metadata, or CSV headers. 
    2. Do NOT analyze any student performance metrics or metadata. Focus ONLY on the academic concepts.
    3. ONLY analyze academic concepts that are present inside the uploaded PDF course material (provided in retrievedContext).
    4. If no matching course content exists in the retrievedContext for a topic, return a critique stating: "No matching course content found."
    5. NEVER invent topics or discuss any non-academic terms (like student names or CSV columns) as educational concepts.
    6. For each topic, your returned critique and content must strictly explain and refer only to the course concepts.
    
    We have identified these weak academic topics from student quiz performance:
    ${JSON.stringify(sanitizedWeakTopics, null, 2)}
    
    For each weak academic topic, we have retrieved the matching parts of the course materials (PDF content):
    ${JSON.stringify(topicsContext, null, 2)}
    
    Perform two tasks and return a single JSON object matching the schema below.
    
    Task 1: Content Critique
    Critique the course materials regarding these weak topics based ONLY on the retrievedContext. For each topic, cover:
    1. "missingExamples": Explain what academic examples are missing from the course material that would help clarify the concept.
    2. "complexExplanations": Detail what parts of the explanation in the course text are overly academic, confusing, or too dense.
    3. "missingPracticalUnderstanding": Analyze why students might lack practical, hands-on understanding of this concept based on the course materials.
    
    Task 2: Generate Remedial Content
    Generate improved study content to bridge this understanding gap. For each topic, provide:
    1. "simplifiedExplanation": A clear, simple explanation of the academic concept.
    2. "realWorldAnalogy": A relatable analogy that makes the academic concept instantly clear.
    3. "example": A concrete academic example showing the concept in action.
    4. "codeExample": (Optional) A code block demonstrating the concept, if applicable to technical topics, or null.
    
    Return EXACTLY a JSON object with this shape:
    {
      "critique": {
        "missingExamples": [
          { "topic": "Topic Name", "critiqueText": "detailed critique here" }
        ],
        "complexExplanations": [
          { "topic": "Topic Name", "critiqueText": "detailed critique here" }
        ],
        "missingPracticalUnderstanding": [
          { "topic": "Topic Name", "critiqueText": "detailed critique here" }
        ]
      },
      "improvedContent": [
        {
          "topic": "Topic Name",
          "simplifiedExplanation": "simple explanation",
          "realWorldAnalogy": "relatable analogy",
          "example": "example description",
          "codeExample": "optional code block string or null"
        }
      ]
    }
  `;

  const response = await model.generateContent(prompt);
  const resultText = response.response.text();
  try {
    const resultJson = JSON.parse(resultText);
    const generatedTopics = resultJson.improvedContent.map(item => item.topic);
    console.log('[EduGap AI Service] Generated Topics:', generatedTopics);
    return resultJson;
  } catch (err) {
    console.error('[EduGap AI Service] Failed to parse Gemini JSON response:', resultText);
    throw new Error('Failed to parse AI Analysis response JSON.');
  }
};

/**
 * Generates simplified Bridge Notes (ELI5 format) using Gemini.
 */
export const generateBridgeNotes = async (weakTopics, improvedContent) => {
  const sanitizedWeakTopics = filterValidTopics(weakTopics);
  console.log('[EduGap AI Service] Detected Weak Topics for Bridge Notes:', sanitizedWeakTopics);

  if (getSettings().DEMO_MODE) {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const isReact = sanitizedWeakTopics.every(t => 
      t === 'State Render Side-Effects' || 
      t === 'Context API Performance Optimization' ||
      t === 'Immutability in React State' ||
      t === 'Effect Dependency Arrays' ||
      t === 'React Effects (useEffect)'
    );
    
    if (isReact) {
      return mockService.mockBridgeNotes.notes;
    }
    
    const dynamicNotes = mockService.generateDynamicMockBridgeNotes(sanitizedWeakTopics, improvedContent);
    return dynamicNotes.notes;
  }

  const client = getGeminiClient();
  const model = client.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: { responseMimeType: 'application/json' }
  });

  const prompt = `
    You are an educator specialized in simplifying advanced academic topics.
    
    CRITICAL INSTRUCTIONS:
    1. The notes must be generated ONLY for the detected weak academic topics.
    2. You MUST ignore and never mention: student names, student IDs, student performance metrics, CSV files, database fields, question IDs, marks, status, or any other metadata.
    3. Explain ONLY academic course concepts.
    4. The style must be "Explain Like I'm Five" (ELI5) - using simple, conversational language, friendly tone, and clear conceptual scaffolding.
    5. Do not invent or reference non-academic subjects or CSV column headers as study topics.
    
    Using the following improved course explanations:
    ${JSON.stringify(improvedContent, null, 2)}
    
    Generate personalized study notes for the weak topics: ${JSON.stringify(sanitizedWeakTopics)}.
    
    For each topic, output:
    1. "topic": The exact name of the topic.
    2. "title": A catchy ELI5 title.
    3. "content": The simplified ELI5 explanatory text in markdown format.
    4. "bullets": An array of 3-4 key bullet points summarizing the core takeaways.
    5. "highlightedConcepts": An array of important vocabulary terms or keywords.
    
    Return EXACTLY a JSON object matching this structure:
    {
      "notes": [
        {
          "topic": "Topic Name",
          "title": "ELI5 Title",
          "content": "Simplified explanation text...",
          "bullets": ["point 1", "point 2"],
          "highlightedConcepts": ["Concept A", "Concept B"]
        }
      ]
    }
  `;

  const response = await model.generateContent(prompt);
  const resultText = response.response.text();
  try {
    const data = JSON.parse(resultText);
    return data.notes;
  } catch (err) {
    console.error('[EduGap AI Service] Failed to parse Gemini Bridge Notes JSON:', resultText);
    throw new Error('Failed to parse AI Bridge Notes response JSON.');
  }
};

/**
 * Generates a 5 MCQ quiz based on the weak topics.
 */
export const generateRemedialQuiz = async (weakTopics, improvedContent) => {
  const sanitizedWeakTopics = filterValidTopics(weakTopics);
  console.log('[EduGap AI Service] Detected Weak Topics for Remedial Quiz:', sanitizedWeakTopics);

  if (getSettings().DEMO_MODE) {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const isReact = sanitizedWeakTopics.every(t => 
      t === 'State Render Side-Effects' || 
      t === 'Context API Performance Optimization' ||
      t === 'Immutability in React State' ||
      t === 'Effect Dependency Arrays' ||
      t === 'React Effects (useEffect)'
    );
    
    if (isReact) {
      return mockService.mockQuizMCQ.questions;
    }
    
    return mockService.generateDynamicMockQuiz(sanitizedWeakTopics);
  }

  const client = getGeminiClient();
  const model = client.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: { responseMimeType: 'application/json' }
  });

  const prompt = `
    You are an expert assessment designer.
    
    CRITICAL INSTRUCTIONS:
    1. Generate EXACTLY 5 multiple-choice questions (MCQs) in total.
    2. The questions must be generated ONLY from the weak academic topics.
    3. Every question must reference ONLY academic course concepts.
    4. You MUST NEVER reference or mention: Student IDs, Student Names, marks, scores, CSV fields, database columns, selected/correct answers, status, or any other metadata.
    5. Ensure questions test conceptual understanding of the academic topics, not test format details.
    
    Create a remedial multiple-choice quiz testing student understanding of these weak topics:
    ${JSON.stringify(sanitizedWeakTopics)}
    
    Use this educational context for guidance:
    ${JSON.stringify(improvedContent, null, 2)}
    
    For each question, provide:
    1. "questionText": The question prompt testing the academic concept.
    2. "options": Array of exactly 4 choices.
    3. "correctOptionIndex": Index of the correct choice (0 to 3).
    4. "explanation": A detailed, supportive explanation of why this choice is correct.
    5. "topic": The weak topic this question addresses.
    
    Return EXACTLY a JSON object matching this structure:
    {
      "questions": [
        {
          "questionText": "Question description",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctOptionIndex": 2,
          "explanation": "Why C is correct...",
          "topic": "Topic name"
        }
      ]
    }
  `;

  const response = await model.generateContent(prompt);
  const resultText = response.response.text();
  try {
    const data = JSON.parse(resultText);
    return data.questions;
  } catch (err) {
    console.error('[EduGap AI Service] Failed to parse Gemini MCQ JSON:', resultText);
    throw new Error('Failed to parse AI Remedial Quiz response JSON.');
  }
};
