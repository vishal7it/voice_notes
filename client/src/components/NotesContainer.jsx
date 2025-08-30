import React, { useEffect, useState } from 'react';
import Recorder from './Recorder';
import NoteCard from './NoteCard';
import { api } from '../api';

export default function NotesContainer() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchNotes = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/notes');
            setNotes(data);
        } catch (e) {
            console.error('Fetch notes failed', e);
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchNotes(); }, []);

    const handleUpload = newNote => setNotes(prev => [newNote, ...prev]);
    const handleUpdated = upd => setNotes(prev => prev.map(n => n._id === upd._id ? upd : n));
    const handleDeleted = id => setNotes(prev => prev.filter(n => n._id !== id));

    return (
        <div>
            <Recorder onUpload={handleUpload} />

            <div style={{ marginTop: 20 }}>
                {loading ? <p>Loading notes…</p> : (notes.length === 0 ? <p className="small">No notes yet — record one above.</p> : null)}
                {notes.map(n => (
                    <NoteCard key={n._id} note={n} onUpdated={handleUpdated} onDeleted={handleDeleted} />
                ))}
            </div>
        </div>
    );
}
