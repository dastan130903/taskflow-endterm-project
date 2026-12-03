import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTaskDetails, clearDetails, selectDetailItem, selectDetailStatus, selectDetailError } from '../store/detailsSlice.js';
import { editTask, removeTask } from '../store/tasksSlice.js';
import { revalidateTasksCache } from '../services/tasks.js';
import { getProjects } from '../services/service.js';
import useFavorites from '../hooks/useFavorites.js';
import TaskForm from '../components/TaskForm.jsx';
import StatusMessage from '../components/StatusMessage.jsx';

export default function ItemDetails() {
  const { id } = useParams();
  const favorites = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();

  const dispatch = useDispatch();
  const item = useSelector(selectDetailItem);
  const detailStatus = useSelector(selectDetailStatus);
  const detailError = useSelector(selectDetailError);
  const loading = detailStatus === 'loading';
  const validId = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
  const error = validId ? detailError : 'Invalid task ID. Please enter a positive number.';
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState(location.state?.notice || '');
  const [projects, setProjects] = useState([]);
  useEffect(() => { getProjects().then(setProjects).catch(() => {}); }, []);

  useEffect(() => {
    setEditing(false);
    setActionError('');
    if (validId) dispatch(fetchTaskDetails(id));
    else dispatch(clearDetails());
    return () => { dispatch(clearDetails()); };
  }, [dispatch, id, version, validId]);

  async function handleSave(form) {
    if (!item || busy) return;
    const targetId = item.id;
    setBusy(true);
    setActionError('');
    setMessage('');

    try {
      await dispatch(editTask({ id: targetId, changes: {
        ...form,
        completed: form.status === 'Done',
      } })).unwrap();
      
      setEditing(false);
      setMessage('Task updated successfully.');
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle() {
    if (!item || busy) return;
    const targetId = item.id;
    const nextCompleted = !item.completed;
    setBusy(true);
    setActionError('');
    setMessage('');

    try {
      await dispatch(editTask({ id: targetId, changes: {
        completed: nextCompleted,
        status: nextCompleted ? 'Done' : 'Todo',
      } })).unwrap();
      
      setMessage(nextCompleted
        ? 'Task completed successfully.'
        : 'Task reopened successfully.');
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!item || busy || !window.confirm(`Delete “${item.name}”?`)) return;
    const targetId = item.id;
    setBusy(true);
    setActionError('');

    try {
      await dispatch(removeTask(targetId)).unwrap();
      navigate('/items', { replace: true });
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const fields = item ? [
    ['Task ID', `#${item.id}`],
    ['Project', projects.find(p => p.id === item.projectId)?.name || 'Unassigned'],
    ['Status', item.status],
    ['Priority', item.priority],
    ['Category', item.category],
    ['Assignee', item.assignee],
    ['Due date', item.dueDate || 'Not set'],
    ['Estimate', `${item.estimate} hours`],
    ['Completed', item.completed ? 'Yes' : 'No'],
  ] : [];

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">WORKSPACE / TASK DETAILS</div>
          <h1>Task overview<span className="heading-dot">.</span></h1>
          <p>Dynamic URL powered by useParams: /items/{id}</p>
        </div>
        <div className="detail-nav">
          <button className="button outline" onClick={() => navigate(-1)}>← Back</button>
          <Link className="button outline" to="/items">All tasks</Link>
        </div>
      </div>

      {message && (
        <div className="notice success" role="status">✓ {message}</div>
      )}
      {actionError && (
        <div className="notice error" role="alert">⚠ {actionError}</div>
      )}

      <section className="panel detail-single">
        <StatusMessage
          loading={loading}
          error={error}
          retry={validId ? () => { revalidateTasksCache(); setVersion((value) => value + 1); } : undefined}
        >
          {item && (editing ? (
            <>
              <div className="panel-head"><h2>Edit task #{item.id}</h2></div>
              <TaskForm
                key={item.id}
                initial={item}
                onSave={handleSave}
                onCancel={() => setEditing(false)}
                submitting={busy}
              />
            </>
          ) : (
            <>
              <div className="detail-overline">TASK #{item.id} / {item.category}</div>
              <h2 className="detail-name">{item.name}</h2>
              <p className="detail-description">{item.description}</p>
              <div className="field-grid">
                {fields.map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="detail-actions">
                <button className="button outline" disabled={favorites.loading} onClick={() => favorites.toggle(item.id)}>{favorites.ids.includes(item.id) ? '★ Remove favorite' : '☆ Save favorite'}</button>
                <button
                  className="button primary"
                  onClick={handleToggle}
                  disabled={busy}
                >
                  {busy ? 'Working…' : item.completed ? '↶ Reopen task' : '✓ Mark complete'}
                </button>
                <button
                  className="button outline"
                  onClick={() => setEditing(true)}
                  disabled={busy}
                >
                  Edit
                </button>
                <button className="button danger" onClick={handleDelete} disabled={busy}>
                  Delete
                </button>
              </div>
              <p className="hint">
                Switch rapidly between task URLs to see cleanup protect against stale requests.
              </p>
            </>
          ))}
        </StatusMessage>
      </section>
    </>
  );
}
