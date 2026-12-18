import { useState } from 'react'
import { useApp } from '../../store/AppContext.jsx'
import { Avatar, Badge, Card, Empty, Field, Modal, PendingVerificationNotice, fmtDate, money } from '../../components/ui.jsx'
import { Plus, Users, Trash, Clock, Calendar, Edit, Book, Eye, EyeOff } from '../../components/icons.jsx'
import LiveSessionControl from '../../components/LiveSessionControl.jsx'
import MaterialManager from './MaterialManager.jsx'

const blank = { title: '', description: '', subjectId: '', lessonIds: [], schedule: '', weeks: 8, seats: 30, price: 10000, teacherAmount: '', adAmount: '', commission1Amount: '', commission2Amount: '', level: 'A/L', startsAt: '', meetLink: '', youtubeUrl: '', published: true }

export default function Classes() {
  const app = useApp()
  const me = app.instructorById[app.session.id]
  const canPublish = me.verified
  const [editing, setEditing] = useState(null)
  const [materialsFor, setMaterialsFor] = useState(null)

  const classes = app.classesOf(me.id)
  const mySubjects = app.subjectsOf(me.id)
  const myModules = app.modulesOf(me.id)

  return (
    <>
      <div className="page-head">
        <div className="row wrap">
          <div style={{ flex: 1 }}>
            <h1>Group classes</h1>
            <p className="sub">Fixed batches with a set schedule. Students pay and join directly, no approval needed.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setEditing({ ...blank })} disabled={!canPublish}>
            <Plus width={16} height={16} /> New class
          </button>
        </div>
      </div>

      {!canPublish && <PendingVerificationNotice status={me.verificationStatus} />}

      {classes.length === 0 ? (
        <Card>
          <Empty
            icon={Users}
            title="No group classes yet"
            action={<button className="btn btn-primary" onClick={() => setEditing({ ...blank })} disabled={!canPublish}><Plus width={15} height={15} /> Create a class</button>}
          >
            Create a batch once and every student who pays joins the same schedule.
          </Empty>
        </Card>
      ) : (
        <div className="grid grid-2">
          {classes.map((c) => {
            const subject = app.subjectById[c.subjectId]
            const lessonCount = c.lessonIds?.length || 0
            const students = app.enrollments.filter((e) => e.type === 'group' && e.refId === c.id)
            return (
              <Card key={c.id} className="col" style={{ gap: 12 }}>
                <div className="row" style={{ gap: 6 }}>
                  <Badge tone="accent">{subject?.name || 'Subject'}</Badge>
                  {lessonCount > 0 && <Badge>{lessonCount} lesson{lessonCount === 1 ? '' : 's'}</Badge>}
                  <Badge>{c.level}</Badge>
                  {!c.published && <Badge tone="warning">Hidden</Badge>}
                  <div className="spacer" />
                  <Badge tone={c.enrolled >= c.seats ? 'danger' : 'success'}>
                    {c.enrolled}/{c.seats} seats
                  </Badge>
                </div>

                <div>
                  <h3>{c.title}</h3>
                  <p className="small muted" style={{ marginTop: 4 }}>{c.description}</p>
                </div>

                <div className="col small muted" style={{ gap: 4 }}>
                  <span className="row" style={{ gap: 6 }}><Clock width={14} height={14} />{c.schedule}</span>
                  <span className="row" style={{ gap: 6 }}>
                    <Calendar width={14} height={14} />Starts {fmtDate(c.startsAt, { day: 'numeric', month: 'long' })} · {c.weeks} weeks
                  </span>
                </div>

                <div className="meter"><i style={{ width: `${(c.enrolled / c.seats) * 100}%` }} /></div>

                {students.length > 0 && (
                  <div className="row" style={{ gap: 0 }}>
                    {students.slice(0, 6).map((e, i) => (
                      <span key={e.id} style={{ marginLeft: i ? -8 : 0, border: '2px solid var(--surface)', borderRadius: '50%' }}>
                        <Avatar name={app.studentById[e.studentId]?.name} hue={app.studentById[e.studentId]?.hue} size={26} />
                      </span>
                    ))}
                    <span className="tiny faint" style={{ marginLeft: 8 }}>{students.length} paid enrolment{students.length === 1 ? '' : 's'}</span>
                  </div>
                )}

                <hr className="divider" />

                <div className="row">
                  <div className="col">
                    <span className="bold" style={{ fontSize: 16 }}>{money(c.price)}</span>
                    <span className="tiny faint">revenue {money(c.price * c.enrolled)}</span>
                  </div>
                  <div className="spacer" />
                  <button
                    className="btn btn-sm btn-outline"
                    title={c.published ? 'Hide from students' : 'Make public'}
                    onClick={() => {
                      app.dispatch({ type: 'group/setPublished', id: c.id, published: !c.published })
                      app.toast(c.published ? 'Class hidden' : 'Class is now public')
                    }}
                  >
                    {c.published ? <EyeOff width={14} height={14} /> : <Eye width={14} height={14} />}
                    {c.published ? ' Hide' : ' Publish'}
                  </button>
                  <button className="btn btn-sm btn-outline" onClick={() => setMaterialsFor(c)}>
                    <Book width={14} height={14} /> Materials
                  </button>
                  <button className="btn btn-sm btn-outline" onClick={() => setEditing(c)}>
                    <Edit width={14} height={14} /> Edit
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={async () => {
                      if (!(await app.confirm({ title: 'Delete class?', text: 'This group class will be permanently removed.', confirmText: 'Delete' }))) return
                      app.dispatch({ type: 'group/remove', id: c.id })
                      app.toast('Class removed', 'err')
                    }}
                  >
                    <Trash width={14} height={14} />
                  </button>
                </div>

                <hr className="divider" />
                <LiveSessionControl type="group" refId={c.id} title={c.title} meetLink={c.meetLink} />
              </Card>
            )
          })}
        </div>
      )}

      {editing && (
        <ClassModal
          value={editing}
          subjects={mySubjects}
          modules={myModules}
          onClose={() => setEditing(null)}
          onSubmit={(payload) => {
            if (editing.id) {
              app.dispatch({ type: 'group/update', id: editing.id, payload })
              app.toast('Class updated')
            } else {
              app.dispatch({ type: 'group/add', payload: { ...payload, instructorId: me.id } })
              app.toast('Class published')
            }
            setEditing(null)
          }}
        />
      )}

      {materialsFor && (
        <MaterialManager group={materialsFor} onClose={() => setMaterialsFor(null)} />
      )}
    </>
  )
}

function ClassModal({ value, subjects, modules, onClose, onSubmit }) {
  const app = useApp()
  const [f, setF] = useState({
    ...value,
    lessonIds: value.lessonIds || [],
    startsAt: value.startsAt ? String(value.startsAt).slice(0, 10) : '',
  })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const splitSum = ['teacherAmount', 'adAmount', 'commission1Amount', 'commission2Amount'].reduce((a, k) => a + (Number(f[k]) || 0), 0)
  const splitOk = splitSum === (Number(f.price) || 0)

  // Lessons the instructor can attach: the modules under the chosen subject.
  const lessonsForSubject = modules.filter((m) => m.subjectId === f.subjectId)
  const toggleLesson = (id) =>
    setF((prev) => ({
      ...prev,
      lessonIds: prev.lessonIds.includes(id)
        ? prev.lessonIds.filter((x) => x !== id)
        : [...prev.lessonIds, id],
    }))

  const valid = f.title.trim() && f.subjectId && f.schedule.trim() && f.startsAt

  return (
    <Modal
      open
      onClose={onClose}
      width={560}
      title={value.id ? 'Edit group class' : 'Create group class'}
      subtitle={
        f.published
          ? 'Students see this immediately and can pay to join.'
          : 'Saved as hidden — only you can see it until you make it public.'
      }
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            disabled={!valid || !splitOk}
            onClick={() =>
              onSubmit({
                ...f,
                teacherAmount: Number(f.teacherAmount) || 0,
                adAmount: Number(f.adAmount) || 0,
                commission1Amount: Number(f.commission1Amount) || 0,
                commission2Amount: Number(f.commission2Amount) || 0,
                weeks: Number(f.weeks),
                seats: Number(f.seats),
                price: Number(f.price),
                startsAt: f.startsAt ? `${f.startsAt} 00:00:00` : null,
              })
            }
          >
            {value.id ? 'Save changes' : f.published ? 'Publish class' : 'Create hidden'}
          </button>
        </>
      }
    >
      <div className="col" style={{ gap: 14 }}>
        <Field label="Visibility" hint="Hidden classes stay private until you publish them. You can switch any time.">
          <div className="row" style={{ gap: 7 }}>
            <button
              type="button"
              className={`chip ${f.published ? 'on' : ''}`}
              onClick={() => setF({ ...f, published: true })}
            >
              Public
            </button>
            <button
              type="button"
              className={`chip ${!f.published ? 'on' : ''}`}
              onClick={() => setF({ ...f, published: false })}
            >
              Hidden
            </button>
          </div>
        </Field>

        <Field label="Class title">
          <input className="input" placeholder="e.g. A/L Calculus Intensive · Batch 2026" value={f.title} onChange={set('title')} />
        </Field>

        <Field label="Subject" hint="Only subjects you are registered to teach.">
          <select
            className="select"
            value={f.subjectId}
            onChange={(e) => setF({ ...f, subjectId: e.target.value, lessonIds: [] })}
          >
            <option value="">Select a subject…</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </Field>

        {f.subjectId && (
          <Field label="Lessons" hint="Optional — pick the lessons this batch will cover.">
            {lessonsForSubject.length === 0 ? (
              <p className="small muted">No lessons under this subject yet.</p>
            ) : (
              <div className="row wrap" style={{ gap: 7 }}>
                {lessonsForSubject.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`chip ${f.lessonIds.includes(m.id) ? 'on' : ''}`}
                    onClick={() => toggleLesson(m.id)}
                  >
                    {m.code ? `${m.code} · ` : ''}{m.name}
                  </button>
                ))}
              </div>
            )}
          </Field>
        )}

        <Field label="Description">
          <textarea className="textarea" placeholder="What will students cover?" value={f.description} onChange={set('description')} />
        </Field>

        <Field label="Schedule" hint="Free text, e.g. Mon &amp; Wed, 7:00 PM - 8:30 PM">
          <input className="input" placeholder="Mon & Wed, 7:00 PM - 8:30 PM" value={f.schedule} onChange={set('schedule')} />
        </Field>

        <div className="row" style={{ gap: 12 }}>
          <Field label="Starts on">
            <input className="input" type="date" value={f.startsAt} onChange={set('startsAt')} />
          </Field>
          <Field label="Duration (weeks)">
            <input className="input" type="number" min="1" value={f.weeks} onChange={set('weeks')} />
          </Field>
        </div>

        <div className="row" style={{ gap: 12 }}>
          <Field label="Seats">
            <input className="input" type="number" min="1" value={f.seats} onChange={set('seats')} />
          </Field>
          <Field label="Price (Rs.)">
            <input className="input" type="number" min="0" step="500" value={f.price} onChange={set('price')} />
          </Field>
          <Field label="Category">
            <select className="select" value={f.level} onChange={set('level')}>
              {['A/L', 'O/L', 'Others'].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="col" style={{ gap: 8 }}>
          <div className="row" style={{ gap: 12 }}>
            <Field label="Teacher amount (Rs.)">
              <input className="input" type="number" min="0" value={f.teacherAmount} onChange={set('teacherAmount')} />
            </Field>
            <Field label="Advertising amount (Rs.)">
              <input className="input" type="number" min="0" value={f.adAmount} onChange={set('adAmount')} />
            </Field>
          </div>
          <div className="row" style={{ gap: 12 }}>
            <Field label="Commission 1 (Rs.)">
              <input className="input" type="number" min="0" value={f.commission1Amount} onChange={set('commission1Amount')} />
            </Field>
            <Field label="Commission 2 (Rs.)">
              <input className="input" type="number" min="0" value={f.commission2Amount} onChange={set('commission2Amount')} />
            </Field>
          </div>
          <div className="tiny faint">
            Total {splitSum} / {Number(f.price) || 0} — must equal the class amount exactly.
          </div>
        </div>

        <Field
          label="Meeting link"
          hint="Paste your Zoom / Google Meet (or any) meeting link. Enrolled students get a “Join live” button that opens it. Each session, press “Start live class” from your Classes list to start the clock."
        >
          <input
            className="input"
            placeholder="https://zoom.us/j/…  or  https://meet.google.com/…"
            value={f.meetLink || ''}
            onChange={set('meetLink')}
          />
        </Field>
      </div>
    </Modal>
  )
}
