import React, { useRef, useState } from 'react';
import { api } from '../api';

export default function Recorder({ onUpload }) {
    const [recording, setRecording] = useState(false);
    const [error, setError] = useState('');
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    const start = async () => {
        setError('');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = e => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = upload;
            mediaRecorderRef.current.start();
            setRecording(true);
        } catch (err) {
            console.error(err);
            setError('Microphone access is required. Allow mic permissions in the browser.');
        }
    };

    const stop = () => {
        mediaRecorderRef.current?.stop();
        setRecording(false);
    };

    const upload = async () => {
        // assemble Blob
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const fd = new FormData();
        fd.append('audio', blob, 'note.webm');

        try {
            const { data } = await api.post('/notes/upload', fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            onUpload(data); // inform parent (NotesContainer) of new note
        } catch (e) {
            console.error('Upload error', e?.response?.data || e.message);
            alert('Upload/transcription failed. Check backend and API keys.');
        }
    };

    return (
        <div>
            {recording ? (
                <button className="start-btn" onClick={stop}>Stop Recording</button>
            ) : (
                <button className="start-btn" onClick={start}>Start Recording</button>
            )}
            {error && <p className="small" style={{ color: 'red' }}>{error}</p>}
        </div>
    );
}
