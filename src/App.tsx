
  import {  useState } from 'react';
  import './App.css'

  function App() {
    const [notes,setNotes] = useState('');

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
        <p>Characters typed: {notes.length}</p>
      </div>
    );
  }

  export default App;

