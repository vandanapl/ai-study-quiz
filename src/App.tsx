
  import {  useState } from 'react';
  import './App.css'

  interface QuizQuestion{
    question:String;
    options:String[];
    correctIndex: number;
  }
  const SAMPLE_QUESTIONS : QuizQuestion[] = [
    {
      question:'What does SQL stand for?',
      options: ['Structured Query Language', 'Simple Question Logic', 'System Quality Layer'],
      correctIndex: 0,
    },
    {
      question: 'Which React hook stores component memory?',
      options: ['useEffect', 'useState', 'useRef'],
      correctIndex: 1,
    }
  ]

  function App() {
    const [notes,setNotes] = useState('');
    const [questions,setQuestions] = useState<QuizQuestion[]>([]);

    const handleGenerateQuiz = () => {
      if(!notes.trim) return;
      setQuestions(SAMPLE_QUESTIONS);
    }

    return(
      <div>
        <h1>AI Study & Quiz App</h1>
        <p>Paste your notes below to create Quiz</p>
        <textarea
          rows = {6}
          placeholder = "Paste your study notes here..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <div>
          <button onClick={handleGenerateQuiz} disabled={!notes.trim()}>
              Generate Quiz
          </button>
        </div>

        {questions.map((q,index) => (
          <div key ={index}>
            <h3>{index + 1 }.{q.question}</h3>
          </div>
        ))

        }
      </div>
    );
  }

  export default App;

