import React from 'react';
import NotesContainer from './components/NotesContainer';

export default function App() {
    return (
        <div className="container">
            <div className="header">
                <h1>Voice Notes</h1>
                <p className="small">Record, transcribe, edit, and generate AI summaries.</p>
            </div>
            <NotesContainer />
        </div>
    );
}
