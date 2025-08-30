import React, { useState } from 'react';
import { api } from '../api';

export default function NoteCard({ note, onUpdated, onDeleted }) {
    const [editing, setEditing] = useState(false);
    const [text, setText] = useState(note.transcript);
    const [loadingSummary, setLoadingSummary] = useState(false);
    const [saving, setSaving] = useState(false);

    // Save edited transcript → clears summary on server
    const save = async () => {
        setSaving(true);
        try {
            const { data } = await api.put(`/notes/${note._id}`, { transcript: text });
            onUpdated(data);
            setEditing(false);
        } catch (e) {
            console.error(e);
            alert('Save failed');
        }
        setSaving(false);
    };

    // Generate summary (disabled if already exists)
    const generate = async () => {
        setLoadingSummary(true);
        try {
            const res = await api.post(`/notes/${note._id}/summarize`);
            onUpdated(res.data);
        } catch (e) {
            console.error('Summarize failed', e?.response?.data || e.message);
            alert('Summarize failed. Check backend logs / API key.');
        } finally { setLoadingSummary(false); }
    };

    const del = async () => {
        if (!window.confirm('Delete note?')) return;
        try {
            await api.delete(`/notes/${note._id}`);
            onDeleted(note._id);
        } catch (e) {
            console.error(e);
            alert('Delete failed');
        }
    };

    const summaryDisabled = !!note.summary;

    return (
        <div className="note-card">
            <h4>{note.title || 'Voice Note'}</h4>

            {editing ? (
                <>
                    <textarea value={text} onChange={e => setText(e.target.value)} />
                    <div className="controls">
                        <button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                        <button onClick={() => { setEditing(false); setText(note.transcript); }}>Cancel</button>
                    </div>
                </>
            ) : (
                <p>{note.transcript}</p>
            )}

            {!editing && (
                <div className="controls">
                    <button onClick={() => setEditing(true)}>Edit</button>
                    <button onClick={del}>Delete</button>
                    <button onClick={generate} disabled={summaryDisabled || loadingSummary}>
                        {loadingSummary ? 'Generating...' : (summaryDisabled ? 'Summary Generated' : 'Generate Summary')}
                    </button>
                </div>
            )}

            {note.summary && (
                <div className="summary">
                    <strong>Summary:</strong>
                    <div>{note.summary}</div>
                </div>
            )}
            <div className="small" style={{ marginTop: 8 }}>
                <em>Created: {new Date(note.createdAt).toLocaleString()}</em>
            </div>
        </div>
    );
}
