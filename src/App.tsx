import { useState } from 'react';
import { generateQuiz, type QuizQuestion } from './gemini';
function App() {
  const [notes, setNotes] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const handleGenerateQuiz = async () => {
    if (!notes.trim()) return;
    setIsLoading(true);
    setError('');
    try{
      const quiz = await generateQuiz(notes);
      console.log(quiz);
      setQuestions(quiz);
      setSelectedAnswers({});
    }
    catch(err){
      console.error('Quiz error:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    }
    finally{
      setIsLoading(false);
    }
  }
  const handleSelectOption = (questionIndex:number,optIndex:number) =>{
    setSelectedAnswers ({ ...selectedAnswers,[questionIndex]:optIndex });
  }
  const score = questions.reduce((total,q,index) => {
    return selectedAnswers[index] === q.correctIndex ? total+1 : total;
  },0)
  return (
    <div style={{maxWidth: '400px', margin: '0 auto', padding: '20px' }}>
      <h1>AI Study Quiz</h1>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={6}
        placeholder="Paste your study notes here..."
        style={{ width: '100%', display: 'block', marginBottom: '12px' }}
      />
      <button onClick={handleGenerateQuiz} disabled={!notes.trim() || isLoading}>
        {isLoading ? 'Generating quiz...' : 'Generate Quiz'}
      </button>

      {error && <p style={{ color:'red' }}>Error : {error} </p>}
      {questions.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <p>
            <strong>
              Score: {score}/{questions.length} 
            </strong>
          </p>
          {questions.map((q, questionIndex) => {
            const userChoice = selectedAnswers[questionIndex];
            const isAnswered = userChoice !== undefined;
            return(
              <div key={questionIndex} style={{ marginBottom: '20px' }}>
                <h3>
                  {questionIndex + 1}. {q.question}
                </h3>
                {q.options.map((opt,optIndex) => (
                  <button
                  key={optIndex}
                  onClick={() => handleSelectOption(questionIndex,optIndex)}
                  disabled = {isAnswered}
                  style = {{ marginRight:'8px',marginBottom:'8px' }}
                  >{opt}</button>
                ))}
                {isAnswered && (
                  <p>
                    {userChoice === q.correctIndex 
                    ? 'Correct!'
                    : `Wrong!Correct Answer: ${q.options[q.correctIndex]}`}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  );
}
export default App;