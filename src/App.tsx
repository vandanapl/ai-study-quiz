import { useState,useRef } from 'react';
import { speakText } from './tts'
import { generateQuiz, type QuizQuestion } from './gemini';


function App() {
  const [notes, setNotes] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Record<number, string>>({});
  // A quiet shelf holding each question number (number) mapped to its saved audioUrl (string), starting empty ({}).
  const [ speakingIndex,setSpeakingIndex ] = useState<number | null>(null);
  const [ isAudioLoading,setIsAudioLoading ] = useState(false);


  const handleGenerateQuiz = async () => {
    if (!notes.trim()) return;
    setIsLoading(true);
    setError('');
    stopAudio();
    try{
      const quiz = await generateQuiz(notes);
      console.log(quiz);
      setQuestions(quiz);
      setSelectedAnswers({});
      audioCacheRef.current = {};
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
  const stopAudio = () => {
    if(audioRef.current){
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setSpeakingIndex(null);
    setIsAudioLoading(false);
  }
  const handleReadAloud = async(questionIndex:number,text:string) => {
    if(speakingIndex === questionIndex)
    {
      stopAudio();
      return;
    }
    stopAudio();//silences anyother question that might still be speaking 
    setError('');
    setSpeakingIndex(questionIndex);
    setIsAudioLoading(true);
    try{
      let audioUrl = audioCacheRef.current[questionIndex];
      if(!audioUrl)
      {
        audioUrl = await speakText(text);
        audioCacheRef.current[questionIndex] = audioUrl;
      }
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => {
        setSpeakingIndex(null);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setError('Could not play the generated audio.');
        stopAudio();
      };
      await audio.play();
      setIsAudioLoading(false);
    }
    catch(err){
      console.error('TTS error:', err);
      setError(err instanceof Error ? err.message : 'Could not read question aloud.');
      stopAudio();
    }
  }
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
              <div key={questionIndex} style={{ border:'1px solid #d1d5db',borderRadius:'10px',padding:'16px',marginBottom:'16px',backgroundColor:'#ffffff',color:'#1f2937',boxShadow:'0 2px 6px rgba(0,0,0,0.08'}}>
                <h3>
                  {questionIndex + 1}. {q.question}
                </h3>
                <button
                  onClick={()=>handleReadAloud(questionIndex,q.question)}
                  disabled ={isAudioLoading}
                  style = {{ marginBottom:'10px'}}
                >
                  {speakingIndex === questionIndex? isAudioLoading? 'Loading Audio.... ':'stop' : 'Read Aloud...'}

                </button>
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